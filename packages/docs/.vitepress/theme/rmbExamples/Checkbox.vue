<script setup>
import { computed } from 'vue'
import { EliRmbCheckbox, EliRmbCheckboxGroup } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'

const { state } = defineProps({ state: { type: Object, required: true } })
const groups = [
  { date: '12 月 14 日', ids: ['w1', 'w2', 'w3'] },
  { date: '12 月 13 日', ids: ['w4', 'w5'] },
]
const eligible = groups.flatMap(group => group.ids).filter(id => id !== 'w4')
const shape = computed(() => state.square ? 'square' : 'round')

// 折叠只改变展示范围。全选使用完整数据，保留范围外和不可操作的运单。
function selection(ids) {
  const scope = ids.filter(id => eligible.includes(id))
  const count = scope.filter(id => state.selected.includes(id)).length
  return {
    modelValue: count > 0 && count === scope.length,
    indeterminate: state.mixed && count > 0 && count < scope.length,
    disabled: state.disabled || !scope.length,
    'onUpdate:modelValue': checked => {
      const other = state.selected.filter(id => !scope.includes(id))
      state.selected = checked ? [...other, ...scope] : other
    },
  }
}
function finish(commit) {
  if (commit) state.committed = [...state.draft]
  else state.draft = [...state.committed]
  state.editing = false
}
</script>

<template>
  <section data-rmb-demo="checkbox">
    <template v-if="state.activeScene === 'settlement'">
      <strong>运单结算</strong>
      <EliRmbCheckbox v-bind="selection(eligible)" :shape="shape">全部全选</EliRmbCheckbox>
      <template v-for="group in groups" :key="group.date">
        <EliRmbCheckbox v-bind="selection(group.ids)" :shape="shape">{{ group.date }} · 本组全选</EliRmbCheckbox>
        <EliRmbCheckboxGroup v-model="state.selected" :aria-label="group.date" :disabled="state.disabled">
          <EliRmbCheckbox v-for="id in group.ids.slice(0, state.expanded ? group.ids.length : 2)"
            :key="id" :name="id" :disabled="id === 'w4'" :shape="shape">
            运单 {{ id }} {{ id === 'w4' ? '（结算中）' : '' }}
          </EliRmbCheckbox>
        </EliRmbCheckboxGroup>
      </template>
      <button type="button" @click="state.expanded = !state.expanded">{{ state.expanded ? '收起运单' : '展开全部运单' }}</button>
      <output>已选运单 {{ state.selected.join('、') || '无' }}</output>
      <small>运单 w4 正在结算，全选和取消都保留它原来的状态。</small>
      <button type="button" @click="state.selected = ['w1', 'w4']">外部选中含不可操作项</button>
    </template>
    <template v-else-if="state.activeScene === 'draft'">
      <strong>经营偏好</strong>
      <template v-if="state.editing">
        <EliRmbCheckboxGroup v-model="state.draft" direction="horizontal" :disabled="state.disabled" aria-label="经营偏好">
          <EliRmbCheckbox v-for="name in ['块煤', '籽煤', '原煤']" :key="name" :name="name" variant="chip">{{ name }}</EliRmbCheckbox>
        </EliRmbCheckboxGroup>
        <output>草稿 {{ state.draft.join('、') || '不限' }}</output>
        <div class="actions">
          <button type="button" @click="finish(false)">取消</button>
          <button type="button" :disabled="state.disabled" @click="state.draft = []">重置</button>
          <button type="button" :disabled="state.disabled" @click="finish(true)">确认筛选</button>
        </div>
      </template>
      <button v-else type="button" @click="state.draft = [...state.committed]; state.editing = true">打开筛选</button>
      <output>已提交 {{ state.committed.join('、') || '不限' }}</output>
    </template>
    <template v-else>
      <strong>登录协议</strong>
      <EliRmbCheckbox v-model="state.agreed" :disabled="state.disabled" :shape="shape">
        我已阅读并同意 <a href="#agreement" @click.prevent="state.notice = '已打开协议示例，勾选保持不变'">用户服务协议</a>
      </EliRmbCheckbox>
      <output>{{ state.agreed ? '已同意' : '未同意' }}</output>
      <button type="button" @click="state.agreed = !state.agreed">外部反转勾选</button>
      <small v-if="state.notice">{{ state.notice }}</small>
    </template>
  </section>
</template>

<style scoped src="./example.css"></style>
