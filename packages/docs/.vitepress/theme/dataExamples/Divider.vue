<template>
  <section data-eli-example="divider">
    <div v-if="state.activeScene === 'detail'">
      <strong>太原 → 晋中</strong>
      <small>YD-1206 · 运输中</small>
      <EliDivider v-bind="options" />
      <div class="field"><span>装车重量</span><b>32.5 吨</b></div>
      <EliDivider v-bind="options">收货信息</EliDivider>
      <div>晋中市榆次区汇通路 18 号</div>
    </div>
    <div v-else-if="state.activeScene === 'position'">
      <EliDivider v-bind="options" content-position="left" text="发货" />
      <EliDivider v-bind="options" content-position="center" text="在途" />
      <EliDivider v-bind="options" content-position="right" text="签收" />
    </div>
    <div v-else>
      <strong>本车运单</strong>
      <div class="summary"><span>煤炭</span><EliDivider v-bind="options" vertical /><span>32.5 吨</span></div>
    </div>
  </section>
</template>
<script setup>
import { computed } from 'vue'
import { EliDivider } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const options = computed(() => ({
  dashed: state.dashed,
  color: state.accent ? 'var(--eli-color-primary)' : undefined,
  margin: state.compact ? '.375rem' : undefined,
}))
</script>
<style scoped src="./example.css"></style>
<style scoped>
[data-eli-example="divider"] { overflow-wrap: anywhere; }
[data-eli-example="divider"] small { display: block; margin-top: .25rem; }
.field, .summary { display: flex; align-items: center; font-size: .875rem; }
.field { justify-content: space-between; gap: .25rem; }
.summary { margin-top: .75rem; }
</style>
