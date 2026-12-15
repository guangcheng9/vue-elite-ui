<template>
  <section data-eli-example="city" data-rmb-demo="city">
    <strong>{{ state.activeScene === 'mine' ? '发货矿区' : '收货地区' }}</strong>
    <EliRmbCityPicker :key="state.activeScene" v-model="state.paths[state.activeScene]" :variant="state.activeScene"
      :data="state.activeScene === 'mine' ? mines : undefined" :disabled="state.disabled" />
    <output>{{ JSON.stringify(state.paths[state.activeScene]) }}</output>
    <button type="button" @click="state.paths[state.activeScene] = []">清空地区</button>
  </section>
</template>
<script setup>
import { EliRmbCityPicker } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const mines = [{ label: '陕西省', value: '61', children: [
  { label: '榆林市', value: '6108', children: [
    { label: '神木市', value: '610881', children: [
      { label: '北部矿区', value: 'north' }, { label: '东部矿区', value: 'east' },
    ] }, { label: '府谷县', value: '610822', show: false },
  ] },
] }]
</script>
<style scoped src="./example.css"></style>
