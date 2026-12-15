# List 列表

同一组运单可整批显示、由页面控制分页、在前端切片或按页请求后端。通过 `pagination` 选择数据处理方式，再用 `pageStyle` 选择翻页或追加。

<PhonePreview type="list" title="List 运单列表" description="切换四种分页配置，比较每次翻页显示的运单和请求次数。追加场景的第二页会模拟一次失败，点重试后接着加载。选择已完成查看空状态。" />

## 选择分页方式

| 需求 | `pagination` | 应传入的数据 | 谁负责翻页 |
| --- | --- | --- | --- |
| 不分页 | `false`，默认 | 全部 `data` | 逐条展示，无分页控件 |
| 分页，页面已有取数逻辑 | `true` | 页面准备的 `data`、`page`、`total` 或 `hasMore` | 组件通知目标页，页面更新数据。组件原样展示传入的记录 |
| 前端分页 | `client` | 完整 `data` 数组 | 组件根据页码与每页条数切片，总数取数组长度 |
| 后端分页 | `server` | `dataSource` 和可选的 `query` | 组件向接口请求目标页，成功后替换或追加返回的 `list` |

以 7 条记录、每页 3 条为例。不分页显示 7 条。翻到第 2 页时，页面控制模式由页面交给组件第 4 至 6 条，前端分页从 7 条中取第 4 至 6 条，后端分页请求 `page=2` 和 `pageSize=3` 后直接展示接口返回的 3 条。开启追加时，第 2 页加载成功后累计显示前 6 条。

## 不分页与前端分页

```vue
<script setup>
import { ref } from 'vue'
import { EliList } from 'vue-elite-ui'
const page = ref(1)
const orders = Array.from({ length: 7 }, (_, i) => ({ id: i, code: `YD-${1206 + i}` }))
</script>
<template>
  <EliList :data="orders" v-slot="{ item }">{{ item.code }}</EliList>
  <EliList v-model:page="page" pagination="client" :data="orders" :page-size="3">
    <template #default="{ item, index }">{{ index + 1 }} · {{ item.code }}</template>
  </EliList>
</template>
```

前端分页先筛选完整数组，再交给 List。数组缩短后自动回退到有效页。希望切换筛选时回到首页，可同时传入 `:query="{ status }"`。分页开关使用 `:pagination="false"` 或 `:pagination="true"`，避免传入布尔值的字符串形式。

## 分页由页面控制

```vue
<script setup>
import { computed, ref } from 'vue'
import { EliList } from 'vue-elite-ui'
const page = ref(1)
const pageSize = 3
const orders = Array.from({ length: 7 }, (_, i) => ({ id: i, code: `YD-${1206 + i}` }))
const rows = computed(() => orders.slice((page.value - 1) * pageSize, page.value * pageSize))
</script>
<template>
  <EliList pagination v-model:page="page" :data="rows" :total="orders.length" :page-size="pageSize">
    <template #default="{ item }">{{ item.code }}</template>
  </EliList>
</template>
```

页面也可以监听 `page-change(page, pageSize)` 自行请求接口，并传入 `loading`、`error` 和 `@retry`。这种方式下，首次请求、请求取消、页码校正和追加合并都由页面负责。`pager` 传当前页，`more` 传累计记录。没有总数时传 `:has-more="还有下一页的布尔值"`。

## 后端分页与加载更多

```vue
<script setup>
import { ref } from 'vue'
import { EliList, EliTabs } from 'vue-elite-ui'
const status = ref('全部')
const list = ref(null)
async function load({ status, page, pageSize, signal }) {
  const params = new URLSearchParams({ status, page, pageSize })
  const res = await fetch(`/api/orders?${params}`, { signal })
  if (!res.ok) throw new Error('运单加载失败')
  const body = await res.json()
  return { list: body.records, total: body.total }
}
</script>
<template>
  <EliTabs v-model="status" :tabs="['全部', '待发货', '运输中']" />
  <EliList ref="list" pagination="server" page-style="more" :page-size="20"
    :query="{ status }" :data-source="load" row-key="orderId">
    <template #default="{ item }">{{ item.code }}</template>
    <template #empty>当前状态没有运单</template>
    <template #error="{ retry }"><button type="button" @click="retry">重新加载本页</button></template>
  </EliList>
</template>
```

后端分页在挂载后请求。接口返回 `{ list, total }` 或 `{ list, hasMore }`，总数为非负整数，`hasMore` 为布尔值。两者都返回时优先使用 `total`。`list` 只放本页记录。可用 `transformResponse` 适配接口字段。翻页模式下总数减少导致页码越界时，会请求新的末页。

请求或响应转换失败时保留已加载的行，重试仍请求同一页。切换查询条件、每页数量或分页方式会取消旧请求并从首页重新加载。使用稳定的数据源函数和配置对象，`query` 传可序列化的筛选条件。请求函数可将 `signal` 传给 `fetch`，即使接口忽略取消，迟到响应也不会覆盖当前结果。

## API

| 属性 | 默认值 | 说明 |
| --- | --- | --- |
| `pagination` | `false` | `false`、`true`、`'client'`、`'server'`，见上表 |
| `data` | `[]` | 本地或页面控制时显示的数组 |
| `page` / `pageSize` | `1` / `10` | 正整数，支持 `v-model:page`。后端追加从第 1 页开始，页码用于回传进度，外部设为 1 可重置 |
| `pageStyle` | `'pager'` | `pager` 替换当前页，`more` 追加并显示末尾提示 |
| `autoLoad` | `false` | 仅 `more` 有效。加载按钮进入可视范围时自动追加，无法观察时可手动点击 |
| `total` / `hasMore` | 未设置 | 页面控制分页的总数或是否还有下一页 |
| `loading` / `error` | `false` / 未设置 | 页面传入加载状态与错误字符串、布尔值或 Error。后端分页由组件自行维护 |
| `dataSource` | 未设置 | 后端分页使用函数、URL 或请求配置对象。函数入参为 `{ ...query, page, pageSize, signal }` |
| `query` | 未设置 | 查询对象，条件变化时重置分页。页码、每页数量和取消信号由组件提供 |
| `request` / `transformResponse` | 未设置 | `request(config, context)` 适配 URL 或配置对象，`transformResponse(raw, context)` 转换结果，均支持 Promise |
| `rowKey` | `'id'` | 字段名或 `(item, index) => key`。缺失时使用位置索引。推荐使用稳定且唯一的业务标识 |
| `emptyText` | 继承 Empty | 无数据说明，加载和错误状态优先于空状态 |
| `disabled` / `customStyle` | `false` / 未设置 | 禁止分页、自动追加和重试操作，保留已有内容。外层样式可传对象或字符串 |

| 事件 | 触发时机 |
| --- | --- |
| `update:page(page)` | 同步页码，后端翻页成功才推进 |
| `page-change(page, pageSize)` | 分页控件改变页码或组件校正页码 |
| `loaded(result)` | 后端加载成功，含查询条件、`page`、`pageSize`、本页 `list`、`total` 和 `hasMore` |
| `error(reason, params)` | 后端加载失败，参数含失败页与查询条件 |
| `retry(page, pageSize)` / `reload()` | 重试或从头刷新。页面控制模式下由页面处理取数 |

实例方法 `retry()` 重试失败页，`reload()` 清空后端累计结果并回到第一页。默认插槽接收 `{ item, index, page }`，`index` 是从零开始的全局行号，`page` 为当前页。支持 `empty`、`loading`、`error({ error, retry })`、`finished` 插槽。分页操作颜色可用 `--eli-list-action-color` 覆盖。
