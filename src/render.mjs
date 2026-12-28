import { dashboardKind, dashboardBlock, dashboardHeader, dashboardStyles } from './dashboard.mjs';
import { escape, pageAppearance } from './appearance.mjs';
import { allowsAttachmentType, attachmentAccept, canPreviewText, isDocumentAttachment } from './attachment.mjs';
import { validPageSpecification } from './schema.mjs';
import { version } from './version.mjs';
import { renderProductPage } from './product-render.mjs';
import { AnswerError, UnknownReference, validateFieldDefinition, normalizeFieldInput as cleanValue, readSubmittedField, displayFieldValue, computeExactDecimal } from './field-rules.mjs';

export { AnswerError, UnknownReference };

const own = (obj, key) => obj != null && Object.hasOwn(obj, key);
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const hasLabel = v => typeof v === 'string' && v.trim() !== '';
const scalar = v => typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v));
const pageSubmit = { reference: 'page-submit', kind: 'submit_response', label: '提交' };
const columnName = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
export function pageBrand(presentation) {
  return '<footer class="ipm-brand">'+presentation.menu+'<div>'+(presentation.brandFooter ?? '')+
    presentation.markup('即页 · IPM','Instant Page MCP · IPM')+' <span>v'+escape(version)+'</span></div></footer>'+
    presentation.script;
}

function lookup(registry, group, ref) {
  if (!object(registry?.[group]) || !own(registry[group], ref)) throw new UnknownReference('页面引用在当前上下文不可用。');
  const source = registry[group][ref];
  if (!object(source) || !hasLabel(source.label)) throw new UnknownReference('页面引用缺少有效定义。');
  return source;
}

function fieldDefinition(registry, ref) {
  return validateFieldDefinition(lookup(registry, 'fields', ref));
}

export function resolvePageFields(spec, registry) {
  const inlineFields = new Map();
  for (const {ref, ...definition} of spec.fields ?? []) {
    if (inlineFields.has(ref) || own(registry?.fields, ref)) {
      throw new UnknownReference('本页字段标识重复或与当前上下文字段冲突。');
    }
    inlineFields.set(ref, validateFieldDefinition(definition, { allowTable: true }));
  }
  const fields = new Map();
  for (const block of spec.blocks) {
    if (block.kind !== 'input') continue;
    const ref = block.field_ref;
    if (fields.has(ref)) throw new UnknownReference('同一页面重复引用输入字段。');
    fields.set(ref, inlineFields.get(ref) ?? fieldDefinition(registry, ref));
  }
  for (const ref of inlineFields.keys()) {
    if (!fields.has(ref)) throw new UnknownReference('本页字段必须放入输入区块。');
  }
  return fields;
}

export function fieldsHaveImages(fields) {
  for (const field of fields.values()) {
    if (field.type === 'table' && field.columns.some(col => col.type === 'image')) return true;
  }
  return false;
}

export function pageHasImageUpload(spec, registry) {
  return Boolean(spec?.attachment) || fieldsHaveImages(resolvePageFields(spec, registry));
}

