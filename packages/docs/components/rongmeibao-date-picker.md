# 荣煤宝 DatePicker 日期选择器

`EliRmbDatePicker` 预设装车、卸车时间和行情筛选。打开后选择日期和时分，点击确定后回填表单。

<PhonePreview type="rongmeibao-date-picker" title="荣煤宝日期选择器" description="修改装车时间，再切换到卸车场景查看最早可选时间。行情筛选使用同一弹层选择日期范围。" />

## 运单装卸时间联动

```vue
<script setup>
import { ref } from 'vue'
import { EliRmbDatePicker } from 'vue-elite-ui'
const delivery = ref('2026-12-14 08:30')
const receipt = ref('')
function checkReceipt() {
  if (receipt.value < delivery.value) receipt.value = ''
}
</script>
<template>
  <EliRmbDatePicker v-model="delivery" variant="delivery" @change="checkReceipt" />
  <EliRmbDatePicker v-model="receipt" variant="receipt" :min-date="delivery" />
</template>
```

## API

| `variant` | 表单值 |
| --- | --- |
| `delivery`（默认）、`receipt` | 装车或卸车时间 `YYYY-MM-DD HH:mm` |
| `quotation` | 日期范围 `[startDate, endDate]`，确认后提交两端 |
| `day` | 单日 `YYYY-MM-DD` |

全局配置键为 `rmbDatePicker`。`datePickerProps` 仅支持 `mode`、`title`、`placeholder`、`minDate`、`maxDate` 和 `disabled`。外部 `v-model` 负责表单值，`v-model:show` 可控制打开和关闭。选择限制、数据源、插槽、方法和事件与 [DatePicker](./date-picker#api) 一致。示例中两端联动和清空逻辑由表单控制。

## 覆盖顺序与组件源码

同名参数按显式属性、受限透传对象、预设、全局配置的顺序取值。通过 `class`、`style`、`customStyle` 和基础组件的 CSS 变量调整外观。默认强调色使用 `--eli-rmb-color-primary`。

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-date-picker/eli-rmb-date-picker.vue

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-date-picker/rmb-date-picker-presets.js

共享封装负责受限参数合并、插槽和事件转发。

<<< ../../vue-elite-ui/components/shared/business.js
