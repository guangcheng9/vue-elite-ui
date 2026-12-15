import assert from 'node:assert/strict'
import { File } from 'node:buffer'
import { createRequire } from 'node:module'
import * as ui from '../packages/vue-elite-ui/dist/vue-elite-ui.es.js'
import { requestData } from '../packages/vue-elite-ui/components/shared/data.js'
import { clampTime, isDay } from '../packages/vue-elite-ui/components/eli-calendar/date.js'

const require = createRequire(new URL('../packages/docs/package.json', import.meta.url))
const { createRenderer, createSSRApp, h, nextTick, reactive, ref } = require('vue')
const { renderToString } = require('vue/server-renderer')
const flush = async () => { await new Promise(resolve => setImmediate(resolve)); await nextTick() }
function pending() {
  let resolve, reject
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail })
  return { promise, resolve, reject }
}
function element(type, text = '') {
  return { type, text, children: [], props: {}, addEventListener() {}, removeEventListener() {}, focus() {} }
}
function remove(node) {
  const siblings = node.parent?.children
  if (siblings?.includes(node)) siblings.splice(siblings.indexOf(node), 1)
}
const renderer = createRenderer({
  createElement: type => element(type), createText: text => element('#text', text), createComment: text => element('#comment', text),
  setText: (node, text) => { node.text = text },
  setElementText: (node, text) => { node.children = []; node.text = text },
  patchProp: (node, key, prev, next) => { node.props[key] = next },
  parentNode: node => node.parent, nextSibling: node => node.parent?.children[node.parent.children.indexOf(node) + 1],
  insert(node, parent, anchor) {
    remove(node)
    node.parent = parent
    const index = parent.children.indexOf(anchor)
    parent.children.splice(index < 0 ? parent.children.length : index, 0, node)
  }, remove,
})
function mount(component, initial, config = {}) {
  const root = element('root'), props = reactive(initial), instance = ref()
  const app = renderer.createApp({ render: () => h(component, {
    ref: instance, 'onUpdate:modelValue': v => { props.modelValue = v }, ...props,
  }) })
  app.provide(ui.ELITE_UI_CONFIG_KEY, ui.createConfig(config))
  app.mount(root)
  const walk = node => [node, ...node.children.flatMap(walk)]
  const all = () => walk(root)
  const button = name => all().find(n => n.type === 'button' && !n.props['aria-haspopup'] && (walk(n).map(child => child.text).join('').trim() === name || n.props['aria-label'] === name))
  const text = () => all().map(n => n.text).join(' ')
  const click = async name => {
    const target = button(name)
    assert.ok(target && !target.props.disabled, `Expected enabled button: ${name}`)
    target.props.onClick({})
    await flush()
  }
  return { props, instance, all, button, text, click, unmount: () => app.unmount() }
}

