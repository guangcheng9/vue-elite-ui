<template>
  <section data-eli-example="textarea">
    <strong>发货备注</strong>
    <EliTextarea v-model="state.note" aria-label="发货备注" placeholder="填写到货时间或卸货要求"
      :maxlength="120" :rows="3" :autosize="state.autosize" :show-count="state.showCount"
      :disabled="state.disabled" :readonly="state.readonly">
      <template v-if="state.activeScene === 'count'" #count="{ count, maxlength }">还可输入 {{ Math.max(0, maxlength - count) }} 字</template>
    </EliTextarea>
    <button type="button" @click="state.note = state.note === example ? '' : example">
      {{ state.note === example ? '清空备注' : '填入多行备注' }}
    </button>
  </section>
</template>
<script setup>
import { EliTextarea } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const example = '请提前半小时联系收货人。\n从园区南门进入。\n到达后在一号库登记。\n请携带纸质运单。\n卸货后请保留回单。'
</script>
<style scoped src="./example.css"></style>
