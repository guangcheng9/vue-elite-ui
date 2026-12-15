# Image 图片

`EliImage` 用于展示缩略图或原图。容器会在图片加载前占位，加载失败后可重试当前地址，也可由页面换成备用图。

<PhonePreview type="image" title="Image 图片" description="对比铺满裁剪和完整显示，切换到失败重试查看损坏的图片与备用图。" />

## 图片尺寸与裁剪

```vue
<script setup>
import { EliImage } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
</script>

<template>
  <EliImage src="/images/truck.jpg" alt="装车现场" width="100%" :height="180" :radius="8" position="right center" />
  <EliImage src="/images/driver.jpg" alt="司机头像" :width="48" :height="48" round lazy />
</template>
```

使用 `cover` 时，图片会等比铺满容器，超出部分会被裁剪。需要完整显示磅单时可用 `fit="contain"`。`round` 对正方形容器形成圆形，对长方形容器形成椭圆。

## 失败重试

```vue
<script setup>
import { ref } from 'vue'
import { EliImage } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const src = ref('/images/pound.jpg')
</script>

<template>
  <EliImage :src="src" alt="发货磅单" width="100%" height="12rem" fit="contain">
    <template #loading>正在加载磅单…</template>
    <template #error="{ retry }">
      <button type="button" @click="retry">重新加载</button>
    </template>
  </EliImage>
  <button type="button" @click="src = '/images/backup.jpg'">使用备用图</button>
</template>
```

`retry()` 重新创建图片元素，浏览器仍按原地址的缓存策略读取。临时地址过期时，请获取新地址后更新 `src`。图片本身没有内置点击动作，需要查看大图时可[组合 ImagePreview](./image-preview#从缩略图打开)。

## API

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | String | — | 图片地址。空白地址直接显示失败占位，不发起请求，也不触发 `error` |
| `alt` | String | `''` | 图片替代文本。装饰图可以留空 |
| `width` / `height` | String / Number | `5.5rem` | 容器宽度和高度，宽度不超出父元素 |
| `fit` | String | `'cover'` | 支持 `cover`、`contain`、`fill`、`none`、`scale-down` |
| `position` | String | 浏览器默认居中 | 对应 `object-position`，例如 `right center` |
| `radius` | String / Number | — | 圆角半径 |
| `round` | Boolean | `false` | 使用 `50%` 圆角，优先于 `radius` |
| `lazy` | Boolean | `false` | 使用原生 `loading="lazy"`，实际请求时机由浏览器决定 |
| `customStyle` | String / Object | — | 根元素样式 |

尺寸数字按 16 为基准转换为 `rem`，也可传入带单位的字符串。`fit` 和 `lazy` 支持[全局配置](../guide/config#列表浏览默认配置)。

| 类型 | 名称 | 说明 |
| --- | --- | --- |
| 插槽 | `loading` | 加载占位，默认显示“加载中…” |
| 插槽 | `error` | 失败占位，接收 `{ retry }` |
| 事件 | `load(event)` / `error(event)` | 当前图片加载成功或失败时的图片事件，换图后忽略旧图片事件 |
| 实例方法 | `retry()` | 重新加载当前图片 |

## 主题变量

`--eli-image-size` 的默认值为 `5.5rem`，同时决定未指定的宽度和高度。占位使用 `--eli-color-bg-page` 和 `--eli-color-text-regular`，跟随主题切换。
