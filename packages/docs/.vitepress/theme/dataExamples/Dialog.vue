<template>
  <section data-eli-example="dialog">
    <strong>{{ single ? '运单 YD-1206' : '发货附件' }}</strong>
    <small>{{ single ? '运单已通过审核，可安排发货。' : '签收凭证.pdf · 268 KB' }}</small>
    <EliButton :type="single ? 'primary' : 'default'" block @click="open">{{ single ? '查看提示' : '删除附件' }}</EliButton>
    <output v-if="state.notice">{{ state.notice }}</output>
    <EliDialog v-model:show="state.show" :title="single ? '审核通过' : '删除附件？'" :danger="!single"
      :show-cancel="!single" :confirm-text="single ? '知道了' : '确认删除'" :confirm-disabled="!single && state.disabled"
      :close-on-click-overlay="state.overlay" :before-confirm="state.activeScene === 'async' ? check : undefined"
      @confirm="state.notice = single ? '已阅读' : '已模拟删除附件'" @cancel="state.notice = '已取消'" @error="state.failed = true">
      {{ single ? '运单 YD-1206 已通过审核。' : '删除后将无法恢复签收凭证.pdf。' }}
      <div v-if="state.failed" class="fail" role="alert">删除失败，请再次确认重试</div>
    </EliDialog>
  </section>
</template>
<script setup>
import { computed, watch } from 'vue'
import { EliButton, EliDialog } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const single = computed(() => state.activeScene === 'notice')
watch(() => state.activeScene, () => { state.show = false; state.failed = false })
function open() {
  state.notice = ''
  state.failed = false
  state.show = true
}
async function check({ signal }) {
  await new Promise(resolve => setTimeout(resolve, 900))
  if (signal.aborted) return false
  if (!state.failed) throw new Error('模拟失败')
}
</script>
<style scoped src="./example.css"></style>
<style scoped>
.fail { margin-top: .5rem; color: var(--eli-form-error-color, var(--eli-color-danger-dark)); }
</style>
