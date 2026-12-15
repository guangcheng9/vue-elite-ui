# Badge 徽标

显示未读数量、状态文字或提醒圆点。可单独使用，也可以附着在图标或文字右上角。

<PhonePreview type="badge" title="Badge 徽标" description="将消息全部标成已读，切换零值显示。圆点与文字场景可以单独隐藏徽标。" />

## 数量与提醒

```vue
<script setup>
import { EliBadge } from 'vue-elite-ui'
</script>
<template>
  <EliBadge :content="120" :max="99" label="120 条未读消息">消息</EliBadge>
  <EliBadge dot label="有新运单">运单</EliBadge>
  <EliBadge :content="0" show-zero />
</template>
```

## API

| 属性 | 类型和默认值 | 用途 |
| --- | --- | --- |
| `content` | 数字或字符串，未设置 | 数字应用上限和零值规则。字符串按原文显示。未设置或空字符串时隐藏普通徽标 |
| `max` | 非负整数，`99` | 数量超过上限时显示如 `99+`，无障碍名称保留完整数值 |
| `showZero` | 布尔值，`false` | 显示数字 `0` |
| `dot` | 布尔值，`false` | 仅显示圆点，无需提供内容 |
| `hidden` | 布尔值，`false` | 隐藏徽标，保留默认插槽 |
| `label` | 字符串，可选 | 自定义无障碍名称，圆点默认读作“有新消息” |
| `color` / `customStyle` | 颜色字符串 / 对象或字符串 | 标记背景色和根元素样式 |

默认插槽放置被标记的内容，无插槽时徽标独立显示。附着时请在右上角留出空间。支持 `--eli-badge-size`、`--eli-badge-bg` 和 `--eli-badge-color`。
