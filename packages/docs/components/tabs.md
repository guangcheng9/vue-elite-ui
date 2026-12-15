# Tabs 标签页

在同一页内按状态切换运单或查看不同信息。页面级顶部导航沿用 [NavigationBar](./navigation-bar)。

<PhonePreview type="tabs" title="Tabs 标签页" description="选择运单状态或切换到横向滚动。聚焦标签后可用左右方向键切换，Home 与 End 跳到首尾。" />

## 切换内容

```vue
<script setup>
import { ref } from 'vue'
import { EliTabs } from 'vue-elite-ui'
const status = ref(0)
const tabs = [
  { value: 0, label: '全部' },
  { value: 'ready', label: '待发货', badge: 4 },
  { value: 'road', label: '运输中', dot: true },
  { value: 'closed', label: '已取消', disabled: true },
]
</script>
<template>
  <EliTabs v-model="status" :tabs="tabs" label="运单状态">
    <template #default="{ item }">当前查看 {{ item.label }}</template>
  </EliTabs>
</template>
```

标签内容区共用一个面板。需要在切换时重建子组件，可按选中值为子组件指定 `key`。配合 [List](./list) 时，向列表的 `query` 传入状态值即可在筛选后回到第一页。

## API

| 属性 | 类型和默认值 | 用途 |
| --- | --- | --- |
| `tabs` | 数组，`[]` | 每项可为字符串、数字或 `{ label, value, disabled, badge, dot }`。值应唯一，数字 `0` 与字符串 `'0'` 分别匹配 |
| `v-model` | 字符串或数字，可省略 | 省略时内部记录选中项。没有匹配的可用项时展示首个可用项，全部禁用时不展示面板 |
| `label` | 字符串，`标签页` | 为读屏软件标识标签组 |
| `stretch` | 布尔值，`true` | 分配剩余宽度。标签过多时允许横向滚动 |
| `disabled` | 布尔值，`false` | 禁止整个标签组交互，保留当前内容 |
| `customStyle` | 对象或字符串 | 根元素样式 |

用户切换时发出 `update:modelValue(value)` 和 `change(value, item)`，重复选择和禁用项不触发。左右键循环移动并跳过禁用项。`tab({ item, index, active })` 自定义按钮内部内容，默认插槽 `{ item, index, value }` 渲染当前面板。`item` 是原始项，`index` 从零开始。

徽标复用 [Badge](./badge)。可覆盖 `--eli-tabs-height` 和 `--eli-tabs-active-color`。
