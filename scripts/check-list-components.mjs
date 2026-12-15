import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import * as ui from '../packages/vue-elite-ui/dist/vue-elite-ui.es.js'
import { mount, flush } from './component-host.mjs'

const require = createRequire(new URL('../packages/docs/package.json', import.meta.url))
const { createSSRApp, h } = require('vue')
const { renderToString } = require('vue/server-renderer')
const html = (component, props, slots) => renderToString(createSSRApp({ render: () => h(component, props, slots) }))
const app = createSSRApp({ render: () => null })
app.use(ui.createEliteUI())
for (const component of [ui.EliTabs, ui.EliBadge, ui.EliEmpty, ui.EliList]) {
  assert.equal(app.component(component.name), component)
}
assert.match(await html(ui.EliBadge, { content: 120 }), /aria-label="120"[^>]*>99\+/)
assert.doesNotMatch(await html(ui.EliBadge, { content: 0 }), /role="img"/)
assert.match(await html(ui.EliBadge, { content: 0, showZero: true }), />0</)
assert.match(await html(ui.EliBadge, { dot: true }), /is-dot/)
assert.match(await html(ui.EliBadge, { hidden: true, content: 7 }, { default: () => '消息' }), /消息/)
assert.match(await html(ui.EliEmpty, { description: '暂无运单' }, { image: () => '插图', default: () => '清空筛选' }), /插图.*暂无运单.*清空筛选/)
const tabs = mount(ui.EliTabs, { modelValue: 0, tabs: [{ value: 0, label: '全部' }, { value: 1, label: '暂停', disabled: true },
  { value: '0', label: '待发货', badge: 3 }, '已完成'] }, {}, { default: ({ value }) => `${typeof value}-${value}` })
const tabNodes = () => tabs.all().filter(n => n.props.role === 'tab')
const key = async (index, key) => { tabNodes()[index].props.onKeydown({ key, preventDefault() {} }); await flush() }
await flush()
assert.equal(tabNodes()[0].props['aria-controls'], tabs.all().find(n => n.props.role === 'tabpanel').props.id)
assert.match(tabs.text(), /number-0/)
await key(0, 'ArrowRight')
assert.equal(tabs.props.modelValue, '0')
assert.match(tabs.text(), /string-0/)
assert.ok(tabNodes()[2].focused)
await key(2, 'End')
assert.equal(tabs.props.modelValue, '已完成')
await key(3, 'ArrowRight')
assert.equal(tabs.props.modelValue, 0)
tabs.props.disabled = true
await flush()
await key(0, 'End')
assert.equal(tabs.props.modelValue, 0)
tabs.unmount()

const data = Array.from({ length: 5 }, (_, i) => ({ id: i, name: `运单${i}` }))
const slot = { default: ({ item, index }) => `${index}:${item.name}` }
const rows = view => view.all().filter(n => n.props.role === 'listitem').length
const view = mount(ui.EliList, { data, pageSize: 2, dataSource: () => assert.fail('local request') }, {}, slot)
assert.equal(rows(view), 5)
assert.ok(!view.button('下一页'))
view.props.pagination = 'client'
await flush()
assert.equal(rows(view), 2)
assert.ok(view.button('上一页').props.disabled)
await view.click('下一页')
assert.match(view.text(), /2:运单2/)
await view.click('下一页')
assert.equal(rows(view), 1)
assert.ok(view.button('下一页').props.disabled)
view.props.data = data.slice(0, 3)
await flush()
assert.match(view.text(), /2 \/ 2/)
view.props.pageStyle = 'more'
await flush()
assert.equal(rows(view), 2)
await view.click('加载更多')
assert.equal(rows(view), 3)
assert.match(view.text(), /没有更多了/)
view.props.query = { status: 'new' }
await flush()
assert.equal(rows(view), 2)
view.props.pageSize = 1
await flush()
assert.equal(rows(view), 1)
view.props.data = []
await flush()
assert.match(view.text(), /暂无数据/)
assert.ok(!view.button('加载更多'))
view.unmount()

const externalEvents = []
const manual = mount(ui.EliList, { data: data.slice(2, 4), pagination: true, page: 2, pageSize: 2, total: 5,
  'onUpdate:page': page => { manual.props.page = page }, onPageChange: (...args) => externalEvents.push(args),
  onRetry: (...args) => externalEvents.push(args),
}, {}, slot)
assert.equal(rows(manual), 2)
assert.match(manual.text(), /2:运单2/)
await manual.click('下一页')
assert.deepEqual(externalEvents.pop(), [3, 2])
manual.props.loading = true
await flush()
assert.match(manual.text(), /正在加载/)
manual.props.loading = false
manual.props.error = '网络异常'
await flush()
await manual.click('重试')
assert.deepEqual(externalEvents.pop(), [3, 2])
manual.unmount()

