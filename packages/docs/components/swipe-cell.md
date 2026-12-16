# SwipeCell 滑动单元格

向左滑露出右侧操作，向右滑露出左侧操作。滑动只展开按钮，具体操作由页面处理。点击正文、点击外部或按 Esc 可收起。

<PhonePreview type="swipe-cell" title="SwipeCell 滑动单元格" description="滑动运单后点标记或移除。连续展开两行，上一行会自动收起。移除只影响本地示例，可恢复。" />

## 标记运单

用 `left` 和 `right` 插槽提供操作按钮。操作完成后调用插槽的 `close()`，也可以在异步操作成功后再关闭。需要确认的操作可以配合 [Dialog](./dialog)。

```vue
<script setup>
import { ref } from 'vue'
import { EliCell, EliSwipeCell } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const marked = ref(false)
</script>

<template>
  <EliSwipeCell label="运单 1206 的操作">
    <EliCell title="YD-1206" description="太原 → 晋中" :value="marked ? '已标记' : ''" />
    <template #right="{ close }">
      <button type="button" @click="marked = !marked; close()">{{ marked ? '取消标记' : '标记' }}</button>
    </template>
  </EliSwipeCell>
</template>
```

## API

| 属性 | 类型与默认值 | 用途 |
| --- | --- | --- |
| `label` | String，`滑动操作项，左右方向键展开操作` | 行的无障碍名称，列表中可用单号区分各行 |
| `disabled` | Boolean，`false` | 禁用滑动并收起操作，保留正文控件交互 |
| `closeOnClickOutside` | Boolean，`true` | 点击外部收起。展开另一行时始终收起当前行 |
| `customStyle` | String / Object | 根元素样式 |

| 事件、插槽与实例 | 说明 |
| --- | --- |
| `open(side)` | 展开时触发，`left` 和 `right` 指操作区所在侧，重复打开同侧不重复触发 |
| `close(side, reason)` | 收起时触发，原因包括 `gesture`、`content`、`outside`、`escape`、`another`、`resize`、`disabled`、`programmatic` |
| `click(event)` | 已收起时点击正文触发，滑动本身不触发 |
| 默认插槽 | `{ open, close, side }`，收起时 `side` 为空字符串 |
| `left`、`right` 插槽 | `{ close }`，未提供的方向无法展开。收起时操作按钮不进入 Tab 顺序 |
| `ref.open(side)` / `ref.close()` | 展开指定侧，默认 `right`，或收起当前操作 |

键盘聚焦行后按 ← 展开右侧，按 → 展开左侧，再按 Tab 进入操作区。操作宽度根据插槽内容测量，最多占整行。纵向拖动保留页面滚动。从按钮、链接或输入控件起始时不接管滑动，请为正文留出可拖动的区域。

`disabled` 和 `closeOnClickOutside` 支持[全局配置](../guide/config#列表浏览默认配置)。`--eli-swipe-cell-duration` 控制动画时长，默认 `.18s`。系统开启减少动态效果时停用过渡。
