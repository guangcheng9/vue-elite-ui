<template>
  <section data-eli-example="input">
    <template v-if="state.activeScene === 'password'">
      <strong>密码</strong>
      <EliInput v-model="password" type="password" autocomplete="new-password" aria-label="示例密码"
        placeholder="请使用模拟密码" :clearable="state.clearable" :readonly="state.readonly" :disabled="state.disabled" />
      <small>此处输入的内容不会写入示例源码。</small>
    </template>
    <template v-else-if="state.activeScene === 'unit'">
      <strong>装车重量</strong>
      <EliInput v-model="state.weight" aria-label="装车重量" inputmode="decimal" placeholder="请输入重量"
        :clearable="state.clearable" :readonly="state.readonly" :disabled="state.disabled">
        <template #prefix>净重</template>
        <template #suffix>吨</template>
      </EliInput>
      <output>当前重量 {{ state.weight || '—' }} 吨</output>
    </template>
    <template v-else>
      <strong>运单号</strong>
      <EliInput v-model="state.order" aria-label="运单号" inputmode="numeric" placeholder="输入运单号"
        :maxlength="16" :clearable="state.clearable" :readonly="state.readonly" :disabled="state.disabled" />
      <output>当前值 {{ JSON.stringify(state.order) }}</output>
      <button type="button" @click="state.order = '000018'">回填运单号</button>
    </template>
  </section>
</template>
<script setup>
import { ref } from 'vue'
import { EliInput } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const password = ref('')
</script>
<style scoped src="./example.css"></style>
