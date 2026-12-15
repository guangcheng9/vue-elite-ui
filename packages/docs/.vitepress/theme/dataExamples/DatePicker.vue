<template>
  <section data-eli-example="date">
    <strong>预约日期</strong>
    <EliDatePicker :key="state.activeScene" v-model="state.dates[state.activeScene]" :mode="state.activeScene"
      :disabled="state.disabled" :disabled-date="state.weekdays ? weekend : undefined" />
    <output>{{ JSON.stringify(state.dates[state.activeScene]) }}</output>
    <button type="button" @click="state.dates[state.activeScene] = state.activeScene === 'range' ? [] : ''">外部清空</button>
  </section>
</template>
<script setup>
import { EliDatePicker } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
function weekend(day) { return [0, 6].includes(new Date(day + 'T00:00:00').getDay()) }
</script>
<style scoped src="./example.css"></style>
