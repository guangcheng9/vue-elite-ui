<template>
  <section data-eli-example="form">
    <EliForm ref="form" :model="state.model" :rules="rules" @submit="submit" @failed="failed">
      <EliFormItem v-slot="{ attrs }" name="contact" label="联系人">
        <EliInput v-model="state.model.contact" v-bind="attrs" :disabled="state.disabled" placeholder="请输入联系人姓名" clearable />
      </EliFormItem>
      <EliFormItem name="payment" label="结算方式">
        <EliPicker v-model="state.model.payment" :data="payments" :disabled="state.disabled" title="结算方式" placeholder="请选择结算方式" />
      </EliFormItem>
      <EliFormItem name="region" label="发货地区">
        <EliCityPicker v-model="state.model.region" :disabled="state.disabled" title="发货地区" />
      </EliFormItem>
      <EliFormItem name="date" label="发货日期">
        <EliDatePicker v-model="state.model.date" :disabled="state.disabled" title="发货日期" />
      </EliFormItem>
      <EliFormItem name="files" label="附件（选填）">
        <EliUpload ref="upload" v-model="files" data-source="local" :disabled="state.disabled" :max-count="2" :before-upload="beforeUpload">
          <template #tip><small v-if="state.activeScene === 'retry'">首次上传模拟失败，可重试或移除。</small></template>
        </EliUpload>
      </EliFormItem>
      <EliButton type="primary" native-type="submit" block :disabled="state.disabled">提交发货单</EliButton>
      <output v-if="notice" ref="result" aria-live="polite">{{ notice }}</output>
    </EliForm>
  </section>
</template>
<script setup>
import { nextTick, ref, watch } from 'vue'
import { EliButton, EliCityPicker, EliDatePicker, EliForm, EliFormItem, EliInput, EliPicker, EliUpload } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const form = ref(null), upload = ref(null), files = ref([]), notice = ref('')
const result = ref(null)
const payments = [{ value: 0, label: '现结' }, { value: 1, label: '月结' }]
const rules = {
  contact: [{ required: true, message: '请填写联系人' }, { pattern: /^.{2,20}$/u, message: '姓名需为 2 至 20 个字' }],
  payment: { required: true, message: '请选择结算方式' },
  region: { required: true }, date: { required: true },
  files: { validator() {
    const { uploading, failed } = upload.value.getStatus()
    if (uploading) return '请等待附件上传完成'
    if (failed) return '请重试或移除失败的附件'
  } },
}
const attempts = new WeakSet()
async function beforeUpload(file) {
  if (state.activeScene !== 'retry' || attempts.has(file)) return
  attempts.add(file)
  await new Promise(resolve => setTimeout(resolve, 1200))
  throw new Error('模拟失败')
}
watch(() => upload.value?.getStatus(), () => {
  form.value?.clearValidate('files')
  notice.value = ''
})
watch(() => state.model, () => { notice.value = '' }, { deep: true })
function failed(errors) { notice.value = `请检查 ${errors.length} 个字段` }
async function submit(model) {
  if (state.disabled) return
  notice.value = `模拟提交成功 · ${model.contact} · 附件 ${files.value.length} 份`
  await nextTick()
  result.value?.scrollIntoView({ block: 'nearest' })
}
</script>
<style scoped src="./example.css"></style>
<style scoped>
[data-eli-example="form"] { --eli-form-gap: .75rem; --eli-form-item-gap: .125rem; --eli-upload-size: 4.5rem; }
.eli-picker, .eli-city-picker, .eli-date-picker { border-bottom: 1px solid var(--eli-color-divider); }
.eli-form-item.is-error :deep(.eli-input) { border-color: var(--eli-color-danger); }
output { text-align: center; }
</style>
