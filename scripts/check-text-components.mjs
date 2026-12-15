import assert from 'node:assert/strict'
import { flush, mount } from './component-host.mjs'
import { createRequire } from 'node:module'
import * as ui from '../packages/vue-elite-ui/dist/vue-elite-ui.es.js'

const require = createRequire(new URL('../packages/docs/package.json', import.meta.url))
const { createSSRApp, h } = require('vue')
const { renderToString } = require('vue/server-renderer')

async function markup(component, props, config = {}, slots = {}) {
  const app = createSSRApp({ render: () => h(component, props, slots) })
  app.provide(ui.ELITE_UI_CONFIG_KEY, ui.createConfig(config))
  return renderToString(app)
}

const app = createSSRApp({ render: () => null })
app.use(ui.createEliteUI())
for (const component of [ui.EliInput, ui.EliSearch, ui.EliTextarea]) {
  assert.equal(app.component(component.name), component)
  const html = await markup(component, { id: 'field', name: 'note', class: 'custom', style: { opacity: 0.9 },
    'aria-label': '内容', maxlength: 0, autocomplete: 'off', modelValue: '0012', readonly: true })
  assert.match(html, /^<div[^>]*class="[^"]*custom[^>]*opacity:0.9/)
  const native = html.match(/<(?:input|textarea)\b[^>]*>/)[0]
  for (const value of ['id="field"', 'name="note"', 'aria-label="内容"', 'maxlength="0"', 'autocomplete="off"', 'readonly']) {
    assert.ok(native.includes(value), `${component.name} should forward ${value}`)
  }
  assert.doesNotMatch(html, /eli-input__clear/)
  assert.match(html, /0012/)
}

for (const type of ['text', 'password', 'tel', 'email', 'url', 'search']) {
  const html = await markup(ui.EliInput, { type, modelValue: '0012', value: 'ignored' })
  assert.ok(html.includes(`type="${type}"`))
  assert.match(html, /value="0012"/)
  assert.doesNotMatch(html, /ignored/)
}

const input = await markup(ui.EliInput, { modelValue: '00', inputmode: 'decimal', disabled: false },
  { input: { disabled: true, clearable: true } }, { prefix: () => '净重', suffix: () => '吨' })
assert.match(input, /净重.*inputmode="decimal".*eli-input__clear.*吨/)
assert.doesNotMatch(input, /is-disabled/)
const search = await markup(ui.EliSearch, { modelValue: '晋', placeholder: '', showCancel: false },
  { input: { disabled: true, readonly: true }, search: { showCancel: true } })
assert.match(search, /\splaceholder(?:="")?(?:\s|>)/)
assert.match(search, /type="search"/)
assert.match(search, /eli-input__clear/)
assert.doesNotMatch(search, /is-disabled|readonly|eli-search__cancel/)
const area = await markup(ui.EliTextarea, { modelValue: '😀\n中', maxlength: 6 },
  { textarea: { rows: 4, showCount: true, autosize: true } },
  { count: ({ count, maxlength }) => `${count} of ${maxlength}` })
assert.match(area, /rows="4"/)
assert.match(area, /eli-textarea__mirror/)
assert.match(area, /4 of 6/)
assert.doesNotMatch(await markup(ui.EliTextarea, { autosize: false, showCount: false },
  { textarea: { autosize: true, showCount: true } }), /eli-textarea__(mirror|count)/)

// The Vue native model directive reads document.activeElement during external updates.
const previousDocument = globalThis.document
globalThis.document = { activeElement: null }
try {
  for (const component of [ui.EliInput, ui.EliSearch, ui.EliTextarea]) {
    const events = []
    const view = mount(component, {
      modelValue: '0001 ', clearable: true, showCancel: true,
      'onUpdate:modelValue': value => { events.push(['update', value]); view.props.modelValue = value },
      onClear: () => events.push(['clear']), onChange: value => events.push(['change', value]),
      onSearch: value => events.push(['search', value]), onCancel: () => events.push(['cancel']),
    })
    const field = view.all().find(n => n.type === 'input' || n.type === 'textarea')
    const fire = type => field.dispatchEvent(new Event(type))
    assert.equal(field.value, '0001 ')
    view.instance.value.focus()
    assert.equal(field.focused, true)
    view.instance.value.blur()
    assert.equal(field.focused, false)
    fire('compositionstart')
    field.value = 'jin'
    fire('input')
    if (component === ui.EliSearch) field.props.onKeydown({ key: 'Enter', target: field })
    assert.deepEqual(events, [])
    field.value = '晋 001'
    fire('compositionend')
    fire('input')
    await flush()
    field.props.onChange({ target: field })
    assert.deepEqual(events.splice(0), [['update', '晋 001'], ['change', '晋 001']])
    if (component === ui.EliSearch) {
      const enter = { key: 'Enter', target: field, preventDefault() { this.prevented = true } }
      for (const modifier of [{ isComposing: true }, { keyCode: 229 }, { repeat: true }, { defaultPrevented: true }]) {
        field.props.onKeydown({ ...enter, ...modifier })
      }
      field.props.onKeydown(enter)
      assert.equal(enter.prevented, true)
      await view.click('搜索')
      await view.click('取消')
      assert.deepEqual(events.splice(0), [['search', '晋 001'], ['search', '晋 001'], ['cancel']])
      assert.equal(field.value, '晋 001')
    }
    if (component !== ui.EliTextarea) {
      await view.click('清空输入')
      assert.deepEqual(events.splice(0), [['update', ''], ['clear']])
      assert.equal(field.focused, true)
      assert.equal(field.value, '')
    }
    view.props.modelValue = '0002'
    await flush()
    assert.equal(field.value, '0002')
    for (const flag of ['readonly', 'disabled']) {
      view.props[flag] = true
      await flush()
      assert.equal(field.props[flag], true)
      assert.equal(view.button('清空输入'), undefined)
      field.value = 'ignored'
      fire('input')
      assert.equal(view.props.modelValue, '0002')
      view.props[flag] = false
    }
    assert.deepEqual(events, [])
    view.unmount()
  }
} finally {
  if (previousDocument === undefined) delete globalThis.document
  else globalThis.document = previousDocument
}
console.log('Text controls passed: exports, SSR, config, slots, IME, search, focus, clear and external updates.')
