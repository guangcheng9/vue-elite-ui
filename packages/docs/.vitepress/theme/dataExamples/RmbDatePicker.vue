<template>
  <section data-eli-example="date" data-rmb-demo="date">
    <strong>{{ state.activeScene === 'quotation' ? '行情查询' : '运单时间' }}</strong>
    <EliRmbDatePicker :key="state.activeScene" v-model="state.dates[state.activeScene]" :variant="state.activeScene"
      @change="checkReceipt" :disabled="state.disabled" :min-date="state.activeScene === 'receipt' ? state.dates.delivery : undefined" />
    <output>{{ JSON.stringify(state.dates[state.activeScene]) }}</output>
    <small v-if="state.activeScene === 'receipt'">卸车时间不能早于装车时间 {{ state.dates.delivery }}。</small>
  </section>
</template>
<script setup>
import { EliRmbDatePicker } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
function checkReceipt() {
  if (state.activeScene === 'delivery' && state.dates.receipt < state.dates.delivery) state.dates.receipt = ''
}
</script>
<style scoped src="./example.css"></style>
