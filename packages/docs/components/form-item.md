# FormItem 表单项

为控件显示标签、必填标记和错误信息。独立使用时由页面提供错误消息，放入 [Form](./form) 后可以按字段名参与校验。

<PhonePreview type="form-item" title="FormItem 表单项" description="切换必填和禁用状态，或试着修改重复的运单号，查看外部错误如何消失。" />

## 独立使用

```vue
<script setup>
import { ref } from 'vue'
import { EliFormItem, EliInput } from 'vue-elite-ui'
const code = ref('YD-1026')
</script>
<template>
  <EliFormItem v-slot="{ attrs }" label="运单号" required
    :error="code === 'YD-1026' ? '此运单号已存在' : ''">
    <EliInput v-bind="attrs" v-model="code" clearable />
  </EliFormItem>
</template>
```

字段容器以 `role="group"` 关联标签和错误提示。将默认插槽的 `attrs` 绑定到原生输入控件或 [Input](./input)、[Textarea](./textarea)，读屏软件即可在焦点进入时读取名称、必填状态和关联错误。组合控件可以直接放在字段组内。

## API

| 属性 | 类型与默认值 | 说明 |
| --- | --- | --- |
| `name` | 字符串，未设置 | 对应 Form 的 `model` 和 `rules` 中的同名键。未设置时仅布局 |
| `label` | 字符串，未设置 | 可见标签及字段组的无障碍名称 |
| `required` | 布尔值，默认 `false` | 独立时显示必填标记，在 Form 内还会检查空值。规则指定必填时始终生效 |
| `error` | 字符串，未设置 | 外部错误优先显示，非空时阻止具名字段提交。需要页面主动清除 |
| `customStyle` | 对象或字符串 | 外层样式 |

默认插槽接收 `{ attrs, error }`。`attrs` 包含 `aria-label`、`aria-required`、`aria-invalid`、`aria-describedby`。`error` 为当前显示的消息。控件自行绑定 `v-model`。用 `--eli-form-item-gap` 调整标签、控件与提示的间距，`--eli-form-error-color` 调整错误颜色。
