<template>
  <section data-eli-example="dropdown-item">
    <strong>运单条件</strong>
    <EliDropdownMenu :key="state.activeScene" :disabled="state.disabled">
      <template v-if="state.activeScene === 'options'">
        <EliDropdownItem v-model="state.payment" title="结算" :options="payments" />
        <EliDropdownItem v-model="state.modes" multiple title="车型" :options="['自卸车', '半挂车', '高栏车']" />
      </template>
      <EliDropdownItem v-else-if="state.activeScene === 'custom'" v-model="state.weight" title="重量" :reset-value="0">
        <template #title="{ value }">{{ value ? `${value} 吨及以上` : '不限重量' }}</template>
        <template #default="{ draft, setValue }">
          <label>最低重量 · {{ draft }} 吨
            <input type="range" :value="draft" min="0" max="40" step="5" @input="setValue(Number($event.target.value))" />
          </label>
        </template>
      </EliDropdownItem>
      <EliDropdownItem v-else title="承运商" :options="[]" />
    </EliDropdownMenu>
    <output v-if="state.activeScene === 'options'">{{ payments[state.payment].label }} · {{ state.modes.join('、') || '不限车型' }}</output>
    <output v-else-if="state.activeScene === 'custom'">已生效的最低重量为 {{ state.weight }} 吨</output>
    <small v-else>当前没有可选的承运商。</small>
    <button v-if="state.activeScene !== 'empty'" type="button" :disabled="state.disabled" @click="assign">外部赋值</button>
  </section>
</template>
<script setup>
import { EliDropdownMenu, EliDropdownItem } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const payments = [{ label: '全部结算', value: 0 }, { label: '现结', value: 1 }, { label: '月结', value: 2, disabled: true }]
function assign() {
  if (state.activeScene === 'custom') state.weight = 30
  else Object.assign(state, { payment: 1, modes: ['半挂车'] })
}
</script>
<style scoped src="./example.css"></style>
<style scoped>
label { display: grid; gap: .875rem; padding: 1rem; }
input { width: 100%; min-width: 0; margin: 0; accent-color: var(--eli-color-primary); }
</style>
