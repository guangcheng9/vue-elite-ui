export function getPlatform() {
  if (typeof window === 'undefined') return 'server'
  const host = /** @type {Window & { Capacitor?: { isNativePlatform?: () => boolean } }} */ (window)
  if (host.Capacitor?.isNativePlatform?.()) return 'capacitor'
  return 'web'
}

export function isWeb() {
  return getPlatform() === 'web'
}

export function isCapacitor() {
  return getPlatform() === 'capacitor'
}

export const isH5 = isWeb

export function isApp() {
  return isCapacitor()
}

export function isMiniProgram() {
  return false
}

/**
 * 单位转换。
 * 数字按 16px 基准转为 rem；字符串会原样保留单位，便于传入 rem、px、var(...)。
 * @param {number|string} value
 * @returns {string}
 */
export function addUnit(value) {
  if (value == null) return ''
  if (typeof value === 'number') return pxToRem(value)
  return /^\d+(\.\d+)?$/.test(value) ? pxToRem(Number(value)) : value
}

function pxToRem(value) {
  const remValue = value / 16
  const normalized = Number(remValue.toFixed(4))
  return `${normalized}rem`
}
