# Search 搜索框

组合 [Input](./input) 和操作按钮，适用于运单、车牌等关键词查询。输入时只更新文字，页面在收到 `search` 事件后查询。

<PhonePreview type="search" title="Search 搜索框" description="输入 001207 或车牌片段，按回车查看结果。打开取消按钮，观察取消和清空的区别。" />

## 查询与取消

```vue
<script setup>
import { ref } from 'vue'
import { EliSearch } from 'vue-elite-ui'
const keyword = ref('')
const submitted = ref('')
</script>
<template>
  <EliSearch v-model="keyword" aria-label="查询运单" placeholder="车牌号或运单号" show-cancel
    @search="submitted = $event.trim()" @clear="submitted = ''" @cancel="keyword = submitted" />
  <p>已提交的关键词：{{ submitted }}</p>
</template>
```

清空会更新模型并发送 `clear`，取消只发送 `cancel`。示例在取消时主动恢复上一次查询。回车搜索会阻止外层表单的默认提交，输入法选词和长按回车不会重复发起查询。容器较窄时，操作按钮会一起移到下一行，保留输入空间。导航栏组合见[运单搜索与筛选](./rongmeibao-navigation-bar#搜索、筛选与标签组合)。

## API

| 属性 | 类型和默认值 | 用途 |
| --- | --- | --- |
| `v-model` | `string`，`''` | 输入中的关键词，保留首尾空格 |
| `placeholder` | `string`，`搜索` | 空值提示，可传空字符串 |
| `maxlength` | 非负整数或数字字符串，未设置 | 原生输入上限 |
| `clearable` | `boolean`，`true` | 显示清空按钮 |
| `showCancel` | `boolean`，`false` | 显示独立的取消按钮 |
| `readonly` / `disabled` | `boolean`，`false` | 只读仍可查询当前值。禁用时禁止编辑和内置操作 |
| `customStyle` | 对象或字符串，未设置 | 外层样式 |

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `search` | `keyword: string` | 回车或点击搜索，允许空字符串 |
| `cancel` / `clear` | 无 | 点击对应按钮，不自动搜索 |
| `update:modelValue` | `value: string` | 编辑或清空 |
| `change` | `value: string, event: Event` | 原生控件确认编辑 |
| `focus` / `blur` | `FocusEvent` | 输入区域聚焦或离焦 |

`action` 插槽替换搜索按钮，参数为 `{ search, disabled }`。自定义按钮请使用 `type="button"`、`:disabled="disabled"` 和 `@click="search"`。实例提供 `focus()`、`blur()`。输入元素接收原生属性和键盘监听器，外层接收 `class` 和 `style`。高度和圆角沿用 Input 变量，默认行为使用[独立的 search 配置](../guide/config#输入组件默认配置)。
