# CityPicker 城市选择器

省、市、区县联动选择。未配置数据时使用随包的离线区划表，无需网络。搜索结果先写入草稿，按确定后才更新表单。取消、按 Esc 或关闭遮罩会放弃草稿。

<PhonePreview type="city-picker" title="CityPicker 城市选择器" description="试试搜索小店区，或切换到接口示例，查看数字 0 和禁用项如何回显。" />

## 默认区划与实时赋值

```vue
<script setup>
import { ref } from 'vue'
import { EliCityPicker } from 'vue-elite-ui'
const region = ref(['140000', '140100', '140105'])
const show = ref(false)
function save(codes, path) {
  console.log(codes, path.map(item => item.label), path.at(-1).raw)
}
</script>
<template>
  <EliCityPicker v-model="region" v-model:show="show" @confirm="save" />
  <button type="button" @click="region = []">清空</button>
</template>
```

区划数据来自 `trade-store` 随附的 `vk-uview-ui 1.5.0` 的 `libs/address` 表，按省、市、区县关系整理。该静态快照含 34 个省级条目，编码是字符串。需要与业务系统实时同步或显示街道、矿区时请提供自己的数据。外部修改路径或替换 `data` 时组件重新匹配，保留数值类型，匹配不到的下级不会自动提交。

## 接口、字段和响应处理

```vue
<script setup>
import { ref } from 'vue'
import { EliCityPicker } from 'vue-elite-ui'
const path = ref([])
const source = {
  url: '/api/regions', method: 'GET',
  params: ({ parentValue, level, keyword }) => ({ parent: parentValue, level, q: keyword }),
}
const fields = { label: 'name', value: 'id', children: 'items', disabled: 'locked' }
function decode(response) {
  return response.data.rows.filter(row => row.visible !== false)
}
</script>
<template>
  <EliCityPicker v-model="path" :data-source="source" :fields="fields"
    :transform-response="decode" lazy @error="console.error" />
</template>
```

默认一次请求完整树。`lazy` 模式从第 1 级开始，按父级编码加载下级，回显已有路径时依次加载对应分支。已经加载的上级会复用，调用 `reload()` 可清空缓存并重新请求。启用 `remoteSearch` 或 `lazy` 后，带关键词的请求应返回从根开始、含完整路径的树。选中搜索结果后通过正常数据源重新定位。接口处理和取消规则见[数据源配置](../guide/config#数据源与实时赋值)。

可直接传 `:data="regions"` 或通过 `dataSource(context)` 返回数组。节点结构默认为 `{ label, value, children?, disabled? }`。同一级的 `value` 应唯一，空字符串保留给“全部”。节点 `show: false` 也会禁用该项。

## API

| 属性 | 类型与默认值 | 用途 |
| --- | --- | --- |
| `v-model` | `(string \| number)[]`，`[]` | 从根到当前层的编码 |
| `v-model:show` | `boolean`，可省略 | 省略时点击内置触发器打开 |
| `levels` / `levelNames` | `1–4`，默认 `3` / `string[]` | 显示层数和列的无障碍名称 |
| `allLevels` | `number[]`，默认无 | 如 `[2, 3]`。选择“全部”后路径以 `''` 结尾，下级省略 |
| `searchable` / `remoteSearch` / `lazy` | `true` / `false` / `false` | 搜索框、远程检索、按级加载 |
| `data` / `dataSource` | 数组 / 数组、URL、配置对象或函数 | 自定义静态数据或接口 |
| `fields` | `object` | `label`、`value`、`children`、`disabled` 字段名 |
| `request` / `transformResponse` | 函数 | 自定义请求和响应转换，支持 Promise |
| `title` / `placeholder` | `选择地区` / `请选择地区` | 弹层标题和空值提示 |
| `disabled` / `customStyle` | `false` / 对象或字符串 | 禁用与外观覆盖 |

确认触发 `update:modelValue(codes)`、`change(codes, path)` 和 `confirm(codes, path)`。`path` 各项含 `label`、`value` 和处理后的原节点 `raw`，“全部”的 `raw` 为 `null`。其余事件为 `update:show`、`cancel`、`search(keyword)`、`error(error, context)`。

可用 `trigger({ text, placeholder })`、`option({ item, label, level })` 和 `empty` 插槽。实例提供 `open()`、`cancel()`、`reload()`。通过 `--eli-city-picker-height`、`--eli-picker-accent` 和 `--eli-picker-highlight` 调整高度及选中外观。