for (const key of ['CityPicker', 'Calendar', 'DatePicker', 'Upload']) {
  for (const prefix of ['Eli', 'EliRmb']) {
    const component = ui[prefix + key]
    assert.ok(component)
    const html = await renderToString(createSSRApp({ render: () => h(component) }))
    assert.match(html, prefix === 'Eli' ? /class="eli-/ : /eli-rmb-/)
  }
}
const city = mount(ui.EliCityPicker, { modelValue: ['140000', '140100', '140105'], show: true, searchable: false })
assert.match(city.text(), /山西省 \/ 太原市 \/ 小店区/)
assert.equal(city.all().filter(n => n.props.role === 'group')[0].children.filter(n => n.type === 'button').length, 34)
city.props.data = []
await flush()
assert.match(city.text(), /暂无地区/)
assert.doesNotMatch(city.text(), /山西省/)
city.props.data = [{ name: 'A', id: 0, nodes: [{ name: 'B', id: 1, nodes: [{ name: 'C', id: 2 }] }] }]
city.props.fields = { label: 'name', value: 'id', children: 'nodes' }
city.props.modelValue = [0, 1, 2]
await flush()
assert.match(city.text(), /A \/ B \/ C/)
city.props.data[0].name = '更新'
await flush()
assert.match(city.text(), /更新 \/ B \/ C/)
city.unmount()

const configured = mount(ui.EliRmbCityPicker, {
  modelValue: [0], levels: 1, searchable: false, cityPickerProps: { levels: 2 },
}, { cityPicker: {
  dataSource: async () => ({ result: [{ key: 0, text: '全局地区' }] }),
  fields: { value: 'key', label: 'text' }, transformResponse: body => body.result,
} })
await flush()
assert.match(configured.text(), /全局地区/)
configured.props.data = [{ label: '本地覆盖', value: 0 }, { label: '其他地区', value: 1 }]
await flush()
assert.match(configured.text(), /本地覆盖/)
configured.instance.value.open()
await flush()
await configured.click('其他地区')
await configured.click('取消')
assert.deepEqual(configured.props.modelValue, [0])
configured.instance.value.open()
await flush()
assert.equal(configured.button('本地覆盖').props['aria-pressed'], true)
configured.props.modelValue = [1]
await flush()
assert.equal(configured.button('其他地区').props['aria-pressed'], true)
configured.unmount()

const requests = []
const mine = mount(ui.EliRmbCityPicker, {
  modelValue: [], variant: 'mine', lazy: true, searchable: false, show: true,
  dataSource: { url: '/areas' }, cityPickerProps: { data: [], modelValue: ['wrong'] },
  request: async (config, { level, parentValue }) => {
    assert.equal(config.url, '/areas')
    requests.push([level, parentValue])
    return { items: [{ value: level - 1, label: ['省','市','县','矿区'][level - 1] }] }
  }, transformResponse: async response => response.items,
})
await flush()
for (const label of ['省','市','县','矿区','确定']) await mine.click(label)
assert.deepEqual(mine.props.modelValue, [0, 1, 2, 3])
assert.deepEqual(requests, [[1, null], [2, 0], [3, 1], [4, 2]])
await mine.click('全部')
await mine.click('确定')
assert.deepEqual(mine.props.modelValue, [0, ''])
mine.instance.value.reload()
await flush()
assert.equal(requests.length, 6)
mine.unmount()

const first = pending()
let oldSignal
const race = mount(ui.EliCityPicker, { show: true, searchable: false, levels: 1,
  dataSource: ({ signal }) => { oldSignal = signal; return first.promise },
})
await flush()
race.props.dataSource = async () => [{ value: 2, label: 'new' }]
await flush()
assert.ok(oldSignal.aborted)
first.resolve([{ value: 1, label: 'old' }])
await flush()
assert.ok(race.button('new') && !race.button('old'))
let attempt = 0
race.props.dataSource = async () => {
  if (!attempt++) throw Error('offline')
  return []
}
await flush()
assert.ok(race.button('重试'))
assert.doesNotMatch(race.text(), /北京市/)
await race.click('重试')
assert.match(race.text(), /暂无地区/)
race.unmount()

assert.equal(isDay('2024-02-29'), true)
assert.equal(isDay('2025-02-29'), false)
assert.equal(clampTime('2026-01-01', '06:30', { minDate: '2026-01-01 08:30' }), '08:30')
const months = []
const calendar = mount(ui.EliRmbCalendar, {
  modelValue: ['2024-02-12', '2024-02-14'], minDate: '2024-02-01',
  fields: { date: 'day', label: 'tip', disabled: 'locked' },
  dataSource: async ({ month }) => {
    months.push(month)
    return [{ day: month + '-17', tip: '休市', locked: true }]
  },
})
await flush()
assert.ok(calendar.button('上个月').props.disabled)
assert.ok(calendar.button('2024-02-17 休市').props.disabled)
await calendar.click('2024-02-29')
await calendar.click('下个月')
await calendar.click('2024-03-01')
assert.deepEqual(calendar.props.modelValue, ['2024-02-29','2024-03-01'])
assert.deepEqual(months, ['2024-02', '2024-03'])
calendar.unmount()
const lateMonth = pending()
const monthly = mount(ui.EliCalendar, {
  modelValue: '2024-02-01',
  dataSource: ({ month }) => month === '2024-02' ? lateMonth.promise : [{ date: '2024-03-02', label: '有效' }],
})
await flush()
await monthly.click('下个月')
lateMonth.resolve([{ date: '2024-03-02', label: '过期' }])
await flush()
assert.ok(monthly.button('2024-03-02 有效'))
monthly.unmount()
const picker = mount(ui.EliRmbDatePicker, { modelValue: '2026-12-14 08:30', show: true, minDate: '2026-12-14 08:15' })
await flush()
assert.ok(picker.button('2026-12-13').props.disabled)
await picker.click('2026-12-15')
assert.equal(picker.props.modelValue, '2026-12-14 08:30')
await picker.click('确定')
assert.equal(picker.props.modelValue, '2026-12-15 08:30')
picker.unmount()

const file = name => new File(['x'], name, { type: 'image/png' })
const queue = [], rejects = []
const upload = mount(ui.EliRmbUpload, {
  variant: 'voucher', modelValue: [], baseUrl: '/media/',
  onReject: reason => rejects.push(reason),
  dataSource: ({ signal, onProgress }) => {
    const job = { ...pending(), signal }
    queue.push(job)
    onProgress(20)
    return job.promise
  }, fields: { url: 'path' }, transformResponse: response => response.data,
})
upload.instance.value.add([new File(['txt'], 'a.txt'), file('a'), file('b'), file('c'), file('d')])
await flush()
assert.deepEqual(rejects, ['文件类型不支持', '已达到数量上限'])
queue[1].resolve({ data: { path: 'b.png' } })
await flush()
assert.deepEqual(upload.props.modelValue, ['b.png'])
assert.ok(upload.all().some(node => node.props.src === '/media/b.png'))
queue[0].resolve({ data: { path: 'a.png' } })
await flush()
assert.deepEqual(upload.props.modelValue, ['a.png','b.png'])
queue[2].reject(new Error('retry'))
await flush()
await upload.click('重试')
await upload.click('移除 c')
assert.ok(queue[3].signal.aborted)
queue[3].resolve({ data: { path: 'c.png' } })
await flush()
assert.deepEqual(upload.props.modelValue, ['a.png','b.png'])
upload.instance.value.add([file('e')])
upload.props.modelValue = []
await flush()
assert.ok(queue[4].signal.aborted)
upload.unmount()
const mapped = mount(ui.EliRmbUpload, {
  modelValue: [{ relative: '/one.png', filename: '原文件' }], variant: 'pound',
  fields: { url: 'relative', name: 'filename' }, maxSize: 1,
  onReject: reason => rejects.push(reason),
})
assert.ok(mapped.button('预览 原文件'))
mapped.props.modelValue[0].filename = '新文件'
await flush()
assert.ok(mapped.button('预览 新文件'))
mapped.props.modelValue = []
await flush()
mapped.instance.value.add([new File(['12'], 'large.png', { type: 'image/png' })])
assert.equal(rejects.at(-1), '文件大小超限')
mapped.unmount()
const local = mount(ui.EliUpload, { modelValue: [], dataSource: 'local' }, { upload: { request: () => assert.fail('Local overrides global transport') } })
local.instance.value.add([file('local')])
await flush()
const blobUrl = local.props.modelValue[0].url
assert.match(blobUrl, /^blob:/)
local.unmount()
await assert.rejects(fetch(blobUrl))

// Exercise both built-in transports without contacting any service.
const savedFetch = globalThis.fetch
try {
  globalThis.document = { baseURI: 'https://example.invalid' }
  globalThis.fetch = async (url, init) => ({ ok: true, json: () => ({ url: String(url), init }) })
  const get = await requestData({ url: '/city', params: { region: 'east' } }, { level: 1, parentValue: 0 })
  assert.equal(get.url, 'https://example.invalid/city?level=1&parentValue=0&region=east')
  const post = await requestData({ url: '/days', method: 'POST', params: ({ month }) => ({ m: month }) }, { month: '2024-02' })
  assert.deepEqual(JSON.parse(post.init.body), { m: '2024-02' })
  const calls = []
  globalThis.XMLHttpRequest = class {
    upload = {}
    open(method, url) { this.method = method; this.url = url }
    send(body) { calls.push({ method: this.method, body }); this.status = 200; this.responseText = '{"url":"ok.png"}'; this.onload(); this.onloadend() }
  }
  const target = mount(ui.EliUpload, { dataSource: { url: '/post', name: 'image' }, modelValue: [] })
  target.instance.value.add([file('a')])
  await flush()
  assert.equal(calls[0].body.get('image').name, 'a')
  assert.equal(target.props.modelValue[0].url, 'ok.png')
  target.props.dataSource = { sign: async () => ({ url: '/signed', method: 'PUT', result: { relUrl: 'b.png' } }) }
  await flush()
  target.instance.value.add([file('b')])
  await flush()
  assert.equal(calls[1].method, 'PUT')
  assert.equal(calls[1].body.name, 'b')
  assert.equal(target.props.modelValue[1].url, 'b.png')
  target.unmount()
} finally {
  globalThis.fetch = savedFetch
  delete globalThis.document
  delete globalThis.XMLHttpRequest
}
console.log('Data component checks passed: defaults, empty data, mapping, lazy paths, stale responses, dates, upload queue and transports.')
