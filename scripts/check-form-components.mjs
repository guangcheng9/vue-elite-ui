import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { File } from 'node:buffer'
import * as ui from '../packages/vue-elite-ui/dist/vue-elite-ui.es.js'
import { mount, flush } from './component-host.mjs'

const require = createRequire(new URL('../packages/docs/package.json', import.meta.url))
const { createSSRApp, h, ref, reactive } = require('vue')
const { renderToString } = require('vue/server-renderer')
const markup = (component, props, slots) => renderToString(createSSRApp({ render: () => h(component, props, slots) }))
const app = createSSRApp({ render: () => null })
app.use(ui.createEliteUI())
for (const component of [ui.EliForm, ui.EliFormItem, ui.EliPicker]) {
  assert.equal(app.component(component.name), component)
}
assert.match(await markup(ui.EliForm, { model: {} }), /<form[^>]+novalidate/)
assert.match(await markup(ui.EliFormItem, { label: '名称', required: true, error: '重复' }), /名称.*\*.*role="alert".*重复/)
for (const component of [ui.EliButton, ui.EliRmbButton]) {
  assert.match(await markup(component, { type: 'primary' }), /<button[^>]+type="button"/)
  for (const nativeType of ['submit', 'reset']) {
    assert.match(await markup(component, { nativeType }), new RegExp(`<button[^>]+type="${nativeType}"`))
  }
}
assert.match(await markup(ui.EliPicker, { modelValue: 0, data: [{ value: 0, label: '现结' }] }), /现结/)
const events = []
const picker = mount(ui.EliPicker, {
  disabled: false, modelValue: '0', data: [{ value: '0', label: '到付' }, { value: 0, label: '现结' },
    { value: 2, label: '已停用', disabled: true }, '', null, false],
  onCancel: () => events.push('cancel'), onConfirm: (id, detail) => events.push(['confirm', id, detail.raw.label]),
  onChange: id => events.push(['change', id]),
}, { picker: { disabled: true, dataSource: () => { throw Error('unexpected global request') } } })
const open = async view => { view.instance.value.open(); await flush() }
await open(picker)
assert.equal(picker.button('已停用').props.disabled, true)
assert.equal(picker.button('到付').props['aria-pressed'], true)
await picker.click('现结')
assert.equal(picker.props.modelValue, '0')
await picker.click('取消')
await open(picker)
assert.equal(picker.button('到付').props['aria-pressed'], true)
await picker.click('现结')
await picker.click('确定')
assert.equal(picker.props.modelValue, 0)
assert.deepEqual(events, ['cancel', ['change', 0], ['confirm', 0, '现结']])
await open(picker)
picker.props.modelValue = 2
await flush()
assert.equal(picker.button('确定').props.disabled, true)
picker.props.data = []
await flush()
assert.match(picker.text(), /暂无选项/)
assert.equal(picker.button('确定').props.disabled, true)
picker.unmount()

const requests = [], errors = []
const remote = mount(ui.EliPicker, { show: true, modelValue: 0, fields: { value: 'code', label: 'title' },
  dataSource: ({ signal }) => new Promise((resolve, reject) => requests.push({ resolve, reject, signal })),
  transformResponse: async value => value.rows, onError: e => errors.push(e.message),
  'onUpdate:show': value => { remote.props.show = value },
})
await flush()
assert.equal(remote.button('确定').props.disabled, true)
requests[0].reject(new Error('offline'))
await flush()
assert.deepEqual(errors, ['offline'])
await remote.click('重试')
remote.instance.value.reload()
await flush()
assert.ok(requests[1].signal.aborted)
requests[2].resolve({ rows: [{ code: 0, title: '新记录' }] })
requests[1].resolve({ rows: [{ code: 0, title: '过期记录' }] })
await flush()
assert.match(remote.text(), /新记录/)
assert.doesNotMatch(remote.text(), /过期记录/)
await remote.click('确定')
assert.equal(remote.props.show, false)
remote.unmount()

