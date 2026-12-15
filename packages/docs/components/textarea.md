# Textarea 多行文本

用于发货备注、异常说明等长文本。开启自动增高后，内容换行、外部回填或容器宽度变化都会重新排版。

<PhonePreview type="textarea" title="Textarea 多行文本" description="填入多行备注再清空，观察高度与字数变化。切换计数方式可查看剩余字数。" />

## 备注与剩余字数

```vue
<script setup>
import { ref } from 'vue'
import { EliTextarea } from 'vue-elite-ui'
const note = ref('')
</script>
<template>
  <EliTextarea v-model="note" aria-label="发货备注" placeholder="请填写卸货要求"
    :rows="3" :maxlength="120" autosize show-count>
    <template #count="{ count, maxlength }">还可输入 {{ Math.max(0, maxlength - count) }} 字</template>
  </EliTextarea>
</template>
```

回车插入换行。中文选词完成后更新模型和计数。计数与原生 `maxlength` 一致，按 UTF-16 码元计算，部分表情占两个或更多码元。程序回填超过上限时保留原值，保存前可由页面校验。

## API

| 属性 | 类型和默认值 | 用途 |
| --- | --- | --- |
| `v-model` | `string`，`''` | 多行文本 |
| `rows` | 正整数或数字字符串，`3` | 初始行数，自动增高时作为最小行数 |
| `autosize` | `boolean`，`false` | 随内容增高和收缩，关闭时允许垂直调整 |
| `showCount` | `boolean`，`false` | 显示已用字数，传入 `maxlength` 时同时显示上限 |
| `maxlength` | 非负整数或数字字符串，未设置 | 原生输入上限，`0` 有效 |
| `placeholder` | `string`，未设置 | 空值提示 |
| `readonly` / `disabled` | `boolean`，`false` | 只读可复制，禁用禁止操作 |
| `customStyle` | 对象或字符串，未设置 | 外层样式 |

| 事件 | 参数 | 触发时机 |
| --- | --- | --- |
| `update:modelValue` | `value: string` | 编辑文本 |
| `change` | `value: string, event: Event` | 原生控件确认编辑 |
| `focus` / `blur` | `FocusEvent` | 聚焦或离焦 |

开启 `showCount` 后可通过 `count({ count, maxlength })` 插槽自定义显示。实例提供 `focus()`、`blur()`。`class`、`style` 作用于外层，`name`、`id`、`aria-*` 和键盘监听器传至原生文本区。行高、圆角和水平内边距可用 `--eli-input-line-height`、`--eli-input-radius`、`--eli-input-padding` 调整。[全局配置](../guide/config#输入组件默认配置)支持覆盖默认行数和状态。
