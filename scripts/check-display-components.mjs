import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { EliDivider, EliSkeleton, createEliteUI } from '../packages/vue-elite-ui/dist/vue-elite-ui.es.js'
import { flush, mount } from './component-host.mjs'

const require = createRequire(new URL('../packages/docs/package.json', import.meta.url))
const { createSSRApp, h, onUnmounted } = require('vue')
const { renderToString } = require('vue/server-renderer')
const render = (component, props, slots) => renderToString(createSSRApp({ render: () => h(component, props, slots) }))
const app = createSSRApp({ render: () => null })
app.use(createEliteUI())
assert.equal(app.component('eli-divider'), EliDivider)
assert.equal(app.component('eli-skeleton'), EliSkeleton)

const line = await render(EliDivider)
assert.match(line, /role="separator"/)
assert.doesNotMatch(line, /is-dashed|aria-orientation|eli-divider__content/)
const vertical = await render(EliDivider, { vertical: true, dashed: true, text: '隐藏', color: 'red', margin: 0 }, {
  default: () => assert.fail('vertical divider should not render its slot'),
})
assert.match(vertical, /eli-divider--vertical is-dashed/)
assert.match(vertical, /role="separator" aria-orientation="vertical"/)
assert.match(vertical, /--eli-divider-margin:0rem/)
assert.match(vertical, /--eli-divider-color:red/)
assert.doesNotMatch(vertical, /隐藏/)
const caption = await render(EliDivider, { text: 0, margin: 8 })
assert.match(caption, /eli-divider--center.*--eli-divider-margin:0.5rem.*>0</)
assert.doesNotMatch(caption, /role="separator"/)
const customLine = await render(EliDivider, { text: '原文', contentPosition: 'left' }, { default: () => h('strong', '发货') })
assert.match(customLine, /eli-divider--left.*<strong>发货/)
assert.doesNotMatch(customLine, /原文/)
const divider = mount(EliDivider, { text: '签收' }, { divider: { dashed: true, contentPosition: 'right' } })
const root = view => view.all()[0].children[0]
assert.match(root(divider).props.class, /eli-divider--right is-dashed/)
Object.assign(divider.props, { dashed: false, contentPosition: 'center', text: '' })
await flush()
assert.match(root(divider).props.class, /eli-divider--center/)
assert.doesNotMatch(root(divider).props.class, /is-dashed/)
assert.equal(root(divider).props.role, 'separator')
divider.unmount()

const placeholder = await render(EliSkeleton, { avatar: true, title: true }, {
  default: () => assert.fail('loading should not mount real content'),
})
assert.match(placeholder, /aria-busy="true".*is-animated.*aria-hidden="true" inert/)
assert.match(placeholder, /eli-skeleton__avatar is-round.*eli-skeleton__title/)
assert.doesNotMatch(placeholder, /width:;/)
assert.equal(placeholder.match(/eli-skeleton__row/g).length, 3)
assert.equal(placeholder.match(/width:100%/g).length, 2)
assert.match(placeholder, /width:60%/)
const sizes = await render(EliSkeleton, { avatar: true, avatarSize: 32, avatarShape: 'square', title: true,
  titleWidth: '70%', rows: 5, rowWidth: [0, 16, '85%', {}, null] })
assert.doesNotMatch(sizes, /is-round/)
assert.match(sizes, /width:2rem.*width:70%.*width:0rem.*width:1rem.*width:85%.*width:100%.*width:60%/)
assert.match(await render(EliSkeleton, { rows: 1 }), /width:100%/)
assert.doesNotMatch(await render(EliSkeleton, { rows: 0, title: true }), /eli-skeleton__row/)
const custom = await render(EliSkeleton, { avatar: true }, { template: () => '自定义占位' })
assert.match(custom, /自定义占位/)
assert.doesNotMatch(custom, /eli-skeleton__layout/)
const loaded = await render(EliSkeleton, { loading: false }, {
  template: () => assert.fail('loaded should skip placeholder'), default: () => '运单详情',
})
assert.match(loaded, /aria-busy="false".*运单详情/)
assert.doesNotMatch(loaded, /inert|eli-skeleton__placeholder/)

let unmounted = 0
const Order = { setup() { onUnmounted(() => { unmounted++ }); return () => h('button', '查看运单') } }
const view = mount(EliSkeleton, { rowWidth: '80%' }, { skeleton: { rows: 2, animated: false } }, { default: () => h(Order) })
const rows = () => view.all().filter(node => node.props.class === 'eli-skeleton__row')
assert.deepEqual(rows().map(row => row.props.style.width), ['80%', '80%'])
assert.doesNotMatch(root(view).children[0].props.class, /is-animated/)
assert.ok(!view.button('查看运单'))
Object.assign(view.props, { rows: 0, animated: true })
await flush()
assert.equal(rows().length, 0)
assert.match(root(view).children[0].props.class, /is-animated/)
view.props.loading = false
await flush()
assert.ok(view.button('查看运单'))
view.props.loading = true
await flush()
assert.equal(unmounted, 1)
assert.ok(!view.button('查看运单'))
view.unmount()
console.log('Divider and Skeleton passed: SSR, sizes, slots, global overrides and loading transitions.')
