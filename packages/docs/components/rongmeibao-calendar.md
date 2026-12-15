# 荣煤宝 Calendar 日历

`EliRmbCalendar` 用于嵌入行情和报价页面，默认选择日期范围。业务查询可等第二次选择完成后再执行。

<PhonePreview type="rongmeibao-calendar" title="荣煤宝日历" description="选取行情区间、切换单日报价或用外部按钮指定区间。示例以 12 月 17 日为休市日。" />

## 转换为行情查询参数

```vue
<script setup>
import { ref } from 'vue'
import { EliRmbCalendar } from 'vue-elite-ui'
const dates = ref([])
const query = ref(null)
function change([startDate, endDate], { complete }) {
  if (complete) query.value = { startDate, endDate }
}
</script>
<template>
  <EliRmbCalendar v-model="dates" variant="quotation" @change="change" />
</template>
```

## API

`variant="quotation"` 默认使用 `range`，模型为起止日期数组，选完第一个日期时 `complete` 为 `false`。`variant="day"` 使用 `single`，模型为 `YYYY-MM-DD` 字符串。切换两种模式时使用与模式对应的模型。

全局配置键为 `rmbCalendar`。`calendarProps` 只接受 `mode`、`minDate`、`maxDate`、`disabled`。可用 `data` 实时设置休市日，或通过 `dataSource` 按月加载。字段、事件、`day` 插槽和 `reload()` 与 [Calendar](./calendar#api) 一致。日期区间查询由使用页面发起。

## 覆盖顺序与组件源码

同名参数按显式属性、受限透传对象、预设、全局配置的顺序取值。通过 `class`、`style`、`customStyle` 和基础组件的 CSS 变量调整外观。默认强调色使用 `--eli-rmb-color-primary`。

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-calendar/eli-rmb-calendar.vue

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-calendar/rmb-calendar-presets.js

共享封装负责受限参数合并、插槽和事件转发。

<<< ../../vue-elite-ui/components/shared/business.js
