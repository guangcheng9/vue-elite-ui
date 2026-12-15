# 荣煤宝 CityPicker 城市选择器

`EliRmbCityPicker` 复用 [CityPicker](./city-picker) 的选择、搜索、回显和请求逻辑。地址表单选到区县，运费筛选可选“全部”，矿区筛选多一列。

<PhonePreview type="rongmeibao-city-picker" title="荣煤宝城市选择器" description="切换收货地址、运费与矿区。选择陕西省、榆林市、神木市后可选矿区。" />

## 发货矿区与筛选参数

```vue
<script setup>
import { ref } from 'vue'
import { EliRmbCityPicker } from 'vue-elite-ui'
const selected = ref([])
const regions = ref([{ label: '陕西省', value: '61', children: [
  { label: '榆林市', value: '6108', children: [
    { label: '神木市', value: '610881', children: [{ label: '北部矿区', value: 'north' }] },
  ] },
] }])
function filter([province, city = '', area = '', mineArea = ''], path) {
  console.log({ province, city, area, mineArea }, path.map(node => node.raw))
}
</script>
<template>
  <EliRmbCityPicker v-model="selected" variant="mine" :data="regions" @confirm="filter" />
</template>
```

## API

| `variant` | 层级与默认设置 |
| --- | --- |
| `address`（默认） | 省、市、区县，完整地址 |
| `freight` | 省、市、区县，市和区县有“全部” |
| `mine` | 第四列为矿区，第 2 至 4 列有“全部” |

默认区划只含三级，矿区由业务 `data` 或 `dataSource` 提供。使用三级离线数据进入矿区时，第四列只提供“全部”。业务树可传 `:fields="{ children: 'list' }"`，支持 `show: false` 禁用项。

`v-model` 保存编码数组，弹层使用 `v-model:show`。`confirm(codes, path)` 的第二个参数为带原记录的完整路径。选择“全部”后路径以 `''` 结束，未选择的下级由查询层补空。其余属性、插槽、事件与实例方法见[基础 API](./city-picker#api)。`cityPickerProps` 只接受 `levels`、`searchable`、`allLevels`、`title`、`placeholder` 和 `disabled`。全局配置键为 `rmbCityPicker`。

## 覆盖顺序与组件源码

同名参数按显式属性、受限透传对象、预设、全局配置的顺序取值。通过 `class`、`style`、`customStyle` 和基础组件的 CSS 变量调整外观。默认强调色使用 `--eli-rmb-color-primary`。

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-city-picker/eli-rmb-city-picker.vue

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-city-picker/rmb-city-picker-presets.js

共享封装负责受限参数合并、插槽和事件转发。

<<< ../../vue-elite-ui/components/shared/business.js
