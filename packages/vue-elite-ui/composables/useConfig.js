import { inject, computed } from 'vue'
import { ELITE_UI_CONFIG_KEY } from '../config/index.js'
import { defaultConfig } from '../config/defaults.js'

/**
 * 获取全局配置的 composable
 * 在组件内部使用，获取对应组件的全局默认配置
 *
 * @param {string} componentName - 组件名 (如 'button', 'tag')
 * @returns {{ globalConfig: object, componentConfig: object }}
 */
export function useConfig(componentName) {
  const globalConfig = inject(ELITE_UI_CONFIG_KEY, defaultConfig)

  const componentConfig = computed(() => {
    return globalConfig[componentName] || {}
  })

  return {
    globalConfig,
    componentConfig,
  }
}
