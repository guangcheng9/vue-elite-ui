# ActionSheet 动作面板

从底部展开一组操作，适合运单详情、转交调度等场景。点击面板的取消按钮、点遮罩或按 Esc 会取消选择。涉及删除等操作时可在选择后再打开 [Dialog](./dialog) 确认。

<PhonePreview type="action-sheet" title="ActionSheet 动作面板" description="打开面板选择操作，检查数值 0、禁用项和取消。可以切换自定义内容，或在异步选择时尝试重复点击。" />

## 运单操作

```vue
<script setup>
import { ref } from 'vue'
import { EliActionSheet, EliButton, EliDialog } from 'vue-elite-ui'
const show = ref(false)
const confirm = ref(false)
const notice = ref('')
const actions = [
  { label: '查看运单', value: 0 },
  { label: '下载回单', value: 'receipt', disabled: true },
  { label: '取消运单', value: 'cancel', danger: true, description: '需要再次确认' },
]
function select(action) {
  if (action.value === 'cancel') confirm.value = true
  else notice.value = action.label
}
</script>
<template>
  <EliButton @click="show = true">更多操作</EliButton>
  <EliActionSheet v-model:show="show" title="运单操作" :actions="actions" @select="select" />
  <EliDialog v-model:show="confirm" title="取消运单？" danger @confirm="notice = '已取消运单'" />
  <output>{{ notice }}</output>
</template>
```

## 自定义选项与异步检查

`action` 插槽可以自定义按钮内部内容，请避免嵌套交互控件。`beforeSelect` 接收原始选项、从零开始的索引和包含 `signal` 的对象。

```vue
<script setup>
import { ref } from 'vue'
import { EliActionSheet, EliButton } from 'vue-elite-ui'
const show = ref(false)
const message = ref('')
const actions = [{ label: '转交调度', value: 'assign', hint: '请先检查权限' }]
async function check(action, index, { signal }) {
  const response = await fetch('/api/orders/1206/permissions', { signal })
  if (!response.ok) throw new Error('权限查询失败')
  const allowed = await response.json()
  if (signal.aborted) return false
  if (!allowed.includes(action.value)) {
    message.value = '暂无该操作权限'
    return false
  }
}
</script>
<template>
  <EliButton @click="show = true">选择操作</EliButton>
  <EliActionSheet v-model:show="show" :actions="actions" :before-select="check"
    @select="message = '可转交调度'" @error="message = '查询失败，请重试'">
    <template #action="{ action }">{{ action.label }}<small>{{ action.hint }}</small></template>
    <div v-if="message" role="status">{{ message }}</div>
  </EliActionSheet>
  <output v-if="!show">{{ message }}</output>
</template>
```

## API

| 属性 | 默认值 | 用途 |
| --- | --- | --- |
| `v-model:show` | `false` | 页面控制显隐 |
| `actions` | `[]` | 每项提供 `label`，可附加 `value`、`description`、`disabled`、`danger` 和业务字段。提供 `value` 时应保持唯一，支持数字 `0` |
| `title` / `description` | 未设置 | 标题与说明，默认插槽可替换说明 |
| `cancelText` | `取消` | 底部取消按钮文案 |
| `closeOnClickOverlay` | `true` | 是否允许点遮罩取消 |
| `beforeSelect` | 未设置 | `(action, index, { signal }) => result`，支持 Promise |
| `zIndex` / `customStyle` | 未设置 | 弹层层级与内容区样式，支持对象或字符串 |

| 事件 | 说明 |
| --- | --- |
| `update:show(false)` | 选中或取消后请求关闭 |
| `select(action, index)` | 通过前置检查的原始选项及其索引。禁用项不触发 |
| `cancel(reason)` | `button`、`overlay` 或 `escape`，外部修改显隐时不触发 |
| `error(reason, action, index)` | 前置检查抛错或拒绝，面板保留并可重试 |
| `open()` / `close()` | 挂载后 `show` 切换时触发 |

前置检查返回 `false` 时保持打开。等待期间显示处理提示，暂停选择和取消。外部关闭或卸载会中止 `signal`，迟到的检查结果不会触发选择。打开后焦点进入面板，Tab 与 Shift+Tab 在内部循环，关闭后尝试恢复原焦点。

默认插槽放置面板说明。`action({ action, index })` 自定义操作项。可覆盖 `--eli-action-sheet-item-height` 与 `--eli-action-sheet-danger`，全局键为 [actionSheet](../guide/config#操作反馈默认配置)。
