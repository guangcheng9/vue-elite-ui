import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'

// 运行前先执行 pnpm build:lib；沿用 docs 所用 Vue，避免 monorepo 重复实例。
const require = createRequire(new URL('../packages/docs/package.json', import.meta.url))
const { createRenderer, createSSRApp, h, nextTick } = require('vue')
const { renderToString } = require('vue/server-renderer')
const {
  createEliteUI, createConfig, defaultConfig, ELITE_UI_CONFIG_KEY, useTheme,
  EliButton, EliRadio, EliRadioGroup, EliSwitch,
} = await import('../packages/vue-elite-ui/dist/vue-elite-ui.es.js')

let assertions = 0
const check = (actual, expected, message) => {
  assert.deepEqual(actual, expected, message)
  assertions++
}
const node = (kind, text = '') => ({ kind, text, children: [], parent: null, props: {} })
const renderer = createRenderer({
  createElement: (tag) => node(tag),
  createText: (text) => node('#text', text),
  createComment: (text) => node('#comment', text),
  setText: (target, text) => { target.text = text },
  setElementText: (target, text) => { target.text = text; target.children = [] },
  parentNode: (target) => target.parent,
  nextSibling: (target) => {
    const siblings = target.parent?.children || []
    return siblings[siblings.indexOf(target) + 1] || null
  },
  insert: (child, parent, anchor = null) => {
    if (child.parent) {
      const old = child.parent.children
      old.splice(old.indexOf(child), 1)
    }
    child.parent = parent
    const index = anchor ? parent.children.indexOf(anchor) : -1
    if (index < 0) parent.children.push(child)
    else parent.children.splice(index, 0, child)
  },
  remove: (child) => {
    if (!child.parent) return
    const siblings = child.parent.children
    siblings.splice(siblings.indexOf(child), 1)
    child.parent = null
  },
  patchProp: (target, key, previous, value) => { target.props[key] = value },
})

