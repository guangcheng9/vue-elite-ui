import { computed, effectScope, getCurrentInstance, inject, onScopeDispose, reactive, ref, watch } from 'vue'
import { ELITE_UI_CONFIG_KEY, createConfig } from '../config/index.js'

const controllers = new WeakMap()
const normalizeTheme = (value) => ['light', 'dark', 'auto'].includes(value) ? value : 'light'

/** 一个配置对象共用主题状态和系统偏好监听，SSR 阶段不访问 DOM。 */
export function createThemeController(config) {
  if (controllers.has(config)) return controllers.get(config)

  const systemDark = ref(false)
  const theme = computed({
    get: () => normalizeTheme(config.theme),
    set: (value) => setTheme(value),
  })
  const resolvedTheme = computed(() =>
    theme.value === 'auto' ? (systemDark.value ? 'dark' : 'light') : theme.value,
  )
  const isDark = computed(() => resolvedTheme.value === 'dark')
  let scope
  let removeMediaListener = () => {}
  let previousThemeAttribute
  let hadThemeAttribute = false

  function setTheme(value) {
    config.theme = normalizeTheme(value)
  }

  function toggleTheme() {
    setTheme(isDark.value ? 'light' : 'dark')
  }

  function start() {
    if (scope || typeof document === 'undefined') return
    const root = document.documentElement
    previousThemeAttribute = root.getAttribute?.('data-theme')
    hadThemeAttribute = previousThemeAttribute !== null && previousThemeAttribute !== undefined
    scope = effectScope(true)
    scope.run(() => {
      watch(theme, (mode) => {
        removeMediaListener()
        removeMediaListener = () => {}
        if (mode === 'auto' && typeof window !== 'undefined' && window.matchMedia) {
          const media = window.matchMedia('(prefers-color-scheme: dark)')
          systemDark.value = media.matches
          const update = (event) => { systemDark.value = event.matches }
          if (media.addEventListener) {
            media.addEventListener('change', update)
            removeMediaListener = () => media.removeEventListener('change', update)
          } else if (media.addListener) {
            media.addListener(update)
            removeMediaListener = () => media.removeListener(update)
          }
        }
      }, { immediate: true, flush: 'sync' })
      watch(resolvedTheme, (value) => {
        root.setAttribute('data-theme', value)
      }, { immediate: true, flush: 'sync' })
    })
  }

  function stop() {
    if (!scope) return
    removeMediaListener()
    removeMediaListener = () => {}
    scope?.stop()
    scope = undefined
    if (typeof document !== 'undefined') {
      const root = document.documentElement
      if (hadThemeAttribute) root.setAttribute('data-theme', previousThemeAttribute)
      else root.removeAttribute?.('data-theme')
    }
  }

  const controls = { theme, resolvedTheme, isDark, toggleTheme, setTheme }
  const controller = { ...controls, start, stop }
  controllers.set(config, controller)
  return controller
}

/**
 * 在组件 setup 中默认使用 createEliteUI 注入的配置，也可显式传入配置对象。
 * theme 保留 light/dark/auto 模式，resolvedTheme 表示实际应用的亮色或深色。
 */
export function useTheme(globalConfig) {
  const instance = getCurrentInstance()
  const providedConfig = instance ? inject(ELITE_UI_CONFIG_KEY, null) : null
  const config = globalConfig ? reactive(globalConfig) : providedConfig || createConfig()
  const controller = createThemeController(config)
  controller.start()
  if (instance && config !== providedConfig) onScopeDispose(controller.stop)
  const { theme, resolvedTheme, isDark, toggleTheme, setTheme } = controller
  return { theme, resolvedTheme, isDark, toggleTheme, setTheme }
}
