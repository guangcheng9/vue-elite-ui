<template>
  <section data-eli-example="calendar" data-rmb-demo="calendar">
    <EliRmbCalendar :key="state.activeScene" v-model="state.dates[state.activeScene]" :variant="state.activeScene"
      :disabled="state.disabled" :data="marks" :fields="fields" />
    <output>{{ summary }}</output>
    <button type="button" @click="state.dates.quotation = ['2026-12-01', '2026-12-07']" v-if="state.activeScene === 'quotation'">查看 12 月首周</button>
  </section>
</template>
<script setup>
import { computed } from 'vue'
import { EliRmbCalendar } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const marks = [{ day: '2026-12-17', tip: '休市', closed: true }]
const fields = { date: 'day', label: 'tip', disabled: 'closed' }
const summary = computed(() => {
  if (state.activeScene === 'day') return state.dates.day || '选择报价日'
  const [startDate, endDate] = state.dates.quotation
  return `${startDate || '开始日期'} 至 ${endDate || '结束日期'}`
})
</script>
<style scoped src="./example.css"></style>
