import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { setTimeout as delay } from 'node:timers/promises'
import { createEliteUI, EliDropdownMenu, EliDropdownItem, EliPullRefresh, EliSwipeCell } from '../packages/vue-elite-ui/dist/vue-elite-ui.es.js'
import { flush, mount } from './component-host.mjs'

const require = createRequire(new URL('../packages/docs/package.json', import.meta.url))
const { createSSRApp, h, reactive } = require('vue')
const { renderToString } = require('vue/server-renderer')
const app = createSSRApp({ render: () => h('main', [
  h(EliDropdownMenu, null, () => h(EliDropdownItem, { title: '货品', options: ['精煤'] })),
  h(EliPullRefresh, { refresh: () => assert.fail('SSR must not refresh') }, () => '旧运单'),
  h(EliSwipeCell, null, { right: () => '操作', default: () => '记录' }),
]) })
app.use(createEliteUI())
for (const component of [EliDropdownMenu, EliDropdownItem, EliPullRefresh, EliSwipeCell]) {
  assert.equal(app.component(component.name), component)
}
const html = await renderToString(app)
assert.match(html, /aria-expanded="false"/)
assert.doesNotMatch(html, /精煤|eli-dropdown-item__panel/)
assert.match(html, /aria-busy="false".*旧运单/)
assert.match(html, /eli-swipe-cell__actions eli-swipe-cell__actions--right.*aria-hidden="true".*inert/)
const find = (view, cls) => view.all().filter(n => n.props.class?.split(' ').includes('eli-' + cls))
const keyEvent = (key, target) => ({ key, target: reactive(target), preventDefault() {}, stopPropagation() {} })
const listeners = new Set()
globalThis.document = {
  addEventListener(type, fn) { assert.equal(type, 'click'); listeners.add(fn) },
  removeEventListener(type, fn) { assert.equal(type, 'click'); listeners.delete(fn) },
  scrollingElement: { scrollTop: 0 },
}
globalThis.getComputedStyle = node => ({ overflowY: node.overflowY ?? 'visible' })
const outside = async target => { for (const fn of listeners) fn({ target }); await flush() }
const fields = reactive({ sort: 1, goods: [0], weight: 20, disabled: false })
const updates = [], closed = [], resets = []
let custom
const menu = mount(EliDropdownMenu, { disabled: false, onClose: (...args) => closed.push(args) },
  { dropdownMenu: { disabled: true } }, { default: () => [
    h(EliDropdownItem, { name: 0, modelValue: fields.sort, options: [0, 1, { value: 2, disabled: true }],
      'onUpdate:modelValue': value => updates.push(value) }),
    h(EliDropdownItem, { title: '货品', multiple: true, modelValue: fields.goods, options: [0, 1, 2],
      disabled: fields.disabled, onReset: value => resets.push(value), 'onUpdate:modelValue': value => { fields.goods = value } }),
    h(EliDropdownItem, { title: '重量', modelValue: fields.weight, resetValue: 0,
      'onUpdate:modelValue': value => { fields.weight = value } }, { default: slot => { custom = slot; return h('span', slot.draft) } }),
  ] })
