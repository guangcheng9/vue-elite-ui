# Tag 标签

用于展示分类、属性和状态。点击与关闭各自发出事件，显示内容和移除行为由父组件控制。荣煤宝业务外观可直接使用 [荣煤宝 Tag](./rongmeibao-tag.md)。

<PhonePreview
  title="Tag 标签"
  type="tag"
  description="预览基础标签的类型、尺寸、朴素和关闭状态。"
/>

## 类型、尺寸与形状

```vue
<script setup>
import { EliTag } from "vue-elite-ui";
</script>

<template>
  <div class="tags">
    <EliTag>默认</EliTag>
    <EliTag type="primary">主要</EliTag>
    <EliTag type="success" plain>成功</EliTag>
    <EliTag type="warning" size="small">警告</EliTag>
    <EliTag type="danger" size="large" round>危险</EliTag>
    <EliTag type="info" mark>标记</EliTag>
  </div>
</template>

<style scoped>
.tags { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
</style>
```

## 可点、关闭与省略

设置 `clickable=true` 后，正文成为原生按钮，可通过 Enter、Space 激活。关闭按钮与正文按钮同级；关闭只发出 `close`，不会同时触发 `click`。组件自身不移除标签。

```vue
<script setup>
import { ref } from "vue";
import { EliTag } from "vue-elite-ui";

const visible = ref(true);
const selected = ref("");
const goodsName = "示例洗选优质低硫动力块煤名称";
</script>

<template>
  <EliTag
    v-if="visible"
    type="primary"
    plain
    clickable
    closeable
    ellipsis
    max-width="12rem"
    :title="goodsName"
    @click="selected = goodsName"
    @close="visible = false"
  >{{ goodsName }}</EliTag>
  <button type="button" @click="visible = true">恢复标签</button>
  <p aria-live="polite">当前选择：{{ selected || '尚未选择' }}</p>
</template>
```

`ellipsis` 只省略正文；关闭按钮不会收缩。`maxWidth` 默认限制在容器以内，通常配合明确的 `rem` 上限使用。默认插槽优先于 `text`；可点击标签的正文插槽应只包含文本和非交互内容。

`clickable` 为兼容参数：未传且全局配置未设置时，保留旧版主体指针点击事件，不增加按钮语义；显式 `false` 关闭主体事件；显式 `true` 开启原生按钮与键盘交互。新使用场景应明确设置该值。关闭操作不受主体 `clickable` 限制。

## 颜色与样式覆盖

`color` 同时覆盖背景与边框，`textColor` 覆盖文字，朴素模式也遵守这些显式颜色。`customStyle` 和根节点 `style` 可覆盖局部 CSS 变量。

```vue
<script setup>
import { EliTag } from "vue-elite-ui";
</script>

<template>
  <EliTag color="#ede9fe" text-color="#5b21b6">自定义颜色</EliTag>
  <EliTag
    plain
    :custom-style="{
      '--eli-tag-plain-bg': '#ecfdf5',
      '--eli-tag-plain-color': '#166534',
      '--eli-tag-plain-border': '#86efac',
    }"
  >自定义朴素外观</EliTag>
</template>
```

根外壳承接 `class/style/id/title/data-*`。`clickable=true` 时，传入的 `aria-*` 和 `tabindex` 落在正文按钮；其他模式落在根外壳。关闭按钮自带“移除标签”名称。

## API

### Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| type | 基础颜色类型 | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'default'` |
| size | 尺寸 | `'small' \| 'medium' \| 'large'` | `'medium'` |
| plain | 使用朴素外观 | `boolean` | `false` |
| round | 胶囊圆角 | `boolean` | `false` |
| mark | 左侧直角的标记外观 | `boolean` | `false` |
| closeable | 显示独立关闭按钮 | `boolean` | `false` |
| clickable | 主体激活模式；未传保留旧行为 | `boolean` | `undefined` |
| ellipsis | 正文单行省略 | `boolean` | `false` |
| max-width | 最大宽度；字符串保留单位，数字按库的像素输入规则转为 rem | `string \| number` | 容器宽度 |
| text | 无默认插槽时显示的正文 | `string` | `''` |
| color | 背景与边框颜色 | `string` | `''` |
| text-color | 文字颜色 | `string` | `''` |
| custom-style | 根节点样式覆盖 | `string \| object` | `''` |

`type/size/plain/round/closeable/clickable/ellipsis/maxWidth` 可通过 `tag` 全局配置设置；显式 props 优先，显式 `false` 和 `maxWidth=0` 有效。

### Events

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| click | 主体按当前 clickable 契约激活 | `MouseEvent` |
| close | 关闭按钮激活；不自动移除标签 | `MouseEvent` |

### Slots

| 名称 | 说明 |
| --- | --- |
| default | 正文，优先于 text |

### CSS 变量

| 变量 | 用途 |
| --- | --- |
| `--eli-tag-bg/color/border` | 常规背景、文字、边框 |
| `--eli-tag-plain-bg/plain-color/plain-border` | 朴素背景、文字、边框 |
| `--eli-tag-height/font-size/padding-x/radius/line-height` | 最小高度、文字、内边距与形状 |
| `--eli-tag-max-width` | 未设置 maxWidth 时的最大宽度 |
| `--eli-tag-close-size/focus-color` | 关闭区大小与焦点颜色 |
