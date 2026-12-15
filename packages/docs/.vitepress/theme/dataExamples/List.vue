<template>
  <section data-eli-example="list">
    <EliTabs v-model="state.status" :tabs="tabs" :disabled="state.disabled" label="运单状态" @change="resetPages" />
    <small class="mode">{{ hint }}</small>
    <EliList :key="state.activeScene" v-bind="options" :page-size="size" :disabled="state.disabled"
      :auto-load="state.autoLoad" empty-text="暂无已完成运单" @update:page="setPage">
      <template #default="{ item }">
        <div class="shipment">
          <strong>{{ item.route }}</strong>
          <div><small>{{ item.id }}</small><span :class="{ ready: item.status === 1 }">{{ labels[item.status] }}</span></div>
        </div>
      </template>
    </EliList>
  </section>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { EliList, EliTabs } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const size = 3
const labels = ['全部', '待发货', '运输中', '已完成']
const routes = ['太原 → 晋中', '大同 → 朔州', '忻州 → 太原', '临汾 → 运城', '朔州 → 大同', '长治 → 晋城', '阳泉 → 晋中']
const shipments = routes.map((route, i) => ({ id: `YD-${1206 + i}`, route, status: i % 2 + 1 }))
const tabs = labels.map((label, value) => ({ label, value, badge: value === 1 ? shipments.filter(x => x.status === 1).length : undefined }))
const filter = status => shipments.filter(item => !status || status === item.status)
const calls = ref(0)
let failed = false
function resetPages() {
  state.pages = { manual: 1, client: 1, server: 1 }
  calls.value = 0
  failed = false
}
watch(() => state.activeScene, () => { calls.value = 0; failed = false })
function setPage(page) {
  if (state.activeScene in state.pages) state.pages[state.activeScene] = page
}
const hint = computed(() => ({
  none: '完整列表 · 一次显示全部结果', manual: '页面提供当前页 · 每页 3 条', client: '前端切片 · 翻页无需请求',
  server: `模拟接口 · 已请求 ${calls.value} 次`, more: '第 2 页首次加载失败，可重试',
}[state.activeScene]))
async function load({ page, pageSize, status, signal }) {
  calls.value++
  await new Promise(resolve => setTimeout(resolve, 400))
  if (signal.aborted) return
  if (state.activeScene === 'more' && page === 2 && !failed) {
    failed = true
    throw new Error('模拟网络异常')
  }
  const rows = filter(status)
  return { list: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length }
}
const options = computed(() => {
  const mode = state.activeScene, page = state.pages[mode]
  if (mode === 'server' || mode === 'more') {
    return { pagination: 'server', dataSource: load, query: { status: state.status }, page, pageStyle: mode === 'more' ? 'more' : 'pager' }
  }
  const data = filter(state.status)
  if (mode === 'manual') return { pagination: true, data: data.slice((page - 1) * size, page * size), page, total: data.length }
  if (mode === 'client') return { pagination: 'client', data, page, query: { status: state.status } }
  return { pagination: false, data }
})
</script>
<style scoped src="./example.css"></style>
<style scoped>
[data-eli-example="list"] { gap: 0; padding: 0 .75rem; }
.mode { display: block; padding-top: .875rem; }
.shipment { display: grid; gap: .375rem; padding-block: .875rem; }
.shipment strong { font-size: .9375rem; font-weight: 600; }
.shipment > div { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: .25rem; }
.shipment span { font-size: .75rem; color: var(--eli-color-primary); }
.shipment span.ready { color: var(--eli-color-text-regular); }
</style>
