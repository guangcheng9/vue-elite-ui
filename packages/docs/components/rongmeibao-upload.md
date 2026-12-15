# 荣煤宝 Upload 上传组件族

运单、合同与结算共用 [Upload](./upload) 的文件队列。`EliRmbUpload` 按业务场景设置文件类型和数量，默认输出路径数组，单文件上限为 10 MB。

<PhonePreview type="rongmeibao-upload" title="荣煤宝上传组件族" description="选择业务场景，检查数量上限、预览和移除。演示文件仅保留在浏览器。" />

## 上传磅单并保存相对地址

```vue
<script setup>
import { ref } from 'vue'
import { EliRmbUpload } from 'vue-elite-ui'
const images = ref([])
const source = { url: '/api/waybill/files', name: 'file' }
function decode(response) { return response.data }
</script>
<template>
  <EliRmbUpload v-model="images" variant="pound" :data-source="source"
    :transform-response="decode" :fields="{ url: 'relUrl' }" base-url="/media/" />
</template>
```

如果接口返回 `data.relUrl`，模型保存相对地址，只有预览时拼接 `baseUrl`。可切换成 `value-format="object"` 保留文件信息。未配置上传源时使用浏览器临时地址，提交业务表单前请配置真实上传服务。

## 预览凭证

点击磅单、付款凭证或上报图片即可打开 [ImagePreview](./image-preview)，支持放大和拖动核对细节。多张凭证按列表顺序浏览，切图时保留模型的原始地址。只读回显可使用 `disabled`。事件与列表变更规则见[上传预览](./upload#图片预览)。

## API

| `variant` | 场景 | 文件类型 | 数量 |
| --- | --- | --- | --- |
| `image`（默认） | 运单报告 | 图片 | 9 |
| `pound` | 发货或收货磅单 | 图片 | 1 |
| `voucher` | 付款凭证 | 图片 | 3 |
| `contract` | 合同附件 | 通用文件 | 5 |
| `video` | 现场视频 | 视频 | 1 |

`uploadProps` 只接受 `maxCount`、`maxSize`、`mediaType`、`accept`、`capture`、`multiple`、`disabled`。全局配置键为 `rmbUpload`。上传接口、`chooseFiles`、`beforeUpload`、`request`、`fields` 和 `transformResponse` 直接传入。事件、插槽和实例方法与[基础 API](./upload#api) 一致。提交前可用 `getStatus()` 检查上传中、失败和已完成的数量。见 [OSS 直传](./upload#oss-签名直传) 和[自定义函数](./upload#前端自定义)。

## 覆盖顺序与组件源码

同名参数按显式属性、受限透传对象、预设、全局配置的顺序取值。通过 `class`、`style`、`customStyle` 和基础组件的 CSS 变量调整外观。默认强调色使用 `--eli-rmb-color-primary`。

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-upload/eli-rmb-upload.vue

<<< ../../vue-elite-ui/components/rongmeibao/eli-rmb-upload/rmb-upload-presets.js

共享封装负责受限参数合并、插槽和事件转发。

<<< ../../vue-elite-ui/components/shared/business.js
