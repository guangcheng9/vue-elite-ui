# 荣煤宝 Backtop 返回顶部

用于承载荣煤宝业务稿中的返回顶部图片样式。组件内部基于通用 `EliBacktop` 封装，默认提供两种内置图片，并支持自定义图片或完整插槽内容。

<PhonePreview
  title="荣煤宝 Backtop 返回顶部"
  type="rongmeibao-backtop"
  description="预览荣煤宝返回顶部组件在整页滚动、局部容器滚动下的两种内置样式，以及自定义图片的用法。"
/>

## 基础用法

默认使用带“顶部”文案的图片，尺寸为 `80rpx × 80rpx` 的设计换算值，也就是组件里的 `2.5rem × 2.5rem`。

```vue
<template>
  <div style="height: 87.5rem; padding: 1rem;">
    向下滚动页面后查看荣煤宝返回顶部按钮
  </div>

  <eli-rmb-backtop />
</template>
```

## 两种内置样式

通过 `variant` 切换两种内置图片。

```vue
<template>
  <div style="height: 87.5rem; padding: 1rem;">
    向下滚动页面后查看不同的返回顶部样式
  </div>

  <eli-rmb-backtop variant="icon" />
  <eli-rmb-backtop variant="label" right="4.75rem" />
</template>
```

## 自定义图片

通过 `image` 传入自定义图片地址，组件仍然复用底层 `EliBacktop` 的滚动监听和回顶能力。

```vue
<template>
  <div style="height: 87.5rem; padding: 1rem;">
    自定义返回顶部图片
  </div>

  <eli-rmb-backtop
    image="https://example.com/backtop.png"
    image-alt="自定义返回顶部"
  />
</template>
```

## 自定义完整内容

如果你不只是替换图片，而是想完全接管内容结构，可以直接使用默认插槽。

```vue
<template>
  <div style="height: 87.5rem; padding: 1rem;">
    插槽自定义内容
  </div>

  <eli-rmb-backtop>
    <div
      style="
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 999px;
        background: #f4f4f4;
        color: #666;
        display: grid;
        place-items: center;
        font-size: 0.75rem;
      "
    >
      TOP
    </div>
  </eli-rmb-backtop>
</template>
```

## 位置与基础行为覆盖

荣煤宝组件默认位置为距离右侧 `20px`、距离底部 `103px`，也就是 `1.25rem` 和 `6.4375rem`。你仍然可以继续覆盖底层 `EliBacktop` 的位置和行为参数。

```vue
<template>
  <div style="height: 100rem; padding: 1rem;">
    当前示例会在滚动超过 320px 后显示，并在容器右下角悬浮
  </div>

  <eli-rmb-backtop
    variant="icon"
    right="1rem"
    bottom="5rem"
    :offset="320"
    :duration="600"
  />
</template>
```

## 预览说明

当前文档页里的手机预览遵循下面这套约定：

- `文案款`、`箭头款`、`自定义图` 默认展示整页滚动效果，不应做成局部卡片容器滚动的视觉
- `容器滚动` 单独展示局部滚动容器右下角悬浮的场景
- 预览 mock 内容需要足够长，并保留明显卡片间距，确保能稳定滚动到触发返回顶部按钮
- `查看源码` 中生成的示例需要与当前预览场景保持一致，不能出现“预览是整页滚动，源码却像容器滚动”的漂移

## 组件使用代码

```vue
<template>
  <div style="height: 87.5rem; padding: 1rem;">
    向下滚动页面后查看荣煤宝返回顶部按钮
  </div>

  <eli-rmb-backtop variant="label" />
  <eli-rmb-backtop variant="icon" right="4.75rem" />
</template>
```

## 组件实现源码

当前源码路径：

- `packages/vue-elite-ui/components/rongmeibao/eli-rmb-backtop/eli-rmb-backtop.vue`

