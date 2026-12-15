# Skeleton 骨架屏

首次加载时为头像、标题和正文预留空间。将 `loading` 设为 `false` 后显示实际内容。列表追加数据时如需保留已有记录，可使用 [List](./list) 的加载提示。

<PhonePreview type="skeleton" title="Skeleton 骨架屏" description="点击完成加载查看运单，再重新加载调整头像、标题和动画。切换到自定义占位查看两列统计。" />

## 运单占位

```vue
<script setup>
import { ref } from 'vue'
import { EliSkeleton } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const loading = ref(true)
</script>

<template>
  <EliSkeleton :loading="loading" avatar title :rows="2" title-width="70%" :row-width="['85%', '50%']">
    <strong>太原 → 晋中</strong>
    <div>YD-1206</div>
    <div>运输中</div>
  </EliSkeleton>
  <button type="button" @click="loading = !loading">{{ loading ? '完成加载' : '重新加载' }}</button>
</template>
```

## 自定义布局

`template` 插槽替换整个占位区域。示例将两项统计放在同一行，加载前后使用相同的列宽。

```vue
<script setup>
import { ref } from 'vue'
import { EliSkeleton } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const loading = ref(true)
</script>

<template>
  <EliSkeleton :loading="loading">
    <template #template>
      <div class="metrics"><span class="block" /><span class="block" /></div>
    </template>
    <div class="metrics"><span>在途 12 单</span><span>签收 36 单</span></div>
  </EliSkeleton>
  <button type="button" @click="loading = !loading">切换加载状态</button>
</template>

<style scoped>
.metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem; }
.block { height: 1.5rem; background: var(--eli-skeleton-bg); border-radius: var(--eli-radius-sm); }
</style>
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `loading` | Boolean | `true` | 加载时显示占位，关闭时挂载默认插槽 |
| `animated` | Boolean | `true` | 启用明暗渐变，系统要求减少动态效果时自动关闭 |
| `avatar` | Boolean | `false` | 在左侧显示头像占位 |
| `avatarShape` | String | `'round'` | `round` 为圆形，`square` 为圆角方形 |
| `avatarSize` | String / Number | `2.5rem` | 头像边长 |
| `title` | Boolean | `false` | 在正文上方显示标题占位 |
| `titleWidth` | String / Number | `40%` | 标题宽度 |
| `rows` | Number | `3` | 正文行数，支持 0 到 100 的整数。传 `0` 可单独显示头像或标题 |
| `rowWidth` | String / Number / Array | 单行 `100%`，多行末行 `60%`，其余 `100%` | 传单值统一设置，数组按顺序设置，缺少的项沿用该行默认宽度 |
| `customStyle` | String / Object | — | 根元素样式，在两种状态下均生效 |

尺寸可用 `rem` 或百分比，数字按 16 为基准转换为 `rem`。`rows` 和 `animated` 支持[全局配置](../guide/config#列表浏览默认配置)。

| 插槽 | 说明 |
| --- | --- |
| 默认插槽 | 加载完成后挂载。再次加载时卸载，需要保留的表单值或选择状态请放在父组件中 |
| `template` | 自定义加载占位，替换内置头像、标题和正文。占位对辅助技术隐藏，请将可操作控件放在占位之外 |

根元素用 `aria-busy` 表示加载状态。组件没有自定义事件，请由页面发起请求并切换 `loading`。

## 主题变量

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `--eli-skeleton-bg` | 浅色 `var(--eli-color-border)`，深色 `var(--eli-color-border-light)` | 占位块背景 |
| `--eli-skeleton-avatar-size` | `2.5rem` | 头像边长 |
| `--eli-skeleton-title-height` | `1rem` | 标题高度 |
| `--eli-skeleton-row-height` | `0.875rem` | 正文行高 |
| `--eli-skeleton-gap` | `var(--eli-spacing-md)` | 标题和正文行间距 |
