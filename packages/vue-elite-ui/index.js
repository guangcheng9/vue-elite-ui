/**
 * vue-elite-ui 统一入口
 * 完整引入 & 按需引入
 */
import { ELITE_UI_CONFIG_KEY, createConfig } from './config/index.js'
import { defaultConfig } from './config/defaults.js'

// 导入主题样式
import './theme/variables.css'
import './theme/dark.css'

// 导入组件
import EliButton from './components/eli-button/eli-button.vue'
import EliRmbButton from './components/rongmeibao/eli-rmb-button/eli-rmb-button.vue'
import EliRmbBacktop from './components/rongmeibao/eli-rmb-backtop/eli-rmb-backtop.vue'
import EliTag from './components/eli-tag/eli-tag.vue'
import EliToast from './components/eli-toast/eli-toast.vue'
import EliLoading from './components/eli-loading/eli-loading.vue'
import EliPopup from './components/eli-popup/eli-popup.vue'
import EliBacktop from './components/eli-backtop/eli-backtop.vue'
import EliNavigationBar from './components/eli-navigation-bar/eli-navigation-bar.vue'
import EliRadio from './components/eli-radio/eli-radio.vue'
import EliRadioGroup from './components/eli-radio-group/eli-radio-group.vue'
import EliCheckbox from './components/eli-checkbox/eli-checkbox.vue'
import EliCheckboxGroup from './components/eli-checkbox-group/eli-checkbox-group.vue'
import EliSwitch from './components/eli-switch/eli-switch.vue'

// 组件列表
const components = [
  EliButton,
  EliRmbButton,
  EliRmbBacktop,
  EliTag,
  EliToast,
  EliLoading,
  EliPopup,
  EliBacktop,
  EliNavigationBar,
  EliRadio,
  EliRadioGroup,
  EliCheckbox,
  EliCheckboxGroup,
  EliSwitch,
]

/**
 * 创建 EliteUI 实例
 *
 * @param {object} options - 配置选项
 * @returns {{ install: Function }} Vue 插件对象
 *
 * @example
 * import { createEliteUI } from 'vue-elite-ui'
 * const eliteUI = createEliteUI({ theme: 'light' })
 * app.use(eliteUI)
 */
export function createEliteUI(options = {}) {
  const config = createConfig(options)

  return {
    install(app) {
      // 注入全局配置
      app.provide(ELITE_UI_CONFIG_KEY, config)

      // 注册全局组件
      components.forEach((component) => {
        if (component.name) {
          app.component(component.name, component)
        }
      })
    },
  }
}

// 导出单独组件 (按需引入)
export {
  EliButton,
  EliRmbButton,
  EliRmbBacktop,
  EliTag,
  EliToast,
  EliLoading,
  EliPopup,
  EliBacktop,
  EliNavigationBar,
  EliRadio,
  EliRadioGroup,
  EliCheckbox,
  EliCheckboxGroup,
  EliSwitch,
}

// 导出工具和 composables
export { useConfig } from './composables/useConfig.js'
export { useTheme } from './composables/useTheme.js'
export { ELITE_UI_CONFIG_KEY, createConfig } from './config/index.js'
export { defaultConfig } from './config/defaults.js'
export { createBEM, createNamespace } from './utils/bem.js'
export {
  addUnit,
  getPlatform,
  isWeb,
  isCapacitor,
  isH5,
  isMiniProgram,
  isApp,
} from './utils/platform.js'

// 默认导出
export default {
  install(app, options = {}) {
    const eliteUI = createEliteUI(options)
    eliteUI.install(app)
  },
}
