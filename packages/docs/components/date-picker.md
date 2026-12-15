# DatePicker 日期选择器

打开底部弹层选择日期、时间或区间。点击确定才写入 `v-model`，取消或按 Esc 保留原值。弹层内复用 [Calendar](./calendar) 的日期标记、加载和禁用逻辑。

<PhonePreview type="date-picker" title="DatePicker 日期选择器" description="选择日期和时分，或切换到跨月区间。外部清空后再次打开可重新选择。" />

## 日期与时分

```vue
<script setup>
import { ref } from 'vue'
import { EliDatePicker } from 'vue-elite-ui'
const time = ref('2026-12-14 10:00')
const marks = ref([{ date: '2026-12-16', label: '约满', disabled: true }])
</script>
<template>
  <EliDatePicker v-model="time" mode="datetime" :data="marks"
    min-date="2026-12-14 08:30" max-date="2026-12-18 17:30" />
</template>
```

日期按本地日历表示，不转换时区。未填写时分时初始使用当前时分。选择边界日期时自动收窄时间范围，手动输入越界时无法确定。

## API

| 属性 | 类型与默认值 | 用途 |
| --- | --- | --- |
| `mode` | `date`、`datetime`、`range` | 默认 `date` |
| `v-model` | `string` 或 `string[]` | 分别为 `YYYY-MM-DD`、`YYYY-MM-DD HH:mm`、两个日期组成的数组 |
| `v-model:show` | 可选 `boolean` | 控制弹层，省略时组件管理 |
| `minDate` / `maxDate` | `string` | 含边界，时间模式可精确到分钟 |
| `disabledDate` | `(date, raw) => boolean` | 与日历一致 |
| `data` / `dataSource` / `fields` | 数组 / 数据源 / 字段映射 | 见[日历数据](./calendar#按月加载标记) |
| `request` / `transformResponse` | 函数 | 加载、处理按月数据 |
| `title` / `placeholder` | `选择日期` / `请选择日期` | 标题与空值文案 |
| `disabled` / `customStyle` | `false` / 字符串或对象 | 禁用与样式 |

`update:modelValue(value)`、`change(value, detail)`、`confirm(value, detail)` 在确认时发出。`detail` 是本次打开后最后点击的日历项信息，未点击日期时为 `null`。另外支持 `cancel`、`update:show`、`month-change(month)`、`error(error, context)`。`trigger({ text, placeholder })` 可替换触发器内容，`day` 插槽与日历相同。实例提供 `open()`、`cancel()` 和弹层打开期间的 `reload()`。日历 CSS 变量也可在选择器上覆盖。
