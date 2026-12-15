# Calendar 日历

日历可直接放在页面里，选择单日或区间。默认按本地日期定位月份，自动计算星期和闰年。需要弹出确认或选择时分时使用 [DatePicker](./date-picker)。

<PhonePreview type="calendar" title="Calendar 日历" description="切换月份、选择起止日期，打开按月标记可查看禁用日和说明。" />

## 按月加载标记

```vue
<script setup>
import { ref } from 'vue'
import { EliCalendar } from 'vue-elite-ui'
const range = ref([])
const fields = { date: 'day', disabled: 'closed', label: 'tip' }
async function load({ month, signal }) {
  const response = await fetch(`/api/workdays?month=${month}`, { signal })
  if (!response.ok) throw new Error('排期加载失败')
  return response.json()
}
const decode = response => response.days
</script>
<template>
  <EliCalendar v-model="range" mode="range" :data-source="load" :fields="fields"
    :transform-response="decode" @error="console.error" />
</template>
```

`month` 为 `YYYY-MM`。接口返回的记录给公历日期补充标记，未返回的日期仍可选。加载中或失败时暂停选择，可点击重试。切换月份会忽略上一请求的迟到结果。也可直接传 `:data="[{ date: '2026-12-08', label: '休息', disabled: true }]"`，修改数组后标记随之更新。

## API

| 属性 | 类型与默认值 | 用途 |
| --- | --- | --- |
| `mode` | `single` 或 `range`，默认 `single` | 单日或区间 |
| `v-model` | `string` 或 `string[]` | `YYYY-MM-DD` 或起止日期数组，清空用 `''` 或 `[]` |
| `minDate` / `maxDate` | `string` | 含边界的最小和最大日期 |
| `disabledDate` | `(date, raw) => boolean` | 业务禁用规则 |
| `data` / `dataSource` | 数组 / 数组、URL、对象或函数 | 日期附加数据，默认无标记 |
| `request` / `transformResponse` | 函数 | 见[数据源配置](../guide/config#数据源与实时赋值) |
| `fields` | `object` | 默认读取 `date`、`label`、`disabled` |
| `disabled` / `customStyle` | `false` / 对象或字符串 | 禁用日历和切月、覆盖样式 |

点击日期立即触发 `update:modelValue(value)` 和 `change(value, { date, raw, complete })`。范围模式第一次返回 `[start]`，第二次按先后排序，允许同一天起止。再次点击开始新范围。禁用规则约束所选端点，区间内部可以跨过禁用日。跨月累计限制建议使用 `disabledDate`。外部赋值后定位到最后一个有效日期。

切月触发 `month-change(month)`，加载失败触发 `error(error, context)`。`status(ready)` 表示当前选值是否完整且有效。可通过 `reload()` 重新加载本月。`day` 插槽接收 `date`、`number`、`selected`、`between`、`disabled`、`label`、`raw`。外观可通过 `--eli-calendar-day-height`、`--eli-picker-accent`、`--eli-picker-highlight`、`--eli-picker-contrast` 设置。
