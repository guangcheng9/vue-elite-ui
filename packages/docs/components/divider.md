# Divider 分割线

用水平线区分运单详情中的信息块，或用竖线分隔同行的货品与重量。连续字段的行间线可以直接使用 [CellGroup](./cell-group)。

<PhonePreview type="divider" title="Divider 分割线" description="切换运单详情、文字位置和同行分隔，试试虚线、主题色与紧凑间距。" />

## 运单详情

```vue
<script setup>
import { EliDivider } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
</script>

<template>
  <div>
    <strong>太原 → 晋中</strong>
    <EliDivider />
    <div>煤炭<EliDivider vertical />32.5 吨</div>
    <EliDivider dashed content-position="left" color="var(--eli-color-primary)" margin=".75rem">
      收货信息
    </EliDivider>
    <div>晋中市榆次区汇通路 18 号</div>
  </div>
</template>
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `vertical` | Boolean | `false` | 显示同行竖线，忽略文字、默认插槽和文字位置 |
| `dashed` | Boolean | `false` | 将实线改为虚线 |
| `text` | String / Number | — | 水平线上的说明，支持数字 `0` |
| `contentPosition` | String | `'center'` | 文字位置，可选 `left`、`center`、`right` |
| `color` | String | `var(--eli-color-border)` | 线条颜色，文字颜色独立继承根元素的 `color` |
| `margin` | String / Number | 水平 `1rem`，垂直 `0.5rem` | 水平线的上下间距或竖线的左右间距，传 `0` 取消间距 |
| `customStyle` | String / Object | — | 根元素样式 |

默认插槽优先于 `text`，适合放置说明文字或内联标签。没有说明的线条提供 `separator` 语义，带说明时保留内容本身的语义。组件没有自定义事件。

`dashed` 和 `contentPosition` 支持[全局配置](../guide/config#列表浏览默认配置)。`margin` 接受 CSS 长度，数字按 16 为基准转换为 `rem`，例如 `8` 对应 `0.5rem`。

## 主题变量

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `--eli-divider-color` | `var(--eli-color-border)` | 线条颜色 |
| `--eli-divider-margin` | 水平 `var(--eli-spacing-lg)`，垂直 `var(--eli-spacing-sm)` | 分隔方向的外边距 |
| `--eli-divider-vertical-height` | `1rem` | 竖线高度 |