export function toCsv(headers, rows) {
  const esc = v => {
    const raw = v == null ? '' : Array.isArray(v) ? v.map(x => x?.filename ?? x).join('; ') : (typeof v === 'object' ? (v.filename ?? JSON.stringify(v)) : String(v));
    const safe = /^[=+\-@\t\r]/.test(raw) ? "'" + raw : raw;
    return /[",\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  };
  const lines = [headers.map(esc).join(','), ...rows.map(r => r.map(esc).join(','))];
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

function resolve(spec, registry) {
  if (!validPageSpecification(spec)) throw new UnknownReference('页面声明格式无效。');
  const fields = resolvePageFields(spec, registry);
  const actions = new Map();
  const blocks = spec.blocks.map(b => {
    if (dashboardKind(b) || b.kind === 'narrative' || b.kind === 'product') return b;
    if (b.kind === 'input') return { ...b, source: fields.get(b.field_ref) };
    if (b.kind === 'facts') {
      const source = lookup(registry,'facts',b.source_ref);
      if (!Array.isArray(source.items) || source.items.some(i => !object(i) || !hasLabel(i.label) || !scalar(i.value)))
        throw new UnknownReference('资料条目无效。');
      return { ...b, source };
    }
    const source = lookup(registry,'tables',b.source_ref);
    if (!object(source.columns) || !Array.isArray(source.rows)) throw new UnknownReference('表格定义无效。');
    const cols = b.columns ?? Object.keys(source.columns);
    if (cols.length < 1 || cols.length > 8 || cols.some(k => !columnName.test(k) || !own(source.columns,k) || !hasLabel(source.columns[k])) ||
      source.rows.some(row => !object(row) || cols.some(k => (own(row,k) && row[k] !== null && !scalar(row[k])))))
      throw new UnknownReference('表格列或数据类型无效。');
    return { ...b, source, cols };
  });
  for (const a of spec.actions) {
    const usePageSubmit = (spec.fields?.length > 0 || spec.attachment) && a.reference === pageSubmit.reference &&
      !own(registry?.actions, a.reference);
    const useInlineApproval = (a.kind === 'decide_approval' || a.kind === 'submit_response') && a.label && !own(registry?.actions, a.reference);
    const source = usePageSubmit ? pageSubmit : useInlineApproval ? { reference: a.reference, kind: a.kind, label: a.label } : lookup(registry,'actions',a.reference);
    if (source.kind !== a.kind || actions.has(a.reference)) throw new UnknownReference('页面操作未授权或重复。');
    actions.set(a.reference,source);
  }
  if (spec.attachment && !actions.size) throw new UnknownReference('图片附件需要一个提交动作。');
  return { blocks, fields, actions };
}

const tableCellKey = /^field\.([A-Za-z0-9_一-鿿][A-Za-z0-9_.一-鿿-]{0,127})\[([0-9]+)\]\.([A-Za-z0-9_一-鿿][A-Za-z0-9_.一-鿿-]{0,127})$/;
const tableSelectKey = /^field\.([A-Za-z0-9_一-鿿][A-Za-z0-9_.一-鿿-]{0,127})\.__selected$/;
const tableRows = value => Array.isArray(value) ? value : Array.isArray(value?.rows) ? value.rows : [];
const attachmentsIn = value => Array.isArray(value) ? value : value ? [value] : [];

export function parseFormValues(fields, params, rowUploads = new Map(), { requireAction = false, actions, previousValues } = {}) {
  const seen = new Set(), submitted = new Map(), tableCells = new Map(), tableSelected = new Map();
  let action;
  const recordTableCell = (tableRef, rowIdxText, colRef, value) => {
    const field = fields.get(tableRef);
    if (!field || field.type !== 'table' || (colRef !== '__row_id' && !field.columns.some(c => c.ref === colRef))) {
      throw new AnswerError('表单包含未声明的字段。');
    }
    const rowIdx = Number(rowIdxText);
    if (!Number.isSafeInteger(rowIdx) || rowIdx < 0 || rowIdx > 200) throw new AnswerError('表格行号无效。');
    let rows = tableCells.get(tableRef);
    if (!rows) { rows = new Map(); tableCells.set(tableRef, rows); }
    let row = rows.get(rowIdx);
    if (!row) { row = new Map(); rows.set(rowIdx, row); }
    row.set(colRef, value);
  };
  for (const [key, raw] of params) {
    if (key === 'form_token') {
      if (seen.has(key)) throw new AnswerError('表单字段重复。');
      seen.add(key);
      continue;
    }
    if (requireAction && key === 'action') {
      if (seen.has(key)) throw new AnswerError('表单字段重复。');
      seen.add(key);
      action = raw;
      continue;
    }
    const selMatch = tableSelectKey.exec(key);
    if (selMatch) {
      const tRef = selMatch[1];
      const f = fields.get(tRef);
      if (!f || f.type !== 'table' || !f.selectable) throw new AnswerError('表单包含未声明的字段。');
      const idx = Number(raw);
      if (!Number.isSafeInteger(idx) || idx < 0 || idx > 200) throw new AnswerError('表格行号无效。');
      let set = tableSelected.get(tRef);
      if (!set) { set = new Set(); tableSelected.set(tRef, set); }
      if (f.selectable === 'single' && set.size > 0) throw new AnswerError('只能选择一行。');
      set.add(idx);
      continue;
    }
    const cellMatch = tableCellKey.exec(key);
    if (cellMatch) {
      if (seen.has(key)) throw new AnswerError('表单字段重复。');
      seen.add(key);
      recordTableCell(cellMatch[1], cellMatch[2], cellMatch[3], raw.trim());
      continue;
    }
    const ref = key.slice(6);
    if (!key.startsWith('field.') || !fields.has(ref) || fields.get(ref).type === 'table') {
      throw new AnswerError('表单包含未声明的字段。');
    }
    if (fields.get(ref).type === 'multiselect') {
      const arr = submitted.get(ref) ?? [];
      arr.push(raw.trim());
      submitted.set(ref, arr);
      continue;
    }
    if (seen.has(key)) throw new AnswerError('表单字段重复。');
    seen.add(key);
    submitted.set(ref, raw.trim());
  }
  for (const [key, upload] of rowUploads) {
    const cellMatch = tableCellKey.exec(key);
    if (!cellMatch) throw new AnswerError('请只向声明的图片字段上传图片。', 'invalid_attachment');
    const [, tableRef, rowIdxText, colRef] = cellMatch;
    const field = fields.get(tableRef);
    const col = field?.type === 'table' ? field.columns.find(c => c.ref === colRef) : undefined;
    if (!col || col.type !== 'image') throw new AnswerError('请只向声明的图片字段上传图片。', 'invalid_attachment');
    recordTableCell(tableRef, rowIdxText, colRef, upload);
  }
  if (requireAction && !actions?.has(action)) throw new AnswerError('请选择本页允许的操作。');
  const values = [];
  for (const [ref, f] of fields) {
    if (f.type === 'table') {
      const minRows = f.min_rows ?? (f.required ? 1 : 0);
      const maxRows = f.max_rows ?? 50;
      const rawRows = tableCells.get(ref) ?? new Map();
      const rawSelected = tableSelected.get(ref) ?? new Set();
      const sortedIndices = [...rawRows.keys()].sort((a, b) => a - b);
      const previousRows = tableRows(previousValues?.[ref]);
      const reusedRows = new Set();
      const parsedRows = [];
      const selectedIndices = [];
      for (const idx of sortedIndices) {
        const rowMap = rawRows.get(idx);
        const rowId = rowMap.get('__row_id');
        let previousRow;
        if (previousValues && rowId) {
          const originalIndex = Number(rowId);
          if (String(originalIndex) !== rowId || !Number.isSafeInteger(originalIndex) ||
              !own(previousRows, originalIndex) || reusedRows.has(originalIndex)) {
            throw new AnswerError('原明细行已变化，请重新打开修订页。', 'record_changed');
          }
          previousRow = previousRows[originalIndex];
          reusedRows.add(originalIndex);
        }
        const hasAny = f.columns.some(col => {
          if (col.compute) return false;
          const v = rowMap.get(col.ref);
          return col.type === 'image' ? Boolean(v ?? (own(previousRow, col.ref) && previousRow[col.ref]))
            : (typeof v === 'string' && v !== '');
        });
        if (!hasAny) continue;
        const rowObj = {};
        const identity = previousValues ? previousRow?.row_id : rowId;
        if (typeof identity === 'string' && identity !== '') rowObj.row_id = identity;
        const displayRow = parsedRows.length + 1;
        for (const col of f.columns) {
          if (col.compute) {
            const operands = col.compute.refs.map(r => rowObj[r]);
            if (operands.every(v => typeof v === 'number' && Number.isFinite(v))) {
              const computed = computeExactDecimal(col.compute.op, operands, col.compute.precision ?? 2);
              if (computed !== undefined) rowObj[col.ref] = computed;
            }
            continue;
          }
          const rawVal = rowMap.get(col.ref);
          if (col.type === 'image') {
            const items = rawVal === undefined ? attachmentsIn(own(previousRow, col.ref) ? previousRow[col.ref] : undefined)
              : attachmentsIn(rawVal).map(upload => upload.metadata);
            if (!items.length) {
              if (col.required) {
                const err = new AnswerError('请附上原图。', 'attachment_required');
                err.fieldRef = `${ref}[${idx}].${col.ref}`;
                err.fieldLabel = `${f.label} · 第 ${displayRow} 行 · ${col.label}`;
                throw err;
              }
            } else {
              if (items.some(it => !allowsAttachmentType(it?.content_type, col.accept, true))) {
                const err = new AnswerError('请选择当前附件栏支持的有效文件。', 'invalid_attachment_type');
                err.fieldRef = `${ref}[${idx}].${col.ref}`;
                err.fieldLabel = `${f.label} · 第 ${displayRow} 行 · ${col.label}`;
                throw err;
              }
              if (!col.multiple && items.length > 1) {
                const err = new AnswerError('请只附上一张图片。', 'invalid_attachment');
                err.fieldRef = `${ref}[${idx}].${col.ref}`;
                err.fieldLabel = `${f.label} · 第 ${displayRow} 行 · ${col.label}`;
                throw err;
              }
              if (col.multiple && items.length > (col.max_files ?? 10)) {
                const err = new AnswerError('上传文件数量超出上限。', 'invalid_attachment');
                err.fieldRef = `${ref}[${idx}].${col.ref}`;
                err.fieldLabel = `${f.label} · 第 ${displayRow} 行 · ${col.label}`;
                throw err;
              }
              rowObj[col.ref] = col.multiple ? items : items[0];
            }
            continue;
          }
          try {
            const cleaned = readSubmittedField(col.ref, col, rawVal);
            if (cleaned !== undefined) {
              if (col.depends_on) {
                const pVal = rowObj[col.depends_on.field];
                const allowed = pVal !== undefined ? col.depends_on.options_by_value[String(pVal)] : undefined;
                if (allowed && !allowed.includes(cleaned)) throw new AnswerError('选项与前置条件不匹配。', 'invalid_choice');
              }
              rowObj[col.ref] = cleaned;
            }
          } catch (error) {
            if (error instanceof AnswerError) {
              error.fieldRef = `${ref}[${idx}].${col.ref}`;
              error.fieldLabel = `${f.label} · 第 ${displayRow} 行 · ${col.label}`;
            }
            throw error;
          }
        }
        if (rawSelected.has(idx)) selectedIndices.push(parsedRows.length);
        parsedRows.push(rowObj);
      }
      if (parsedRows.length < minRows) {
        const err = new AnswerError(`请至少填写 ${minRows} 行数据。`, 'table_min_rows');
        err.fieldRef = ref;
        err.fieldLabel = f.label;
        throw err;
      }
      if (parsedRows.length > maxRows) {
        const err = new AnswerError(`最多只能填写 ${maxRows} 行数据。`, 'table_max_rows');
        err.fieldRef = ref;
        err.fieldLabel = f.label;
        throw err;
      }
      if (f.selectable) {
        values.push([ref, {
          rows: parsedRows,
          selected_indices: selectedIndices,
          selected_rows: selectedIndices.map(i => parsedRows[i])
        }]);
      } else if (parsedRows.length > 0) {
        values.push([ref, parsedRows]);
      }
      continue;
    }
    const effectiveField = (requireAction && f.required_when?.actions?.includes(action) && !f.required)
      ? { ...f, required: true } : f;
    const value = readSubmittedField(ref, effectiveField, submitted.get(ref));
    if (value !== undefined) values.push([ref, value]);
  }
  const resultObj = Object.fromEntries(values);
  for (const [ref, f] of fields) {
    if (f.type !== 'table' && f.depends_on && Object.hasOwn(resultObj, ref)) {
      const pVal = resultObj[f.depends_on.field];
      const allowed = pVal !== undefined ? f.depends_on.options_by_value[String(pVal)] : undefined;
      if (allowed) {
        const chosen = Array.isArray(resultObj[ref]) ? resultObj[ref] : [resultObj[ref]];
        if (chosen.some(c => !allowed.includes(c))) {
          const err = new AnswerError('选项与前置条件不匹配。', 'invalid_choice');
          err.fieldRef = ref;
          err.fieldLabel = f.label;
          throw err;
        }
      }
    }
  }
  return { action, fields: resultObj };
}

export function validateAnswer(spec, registry, params, rowUploads = new Map()) {
  const { fields, actions } = resolve(spec, registry);
  const { action, fields: parsed } = parseFormValues(fields, params, rowUploads, { requireAction: true, actions });
  return { action: { kind: actions.get(action).kind, reference: action }, fields: parsed };
}

function pageInitialValues(spec, fields) {
  const values = new Map();
  for (const [ref, value] of Object.entries(spec.initial_values ?? {})) {
    const field = fields.get(ref);
    if (!field) throw new UnknownReference('预填值必须对应本页的输入字段。');
    if (field.type === 'table') {
      if (!Array.isArray(value)) throw new UnknownReference('表格预填值必须是行数组。');
      const colMap = new Map(field.columns.map(c => [c.ref, c]));
      const rows = value.map(row => {
        if (!object(row)) throw new UnknownReference('表格预填行必须是对象。');
        const out = {};
        for (const [colRef, cellVal] of Object.entries(row)) {
          if (colRef === 'row_id' && typeof cellVal === 'string') { out.row_id = cellVal; continue; }
          if (colRef === '_highlight' && typeof cellVal === 'boolean') { out._highlight = cellVal; continue; }
          const col = colMap.get(colRef);
          if (!col || col.type === 'image') throw new UnknownReference('表格预填列无效。');
          const raw = col.type === 'number' && typeof cellVal === 'number' ? String(cellVal) : cellVal;
          const cleaned = readSubmittedField(colRef, col, raw);
          if (cleaned !== undefined) out[colRef] = cleaned;
        }
        return out;
      });
      values.set(ref, rows);
      continue;
    }
    if (field.type === 'multiselect') {
      values.set(ref, readSubmittedField(ref, field, value));
      continue;
    }
    const raw = field.type === 'number' && typeof value === 'number' ? String(value) : value;
    values.set(ref, readSubmittedField(ref, field, raw));
  }
  return values;
}

function inputHtml(f,ref,id,locked,value,presentation=pageAppearance()) {
  const {text,markup,placeholder} = presentation;
  const label = '<label for="'+id+'">'+presentation.fieldLabel(ref,f.label)+(f.required?' <small>'+markup('必填','Required')+'</small>':'')+'</label>';
  if (locked) {
    const saved = displayFieldValue(f,value);
    const display = Array.isArray(saved) ? saved.join('、') : saved;
    return label+'<output id="'+id+'">'+(display == null || display === '' ? markup('未填写','Not provided') : escape(display))+'</output>';
  }
  const attrs = ' id="'+id+'" name="field.'+escape(ref)+'"'+(f.required?' required':'');
  if (f.type === 'multiselect') {
    const chosen = new Set(Array.isArray(value) ? value : []);
    return '<fieldset class="ipm-multiselect"><legend>'+presentation.fieldLabel(ref,f.label)+(f.required?' <small>'+markup('必填','Required')+'</small>':'')+'</legend><div class="ipm-checks">'+
      f.options.map((x, idx)=>'<label class="ipm-check"><input type="checkbox" id="'+id+'_'+idx+'" name="field.'+escape(ref)+'" value="'+escape(x)+'"'+(chosen.has(x)?' checked':'')+'> <span>'+escape(x)+'</span></label>').join('')+
      '</div></fieldset>';
  }
  const valueAttr = value === undefined ? '' : ' value="'+escape(value)+'"';
  const depAttrs = f.depends_on ? ' data-depends-field="' + escape(f.depends_on.field) + '" data-depends-map="' + escape(JSON.stringify(f.depends_on.options_by_value)) + '"' : '';
  if (f.type === 'select') return label+'<select'+attrs+depAttrs+'><option value=""'+presentation.label('请选择','Select an option')+'>'+text('请选择','Select an option')+'</option>'+
    f.options.map(x=>'<option value="'+escape(x)+'"'+(x===value?' selected':'')+'>'+escape(x)+'</option>').join('')+'</select>';
  if (f.format === 'secret') {
    const limits = (f.min_length !== undefined ? ' minlength="'+escape(f.min_length)+'"' : '') + ' maxlength="'+escape(f.max_length ?? 2000)+'"';
    return label+'<input'+attrs+' type="password" autocomplete="off"'+limits+valueAttr+'>';
  }
  if (f.format === 'cn_mobile') {
    return label+'<input'+attrs+' type="tel" inputmode="tel" autocomplete="tel" maxlength="17"'+placeholder('11 位手机号，可带 +86','11-digit mobile number, +86 optional')+valueAttr+'>';
  }
  if (f.format === 'cn_resident_id') {
    return label+'<input'+attrs+' type="text" inputmode="text" autocapitalize="characters" spellcheck="false" autocomplete="off" minlength="18" maxlength="18" pattern="[0-9]{17}[0-9Xx]"'+placeholder('18 位，末位可以是 X','18 characters, final X allowed')+valueAttr+'>';
  }
  const attr = (key, val) => val === undefined ? '' : ' '+key+'="'+escape(val)+'"';
  if (f.type === 'textarea' || f.type === 'text') {
    const limits = attr('minlength', f.min_length) + attr('maxlength', f.max_length ?? 2000);
    if (f.type === 'textarea') return label+'<textarea'+attrs+' rows="3"'+limits+'>'+escape(value ?? '')+'</textarea>';
    return label+'<input'+attrs+' type="text"'+limits+valueAttr+'>';
  }
  const limits = attr('min', f.min) + attr('max', f.max);
  const step = f.type === 'number' ? attr('step', f.integer ? '1' : 'any') : '';
  return label+'<input'+attrs+' type="'+f.type+'"'+step+limits+valueAttr+'>';
}

function cellInputHtml(col, tableRef, rowIdx, value, presentation) {
  const { text, placeholder } = presentation;
  const id = escape(tableRef) + '_' + rowIdx + '_' + escape(col.ref);
  const name = 'field.' + escape(tableRef) + '[' + rowIdx + '].' + escape(col.ref);
  const ro = Boolean(col.readonly || col.compute);
  const computeAttrs = col.compute ? ' data-compute-op="' + escape(col.compute.op) + '" data-compute-refs="' + escape(col.compute.refs.join(',')) + '" data-compute-prec="' + escape(col.compute.precision ?? 2) + '"' : '';
  const attrs = ' id="' + id + '" name="' + name + '" data-col="' + escape(col.ref) + '" aria-label="' + escape(col.label) + '"' +
    (ro ? ' readonly tabindex="-1" class="ipm-cell-ro"' : '') + computeAttrs;
  if (col.type === 'image') {
    const accept = attachmentAccept(col.accept, true);
    return '<input' + attrs + ' type="file" accept="' + accept + '"' + (col.multiple ? ' multiple' : '') + '>';
  }
  const valueAttr = value === undefined ? '' : ' value="' + escape(value) + '"';
  const depAttrs = col.depends_on ? ' data-depends-field="' + escape(col.depends_on.field) + '" data-depends-map="' + escape(JSON.stringify(col.depends_on.options_by_value)) + '"' : '';
  if (col.type === 'select') {
    return '<select' + attrs + depAttrs + '><option value=""' + presentation.label('请选择', 'Select') + '>' + text('请选择', 'Select') + '</option>' +
      col.options.map(x => '<option value="' + escape(x) + '"' + (x === value ? ' selected' : '') + '>' + escape(x) + '</option>').join('') + '</select>';
  }
  if (col.format === 'secret') {
    return '<input' + attrs + ' type="password" autocomplete="off"' + valueAttr + '>';
  }
  if (col.format === 'cn_mobile') {
    return '<input' + attrs + ' type="tel" inputmode="tel" maxlength="17"' + placeholder('11 位手机号', '11-digit mobile') + valueAttr + '>';
  }
  if (col.format === 'cn_resident_id') {
    return '<input' + attrs + ' type="text" autocapitalize="characters" spellcheck="false" minlength="18" maxlength="18"' + placeholder('18 位身份证号', '18-char ID') + valueAttr + '>';
  }
  const attr = (key, val) => val === undefined ? '' : ' ' + key + '="' + escape(val) + '"';
  if (col.type === 'textarea') {
    const limits = attr('minlength', col.min_length) + attr('maxlength', col.max_length ?? 2000);
    return '<textarea' + attrs + ' rows="1"' + limits + '>' + escape(value ?? '') + '</textarea>';
  }
  if (col.type === 'text') {
    const limits = attr('minlength', col.min_length) + attr('maxlength', col.max_length ?? 2000);
    return '<input' + attrs + ' type="text"' + limits + valueAttr + '>';
  }
  const limits = attr('min', col.min) + attr('max', col.max);
  const step = col.type === 'number' ? attr('step', col.integer ? '1' : 'any') : '';
  return '<input' + attrs + ' type="' + col.type + '"' + step + limits + valueAttr + '>';
}

function tableInputHtml(f, ref, id, locked, rowsValue, presentation = pageAppearance(), pageId = '', editAttachmentPrefix = '') {
  const { markup } = presentation;
  const showNumbers = f.row_numbers !== false;
  const minRows = f.min_rows ?? (f.required ? 1 : 0);
  const maxRows = f.max_rows ?? 50;
  const initialRows = f.initial_rows ?? Math.max(1, minRows);
  const allowAddRemove = f.allow_add_remove !== false && minRows < maxRows;
  const hasSummary = f.columns.some(c => c.summary);
  const heading = '<h2 id="' + id + '">' + presentation.fieldLabel(ref, f.label) +
    (f.required ? ' <small>' + markup('必填', 'Required') + '</small>' : '') + '</h2>';
  const selectAllHead = !locked && f.selectable
    ? '<th scope="col" class="ipm-row-sel">' + (f.selectable === 'multiple' ? '<input type="checkbox" data-ipm-select-all aria-label="全选">' : markup('选择', 'Pick')) + '</th>'
    : (locked && f.selectable ? '<th scope="col" class="ipm-row-sel">' + markup('已选', 'Picked') + '</th>' : '');
  const headerCols = selectAllHead + (showNumbers ? '<th scope="col" class="ipm-row-num">#</th>' : '') +
    f.columns.map(col => '<th scope="col">' + presentation.fieldLabel(col.ref, col.label) +
      (col.required ? '<span class="req" aria-hidden="true">*</span>' : '') + '</th>').join('') +
    (!locked && allowAddRemove ? '<th scope="col" class="ipm-row-act">' + markup('操作', 'Action') + '</th>' : '');
  if (locked) {
    const rows = tableRows(rowsValue);
    const picked = new Set(Array.isArray(rowsValue?.selected_indices) ? rowsValue.selected_indices : []);
    const body = rows.length ? rows.map((row, idx) => '<tr>' +
      (f.selectable ? '<td class="ipm-row-sel">' + (picked.has(idx) ? '✓' : '—') + '</td>' : '') +
      (showNumbers ? '<td class="ipm-row-num">' + (idx + 1) + '</td>' : '') +
      f.columns.map(col => {
        const cell = own(row, col.ref) ? row[col.ref] : undefined;
        if (col.type === 'image') {
          const items = attachmentsIn(cell);
          if (!items.length) return '<td>' + markup('未上传', 'Not provided') + '</td>';
          const prefix = pageId ? '/p/' + encodeURIComponent(pageId) + '/attachments/' : '';
          return '<td>' + items.map(it => attachmentLink(it, prefix, markup)).join(' ') + '</td>';
        }
        const saved = displayFieldValue(col, cell);
        return '<td' + (col.highlight ? ' class="ipm-cell-hl"' : '') + '>' + (saved == null ? '—' : escape(saved)) + '</td>';
      }).join('') + '</tr>').join('')
      : '<tr><td colspan="' + (f.columns.length + (showNumbers ? 1 : 0) + (f.selectable ? 1 : 0)) + '">' + markup('未填写', 'Not provided') + '</td></tr>';
    return heading + '<div class="scroll"><table class="ipm-excel"><thead><tr>' + headerCols + '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }
  const initialList = tableRows(rowsValue);
  const selected = new Set(Array.isArray(rowsValue?.selected_indices) ? rowsValue.selected_indices : []);
  const rowCount = Math.min(maxRows, Math.max(initialRows, initialList.length));
  const renderRow = (rowIdx, rowData) => {
    const fromRecord = editAttachmentPrefix && Number.isInteger(rowIdx) && rowIdx < initialList.length;
    const rowId = fromRecord ? rowIdx : rowData.row_id;
    const rowIdInput = rowId === undefined ? '' : '<input type="hidden" name="field.' + escape(ref) +
      '[' + rowIdx + '].__row_id" value="' + escape(rowId) + '">';
    const selCell = f.selectable
      ? '<td class="ipm-row-sel"><input type="' + (f.selectable === 'single' ? 'radio' : 'checkbox') +
        '" data-ipm-row-select name="field.' + escape(ref) + '.__selected" value="' + rowIdx + '"' + (selected.has(rowIdx) ? ' checked' : '') + '></td>'
      : '';
    return '<tr' + (rowData?._highlight ? ' class="ipm-row-hl"' : '') + '>' + selCell +
      (showNumbers ? '<td class="ipm-row-num">' + (rowIdx === '__ROW__' ? '' : rowIdx + 1) + '</td>' : '') +
      f.columns.map((col, index) => {
        const value = own(rowData, col.ref) ? rowData[col.ref] : undefined;
        const saved = fromRecord && col.type === 'image' ? savedAttachments(value, editAttachmentPrefix, markup) : '';
        return '<td' + (col.highlight ? ' class="ipm-cell-hl"' : '') + '>' + (index === 0 ? rowIdInput : '') +
          cellInputHtml(col, ref, rowIdx, value, presentation) + saved + '</td>';
      }).join('') +
      (allowAddRemove ? '<td class="ipm-row-act"><button type="button" class="ipm-btn-del" data-ipm-table-del>' + markup('删除', 'Del') + '</button></td>' : '') +
      '</tr>';
  };
  const rowsHtml = Array.from({ length: rowCount }, (_, i) => renderRow(i, initialList[i] ?? {})).join('');
  const tfootHtml = hasSummary ? '<tfoot><tr class="ipm-summary">' +
    (f.selectable ? '<td></td>' : '') +
    (showNumbers ? '<td class="ipm-row-num">' + markup('合计', 'Total') + '</td>' : '') +
    f.columns.map(col => '<td' + (col.summary ? ' data-summary-col="' + escape(col.ref) + '" data-summary-mode="' + escape(col.summary) + '" data-summary-prec="' + escape(col.compute?.precision ?? 2) + '"' : '') + '></td>').join('') +
    (allowAddRemove ? '<td></td>' : '') + '</tr></tfoot>' : '';
  const templateHtml = allowAddRemove ? '<template data-ipm-table-row>' + renderRow('__ROW__', {}) + '</template>' : '';
  const toolbar = '<div class="ipm-table-bar">' +
    (allowAddRemove ? '<button type="button" class="ipm-btn-secondary" data-ipm-table-add>' + markup('+ 新增一行', '+ Add row') + '</button>' : '') +
    '<small>' + markup('提示：可从 Excel 复制多行后在单元格内直接 Ctrl+V 粘贴', 'Tip: Copy rows from Excel and press Ctrl+V in a cell') + '</small></div>';
  return heading + '<div class="ipm-table-input" data-table-ref="' + escape(ref) + '" data-min-rows="' + minRows + '" data-max-rows="' + maxRows + '">' +
    '<div class="scroll"><table class="ipm-excel"><thead><tr>' + headerCols + '</tr></thead><tbody>' + rowsHtml + '</tbody>' + tfootHtml + '</table></div>' +
    templateHtml + toolbar + '</div>';
}

const styles = `
:root{font-family:"Microsoft YaHei","PingFang SC",system-ui,sans-serif;color:#183632;background:#eef3f0;color-scheme:light}*{box-sizing:border-box}body{margin:0;line-height:1.6}
main{max-width:52rem;margin:2rem auto;padding:clamp(1.2rem,5vw,3rem);background:white;border:1px solid #d1ded7;border-radius:1rem}h1{font-size:clamp(1.6rem,5vw,2.25rem);line-height:1.3;margin:0}h2{font-size:1.08rem;margin:0 0 .65rem}
header{border-bottom:2px solid #37755d;padding-bottom:1rem}header p{margin:.65rem 0 0;color:#435f54}.ipm-brand{display:flex;justify-content:flex-end;flex-wrap:wrap;align-items:baseline;gap:.45rem;margin-top:1.6rem;font-size:.875rem;font-weight:650;text-align:right}.ipm-brand span{font-weight:400}.ipm-language{display:flex;align-items:center;gap:.4rem;margin-right:.3rem}.ipm-language select{width:auto;margin:0;padding:.2rem .4rem}section{margin:1.35rem 0}p,dt,dd,td,th,output,h1,h2,label{overflow-wrap:anywhere}.note,output,dd{white-space:pre-wrap}.note,.receipt{background:#edf6ee;border-left:3px solid #367559;padding:.8rem 1rem}
dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr));gap:.6rem;margin:0}dl div{background:#f1f5f2;padding:.6rem .8rem;border-radius:.45rem}dt,small{color:#50685c;font-size:.86rem}dd{margin:.1rem 0 0;font-weight:650}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%}th,td{text-align:left;vertical-align:top;padding:.5rem .65rem;border-bottom:1px solid #dce6e0}th{background:#f2f6f3}
.ipm-excel{border:1px solid #c5d5cc;border-radius:.6rem;font-size:.9rem;background:#fff;box-shadow:0 1px 3px rgba(24,54,50,.05)}.ipm-excel th,.ipm-excel td{border:1px solid #d6e2dc;padding:.38rem .5rem;vertical-align:middle}.ipm-excel thead th{background:#245e46;color:#fff;white-space:nowrap;font-weight:600;font-size:.875rem;letter-spacing:.01em;padding:.58rem .65rem;border-color:#1d4c39}.ipm-excel thead th .req{color:#ffd0d0}.ipm-excel tbody tr:nth-child(even){background:#f8fbf9}.ipm-excel tbody tr:hover{background:#eef6f1}.ipm-excel .ipm-row-num{width:2.6rem;text-align:center;color:#4a6358;background:#f2f7f4;font-weight:600;font-variant-numeric:tabular-nums}.ipm-excel thead .ipm-row-num{background:#1d4c39;color:#e4efe9}.ipm-excel input,.ipm-excel select,.ipm-excel textarea{margin:0;padding:.38rem .5rem;border:1px solid transparent;border-radius:.3rem;min-width:6.5rem;min-height:2.1rem;background:transparent;font-size:.9rem;transition:border-color .15s,background .15s}.ipm-excel input[type="file"]{min-width:11.5rem;padding:.2rem;font-size:.82rem}.ipm-excel input[type="file"]::file-selector-button{background:#edf4ef;color:#183632;border:1px solid #b5c7bc;border-radius:.3rem;padding:.25rem .55rem;margin-right:.45rem;font:inherit;font-size:.8rem;cursor:pointer}.ipm-excel input:focus,.ipm-excel select:focus,.ipm-excel textarea:focus{background:#fff;border-color:#245e46;outline:none;box-shadow:0 0 0 2px rgba(36,94,70,.16)}.ipm-excel .ipm-row-act{width:3.6rem;text-align:center}.ipm-btn-del{background:transparent;color:#993838;padding:.22rem .5rem;border:1px solid #dfc5c5;border-radius:.35rem;font-size:.8rem}.ipm-btn-del:hover:not(:disabled){background:#fdf3f3;border-color:#c99696}.ipm-btn-del:disabled{opacity:.35;cursor:not-allowed}.ipm-table-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.75rem;margin-top:.65rem}.ipm-btn-secondary{background:#edf4ef;color:#183632;border:1px solid #9cafa2;padding:.42rem .85rem;border-radius:.45rem;font-size:.88rem;font-weight:500}.ipm-btn-secondary:hover:not(:disabled){background:#e1ede5}.ipm-btn-secondary:disabled{opacity:.45;cursor:not-allowed}.req{color:#b33a3a;margin-left:.15rem}.ipm-thumb{display:block;max-width:4.5rem;max-height:3.2rem;object-fit:cover;border-radius:.35rem;border:1px solid #c5d5cc;margin-top:.3rem;box-shadow:0 1px 2px rgba(0,0,0,.08)}.ipm-att-link{display:inline-flex;flex-direction:column;gap:.2rem;color:inherit;text-decoration:none;font-size:.82rem}.ipm-next-link{display:inline-block;margin-top:.75rem;background:#245e46;color:#fff;padding:.5rem 1rem;border-radius:.5rem;text-decoration:none;font-weight:600}
.ipm-multiselect{border:1px solid #c5d5cc;border-radius:.5rem;padding:.65rem .85rem;margin:0}.ipm-multiselect legend{font-weight:650;padding:0 .35rem}.ipm-checks{display:flex;flex-wrap:wrap;gap:.6rem 1.2rem;margin-top:.3rem}.ipm-check{display:inline-flex;align-items:center;gap:.4rem;font-weight:400;cursor:pointer}.ipm-check input{width:auto;margin:0}
.ipm-row-sel{width:2.4rem;text-align:center}.ipm-row-sel input{width:auto;min-width:0;min-height:0;margin:0 auto;display:inline-block}
.ipm-cell-ro{color:#435f54;background:#f4f7f5}.ipm-row-hl td,.ipm-cell-hl{background:#fff8e6!important}.ipm-summary td{font-weight:650;background:#f2f7f4}
input,textarea,select,button{font:inherit}input,textarea,select,output{display:block;width:100%;max-width:100%;margin-top:.35rem;padding:.55rem .7rem;border:1px solid #9cafa2;border-radius:.4rem;background:white;color:inherit}label{display:block;font-weight:650}small{font-weight:400}textarea{resize:vertical}
.buttons{display:flex;flex-wrap:wrap;gap:.6rem}button{background:#245e46;color:#fff;border:0;padding:.6rem 1rem;border-radius:.5rem;cursor:pointer}:focus-visible{outline:3px solid #b47e1b;outline-offset:2px}.receipt{margin:1.1rem 0 0}.receipt h2{margin:0;font-size:1.3rem}.receipt p{margin:.35rem 0 0}
@media(max-width:600px){main{min-height:100vh;margin:0;border:0;border-radius:0}td,th{padding:.48rem .4rem}} `;

export function imageAttachmentInput(attachment,presentation) {
  const {markup} = presentation;
  if (!attachment) return '';
  const accept = attachmentAccept(attachment.accept);
  const hint = attachment.accept === 'images_and_documents'
    ? markup('图片、PDF、MD、TXT、CSV、DOCX、XLSX、PPTX，每个最多 10 MiB',
      'Images, PDF, MD, TXT, CSV, DOCX, XLSX, or PPTX, up to 10 MiB each')
    : attachment.accept === 'images_and_pdf'
      ? markup('PNG、JPEG、WebP、GIF 或 PDF，每个最多 10 MiB', 'PNG, JPEG, WebP, GIF, or PDF, up to 10 MiB each')
      : markup('PNG 或 JPEG，最多 10 MiB', 'PNG or JPEG, up to 10 MiB');
  return '<section><label for="attachment">'+escape(attachment.label)+
    (attachment.required?' <small>'+markup('必填','Required')+'</small>':'')+'</label><input id="attachment" name="attachment" type="file"'+
    ' accept="'+accept+'"'+(attachment.multiple?' multiple':'')+(attachment.required?' required':'')+'><small>'+hint+'</small></section>';
}

export function attachmentLink(metadata, prefix, markup) {
  if (!metadata?.filename) return '';
  const name = escape(metadata.filename);
  if (!prefix || !metadata.attachment_id) return name;
  const path = escape(prefix + encodeURIComponent(metadata.attachment_id));
  const link = '<a class="ipm-att-link" data-ipm-att-href="' + path + '"';
  if (canPreviewText(metadata.content_type)) {
    return link + ' target="_blank" rel="noopener">' + name + '</a> ' +
      link + ' download="' + name + '">' + markup('下载原件', 'Download original') + '</a>';
  }
  if (isDocumentAttachment(metadata.content_type)) return link + ' download="' + name + '">' + name + '</a>';
  if (metadata.content_type === 'application/pdf') {
    return link + ' target="_blank" rel="noopener"><span>📄 ' + name + '</span></a>';
  }
  return '<a class="ipm-att-link ipm-image-link" target="_blank" rel="noopener"><img class="ipm-thumb" data-ipm-att-src="' +
    path + '" alt="' + name + '"><span>' + name + '</span></a>';
}

export function savedAttachments(value, prefix, markup) {
  const items = attachmentsIn(value);
  if (!items.length) return '';
  return '<div>' + items.map(item => attachmentLink(item, prefix, markup)).join(' ') + '<p><small>' +
    markup('已有附件。留空会保留，选择新文件会替换。','Saved attachments. Leave empty to keep them, or select files to replace them.') +
    '</small></p></div>';
}

export function renderPage(spec, registry, options = {}) {
  const { blocks, fields, actions } = resolve(spec,registry);
  const { pageId, state, formToken, submission }=options;
  const initial = state === 'submitted' ? new Map() : pageInitialValues(spec, fields);
  const submitted=state==='submitted', interactive=!submitted && actions.size > 0 && typeof formToken==='string' && formToken.length>0 && typeof pageId==='string' && pageId.length>0;
  const hasTableField = [...fields.values()].some(f => f.type === 'table');
  const appearanceSpec = hasTableField && !spec.appearance?.layout && !registry?.branding?.layout ? { ...spec.appearance, layout: 'wide' } : spec.appearance;
  const presentation = pageAppearance(appearanceSpec, registry?.branding);
  const {markup,lang} = presentation;
  if (blocks.some(b => b.kind === 'product')) {
    if (!options.product) throw new UnknownReference('商品目录或页面快照不可用。');
    return renderProductPage(spec, fields, actions, options.product,
      {...options,values:options.values ?? Object.fromEntries(initial)}, presentation, styles, pageBrand(presentation));
  }
  const title = spec.appearance?.translations?.title?.[lang] ?? spec.title;
  const fieldSection = presentation.grid ? '<section class="field">' : '<section>';
  const dash = blocks.some(dashboardKind);
  const header = blocks[0].kind === 'hero' ? dashboardHeader(spec,presentation) :
    '<header>'+presentation.brandHeader+'<h1>'+presentation.title(spec.title)+'</h1><p>'+presentation.purpose(spec.purpose)+'</p></header>';
  const content=blocks.map((b,i)=>{
    if (dashboardKind(b)) return dashboardBlock(blocks,i,presentation);
    if (b.kind === 'narrative') return '<section><p class="note">'+escape(b.text)+'</p></section>';
    const s=b.source;
    if (b.kind === 'input') {
      const value = submitted ? (own(submission?.values,b.field_ref) ? submission.values[b.field_ref] : undefined) : initial.get(b.field_ref);
      if (s.type === 'table') return '<section class="field-wide">'+tableInputHtml(s,b.field_ref,'f'+i,!interactive,value,presentation,pageId)+'</section>';
      return fieldSection+inputHtml(s,b.field_ref,'f'+i,!interactive,value,presentation)+'</section>';
    }
    const start='<section><h2>'+escape(s.label)+'</h2>';
    if (b.kind === 'facts') return start+'<dl>'+s.items.map(v=>'<div><dt>'+escape(v.label)+'</dt><dd>'+escape(v.value)+'</dd></div>').join('')+'</dl></section>';
    return start+'<div class="scroll"><table><thead><tr>'+b.cols.map(k=>'<th scope="col">'+escape(s.columns[k])+'</th>').join('')+'</tr></thead><tbody>'+
      s.rows.map(r=>'<tr>'+b.cols.map(k=>'<td>'+escape(own(r,k)?r[k]??'—':'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>';
  }).join('');
  const actionLabel = value => value === pageSubmit ? markup('提交','Submit') : escape(value.label);
  const buttonHtml=[...actions].map(([ref,a])=>'<button type="submit" name="action" value="'+escape(ref)+'">'+actionLabel(a)+'</button>').join('');
  const upload = spec.attachment;
  const hasRowImages = [...fields.values()].some(f => f.type === 'table' && f.columns.some(c => c.type === 'image'));
  const attachmentField = imageAttachmentInput(upload,presentation);
  const body=interactive?'<form method="post" action="/p/'+escape(encodeURIComponent(pageId))+'/submit"'+((upload||hasRowImages)?' enctype="multipart/form-data"':'')+'><input type="hidden" name="form_token" value="'+escape(formToken)+'">'+content+attachmentField+'<div class="buttons">'+buttonHtml+'</div></form>':
    (presentation.grid ? '<div class="page-content">'+content+'</div>' : content);
  const selectedAction = actions.get(submission?.reference);
  const exportEntry = submitted && pageId && hasTableField ? '<a class="ipm-btn-secondary ipm-next-link" data-ipm-next href="/p/' + escape(encodeURIComponent(pageId)) + '/export.csv">' + markup('导出 CSV', 'Export CSV') + '</a>' : '';
  const nextEntry = submitted && pageId && actions.size > 0 ? '<div class="ipm-receipt-actions"><a class="ipm-next-link" data-ipm-next href="/p/' + escape(encodeURIComponent(pageId)) + '/next">' + markup('继续录入', 'Enter another') + '</a>' + exportEntry + '</div>' : '';
  const receipt = submitted ? '<section class="receipt" role="status"><h2>'+markup('提交已保存','Submission saved')+'</h2><p>'+
    markup('下方是本次提交的内容。你可以关闭此页，或点击下方按钮继续录入。','Review your submission below. You can close this page or enter another batch.')+'</p>'+
    (selectedAction && selectedAction !== pageSubmit ? '<p>'+markup('提交操作：','Action submitted: ')+actionLabel(selectedAction)+'</p>' : '')+
    nextEntry+'</section>' : '';
  const attachments = submission?.attachments ?? (submission?.attachment ? [submission.attachment] : []);
  const attachmentPrefix = pageId ? '/p/' + encodeURIComponent(pageId) + '/attachments/' : '';
  const attachmentLabel = submission?.attachment && !isDocumentAttachment(submission.attachment.content_type)
    ? markup('已保存图片附件：','Image saved: ') : markup('已保存附件：','Attachments saved: ');
  const attached = submitted && attachments.length
    ? '<section><p>' + attachmentLabel +
      attachments.map(it => attachmentLink(it, attachmentPrefix, markup)).join(' ') + '</p></section>'
    : '';
  return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin"><title>'+escape(title)+'</title><style>'+styles+presentation.css+(dash?dashboardStyles(presentation):'')+'</style>'+presentation.skins+'</head><body><main'+presentation.mainAttributes+'>'+header+receipt+body+attached+pageBrand(presentation)+'</main></body></html>';
}

export { fieldDefinition, inputHtml, tableInputHtml, cleanValue, escape, styles };
