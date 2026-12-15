<template>
  <section data-eli-example="city">
    <strong>{{ state.activeScene === 'mapped' ? '自定义地区字段' : '所在地区' }}</strong>
    <EliCityPicker v-if="state.activeScene === 'mapped'" v-model="state.custom" :data-source="load"
      :fields="fields" :transform-response="decode" :disabled="state.disabled" />
    <EliCityPicker v-else v-model="state.path" :disabled="state.disabled" :searchable="state.searchable" />
    <output>{{ JSON.stringify(state.activeScene === 'mapped' ? state.custom : state.path) }}</output>
    <button type="button" @click="assign">外部赋值</button>
  </section>
</template>
<script setup>
import { EliCityPicker } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const fields = { label: 'name', value: 'id', children: 'items', disabled: 'locked' }
async function load() {
  return { rows: [{ name: '山西省', id: 14, items: [{ name: '太原市', id: 1, items: [
    { name: '小店区', id: 0 }, { name: '迎泽区', id: 2 }, { name: '杏花岭区', id: 3, locked: true },
  ] }] }] }
}
function decode(response) { return response.rows }
function assign() {
  if (state.activeScene === 'mapped') state.custom = [14, 1, 0]
  else state.path = ['140000', '140100', '140105']
}
</script>
<style scoped src="./example.css"></style>
