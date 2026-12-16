<template>
  <section data-eli-example="swipe-cell">
    <strong>运单记录</strong>
    <small>{{ state.activeScene === 'both' ? '向右滑动可标记，向左滑动可移除。' : '向左滑动可移除。' }}也可聚焦运单后按方向键。</small>
    <div>
      <EliSwipeCell v-for="order in state.orders" :key="order" :label="`${order} 滑动操作`"
        :disabled="state.disabled" :close-on-click-outside="state.closeOnClickOutside">
        <template v-if="state.activeScene === 'both'" #left="{ close }">
          <button type="button" class="mark" @click="toggle(order); close()">{{ state.marked.includes(order) ? '取消标记' : '标记' }}</button>
        </template>
        <EliCell :title="order" :description="state.marked.includes(order) ? '已标记 · 太原 → 晋中' : '太原 → 晋中'" />
        <template #right="{ close }">
          <button type="button" class="remove" @click="close(); remove(order)">移除</button>
        </template>
      </EliSwipeCell>
      <EliEmpty v-if="!state.orders.length" description="已移除全部运单" />
    </div>
    <button type="button" @click="restore">恢复示例数据</button>
  </section>
</template>
<script setup>
import { EliCell, EliEmpty, EliSwipeCell } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
function toggle(order) {
  if (state.marked.includes(order)) state.marked = state.marked.filter(id => id !== order)
  else state.marked.push(order)
}
function remove(order) {
  state.orders = state.orders.filter(id => id !== order)
  state.marked = state.marked.filter(id => id !== order)
}
function restore() {
  state.orders = ['YD-1206', 'YD-1207', 'YD-1208']
  state.marked = []
}
</script>
<style scoped src="./example.css"></style>
<style scoped>
.mark, .remove { padding: 0 1rem; min-width: 4.5rem; background: var(--eli-color-primary); color: white; border: 0; cursor: pointer; font: inherit; }
.remove { background: var(--eli-color-danger-dark); }
</style>
