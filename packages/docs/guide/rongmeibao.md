# 荣煤宝组件模式

本页约束 `荣煤宝` / `RMB` 业务组件的实现方式。

核心原则只有一条：

- 每一个荣煤宝组件都必须有一个普通组件作为基础
- 荣煤宝组件不是平行重写，而是基于普通组件再次封装的高级业务组件

## 分层规则

推荐固定采用两层结构：

1. 普通组件
2. 荣煤宝业务组件

普通组件负责：

- 通用交互逻辑
- 基础状态管理
- 通用 props / emits / slots
- 主题 token 和通用样式能力
- 对外复用的基础行为

荣煤宝组件负责：

- 业务预设 `variant`
- 荣煤宝设计稿样式整合
- 业务默认布局或快捷写法
- 基于基础组件的高级封装

不应该把以下内容直接堆到荣煤宝组件里再从零实现：

- 原生 DOM 交互主逻辑
- 与业务无关的通用状态逻辑
- 可以沉淀到普通组件的公共 props

## 目录建议

荣煤宝目录下如果存在多个业务组件，必须继续按“一个组件一个子目录”拆分，组件文件和它的 preset、常量、局部辅助文件放在同一个目录里，不再平铺在 `rongmeibao/` 根下。

```text
packages/vue-elite-ui/components/
  eli-button/
    eli-button.vue
  rongmeibao/
    eli-rmb-button/
      eli-rmb-button.vue
      rmb-button-presets.js
    eli-rmb-backtop/
      eli-rmb-backtop.vue
      rmb-backtop-presets.js
```

推荐关系：

- `eli-*`：普通基础组件
- `eli-rmb-*`：荣煤宝业务组件

## API 设计规则

荣煤宝组件的 API 应该优先表达业务语义，而不是暴露一堆低层样式拼装入口。

推荐：

- 用 `variant` 表达业务预设
- 用 `buttonProps`、`tagProps` 之类字段提供有限透传
- 保留 `class`、`style`、`customStyle`、CSS 变量作为覆盖出口
- 透传字段要收敛到基础组件已经明确支持的参数，不要把“任意对象全量透传”当成稳定 API

不推荐把下面这些作为主用法写进文档：

- 大段 `custom-style`
- 每个示例都手写完整边框、背景、字号、圆角

## 文档同步规则

每一个荣煤宝组件在文档中都应同时体现两部分：

1. 组件怎么直接使用
2. 组件是怎么基于普通组件封装出来的

推荐文档结构：

- 基础用法
- 业务预设
- 样式覆盖
- 组件使用代码
- 组件实现源码
- API

如果页面有交互预览：

- 预览必须使用荣煤宝组件本身的 API
- 不能继续用基础组件或低层样式对象代替真实示例
- 如果同时存在“整页滚动”和“局部容器滚动”两类场景，要拆成独立预览，不要混成同一种视觉外壳
- 预览里的 mock 内容必须足够长，能真实触发组件状态变化；像 Backtop 这类滚动触发组件，不能只放刚好一屏的内容
- `查看源码` 生成结果必须跟预览当前场景一致，不能出现预览与源码示例相互漂移

## 样式策略

统一建议：

- 普通组件负责稳定的基础视觉骨架
- 荣煤宝组件通过预设对象和 CSS 变量覆盖形成业务外观
- 使用方仍可通过显式 props 和 CSS 变量做定向覆盖

推荐优先级：

1. 显式传入的荣煤宝组件 props
2. 透传 props
3. 荣煤宝预设
4. 全局默认配置

## 交付检查

完成一个荣煤宝组件时，至少确认下面这些点：

- 已有普通组件作为基础，或先补了普通组件
- 荣煤宝组件确实在封装普通组件
- 文档示例展示的是荣煤宝组件直接用法
- 文档包含组件使用代码和组件实现源码
- 预览示例和真实 API 一致
- 组件库构建和文档构建通过

## 已有业务封装

| 文档 | 基础组件 | 业务模式 |
| --- | --- | --- |
| [Radio / RadioGroup](/components/rongmeibao-radio) | EliRadio / EliRadioGroup | 表单、银行卡行、可清空煤种 chip |
| [Checkbox / CheckboxGroup](/components/rongmeibao-checkbox) | EliCheckbox / EliCheckboxGroup | 协议、分组全选、筛选草稿 |
| [Tag](/components/rongmeibao-tag) | EliTag | 商家身份、含税、待执行、常用货名 |
| [CityPicker](/components/rongmeibao-city-picker) | EliCityPicker | 收货地址、运费筛选、矿区 |
| [Upload](/components/rongmeibao-upload) | EliUpload | 磅单、凭证、上报图片、合同、视频 |
| [Calendar](/components/rongmeibao-calendar) | EliCalendar | 行情区间与报价日 |
| [DatePicker](/components/rongmeibao-date-picker) | EliDatePicker | 装车、卸车、行情查询 |
| [Navigation Bar](/components/rongmeibao-navigation-bar) | EliNavigationBar | 返回事件、扩展区、背景与固定占位 |

选择模型保持字符串/数字 ID（多选为数组）。查询、权限、全选范围、草稿提交、路由及原生平台 API 由页面负责。参考 uni-app 的业务用法不意味着 Web 组件可直接替换小程序原生组件。

## 对应 Skill

仓库内已新增 skill：

- `skills/vue-elite-ui-rongmeibao-component-pattern/SKILL.md`

后续只要新增或修改荣煤宝组件，都应优先遵守这份 skill 和本页规则。

## 数据驱动的业务组件

[城市选择器](../components/rongmeibao-city-picker)、[上传组件族](../components/rongmeibao-upload)、[日历](../components/rongmeibao-calendar) 和[日期选择器](../components/rongmeibao-date-picker) 各自复用同名基础组件。每个业务目录只声明预设、允许透传的参数和实例方法。共享封装转发模型、事件和插槽。数据源、请求和字段处理由基础组件提供，配置示例见[数据源与实时赋值](./config#数据源与实时赋值)。
