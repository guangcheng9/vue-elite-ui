<template>
  <section data-eli-example="picker">
    <strong>{{ state.activeScene === 'mapped' ? '运输方式' : '结算方式' }}</strong>
    <EliPicker v-if="state.activeScene === 'mapped'" v-model="state.mapped" title="运输方式" :disabled="state.disabled"
      :data-source="load" :transform-response="decode" :fields="fields" placeholder="选择运输方式">
      <template #option="{ item, label }">{{ label }} · {{ item.note }}</template>
    </EliPicker>
    <EliPicker v-else-if="state.activeScene === 'empty'" :data="[]" title="结算方式" :disabled="state.disabled">
      <template #empty>暂无可用的结算方式</template>
    </EliPicker>
    <EliPicker v-else v-model="state.value" title="结算方式" :data="payments" :disabled="state.disabled" placeholder="选择结算方式">
      <template #trigger="{ text, placeholder }"><span>{{ text || placeholder }}</span><span>更改</span></template>
    </EliPicker>
    <small v-if="state.activeScene === 'mapped'">首次加载模拟失败，点重试获取选项。</small>
    <output v-if="state.activeScene !== 'empty'">已确认的值 {{ JSON.stringify(state.activeScene === 'mapped' ? state.mapped : state.value) }}</output>
  </section>
</template>
<script setup>
import { EliPicker } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const payments = [{ value: 0, label: '现结' }, { value: '0', label: '到付' }, { value: 2, label: '月结（暂停）', disabled: true }]
const fields = { label: 'name', value: 'code' }
let first = true
async function load() {
  if (first) {
    first = false
    throw new Error('模拟失败')
  }
  return { rows: [{ name: '公路', code: 'road', note: '汽运' }, { name: '铁路', code: 'rail', note: '火运' }] }
}
function decode(response) { return response.rows }
</script>
<style scoped src="./example.css"></style>
