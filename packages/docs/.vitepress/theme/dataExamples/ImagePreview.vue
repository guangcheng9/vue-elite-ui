<template>
  <section data-eli-example="image-preview">
    <template v-if="state.activeScene === 'upload'">
      <strong>已上传的凭证</strong>
      <EliUpload :model-value="files" disabled media-type="image" @preview="file => state.notice = file.name" />
      <output>{{ state.notice ? `点击了${state.notice}` : '点击缩略图查看原图' }}</output>
    </template>
    <template v-else>
      <template v-if="state.activeScene === 'proofs'">
        <strong>运单 YD-1206</strong>
        <div class="proofs">
          <button v-for="(item, i) in proofs" :key="item.alt" type="button" @click="open(i)">
            <EliImage :src="item.src" alt="" width="100%" height="auto" :radius="6" />
            {{ item.alt }}
          </button>
        </div>
        <small>点击凭证查看大图，双击放大后可拖动查看细节。</small>
      </template>
      <template v-else>
        <button type="button" @click="open(0)">{{ state.emptyGallery ? '预览空列表' : '预览损坏的图片' }}</button>
        <small v-if="state.emptyGallery">没有图片时仍可关闭预览。</small>
        <small v-else>损坏的图片重试后仍会失败，可切换到下一张继续查看。</small>
      </template>
      <EliImagePreview v-model:show="state.show" v-model:index="state.index" :images="images" :loop="state.loop" />
    </template>
  </section>
</template>
<script setup>
import { computed, watch } from 'vue'
import { EliImage, EliImagePreview, EliUpload } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
function proof(alt, color, value, id) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="480" viewBox="0 0 360 480">
    <rect width="360" height="480" fill="#edf1f5"/><rect x="16" y="16" width="328" height="448" rx="8" fill="white"/>
    <path fill="${color}" d="M16 16H344V110H16Z"/>
    <g font-family="sans-serif" fill="#243449"><text x="36" y="78" font-size="36" fill="white" font-weight="bold">${alt}</text>
    <text x="36" y="157" font-size="20">单号 YD-1206-0${id}</text><text x="36" y="204" font-size="20">路线 太原 → 晋中</text>
    <path stroke="#d9e1e8" stroke-dasharray="6 4" d="M36 232H324M36 343H324"/>
    <text x="36" y="301" font-size="36" font-weight="bold" fill="${color}">${value}</text>
    <text x="36" y="410" font-size="17" fill="#64748b">示例凭证</text></g>
    <g stroke="${color}" fill="none" stroke-width="6"><circle cx="280" cy="402" r="33"/><path d="m263 402 12 12 22-25"/></g>
  </svg>`
  return { src: 'data:image/svg+xml,' + encodeURIComponent(svg), alt }
}
const proofs = [proof('发货磅单', '#2860a6', '32.50 吨', 1), proof('收货磅单', '#167667', '32.46 吨', 2), proof('付款凭证', '#9b5423', '¥ 3,246.00', 3)]
const files = proofs.map(item => ({ url: item.src, name: item.alt, type: 'image/svg+xml' }))
const images = computed(() => state.activeScene === 'proofs' ? proofs : state.emptyGallery ? [] : ['data:image/png;base64,AA==', proofs[0]])
function open(index) {
  state.index = index
  state.show = true
}
watch(() => state.activeScene, () => { state.show = false })
</script>
<style scoped src="./example.css"></style>
<style scoped>
.proofs { display: grid; grid-template-columns: repeat(auto-fit, minmax(4.25rem, 1fr)); gap: .625rem; }
.proofs button { padding: 0; cursor: pointer; color: inherit; font-size: .8125rem; line-height: 1.5; }
.proofs .eli-image { aspect-ratio: 3 / 4; margin-bottom: .375rem; }
</style>
