import { reactive } from 'vue'
import { defaultConfig } from './defaults.js'

/**
 * 全局配置 key (provide/inject)
 */
export const ELITE_UI_CONFIG_KEY = '__ELITE_UI_CONFIG__'

/**
 * 深度合并对象
 */
function deepMerge(target, source) {
  const result = Object.fromEntries(Object.entries(target).map(([key, value]) => [
    key,
    value && typeof value === 'object' && !Array.isArray(value)
      ? deepMerge(value, {})
      : Array.isArray(value) ? [...value] : value,
  ]))
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      target[key] &&
      typeof target[key] === 'object'
    ) {
      result[key] = deepMerge(target[key], source[key])
    } else {
      result[key] = source[key]
    }
  }
  return result
}

/**
 * 创建全局配置（响应式）
 * @param {object} userConfig - 用户自定义配置
 * @returns {object} 响应式配置对象
 */
export function createConfig(userConfig = {}) {
  return reactive(deepMerge(defaultConfig, userConfig))
}

/**
 * 获取组件配置
 * @param {object} config - 全局配置
 * @param {string} componentName - 组件名
 * @returns {object} 组件配置
 */
export function getComponentConfig(config, componentName) {
  return config[componentName] || {}
}
