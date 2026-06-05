# 荣煤宝 Button 按钮

用于承载荣煤宝业务设计稿中的按钮样式，组件内部基于通用 `EliButton` 二次整合，使用时直接引入 `EliRmbButton` 即可。

<RmbButtonPreview />

## 基础用法

```vue
<template>
  <div style="display: grid; gap: 0.75rem; max-width: 20rem;">
    <eli-rmb-button variant="primary">强按钮</eli-rmb-button>
    <eli-rmb-button variant="primary-solid">强按钮</eli-rmb-button>
    <eli-rmb-button variant="secondary">次按钮</eli-rmb-button>
    <eli-rmb-button variant="text">文字按钮</eli-rmb-button>
  </div>
</template>
```

## 组合按钮

```vue
<template>
  <div style="display: flex; align-items: center;">
    <eli-rmb-button variant="group-left">次按钮</eli-rmb-button>
    <eli-rmb-button variant="group-right">主按钮</eli-rmb-button>
  </div>
</template>
```

## 吸底按钮

```vue
<template>
  <div
    style="
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      height: 6.5rem;
      background: #ffffff;
      box-shadow: 0 0 0.375rem 0.0625rem #00000017;
      padding: 0.75rem 1rem 0.5rem;
      box-sizing: border-box;
    "
  >
    <eli-rmb-button variant="footer">吸底按钮</eli-rmb-button>
  </div>
</template>
```

## 样式覆盖

直接使用荣煤宝组件时，依然可以覆盖参数、样式和视觉变量。

```vue
<template>
  <eli-rmb-button
    variant="primary"
    :button-props="{ round: false }"
    :custom-style="{
      '--eli-rmb-button-radius': '0.75rem',
      '--eli-rmb-button-bg': 'linear-gradient(90deg, #f97316 0%, #ef4444 100%)',
      '--eli-rmb-button-shadow': '0 8px 20px rgba(216, 31, 6, 0.2)',
    }"
  >
    覆盖预设样式
  </eli-rmb-button>
</template>
```

## 组件使用代码

```vue
<template>
  <div class="demo-stack">
    <eli-rmb-button variant="primary">强按钮</eli-rmb-button>
    <eli-rmb-button variant="primary-solid">强按钮</eli-rmb-button>
    <eli-rmb-button variant="secondary">次按钮</eli-rmb-button>
    <eli-rmb-button variant="text">文字按钮</eli-rmb-button>
    <div class="demo-group">
      <eli-rmb-button variant="group-left">次按钮</eli-rmb-button>
      <eli-rmb-button variant="group-right">主按钮</eli-rmb-button>
    </div>
  </div>
</template>

<style scoped>
.demo-stack {
  display: grid;
  gap: 0.75rem;
  max-width: 20rem;
}

.demo-group {
  display: flex;
  align-items: center;
}
</style>
```

## 组件实现源码

当前源码路径：

- `packages/vue-elite-ui/components/rongmeibao/eli-rmb-button/eli-rmb-button.vue`

```vue
<template>
  <EliButton
    v-bind="passThroughAttrs"
    v-bind="buttonProps"
    :type="mergedButtonProps.type"
    :size="mergedButtonProps.size"
    :plain="mergedButtonProps.plain"
    :round="mergedButtonProps.round"
    :block="mergedButtonProps.block"
    :disabled="disabled"
    :loading="loading"
    :custom-style="mergedStyle"
    :class="mergedClass"
    @click="handleClick"
  >
    <slot />
  </EliButton>
</template>

<script>
import { computed, toRefs } from "vue";
import EliButton from "../../eli-button/eli-button.vue";
import { useConfig } from "../../../composables/useConfig.js";
import { RMB_BUTTON_PRESETS } from "./rmb-button-presets.js";

export default {
  name: "EliRmbButton",
  components: { EliButton },
  props: {
    variant: String,
    size: String,
    plain: Boolean,
    round: Boolean,
    block: Boolean,
    disabled: Boolean,
    loading: Boolean,
    buttonProps: Object,
    customStyle: [String, Object],
  },
  emits: ["click"],
  setup(props, { attrs, emit }) {
    const { componentConfig } = useConfig("rmbButton");
    const { buttonProps, disabled, loading } = toRefs(props);

    const mergedVariant = computed(
      () => props.variant || componentConfig.value.variant || "secondary",
    );
    const preset = computed(() => RMB_BUTTON_PRESETS[mergedVariant.value]);

    const mergedButtonProps = computed(() => ({
      type: props.type || buttonProps.value?.type || preset.value.type || "default",
      size: props.size || buttonProps.value?.size || preset.value.size || "medium",
      plain: props.plain ?? buttonProps.value?.plain ?? preset.value.plain ?? false,
      round: props.round ?? buttonProps.value?.round ?? preset.value.round ?? false,
      block: props.block ?? buttonProps.value?.block ?? preset.value.block ?? false,
    }));

    const mergedClass = computed(() => [
      "eli-rmb-button",
      `eli-rmb-button--${mergedVariant.value}`,
    ]);

    const mergedStyle = computed(() => ({
      ...(preset.value.cssVars || {}),
      ...(props.customStyle || {}),
    }));

    function handleClick(event) {
      emit("click", event);
    }

    return {
      buttonProps,
      disabled,
      loading,
      mergedButtonProps,
      mergedClass,
      mergedStyle,
      passThroughAttrs: attrs,
      handleClick,
    };
  },
};
</script>
```

## API

### Props

| 参数 | 说明 | 类型 | 默认值 |
| ---- | ---- | ---- | ------ |
| variant | 荣煤宝按钮预设 | `'primary' \| 'primary-solid' \| 'secondary' \| 'text' \| 'group-left' \| 'group-right' \| 'footer'` | `'secondary'` |
| type | 底层按钮类型覆盖 | `string` | `''` |
| size | 尺寸 | `'large' \| 'medium' \| 'small' \| 'mini'` | `''` |
| plain | 是否使用朴素模式 | `boolean` | `undefined` |
| round | 是否圆角 | `boolean` | `undefined` |
| block | 是否块级按钮 | `boolean` | `undefined` |
| text | 兼容旧用法，等价于 `variant="text"` | `boolean` | `undefined` |
| disabled | 禁用 | `boolean` | `false` |
| loading | 加载态 | `boolean` | `false` |
| button-props | 透传给底层 `EliButton` 的补充参数 | `object` | `{}` |
| custom-style | 最终样式覆盖，支持覆盖荣煤宝 CSS 变量 | `string \| object` | - |

### CSS Variables

| 变量名 | 说明 |
| ---- | ---- |
| `--eli-rmb-button-height` | 按钮高度 |
| `--eli-rmb-button-padding-x` | 水平内边距 |
| `--eli-rmb-button-radius` | 圆角 |
| `--eli-rmb-button-bg` | 背景 |
| `--eli-rmb-button-border` | 边框颜色 |
| `--eli-rmb-button-color` | 文字颜色 |
| `--eli-rmb-button-font-size` | 字号 |
| `--eli-rmb-button-font-weight` | 字重 |
| `--eli-rmb-button-shadow` | 阴影 |

### Events

| 事件名 | 说明 | 回调参数 |
| ------ | ---- | -------- |
| click | 点击事件 | `event` |
