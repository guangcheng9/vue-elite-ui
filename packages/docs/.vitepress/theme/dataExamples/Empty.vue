<template>
  <section data-eli-example="empty">
    <EliEmpty v-if="state.activeScene === 'orders'" description="暂无运单" />
    <EliEmpty v-else-if="state.filtered" description="没有符合条件的运单">
      <template #image>
        <svg width="4rem" height="4rem" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true">
          <circle cx="26" cy="26" r="19"/><path d="m40 40 15 15M18 26h16" stroke-linecap="round"/>
        </svg>
      </template>
      <EliButton type="primary" size="small" :disabled="state.disabled" @click="state.filtered = false">清除筛选</EliButton>
    </EliEmpty>
    <template v-else>
      <strong>太原 → 晋中</strong><small>YD-1206 · 待发货</small>
      <EliButton :disabled="state.disabled" @click="state.filtered = true">重新筛选</EliButton>
    </template>
  </section>
</template>
<script setup>
import { EliButton, EliEmpty } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
</script>
<style scoped src="./example.css"></style>
