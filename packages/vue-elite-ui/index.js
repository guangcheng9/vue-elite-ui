/**
 * vue-elite-ui 统一入口
 * 完整引入 & 按需引入
 */
import { ELITE_UI_CONFIG_KEY, createConfig } from './config/index.js'
import { defaultConfig } from './config/defaults.js'
import { watch } from 'vue'
import { createThemeController } from './composables/useTheme.js'

// 导入主题样式
import './theme/variables.css'
import './theme/dark.css'

// 导入组件
import EliInput from './components/eli-input/eli-input.vue'
import EliSearch from './components/eli-search/eli-search.vue'
import EliTextarea from './components/eli-textarea/eli-textarea.vue'
import EliPicker from './components/eli-picker/eli-picker.vue'
import EliFormItem from './components/eli-form-item/eli-form-item.vue'
import EliForm from './components/eli-form/eli-form.vue'
import EliTabs from './components/eli-tabs/eli-tabs.vue'
import EliBadge from './components/eli-badge/eli-badge.vue'
import EliEmpty from './components/eli-empty/eli-empty.vue'
import EliCell from './components/eli-cell/eli-cell.vue'
import EliCellGroup from './components/eli-cell-group/eli-cell-group.vue'
import EliDivider from './components/eli-divider/eli-divider.vue'
import EliSkeleton from './components/eli-skeleton/eli-skeleton.vue'
import EliImage from './components/eli-image/eli-image.vue'
import EliImagePreview from './components/eli-image-preview/eli-image-preview.vue'
import EliList from './components/eli-list/eli-list.vue'
import EliDropdownMenu from './components/eli-dropdown-menu/eli-dropdown-menu.vue'
import EliDropdownItem from './components/eli-dropdown-item/eli-dropdown-item.vue'
import EliPullRefresh from './components/eli-pull-refresh/eli-pull-refresh.vue'
import EliSwipeCell from './components/eli-swipe-cell/eli-swipe-cell.vue'
import EliCityPicker from './components/eli-city-picker/eli-city-picker.vue'
import EliRmbCityPicker from './components/rongmeibao/eli-rmb-city-picker/eli-rmb-city-picker.vue'
import EliUpload from './components/eli-upload/eli-upload.vue'
import EliRmbUpload from './components/rongmeibao/eli-rmb-upload/eli-rmb-upload.vue'
import EliCalendar from './components/eli-calendar/eli-calendar.vue'
import EliRmbCalendar from './components/rongmeibao/eli-rmb-calendar/eli-rmb-calendar.vue'
import EliDatePicker from './components/eli-date-picker/eli-date-picker.vue'
import EliRmbDatePicker from './components/rongmeibao/eli-rmb-date-picker/eli-rmb-date-picker.vue'
import EliButton from './components/eli-button/eli-button.vue'
import EliRmbButton from './components/rongmeibao/eli-rmb-button/eli-rmb-button.vue'
import EliRmbBacktop from './components/rongmeibao/eli-rmb-backtop/eli-rmb-backtop.vue'
import EliRmbRadio from './components/rongmeibao/eli-rmb-radio/eli-rmb-radio.vue'
import EliRmbRadioGroup from './components/rongmeibao/eli-rmb-radio-group/eli-rmb-radio-group.vue'
import EliRmbCheckbox from './components/rongmeibao/eli-rmb-checkbox/eli-rmb-checkbox.vue'
import EliRmbCheckboxGroup from './components/rongmeibao/eli-rmb-checkbox-group/eli-rmb-checkbox-group.vue'
import EliRmbTag from './components/rongmeibao/eli-rmb-tag/eli-rmb-tag.vue'
import EliRmbNavigationBar from './components/rongmeibao/eli-rmb-navigation-bar/eli-rmb-navigation-bar.vue'
import EliTag from './components/eli-tag/eli-tag.vue'
import EliToast from './components/eli-toast/eli-toast.vue'
import EliLoading from './components/eli-loading/eli-loading.vue'
import EliDialog from './components/eli-dialog/eli-dialog.vue'
import EliActionSheet from './components/eli-action-sheet/eli-action-sheet.vue'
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
  EliInput,
  EliSearch,
  EliTextarea,
  EliPicker,
  EliFormItem,
  EliForm,
  EliTabs,
  EliBadge,
  EliEmpty,
  EliCell,
  EliCellGroup,
  EliDivider,
  EliSkeleton,
  EliImage,
  EliImagePreview,
  EliList,
  EliDropdownMenu,
  EliDropdownItem,
  EliPullRefresh,
  EliSwipeCell,
  EliRmbButton,
  EliRmbBacktop,
  EliRmbRadio,
  EliRmbRadioGroup,
  EliRmbCheckbox,
  EliRmbCheckboxGroup,
  EliRmbTag,
  EliRmbNavigationBar,
  EliTag,
  EliToast,
  EliLoading,
  EliPopup,
  EliDialog,
  EliActionSheet,
  EliBacktop,
  EliNavigationBar,
  EliRadio,
  EliRadioGroup,
  EliCheckbox,
  EliCheckboxGroup,
  EliCityPicker,
  EliRmbCityPicker,
  EliUpload,
  EliRmbUpload,
  EliCalendar,
  EliRmbCalendar,
  EliDatePicker,
  EliRmbDatePicker,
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

      const theme = createThemeController(config)
      theme.start()
      const rootStyle = typeof document === 'undefined' ? null : document.documentElement.style
      const previousZIndex = rootStyle?.getPropertyValue('--eli-z-index-base') || ''
      const previousZIndexPriority = previousZIndex
        ? rootStyle.getPropertyPriority('--eli-z-index-base')
        : ''
      const stopZIndex = typeof document === 'undefined' ? () => {} : watch(
        () => config.zIndex,
        (value) => {
          const base = Number.isFinite(value) ? value : defaultConfig.zIndex
          document.documentElement.style.setProperty('--eli-z-index-base', String(base))
        },
        { immediate: true, flush: 'sync' },
      )
      const unmount = app.unmount
      app.unmount = function (...args) {
        theme.stop()
        stopZIndex()
        if (rootStyle) {
          if (previousZIndex) {
            rootStyle.setProperty('--eli-z-index-base', previousZIndex, previousZIndexPriority)
          } else {
            rootStyle.removeProperty('--eli-z-index-base')
          }
        }
        return unmount.apply(this, args)
      }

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
  EliInput,
  EliSearch,
  EliTextarea,
  EliPicker,
  EliFormItem,
  EliForm,
  EliTabs,
  EliBadge,
  EliEmpty,
  EliCell,
  EliCellGroup,
  EliDivider,
  EliSkeleton,
  EliImage,
  EliImagePreview,
  EliList,
  EliDropdownMenu,
  EliDropdownItem,
  EliPullRefresh,
  EliSwipeCell,
  EliRmbButton,
  EliRmbBacktop,
  EliRmbRadio,
  EliRmbRadioGroup,
  EliRmbCheckbox,
  EliRmbCheckboxGroup,
  EliRmbTag,
  EliRmbNavigationBar,
  EliTag,
  EliToast,
  EliLoading,
  EliPopup,
  EliDialog,
  EliActionSheet,
  EliBacktop,
  EliNavigationBar,
  EliRadio,
  EliRadioGroup,
  EliCheckbox,
  EliCheckboxGroup,
  EliCityPicker,
  EliRmbCityPicker,
  EliUpload,
  EliRmbUpload,
  EliCalendar,
  EliRmbCalendar,
  EliDatePicker,
  EliRmbDatePicker,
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
