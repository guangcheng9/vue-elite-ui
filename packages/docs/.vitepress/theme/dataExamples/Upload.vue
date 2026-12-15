<template>
  <section data-eli-example="upload">
    <strong>{{ state.simulate ? '模拟上传' : '本地预览' }}</strong>
    <EliUpload :key="state.activeScene" v-model="files" :media-type="state.activeScene" :disabled="state.disabled"
      :max-size="10 * 1024 * 1024" :max-count="3" :data-source="state.simulate ? upload : undefined">
      <template #tip="{ count }"><small>{{ count }} / 3 · 每个文件不超过 10 MB</small></template>
    </EliUpload>
    <small>{{ state.simulate ? '首次模拟失败，点重试可恢复。' : '文件仅在当前页面预览。' }}</small>
    <output>已完成 {{ files.length }} 个</output>
  </section>
</template>
<script setup>
import { ref, watch } from 'vue'
import { EliUpload } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const files = ref([])
watch(() => state.activeScene, () => { files.value = [] })
const attempts = new WeakSet()
async function upload({ file, signal, onProgress }) {
  for (const percent of [20, 50, 80]) {
    if (signal.aborted) return
    onProgress(percent)
    await new Promise(resolve => setTimeout(resolve, 200))
  }
  if (!attempts.has(file)) {
    attempts.add(file)
    throw new Error('模拟失败')
  }
  // Keep arbitrary document bytes out of links in this local demo.
  if (!/^(image|video)\//.test(file.type)) return { url: '#local-preview' }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve({ url: reader.result })
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
</script>
<style scoped src="./example.css"></style>
