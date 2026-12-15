# CellGroup 单元格组

将相关的 [Cell](./cell) 组合在一个标题下。默认铺满容器，开启 `inset` 后显示为两侧留白的圆角卡片。

<PhonePreview type="cell-group" title="CellGroup 单元格组" description="切换卡片和分隔线，查看长运单号与零值。在签收信息中展开记录，观察末行分隔线。" />

## 运单详情

```vue
<script setup>
import { EliCell, EliCellGroup } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
</script>

<template>
  <EliCellGroup title="运单详情" inset>
    <EliCell title="运单号" value="YD20261215001206002381" />
    <EliCell title="装车重量" value="32.5 吨" />
    <EliCell title="异常记录" :value="0" />
  </EliCellGroup>
</template>
```

## 自定义标题和动态行

分组默认用 `title` 作为无障碍名称。只使用标题插槽时，可以通过 `aria-label` 指明组名。展开状态由页面维护。

```vue
<script setup>
import { ref } from 'vue'
import { EliCell, EliCellGroup } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const expanded = ref(false)
</script>

<template>
  <EliCellGroup aria-label="签收信息">
    <template #title><strong>签收信息</strong> · 已签收</template>
    <EliCell title="收货人" value="李师傅" />
    <EliCell title="签收记录" clickable :aria-expanded="expanded"
      :value="expanded ? '收起' : '展开'" @click="expanded = !expanded" />
    <EliCell v-if="expanded" title="签收时间" value="12 月 15 日 10:26" />
  </EliCellGroup>
</template>
```

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | String | — | 分组标题 |
| `inset` | Boolean | `false` | 启用圆角卡片和水平留白 |
| `border` | Boolean | `true` | 允许显示组内行间分隔线 |
| `customStyle` | String / Object | — | 根元素样式 |

`inset` 和 `border` 支持[全局配置](../guide/config#列表浏览默认配置)。

| 插槽 | 说明 |
| --- | --- |
| `title` | 替换分组标题 |
| 默认插槽 | 直接放置 `EliCell`，支持 `v-for` 和 `v-if` |

分隔线由每行底边绘制，末行自动隐藏。单行设置 `:border="false"` 仅关闭该行底边，分组设置 `:border="false"` 关闭全部行间线。额外的包裹元素会影响末行判断。分组没有自定义事件，操作请监听具体单元格的 `click`。

## 主题变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `--eli-cell-group-inset` | `var(--eli-spacing-lg)` | 卡片左右留白 |
| `--eli-cell-group-radius` | `var(--eli-radius-xl)` | 卡片圆角 |
