# Tag 标签

用于标记和分类。

<PhonePreview
  title="Tag 标签"
  type="tag"
  description="在手机界面中预览标签状态，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

```vue
<template>
  <div style="display: flex; gap: 0.5rem; align-items: center;">
    <eli-tag>默认</eli-tag>
    <eli-tag type="primary">主要</eli-tag>
    <eli-tag type="success">成功</eli-tag>
    <eli-tag type="warning">警告</eli-tag>
    <eli-tag type="danger">危险</eli-tag>
  </div>
</template>
```

## 朴素标签

```vue
<template>
  <div style="display: flex; gap: 0.5rem; align-items: center;">
    <eli-tag type="primary" plain>主要</eli-tag>
    <eli-tag type="success" plain>成功</eli-tag>
    <eli-tag type="danger" plain>危险</eli-tag>
  </div>
</template>
```

## 圆角标签

```vue
<template>
  <div style="display: flex; gap: 0.5rem; align-items: center;">
    <eli-tag type="primary" round>圆角</eli-tag>
    <eli-tag type="success" round>圆角</eli-tag>
  </div>
</template>
```

## 标记标签

```vue
<template>
  <div style="display: flex; gap: 0.5rem; align-items: center;">
    <eli-tag type="primary" mark>标记</eli-tag>
    <eli-tag type="success" mark>标记</eli-tag>
  </div>
</template>
```

## 标签尺寸

```vue
<template>
  <div style="display: flex; gap: 0.5rem; align-items: center;">
    <eli-tag type="primary" size="large">大标签</eli-tag>
    <eli-tag type="primary" size="medium">中标签</eli-tag>
    <eli-tag type="primary" size="small">小标签</eli-tag>
  </div>
</template>
```

## 可关闭标签

```vue
<template>
  <div style="display: flex; gap: 0.5rem; align-items: center;">
    <eli-tag v-if="show1" type="primary" closeable @close="show1 = false"
      >标签1</eli-tag
    >
    <eli-tag v-if="show2" type="success" closeable @close="show2 = false"
      >标签2</eli-tag
    >
  </div>
</template>

<script setup>
import { ref } from "vue";
const show1 = ref(true);
const show2 = ref(true);
</script>
```

## 自定义颜色

```vue
<template>
  <div style="display: flex; gap: 0.5rem; align-items: center;">
    <eli-tag color="#7c3aed" text-color="#fff">自定义</eli-tag>
    <eli-tag color="#f0abfc" text-color="#7c3aed">自定义</eli-tag>
  </div>
</template>
```

## API

### Props

| 参数       | 说明     | 类型                                                                     | 默认值      |
| ---------- | -------- | ------------------------------------------------------------------------ | ----------- |
| type       | 类型     | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'default'` |
| size       | 尺寸     | `'large' \| 'medium' \| 'small'`                                         | `'medium'`  |
| plain      | 朴素模式 | `boolean`                                                                | `false`     |
| round      | 圆角     | `boolean`                                                                | `false`     |
| mark       | 标记模式 | `boolean`                                                                | `false`     |
| closeable  | 可关闭   | `boolean`                                                                | `false`     |
| text       | 文本     | `string`                                                                 | -           |
| color      | 背景色   | `string`                                                                 | -           |
| text-color | 文字颜色 | `string`                                                                 | -           |
| custom-style | 自定义样式 | `string \| object`                                                    | -           |

### Events

| 事件名 | 说明     | 回调参数 |
| ------ | -------- | -------- |
| click  | 点击事件 | `event`  |
| close  | 关闭事件 | `event`  |

### Slots

| 名称    | 说明     |
| ------- | -------- |
| default | 标签内容 |
