<template>
  <section data-eli-example="badge">
    <div class="message">
      <EliBadge :hidden="state.hidden" :dot="state.activeScene === 'dot'" :show-zero="state.showZero"
        :content="state.activeScene === 'text' ? '新' : state.count" :max="99">
        <svg width="2rem" height="2rem" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <rect x="3" y="6" width="26" height="20" rx="4" /><path d="m4 9 12 9 12-9" />
        </svg>
      </EliBadge>
      <span>消息中心</span>
    </div>
    <template v-if="state.activeScene === 'count'">
      <output>未读消息 {{ state.count }} 条</output>
      <button type="button" @click="state.count = state.count ? 0 : 102">{{ state.count ? '全部已读' : '恢复未读' }}</button>
    </template>
  </section>
</template>
<script setup>
import { EliBadge } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
</script>
<style scoped src="./example.css"></style>
<style scoped>
.message { display: flex; align-items: center; gap: 1.5rem; padding: 1rem .375rem; }
.message svg { color: var(--eli-color-primary); }
</style>
