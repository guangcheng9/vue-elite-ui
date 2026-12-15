<template>
  <section data-eli-example="image">
    <template v-if="state.activeScene === 'crop'">
      <strong>装车现场</strong>
      <EliImage :src="scene" alt="山间公路上的货车" width="100%" height="11rem" :radius="10"
        :fit="state.contain ? 'contain' : 'cover'" :position="!state.contain && state.right ? 'right center' : 'center'" :lazy="state.lazy" />
      <small>{{ state.contain ? '完整显示图片，保留空白。' : '铺满容器，超出部分被裁剪。' }}</small>
      <div class="thumbs">
        <EliImage :src="scene" alt="山路" :width="64" :height="64" :radius="8" position="left" />
        <EliImage :src="scene" alt="货车" :width="64" :height="64" round position="right" />
      </div>
    </template>
    <template v-else>
      <strong>图片加载</strong>
      <EliImage :src="state.recovered ? scene : 'data:image/png;base64,AA=='" alt="装车现场" width="100%" height="10rem" :radius="10">
        <template #loading>读取图片中…</template>
        <template #error="{ retry }">
          <button type="button" class="retry" @click="retry">加载失败，重试原图</button>
        </template>
      </EliImage>
      <button type="button" @click="state.recovered = !state.recovered">{{ state.recovered ? '模拟加载失败' : '切换到备用图' }}</button>
      <small>原图数据已损坏，重试仍会失败。切换到备用图可恢复显示。</small>
    </template>
  </section>
</template>
<script setup>
import { EliImage } from 'vue-elite-ui'
import 'vue-elite-ui/style.css'
const { state } = defineProps({ state: { type: Object, required: true } })
const scene = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="360" viewBox="0 0 720 360">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#79bdde"/><stop offset="1" stop-color="#ffe6be"/></linearGradient></defs>
  <rect width="720" height="360" fill="url(#sky)"/><circle cx="175" cy="100" r="47" fill="#fff5c9"/>
  <path fill="#789fa7" d="M0 160 90 95 206 191 360 68 450 151 580 87 720 196V360H0Z"/>
  <path fill="#487584" d="M0 188 75 136 222 230 300 161 373 208 520 121 720 212V360H0Z"/>
  <path fill="#245564" d="M0 176 225 260 345 223 491 253 720 160V360H0Z"/>
  <path fill="#264358" d="M0 282H720V360H0Z"/><path stroke="#f9deb3" stroke-width="5" stroke-dasharray="64 40" d="M0 328H720"/>
  <path fill="#ee8f40" d="M333 177H532V250H355Z"/><path stroke="#f8bb74" stroke-width="8" d="M372 189V238M408 189V238M444 189V238M480 189V238M516 189V238"/>
  <path fill="#f7f5e8" d="M540 179H600L629 222V266H540Z"/><path fill="#254255" d="M557 191H593L613 222H557Z"/>
  <path stroke="#182e42" stroke-width="16" d="M350 260H624"/>
  <path stroke="#192c3f" stroke-width="14" fill="#dbe3e8" d="M386 272a17 17 0 1 0 .1 0M449 272a17 17 0 1 0 .1 0M584 272a17 17 0 1 0 .1 0"/>
</svg>`)
</script>
<style scoped src="./example.css"></style>
<style scoped>
.thumbs { display: flex; gap: .75rem; flex-wrap: wrap; }
.eli-image { background: var(--eli-color-bg-page); }
.retry { color: var(--eli-color-text-primary); font: inherit; padding: .75rem .25rem; cursor: pointer; }
</style>