const model = reactive({ contact: '  ', payment: 0, files: [], accepted: false })
const fields = ref(['contact', 'payment', 'files', 'accepted'])
const external = ref('')
const log = []
const rules = {
  contact: [{ required: true, message: '缺联系人' }, { pattern: /^.{2,}$/g, message: '太短' }],
  payment: { required: true }, accepted: { required: true },
  files: { required: true, message: '缺附件' },
}
const form = mount(ui.EliForm, { model, rules, onSubmit: data => log.push(data), onFailed: errors => log.push(errors) }, {}, {
  default: () => fields.value.map(name => h(ui.EliFormItem, {
    key: name, name, label: name, error: name === 'contact' ? external.value : '',
  }, { default: ({ attrs }) => h('input', attrs) })),
})
const submit = () => form.all().find(n => n.type === 'form').props.onSubmit({ preventDefault() {} })
const api = form.instance.value
await submit()
assert.deepEqual(log.pop(), [{ name: 'contact', message: '缺联系人' }, { name: 'files', message: '缺附件' }])
const input = form.all().find(n => n.type === 'input')
assert.equal(input.props['aria-invalid'], true)
assert.ok(form.all().some(n => n.props.role === 'alert' && n.props.id === input.props['aria-describedby']))
assert.ok(form.all().find(n => n.props.role === 'group').focused)
api.clearValidate('contact')
await flush()
assert.doesNotMatch(form.text(), /缺联系人/)
assert.match(form.text(), /缺附件/)
model.files.push('file')
model.contact = '张'
await flush()
assert.doesNotMatch(form.text(), /缺附件/)
assert.equal(await api.validate(), false)
assert.match(form.text(), /太短/)
model.contact = '张三'
await flush()
assert.equal(await api.validate(), true)
assert.equal(await api.validate(), true)
assert.equal(log.length, 0)
external.value = '已存在'
await flush()
api.clearValidate()
assert.equal(await api.validate(), false)
assert.match(form.text(), /已存在/)
external.value = ''
await flush()
await submit()
assert.equal(log.pop(), model)

const resolvers = []
form.props.rules.contact = { validator: (value, data) => {
  assert.equal(value, data.contact)
  return new Promise(resolve => resolvers.push(resolve))
} }
await flush()
const pending = submit()
await submit()
assert.equal(resolvers.length, 1)
model.contact = '赵四'
await flush()
const second = submit()
resolvers[1](true)
await second
resolvers[0]('过期错误')
await pending
assert.deepEqual(log.splice(0), [model])
assert.doesNotMatch(form.text(), /过期错误/)
const clearing = api.validate()
api.clearValidate()
resolvers[2]('已清理')
assert.equal(await clearing, false)
assert.doesNotMatch(form.text(), /已清理/)
const changing = submit()
fields.value = ['payment']
await flush()
resolvers[3]('已卸载')
await changing
assert.equal(log.length, 0)
assert.equal(await api.validate(), true)
form.props.rules.payment = { validator: async () => { throw Error('接口异常') } }
await flush()
assert.equal(await api.validate(), false)
assert.match(form.text(), /接口异常/)
form.props.rules.payment = { validator: () => false, message: '不可用' }
await flush()
assert.doesNotMatch(form.text(), /接口异常/)
assert.equal(await api.validate(), false)
assert.match(form.text(), /不可用/)
form.unmount()

const configured = mount(ui.EliForm, { model: { nullable: '' } }, {
  form: { focusOnError: false }, formItem: { required: true },
}, { default: () => [h(ui.EliFormItem, { name: 'nullable' }), h(ui.EliFormItem, { name: 'optional', required: false })] })
assert.equal(await configured.instance.value.validate(), false)
assert.equal(configured.all().filter(n => n.props.role === 'alert').length, 1)
assert.ok(!configured.all().some(n => n.focused))
configured.unmount()

for (const component of [ui.EliUpload, ui.EliRmbUpload]) {
  let reject
  const upload = mount(component, { mediaType: 'file', modelValue: ['done.txt'],
    dataSource: () => new Promise((_, fail) => { reject = fail }),
  })
  const queue = upload.instance.value
  queue.add([new File(['test'], 'new.txt', { type: 'text/plain' })])
  assert.deepEqual(queue.getStatus(), { uploading: 1, failed: 0, done: 1 })
  reject(new Error('failed'))
  await flush()
  assert.deepEqual(queue.getStatus(), { uploading: 0, failed: 1, done: 1 })
  await upload.click('移除 new.txt')
  assert.deepEqual(queue.getStatus(), { uploading: 0, failed: 0, done: 1 })
  upload.unmount()
}
console.log('Picker, form validation, native buttons and upload queue checks passed.')
