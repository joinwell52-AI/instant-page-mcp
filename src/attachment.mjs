import { createHash, randomUUID } from 'node:crypto';
import { AnswerError } from './field-rules.mjs';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const signatures = new Map([
  ['image/png', Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])],
  ['image/jpeg', Buffer.from([255, 216, 255])],
  ['image/gif', Buffer.from('GIF8')],
  ['image/webp', Buffer.from('RIFF')],
  ['application/pdf', Buffer.from('%PDF-')]
]);
const filenameUnsafe = /[\\/\u0000-\u001F\u007F]/u;

function detectImageType(image, { allowExtended = false, allowPdf = false } = {}) {
  if (image.length >= 8 && image.subarray(0, 8).equals(signatures.get('image/png'))) return 'image/png';
  if (image.length >= 3 && image.subarray(0, 3).equals(signatures.get('image/jpeg'))) return 'image/jpeg';
  if (allowExtended) {
    if (image.length >= 12 && image.subarray(0, 4).toString('ascii') === 'RIFF' && image.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
    if (image.length >= 6 && (image.subarray(0, 6).toString('ascii') === 'GIF87a' || image.subarray(0, 6).toString('ascii') === 'GIF89a')) return 'image/gif';
  }
  if (allowPdf && image.length >= 5 && image.subarray(0, 5).equals(signatures.get('application/pdf'))) return 'application/pdf';
  return undefined;
}

export function validAttachmentMetadata(data) {
  return data !== null && typeof data === 'object' &&
    typeof data.filename === 'string' && data.filename.trim() && [...data.filename].length <= 160 &&
    !filenameUnsafe.test(data.filename) && signatures.has(data.content_type) &&
    Number.isSafeInteger(data.size) && data.size > 0 && data.size <= MAX_IMAGE_BYTES &&
    typeof data.sha256 === 'string' && /^[a-f0-9]{64}$/u.test(data.sha256);
}

async function readValidatedImage(file, { allowExtended = false, allowPdf = false } = {}) {
  if (file.size > MAX_IMAGE_BYTES) throw new AnswerError('图片不能超过 10 MiB。', 'attachment_too_large');
  const image = Buffer.from(await file.arrayBuffer());
  const detectedType = detectImageType(image, { allowExtended, allowPdf });
  if (!detectedType) {
    throw new AnswerError(allowPdf ? '请选择 PNG、JPEG、WebP、GIF 或 PDF 文件。' : (allowExtended ? '请选择 PNG、JPEG、WebP 或 GIF 图片。' : '请选择 PNG 或 JPEG 图片。'), 'invalid_attachment_type');
  }
  const safeName = file.name.split(/[\\/]/u).at(-1).replace(/[\u0000-\u001F\u007F]/gu, '').trim();
  const extMap = { 'image/png': 'image.png', 'image/jpeg': 'image.jpg', 'image/webp': 'image.webp', 'image/gif': 'image.gif', 'application/pdf': 'document.pdf' };
  const filename = [...safeName].slice(0, 160).join('') || extMap[detectedType];
  const metadata = {
    filename, content_type: detectedType, size: image.length,
    sha256: createHash('sha256').update(image).digest('hex')
  };
  return { image, metadata };
}

export async function readImageForm(bytes, contentType, attachment, { allowRowImages = false } = {}) {
  let fields;
  try {
    fields = await new Request('http://localhost/', {
      method: 'POST', headers: { 'content-type': contentType }, body: bytes
    }).formData();
  } catch {
    throw new AnswerError('图片提交格式无效。', 'invalid_multipart');
  }
  const form = new URLSearchParams();
  const rowUploads = new Map();
  const pageFiles = [];
  const allowPagePdf = attachment?.accept === 'images_and_pdf';
  const allowMultiPage = Boolean(attachment?.multiple);
  for (const [name, value] of fields) {
    if (name === 'attachment' && attachment && typeof value !== 'string') {
      if (!allowMultiPage && pageFiles.length > 0) throw new AnswerError('请只附上一张图片。', 'invalid_attachment');
      if (value.size > 0) pageFiles.push(value);
    } else if (allowRowImages && name.startsWith('field.') && typeof value !== 'string') {
      if (value.size > 0) {
        const parsed = await readValidatedImage(value, { allowExtended: true, allowPdf: true });
        const arr = rowUploads.get(name) ?? [];
        arr.push({ image: parsed.image, metadata: { attachment_id: randomUUID(), ...parsed.metadata } });
        rowUploads.set(name, arr);
      }
    } else if (name !== 'attachment' && typeof value === 'string') {
      form.append(name, value);
    } else {
      throw new AnswerError('请只附上一张图片。', 'invalid_attachment');
    }
  }
  if (!pageFiles.length && attachment?.required) {
    throw new AnswerError('请附上原图。', 'attachment_required');
  }
  if (allowMultiPage && pageFiles.length > (attachment.max_files ?? 10)) {
    throw new AnswerError('上传文件数量超出上限。', 'invalid_attachment');
  }
  let upload;
  let uploads;
  if (pageFiles.length > 0) {
    if (allowMultiPage) {
      uploads = [];
      for (const f of pageFiles) {
        const parsed = await readValidatedImage(f, { allowExtended: allowPagePdf, allowPdf: allowPagePdf });
        uploads.push({ image: parsed.image, metadata: { attachment_id: randomUUID(), ...parsed.metadata } });
      }
    } else {
      upload = await readValidatedImage(pageFiles[0], { allowExtended: allowPagePdf, allowPdf: allowPagePdf });
    }
  }
  return { form, upload, uploads, rowUploads };
}
