// 独立交互页面工具与页面服务共享声明和校验，可无副作用导入。
const uuidPattern = '^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[89ABab][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}$';
const refPattern = '^[A-Za-z0-9_一-鿿][A-Za-z0-9_.一-鿿-]{0,127}$';
const uuid = { type: 'string', format: 'uuid', pattern: uuidPattern };
const reference = { type: 'string', pattern: refPattern, description: '宿主提供的业务引用标识。' };

const objectSchema = (properties, required = []) => ({
  type: 'object', properties, required, additionalProperties: false
});
// 这里只接收结构化说明。文字交给宿主作为文本节点渲染，源数据、动作及授权需重新解析。
// 内容只作为普通文字呈现，允许比较符、换行和对代码的文字讨论。
const plainPattern = String.raw`^(?=[\s\S]*\S)[^\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]*$`;
const plain = (maxLength) => ({ type: 'string', minLength: 1, maxLength, pattern: plainPattern });
const kind = (value) => ({ type: 'string', const: value });
const column = { type: 'string', pattern: '^[A-Za-z_][A-Za-z0-9_]{0,63}$' };
const block = { oneOf: [
  objectSchema({ kind: kind('narrative'), text: plain(1000) }, ['kind', 'text']),
  objectSchema({ kind: kind('facts'), source_ref: reference }, ['kind', 'source_ref']),
  objectSchema({ kind: kind('product'), source_ref: reference,
    option_refs: { type: 'array', items: reference, minItems: 1, maxItems: 3, uniqueItems: true },
    quantity_ref: reference }, ['kind', 'source_ref', 'option_refs', 'quantity_ref']),
  objectSchema({
    kind: kind('table'), source_ref: reference,
    columns: { type: 'array', items: column, minItems: 1, maxItems: 8, uniqueItems: true }
  }, ['kind', 'source_ref']),
  objectSchema({ kind: kind('input'), field_ref: reference }, ['kind', 'field_ref'])
] };
const actionKind = {
  type: 'string',
  pattern: '^(?:submit_task_draft|decide_approval|submit_response|ask_followup|[a-z][a-z0-9_]{0,31}(?:\\.[a-z][a-z0-9_]{0,31}){1,3})$'
};
const action = objectSchema({
  kind: actionKind,
  reference,
  label: plain(40)
}, ['kind', 'reference']);
const label = { ...plain(80), pattern: '^(?=.*\\S)[^\\u0000-\\u001F\\u007F]+(?![\\s\\S])' };
const flag = { type: 'boolean' };
const requiredWhen = objectSchema({
  actions: { type: 'array', items: reference, minItems: 1, maxItems: 4, uniqueItems: true }
}, ['actions']);
const dependsOn = objectSchema({
  field: reference,
  options_by_value: {
    type: 'object', minProperties: 1, maxProperties: 100,
    additionalProperties: { type: 'array', items: plain(200), minItems: 1, maxItems: 100, uniqueItems: true }
  }
}, ['field', 'options_by_value']);
const fieldBase = { ref: reference, label, required: flag, required_when: requiredWhen };
const fieldKeys = ['ref', 'label', 'type'];
const lengthRules = { min_length: { type: 'integer', minimum: 0, maximum: 10000 },
  max_length: { type: 'integer', minimum: 1, maximum: 10000 } };
