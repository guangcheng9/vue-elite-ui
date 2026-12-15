# Upload 上传组件族

`EliUpload` 提供图片网格、视频和附件列表三种模式。文件选择与上传目标独立配置。默认只创建浏览器本地临时地址，可预览和移除，刷新、移除或卸载后不可用于持久保存。

<PhonePreview type="upload" title="Upload 上传组件族" description="选择本地文件，或开启模拟上传，观察进度、失败和重试。示例不会发送文件。" />

## 本地选择与回显

```vue
<script setup>
import { ref } from 'vue'
import { EliUpload } from 'vue-elite-ui'
const files = ref([])
</script>
<template>
  <EliUpload v-model="files" media-type="image" :max-count="3" :max-size="10 * 1024 * 1024">
    <template #tip="{ count }">已选 {{ count }} / 3</template>
  </EliUpload>
</template>
```

外部可写入路径数组或带地址的文件对象数组。`fields` 也用于读取回显数据。外部替换列表会取消被移除的任务，赋值 `[]` 可清空全部文件。模型仅包含成功项，多个任务按选择顺序排列。失败项保留在界面中，可重试或移除，仍占用名额。

## 后端接口

```vue
<script setup>
import { ref } from 'vue'
import { EliUpload } from 'vue-elite-ui'
const files = ref([])
const endpoint = { url: '/api/files', name: 'attachment', params: { group: 'feedback' } }
const fields = { url: 'path', name: 'originalName' }
function decode(response) {
  if (!response.success) throw new Error('文件保存失败')
  return response.data
}
</script>
<template>
  <EliUpload v-model="files" :data-source="endpoint" :transform-response="decode" :fields="fields" />
</template>
```

传 URL 字符串或 `{ url, method, headers, params, name, withCredentials, result }`。默认 `POST` 表单字段 `file`，`params` 作为附加表单项，浏览器负责 multipart 边界。`PUT` 直接发送文件。成功时读取 JSON 或文本，空响应可通过 `result` 指定回写结果。非 2xx 响应进入失败状态。

## OSS 签名直传

```vue
<script setup>
import { ref } from 'vue'
import { EliUpload } from 'vue-elite-ui'
const paths = ref([])
const oss = {
  async sign({ file, signal }) {
    const res = await fetch('/api/files/sign', {
      method: 'POST', signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: file.name, type: file.type, size: file.size }),
    })
    if (!res.ok) throw new Error('签名失败')
    const { uploadUrl, headers, relUrl } = await res.json()
    return { url: uploadUrl, method: 'PUT', headers, result: { relUrl } }
  },
}
</script>
<template>
  <EliUpload v-model="paths" :data-source="oss" value-format="url" base-url="/media/" />
</template>
```

`sign` 为每次上传或重试申请临时参数。签名表单可返回 `{ url, params, result }`。业务服务负责签名和授权，前端只使用本次上传需要的短期参数。预览使用 `baseUrl` 拼接相对地址，保存的路径不变。

## 前端自定义

`dataSource` 也可直接接收异步函数，适合接入业务 SDK。函数接收 `{ file, signal, onProgress }`，`onProgress` 接收 0 到 100。可返回地址、`{ url }`、`{ relUrl }` 或交由 `transformResponse` 处理的原始结果。移除任务后组件忽略迟到结果，适配器可以监听 `signal` 终止请求。

```vue
<script setup>
import { ref } from 'vue'
import { EliUpload } from 'vue-elite-ui'
const files = ref([])
async function upload({ file, signal, onProgress }) {
  onProgress(10)
  const body = new FormData()
  body.append('document', file)
  const res = await fetch('/api/documents', { method: 'POST', body, signal })
  if (!res.ok) throw new Error('上传失败')
  const { path } = await res.json()
  return { url: path }
}
</script>
<template>
  <EliUpload v-model="files" :data-source="upload" accept=".pdf,.docx" />
</template>
```

## 图片预览

点击成功图片会打开 [ImagePreview](./image-preview)，可在已有预览地址的成功图片之间切换。图库沿用文件列表的顺序。`disabled` 模式仍能查看图片，视频和普通附件继续使用原有弹窗。混合附件中的无后缀图片请提供 `type`，例如 `image/jpeg`。

点击缩略图时触发一次 `preview(raw, url)`，切图、缩放和重试加载图片不会重复触发。列表重排时保留当前文件，移除当前文件时关闭预览。预览加载失败时的重试只重新读取图片，不会重新上传文件。

## API

| 属性 | 默认值 | 用途 |
| --- | --- | --- |
| `v-model` | `[]` | 成功文件数组，支持外部赋值 |
| `valueFormat` | `object` | `object` 输出 `{ url, name, type, size, raw }`，`url` 输出字符串数组 |
| `mediaType` | `file` | `image`、`video`、`file` |
| `dataSource` | 本地 | `local`、URL、接口对象、签名对象或函数 |
| `request` | 无 | `(source, context)` 替换内置上传请求，直接函数数据源优先 |
| `fields` | 同名字段 | 映射 `url`、`name`、`size`、`type` |
| `transformResponse` | 无 | `(raw, context)` 可异步处理后再映射，抛错可重试 |
| `baseUrl` | 空 | 相对路径的预览前缀 |
| `maxCount` / `maxSize` | `9` / `0` | 最多文件数、单个文件字节数，大小 0 表示不限 |
| `multiple` / `accept` | `true` / 按媒体类型 | 浏览器多选，支持扩展名、MIME 类型及通配符 |
| `capture` / `chooseFiles` | 无 | 原生采集提示，或自定义选择器 `({ accept, remaining }) => File[]`，支持 Promise |
| `beforeUpload` | 无 | `(file) => boolean` 可异步校验，返回 `false` 阻止发送 |
| `disabled` / `customStyle` | `false` / 无 | 禁止增删、重试，保留预览。支持对象或字符串样式 |

更新事件为 `update:modelValue` 与 `change(files)`。任务事件包括 `progress(percent, file)`、`success(info, raw, file)`、`error(error, file)`、`reject(reason, file)`、`remove(rawOrFile, index)` 和 `preview(raw, url)`。`reject` 用于数量、类型、大小不符。选择器报错时 `error` 只传异常。

可用 `trigger`、`file({ item })` 和 `tip({ count, maxCount })` 插槽。实例方法 `choose()` 打开选择器，`add(files)` 直接接收文件集合。`getStatus()` 返回当前队列的数量快照 `{ uploading, failed, done }`。`v-model` 仅含成功文件，提交前可用 `uploadRef.value.getStatus()` 检查是否还有上传中或失败的条目，参见[发货表单](./form)。`--eli-upload-size` 控制缩略图大小。文件选择能力取决于浏览器或宿主提供的 `chooseFiles`。
