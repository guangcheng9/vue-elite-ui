<template>
  <section data-eli-example="skeleton">
    <template v-if="state.activeScene === 'orders'">
      <EliSkeleton v-for="item in orders" :key="item.id" :loading="state.loading" :animated="state.animated"
        :avatar="state.avatar" :title="state.title" :rows="2" title-width="70%" :row-width="['85%', '50%']">
        <div class="order">
          <span class="origin" aria-hidden="true">{{ item.route[0] }}</span>
          <div><strong>{{ item.route }}</strong><small>{{ item.id }}</small><small>{{ item.status }}</small></div>
        </div>
      </EliSkeleton>
    </template>
    <EliSkeleton v-else :loading="state.loading" :animated="state.animated">
      <template #template>
        <div class="metrics">
          <div v-for="key in 2" :key="key" class="placeholder"><i /><i /></div>
        </div>
      </template>
      <div class="metrics">
        <div><small>在途运单</small><strong>12 单</strong></div>
        <div><small>已签收</small><strong>36 单</strong></div>
      </div>
    </EliSkeleton>
    <button type="button" @click="state.loading = !state.loading">{{ state.loading ? '完成加载' : '重新加载' }}</button>
  </section>
</template>
<script setup>
import { EliSkeleton } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const orders = [
  { route: '太原 → 晋中', id: 'YD-1206', status: '运输中' },
  { route: '大同 → 朔州', id: 'YD-1207', status: '待发货' },
]
</script>
<style scoped src="./example.css"></style>
<style scoped>
[data-eli-example="skeleton"] { overflow-wrap: anywhere; }
.order { display: flex; gap: .75rem; align-items: flex-start; font-size: .875rem; }
.origin { display: grid; place-items: center; flex: none; width: 2.5rem; height: 2.5rem; border-radius: 50%; color: var(--eli-color-primary); background: var(--eli-color-bg-page); }
.order small, .metrics strong { display: block; margin-top: .25rem; }
.metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem; }
.placeholder { display: grid; gap: .625rem; padding-block: .25rem; }
.placeholder i { width: 80%; height: .875rem; background: var(--eli-skeleton-bg); border-radius: var(--eli-radius-sm); }
.placeholder i + i { width: 60%; height: 1.125rem; }
</style>