const scalarFields = [
  objectSchema({ ...fieldBase, type: kind('text'), ...lengthRules,
    format: { oneOf: [kind('cn_mobile'), kind('cn_resident_id'), kind('secret')] } }, fieldKeys),
  objectSchema({ ...fieldBase, type: kind('textarea'), ...lengthRules }, fieldKeys),
  objectSchema({ ...fieldBase, type: kind('number'), integer: flag,
    min: { type: 'number' }, max: { type: 'number' } }, fieldKeys),
  objectSchema({ ...fieldBase, type: kind('date'), min: plain(10), max: plain(10) }, fieldKeys),
  objectSchema({ ...fieldBase, type: kind('select'),
    options: { type: 'array', items: plain(200), minItems: 1, maxItems: 100, uniqueItems: true },
    depends_on: dependsOn
  }, [...fieldKeys, 'options']),
  objectSchema({ ...fieldBase, type: kind('multiselect'),
    options: { type: 'array', items: plain(200), minItems: 1, maxItems: 100, uniqueItems: true },
    min_choices: { type: 'integer', minimum: 0, maximum: 100 },
    max_choices: { type: 'integer', minimum: 1, maximum: 100 },
    depends_on: dependsOn
  }, [...fieldKeys, 'options'])
];
const scalarField = { oneOf: scalarFields };
const computeSpec = objectSchema({
  op: { oneOf: [kind('mul'), kind('add')] },
  refs: { type: 'array', items: reference, minItems: 2, maxItems: 4 },
  precision: { type: 'integer', minimum: 0, maximum: 6 }
}, ['op', 'refs']);
const colExtras = {
  readonly: flag,
  highlight: flag,
  summary: { oneOf: [kind('sum'), kind('count')] },
  compute: computeSpec
};
const fileOptions = {
  accept: { oneOf: [kind('images'), kind('images_and_pdf'), kind('images_and_documents')],
    description: '用 images_and_documents 收集图片、PDF、Markdown、TXT、CSV、DOCX、XLSX 和 PPTX。TXT 与 Markdown 提供纯文本预览。' },
  multiple: flag,
  max_files: { type: 'integer', minimum: 1, maximum: 10 }
};
const tableColumnField = { oneOf: [
  ...scalarFields.slice(0, 5).map(v => ({
    ...v,
    properties: { ...v.properties, ...colExtras }
  })),
  objectSchema({ ...fieldBase, type: kind('image'), ...fileOptions, ...colExtras }, fieldKeys)
] };
const tableField = objectSchema({
  ...fieldBase,
  type: kind('table'),
  columns: { type: 'array', items: tableColumnField, minItems: 1, maxItems: 20 },
  initial_rows: { type: 'integer', minimum: 1, maximum: 50 },
  min_rows: { type: 'integer', minimum: 0, maximum: 50 },
  max_rows: { type: 'integer', minimum: 1, maximum: 100 },
  row_numbers: flag,
  allow_add_remove: flag,
  selectable: { oneOf: [kind('multiple'), kind('single')] }
}, [...fieldKeys, 'columns']);
const inlineField = { oneOf: [...scalarFields, tableField] };
export const MAX_PAGE_FIELDS = 32;
const scalarInitialValue = { oneOf: [{ type: 'string', maxLength: 10000 }, { type: 'number' }] };
const multiInitialValue = { type: 'array', items: { type: 'string', maxLength: 200 }, minItems: 0, maxItems: 100 };
const rowInitialValue = {
  type: 'object', maxProperties: 22, propertyNames: reference,
  additionalProperties: { oneOf: [scalarInitialValue, { type: 'boolean' }] }
};
const initialValues = {
  type: 'object', maxProperties: MAX_PAGE_FIELDS, propertyNames: reference,
  additionalProperties: {
    oneOf: [
      scalarInitialValue,
      multiInitialValue,
      { type: 'array', items: rowInitialValue, minItems: 0, maxItems: 50 }
    ]
  }
};
const languagePair = objectSchema({ 'zh-CN': plain(300), en: plain(300) }, ['zh-CN','en']);
const translations = objectSchema({
  title: languagePair, purpose: languagePair,
  fields: { type:'object', maxProperties:64, propertyNames:reference, additionalProperties:languagePair }
});
const hexColor = { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' };
const logoDataUri = { type: 'string', maxLength: 65536, pattern: '^data:image/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$' };
const styleTokens = {
  theme: { oneOf: ['default', 'blue', 'mono'].map(kind) },
  layout: { oneOf: ['stacked', 'grid', 'wide'].map(kind) },
  locale: { oneOf: ['zh-CN', 'en'].map(kind) },
  accent_color: hexColor,
  canvas_color: hexColor,
  radius: { oneOf: ['sharp', 'rounded', 'pill'].map(kind) },
  density: { oneOf: ['compact', 'comfortable'].map(kind) },
  brand_name: plain(60)
};
const appearance = objectSchema({
  ...styleTokens,
  translations
});
const branding = objectSchema({
  ...styleTokens,
  logo_url: logoDataUri
});
const attachment = objectSchema({ label, required: flag, ...fileOptions }, ['label']);
const specification = objectSchema({
  title: plain(80), purpose: plain(300),
  blocks: { type: 'array', items: block, minItems: 1, maxItems: MAX_PAGE_FIELDS },
  actions: { type: 'array', items: action, minItems: 0, maxItems: 4 },
  fields: { type: 'array', items: inlineField, minItems: 1, maxItems: MAX_PAGE_FIELDS },
  initial_values: initialValues,
  appearance,
  attachment
}, ['title', 'purpose', 'blocks', 'actions']);
const pageSchema = objectSchema({ specification, request_id: uuid }, ['specification', 'request_id']);

const workPackageDefinition = objectSchema({
  label,
  fields: { type: 'array', items: inlineField, minItems: 1, maxItems: 64 },
  list_columns: { type: 'array', items: reference, minItems: 1, maxItems: 64, uniqueItems: true },
  appearance,
  attachment
}, ['label', 'fields']);

export const tools = [
  { name:'describe_page_context', description:'查看当前范围内可用于编制页面的数据源、列、输入字段、已登记动作、可用的工作包和已授权商品（启用商品目录时）。', inputSchema:objectSchema({}) },
  { name:'open_work_package', description:'【适用：需要连续录入多批、合并查看台账或留存历史记录】打开当前工作包的录入表单与记录列表。可为新的 package_ref 传入 definition（含 type: "table" 多列 Excel 式明细表），在当前授权范围内一次配置字段、校验与选项并出表，可选 definition.appearance 和 definition.attachment。已有登记册直接按引用打开。', inputSchema:objectSchema({ package_ref: reference, definition: workPackageDefinition }, ['package_ref']) },
  { name:'get_work_package_record', description:'读取当前工作包的一条已保存记录，按工作包参数名返回类型化的值；声明为手机号、身份证或 secret 的值仅返回掩码。', inputSchema:objectSchema({package_ref:reference,record_id:uuid}, ['package_ref','record_id']) },
  { name:'generate_interaction_page', description:'【适用：一次性确认、筛选、核对且用完即走】按本轮对话组合本次页面，生成可供用户打开的网页。可在 specification.fields 传入本页字段、规则、多选（multiselect）与多列 Excel 式明细表（type: "table"，支持行勾选 selectable、列公式 compute、合计行 summary 与每行 image 图片列），输入区块通过 field_ref 引用，可用 specification.initial_values 预填值。可选 appearance 和 attachment。商品意向页使用 product 区块引用授权商品、规格字段和数量字段。内联页可用 submit_response / page-submit 收集答复。重试沿用相同 request_id 与规格。', inputSchema:pageSchema },
  { name:'get_interaction_page', description:'按页面 ID 读取页面状态及访问链接。', inputSchema:objectSchema({page_id:uuid}, ['page_id']) },
  { name:'get_interaction_result', description:'按页面 ID 读取已记录的用户选择及提交值，手机号和身份证字段仅返回掩码。未提交时仅返回状态。', inputSchema:objectSchema({page_id:uuid}, ['page_id']) }
];
export const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
// 本实现仅解释本文件实际使用的 JSON Schema 子集；属性和长度均来自对外公布的同一份规则。
const toolSchemas = new Map(tools.map(tool => [tool.name, tool.inputSchema]));
function matches(schema, value) {
  if (schema.oneOf) return schema.oneOf.filter(variant => matches(variant, value)).length === 1;
  if (schema.type === 'object') {
    if (!isObject(value)) return false;
    const { properties = {}, required = [], propertyNames, additionalProperties, minProperties = 0, maxProperties = Infinity } = schema;
    const keys = Object.keys(value);
    return keys.length >= minProperties && keys.length <= maxProperties && required.every(key => Object.hasOwn(value, key)) && keys.every(key => {
      const property = Object.hasOwn(properties, key) ? properties[key] : additionalProperties;
      return isObject(property) && (!propertyNames || matches(propertyNames, key)) && matches(property, value[key]);
    });
  }
  if (schema.type === 'array') {
    return Array.isArray(value) && value.length >= schema.minItems && value.length <= schema.maxItems &&
      (!schema.uniqueItems || new Set(value).size === value.length) && value.every(item => matches(schema.items, item));
  }
  if (schema.type === 'boolean') return typeof value === 'boolean';
  if (schema.type === 'number' || schema.type === 'integer') {
    return Number.isFinite(value) && (schema.type !== 'integer' || Number.isSafeInteger(value)) &&
      (schema.minimum === undefined || value >= schema.minimum) &&
      (schema.maximum === undefined || value <= schema.maximum);
  }
  if (schema.type !== 'string' || typeof value !== 'string') return false;
  const length = [...value].length;
  return (schema.const === undefined || value === schema.const) &&
    (schema.minLength === undefined || length >= schema.minLength) &&
    (schema.maxLength === undefined || length <= schema.maxLength) &&
    (!schema.pattern || new RegExp(schema.pattern, 'u').test(value));
}

export function validToolArguments(name, args) {
  const schema = toolSchemas.get(name);
  return schema !== undefined && matches(schema, args);
}
export function validPageSpecification(value) {
  return matches(specification, value);
}
export const validAttachmentSpec = value => matches(attachment, value);
export const validPageAppearance = value => matches(appearance, value);
export const validBranding = value => matches(branding, value);
export const validPageId = value => matches(uuid, value);
export const validReference = value => matches(reference, value);
export const validAction = value => matches(action, value);
export const validColumnId = value => matches(column, value);

