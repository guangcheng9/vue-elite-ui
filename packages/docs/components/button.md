# Button 按钮

用于触发操作。

<PhonePreview
  title="Button 按钮"
  type="button"
  description="在手机界面中预览按钮状态，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

通过 `type` 属性设置按钮类型。

```vue
<template>
  <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
    <eli-button>默认按钮</eli-button>
    <eli-button type="primary">主要按钮</eli-button>
    <eli-button type="success">成功按钮</eli-button>
    <eli-button type="warning">警告按钮</eli-button>
    <eli-button type="danger">危险按钮</eli-button>
  </div>
</template>
```

## 朴素按钮

通过 `plain` 属性设置朴素按钮。

```vue
<template>
  <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
    <eli-button type="primary" plain>朴素按钮</eli-button>
    <eli-button type="success" plain>朴素按钮</eli-button>
    <eli-button type="danger" plain>朴素按钮</eli-button>
  </div>
</template>
```

## 按钮尺寸

通过 `size` 属性设置按钮尺寸。

```vue
<template>
  <div style="display: flex; align-items: center; gap: 0.5rem;">
    <eli-button type="primary" size="large">大按钮</eli-button>
    <eli-button type="primary" size="medium">中按钮</eli-button>
    <eli-button type="primary" size="small">小按钮</eli-button>
    <eli-button type="primary" size="mini">迷你</eli-button>
  </div>
</template>
```

## 圆角按钮

```vue
<template>
  <div style="display: flex; gap: 0.5rem;">
    <eli-button type="primary" round>圆角按钮</eli-button>
    <eli-button type="success" round>圆角按钮</eli-button>
  </div>
</template>
```

## 块级按钮

```vue
<template>
  <eli-button type="primary" block>块级按钮</eli-button>
</template>
```

## 加载状态

```vue
<template>
  <eli-button type="primary" loading>加载中</eli-button>
</template>
```

## 禁用状态

也可以通过 `createEliteUI({ button: { disabled: true } })` 设置全局默认禁用状态；单个按钮显式传入 `:disabled="false"` 可以覆盖全局默认。

```vue
<template>
  <div style="display: flex; gap: 0.5rem;">
    <eli-button disabled>禁用按钮</eli-button>
    <eli-button type="primary" disabled>禁用按钮</eli-button>
  </div>
</template>
```

## 自定义颜色

```vue
<template>
  <div style="display: flex; gap: 0.5rem;">
    <eli-button color="#7c3aed">紫色按钮</eli-button>
    <eli-button color="#f43f5e" plain>粉色朴素</eli-button>
  </div>
</template>
```

## API

### Props

| 参数         | 说明         | 类型                                                                     | 默认值      |
| ------------ | ------------ | ------------------------------------------------------------------------ | ----------- |
| nativeType   | 原生类型，表单提交请显式指定 `submit` | `'button' \| 'submit' \| 'reset'` | `'button'` |
| type         | 按钮类型     | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'default'` |
| size         | 尺寸         | `'large' \| 'medium' \| 'small' \| 'mini'`                               | `'medium'`  |
| plain        | 朴素按钮     | `boolean`                                                                | `false`     |
| round        | 圆角按钮     | `boolean`                                                                | `false`     |
| square       | 方形按钮     | `boolean`                                                                | `false`     |
| disabled     | 禁用         | `boolean`                                                                | `false`     |
| loading      | 加载状态     | `boolean`                                                                | `false`     |
| block        | 块级元素     | `boolean`                                                                | `false`     |
| color        | 自定义颜色   | `string`                                                                 | -           |
| custom-style | 自定义样式   | `string \| object`                                                       | -           |

### Events

| 事件名 | 说明     | 回调参数 |
| ------ | -------- | -------- |
| click  | 点击事件 | `event`  |

### Slots

| 名称    | 说明     |
| ------- | -------- |
| default | 按钮内容 |
