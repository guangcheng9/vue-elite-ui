import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { EliCell, EliCellGroup, createEliteUI } from '../packages/vue-elite-ui/dist/vue-elite-ui.es.js'
import { flush, mount } from './component-host.mjs'

const require = createRequire(new URL('../packages/docs/package.json', import.meta.url))
const { createSSRApp, h, ref } = require('vue')
const { renderToString } = require('vue/server-renderer')
const render = (props, slots) => renderToString(createSSRApp({ render: () => h(EliCell, props, slots) }))
const app = createSSRApp({ render: () => null })
app.use(createEliteUI())
assert.equal(app.component('eli-cell'), EliCell)
assert.equal(app.component('eli-cell-group'), EliCellGroup)

const row = await render({ title: '异常记录', value: 0, description: '' })
assert.match(row, /^<div class="eli-cell is-bordered"/)
assert.match(row, /异常记录.*eli-cell__value.*>0</)
assert.doesNotMatch(row, /button|eli-cell__arrow|eli-cell__description/)
assert.doesNotMatch(await render({ value: '', title: null }), /eli-cell__value|eli-cell__body/)
assert.match(await render({ title: 0, description: 0 }), /eli-cell__title.*>0<.*eli-cell__description.*>0</)
const custom = await render({ title: '旧标题', description: '旧说明', value: '旧值' }, {
  icon: () => '定位', title: () => '标题', description: () => '说明', value: () => '插槽值', default: () => '默认插槽',
})
assert.match(custom, /aria-hidden="true".*定位.*标题.*说明.*插槽值/)
assert.doesNotMatch(custom, /旧|默认插槽/)
assert.match(await render({ value: '旧值' }, { default: () => '默认插槽' }), /默认插槽/)
assert.match(await render({ clickable: false, isLink: true, type: 'submit', disabled: true }),
  /^<button type="button" disabled .*eli-cell__arrow/)
assert.doesNotMatch(await render({ clickable: true, border: false }), /is-bordered|eli-cell__arrow/)

const clicks = []
const cell = mount(EliCell, { title: '收货地址', onClick: event => clicks.push(event) }, {
  cell: { disabled: true, border: false },
})
const root = view => view.all()[0].children[0]
assert.equal(root(cell).type, 'div')
assert.doesNotMatch(root(cell).props.class, /is-bordered/)
root(cell).props.onClick({})
cell.props.isLink = true
await flush()
assert.equal(root(cell).type, 'button')
assert.equal(root(cell).props.disabled, true)
root(cell).props.onClick({})
assert.equal(clicks.length, 0)
Object.assign(cell.props, { disabled: false, border: true })
await flush()
assert.equal(root(cell).props.disabled, false)
assert.match(root(cell).props.class, /is-bordered/)
const event = { type: 'click' }
root(cell).props.onClick(event)
assert.equal(clicks.length, 1)
assert.equal(clicks[0], event)
cell.unmount()

const expanded = ref(false)
const group = mount(EliCellGroup, { title: '签收信息' }, { cellGroup: { inset: true, border: false } }, {
  title: () => '已签收',
  default: () => [
    h(EliCell, { title: '签收记录', clickable: true, onClick: () => { expanded.value = !expanded.value } }),
    expanded.value && h(EliCell, { title: '签收时间', value: '10:26' }),
  ],
})
assert.match(root(group).props.class, /is-inset is-borderless/)
assert.equal(root(group).props['aria-label'], '签收信息')
assert.match(group.text(), /已签收/)
assert.doesNotMatch(group.text(), /10:26/)
await group.click('签收记录')
assert.match(group.text(), /签收时间.*10:26/)
Object.assign(group.props, { inset: false, border: true })
await group.click('签收记录')
assert.doesNotMatch(root(group).props.class, /is-inset|is-borderless/)
assert.doesNotMatch(group.text(), /10:26/)
group.unmount()
console.log('Cell and CellGroup passed: SSR, slots, zero values, interactive rows, config overrides and dynamic groups.')
