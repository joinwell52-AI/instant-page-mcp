import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const read = path => readFileSync(new URL(path, import.meta.url))
const json = path => JSON.parse(read(path))
const {specification:s} = json('generate.json')
const b = s.blocks[0], prod = json('catalog.json').products[b.source_ref]
const inputs = new Map(s.fields.map(f=>[f.ref,f]))
assert.deepEqual([...inputs.keys()],s.blocks.slice(1).map(i=>i.field_ref))
assert.equal(prod.variants.length,9)
assert.equal(new Set(prod.variants.map(v=>v.sku_id)).size,9)
assert.equal(Object.keys(prod.media).length,12)
for (const {file,sha256,alt} of Object.values(prod.media)){
 assert.match(file,/^media\/[a-z-]+\.jpg$/)
 const bytes=read(file)
 assert.equal(bytes.readUInt16BE(0),0xffd8)
 assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256)
 assert(alt)
}
const cases=json('cases.json')
assert.equal(cases.length,27)
for(const options of inputs.get('color').options.flatMap(color=>inputs.get('paper').options.map(paper=>({color,paper})))){
 const matches=v=>b.option_refs.every(k=>v[k]===options[k])
 const found=prod.variants.filter(v=>matches(v.match))
 assert.equal(found.length,1)
 const [v]=found
 assert(v.available && v.images.length===2 && v.images.every(id=>prod.media[id]))
 for(const qty of [1,2,20]){
  const rows=cases.filter(x=>matches(x.options)&&x.qty===qty)
  assert.equal(rows.length,1)
  assert.equal(rows[0].expected_sku,v.sku_id)
  assert.equal(rows[0].expected_total_minor,v.unit_price_minor*qty)
 }
}
const result=json('expected-result.json').submission
const x=result.product_selection
const pick=prod.variants.find(v=>v.sku_id===x.sku_id)
assert(b.option_refs.every(k=>pick.match[k]===result.values[k]))
assert.equal(x.quantity,result.values[b.quantity_ref])
assert.equal(x.unit_price_minor,pick.unit_price_minor)
assert.equal(x.total_minor,x.quantity*pick.unit_price_minor)
assert.equal(x.total_minor,13600)
console.log('样例一致性通过，9 种组合、12 张图、27 组价格。未运行待开发功能。')
