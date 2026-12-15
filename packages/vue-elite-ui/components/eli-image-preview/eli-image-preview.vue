<template>
  <section v-if="show" ref="panel" :class="bem()" :style="[{ zIndex }, customStyle]" role="dialog" aria-modal="true"
    aria-label="图片预览" tabindex="-1" @keydown="keydown" @wheel.prevent>
    <div :class="bem('header')">
      <span aria-live="polite" aria-atomic="true">{{ count ? `${page + 1} / ${count}` : '暂无图片' }}</span>
      <button type="button" aria-label="关闭预览" @click="close">×</button>
    </div>
    <div v-if="count" ref="stage" :class="bem('stage')" @pointerdown="down" @pointermove="move" @pointerup="up"
      @pointercancel="cancel" @lostpointercapture="cancel">
      <EliImage :key="page" :src="current.src" :alt="current.alt" width="100%" height="100%" fit="contain"
        :lazy="false" :custom-style="{ transform }" @load="loaded">
        <template #error="{ retry }">
          <button type="button" :class="bem('retry')" @click="focus(panel); retry()">加载失败，点击重试</button>
        </template>
      </EliImage>
    </div>
    <div v-if="count" :class="bem('toolbar')">
      <button v-if="count > 1" type="button" aria-label="上一张" :aria-disabled="!looping && page === 0" @click="step(-1)">‹</button>
      <button type="button" aria-label="缩小" :aria-disabled="scale === 1" @click="zoom(scale - 0.5)">−</button>
      <button type="button" :class="bem('reset')" aria-label="复位" :aria-disabled="scale === 1" @click="zoom(1)">{{ Math.round(scale * 100) }}%</button>
      <button type="button" aria-label="放大" :aria-disabled="!ready || scale >= maximum" @click="zoom(scale + 0.5)">+</button>
      <button v-if="count > 1" type="button" aria-label="下一张" :aria-disabled="!looping && page === count - 1" @click="step(1)">›</button>
    </div>
  </section>
</template>

<script>
import { computed, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { useDialogFocus } from '../shared/feedback.js'
import EliImage from '../eli-image/eli-image.vue'
import { useGestures } from './useGestures.js'

const { name, bem } = createNamespace('image-preview')
export default {
  name, components: { EliImage },
  props: {
    show: Boolean, images: { type: Array, default: () => [] }, index: Number,
    loop: { type: Boolean, default: undefined }, maxZoom: { type: Number, validator: n => typeof n === 'number' && Number.isFinite(n) && n >= 1 },
    zIndex: Number, customStyle: [String, Object],
  },
  emits: ['update:show', 'update:index', 'change'],
  setup(props, { emit }) {
    const { componentConfig } = useConfig('imagePreview')
    const dialog = useDialogFocus()
    const looping = computed(() => props.loop ?? componentConfig.value.loop)
    const maximum = computed(() => {
      const value = props.maxZoom ?? componentConfig.value.maxZoom
      return Number.isFinite(value) ? Math.max(1, value) : 4
    })
    const local = ref(0)
    const count = computed(() => props.images.length)
    const page = computed(() => Math.max(0, Math.min(count.value - 1, Math.trunc(props.index ?? local.value) || 0)))
    const current = computed(() => {
      const item = props.images[page.value]
      return typeof item === 'string' ? { src: item } : /** @type {{ src?: string, alt?: string }} */ (item || {})
    })
    function step(delta) {
      if (count.value < 2) return
      let next = page.value + delta
      if (looping.value) next = (next + count.value) % count.value
      if (next < 0 || next >= count.value) return
      if (props.index === undefined) local.value = next
      emit('update:index', next)
      emit('change', next)
    }
    const gestures = useGestures(maximum, step)
    const source = computed(() => current.value.src?.trim())
    watch([() => props.show, page, source], () => {
      gestures.clear()
      if (props.index === undefined) local.value = page.value
    })
    // Keep focus on persistent navigation buttons. Only recover it if a focused control disappeared.
    watch([page, source, count], () => {
      if (props.show && typeof document !== 'undefined' && document.activeElement === document.body) {
        dialog.focus(dialog.panel.value)
      }
    }, { flush: 'post' })
    const close = () => emit('update:show', false)
    function keydown(event) {
      if (event.key === 'Tab') return dialog.trap(event)
      if (event.ctrlKey || event.altKey || event.metaKey) return
      switch (event.key) {
        case 'Escape': close(); break
        case 'ArrowLeft': step(-1); break
        case 'ArrowRight': step(1); break
        case '+': case '=': gestures.zoom(gestures.scale.value + 0.5); break
        case '-': gestures.zoom(gestures.scale.value - 0.5); break
        case '0': gestures.zoom(1); break
        default: return
      }
      event.preventDefault()
      event.stopPropagation()
    }
    return { bem, ...dialog, ...gestures, looping, maximum, count, page, current, step, close, keydown }
  },
}
</script>

<style scoped>
.eli-image-preview {
  position: fixed; inset: 0; z-index: var(--eli-z-index-popup); display: grid;
  grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr); box-sizing: border-box;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  background: var(--eli-image-preview-bg); color: var(--eli-image-preview-color); outline: none;
  font-size: var(--eli-font-size-md); line-height: 1.5; touch-action: none; overscroll-behavior: contain;
  user-select: none; overflow: hidden;
}
.eli-image-preview__header, .eli-image-preview__toolbar {
  display: flex; align-items: center; justify-content: center; padding: .5rem .25rem; font-variant-numeric: tabular-nums;
}
.eli-image-preview__header { position: relative; min-height: 2.75rem; box-sizing: content-box; }
.eli-image-preview button {
  width: 2.75rem; min-width: 0; height: 2.75rem; border: 0; padding: 0; border-radius: var(--eli-radius-lg);
  background: transparent; color: inherit; font: inherit; font-size: 1.625rem; line-height: 1; cursor: pointer;
}
.eli-image-preview__header button { position: absolute; right: .25rem; }
.eli-image-preview button[aria-disabled='true'] { opacity: .45; cursor: default; }
.eli-image-preview button:focus-visible { outline: .125rem solid currentColor; outline-offset: -.125rem; }
.eli-image-preview__stage { overflow: hidden; }
.eli-image-preview__stage :deep(.eli-image__placeholder) { color: inherit; background: transparent; }
.eli-image-preview .eli-image-preview__retry { width: auto; height: auto; min-height: 2.75rem; padding: .5rem; font-size: inherit; line-height: 1.5; }
.eli-image-preview .eli-image-preview__reset { flex: none; width: 3.5rem; font-size: var(--eli-font-size-md); }
</style>
