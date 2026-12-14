# Popup 弹出层

弹出层容器，用于展示弹窗、信息提示等内容。

<PhonePreview
  title="Popup 弹出层"
  type="popup"
  description="在手机界面中预览弹出层状态，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

```vue
<template>
  <eli-button @click="show = true">打开弹出层</eli-button>
  <eli-popup v-model:show="show">
    <div style="padding: 1.875rem; text-align: center;"> 弹出层内容 </div>
  </eli-popup>
</template>

<script setup>
import { ref } from "vue";
const show = ref(false);
</script>
```

## 弹出位置

```vue
<template>
  <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
    <eli-button
      @click="
        pos = 'top';
        show = true;
      "
      >顶部弹出</eli-button
    >
    <eli-button
      @click="
        pos = 'bottom';
        show = true;
      "
      >底部弹出</eli-button
    >
    <eli-button
      @click="
        pos = 'left';
        show = true;
      "
      >左侧弹出</eli-button
    >
    <eli-button
      @click="
        pos = 'right';
        show = true;
      "
      >右侧弹出</eli-button
    >
    <eli-button
      @click="
        pos = 'center';
        show = true;
      "
      >居中弹出</eli-button
    >
  </div>
  <eli-popup v-model:show="show" :position="pos">
    <div style="padding: 1.875rem; min-height: 6.25rem; text-align: center;">
      {{ pos }} 弹出
    </div>
  </eli-popup>
</template>

<script setup>
import { ref } from "vue";
const show = ref(false);
const pos = ref("bottom");
</script>
```

## 圆角弹出层

```vue
<template>
  <eli-button @click="show = true">圆角弹出</eli-button>
  <eli-popup v-model:show="show" position="bottom" round>
    <div style="padding: 1.875rem; text-align: center;"> 圆角内容 </div>
  </eli-popup>
</template>

<script setup>
import { ref } from "vue";
const show = ref(false);
</script>
```

## 关闭按钮

```vue
<template>
  <eli-button @click="show = true">带关闭按钮</eli-button>
  <eli-popup v-model:show="show" position="bottom" round closeable>
    <div style="padding: 2.5rem 1.875rem; text-align: center;">
      可关闭弹出层
    </div>
  </eli-popup>
</template>

<script setup>
import { ref } from "vue";
const show = ref(false);
</script>
```

## 自定义尺寸

```vue
<template>
  <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
    <eli-button
      @click="
        pos = 'bottom';
        show = true;
      "
    >
      底部自定义高度
    </eli-button>
    <eli-button
      @click="
        pos = 'left';
        show = true;
      "
    >
      左侧自定义宽度
    </eli-button>
  </div>

  <eli-popup
    v-model:show="show"
    :position="pos"
    :height="pos === 'bottom' ? '16rem' : undefined"
    :width="pos === 'left' ? '18rem' : undefined"
    round
  >
    <div style="padding: 1.5rem;">
      {{ pos === 'bottom' ? '高度已固定为 16rem' : '宽度已固定为 18rem' }}
    </div>
  </eli-popup>
</template>

<script setup>
import { ref } from "vue";

const show = ref(false);
const pos = ref("bottom");
</script>
```

`height` 仅在 `top` / `bottom` 方向生效，`width` 仅在 `left` / `right` 方向生效；不传时默认由内容撑开。

## API

通过 `v-model:show` 控制显示状态。点击遮罩或关闭按钮会请求将 `show` 更新为 `false`；实际从显示变为隐藏时触发一次 `close`，外部代码设置 `show = false` 也会触发。

`duration` 控制打开动画的时长；关闭时内容会立即移除。

### Props

| 参数                   | 说明                            | 类型                                                 | 默认值     |
| ---------------------- | ------------------------------- | ---------------------------------------------------- | ---------- |
| show                   | 是否显示                        | `boolean`                                            | `false`    |
| position               | 弹出位置                        | `'top' \| 'bottom' \| 'left' \| 'right' \| 'center'` | `'bottom'` |
| round                  | 圆角                            | `boolean`                                            | `false`    |
| closeable              | 关闭按钮                        | `boolean`                                            | `false`    |
| close-on-click-overlay | 遮罩关闭                        | `boolean`                                            | `true`     |
| duration               | 打开动画时长 (ms)               | `number`                                             | `300`      |
| height                 | 弹层高度，仅 `top/bottom` 生效  | `string \| number`                                   | -          |
| width                  | 弹层宽度，仅 `left/right` 生效  | `string \| number`                                   | -          |
| z-index                | 层级                            | `number`                                             | `1000`     |
| safe-area-inset-bottom | 底部安全区                      | `boolean`                                            | `true`     |
| overlay-style          | 遮罩样式                        | `string \| object`                                   | -          |
| custom-style           | 自定义样式                      | `string \| object`                                   | -          |

### Events

| 事件名        | 说明       |
| ------------- | ---------- |
| update:show   | show 更新  |
| open          | 打开时触发 |
| close         | show 从 true 变为 false 时触发一次 |
| click-overlay | 点击遮罩   |

### Slots

| 名称    | 说明       |
| ------- | ---------- |
| default | 弹出层内容 |
