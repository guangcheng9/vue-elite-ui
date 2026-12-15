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
for (const component of [ui.EliDialog, ui.EliActionSheet]) {
  assert.equal(app.component(component.name), component)
  assert.doesNotMatch(await html(component, {}), /role="dialog"/)
  const markup = await html(component, { show: true, title: '操作' })
  assert.match(markup, /role="dialog" aria-modal="true" aria-label="操作"/)
  assert.match(markup, /type="button"/)
  assert.doesNotMatch(markup, /type="submit"/)
}
const actions = [{ label: '详情', value: 0 }, { label: '下载', disabled: true }, { label: '删除', value: '0', danger: true }]
const prompt = await html(ui.EliDialog, { show: true, message: '正文', danger: true }, { default: () => '自定义内容' })
assert.match(prompt, /自定义内容.*eli-button--danger/s)
assert.doesNotMatch(prompt, /正文/)
const sheetMarkup = await html(ui.EliActionSheet, { show: true, actions }, {
  default: () => '操作提示', action: ({ action, index }) => `${index}-${action.label}`,
})
assert.match(sheetMarkup, /操作提示.*0-详情.*disabled.*1-下载.*is-danger.*2-删除/s)

function feedback(component, props = {}, config = {}) {
  const events = []
  const view = mount(component, {
    show: true, 'onUpdate:show': value => { view.props.show = value },
    onOpen: () => events.push('open'), onClose: () => events.push('close'),
    onCancel: reason => events.push(reason), onError: (...args) => events.push(['error', ...args]),
    ...(component === ui.EliDialog ? { onConfirm: () => events.push('confirm') }
      : { onSelect: (...args) => events.push(['select', ...args]) }),
    ...props,
  }, config)
  const panel = () => view.all().find(node => node.props.role === 'dialog')
  const overlay = () => view.all().find(node => node.props.class === 'eli-popup__overlay').props.onClick()
  return { ...view, events, panel, overlay }
}
const dialog = feedback(ui.EliDialog, { show: false, confirmDisabled: true })
dialog.props.show = true
await flush()
assert.ok(dialog.panel().focused)
assert.ok(dialog.button('确定').props.disabled)
dialog.button('确定').props.onClick({})
dialog.panel().blur()
dialog.overlay()
await flush()
assert.ok(dialog.panel().focused)
assert.deepEqual(dialog.events, ['open'])
await dialog.click('取消')
assert.deepEqual(dialog.events, ['open', 'button', 'close'])
dialog.props.show = true
dialog.props.confirmDisabled = false
await flush()
const confirm = dialog.button('确定')
confirm.props.onClick({})
confirm.props.onClick({})
await flush()
assert.deepEqual(dialog.events.slice(3), ['open', 'confirm', 'close'])
dialog.unmount()

const alert = feedback(ui.EliDialog, { confirmText: '已读' }, { dialog: { showCancel: false, confirmText: '知道了', closeOnClickOverlay: true } })
assert.ok(!alert.button('取消') && alert.button('已读'))
alert.overlay()
await flush()
assert.deepEqual(alert.events, ['overlay', 'close'])
alert.unmount()

const sheet = feedback(ui.EliActionSheet, { actions })
assert.ok(sheet.button('下载').props.disabled)
sheet.button('下载').props.onClick({})
assert.deepEqual(sheet.events, [])
sheet.overlay()
await flush()
assert.deepEqual(sheet.events, ['overlay', 'close'])
sheet.props.show = true
sheet.props.closeOnClickOverlay = false
await flush()
sheet.overlay()
await sheet.click('详情')
assert.equal(sheet.events[3][1], sheet.props.actions[0])
assert.deepEqual(sheet.events.slice(2), ['open', ['select', actions[0], 0], 'close'])
sheet.unmount()

for (const [component, hook, button] of [[ui.EliDialog, 'beforeConfirm', '确定'], [ui.EliActionSheet, 'beforeSelect', '删除']]) {
  const isSheet = component === ui.EliActionSheet
  const args = isSheet ? [actions[2], 2] : []
  const attempts = []
  const view = feedback(component, {
    ...(isSheet ? { actions } : {}), closeOnClickOverlay: true,
    [hook](...params) {
      const { signal } = params.pop()
      assert.deepEqual(params, args)
      return new Promise((resolve, reject) => attempts.push({ signal, resolve, reject }))
    },
  })
  await view.click(button)
  assert.ok(view.panel().props['aria-busy'])
  assert.ok(view.all().filter(n => n.type === 'button').every(n => n.props.disabled))
  view.button(button).props.onClick({})
  view.button('取消').props.onClick({})
  view.overlay()
  assert.equal(attempts.length, 1)
  attempts[0].resolve(false)
  await flush()
  assert.deepEqual(view.events, [])
  assert.ok(!view.panel().props['aria-busy'])
  await view.click(button)
  const failure = new Error('请重试')
  attempts[1].reject(failure)
  await flush()
  assert.deepEqual(view.events, [['error', failure, ...args]])
  await view.click(button)
  view.props.show = false
  await flush()
  assert.ok(attempts[2].signal.aborted)
  view.props.show = true
  await flush()
  await view.click(button)
  attempts[2].resolve(true)
  await flush()
  assert.ok(view.panel().props['aria-busy'])
  assert.deepEqual(view.events.slice(1), ['close', 'open'])
  attempts[3].resolve(true)
  await flush()
  assert.deepEqual(view.events.slice(3), [isSheet ? ['select', ...args] : 'confirm', 'close'])
  view.props.show = true
  await flush()
  await view.click(button)
  view.unmount()
  assert.ok(attempts[4].signal.aborted)
  attempts[4].reject(failure)
  await flush()
  assert.deepEqual(view.events.slice(5), ['open'])
}
console.log('Dialog and ActionSheet registration, SSR, config, events, guards, retries and cancellation passed.')
