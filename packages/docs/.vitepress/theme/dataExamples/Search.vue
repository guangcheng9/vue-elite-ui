<template>
  <section data-eli-example="search">
    <strong>运单查询</strong>
    <form @submit.prevent="state.notice = '表单已提交'">
      <EliSearch v-model="state.keyword" aria-label="搜索车牌或运单" placeholder="车牌号或运单号"
        :disabled="state.disabled" :show-cancel="state.showCancel" :clearable="state.clearable"
        @search="submit" @clear="reset" @cancel="state.notice = '已取消，保留关键词'">
        <template v-if="state.activeScene === 'action'" #action="{ search, disabled }">
          <button class="query" type="button" :disabled="disabled" @click="search">查询</button>
        </template>
      </EliSearch>
    </form>
    <output role="status">{{ state.notice || '按回车或点击搜索查看结果' }}</output>
    <div v-for="order in matches" :key="order" class="order">{{ order }}</div>
  </section>
</template>
<script setup>
import { computed } from 'vue'
import { EliSearch } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const orders = ['001206 · 晋 A12345', '001207 · 晋 B21036', '001208 · 冀 A35192']
const matches = computed(() => orders.filter(order => order.includes(state.submitted)))
function submit(keyword) {
  state.submitted = keyword.trim()
  state.notice = `找到 ${matches.value.length} 条运单`
}
function reset() {
  state.submitted = ''
  state.notice = '已清空，显示全部运单'
}
</script>
<style scoped>
.order { padding-top: .75rem; border-top: 1px solid var(--eli-color-divider); font-variant-numeric: tabular-nums; }
.query { background: var(--eli-color-primary); border-radius: .5rem; color: white; padding: .5rem; flex: none; cursor: pointer; }
.query:disabled { opacity: .5; cursor: not-allowed; }
</style>
<style scoped src="./example.css"></style>