const menuRoot = find(menu, 'dropdown-menu')[0]
menuRoot.contains = target => menu.all().includes(target)
const triggers = () => find(menu, 'dropdown-item__trigger')
const options = () => find(menu, 'dropdown-item__option')
const press = async node => { node.props.onClick({}); await flush() }
assert.equal(options().length, 0)
await press(triggers()[0])
assert.equal(menu.instance.value.active, 0)
assert.equal(options()[2].props.disabled, true)
await press(options()[2])
assert.deepEqual(updates, [])
await press(options()[0])
assert.deepEqual(updates, [0])
assert.equal(triggers()[0].children[0].text, '1') // Parent did not accept the update yet.
assert.ok(triggers()[0].focused)
fields.sort = 0
await flush()
assert.equal(triggers()[0].children[0].text, '0')
await press(triggers()[1])
await press(options()[1])
assert.deepEqual(fields.goods, [0])
await press(triggers()[0])
assert.deepEqual(closed.at(-1), ['货品', 'switch'])
assert.equal(find(menu, 'dropdown-item__panel').length, 1)
await press(triggers()[1])
assert.equal(options()[1].props['aria-pressed'], false)
await menu.click('重置')
assert.deepEqual(resets, [[]])
assert.deepEqual(fields.goods, [0])
fields.goods.splice(0, 1, 2)
await flush()
assert.equal(options()[2].props['aria-pressed'], true)
await press(options()[0])
await menu.click('确定')
assert.deepEqual(fields.goods, [2, 0])
await press(triggers()[2])
custom.setValue(35)
await flush()
assert.equal(fields.weight, 20)
assert.equal(custom.draft, 35)
await outside(menuRoot)
assert.equal(menu.instance.value.active, '重量')
await outside({})
assert.deepEqual(closed.at(-1), ['重量', 'outside'])
await press(triggers()[2])
assert.equal(custom.draft, 20)
await menu.click('重置')
assert.equal(custom.draft, 0)
await menu.click('确定')
assert.equal(fields.weight, 0)
menu.props.closeOnClickOutside = false
await press(triggers()[1])
assert.equal(listeners.size, 0)
fields.disabled = true
await flush()
assert.deepEqual(closed.at(-1), ['货品', 'disabled'])
await press(triggers()[0])
menu.props.disabled = true
await flush()
assert.ok(triggers().every(n => n.props.disabled))
assert.equal(options().length, 0)
menu.unmount()

const pointer = (target, clientX = 0, clientY = 0) => ({
  target, clientX, clientY, pointerId: 1, button: 0, preventDefault() { this.prevented = true },
})
const requests = [], states = [], results = []
const pull = mount(EliPullRefresh, {
  refresh: ({ signal }) => new Promise((resolve, reject) => requests.push({ signal, resolve, reject })),
  onStateChange: value => states.push(value), onSuccess: () => results.push('ok'), onError: err => results.push(err.message),
  successDuration: 0, disabled: false,
}, { pullRefresh: { disabled: true } }, { default: () => '旧运单' })
const region = find(pull, 'pull-refresh')[0]
Object.assign(region, { overflowY: 'auto', scrollHeight: 200, clientHeight: 100, scrollTop: 0 })
function drag(x, y, end = 'onPointerup') {
  region.props.onPointerdown(pointer(region))
  const move = pointer(region, x, y)
  region.props.onPointermove(move)
  region.props[end](move)
  return move.prevented
}
region.scrollTop = 10
assert.ok(!drag(0, 100))
region.scrollTop = 0
assert.ok(!drag(100, 70))
assert.ok(!drag(0, -70))
assert.ok(drag(0, 63))
drag(0, 80, 'onPointercancel')
assert.equal(requests.length, 0)
drag(0, 64)
await flush()
assert.deepEqual(states.slice(-2), ['pulling', 'loading'])
assert.equal(region.props['aria-busy'], true)
assert.match(pull.text(), /旧运单/)
await pull.instance.value.refresh()
assert.equal(requests.length, 1)
requests[0].reject(new Error('offline'))
await flush()
assert.deepEqual(results, ['offline'])
drag(0, 30)
await flush()
await pull.click('刷新失败，重试')
requests[1].resolve()
await flush()
await delay(5)
assert.deepEqual(states.slice(-3), ['loading', 'success', 'idle'])
assert.deepEqual(results, ['offline', 'ok'])
const touch = (y, count = 1) => ({ target: region, touches: Array(count).fill({ clientX: 0, clientY: y, identifier: 1 }), preventDefault() {} })
region.props.onTouchstartPassive(touch(0))
region.props.onTouchmove(touch(90, 2))
region.props.onTouchend(touch(0, 0))
assert.equal(requests.length, 2)
region.props.onTouchstartPassive(touch(0))
region.props.onTouchmove(touch(90))
region.props.onTouchend(touch(0, 0))
assert.equal(requests.length, 3)
pull.props.disabled = true
await flush()
assert.equal(requests[2].signal.aborted, true)
requests[2].resolve()
await pull.instance.value.refresh()
drag(0, 70)
assert.equal(requests.length, 3)
pull.props.disabled = false
await flush()
region.props.onKeydown(keyEvent('Enter', region))
pull.instance.value.reset()
assert.equal(requests[3].signal.aborted, true)
region.props.onKeydown(keyEvent(' ', region))
pull.unmount()
assert.equal(requests[4].signal.aborted, true)
requests[4].reject(new Error('late'))
await flush()
assert.deepEqual(results, ['offline', 'ok'])

