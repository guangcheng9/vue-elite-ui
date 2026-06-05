import DefaultTheme from 'vitepress/theme'
import { AntDesignContainer } from '@vitepress-demo-preview/component'
import '@vitepress-demo-preview/component/dist/style.css'
import './custom.css'
import PhonePreview from './PhonePreview.vue'
import RmbButtonPreview from './RmbButtonPreview.vue'

/** @type {import('vitepress').Theme} */
export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // 注册演示预览容器组件
    app.component('demo-preview', AntDesignContainer)
    app.component('PhonePreview', PhonePreview)
    app.component('RmbButtonPreview', RmbButtonPreview)
  },
}
