<template>
  <section data-eli-example="upload" data-rmb-demo="upload">
    <strong>{{ labels[state.activeScene] }}</strong>
    <EliRmbUpload :key="state.activeScene" v-model="paths" :variant="state.activeScene" :disabled="state.disabled">
      <template #tip="{ count, maxCount }"><small>已选 {{ count }} / {{ maxCount }} · 单个文件不超过 10 MB</small></template>
    </EliRmbUpload>
    <small>演示仅在浏览器生成临时地址。接入上传接口后可保存相对路径。</small>
    <button type="button" @click="paths = []">清空文件</button>
  </section>
</template>
<script setup>
import { ref, watch } from 'vue'
import { EliRmbUpload } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const labels = { pound: '装车磅单', voucher: '付款凭证', image: '运单上报图片', contract: '合同附件', video: '现场视频' }
const paths = ref([])
watch(() => state.activeScene, () => { paths.value = [] })
</script>
<style scoped src="./example.css"></style>
