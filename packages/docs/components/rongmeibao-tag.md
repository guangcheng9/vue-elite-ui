# 荣煤宝 Tag 标签

`EliRmbTag` 在 `EliTag` 上提供身份、属性、状态和常用货名的八种外观。预设只决定视觉；业务字段判断、文案和列表维护由使用页面处理。需要选择模型的煤种与偏好项使用荣煤宝 Radio / Checkbox 的 `chip` 预设。

<PhonePreview
  title="荣煤宝 Tag 标签"
  type="rongmeibao-tag"
  description="预览八种业务外观、尺寸与朴素模式，以及可点可关闭的长货名。"
/>

## 业务预设

| variant | 使用示例 | 默认尺寸 |
| --- | --- | --- |
| `default` | 普通分类、属性 | `medium` |
| `merchant-self` | 自营 | `small` |
| `merchant-trust` | 诚信商家 | `small` |
| `merchant-attribute` | 源头煤矿等商家属性 | `medium` |
| `brand-solid` | 待执行、默认地址 | `small` |
| `brand-soft` | 含税 | `small` |
| `brand-outline` | 置顶 | `small` |
| `info-soft` | 常用货名 | `medium` |

```vue
<script setup>
import { EliRmbTag } from "vue-elite-ui";

const tags = [
  ['default', '动力煤'],
  ['merchant-self', '自营'],
  ['merchant-trust', '诚信商家'],
  ['merchant-attribute', '源头煤矿'],
  ['brand-solid', '待执行'],
  ['brand-soft', '含税'],
  ['brand-outline', '置顶'],
  ['info-soft', '常用货名'],
];
</script>

<template>
  <div class="tags">
    <EliRmbTag v-for="[variant, text] in tags" :key="variant" :variant="variant" :text="text" />
  </div>
</template>

<style scoped>
.tags { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
</style>
```

`goods_type` 对应哪种商家、商家属性字符串如何拆分、结算模式是否含税、执行时间是否待执行，都应先在页面确定，再传给组件。组件不内置状态字典、计数或角标定位。

## 常用货名：点击、移除与恢复

默认标签为展示内容，不接收主体点击，也不进入 Tab 序列。常用货名显式开启 `clickable`，正文可通过 Enter / Space 激活；`closeable` 提供独立关闭按钮，关闭不会触发正文事件。

```vue
<script setup>
import { ref } from "vue";
import { EliRmbTag } from "vue-elite-ui";

const name = '示例洗选优质低硫动力块煤名称';
const visible = ref(true);
const selectedName = ref('');
</script>

<template>
  <EliRmbTag
    v-if="visible"
    variant="info-soft"
    clickable
    closeable
    ellipsis
    max-width="12rem"
    :title="name"
    :aria-label="`选用货名：${name}`"
    @click="selectedName = name"
    @close="visible = false"
  >{{ name }}</EliRmbTag>
  <button type="button" @click="visible = true">恢复货名</button>
  <p aria-live="polite">已选货名：{{ selectedName || '尚未选择' }}</p>
</template>
```

`ellipsis` 只影响正文，关闭区保持大小。父页面决定何时进入删除模式、如何移除数组项及持久化。可点击正文插槽只放文本或非交互内容。

## 尺寸、朴素模式与覆盖

`plain=true` 使用当前预设的朴素背景、文字和边框，`false` 恢复预设本身。`brand-outline` 默认已有描边。

```vue
<script setup>
import { EliRmbTag } from "vue-elite-ui";
</script>

<template>
  <EliRmbTag variant="merchant-self" plain>自营</EliRmbTag>
  <EliRmbTag variant="brand-soft" size="large" round>含税</EliRmbTag>
  <EliRmbTag
    variant="merchant-attribute"
    :tag-props="{ color: '#fff8e8', textColor: '#81530b' }"
    :custom-style="{ '--eli-tag-radius': '0.5rem' }"
  >服务保障</EliRmbTag>
</template>
```

明色自营和诚信标签沿用参考项目的橙底、金底白字，小字号文字对比度有限；需要更清晰文字时可采用 `plain`，或通过 `tagProps.textColor` 和颜色变量调整。暗色主题有各预设独立的深底浅字变量。

合并优先级为：显式包装器 props > 受限 `tagProps` > 预设 > `rmbTag` 全局配置 > 基础默认值。`variant` 为显式值 > 全局配置 > `default`。`tagProps` 只接收 `color/textColor`；模型、文本、监听器、其他基础参数不会从该对象透传。显式 `false`、空 `text` 和 `maxWidth=0` 均有效。

`customStyle` 和根 `style` 可修改局部变量：

| 变量 | 用途 |
| --- | --- |
| `--eli-rmb-tag-bg/color/border` | 当前预设的常规外观 |
| `--eli-rmb-tag-plain-bg/plain-color/plain-border` | 当前预设的朴素外观 |
| `--eli-rmb-tag-{variant}-bg/color/border` | 指定预设的常规主题；`{variant}` 为上述八种名称 |
| `--eli-rmb-tag-{variant}-plain-bg/plain-color/plain-border` | 指定预设的朴素主题 |
| `--eli-rmb-tag-height/font-size/padding-x/radius` | 当前标签尺寸和圆角 |
| `--eli-rmb-tag-height-{size}/font-size-{size}/padding-x-{size}` | 每个尺寸的全局变量；`{size}` 为 small / medium / large |

尺寸以最小高度表达，正文不受固定高度裁切：

| size | 最小高度 | 字号 | 水平内边距 |
| --- | --- | --- | --- |
| small | `1.125rem` | `0.625rem` | `0.25rem` |
| medium | `1.5rem` | `0.75rem` | `0.5rem` |
| large | `1.75rem` | `0.875rem` | `0.75rem` |

## API

### Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| variant | 上述八种业务外观 | `string` | `'default'` |
| text | 无默认插槽时显示的正文 | `string` | `''` |
| size | 覆盖预设尺寸 | `'small' \| 'medium' \| 'large'` | 随预设 |
| plain | 预设的朴素模式 | `boolean` | `false` |
| round | 胶囊圆角 | `boolean` | `false` |
| mark | 左侧直角的标记外观 | `boolean` | `false` |
| closeable | 显示关闭按钮 | `boolean` | `false` |
| clickable | 主体为可键盘激活的按钮 | `boolean` | `false` |
| ellipsis | 正文单行省略 | `boolean` | `false` |
| max-width | 最大宽度；推荐使用 rem 字符串，数字按库的像素输入规则转换 | `string \| number` | `'100%'` |
| tag-props | 仅 color / textColor 两个基础颜色覆盖 | `object` | `{}` |
| custom-style | 根节点样式与局部变量覆盖 | `string \| object` | `''` |

根外壳承接 `class/style/id/title/data-*`。`aria-*` 在 `clickable=true` 时传给正文按钮，其他情况留在根外壳；`tabindex` 只在可点模式转给正文按钮。关闭按钮名称为“移除标签”。其他未声明属性和监听器不隐式透传。

### Events 与 Slots

| 事件 | 说明 | 参数 |
| --- | --- | --- |
| click | 可点正文激活，一次操作发出一次 | `MouseEvent` |
| close | 独立关闭按钮激活；不自动隐藏 | `MouseEvent` |

| 插槽 | 说明 |
| --- | --- |
| default | 正文，优先于 text |

## 组件实现源码

包装器直接复用基础 `EliTag`；交互和可访问性由基础组件负责，业务预设留在相邻文件。

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-tag/eli-rmb-tag.vue

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-tag/rmb-tag-presets.js
