# PullRefresh 下拉刷新

滚动到顶部后，用单指或鼠标向下拖动，出现“释放刷新”时松开。刷新期间保留原列表，失败后可以重试。键盘用户可聚焦刷新区域，按 Enter 或空格触发。

<PhonePreview type="pull-refresh" title="PullRefresh 下拉刷新" description="在列表顶部下拉，观察最新单号。切换到失败重试，首次刷新会保留旧记录，重试成功后才更新。" />

## 刷新已有列表

用 `:refresh` 传入异步函数，返回的 Promise 决定刷新结果。请求失败时抛出异常，成功后再替换数据。把 `signal` 传给请求，并在写入页面前检查取消状态。

```vue
<script setup>
import { ref } from 'vue'
import { EliList, EliPullRefresh } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const orders = ref([{ id: 1206 }])
async function load({ signal }) {
  const res = await fetch('/api/orders', { signal })
  if (!res.ok) throw new Error('刷新失败')
  const data = await res.json()
  if (!signal.aborted) orders.value = data.list
}
</script>

<template>
  <EliPullRefresh :refresh="load" v-slot="{ refresh, state }">
    <button type="button" :disabled="state === 'loading'" @click="refresh">手动刷新</button>
    <EliList :data="orders" v-slot="{ item }">运单 {{ item.id }}</EliList>
  </EliPullRefresh>
</template>
```

## API

| 属性 | 类型与默认值 | 说明 |
| --- | --- | --- |
| `refresh` | Function，必传 | `({ signal }) => Promise`。进行中再次触发会被忽略 |
| `threshold` | Number，`64` | 向下移动的距离阈值，单位为 CSS 像素，最小为 1 |
| `successDuration` | Number，`600` | 成功提示停留毫秒数，可传 `0` |
| `disabled` | Boolean，`false` | 禁用时取消本次请求、清除提示，保留子元素交互 |
| `label` | String，`下拉刷新，按回车或空格刷新` | 刷新区域的无障碍名称 |
| `customStyle` | String / Object | 根元素样式 |

| 事件、插槽与实例 | 说明 |
| --- | --- |
| `refresh({ signal })` | 开始通知。只在 `:refresh` 回调中发起请求，避免重复取数 |
| `success()` / `error(error)` | 异步回调成功或失败时触发，已取消的结果会被忽略 |
| `state-change(state)` | 状态切换为 `idle`、`pulling`、`loading`、`success` 或 `error` |
| 默认插槽 | `{ state, refresh }`，放置列表等内容 |
| `indicator` 插槽 | `{ state, distance, refresh }`，`distance` 是拖动时的提示高度，松手后归零。自定义失败提示时请保留重试入口 |
| `ref.refresh()` / `ref.reset()` | 触发刷新，或取消当前操作并回到空闲状态。卸载时也会取消请求 |

组件从手势起点向上寻找最近的可纵向滚动容器，找不到时使用页面。横向拖动、向上滚动、多指触摸和从按钮、链接或输入控件起始的手势不会刷新。局部滚动时可以在外层设置 `max-height` 和 `overflow-y: auto`。

`threshold`、`successDuration` 和 `disabled` 支持[全局配置](../guide/config#列表浏览默认配置)。`--eli-pull-refresh-height` 控制松手后提示区的高度，默认 `3rem`。
