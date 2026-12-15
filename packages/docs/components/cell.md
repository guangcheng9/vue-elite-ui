# Cell 单元格

一行展示一个字段，也可以作为整行操作入口。多个相关字段可用 [CellGroup](./cell-group) 排在一起。

<PhonePreview type="cell" title="Cell 单元格" description="点击收货地址切换收货点，或在消息开关中单独操作到货提醒。打开禁用后再试一次。" />

## 切换收货地址

`is-link` 同时开启整行点击和右箭头。`click` 事件交给页面处理，组件不会自动跳转。只需要操作、不需要箭头时使用 `clickable`。

```vue
<script setup>
import { ref } from 'vue'
import { EliCell } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const alternate = ref(false)
</script>

<template>
  <EliCell
    title="收货地址" value="切换" is-link
    :description="alternate ? '晋中市榆次区汇通路 18 号' : '太原市小店区龙城大街 86 号'"
    @click="alternate = !alternate"
  />
</template>
```

## 右侧放置独立控件

把开关、按钮或链接放进静态行，避免在按钮里嵌套其他交互元素。控件自己管理事件与禁用状态。

```vue
<script setup>
import { ref } from 'vue'
import { EliCell, EliSwitch } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const notify = ref(true)
</script>

<template>
  <EliCell title="到货提醒" description="运单到达时通知我">
    <template #value>
      <EliSwitch v-model="notify" aria-label="到货提醒" />
    </template>
  </EliCell>
</template>
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | String / Number | — | 左侧标题 |
| `description` | String / Number | — | 标题下方的补充说明 |
| `value` | String / Number | — | 右侧内容，保留数字 `0`，长单号自动换行 |
| `clickable` | Boolean | `false` | 开启整行点击 |
| `isLink` | Boolean | `false` | 显示右箭头并开启整行点击，优先于 `clickable=false` |
| `disabled` | Boolean | `false` | 禁用整行操作，不改变静态行内的控件 |
| `border` | Boolean | `true` | 显示底部分隔线，分组可统一关闭 |
| `customStyle` | String / Object | — | 根元素样式 |

`border` 和 `disabled` 支持[全局配置](../guide/config#列表浏览默认配置)。显式传入 `false` 也会覆盖全局值。

### 插槽与事件

| 插槽 | 说明 |
| --- | --- |
| `icon` | 左侧装饰图标，对读屏软件隐藏，含义应写入标题或说明 |
| `title`、`description` | 分别替换标题和说明 |
| `value`、默认插槽 | 替换右侧内容，优先级为 `value` 插槽、默认插槽、`value` 属性 |

可点击行使用原生 `button type="button"`，支持回车和空格，在表单中不会提交。`click` 事件传出原生 `MouseEvent`。静态行和禁用行不触发组件的 `click` 事件。

## 主题变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `--eli-cell-min-height` | `2.75rem` | 最小行高 |
| `--eli-cell-padding-x` | `var(--eli-spacing-lg)` | 水平内边距和分隔线左侧缩进 |
| `--eli-cell-padding-y` | `var(--eli-spacing-md)` | 垂直内边距 |
