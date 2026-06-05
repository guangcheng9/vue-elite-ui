# Loading 加载

用于展示加载状态。

<PhonePreview
  title="Loading 加载"
  type="loading"
  description="在手机界面中预览加载状态，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

```vue
<template>
  <eli-loading />
</template>
```

## 加载类型

```vue
<template>
  <div style="display: flex; gap: 1.5rem; align-items: center;">
    <eli-loading type="circular" />
    <eli-loading type="spinner" />
  </div>
</template>
```

## 自定义颜色

```vue
<template>
  <div style="display: flex; gap: 1.5rem; align-items: center;">
    <eli-loading color="#4361ee" />
    <eli-loading color="#2ec4b6" />
    <eli-loading color="#e63946" />
  </div>
</template>
```

## 自定义大小

```vue
<template>
  <div style="display: flex; gap: 1.5rem; align-items: center;">
    <eli-loading size="20" />
    <eli-loading size="30" />
    <eli-loading size="40" />
  </div>
</template>
```

## 带文字

```vue
<template>
  <eli-loading text="加载中..." />
</template>
```

## 自定义文字样式

```vue
<template>
  <eli-loading
    text="加载中..."
    text-size="24"
    text-color="#4361ee"
  />
</template>
```

## 垂直排列

```vue
<template>
  <eli-loading text="加载中..." vertical />
</template>
```

## API

### Props

| 参数       | 说明     | 类型                      | 默认值       |
| ---------- | -------- | ------------------------- | ------------ |
| type       | 类型     | `'circular' \| 'spinner'` | `'circular'` |
| size       | 图标大小 | `number \| string`        | `30`         |
| color      | 颜色     | `string`                  | -            |
| text       | 文字     | `string`                  | -            |
| text-size  | 文字大小 | `number \| string`        | -            |
| text-color | 文字颜色 | `string`                  | -            |
| vertical   | 垂直排列 | `boolean`                 | `false`      |
| custom-style | 自定义样式 | `string \| object`     | -            |

### Slots

| 名称    | 说明       |
| ------- | ---------- |
| default | 自定义内容 |
