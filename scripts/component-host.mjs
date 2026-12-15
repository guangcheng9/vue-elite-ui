import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import * as ui from '../packages/vue-elite-ui/dist/vue-elite-ui.es.js'

const require = createRequire(new URL('../packages/docs/package.json', import.meta.url))
const { createRenderer, h, nextTick, reactive, ref } = require('vue')
export const flush = async () => { await new Promise(resolve => setImmediate(resolve)); await nextTick() }

function element(type, text = '') {
  const listeners = new Map()
  return {
    type, text, childNodes: [], props: {},
    get children() { return this.childNodes.filter(child => !child.type.startsWith('#')) },
    addEventListener(name, handler) { listeners.set(name, handler) },
    removeEventListener(name) { listeners.delete(name) },
    dispatchEvent(event) { listeners.get(event.type)?.({ target: this }) },
    focus() { this.focused = true },
    blur() { this.focused = false },
  }
}
function remove(node) {
  const siblings = node.parent?.childNodes
  if (siblings?.includes(node)) siblings.splice(siblings.indexOf(node), 1)
}
function insert(node, parent, anchor) {
  remove(node)
  node.parent = parent
  const index = parent.childNodes.indexOf(anchor)
  parent.childNodes.splice(index < 0 ? parent.childNodes.length : index, 0, node)
}
const renderer = createRenderer({
  createElement: type => element(type), createText: text => element('#text', text), createComment: text => element('#comment', text),
  setText: (node, text) => { node.text = text },
  setElementText: (node, text) => { node.childNodes = []; node.text = text },
  patchProp: (node, key, prev, next) => { node.props[key] = next },
  parentNode: node => node.parent, nextSibling: node => node.parent?.childNodes[node.parent.childNodes.indexOf(node) + 1],
  insert, remove,
  insertStaticContent(content, parent, anchor) {
    const node = element('#static', content)
    insert(node, parent, anchor)
    return [node, node]
  },
})
export function mount(component, initial, config = {}, slots) {
  const root = element('root'), props = reactive(initial), instance = ref()
  const app = renderer.createApp({ render: () => h(component, {
    ref: instance, 'onUpdate:modelValue': v => { props.modelValue = v }, ...props,
  }, slots) })
  app.provide(ui.ELITE_UI_CONFIG_KEY, ui.createConfig(config))
  app.mount(root)
  const walk = node => [node, ...node.childNodes.flatMap(walk)]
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