const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
const restore = (name, descriptor) => {
  if (descriptor) Object.defineProperty(globalThis, name, descriptor)
  else delete globalThis[name]
}
let mountedApp
try {
  delete globalThis.document
  delete globalThis.window
  const configA = createConfig()
  const configB = createConfig()
  configA.button.loading = true
  check(configB.button.loading, false, 'config instances must not share nested defaults')
  check(defaultConfig.button.loading, false, 'mutating config must not mutate exported defaults')

  let ssrTheme
  const ssrApp = createSSRApp({
    setup() {
      ssrTheme = useTheme()
      return () => h('span', ssrTheme.resolvedTheme.value)
    },
  })
  ssrApp.use(createEliteUI({ theme: 'dark', zIndex: 2200 }))
  check(await renderToString(ssrApp), '<span>dark</span>', 'SSR must render without window/document')
  check(ssrTheme.theme.value, 'dark', 'SSR useTheme must read injected config')

  const attributes = new Map()
  const styles = new Map()
  const mediaListeners = new Set()
  const media = {
    matches: true,
    addEventListener(type, listener) { if (type === 'change') mediaListeners.add(listener) },
    removeEventListener(type, listener) { if (type === 'change') mediaListeners.delete(listener) },
  }
  globalThis.document = { documentElement: {
    setAttribute: (name, value) => attributes.set(name, value),
    getAttribute: (name) => attributes.get(name) ?? null,
    removeAttribute: (name) => attributes.delete(name),
    style: {
      setProperty: (name, value) => styles.set(name, value),
      getPropertyValue: (name) => styles.get(name) || '',
      getPropertyPriority: () => '',
      removeProperty: (name) => styles.delete(name),
    },
  } }
  globalThis.window = { matchMedia: () => media }
  let parentTheme
  let childTheme
  const child = { setup() { childTheme = useTheme(); return () => h('span') } }
  mountedApp = renderer.createApp({
    setup() { parentTheme = useTheme(); return () => h(child) },
  })
  mountedApp.use(createEliteUI({ theme: 'dark', zIndex: 2300 }))
  check(attributes.get('data-theme'), 'dark', 'plugin installation must apply initial theme')
  check(styles.get('--eli-z-index-base'), '2300', 'plugin installation must apply zIndex base')
  mountedApp.mount(node('root'))
  const injected = mountedApp._context.provides[ELITE_UI_CONFIG_KEY]
  check(parentTheme.theme === childTheme.theme, true, 'useTheme consumers must share injected state')
  parentTheme.toggleTheme()
  check(injected.theme, 'light', 'toggleTheme must update global configuration')
  check(childTheme.isDark.value, false, 'theme toggle must update other consumers')
  check(attributes.get('data-theme'), 'light', 'theme toggle must update root element')
  parentTheme.setTheme('auto')
  check(parentTheme.theme.value, 'auto', 'auto must remain selected mode')
  check(parentTheme.resolvedTheme.value, 'dark', 'auto must resolve current system preference')
  check(attributes.get('data-theme'), 'dark', 'auto must apply resolved appearance')
  check(mediaListeners.size, 1, 'multiple consumers must share one media listener')
  media.matches = false
  for (const listener of mediaListeners) listener({ matches: false })
  check(parentTheme.resolvedTheme.value, 'light', 'auto must respond to system preference changes')
  check(attributes.get('data-theme'), 'light', 'system preference must update root appearance')
  parentTheme.setTheme('dark')
  check(mediaListeners.size, 0, 'leaving auto must remove system preference listener')
  injected.zIndex = 3100
  check(styles.get('--eli-z-index-base'), '3100', 'global zIndex mutations must update base token')
  parentTheme.setTheme('auto')
  mountedApp.unmount()
  mountedApp = null
  check(mediaListeners.size, 0, 'unmount must remove media listeners')
  check(attributes.has('data-theme'), false, 'unmount must restore the previous theme attribute')
  injected.theme = 'dark'
  injected.zIndex = 4100
  check(attributes.has('data-theme'), false, 'unmount must stop theme watchers')
  check(styles.has('--eli-z-index-base'), false, 'unmount must restore the previous zIndex token')
  const css = await readFile(new URL('../packages/vue-elite-ui/theme/variables.css', import.meta.url), 'utf8')
  check(css.includes('--eli-z-index-popup: var(--eli-z-index-base)'), true, 'popup token must use shared base')
  check(css.includes('--eli-z-index-toast: calc(var(--eli-z-index-base) + 200)'), true, 'toast token must retain offset')

  delete globalThis.document
  delete globalThis.window
  async function render(component, props, options = {}, slots) {
    const app = createSSRApp({ render: () => h(component, props, slots) })
    app.use(createEliteUI(options))
    return renderToString(app)
  }
  const button = await render(EliButton, {}, { button: { disabled: true, loading: true } })
  check(button.includes('disabled'), true, 'Button must inherit global disabled')
  check(button.includes('eli-button__loading-icon'), true, 'Button must inherit global loading icon')
  const buttonOverride = await render(EliButton, { disabled: false, loading: false }, { button: { disabled: true, loading: true } })
  check(buttonOverride.includes(' disabled'), false, 'Button explicit false must override global disabled')
  check(buttonOverride.includes('eli-button__loading-icon'), false, 'Button explicit false must override global loading')
  const radio = await render(EliRadioGroup, { modelValue: 'a' }, {}, { default: () => h(EliRadio, { name: 'a' }, { default: () => '选项一' }) })
  check(radio.includes('选项一'), true, 'Radio default label position must render label')
  const radioLeft = await render(EliRadioGroup, { modelValue: 'a' }, { radio: { labelPosition: 'left' } }, { default: () => h(EliRadio, { name: 'a' }, { default: () => '选项一' }) })
  check(radioLeft.indexOf('选项一') < radioLeft.indexOf('eli-radio__input'), true, 'Radio global left label must render before input')
  const loadingSwitch = await render(EliSwitch, { modelValue: true }, { switch: { loading: true } })
  check(loadingSwitch.includes('eli-switch__loading'), true, 'Switch must render inherited loading spinner')
  const normalSwitch = await render(EliSwitch, { modelValue: true, loading: false }, { switch: { loading: true } })
  check(normalSwitch.includes('eli-switch__loading'), false, 'Switch explicit false must override global loading')
  await nextTick()
  console.log('Config/theme regression passed: ' + assertions + ' assertions; SSR, shared state, auto mode, cleanup, zIndex and component defaults.')
} finally {
  mountedApp?.unmount()
  restore('document', originalDocument)
  restore('window', originalWindow)
}
