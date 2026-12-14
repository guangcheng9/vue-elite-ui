# Toast 轻提示

用于弹出简短的提示信息。

<PhonePreview
  title="Toast 轻提示"
  type="toast"
  description="在手机界面中预览轻提示状态，并可随当前配置查看完整 SFC 示例源码。"
/>

## 基础用法

```vue
<template>
  <eli-button @click="showToast = true">文字提示</eli-button>
  <eli-toast v-model:show="showToast" message="这是一条提示" />
</template>

<script setup>
import { ref } from "vue";
const showToast = ref(false);
</script>
```

## 提示类型

`loading` 类型不会自动关闭，需要由调用方把 `show` 设为 `false`。

```vue
<template>
  <div style="display: flex; gap: 0.5rem;">
    <eli-button
      @click="
        type = 'success';
        show = true;
      "
      >成功</eli-button
    >
    <eli-button
      @click="
        type = 'fail';
        show = true;
      "
      >失败</eli-button
    >
    <eli-button
      @click="
        type = 'loading';
        show = true;
      "
      >加载</eli-button
    >
  </div>
  <eli-button v-if="show && type === 'loading'" @click="show = false">
    结束加载
  </eli-button>
  <eli-toast v-model:show="show" :message="type" :type="type" />
</template>

<script setup>
import { ref } from "vue";
const show = ref(false);
const type = ref("text");
</script>
```

## 自定义位置

```vue
<template>
  <div style="display: flex; gap: 0.5rem;">
    <eli-button
      @click="
        pos = 'top';
        show = true;
      "
      >顶部</eli-button
    >
    <eli-button
      @click="
        pos = 'center';
        show = true;
      "
      >居中</eli-button
    >
    <eli-button
      @click="
        pos = 'bottom';
        show = true;
      "
      >底部</eli-button
    >
  </div>
  <eli-toast v-model:show="show" message="提示" :position="pos" />
</template>

<script setup>
import { ref } from "vue";
const show = ref(false);
const pos = ref("center");
</script>
```

## 禁止点击穿透

`overlay` 会在页面上添加透明遮罩，阻止背景点击和触摸滚动；提示关闭后移除。Toast 通过 Teleport 渲染到 `body`，避免被父容器裁剪。

初始 `show` 为 `true` 时也会自动计时。默认 2000ms 后关闭；`duration=0` 和 `loading` 类型持续显示，需手动关闭。展示期间修改 `duration` 或 `type` 会重新计时。

```vue
<template>
  <eli-toast
    v-model:show="show"
    message="处理中..."
    overlay
  />
</template>

<script setup>
import { ref } from "vue";
const show = ref(true);
</script>
```

## API

### Props

| 参数     | 说明                    | 类型                                         | 默认值     |
| -------- | ----------------------- | -------------------------------------------- | ---------- |
| show     | 是否显示                | `boolean`                                    | `false`    |
| message  | 提示内容                | `string`                                     | -          |
| type     | 类型                    | `'text' \| 'success' \| 'fail' \| 'loading'` | `'text'`   |
| position | 位置                    | `'top' \| 'center' \| 'bottom'`              | `'center'` |
| duration | 时长 (ms)，0 或 loading 类型不自动关闭 | `number`                                     | `2000`     |
| overlay  | 是否用透明遮罩阻止背景点击与触摸滚动 | `boolean`                                    | `false`    |
| custom-style | 自定义样式          | `string \| object`                           | -          |

### Events

| 事件名      | 说明       |
| ----------- | ---------- |
| update:show | show 更新  |
| close       | 自动关闭或外部 show 从 true 变为 false 时触发一次 |
