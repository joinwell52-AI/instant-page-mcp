import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { existsSync, linkSync, mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pageAppearance } from './appearance.mjs';
import { browserAttachmentHeaders, withoutAttachmentIds } from './attachment.mjs';
import { validateFieldContract } from './field-contract.mjs';
import { displayFieldValue, isSensitiveField, readSubmittedField, validateFieldDefinition, validateFormAt } from './field-rules.mjs';
import { AnswerError, attachmentLink, escape, fieldDefinition, fieldsHaveImages, imageAttachmentInput, inputHtml, pageBrand, parseFormValues, savedAttachments, styles, tableInputHtml, toCsv } from './render.mjs';
import { isObject, validAttachmentSpec, validPageAppearance, validPageId, validReference } from './schema.mjs';
import { PageError, publishDirectory, scopeKeys } from './store.mjs';

const directoryMode = { recursive: true, mode: 0o700 };
const own = (obj, key) => Object.hasOwn(obj, key);
const hmac = (key, message) => createHmac('sha256', key).update(message).digest('base64url');

function sameSecret(actual, expected) {
  if (typeof actual !== 'string') return false;
  const digest = text => createHash('sha256').update(text).digest();
  return timingSafeEqual(digest(actual), digest(expected));
}

// Write first, then publish the complete inode without replacing an existing committed file.
function publishOnce(directory, filename, contents) {
  const temporary = join(directory, '.pending-' + randomUUID());
  const destination = join(directory, filename);
  writeFileSync(temporary, contents, { flag: 'wx', mode: 0o600 });
  try {
    try {
      linkSync(temporary, destination);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      return false;
    }
    return true;
  } finally {
    unlinkSync(temporary);
  }
}

function packageId(snapshot, reference) {
  const bytes = createHash('sha256').update(JSON.stringify([snapshot, reference])).digest();
  bytes[6] = (bytes[6] & 0x0f) | 0x80;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.subarray(0, 16).toString('hex');
  return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join('-');
}

function specification(registry, reference) {
  const packages = registry.work_packages;
  if (!validReference(reference) || !isObject(packages) || !own(packages, reference)) {
    throw new PageError(404, 'work_package_not_found');
  }
  const definition = packages[reference];
  if (!isObject(definition) || typeof definition.label !== 'string' || !definition.label.trim()) {
    throw new PageError(503, 'invalid_work_package');
  }
  const parameters = definition.parameters;
  if (!Array.isArray(parameters) || !parameters.length || !parameters.every(validReference) ||
      new Set(parameters).size !== parameters.length) {
    throw new PageError(503, 'invalid_work_package_parameters');
  }
  const fields = new Map(parameters.map(ref => {
    const raw = registry.fields?.[ref];
    if (!isObject(raw)) throw new PageError(404, 'work_package_not_found');
    return [ref, validateFieldDefinition(raw, { allowTable: true })];
  }));
  const explicitColumns = own(definition, 'list_columns');
  const columns = explicitColumns ? definition.list_columns : parameters.filter(ref => !isSensitiveField(fields.get(ref)));
  if (!Array.isArray(columns) || (explicitColumns && !columns.length) ||
      !columns.every(ref => fields.has(ref)) || new Set(columns).size !== columns.length) {
    throw new PageError(503, 'invalid_work_package_columns');
  }
  if (definition.appearance !== undefined && !validPageAppearance(definition.appearance)) {
    throw new PageError(503, 'invalid_work_package_appearance');
  }
  if (definition.attachment !== undefined && !validAttachmentSpec(definition.attachment)) {
    throw new PageError(503, 'invalid_work_package_attachment');
  }
  return { title: definition.label, fields, columns, appearance: definition.appearance,
    attachment: definition.attachment };
}

