<template>
  <section data-eli-example="action-sheet">
    <strong>太原 → 晋中</strong>
    <small>YD-1206 · 待发货</small>
    <EliButton block type="primary" @click="state.show = true; state.notice = ''">更多操作</EliButton>
    <output v-if="state.notice">{{ state.notice }}</output>
    <EliActionSheet v-model:show="state.show" title="运单操作" :actions="actions" :close-on-click-overlay="state.overlay"
      :before-select="state.activeScene === 'async' ? check : undefined" @select="select" @cancel="state.notice = '已取消'">
      <template v-if="state.activeScene === 'custom'" #action="{ action }">
        <span class="item">{{ action.label }}<small>{{ action.hint }}</small></span>
      </template>
    </EliActionSheet>
  </section>
</template>
<script setup>
import { computed, watch } from 'vue'
import { EliButton, EliActionSheet } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
watch(() => state.activeScene, () => { state.show = false })
const actions = computed(() => [
  { label: '查看运单', value: 0, hint: '详情' },
  { label: '转交调度', value: 'assign', hint: '选人' },
  { label: '下载回单', value: 'receipt', hint: '未签收', disabled: true },
  { label: '取消运单', value: 'cancel', hint: '需确认', danger: true },
].map(item => ({ ...item, disabled: state.disabled || item.disabled })))
async function check(action, index, { signal }) {
  await new Promise(resolve => setTimeout(resolve, 900))
  return !signal.aborted
}
function select(action) { state.notice = `已选择${action.label}，操作值 ${action.value}` }
</script>
<style scoped src="./example.css"></style>
<style scoped>
.item { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
</style>
