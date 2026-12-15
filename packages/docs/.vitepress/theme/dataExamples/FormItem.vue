<template>
  <section data-eli-example="form-item">
    <EliFormItem v-if="state.activeScene === 'contact'" v-slot="{ attrs }" label="联系人" :required="state.required">
      <EliInput v-model="state.contact" v-bind="attrs" placeholder="请输入联系人姓名" :disabled="state.disabled" clearable />
    </EliFormItem>
    <EliFormItem v-else v-slot="{ attrs }" label="运单号" :required="state.required"
      :error="state.code === 'YD-1026' ? '此运单号已存在，请更换' : ''">
      <EliInput v-model="state.code" v-bind="attrs" placeholder="请输入运单号" :disabled="state.disabled" clearable />
    </EliFormItem>
    <small>{{ state.activeScene === 'contact' ? '独立使用时，由页面决定何时校验。' : '修改运单号即可清除这条提示。' }}</small>
  </section>
</template>
<script setup>
import { EliFormItem, EliInput } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
</script>
<style scoped src="./example.css"></style>
