# Backtop 返回顶部

用于监听页面或指定滚动容器，在滚动超过阈值后显示悬浮按钮，并快速回到顶部。

<PhonePreview
  title="Backtop 返回顶部"
  type="backtop"
  description="在手机界面中预览返回顶部按钮的显隐、位置和回滚行为，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

默认监听页面滚动，超过 `offset` 后自动显示。

```vue
<template>
  <div style="height: 87.5rem; padding: 1rem;">
    向下滚动页面后查看返回顶部按钮
  </div>

  <eli-backtop />
</template>
```

## prefix / suffix 插槽

`default` 插槽替换中间文案，可与 `prefix` 和 `suffix` 同时使用；不传默认插槽时显示“顶部”。

```vue
<template>
  <div style="height: 87.5rem; padding: 1rem;">
    向下滚动页面后查看返回顶部按钮
  </div>

  <eli-backtop>
    <template #prefix>↑</template>
    回顶部
    <template #suffix>TOP</template>
  </eli-backtop>
</template>
```

## 位置设置

通过 `right` 和 `bottom` 控制按钮在页面中的悬浮位置。

```vue
<template>
  <div style="height: 87.5rem; padding: 1rem;">
    调整按钮位置
  </div>

  <eli-backtop right="2rem" bottom="7rem" />
</template>
```

## 滚动设置

通过 `offset`、`duration`、`immediate` 调整显示阈值和回滚行为。

```vue
<template>
  <div style="height: 100rem; padding: 1rem;">
    当前示例会在滚动超过 320px 后显示，点击时 600ms 平滑回到顶部
  </div>

  <eli-backtop :offset="320" :duration="600" />
</template>
```

```vue
<template>
  <div style="height: 100rem; padding: 1rem;">
    当前示例点击后会立即回到顶部
  </div>

  <eli-backtop immediate />
</template>
```

## 监听指定滚动容器

当页面中存在独立滚动区域时，可通过 `target` 监听该容器。

```vue
<template>
  <div
    class="demo-scroll-box"
    style="
      position: relative;
      height: 20rem;
      overflow: auto;
      padding: 1rem;
      border: 1px solid #e8e8ed;
      border-radius: 0.75rem;
    "
  >
    <div style="height: 62.5rem;">
      容器内滚动内容
    </div>
  </div>

  <eli-backtop
    target=".demo-scroll-box"
    bottom="2rem"
    right="2rem"
    :offset="120"
  />
</template>
```

`target` 支持传入 CSS 选择器或真实 DOM 元素；不传时默认使用 `window`。

## 容器内悬浮

当你希望按钮固定在某个列表容器的右下角，而不是整个页面右下角时，可使用 `position-mode="container"` 并额外指定 `container`。

```vue
<template>
  <div
    class="backtop-panel"
    style="
      position: relative;
      height: 20rem;
      border: 1px solid #e8e8ed;
      border-radius: 0.75rem;
      overflow: hidden;
    "
  >
    <div
      class="backtop-panel__scroll"
      style="height: 100%; overflow: auto; padding: 1rem;"
    >
      <div style="height: 62.5rem;">容器内滚动内容</div>
    </div>

    <eli-backtop
      target=".backtop-panel__scroll"
      container=".backtop-panel"
      position-mode="container"
      bottom="1rem"
      right="1rem"
      :offset="120"
    />
  </div>
</template>
```

此模式下：
- `target` 负责监听和回滚滚动容器
- `container` 负责按钮相对哪个容器定位
- 组件会在需要时把 `container` 修正为定位上下文

注意：
- `container` 建议传外层布局容器，不要直接传正在滚动的那个元素
- 如果 `container` 与 `target` 指向同一个滚动元素，组件会自动回退为 `viewport` 模式，避免按钮跟随滚动内容一起移动

## 显隐设置

传入 `visible` 后，组件改为外部控制显隐，不再根据滚动阈值自动判断。

```vue
<template>
  <eli-button type="primary" @click="visible = !visible">
    切换显隐
  </eli-button>

  <eli-backtop :visible="visible" :offset="0" />
</template>

<script setup>
import { ref } from "vue";

const visible = ref(true);
</script>
```

## API

### Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| target | 监听和回滚的滚动容器 | `string \| HTMLElement` | `window` |
| position-mode | 按钮定位模式 | `'viewport' \| 'container'` | `'viewport'` |
| container | 容器定位模式下的定位容器 | `string \| HTMLElement` | - |
| right | 距离右侧位置 | `string \| number` | `'1rem'` |
| bottom | 距离底部位置 | `string \| number` | `'5rem'` |
| offset | 滚动超过多少距离后显示 | `number` | `200` |
| duration | 回到顶部动画时长 (ms) | `number` | `300` |
| immediate | 是否立即回到顶部 | `boolean` | `false` |
| visible | 手动控制显隐；不传时自动判断 | `boolean` | - |
| z-index | 按钮层级 | `number` | `1400` |
| teleport-to | 传送目标容器 | `string` | - |
| custom-style | 自定义样式 | `string \| object` | - |

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| click | 点击按钮时触发 | `event` |
| show | 按钮显示时触发 | - |
| hide | 按钮隐藏时触发 | - |

### Slots

| 名称 | 说明 |
| --- | --- |
| default | 自定义中间内容，默认“顶部”，可与 prefix/suffix 同时使用 |
| prefix | 前置内容 |
| suffix | 后置内容 |
