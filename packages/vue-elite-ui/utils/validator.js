/**
 * Props 校验工具函数
 */

/**
 * 创建枚举值校验器
 * @param {Array} values - 允许的值列表
 * @returns {function} 校验函数
 */
export function makeStringProp(defaultVal) {
  return {
    type: String,
    default: defaultVal,
  }
}

export function makeNumberProp(defaultVal) {
  return {
    type: Number,
    default: defaultVal,
  }
}

export function makeBooleanProp(defaultVal = false) {
  return {
    type: Boolean,
    default: defaultVal,
  }
}

export function makeNumericProp(defaultVal) {
  return {
    type: [Number, String],
    default: defaultVal,
  }
}

/**
 * 创建枚举类型 prop
 * @param {Array<string>} allowedValues
 * @param {string} defaultVal
 */
export function makeEnumProp(allowedValues, defaultVal) {
  return {
    type: String,
    default: defaultVal,
    validator: (val) => allowedValues.includes(val),
  }
}
