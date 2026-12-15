<template>
  <section data-eli-example="calendar">
    <EliCalendar :key="state.activeScene" v-model="state.dates[state.activeScene]" :mode="state.activeScene"
      :data-source="state.marked ? load : undefined" :disabled="state.disabled" />
    <output>{{ state.dates[state.activeScene] || '请选择日期' }}</output>
    <button type="button" @click="state.dates[state.activeScene] = state.activeScene === 'range' ? [] : ''">清空日期</button>
  </section>
</template>
<script setup>
import { EliCalendar } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
async function load({ month }) {
  return [{ date: month + '-08', label: '休息', disabled: true }, { date: month + '-15', label: '可约' }]
}
</script>
<style scoped src="./example.css"></style>
