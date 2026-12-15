# ImagePreview 图片预览

`EliImagePreview` 用于查看一组图片。预览器只加载当前图，可从指定位置打开。上传组件已内置图片预览，直接点击成功图片即可。

<PhonePreview type="image-preview" title="ImagePreview 图片预览" description="选择一张凭证，左右滑动切图，双击或双指缩放。上传联动展示只读凭证，异常状态可测试失败重试和空列表。" />

## 从缩略图打开

```vue
<script setup>
import { ref } from 'vue'
import { EliImage, EliImagePreview } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const show = ref(false)
const index = ref(0)
const images = [
  { src: '/images/outbound.jpg', alt: '发货磅单' },
  { src: '/images/inbound.jpg', alt: '收货磅单' },
]
function open(i) {
  index.value = i
  show.value = true
}
</script>

<template>
  <button v-for="(item, i) in images" :key="item.src" type="button" @click="open(i)">
    <EliImage :src="item.src" :alt="item.alt" :radius="6" />
  </button>
  <EliImagePreview v-model:show="show" v-model:index="index" :images="images" loop />
</template>
```

如果不需要指定打开位置，可以省略 `index`。组件从第一张开始，关闭后再次打开时保留上次的位置。只传 `:index` 时，页面需要处理 `update:index` 并回写选中的位置。

## 操作方式

| 操作 | 触摸或鼠标 | 键盘 |
| --- | --- | --- |
| 上一张、下一张 | 点击下方箭头，或在 100% 时水平滑动 | `←`、`→` |
| 缩放 | 双指缩放、双击，或点击加减按钮 | `+`、`-` |
| 查看局部 | 放大后拖动图片 | — |
| 恢复适配尺寸 | 点击倍率，或放大后双击 | `0` |
| 退出 | 点击右上角的关闭按钮 | `Esc` |

100% 表示图片等比适配预览区的尺寸。点击加减按钮每次调整 50 个百分点。切图、替换当前地址或关闭预览会复位缩放和偏移。加载失败时可重试当前地址或继续切图。空列表保留关闭按钮。

打开时焦点进入预览器，`Tab` 和 `Shift + Tab` 在内部切换，关闭时尝试返回原有焦点。手势使用 Pointer Events，按钮也可独立操作。预览根节点使用 `position: fixed`，如果祖先设置了 `transform` 或 `contain: paint`，显示范围可能受限。需要覆盖整个页面时可将预览组件放到页面根层，或使用 Vue 的 `Teleport`。

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `v-model:show` | Boolean | `false` | 控制显示，关闭后卸载预览内容 |
| `images` | Array | `[]` | 元素可以是地址字符串或 `{ src, alt }`，建议为凭证填写替代文本 |
| `v-model:index` | Number | 内部初始值 `0` | 从零开始，越界时显示最近的有效项，不会主动改写传入值 |
| `loop` | Boolean | `false` | 允许首尾循环切换 |
| `maxZoom` | Number | `4` | 有限数值且至少为 `1`，设为 `1` 禁止放大 |
| `zIndex` | Number | `var(--eli-z-index-popup)` | 预览层级 |
| `customStyle` | String / Object | — | 根元素样式 |

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `update:show` | `false` | 点击关闭或按 `Esc` 时请求关闭 |
| `update:index` / `change` | `index` | 用户切图时通知目标位置，外部赋值或到达不可切换的边界时不触发 |

`loop` 和 `maxZoom` 支持[全局配置](../guide/config#列表浏览默认配置)。组件没有自定义插槽或公开实例方法。上传列表中的图片由 [Upload](./upload#图片预览) 管理，业务场景可直接使用[荣煤宝上传](./rongmeibao-upload#预览凭证)。

## 主题变量

预览在浅色和深色主题下都使用暗色背景，以便核对凭证细节。

| 变量 | 默认值 | 用途 |
| --- | --- | --- |
| `--eli-image-preview-bg` | `#101116` | 预览背景 |
| `--eli-image-preview-color` | `#ffffff` | 文字与按钮颜色 |
