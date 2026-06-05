/**
 * BEM 命名辅助函数
 * 生成符合 BEM 规范的 CSS 类名
 *
 * @example
 * const bem = createBEM('button')
 * bem()           // 'eli-button'
 * bem('icon')     // 'eli-button__icon'
 * bem('', 'primary')  // 'eli-button--primary'
 * bem('icon', 'large') // 'eli-button__icon--large'
 */

const PREFIX = 'eli'

/**
 * 创建 BEM 命名空间
 * @param {string} block - 块名
 * @returns {function} BEM 生成函数
 */
export function createBEM(block) {
  const namespace = `${PREFIX}-${block}`

  return (element, modifier) => {
    let cls = namespace

    if (element) {
      cls += `__${element}`
    }

    if (modifier) {
      cls += `--${modifier}`
    }

    return cls
  }
}

/**
 * 创建组件命名空间
 * @param {string} name - 组件名
 * @returns {{ name: string, bem: function }} 命名空间和 BEM 函数
 */
export function createNamespace(name) {
  return {
    name: `${PREFIX}-${name}`,
    bem: createBEM(name),
  }
}
