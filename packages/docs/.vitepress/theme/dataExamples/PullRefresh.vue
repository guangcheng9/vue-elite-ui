<template>
  <section data-eli-example="pull-refresh">
    <strong>最新运单</strong>
    <small>{{ state.activeScene === 'retry' ? '首次刷新会失败，点重试后更新。' : '滑到列表顶部后下拉，松手刷新。' }}</small>
    <div ref="scroll" :key="state.activeScene" class="scroll">
      <EliPullRefresh ref="panel" :refresh="load" :disabled="state.disabled" @state-change="phase => loading = phase === 'loading'">
        <EliList :data="orders" v-slot="{ item }">
          <EliCell :title="item.id" :description="item.route" :border="false" />
        </EliList>
      </EliPullRefresh>
    </div>
    <button type="button" :disabled="state.disabled || loading" @click="panel.refresh()">手动刷新</button>
    <output>当前最新单号 YD-{{ state.latest }}</output>
  </section>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { EliCell, EliList, EliPullRefresh } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const panel = ref(null), scroll = ref(null), loading = ref(false)
const orders = computed(() => Array.from({ length: 6 }, (_, i) => ({
  id: `YD-${state.latest - i}`, route: (state.latest - i) % 2 ? '大同 → 朔州' : '太原 → 晋中',
})))
watch(() => state.activeScene, () => { state.failed = false; loading.value = false })
async function load({ signal }) {
  scroll.value?.scrollTo(0, 0)
  await new Promise(resolve => setTimeout(resolve, 500))
  if (signal.aborted) return
  if (state.activeScene === 'retry' && !state.failed) {
    state.failed = true
    throw new Error('模拟刷新失败')
  }
  state.latest++
}
</script>
<style scoped src="./example.css"></style>
<style scoped>
.scroll { max-height: 16rem; overflow-y: auto; overscroll-behavior: contain; border-block: 1px solid var(--eli-color-divider); }
</style>
