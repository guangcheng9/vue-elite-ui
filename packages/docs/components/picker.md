# Picker 通用选择器

从单列选项中确认一个值，适合结算方式、运输方式等字典。地区联动请用 [CityPicker](./city-picker)，多选请用 [CheckboxGroup](./checkbox)。

<PhonePreview type="picker" title="Picker 通用选择器" description="先选现结，再取消或确认。到付的值是字符串，现结的值是数字。还可以切换场景检查加载失败和空列表。" />

## 选择结算方式

```vue
<script setup>
import { ref } from 'vue'
import { EliPicker } from 'vue-elite-ui'
const payment = ref('')
const show = ref(false)
const payments = [
  { label: '现结', value: 0 },
  { label: '月结', value: 1, disabled: true },
]
</script>
<template>
  <EliPicker v-model="payment" v-model:show="show" :data="payments" title="结算方式" />
</template>
```

每次打开都从当前模型创建草稿。点击选项只改草稿，确认才更新模型。取消、点击遮罩或按 Esc 会放弃修改，关闭后焦点返回触发按钮。弹层打开时外部重新赋值会同步草稿。

## 接口与字段映射

```vue
<script setup>
import { ref } from 'vue'
import { EliPicker } from 'vue-elite-ui'
const method = ref('')
async function load({ signal }) {
  const response = await fetch('/api/shipping-methods', { signal })
  if (!response.ok) throw new Error('加载失败')
  return response.json()
}
</script>
<template>
  <EliPicker v-model="method" :data-source="load" :transform-response="res => res.rows"
    :fields="{ label: 'name', value: 'code', disabled: 'locked' }">
    <template #option="{ item, label }">{{ label }} · {{ item.note }}</template>
    <template #empty>暂无可用的运输方式</template>
  </EliPicker>
</template>
```

远程数据在挂载后加载，方便关闭状态下回显。切换数据源或重新加载会取消旧请求，忽略迟到结果。加载中、失败、列表为空、未选中有效项时不能确认。失败后可在弹层内重试。显式 `data` 优先于 `dataSource`，包括 `[]`。覆盖全局数据源时，请一并提供对应的字段映射和转换函数。

## API

| 属性 | 类型与默认值 | 说明 |
| --- | --- | --- |
| `v-model` | 字符串或数字，默认 `''` | `''` 表示未选，严格区分数字和字符串。找不到匹配项时显示占位文案，模型保持原值 |
| `v-model:show` | 布尔值，可省略 | 省略时由内置按钮控制显隐 |
| `data` | 数组，默认无 | 可传字符串、数字或对象。每个选项的值应唯一，空字符串、缺值或类型不支持的项会跳过 |
| `dataSource` | 数组、URL、请求配置对象或函数 | 函数接收 `{ signal }`。配置对象支持 `url`、`method`、`headers`、`params`、`credentials` |
| `fields` | 对象 | 默认读取 `label`、`value`、`disabled`。缺少标签时显示值 |
| `request` / `transformResponse` | 函数 | `request(config, context)` 发起请求，`transformResponse(raw, context)` 返回数组。均支持 Promise |
| `title` / `placeholder` | 字符串，默认 `请选择` | 弹层标题与空值提示 |
| `disabled` / `customStyle` | `false` / 对象或字符串 | 禁用与外层样式 |

确认依次触发 `update:modelValue(value)`、`change(value, detail)`、`confirm(value, detail)`，包括再次确认相同值。`detail` 含 `value`、`label` 和原始选项 `raw`。其余事件为 `update:show(boolean)`、`cancel()`、`error(error, context)`。

`trigger({ text, placeholder })` 和 `option({ item, label, selected })` 位于按钮内部，插槽请放非交互内容。`empty` 自定义空状态。实例提供 `open()`、`cancel()` 和 `reload()`。可覆盖 `--eli-picker-max-height`、`--eli-picker-accent` 和 `--eli-picker-highlight`。
