import { createHash, randomUUID } from 'node:crypto';
import { AnswerError } from './field-rules.mjs';

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const signatures = new Map([
  ['image/png', Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])],
  ['image/jpeg', Buffer.from([255, 216, 255])],
  ['image/gif', Buffer.from('GIF8')],
  ['image/webp', Buffer.from('RIFF')],
  ['application/pdf', Buffer.from('%PDF-')]
]);
const imageTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const pdfType = 'application/pdf';
const documentTypes = new Map([
  ['.md', { mime: 'text/markdown' }],
  ['.txt', { mime: 'text/plain' }],
  ['.csv', { mime: 'text/csv' }],
  ['.docx', { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', part: 'word/document.xml' }],
  ['.xlsx', { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', part: 'xl/workbook.xml' }],
  ['.pptx', { mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', part: 'ppt/presentation.xml' }]
]);
const documentMimeTypes = new Set([...documentTypes.values()].map(type => type.mime));
const filenameUnsafe = /[\\/\u0000-\u001F\u007F]/u;

function allowedTypes(accept, row) {
  const allowsDocuments = accept === 'images_and_documents';
  const allowsPdf = allowsDocuments || accept === 'images_and_pdf';
  return [
    ...(row || allowsPdf ? imageTypes : imageTypes.slice(0, 2)),
    ...(allowsPdf ? [pdfType] : []),
    ...(allowsDocuments ? documentMimeTypes : [])
  ];
}

export function attachmentAccept(accept, row = false) {
  const types = allowedTypes(accept, row);
  if (accept === 'images_and_documents') types.push(...documentTypes.keys());
  return types.join(',');
}

export function allowsAttachmentType(type, accept, row = false) {
  return allowedTypes(accept, row).includes(type);
}

export function isDocumentAttachment(type) {
  return documentMimeTypes.has(type);
}

export function canPreviewText(type) {
  return type === 'text/markdown' || type === 'text/plain';
}

export function attachmentDisposition(metadata) {
  if (!isDocumentAttachment(metadata.content_type)) return 'attachment';
  const filename = encodeURIComponent(metadata.filename.toWellFormed()).replace(
    /['()*]/g, char => '%' + char.charCodeAt(0).toString(16).toUpperCase()
  );
  return "attachment; filename*=UTF-8''" + filename;
}

function textEncoding(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return 'utf-16le';
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return 'utf-16be';
  return 'utf-8';
}

export function browserAttachmentHeaders(metadata, bytes) {
  if (canPreviewText(metadata.content_type)) {
    return { 'content-type': 'text/plain; charset=' + textEncoding(bytes) };
  }
  return {
    'content-type': metadata.content_type,
    ...(isDocumentAttachment(metadata.content_type) ? { 'content-disposition': attachmentDisposition(metadata) } : {})
  };
}

function detectMediaType(image) {
  if (image.length >= 8 && image.subarray(0, 8).equals(signatures.get('image/png'))) return 'image/png';
  if (image.length >= 3 && image.subarray(0, 3).equals(signatures.get('image/jpeg'))) return 'image/jpeg';
  if (image.length >= 12 && image.subarray(0, 4).toString('ascii') === 'RIFF' && image.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp';
  if (image.length >= 6 && (image.subarray(0, 6).toString('ascii') === 'GIF87a' || image.subarray(0, 6).toString('ascii') === 'GIF89a')) return 'image/gif';
  if (image.length >= 5 && image.subarray(0, 5).equals(signatures.get(pdfType))) return pdfType;
  return undefined;
}

// OOXML documents identify their main part in the ZIP directory. Do not extract uploads.
function hasOfficeParts(bytes, mainPart) {
  if (bytes.length < 22 || bytes.readUInt32LE(0) !== 0x04034b50) return false;
  let end = bytes.length - 22;
  const earliest = Math.max(0, end - 0xffff);
  for (; end >= earliest; end--) {
    if (bytes.readUInt32LE(end) === 0x06054b50 && end + 22 + bytes.readUInt16LE(end + 20) === bytes.length) break;
  }
  if (end < earliest || bytes.readUInt32LE(end + 4) !== 0) return false;

  const count = bytes.readUInt16LE(end + 10);
  let offset = bytes.readUInt32LE(end + 16);
  if (bytes.readUInt16LE(end + 8) !== count || offset + bytes.readUInt32LE(end + 12) !== end) return false;
  const required = new Set(['[Content_Types].xml', mainPart]);
  for (let entry = 0; entry < count; entry++) {
    if (offset + 46 > end || bytes.readUInt32LE(offset) !== 0x02014b50) return false;
    const nameEnd = offset + 46 + bytes.readUInt16LE(offset + 28);
    const next = nameEnd + bytes.readUInt16LE(offset + 30) + bytes.readUInt16LE(offset + 32);
    if (next > end) return false;
    const name = bytes.toString('utf8', offset + 46, nameEnd);
    if (required.has(name) && !(bytes.readUInt16LE(offset + 8) & 1)) {
      const local = bytes.readUInt32LE(offset + 42);
      if (local + 30 > offset || bytes.readUInt32LE(local) !== 0x04034b50) return false;
      required.delete(name);
    }
    offset = next;
  }
  return offset === end && required.size === 0;
}

function detectDocumentType(bytes, filename) {
  const extension = filename.slice(filename.lastIndexOf('.')).toLowerCase();
  const document = documentTypes.get(extension);
  if (!document) return undefined;
  if (document.part) return hasOfficeParts(bytes, document.part) ? document.mime : undefined;
  try {
    const decoded = new TextDecoder(textEncoding(bytes), { fatal: true }).decode(bytes);
    return /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(decoded) ? undefined : document.mime;
  } catch {
    return undefined;
  }
}

export function validAttachmentMetadata(data) {
  return data !== null && typeof data === 'object' &&
    typeof data.filename === 'string' && data.filename.trim() && [...data.filename].length <= 160 &&
    !filenameUnsafe.test(data.filename) && (signatures.has(data.content_type) || documentMimeTypes.has(data.content_type)) &&
    Number.isSafeInteger(data.size) && data.size > 0 && data.size <= MAX_ATTACHMENT_BYTES &&
    typeof data.sha256 === 'string' && /^[a-f0-9]{64}$/u.test(data.sha256);
}

export function withoutAttachmentIds(value) {
  if (Array.isArray(value)) return value.map(withoutAttachmentIds);
  if (!value || typeof value !== 'object') return value;
  if (Object.hasOwn(value, 'attachment_id') && validAttachmentMetadata(value)) {
    const { attachment_id, ...metadata } = value;
    return metadata;
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withoutAttachmentIds(item)]));
}

async function readValidatedFile(file, accept, row = false) {
  if (file.size > MAX_ATTACHMENT_BYTES) throw new AnswerError('单个附件不能超过 10 MiB。', 'attachment_too_large');
  const image = Buffer.from(await file.arrayBuffer());
  const safeName = file.name.split(/[\\/]/u).at(-1).replace(/[\u0000-\u001F\u007F]/gu, '').trim();
  const detectedType = detectMediaType(image) ??
    (accept === 'images_and_documents' ? detectDocumentType(image, safeName) : undefined);
  if (!allowsAttachmentType(detectedType, accept, row)) {
    const message = accept === 'images_and_documents'
      ? '请选择当前附件栏支持的有效文件。'
      : accept === 'images_and_pdf' ? '请选择 PNG、JPEG、WebP、GIF 或 PDF 文件。'
        : row ? '请选择 PNG、JPEG、WebP 或 GIF 图片。' : '请选择 PNG 或 JPEG 图片。';
    throw new AnswerError(message, 'invalid_attachment_type');
  }
  const extMap = { 'image/png': 'image.png', 'image/jpeg': 'image.jpg', 'image/webp': 'image.webp', 'image/gif': 'image.gif', 'application/pdf': 'document.pdf' };
  const filename = [...safeName].slice(0, 160).join('') || extMap[detectedType];
  const metadata = {
    filename, content_type: detectedType, size: image.length,
    sha256: createHash('sha256').update(image).digest('hex')
  };
  return { image, metadata };
}

export async function readAttachmentForm(bytes, contentType, attachment, { allowRowImages = false } = {}) {
  let fields;
  try {
    fields = await new Request('http://localhost/', {
      method: 'POST', headers: { 'content-type': contentType }, body: bytes
    }).formData();
  } catch {
    throw new AnswerError('附件提交格式无效。', 'invalid_multipart');
  }
  const form = new URLSearchParams();
  const rowUploads = new Map();
  const pageFiles = [];
  const allowMultiPage = Boolean(attachment?.multiple);
  for (const [name, value] of fields) {
    if (name === 'attachment' && attachment && typeof value !== 'string') {
      if (!allowMultiPage && pageFiles.length > 0) throw new AnswerError('请只上传一个附件。', 'invalid_attachment');
      if (value.size > 0) pageFiles.push(value);
    } else if (allowRowImages && name.startsWith('field.') && typeof value !== 'string') {
      if (value.size > 0) {
        const parsed = await readValidatedFile(value, 'images_and_documents', true);
        const arr = rowUploads.get(name) ?? [];
        arr.push({ image: parsed.image, metadata: { attachment_id: randomUUID(), ...parsed.metadata } });
        rowUploads.set(name, arr);
      }
    } else if (name !== 'attachment' && typeof value === 'string') {
      form.append(name, value);
    } else {
      throw new AnswerError('请把文件加到指定的附件栏。', 'invalid_attachment');
    }
  }
  if (!pageFiles.length && attachment?.required) {
    throw new AnswerError(attachment.accept === 'images_and_documents' ? '请附上原件。' : '请附上原图。', 'attachment_required');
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
        const parsed = await readValidatedFile(f, attachment.accept);
        uploads.push({ image: parsed.image, metadata: { attachment_id: randomUUID(), ...parsed.metadata } });
      }
    } else {
      upload = await readValidatedFile(pageFiles[0], attachment.accept);
      if (isDocumentAttachment(upload.metadata.content_type)) upload.metadata.attachment_id = randomUUID();
    }
  }
  return { form, upload, uploads, rowUploads };
}
