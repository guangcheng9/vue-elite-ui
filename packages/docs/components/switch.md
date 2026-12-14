# Switch 开关选择器

用于在打开和关闭两个状态之间进行切换。

<PhonePreview
  title="Switch 开关选择器"
  type="switch"
  description="在手机界面中预览开关状态，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

通过 `v-model` 绑定开关的选中状态，默认为 `true` / `false`。

```vue
<template>
  <eli-switch v-model="checked" />
</template>

<script setup>
import { ref } from "vue";
const checked = ref(true);
</script>
```

## 禁用

设置 `disabled` 禁用开关切换。

```vue
<template>
  <eli-switch v-model="checked" disabled />
</template>

<script setup>
import { ref } from "vue";
const checked = ref(true);
</script>
```

## 加载中

设置 `loading` 后开关会阻止切换并显示加载图标，常用于异步操作场景。
也可以通过 `createEliteUI({ switch: { loading: true } })` 为全部开关设置此默认值；单个组件显式传入 `:loading="false"` 可以覆盖全局默认。

```vue
<template>
  <eli-switch v-model="checked" loading />
</template>

<script setup>
import { ref } from "vue";
const checked = ref(true);
</script>
```

## 尺寸

通过 `size` 切换 `small`、`medium`、`large` 三种尺寸。

```vue
<template>
  <div style="display: flex; align-items: center; gap: 1rem;">
    <eli-switch v-model="checked" size="small" />
    <eli-switch v-model="checked" size="medium" />
    <eli-switch v-model="checked" size="large" />
  </div>
</template>

<script setup>
import { ref } from "vue";
const checked = ref(true);
</script>
```

## 自定义颜色

通过 `active-color` 与 `inactive-color` 自定义打开、关闭时的轨道颜色。

```vue
<template>
  <div style="display: flex; align-items: center; gap: 1rem;">
    <eli-switch v-model="checked" active-color="#2ec4b6" inactive-color="#e63946" />
  </div>
</template>

<script setup>
import { ref } from "vue";
const checked = ref(true);
</script>
```

## 自定义值

通过 `active-value` 与 `inactive-value` 自定义打开、关闭对应的值，可以是任意类型。

```vue
<template>
  <div style="display: flex; flex-direction: column; gap: 0.625rem;">
    <eli-switch v-model="value" active-value="on" inactive-value="off" />
    <p>当前值：{{ value }}</p>
  </div>
</template>

<script setup>
import { ref } from "vue";
const value = ref("on");
</script>
```

## 自定义节点

通过 `node` 作用域插槽自定义开关圆点内容，插槽参数为 `{ checked }`。

```vue
<template>
  <eli-switch v-model="checked">
    <template #node="{ checked }">
      <span style="font-size: 0.625rem; color: #4361ee;">
        {{ checked ? "开" : "关" }}
      </span>
    </template>
  </eli-switch>
</template>

<script setup>
import { ref } from "vue";
const checked = ref(true);
</script>
```

## API

### Switch Props

| 参数            | 说明                 | 类型                                 | 默认值    |
| --------------- | -------------------- | ------------------------------------ | --------- |
| v-model         | 开关绑定值           | `any`                                | `false`   |
| disabled        | 是否禁用             | `boolean`                            | `false`   |
| loading         | 加载中状态           | `boolean`                            | `false`   |
| size            | 尺寸                 | `'small' \| 'medium' \| 'large'`     | `'medium'` |
| active-color    | 打开时轨道颜色       | `string`                             | -         |
| inactive-color  | 关闭时轨道颜色       | `string`                             | -         |
| active-value    | 打开时对应的值       | `any`                                | `true`    |
| inactive-value  | 关闭时对应的值       | `any`                                | `false`   |
| custom-style    | 自定义样式           | `string \| object`                   | -         |

### Switch Events

| 事件名             | 说明         | 回调参数  |
| ------------------ | ------------ | --------- |
| update:modelValue  | 值变化时触发 | `value`   |
| change             | 值变化时触发 | `value`   |
| click              | 点击事件     | `event`   |

### Switch Slots

| 名称 | 说明                   | 作用域参数   |
| ---- | ---------------------- | ------------ |
| node | 自定义开关圆点内容     | `{ checked }` |