```vue
<template>
  <EliBacktop
    v-bind="passThroughBindings"
    :target="mergedBacktopProps.target"
    :position-mode="mergedBacktopProps.positionMode"
    :container="mergedBacktopProps.container"
    :right="mergedBacktopProps.right"
    :bottom="mergedBacktopProps.bottom"
    :offset="mergedBacktopProps.offset"
    :duration="mergedBacktopProps.duration"
    :immediate="mergedBacktopProps.immediate"
    :visible="mergedBacktopProps.visible"
    :z-index="mergedBacktopProps.zIndex"
    :teleport-to="mergedBacktopProps.teleportTo"
    :custom-style="mergedStyle"
  >
    <slot>
      <img
        v-if="mergedImage"
        :src="mergedImage"
        :alt="mergedImageAlt"
        class="eli-rmb-backtop__image"
        :style="mergedImageStyle"
      />
    </slot>
  </EliBacktop>
</template>

<script>
import { computed } from "vue";
import EliBacktop from "../../eli-backtop/eli-backtop.vue";
import { useConfig } from "../../../composables/useConfig.js";
import { RMB_BACKTOP_PRESETS } from "./rmb-backtop-presets.js";

export default {
  name: "EliRmbBacktop",
  components: { EliBacktop },
  props: {
    variant: String,
    image: String,
    imageAlt: String,
    imageStyle: [String, Object],
    target: [String, Object],
    positionMode: String,
    container: [String, Object],
    right: [String, Number],
    bottom: [String, Number],
    offset: Number,
    duration: Number,
    immediate: Boolean,
    visible: Boolean,
    zIndex: Number,
    teleportTo: String,
    backtopProps: Object,
    customStyle: [String, Object],
  },
  setup(props, { attrs }) {
    const { componentConfig } = useConfig("rmbBacktop");

    const mergedVariant = computed(
      () => props.variant || componentConfig.value.variant || "label",
    );
    const preset = computed(() => RMB_BACKTOP_PRESETS[mergedVariant.value]);

    const mergedImage = computed(() => props.image || preset.value.image);
    const mergedImageAlt = computed(
      () => props.imageAlt || preset.value.imageAlt || "返回顶部",
    );

    return {
      passThroughBindings: attrs,
      mergedImage,
      mergedImageAlt,
    };
  },
};
</script>
```

## API

### Props

| 参数 | 说明 | 类型 | 默认值 |
| ---- | ---- | ---- | ------ |
| variant | 荣煤宝返回顶部预设 | `'icon' \| 'label'` | `'label'` |
| image | 自定义图片地址；传入后优先级高于内置预设 | `string` | `''` |
| image-alt | 图片 alt 文本 | `string` | `'返回顶部'` |
| image-style | 图片样式覆盖 | `string \| object` | - |
| target | 监听和回滚的滚动容器 | `string \| HTMLElement` | `window` |
| position-mode | 按钮定位模式 | `'viewport' \| 'container'` | `'viewport'` |
| container | 容器定位模式下的定位容器 | `string \| HTMLElement` | - |
| right | 距离右侧位置 | `string \| number` | `'1.25rem'` |
| bottom | 距离底部位置 | `string \| number` | `'6.4375rem'` |
| offset | 滚动超过多少距离后显示 | `number` | `200` |
| duration | 回到顶部动画时长 (ms) | `number` | `300` |
| immediate | 是否立即回到顶部 | `boolean` | `false` |
| visible | 手动控制显隐 | `boolean` | - |
| z-index | 按钮层级 | `number` | `1400` |
| teleport-to | 传送目标容器 | `string` | `''` |
| backtop-props | 批量传入底层 `EliBacktop` 已支持的参数，如 `offset`、`duration`、`visible`、`customStyle` 等；不建议依赖未声明字段透传 | `object` | `{}` |
| custom-style | 按钮根节点样式覆盖 | `string \| object` | - |

### Slots

| 名称 | 说明 |
| ---- | ---- |
| default | 自定义完整返回顶部内容 |

### Events

| 事件名 | 说明 | 回调参数 |
| ------ | ---- | -------- |
| click | 点击事件 | `event` |
| show | 显示时触发 | - |
| hide | 隐藏时触发 | - |
