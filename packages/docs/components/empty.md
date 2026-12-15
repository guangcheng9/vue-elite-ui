# Empty 空状态

用于请求已成功但没有记录，或筛选后没有匹配结果的场景。加载中和请求失败由 [List](./list) 分别展示。

<PhonePreview type="empty" title="Empty 空状态" description="查看默认插图，或在无匹配结果时清除筛选，回到运单内容。" />

## 清除筛选

```vue
<script setup>
import { ref } from 'vue'
import { EliEmpty, EliButton } from 'vue-elite-ui'
const filtered = ref(true)
</script>
<template>
  <EliEmpty v-if="filtered" description="没有符合条件的运单">
    <EliButton type="primary" @click="filtered = false">清除筛选</EliButton>
  </EliEmpty>
  <div v-else>太原 → 晋中</div>
</template>
```

## API

| 属性或插槽 | 说明 |
| --- | --- |
| `description` | 说明文字，默认 `暂无数据`，可通过[全局配置](../guide/config#列表浏览默认配置)统一修改 |
| `customStyle` | 对象或字符串，设置根元素样式 |
| `image` 插槽 | 自定义插图，默认使用随主题变化的内置 SVG |
| 默认插槽 | 说明下方的操作区域，点击行为由使用方处理 |

通过 `--eli-empty-image-size` 调整插图区域宽度。装饰性插图可以使用 `aria-hidden="true"`，状态含义请写在说明文字里。
