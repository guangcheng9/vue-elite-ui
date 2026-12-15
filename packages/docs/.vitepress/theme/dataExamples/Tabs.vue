<template>
  <section data-eli-example="tabs">
    <EliTabs v-if="state.activeScene === 'orders'" v-model="state.selected" label="运单状态" :tabs="orders"
      :stretch="state.stretch" :disabled="state.disabled">
      <template #default="{ item }">
        <div class="summary"><small>{{ item.label }}运单</small><strong>{{ item.count }} <small>单</small></strong></div>
      </template>
    </EliTabs>
    <EliTabs v-else v-model="state.section" label="运单详情" :tabs="sections" :stretch="state.stretch" :disabled="state.disabled">
      <template #default="{ value }"><div class="summary">{{ value }}<small>{{ details[value] }}</small></div></template>
    </EliTabs>
  </section>
</template>
<script setup>
import { EliTabs } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const orders = [{ label: '全部', value: 0, count: 16 }, { label: '待发货', value: 'ready', badge: 4, count: 4 },
  { label: '运输中', value: 'road', count: 12 }, { label: '已取消', value: 'closed', disabled: true }]
const details = { 装车信息: '山西 · 太原南站', 车辆信息: '晋 A·06218', 运输轨迹: '已驶出装车区', 签收凭证: '尚未签收', 结算信息: '按实际净重结算' }
const sections = Object.keys(details)
</script>
<style scoped src="./example.css"></style>
<style scoped>
[data-eli-example="tabs"] { padding: .25rem .5rem; }
.summary { display: grid; gap: .25rem; padding: 1.25rem .75rem; }
.summary strong { font-size: 1.75rem; font-variant-numeric: tabular-nums; }
</style>
