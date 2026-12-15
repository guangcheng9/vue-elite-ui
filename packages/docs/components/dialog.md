# Dialog 对话框

用于删除确认、单按钮提示和需要等待请求结果的操作。点击遮罩默认保留对话框。需要从多个动作中选择时可用 [ActionSheet](./action-sheet)。

<PhonePreview type="dialog" title="Dialog 对话框" description="试试删除前取消、禁用确认或切换单按钮提示。异步场景首次确认会模拟失败，再次确认可重试。示例不会删除文件。" />

## 删除前确认

```vue
<script setup>
import { ref } from 'vue'
import { EliButton, EliDialog } from 'vue-elite-ui'
const show = ref(false)
const removed = ref(false)
</script>
<template>
  <EliButton :disabled="removed" @click="show = true">删除附件</EliButton>
  <EliDialog v-model:show="show" title="删除附件？" message="删除后将无法恢复。"
    confirm-text="确认删除" danger @confirm="removed = true" />
  <output v-if="removed">附件已移除</output>
</template>
```

确认事件只在前置检查通过后发出。仅需告知时，设置 `:show-cancel="false"` 和 `confirm-text="知道了"`。Esc 仍然可以取消。

## 异步检查

```vue
<script setup>
import { ref } from 'vue'
import { EliButton, EliDialog } from 'vue-elite-ui'
const show = ref(false)
const error = ref('')
async function save({ signal }) {
  error.value = ''
  const response = await fetch('/api/orders/1206/confirm', { method: 'POST', signal })
  if (!response.ok) throw new Error('提交失败')
}
</script>
<template>
  <EliButton @click="show = true">确认发货</EliButton>
  <EliDialog v-model:show="show" title="确认发货？" :before-confirm="save" @error="error = '提交失败，请重试'">
    运单 YD-1206 将进入运输中。
    <div v-if="error" role="alert">{{ error }}</div>
  </EliDialog>
</template>
```

`beforeConfirm` 可以同步返回，也可返回 Promise。返回 `false` 会保留对话框，抛出异常或 Promise 拒绝会触发 `error` 并允许重试。其他返回值表示通过。等待期间确认按钮显示加载状态，取消、遮罩和 Esc 均暂停。外部将 `show` 设为 `false` 或卸载组件会中止 `signal` 并忽略迟到的结果。业务接口是否已执行需要页面另行核对。

## API

| 属性 | 默认值 | 用途 |
| --- | --- | --- |
| `v-model:show` | `false` | 页面控制显隐 |
| `title` / `message` | 未设置 | 标题和正文，默认插槽可替换正文 |
| `showCancel` | `true` | 是否显示取消按钮 |
| `cancelText` / `confirmText` | `取消` / `确定` | 按钮文案 |
| `danger` / `confirmDisabled` | `false` / `false` | 危险操作样式与禁用确认 |
| `closeOnClickOverlay` | `false` | 允许点遮罩取消 |
| `beforeConfirm` | 未设置 | 确认前执行 `({ signal }) => result` |
| `zIndex` / `customStyle` | 未设置 | 弹层层级和内容区样式，支持对象或字符串 |

| 事件 | 说明 |
| --- | --- |
| `update:show(false)` | 请求关闭，使用 `v-model:show` 同步给页面 |
| `confirm()` | 用户确认且前置检查通过 |
| `cancel(reason)` | `button`、`overlay` 或 `escape`，外部直接修改显隐时不触发 |
| `error(reason)` | 前置检查抛错或拒绝 |
| `open()` / `close()` | `show` 在挂载后切换为打开或关闭时触发 |

打开时焦点进入对话框。Tab 与 Shift+Tab 在可访问控件间循环，关闭后尝试恢复原焦点。可用 `--eli-dialog-width` 设置最大宽度。默认文案与遮罩行为见[操作反馈配置](../guide/config#操作反馈默认配置)。
