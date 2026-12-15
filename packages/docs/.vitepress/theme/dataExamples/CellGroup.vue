<template>
  <section data-eli-example="cell-group">
    <EliCellGroup v-if="state.activeScene === 'order'" title="运单详情" :inset="state.inset" :border="state.border">
      <EliCell title="运单号" value="YD20261215001206002381" />
      <EliCell title="运输路线" value="太原 → 晋中" />
      <EliCell title="装车重量" value="32.5 吨" />
      <EliCell title="异常记录" :value="0" />
    </EliCellGroup>
    <EliCellGroup v-else aria-label="签收信息" :inset="state.inset" :border="state.border">
      <template #title><strong>签收信息</strong> · 已签收</template>
      <EliCell title="收货人" value="李师傅" />
      <EliCell title="签收记录" clickable :aria-expanded="state.expanded" :value="state.expanded ? '收起' : '展开'"
        @click="state.expanded = !state.expanded" />
      <EliCell v-if="state.expanded" title="签收时间" value="12 月 15 日 10:26" />
    </EliCellGroup>
  </section>
</template>
<script setup>
import { EliCell, EliCellGroup } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
</script>
<style scoped src="./example.css"></style>
<style scoped>
[data-eli-example="cell-group"] { padding: 0; background: var(--eli-color-bg-page); }
</style>