let ssrCalls = 0
assert.match(await html(ui.EliList, { pagination: 'server', dataSource: () => { ssrCalls++ } }), /正在加载/)
assert.equal(ssrCalls, 0)
const calls = [], failures = [], loaded = []
const list = mount(ui.EliList, { pagination: 'server', pageStyle: 'more', query: { status: 'all' },
  dataSource: { url: '/orders' }, request: (config, params) => new Promise((resolve, reject) => {
    assert.equal(config.url, '/orders')
    calls.push({ ...params, resolve, reject })
  }), transformResponse: body => body.payload, onError: e => failures.push(e.message), onLoaded: response => loaded.push(response),
  'onUpdate:page': page => { list.props.page = page },
}, { list: { pageSize: 2 } }, slot)
await flush()
assert.deepEqual([calls[0].page, calls[0].pageSize, calls[0].status], [1, 2, 'all'])
list.props.query.status = 'ready'
await flush()
assert.ok(calls[0].signal.aborted)
calls[1].resolve({ payload: { list: data.slice(0, 2), hasMore: true } })
await flush()
calls[0].resolve({ payload: { list: data.slice(3), total: 5 } })
await flush()
assert.equal(loaded.length, 1)
assert.equal(rows(list), 2)
assert.doesNotMatch(list.text(), /运单4/)
const twice = list.button('加载更多').props.onClick
twice(); twice()
await flush()
assert.equal(calls.length, 3)
assert.equal(calls[2].page, 2)
calls[2].reject(new Error('timeout'))
await flush()
assert.equal(rows(list), 2)
assert.deepEqual(failures, ['timeout'])
await list.click('重试')
assert.equal(calls[3].page, 2)
calls[3].resolve({ payload: { list: data.slice(2, 4), hasMore: true } })
await flush()
assert.equal(rows(list), 4)
assert.equal(list.props.page, 2)
assert.equal(calls.length, 4)
await list.click('加载更多')
calls[4].resolve({ payload: { list: data.slice(4), hasMore: false } })
await flush()
assert.equal(rows(list), 5)
assert.match(list.text(), /没有更多了/)
list.props.pageStyle = 'pager'
await flush()
assert.equal(calls.length, 6)
assert.equal(calls[5].page, 1)
assert.equal(rows(list), 0)
calls[5].resolve({ payload: { list: data.slice(0, 2), total: 5 } })
await flush()
await list.click('下一页')
calls[6].resolve({ payload: { list: data.slice(2, 4), total: 5 } })
await flush()
assert.equal(rows(list), 2)
assert.match(list.text(), /2:运单2/)
assert.match(list.text(), /2 \/ 3/)
await list.click('下一页')
calls[7].resolve({ payload: { list: [], total: 2 } })
await flush()
assert.equal(calls[8].page, 1)
calls[8].resolve({ payload: { list: data.slice(0, 2), total: 2 } })
await flush()
assert.match(list.text(), /1 \/ 1/)
list.instance.value.reload()
await flush()
calls[9].resolve({ payload: { list: [] } })
await flush()
assert.match(list.text(), /加载失败/)
await list.click('重试')
list.unmount()
assert.ok(calls[10].signal.aborted)

// A late response must not win when the caller jumps back to the already displayed page.
const jumps = []
const external = mount(ui.EliList, { pagination: 'server', page: 1, pageSize: 2,
  dataSource: ({ page, signal }) => new Promise(resolve => jumps.push({ page, signal, resolve })),
}, {}, slot)
jumps[0].resolve({ list: data.slice(0, 2), total: 5 })
await flush()
external.props.page = 2
await flush()
external.props.page = 1
await flush()
assert.ok(jumps[1].signal.aborted)
jumps[2].resolve({ list: data.slice(0, 2), total: 5 })
jumps[1].resolve({ list: data.slice(2, 4), total: 5 })
await flush()
assert.match(external.text(), /0:运单0/)
external.props.query = { filter: 'closed' }
external.props.page = 3
await flush()
assert.deepEqual(jumps.map(jump => jump.page), [1, 2, 1, 1])
external.unmount()
const clamped = mount(ui.EliList, { pagination: 'client', page: 9, pageSize: 2, data }, {}, slot)
assert.match(clamped.text(), /4:运单4/)
clamped.unmount()

const originalObserver = globalThis.IntersectionObserver
const observers = []
try {
  globalThis.IntersectionObserver = class {
    constructor(callback) { this.notify = () => callback([{ isIntersecting: true }]); observers.push(this) }
    observe(node) { this.node = node }
    disconnect() { this.disconnected = true }
  }
  const auto = mount(ui.EliList, { pagination: 'client', data, pageSize: 2, pageStyle: 'more', autoLoad: true }, {}, slot)
  await flush()
  assert.ok(observers[0].node)
  observers[0].notify()
  observers[0].notify()
  await flush()
  assert.equal(rows(auto), 4)
  observers[1].notify()
  await flush()
  assert.equal(rows(auto), 5)
  assert.ok(observers[0].disconnected)
  auto.unmount()
} finally { globalThis.IntersectionObserver = originalObserver }
console.log('Tabs, badge, empty state and four list modes passed, including retry, append, stale responses and automatic loading.')