const opened = [], dismissed = [], clicks = []
function swipeCell(both) {
  const view = mount(EliSwipeCell, { onOpen: side => opened.push(side), onClose: (side, reason) => dismissed.push([side, reason]),
    onClick: event => clicks.push(event) }, {}, { default: () => '正文', right: () => '删除', ...(both && { left: () => '标记' }) })
  const root = find(view, 'swipe-cell')[0], content = find(view, 'swipe-cell__content')[0]
  const [left, right] = find(view, 'swipe-cell__actions')
  root.clientWidth = 120
  root.contains = target => view.all().includes(target)
  content.contains = target => target === content
  left.getBoundingClientRect = () => ({ width: 140 })
  right.getBoundingClientRect = () => ({ width: 60 })
  const move = (x, y = 0) => {
    root.props.onPointerdown(pointer(content))
    const event = pointer(content, x, y)
    root.props.onPointermove(event)
    return event
  }
  return { view, root, content, left, right, move, transform: () => content.props.style.transform }
}
const a = swipeCell(true), b = swipeCell(false)
assert.ok(a.right.props.inert && a.left.props.inert)
assert.ok(!a.move(50, 100).prevented)
assert.deepEqual(opened, [])
const swipe = a.move(-200)
await flush()
assert.equal(a.transform(), 'translateX(-60px)')
a.root.props.onPointerup(swipe)
await flush()
assert.equal(a.right.props.inert, false)
const synthetic = { ...pointer(a.content), detail: 1, stopPropagation() {} }
a.root.props.onClickCapture(synthetic)
assert.ok(synthetic.prevented)
assert.deepEqual(clicks, [])
a.view.instance.value.open('right')
assert.deepEqual(opened, ['right'])
const next = a.move(250)
await flush()
assert.equal(a.transform(), 'translateX(120px)')
a.root.props.onPointercancel(next)
await flush()
assert.equal(a.transform(), 'translateX(-60px)')
a.root.props.onKeydown(keyEvent('ArrowRight', a.root))
await flush()
assert.equal(a.left.props.inert, false)
b.view.instance.value.open('right')
await flush()
assert.deepEqual(dismissed.at(-1), ['left', 'another'])
assert.equal(a.transform(), 'translateX(0px)')
b.root.props.onPointerup(b.move(200)) // Drag back beyond zero with no left slot.
await flush()
assert.deepEqual(dismissed.at(-1), ['right', 'gesture'])
assert.ok(b.right.props.inert)
b.view.instance.value.open('left')
assert.equal(b.transform(), 'translateX(0px)')
b.root.props.onKeydown(keyEvent('ArrowLeft', b.root))
await flush()
b.root.props.onKeydown(keyEvent('Escape', b.root))
assert.deepEqual(dismissed.at(-1), ['right', 'escape'])
a.view.instance.value.open('left')
await flush()
await outside({})
assert.deepEqual(dismissed.at(-1), ['left', 'outside'])
a.root.props.onPointerup(a.move(-55))
a.root.props.onPointerdown(pointer(a.right))
const action = pointer(a.right)
a.root.props.onClickCapture(action)
assert.ok(!action.prevented)
a.view.props.disabled = true
await flush()
assert.deepEqual(dismissed.at(-1), ['right', 'disabled'])
a.view.instance.value.open('right')
assert.ok(!a.move(-55).prevented)
assert.equal(a.transform(), 'translateX(0px)')
b.view.instance.value.open('right')
await flush()
a.view.unmount()
b.view.unmount()
assert.equal(listeners.size, 0)
console.log('筛选菜单、草稿、下拉刷新与滑动单元格回归通过')
