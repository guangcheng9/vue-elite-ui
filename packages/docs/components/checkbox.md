# Checkbox 复选框

在一组备选项中进行多选，或单独作为布尔开关使用。

<PhonePreview
  title="Checkbox 复选框"
  type="checkbox"
  description="在手机界面中预览复选框状态，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

通过 `v-model` 绑定选中值数组，`name` 标识每个选项的值，选中项会被加入数组。

```vue
<template>
  <eli-checkbox-group v-model="checked">
    <eli-checkbox name="a">选项一</eli-checkbox>
    <eli-checkbox name="b">选项二</eli-checkbox>
    <eli-checkbox name="c">选项三</eli-checkbox>
  </eli-checkbox-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref(["a"]);
</script>
```

## 单独使用

不在组内时，`v-model` 为布尔值，点击即在选中/未选中之间切换。

```vue
<template>
  <eli-checkbox v-model="agreed">同意服务协议</eli-checkbox>
</template>

<script setup>
import { ref } from "vue";
const agreed = ref(false);
</script>
```

## 水平排列

设置 `direction="horizontal"` 让选项横向排列。

```vue
<template>
  <eli-checkbox-group v-model="checked" direction="horizontal">
    <eli-checkbox name="a">选项一</eli-checkbox>
    <eli-checkbox name="b">选项二</eli-checkbox>
    <eli-checkbox name="c">选项三</eli-checkbox>
  </eli-checkbox-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref(["a"]);
</script>
```

## 禁用

在 `eli-checkbox-group` 上设置 `disabled` 禁用全部子项；也可在单个 `eli-checkbox` 上单独禁用。

```vue
<template>
  <eli-checkbox-group v-model="checked" disabled>
    <eli-checkbox name="a">选项一</eli-checkbox>
    <eli-checkbox name="b">选项二</eli-checkbox>
    <eli-checkbox name="c">选项三</eli-checkbox>
  </eli-checkbox-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref(["a"]);
</script>
```

## 自定义颜色

通过 `checked-color` 自定义选中态颜色。

```vue
<template>
  <eli-checkbox-group v-model="checked" direction="horizontal">
    <eli-checkbox name="a" checked-color="#7c3aed">紫色</eli-checkbox>
    <eli-checkbox name="b" checked-color="#2ec4b6">青色</eli-checkbox>
  </eli-checkbox-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref(["a", "b"]);
</script>
```

## 自定义图标

通过 `icon` 作用域插槽自定义图标，插槽参数为 `{ checked, disabled, indeterminate }`。

```vue
<template>
  <eli-checkbox-group v-model="checked">
    <eli-checkbox name="a">
      选项一
      <template #icon="{ checked }">
        <span :style="{ color: checked ? '#4361ee' : '#c0c0cc' }">
          {{ checked ? "✔" : "▢" }}
        </span>
      </template>
    </eli-checkbox>
    <eli-checkbox name="b">
      选项二
      <template #icon="{ checked }">
        <span :style="{ color: checked ? '#4361ee' : '#c0c0cc' }">
          {{ checked ? "✔" : "▢" }}
        </span>
      </template>
    </eli-checkbox>
  </eli-checkbox-group>
</template>

<script setup>
import { ref } from "vue";
const checked = ref(["a"]);
</script>
```

## 半选与全选

```vue
<script setup>
import { ref } from 'vue'
import { EliCheckbox, EliCheckboxGroup } from 'vue-elite-ui'
const ids = [0, 1, 2]
const selected = ref([0])
</script>

<template>
  <EliCheckbox :model-value="selected.length === ids.length" shape="round"
    :indeterminate="selected.length > 0 && selected.length < ids.length"
    @update:model-value="selected = $event ? [...ids] : []">全选</EliCheckbox>
  <EliCheckboxGroup v-model="selected">
    <EliCheckbox v-for="id in ids" :key="id" :name="id">选项 {{ id }}</EliCheckbox>
  </EliCheckboxGroup>
</template>
```

半选时控件显示横线，`aria-checked` 为 `mixed`。空格或点击反转当前布尔值，半选状态由页面重新计算。组内只绑定组模型，子项使用唯一非空字符串或数字，数字 `0` 有效。

组禁用时保留选中值，单项无法解除整组禁用。文字内的按钮、链接和 `data-eli-choice-ignore` 区域可独立操作。`appearance="chip"` 隐藏图标并保留键盘焦点，设置 `label-disabled` 后整个选项块都不会切换。单项可通过组件引用调用 `focus()`。

## API

### CheckboxGroup Props

| 参数         | 说明             | 类型                          | 默认值       |
| ------------ | ---------------- | ----------------------------- | ------------ |
| v-model      | 当前选中值数组   | `Array`                       | `[]`         |
| direction    | 排列方向         | `'horizontal' \| 'vertical'`  | `'vertical'` |
| disabled     | 禁用全部子项     | `boolean`                     | `false`      |
| custom-style | 自定义样式       | `string \| object`            | -            |

### CheckboxGroup Events

| 事件名            | 说明         | 回调参数             |
| ----------------- | ------------ | -------------------- |
| update:modelValue | 值变化时触发 | `value`（新数组）    |
| change            | 值变化时触发 | `value`（新数组）    |

### Checkbox Props

| 参数           | 说明                             | 类型                  | 默认值       |
| -------------- | -------------------------------- | --------------------- | ------------ |
| v-model        | 单独使用时是否选中               | `boolean`             | `false`      |
| shape | 图标形状 | `'square' \| 'round'` | `'square'` |
| indeterminate | 受控半选状态 | `boolean` | `false` |
| appearance | 图标模式或文字选项块 | `'control' \| 'chip'` | `'control'` |
| block | 整行可选 | `boolean` | `false` |
| name           | 该项的值（组模式下加入选中数组） | `string \| number`    | `''`         |
| disabled       | 禁用                             | `boolean`             | `false`      |
| label-disabled | 仅点图标切换，点文字不切换       | `boolean`             | `false`      |
| label-position | 文字位置                         | `'left' \| 'right'`   | `'right'`    |
| checked-color  | 选中颜色                         | `string`              | -            |
| icon-size      | 图标尺寸                         | `string`              | `'1.125rem'` |
| custom-style   | 自定义样式                       | `string \| object`    | -            |

### Checkbox Events

| 事件名 | 说明 | 回调参数 |
| ------ | ---- | -------- |
| update:modelValue | 单独使用时，选中状态变化时触发 | `checked`（布尔值） |
| change | 独立使用时值变化触发 | `checked` |
| click | 点击事件 | `event` |

### Checkbox Slots

| 名称    | 说明       | 作用域参数              |
| ------- | ---------- | ----------------------- |
| default | 文字标签 | `{ checked, disabled, indeterminate }` |
| icon    | 自定义图标 | `{ checked, disabled, indeterminate }` |
