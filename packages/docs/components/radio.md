# Radio 单选框

在一组备选项中进行单选。

<PhonePreview
  title="Radio 单选框"
  type="radio"
  description="在手机界面中预览单选框状态，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

通过 `v-model` 绑定当前选中值，`name` 标识每个选项的值。

```vue
<template>
  <eli-radio-group v-model="checked">
    <eli-radio name="a">选项一</eli-radio>
    <eli-radio name="b">选项二</eli-radio>
    <eli-radio name="c">选项三</eli-radio>
  </eli-radio-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref("a");
</script>
```

## 水平排列

设置 `direction="horizontal"` 让选项横向排列。

```vue
<template>
  <eli-radio-group v-model="checked" direction="horizontal">
    <eli-radio name="a">选项一</eli-radio>
    <eli-radio name="b">选项二</eli-radio>
    <eli-radio name="c">选项三</eli-radio>
  </eli-radio-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref("a");
</script>
```

## 禁用

在 `eli-radio-group` 上设置 `disabled` 禁用全部子项；也可在单个 `eli-radio` 上单独禁用。

```vue
<template>
  <eli-radio-group v-model="checked" disabled>
    <eli-radio name="a">选项一</eli-radio>
    <eli-radio name="b">选项二</eli-radio>
    <eli-radio name="c">选项三</eli-radio>
  </eli-radio-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref("a");
</script>
```

## 形状

通过 `shape` 切换圆形（`round`）与方形（`square`）图标。

```vue
<template>
  <eli-radio-group v-model="checked" direction="horizontal">
    <eli-radio name="a" shape="round">圆形</eli-radio>
    <eli-radio name="b" shape="square">方形</eli-radio>
  </eli-radio-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref("a");
</script>
```

## 自定义颜色

通过 `checked-color` 自定义选中态颜色。

```vue
<template>
  <eli-radio-group v-model="checked" direction="horizontal">
    <eli-radio name="a" checked-color="#7c3aed">紫色</eli-radio>
    <eli-radio name="b" checked-color="#2ec4b6">青色</eli-radio>
  </eli-radio-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref("a");
</script>
```

## 自定义图标

通过 `icon` 作用域插槽自定义图标，插槽参数为 `{ checked, disabled }`。

```vue
<template>
  <eli-radio-group v-model="checked">
    <eli-radio name="a">
      选项一
      <template #icon="{ checked }">
        <span :style="{ color: checked ? '#4361ee' : '#c0c0cc' }">
          {{ checked ? "●" : "○" }}
        </span>
      </template>
    </eli-radio>
    <eli-radio name="b">
      选项二
      <template #icon="{ checked }">
        <span :style="{ color: checked ? '#4361ee' : '#c0c0cc' }">
          {{ checked ? "●" : "○" }}
        </span>
      </template>
    </eli-radio>
  </eli-radio-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref("a");
</script>
```

## 独立选择与清空

```vue
<script setup>
import { ref } from 'vue'
import { EliRadio } from 'vue-elite-ui'
const selected = ref(0)
</script>

<template>
  <EliRadio v-model="selected" :name="0" icon-type="check" allow-clear>不限地区</EliRadio>
</template>
```

选项使用唯一的非空字符串或数字，`0` 和 `'0'` 分别匹配。组内只绑定组模型，由组决定是否允许清空。Tab 进入已选项或首个可用项，方向键跳过禁用项，Home / End 移到首尾。点击或按空格可按 `allow-clear` 策略清空，方向键只选择。

组禁用时保留选中值，单项无法解除整组禁用。文字内的按钮、链接和 `data-eli-choice-ignore` 区域可独立操作。`appearance="chip"` 隐藏图标并保留键盘焦点，设置 `label-disabled` 后整个选项块都不会切换。单项可通过组件引用调用 `focus()`。

## API

### RadioGroup Props

| 参数         | 说明           | 类型                                 | 默认值     |
| ------------ | -------------- | ------------------------------------ | ---------- |
| v-model      | 当前选中值     | `string \| number`                   | `''`       |
| allow-clear | 再次激活当前项时清空为 `''` | `boolean` | `false` |
| direction    | 排列方向       | `'horizontal' \| 'vertical'`        | `'vertical'` |
| disabled     | 禁用全部子项   | `boolean`                            | `false`    |
| custom-style | 自定义样式     | `string \| object`                   | -          |

### RadioGroup Events

| 事件名           | 说明         | 回调参数        |
| ---------------- | ------------ | --------------- |
| update:modelValue | 值变化时触发 | `value`         |
| change           | 值变化时触发 | `value`         |

### Radio Props

| 参数           | 说明                     | 类型                         | 默认值      |
| -------------- | ------------------------ | ---------------------------- | ----------- |
| v-model | 独立模式的选中值 | `string \| number` | `''` |
| icon-type | 圆形图标内部形状，方形固定为勾选 | `'dot' \| 'check'` | `'dot'` |
| allow-clear | 独立模式再次激活当前项可清空 | `boolean` | `false` |
| appearance | 图标模式或文字选项块 | `'control' \| 'chip'` | `'control'` |
| block | 整行可选 | `boolean` | `false` |
| name           | 该项的值（组模式建议为每项提供唯一值） | `string \| number` | `''` |
| shape          | 形状                     | `'round' \| 'square'`       | `'round'`   |
| disabled       | 禁用                     | `boolean`                    | `false`     |
| label-disabled | 仅点图标切换，点文字不切 | `boolean`                    | `false`     |
| label-position | 文字位置                 | `'left' \| 'right'`         | `'right'`   |
| checked-color  | 选中颜色                 | `string`                     | -           |
| icon-size      | 图标尺寸                 | `string`                     | `'1.125rem'` |
| custom-style   | 自定义样式               | `string \| object`           | -           |

### Radio Events

| 事件名 | 说明     | 回调参数 |
| ------ | -------- | -------- |
| change | 独立使用时值变化触发 | `value` |
| click  | 点击事件 | `event`  |
| update:modelValue | 独立使用时值变化触发 | `value` |

### Radio Slots

| 名称    | 说明                                   | 作用域参数          |
| ------- | -------------------------------------- | ------------------- |
| default | 文字标签 | `{ checked, disabled }` |
| icon    | 自定义图标                             | `{ checked, disabled }` |
