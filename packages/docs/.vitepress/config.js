import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitepress'
import { containerPreview, componentPreview } from '@vitepress-demo-preview/plugin'
import { workspaceAliases } from '../../../scripts/workspace-aliases.mjs'

const currentDocsRelease = JSON.parse(readFileSync(new URL('../../../releases/current-docs.json', import.meta.url), 'utf8'))
const releaseVersion = process.env.VUE_ELITE_UI_DOCS_RELEASE_VERSION || currentDocsRelease.version

if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(releaseVersion)) {
  throw new Error(`Invalid docs release version: ${releaseVersion}`)
}
if (!process.env.VUE_ELITE_UI_DOCS_RELEASE_VERSION && currentDocsRelease.status !== 'deployed-and-online-verified') {
  throw new Error('releases/current-docs.json must point to a deployed and online-verified docs release')
}

export default defineConfig({
  vite: { resolve: { alias: workspaceAliases } },
  title: 'vue-elite-ui',
  description: '一个精致的 Vue 3 Web 组件库',
  lang: 'zh-CN',

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
  ],

  themeConfig: {
    releaseVersion: `v${releaseVersion}`,
    logo: { src: '/logo.svg', alt: 'Vue Elite UI' },

    nav: [
      { text: '指南', link: '/guide/', activeMatch: '/guide/' },
      { text: '组件', link: '/components/button', activeMatch: '/components/' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: '开始使用',
          items: [
            { text: '介绍', link: '/guide/' },
            { text: '安装', link: '/guide/install' },
            { text: '快速开始', link: '/guide/quickstart' },
            { text: '荣煤宝组件模式', link: '/guide/rongmeibao' },
          ],
        },
        {
          text: '进阶',
          items: [
            { text: '项目规则', link: '/guide/rules' },
            { text: '全局配置', link: '/guide/config' },
            { text: '尺寸规范', link: '/guide/unit' },
            { text: '主题定制', link: '/guide/theme' },
          ],
        },
      ],

      '/components/': [
        {
          text: '基础组件',
          items: [
            { text: 'Button 按钮', link: '/components/button' },
            { text: 'Input 输入框', link: '/components/input' },
            { text: 'Search 搜索框', link: '/components/search' },
            { text: 'Textarea 多行文本', link: '/components/textarea' },
            { text: 'Picker 通用选择器', link: '/components/picker' },
            { text: 'FormItem 表单项', link: '/components/form-item' },
            { text: 'Form 表单', link: '/components/form' },
            { text: 'Radio 单选框', link: '/components/radio' },
            { text: 'Checkbox 复选框', link: '/components/checkbox' },
            { text: 'Switch 开关选择器', link: '/components/switch' },
            { text: 'Tabs 标签页', link: '/components/tabs' },
            { text: 'Badge 徽标', link: '/components/badge' },
            { text: 'Empty 空状态', link: '/components/empty' },
            { text: 'Cell 单元格', link: '/components/cell' },
            { text: 'CellGroup 单元格组', link: '/components/cell-group' },
            { text: 'Divider 分割线', link: '/components/divider' },
            { text: 'Skeleton 骨架屏', link: '/components/skeleton' },
            { text: 'Image 图片', link: '/components/image' },
            { text: 'ImagePreview 图片预览', link: '/components/image-preview' },
            { text: 'DropdownMenu 下拉筛选菜单', link: '/components/dropdown-menu' },
            { text: 'DropdownItem 下拉筛选项', link: '/components/dropdown-item' },
            { text: 'PullRefresh 下拉刷新', link: '/components/pull-refresh' },
            { text: 'SwipeCell 滑动单元格', link: '/components/swipe-cell' },
            { text: 'List 列表', link: '/components/list' },
            { text: 'Tag 标签', link: '/components/tag' },
            { text: 'CityPicker 城市选择器', link: '/components/city-picker' },
            { text: 'Upload 上传组件族', link: '/components/upload' },
            { text: 'Calendar 日历', link: '/components/calendar' },
            { text: 'DatePicker 日期选择器', link: '/components/date-picker' },
            { text: 'Navigation Bar 顶部导航栏', link: '/components/navigation-bar' },
          ],
        },
        {
          text: '反馈组件',
          items: [
            { text: 'Toast 轻提示', link: '/components/toast' },
            { text: 'Loading 加载', link: '/components/loading' },
            { text: 'Popup 弹出层', link: '/components/popup' },
            { text: 'Dialog 对话框', link: '/components/dialog' },
            { text: 'ActionSheet 动作面板', link: '/components/action-sheet' },
            { text: 'Backtop 返回顶部', link: '/components/backtop' },
          ],
        },
        {
          text: '荣煤宝组件',
          items: [
            { text: 'RMB Button 按钮', link: '/components/rongmeibao-button' },
            { text: 'RMB Backtop 返回顶部', link: '/components/rongmeibao-backtop' },
            { text: 'RMB Radio 单选框', link: '/components/rongmeibao-radio' },
            { text: 'RMB Checkbox 复选框', link: '/components/rongmeibao-checkbox' },
            { text: 'RMB Tag 标签', link: '/components/rongmeibao-tag' },
            { text: 'RMB CityPicker 城市选择器', link: '/components/rongmeibao-city-picker' },
            { text: 'RMB Upload 上传组件族', link: '/components/rongmeibao-upload' },
            { text: 'RMB Calendar 日历', link: '/components/rongmeibao-calendar' },
            { text: 'RMB DatePicker 日期选择器', link: '/components/rongmeibao-date-picker' },
            { text: 'RMB Navigation Bar 顶部导航栏', link: '/components/rongmeibao-navigation-bar' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/guangcheng9/vue-elite-ui' },
    ],

    footer: {
      message: '基于 MIT 许可发布',
      copyright: 'Copyright © 2024-present vue-elite-ui',
    },

    search: {
      provider: 'local',
    },

    outline: {
      label: '页面导航',
    },

    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
  },

  markdown: {
    config(md) {
      md.use(containerPreview)
      md.use(componentPreview)
    },
  },
})