// Access keys and routes belong to the current snapshot. Rows belong to an authorized
// package and its input contract, so changing an unrelated table does not hide past input.
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (!isObject(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
}

function recordsKey(registry, reference, fields) {
  const parameters = Object.fromEntries(Array.from(fields, ([ref, field]) => {
    // Captions, field order and select option order change presentation only. Keep
    // unrecognized field metadata in the contract in case it narrows access.
    const {label, ...definition} = field;
    definition.required = field.required ?? false;
    if (field.type === 'number') definition.integer = field.integer ?? false;
    if (field.type === 'text' || field.type === 'textarea') definition.max_length = field.max_length ?? 2000;
    if (field.type === 'select') definition.options = [...field.options].sort();
    return [ref, definition];
  }));
  const identity = scopeKeys.map(k => registry[k]);
  const contract = canonical({identity, reference, parameters});
  return createHash('sha256').update(JSON.stringify(contract)).digest('hex');
}

function parseValues(fields, form) {
  const provided = new Map();
  for (const [key, value] of form) {
    if (key === 'form_token') continue;
    const ref = key.slice(6);
    if (!key.startsWith('field.') || !fields.has(ref) || provided.has(ref)) {
      throw new AnswerError('表单包含重复或未声明的字段。');
    }
    provided.set(ref, value.trim());
  }
  const result = [];
  for (const [ref, field] of fields) {
    const value = readSubmittedField(ref, field, provided.get(ref));
    if (value !== undefined) result.push([ref, value]);
  }
  return Object.fromEntries(result);
}

function document(title, suffix, links, body, presentation, { recordList = false } = {}) {
  const {lang,text,markup} = presentation;
  const browserTitle = presentation.titleText(title) + ' · ' + text(...suffix);
  const heading = presentation.title(title) + (recordList ? '' : ' · ' + markup(...suffix));
  return '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escape(browserTitle) +
    '</title><style>' + styles + ' nav{display:flex;gap:1.1rem;margin-top:.8rem}' +
    ' a{color:#235e49}caption{text-align:left;padding:.7rem 0}time{white-space:nowrap}' + presentation.css +
    '</style>'+presentation.skins+'</head><body' + (recordList ? ' class="work-package-list"' : '') + '><main' + presentation.mainAttributes +
    '><header>' + (presentation.brandHeader ?? '') + '<h1>' + heading + '</h1><nav>' + links +
    '</nav></header>' + body + pageBrand(presentation) + '</main></body></html>';
}

function anchor(url, label, styles = '') {
  return '<a href="' + escape(url) + '"' + (styles ? ' class="' + escape(styles) + '"' : '') + '>' + label + '</a>';
}

function recordAttachmentMetadata(row) {
  if (!row?.attachment) return undefined;
  return { ...row.attachment, attachment_id: row.attachment.attachment_id ?? row.record_id };
}

function recordAttachmentOptions(pkg, row) {
  return pkg.recordAttachment?.required && row?.attachment
    ? { ...pkg.recordAttachment, required: false } : pkg.recordAttachment;
}

function recordRevision(row) {
  return String(Array.isArray(row.history) ? row.history.length : 0);
}

function parametersForm(pkg, formUrl, listUrl, token, existing = undefined, branding = undefined) {
  const hasTable = Array.from(pkg.fields.values()).some(f => f.type === 'table');
  const appearanceSpec = hasTable && !pkg.appearance?.layout && !branding?.layout ? { ...pkg.appearance, layout: 'wide' } : pkg.appearance;
  const presentation = pageAppearance(appearanceSpec, branding);
  const {markup} = presentation;
  const section = presentation.grid ? '<section class="field">' : '<section>';
  const attachmentPrefix = existing ? '/w/' + pkg.id + '/records/' + existing.record_id + '/attachments/' : '';
  const fields = Array.from(pkg.fields, ([ref, field], index) => {
    const val = existing && own(existing.values, ref) ? existing.values[ref] : undefined;
    return field.type === 'table'
      ? '<section class="field-wide">' + tableInputHtml(field, ref, 'f' + index, false, val, presentation, '', attachmentPrefix) + '</section>'
      : section + inputHtml(field, ref, 'f' + index, false, val, presentation) + '</section>';
  }).join('');
  const encoding = pkg.attachment || fieldsHaveImages(pkg.fields) ? ' enctype="multipart/form-data"' : '';
  const body = '<form action="' + escape(formUrl) + '" method="post"' + encoding + '>' +
    '<input type="hidden" name="form_token" value="' + escape(token) + '">' + fields +
    imageAttachmentInput(recordAttachmentOptions(pkg, existing),presentation) +
    savedAttachments(recordAttachmentMetadata(existing), attachmentPrefix, markup) +
    '<button type="submit">' + markup('保存记录','Save record') + '</button></form>';
  const title = existing ? ['编辑修订','Edit record'] : ['参数录入','Data entry'];
  return document(pkg.title, title, anchor(listUrl, markup('查看记录列表','View records')), body, presentation);
}

function valueOf(row, ref, field) {
  return own(row.values, ref) ? displayFieldValue(field, row.values[ref]) : '—';
}

function submittedTime(row) {
  return '<time data-ipm-local-time datetime="' + escape(row.submitted_at) + '">' +
    escape(row.submitted_at.slice(0, 19).replace('T', ' ') + ' UTC') + '</time>';
}

const recordListStyles = `
.work-package-list header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.8rem 1rem;border:0;padding:0 0 .6rem}
.work-package-list header h1{font-weight:740;letter-spacing:-.035em;min-width:0}
.work-package-list header nav{display:flex;flex-wrap:wrap;gap:.5rem;margin:0;min-width:0}
.work-package-list header nav a{display:inline-flex;align-items:center;justify-content:center;min-height:44px;margin:0;
  padding:.5rem .75rem;border:1px solid transparent;border-radius:.58rem;font-weight:650;text-align:center;text-decoration:none}
.work-package-list header nav a:not(.ipm-next-link){border-color:#aebaaf;background:transparent;color:inherit}
.work-package-list header nav a:focus-visible,.record-list a:focus-visible{outline-offset:2px}
.record-list th{white-space:nowrap}.record-list .record-label{display:none}
.record-list caption{color:#475b52;font-size:.9rem}
@media(max-width:680px){
  .work-package-list main{min-height:100vh;margin:0;padding:1.1rem 1rem;background:transparent;border:0;border-radius:0}
  .work-package-list header{display:grid;grid-template-columns:minmax(0,1fr);gap:.75rem;padding-bottom:.9rem}
  .work-package-list header h1{font-size:clamp(1.38rem,5.8vw,1.72rem);line-height:1.26;letter-spacing:normal}
  .work-package-list header nav{width:100%;gap:.45rem}
  .work-package-list header nav a{font-size:.86rem;padding:.42rem .66rem}
  .work-package-list .scroll{overflow:visible}
  .record-list,.record-list caption,.record-list tbody{display:block;width:100%}
  .record-list thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .record-list caption{padding:.15rem 0 .35rem}
  .record-list.ipm-excel{background:transparent;border:0}
  .record-list tbody tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.53rem .75rem;
    background:white;border:1px solid #dce5df;border-radius:.85rem;padding:.85rem .9rem .3rem;margin:.5rem 0 .8rem}
  .record-list.ipm-excel tbody tr{background:white}
  .record-list td,.record-list.ipm-excel td{display:block;border:0;padding:0;min-width:0;line-height:1.36;overflow-wrap:anywhere}
  .record-list td.record-number{display:none}
  .record-list .record-label{display:block;font-size:.75rem;font-weight:450;color:#50685c;margin-bottom:.12rem}
  .record-list .record-data{font-weight:620;font-variant-numeric:tabular-nums}
  .record-list .record-primary{grid-column:1/-1;padding-bottom:.2rem}
  .record-list .record-primary .record-data{font-size:1.16rem;font-weight:740}
  .record-list .record-attachments{grid-column:1/-1;padding-bottom:.18rem}
  .record-list .record-files{display:flex;flex-wrap:wrap;gap:.55rem;margin-top:.22rem}
  .record-list .record-files a{min-width:0;max-width:100%}
  .record-list .record-files .ipm-image-link{width:min(30%,7rem);gap:.3rem}
  .record-list .record-files .ipm-thumb{width:100%;height:auto;aspect-ratio:4/3;max-width:none;max-height:none;margin:0}
  .record-list .record-files a span{font-size:.75rem}
  .record-list td.record-time,.record-list td.record-actions{order:1;border-top:1px solid #e1e8e3;align-self:stretch}
  .record-list td.record-time{grid-column:1;padding:.5rem 0;font-size:.75rem;color:#50685c}
  .record-list .record-time .record-label{display:none}
  .record-list .record-time time{white-space:normal}
  .record-list td.record-actions{grid-column:2;text-align:right}
  .record-list .record-actions a{display:inline-flex;align-items:center;gap:.45rem;min-height:44px;
    font-size:.86rem;font-weight:650;text-decoration:none}
  .record-list .record-actions a::after{content:'›';font-size:1.15em}
  .work-package-list .ipm-brand{margin-top:1.1rem;font-size:.75rem;color:#50685c}
}`;

function recordsList(pkg, rows, link, branding = undefined) {
  const tableEntry = Array.from(pkg.fields).find(([, f]) => f.type === 'table');
  const appearanceSpec = tableEntry && !pkg.appearance?.layout && !branding?.layout ? { ...pkg.appearance, layout: 'wide' } : pkg.appearance;
  const presentation = pageAppearance(appearanceSpec, branding);
  const {markup} = presentation;
  const labelOnMobile = label => '<span class="record-label" aria-hidden="true">' + label + '</span>';
  const csvLink = rows.length ? anchor(link('/records.csv'), markup('导出 CSV','Export CSV')) : '';
  const newRecord = (tableEntry
    ? anchor(link('/form'), markup('继续添加','Add & merge'), 'ipm-next-link') + anchor(link('/fresh'), markup('全新录入','Start fresh'))
    : anchor(link('/form'), markup('新增录入','Add record'), 'ipm-next-link')) + csvLink;
  let content = '<p>' + markup('暂无录入记录。','No records yet.') + '</p>';
  if (rows.length && tableEntry && pkg.fields.size === 1) {
    const [tableRef, tableField] = tableEntry;
    const chronological = [...rows].reverse();
    const merged = [];
    for (const batch of chronological) {
      const list = Array.isArray(batch.values?.[tableRef]) ? batch.values[tableRef] : [];
      for (const item of list) merged.push({ batch, item });
    }
    if (merged.length) {
      const columns = tableField.columns.map(col => ({ col, label: presentation.fieldLabel(col.ref, col.label) }));
      const headings = columns.map(({ label }) => '<th scope="col">' + label + '</th>').join('');
      const primary = columns.findIndex(({ col }) => !['image','number','date'].includes(col.type));
      const timeLabel = markup('录入时间','Submitted at');
      const body = merged.map(({ batch, item }, idx) => {
        const cells = columns.map(({ col, label }, index) => {
          const cell = own(item, col.ref) ? item[col.ref] : undefined;
          if (col.type === 'image') {
            const items = Array.isArray(cell) ? cell : (cell ? [cell] : []);
            const prefix = '/w/' + encodeURIComponent(pkg.id) + '/records/' + encodeURIComponent(batch.record_id) + '/attachments/';
            const files = items.length ? items.map(it => attachmentLink(it, prefix, markup)).join(' ')
              : markup('未上传', 'Not provided');
            return '<td class="record-attachments">' + labelOnMobile(label) + '<div class="record-files">' + files + '</div></td>';
          }
          const saved = displayFieldValue(col, cell);
          return '<td' + (index === primary ? ' class="record-primary"' : '') + '>' +
            labelOnMobile(label) + '<span class="record-data">' + (saved == null ? '—' : escape(saved)) + '</span></td>';
        }).join('');
        return '<tr><td class="ipm-row-num record-number">' + (idx + 1) + '</td>' + cells +
          '<td class="record-time">' + labelOnMobile(timeLabel) + submittedTime(batch) + '</td><td class="record-actions">' +
          anchor(link('/records/' + batch.record_id), markup('查看批次','Batch')) + '</td></tr>';
      }).join('');
      content = '<div class="scroll"><table class="ipm-excel record-list" role="table"><caption>' + markup('共 ' + merged.length + ' 条明细（' + rows.length + ' 批）','Items: ' + merged.length + ' (' + rows.length + ' batches)') + '</caption>' +
        '<thead><tr><th scope="col" class="ipm-row-num">#</th>' + headings + '<th scope="col">' + timeLabel + '</th><th scope="col">' + markup('详情','Details') + '</th></tr></thead>' +
        '<tbody>' + body + '</tbody></table></div>';
    }
  } else if (rows.length) {
    const columns = pkg.columns.map(ref => {
      const field = pkg.fields.get(ref);
      return { ref, field, label: presentation.fieldLabel(ref, field.label) };
    });
    const headings = columns.map(({ label }) => '<th scope="col">' + label + '</th>').join('');
    const timeLabel = markup('录入时间','Submitted at');
    const body = rows.map(row => {
      const cells = columns.map(({ ref, field, label }, index) => '<td' + (index === 0 ? ' class="record-primary"' : '') +
        '>' + labelOnMobile(label) + '<span class="record-data">' + escape(valueOf(row, ref, field)) + '</span></td>').join('');
      return '<tr><td class="record-time">' + labelOnMobile(timeLabel) + submittedTime(row) + '</td>' + cells + '<td class="record-actions">' +
        anchor(link('/records/' + row.record_id), markup('查看详情','View details')) + '</td></tr>';
    }).join('');
    content = '<div class="scroll"><table class="record-list" role="table"><caption>' + markup('共 ' + rows.length + ' 条记录','Records: ' + rows.length) + '</caption>' +
      '<thead><tr><th scope="col">' + timeLabel + '</th>' + headings +
      '<th scope="col">' + markup('详情','Details') + '</th></tr></thead>' +
      '<tbody>' + body + '</tbody></table></div>';
  }
  return document(pkg.title, ['记录列表','Records'], newRecord, content,
    { ...presentation, css: presentation.css + recordListStyles }, { recordList: true });
}

function recordDetail(pkg, row, link, branding = undefined) {
  const hasTable = Array.from(pkg.fields.values()).some(f => f.type === 'table');
  const appearanceSpec = hasTable && !pkg.appearance?.layout && !branding?.layout ? { ...pkg.appearance, layout: 'wide' } : pkg.appearance;
  const presentation = pageAppearance(appearanceSpec, branding);
  const {markup} = presentation;
  const scalarFields = [];
  const tableBlocks = [];
  const attPrefix = '/w/' + encodeURIComponent(pkg.id) + '/records/' + encodeURIComponent(row.record_id) + '/attachments/';
  for (const [ref, field] of pkg.fields) {
    if (field.type === 'table') {
      const rowsVal = own(row.values, ref) ? row.values[ref] : [];
      const cols = field.columns;
      const headings = '<th scope="col" class="ipm-row-num">#</th>' + cols.map(c => '<th scope="col">' + presentation.fieldLabel(c.ref, c.label) + '</th>').join('');
      const body = (Array.isArray(rowsVal) ? rowsVal : []).map((r, i) => '<tr><td class="ipm-row-num">' + (i + 1) + '</td>' +
        cols.map(c => {
          const cell = own(r, c.ref) ? r[c.ref] : undefined;
          if (c.type === 'image') {
            const items = Array.isArray(cell) ? cell : (cell ? [cell] : []);
            if (!items.length) return '<td>' + markup('未上传', 'Not provided') + '</td>';
            return '<td>' + items.map(it => attachmentLink(it, attPrefix, markup)).join(' ') + '</td>';
          }
          const saved = displayFieldValue(c, cell);
          return '<td>' + (saved == null ? '—' : escape(saved)) + '</td>';
        }).join('') + '</tr>').join('');
      tableBlocks.push('<section><h2>' + presentation.fieldLabel(ref, field.label) + '</h2><div class="scroll"><table class="ipm-excel"><thead><tr>' + headings + '</tr></thead><tbody>' + body + '</tbody></table></div></section>');
    } else {
      scalarFields.push('<div><dt>' + presentation.fieldLabel(ref, field.label) + '</dt><dd>' + escape(valueOf(row, ref, field)) + '</dd></div>');
    }
  }
  const attachment = row.attachment
    ? '<p>' + markup('已保存附件：','Attachment saved: ') + attachmentLink(recordAttachmentMetadata(row), attPrefix, markup) + '</p>' : '';
  const content = '<section><p>' + markup('录入时间','Submitted at') + ' ' + submittedTime(row) +
    '</p>' + (scalarFields.length ? '<dl>' + scalarFields.join('') + '</dl>' : '') + attachment + '</section>' + tableBlocks.join('');
  return document(pkg.title, ['记录详情','Record details'], anchor(link('/records'), markup('返回列表','Back to records')) +
    anchor(link('/records/' + row.record_id + '/edit'), markup('编辑修订','Edit')) +
    anchor(link('/form'), markup('新增录入','Add record')), content, presentation);
}


function readRecord(directory, recordId) {
  try {
    try {
      return JSON.parse(readFileSync(join(directory, recordId, 'record.json'), 'utf8'));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      // Older revisions could leave the JSON in its original file and put photos in the record directory.
      return JSON.parse(readFileSync(join(directory, recordId + '.json'), 'utf8'));
    }
  } catch (error) {
    if (error.code === 'ENOENT') throw new PageError(404, 'record_not_found');
    throw error;
  }
}

function writeRecordAttachments(directory, upload, rowUploads) {
  if (upload) writeFileSync(join(directory, 'attached-image'), upload.image, { mode: 0o600 });
  if (!rowUploads?.size) return;
  const attachments = join(directory, 'attachments');
  mkdirSync(attachments, directoryMode);
  for (const itemOrArray of rowUploads.values()) {
    for (const item of Array.isArray(itemOrArray) ? itemOrArray : [itemOrArray]) {
      writeFileSync(join(attachments, item.metadata.attachment_id), item.image, { flag: 'wx', mode: 0o600 });
    }
  }
}

function readRecords(directory) {
  const ids = new Set(readdirSync(directory, {withFileTypes:true})
    .map(entry => entry.isDirectory() ? entry.name : entry.name.endsWith('.json') ? entry.name.slice(0,-5) : '')
    .filter(validPageId));
  return Array.from(ids, id => readRecord(directory, id))
    .sort((a, b) => b.submitted_at.localeCompare(a.submitted_at) || b.order.localeCompare(a.order) ||
      b.record_id.localeCompare(a.record_id));
}

function inlineRegistry(reference, {label, fields, list_columns, appearance, attachment}) {
  return {
    field_spec_version: '1.0',
    fields: Object.fromEntries(fields.map(({ref, ...field}) => [ref, field])),
    work_packages: {
      [reference]: {label, parameters: fields.map(({ref}) => ref),
        ...(list_columns === undefined ? {} : {list_columns}),
        ...(appearance === undefined ? {} : {appearance}),
        ...(attachment === undefined ? {} : {attachment})}
    }
  };
}

export function createWorkPackagePages(store) {
  const inlineDirectory = join(store.root, 'inline-work-packages');
  const references = new Map();
  for (const ref of Object.keys(store.registry.work_packages ?? {})) {
    if (validReference(ref)) references.set(packageId(store.contextDigest, ref), ref);
  }

  function loadInline(id) {
    try {
      return JSON.parse(readFileSync(join(inlineDirectory, id + '.json'), 'utf8'));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }

  function listInline() {
    if (!existsSync(inlineDirectory)) return [];
    return readdirSync(inlineDirectory)
      .filter(file => file.endsWith('.json') && validPageId(file.slice(0, -5)))
      .map(file => loadInline(file.slice(0, -5)))
      .map(({ref, definition}) => ({ref, label: definition.label}));
  }

  function registerInline(id, ref, definition) {
    if (references.has(id)) throw new PageError(409, 'work_package_definition_conflict');
    try {
      validateFieldContract(inlineRegistry(ref, definition));
    } catch {
      throw new PageError(400, 'invalid_work_package_definition');
    }
    mkdirSync(inlineDirectory, directoryMode);
    if (!publishOnce(inlineDirectory, id + '.json', JSON.stringify({ref, definition}))) {
      const {definition: existing} = loadInline(id);
      if (JSON.stringify(canonical(existing)) !== JSON.stringify(canonical(definition))) {
        throw new PageError(409, 'work_package_definition_conflict');
      }
    }
  }

  function prepare(id) {
    store.current();
    const declaredRef = references.get(id);
    const inline = declaredRef === undefined ? loadInline(id) : undefined;
    const ref = declaredRef ?? inline?.ref;
    if (ref === undefined) throw new PageError(404, 'work_package_not_found');
    const metadata = specification(inline ? inlineRegistry(ref, inline.definition) : store.registry, ref);
    const root = join(store.root, 'work-packages', id);
    const directory = inline ? join(root, 'records') :
      join(store.directory, 'work-package-records', recordsKey(store.registry, ref, metadata.fields));
    mkdirSync(root, directoryMode);
    mkdirSync(directory, directoryMode);
    if (!existsSync(join(root, 'secret'))) publishOnce(root, 'secret', randomBytes(32));
    const key = readFileSync(join(root, 'secret'));
    const recordAttachment = metadata.attachment?.multiple
      ? { ...metadata.attachment, multiple: false } : metadata.attachment;
    return { ...metadata, recordAttachment, id, directory, key, access: hmac(key, 'local-access') };
  }

  function open(ref, definition) {
    const id = packageId(store.contextDigest, ref);
    if (definition !== undefined) {
      store.current();
      registerInline(id, ref, definition);
    }
    const pkg = prepare(id);
    const root = '/w/' + pkg.id;
    return { package_ref: ref, title: pkg.title, form_path: root + '/form',
      list_path: root + '/records', access_key: pkg.access };
  }

  function findRecord(ref, recordId) {
    if (!validPageId(recordId)) throw new PageError(404, 'record_not_found');
    const pkg = prepare(packageId(store.contextDigest, ref));
    return {pkg, row: readRecord(pkg.directory, recordId.toLowerCase())};
  }

  function getRecord(ref, recordId) {
    const {pkg,row} = findRecord(ref, recordId);
    const visible = [];
    for (const [key, field] of pkg.fields) {
      if (own(row.values, key)) visible.push([key, displayFieldValue(field, row.values[key])]);
    }
    return { package_ref: ref, record_id: row.record_id, values: Object.fromEntries(visible),
      ...(row.attachment ? {attachment:row.attachment} : {}) };
  }

  function getAttachment(ref, recordId) {
    const {pkg,row} = findRecord(ref, recordId);
    if (!row.attachment) throw new PageError(404, 'attachment_not_found');
    return {metadata:row.attachment, image:readFileSync(join(pkg.directory, row.record_id, 'attached-image'))};
  }

  async function handle(req, res, {origin, authenticate, readSubmission, headers, csp}) {
    if (!req.url?.startsWith('/') || req.url.startsWith('//')) throw new PageError(404, 'not_found');
    const url = new URL(req.url, origin);
    const attRoute = /^\/w\/([a-f0-9-]+)\/records\/([a-f0-9-]+)\/attachments\/([a-f0-9-]+)$/i.exec(url.pathname);
    if (attRoute && url.origin === origin && validPageId(attRoute[1]) && validPageId(attRoute[2]) && validPageId(attRoute[3])) {
      if (req.method !== 'GET') throw new PageError(405, 'method_not_allowed');
      if (authenticate) {
        const identity = await authenticate(req);
        if (!identity || !scopeKeys.every(k => identity[k] === store.registry[k]) || url.searchParams.has('k')) {
          throw new PageError(403, 'access_denied');
        }
      }
      const pkg = prepare(attRoute[1]);
      if (!authenticate && (url.searchParams.getAll('k').length !== 1 || !sameSecret(url.searchParams.get('k'), pkg.access))) {
        throw new PageError(403, 'access_denied');
      }
      const row = readRecord(pkg.directory, attRoute[2]);
      const wholeMetadata = recordAttachmentMetadata(row);
      const wholeRecordAttachment = wholeMetadata?.attachment_id === attRoute[3] ? wholeMetadata : undefined;
      let metadata = wholeRecordAttachment;
      for (const val of Object.values(row.values ?? {})) {
        if (metadata) break;
        const rowsList = Array.isArray(val) ? val : (isObject(val) && Array.isArray(val.rows) ? val.rows : null);
        if (!rowsList) continue;
        for (const item of rowsList) {
          if (!isObject(item)) continue;
          for (const cell of Object.values(item)) {
            const list = Array.isArray(cell) ? cell : [cell];
            const hit = list.find(c => isObject(c) && c.attachment_id === attRoute[3]);
            if (hit) { metadata = hit; break; }
          }
          if (metadata) break;
        }
        if (metadata) break;
      }
      if (!metadata) throw new PageError(404, 'attachment_not_found');
      const file = wholeRecordAttachment ? ['attached-image'] : ['attachments', attRoute[3]];
      const image = readFileSync(join(pkg.directory, row.record_id, ...file));
      res.writeHead(200, { ...headers, ...browserAttachmentHeaders(metadata, image), 'content-length': image.length });
      res.end(image);
      return;
    }
    const route = /^\/w\/([a-f0-9-]+)\/(form|records|records\.csv|fresh)(?:\/([a-f0-9-]+)(?:\/(edit))?)?$/.exec(url.pathname);
    if (!route || url.origin !== origin || !validPageId(route[1]) ||
        (route[3] && (route[2] !== 'records' || !validPageId(route[3])))) throw new PageError(404, 'not_found');
    const isEdit = route[4] === 'edit';
    if (req.method !== 'GET' && !(req.method === 'POST' && (route[2] === 'form' || isEdit))) throw new PageError(405, 'method_not_allowed');

    if (authenticate) {
      const identity = await authenticate(req);
      if (!identity || !scopeKeys.every(k => identity[k] === store.registry[k]) || url.searchParams.has('k')) {
        throw new PageError(403, 'access_denied');
      }
    }
    const pkg = prepare(route[1]);
    if (!authenticate && (url.searchParams.getAll('k').length !== 1 || !sameSecret(url.searchParams.get('k'), pkg.access))) {
      throw new PageError(403, 'access_denied');
    }
    if (route[2] === 'fresh') {
      const fields = Array.from(pkg.fields, ([ref, field]) => ({ ref, ...field }));
      const spec = {
        title: pkg.title,
        purpose: pkg.title,
        blocks: fields.map(f => ({ kind: 'input', field_ref: f.ref })),
        fields,
        actions: [{ kind: 'submit_response', reference: 'page-submit' }],
        ...(pkg.appearance ? { appearance: pkg.appearance } : {}),
        ...(pkg.attachment ? { attachment: pkg.attachment } : {})
      };
      const fresh = store.generate({ request_id: randomUUID(), specification: spec });
      const target = '/p/' + fresh.data.page_id + (authenticate ? '' : '?k=' + fresh.data.access);
      res.writeHead(303, { ...headers, location: target });
      res.end();
      return;
    }

    if (route[2] === 'records.csv') {
      const rows = readRecords(pkg.directory);
      const tableEntry = Array.from(pkg.fields).find(([, f]) => f.type === 'table');
      let csv;
      if (tableEntry && pkg.fields.size === 1) {
        const [tRef, tField] = tableEntry;
        const merged = [];
        for (const batch of [...rows].reverse()) {
          const list = Array.isArray(batch.values?.[tRef]) ? batch.values[tRef] : [];
          for (const item of list) merged.push({ batch, item });
        }
        csv = toCsv(['#', ...tField.columns.map(c => c.label), '录入时间'],
          merged.map(({ batch, item }, i) => [i + 1, ...tField.columns.map(c => displayFieldValue(c, item?.[c.ref])), batch.submitted_at]));
      } else {
        const cols = pkg.columns.map(ref => ({ ref, label: pkg.fields.get(ref).label }));
        csv = toCsv(['#', ...cols.map(c => c.label), '录入时间'],
          rows.map((r, i) => [i + 1, ...cols.map(c => valueOf(r, c.ref, pkg.fields.get(c.ref))), r.submitted_at]));
      }
      res.writeHead(200, { ...headers, 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="records.csv"' });
      res.end(csv);
      return;
    }
    const audience = authenticate ? 'gateway:' + origin : 'local';
    const link = suffix => '/w/' + pkg.id + suffix + (authenticate ? '' : '?k=' + pkg.access);
    const signature = id => hmac(pkg.key, JSON.stringify(['submission', audience, id]));
    const editSignature = (id, revision) => hmac(pkg.key, JSON.stringify(['edit', audience, id, revision]));
    if (req.method === 'POST' && isEdit) {
      if (req.headers.origin !== origin) throw new PageError(403, 'origin_denied');
      const allowRowImages = fieldsHaveImages(pkg.fields);
      const editUrl = link('/records/' + route[3] + '/edit');
      const beforeRead = readRecord(pkg.directory, route[3]);
      const attachment = recordAttachmentOptions(pkg, beforeRead);
      const { form, upload, rowUploads } = await readSubmission(req, attachment, editUrl, pkg.appearance, { allowRowImages });
      const token = form.get('form_token') ?? '';
      const [id, revision, sig] = token.split('.');
      if (form.getAll('form_token').length !== 1 || token !== id + '.' + revision + '.' + sig ||
          id !== route[3] || !sameSecret(sig, editSignature(id, revision))) throw new PageError(403, 'invalid_form');
      store.current();
      const existing = readRecord(pkg.directory, route[3]);
      const { fields: values } = validateFormAt(editUrl, () => {
        if (revision !== recordRevision(existing)) {
          throw new AnswerError('此记录已有新的修订，请重新打开再编辑。', 'record_changed');
        }
        return parseFormValues(pkg.fields, form, rowUploads, { previousValues: existing.values });
      }, pkg.appearance);
      const history = Array.isArray(existing.history) ? existing.history : [];
      const updated = {
        ...existing,
        values,
        updated_at: new Date().toISOString(),
        history: [...history, { edited_at: new Date().toISOString(), values: existing.values }],
        ...(upload ? { attachment: upload.metadata } : {})
      };
      const folder = join(pkg.directory, existing.record_id);
      const recordDirectoryExists = existsSync(folder);
      const contents = JSON.stringify(updated);
      if (!recordDirectoryExists && (upload || rowUploads?.size)) {
        const published = publishDirectory(pkg.directory, existing.record_id, stage => {
          writeRecordAttachments(stage, upload, rowUploads);
          writeFileSync(join(stage, 'record.json'), contents, { flag: 'wx', mode: 0o600 });
        });
        if (!published) throw new PageError(409, 'submission_conflict');
      } else {
        if (recordDirectoryExists) writeRecordAttachments(folder, upload, rowUploads);
        const targetFile = recordDirectoryExists ? join(folder, 'record.json') : join(pkg.directory, existing.record_id + '.json');
        const temporary = targetFile + '.tmp-' + randomUUID();
        writeFileSync(temporary, contents, { mode: 0o600 });
        renameSync(temporary, targetFile);
      }
      res.writeHead(303, { ...headers, location: link('/records') });
      res.end();
      return;
    }
    if (req.method === 'POST') {
      if (req.headers.origin !== origin) throw new PageError(403, 'origin_denied');
      const allowRowImages = fieldsHaveImages(pkg.fields);
      const {form, upload, rowUploads} = await readSubmission(req, pkg.recordAttachment, link('/form'), pkg.appearance, { allowRowImages });
      const token = form.get('form_token') ?? '';
      const [id, sig] = token.split('.');
      if (form.getAll('form_token').length !== 1 || token !== id + '.' + sig ||
          !validPageId(id) || !sameSecret(sig, signature(id))) throw new PageError(403, 'invalid_form');
      const { fields: values } = validateFormAt(link('/form'), () => parseFormValues(pkg.fields, form, rowUploads), pkg.appearance);
      store.current();
      const row = { record_id: id, submitted_at: new Date().toISOString(),
        order: process.hrtime.bigint().toString().padStart(24, '0'), values,
        ...(upload ? {attachment:upload.metadata} : {}) };
      const filename = id + '.json';
      const hasFiles = Boolean(pkg.attachment || rowUploads?.size);
      const published = hasFiles
        ? !existsSync(join(pkg.directory, filename)) && publishDirectory(pkg.directory, id, stage => {
            writeFileSync(join(stage, 'record.json'), JSON.stringify(row), {flag:'wx',mode:0o600});
            writeRecordAttachments(stage, upload, rowUploads);
          })
        : !existsSync(join(pkg.directory, id)) && publishOnce(pkg.directory, filename, JSON.stringify(row));
      if (!published) {
        const saved = readRecord(pkg.directory, id);
        if (JSON.stringify(withoutAttachmentIds(saved.values)) !== JSON.stringify(withoutAttachmentIds(values)) ||
            JSON.stringify(withoutAttachmentIds(saved.attachment)) !== JSON.stringify(withoutAttachmentIds(row.attachment))) {
          throw new PageError(409, 'submission_conflict');
        }
      }
      res.writeHead(303, { ...headers, location: link('/records') });
      res.end();
      return;
    }

    let html;
    if (route[2] === 'form') {
      const id = randomUUID();
      html = parametersForm(pkg, link('/form'), link('/records'), id + '.' + signature(id), undefined, store.registry?.branding);
    } else if (route[3] && isEdit) {
      const existing = readRecord(pkg.directory, route[3]);
      const revision = recordRevision(existing);
      const token = route[3] + '.' + revision + '.' + editSignature(route[3], revision);
      html = parametersForm(pkg, link('/records/' + route[3] + '/edit'), link('/records'), token, existing, store.registry?.branding);
    } else if (route[3]) {
      html = recordDetail(pkg, readRecord(pkg.directory, route[3]), link, store.registry?.branding);
    } else {
      html = recordsList(pkg, readRecords(pkg.directory), link, store.registry?.branding);
    }
    res.writeHead(200, { ...headers, 'content-type': 'text/html; charset=utf-8', 'content-security-policy': csp });
    res.end(html);
  }
  return { describe: open, open, getRecord, getAttachment, listInline, matches: pathname => typeof pathname === 'string' && pathname.startsWith('/w/'), handle };
}
