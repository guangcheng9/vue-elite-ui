<template>
  <div ref="root" :class="[bem(), { 'is-dragging': dragging }]" :style="customStyle" :tabindex="isDisabled ? undefined : 0"
    role="group" :aria-label="label" @pointerdown="down" @pointermove="move" @pointerup="up"
    @pointercancel="cancel" @lostpointercapture="cancel" @keydown="keydown" @click.capture="click">
    <div ref="left" :class="[bem('actions'), bem('actions', 'left')]" :aria-hidden="side !== 'left'" :inert="side !== 'left'">
      <slot name="left" :close="close" />
    </div>
    <div ref="right" :class="[bem('actions'), bem('actions', 'right')]" :aria-hidden="side !== 'right'" :inert="side !== 'right'">
      <slot name="right" :close="close" />
    </div>
    <div ref="content" :class="bem('content')" :style="{ transform: `translateX(${offset}px)` }">
      <slot :open="open" :close="close" :side="side" />
    </div>
  </div>
</template>

<script>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { useOutsideClick } from '../shared/outside-click.js'
import { activateSwipeCell, deactivateSwipeCell } from '../shared/swipe-cell.js'

const { name, bem } = createNamespace('swipe-cell')
export default {
  name,
  props: {
    label: { type: String, default: '滑动操作项，左右方向键展开操作' },
    disabled: { type: Boolean, default: undefined }, closeOnClickOutside: { type: Boolean, default: undefined },
    customStyle: [String, Object],
  },
  emits: ['open', 'close', 'click'],
  setup(props, { emit, expose, slots }) {
    const { componentConfig } = useConfig('swipeCell')
    const root = ref(null), content = ref(null), left = ref(null), right = ref(null)
    const offset = ref(0), side = ref(''), dragging = ref(false)
    const isDisabled = computed(() => props.disabled ?? componentConfig.value.disabled)
    const token = {}, widths = { left: 0, right: 0 }
    let start, suppressClick = false
    function measure() {
      for (const [key, element] of [['left', left.value], ['right', right.value]]) {
        widths[key] = slots[key] ? Math.min(element?.getBoundingClientRect?.().width || 0, root.value?.clientWidth || Infinity) : 0
      }
      if (side.value && !dragging.value) {
        if (!widths[side.value]) close('resize')
        else offset.value = (side.value === 'left' ? 1 : -1) * widths[side.value]
      }
    }
    onMounted(measure)
    watch([root, left, right], (_, __, cleanup) => {
      if (!root.value || typeof ResizeObserver === 'undefined') return
      const observer = new ResizeObserver(measure)
      for (const node of [root.value, left.value, right.value]) if (node) observer.observe(node)
      cleanup(() => observer.disconnect())
    }, { flush: 'post' })
    function close(reason = 'programmatic') {
      const previous = side.value
      const active = typeof document === 'undefined' ? undefined : document.activeElement
      if (left.value?.contains?.(active) || right.value?.contains?.(active)) root.value?.focus?.({ preventScroll: true })
      start = undefined
      dragging.value = false
      side.value = ''
      offset.value = 0
      deactivateSwipeCell(token)
      if (previous) emit('close', previous, reason)
    }
    function open(target = 'right') {
      if (isDisabled.value || !['left', 'right'].includes(target)) return
      measure()
      if (!widths[target]) return
      const previous = side.value
      activateSwipeCell(token, () => close('another'))
      start = undefined
      dragging.value = false
      side.value = target
      offset.value = (target === 'left' ? 1 : -1) * widths[target]
      if (previous !== target) emit('open', target)
    }
    function down(event) {
      suppressClick = false
      if (start) { cancel(); return }
      if (isDisabled.value || event.button !== 0 || event.isPrimary === false || !content.value?.contains(event.target)
        || event.target.closest?.('button, input, textarea, select, a[href], [contenteditable="true"]')) return
      measure()
      start = { id: event.pointerId, x: event.clientX, y: event.clientY, offset: offset.value, axis: '' }
    }
    function move(event) {
      if (event.pointerId !== start?.id) return
      const dx = event.clientX - start.x, dy = event.clientY - start.y
      if (!start.axis && Math.hypot(dx, dy) >= 8) start.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (start.axis === 'y') { start = undefined; return }
      if (start.axis !== 'x') return
      event.preventDefault()
      root.value?.setPointerCapture?.(event.pointerId)
      dragging.value = true
      offset.value = Math.max(-widths.right, Math.min(widths.left, start.offset + dx))
    }
    function up(event) {
      if (event.pointerId !== start?.id) return
      const moved = dragging.value
      start = undefined
      dragging.value = false
      if (!moved) return
      suppressClick = true
      const target = offset.value > 0 ? 'left' : 'right'
      if (widths[target] && Math.abs(offset.value) >= Math.min(40, widths[target] / 2)) open(target)
      else close('gesture')
    }
    function cancel(event) {
      if (!start || event && event.pointerId !== start.id) return
      // Touch devices transfer implicit capture from the original child to the root.
      if (event?.type === 'lostpointercapture' && event.target !== root.value) return
      offset.value = start.offset
      start = undefined
      dragging.value = false
    }
    function click(event) {
      if (suppressClick && event.detail !== 0 && (event.target === root.value || content.value?.contains(event.target))) {
        suppressClick = false
        event.preventDefault()
        event.stopPropagation()
      } else if (content.value?.contains(event.target)) {
        if (side.value) { event.preventDefault(); event.stopPropagation(); close('content') }
        else emit('click', event)
      }
    }
    function keydown(event) {
      if (event.key === 'Escape' && side.value) {
        event.preventDefault()
        event.stopPropagation()
        close('escape')
      } else if (event.target === root.value && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault()
        open(event.key === 'ArrowLeft' ? 'right' : 'left')
      }
    }
    watch(isDisabled, value => { if (value) close('disabled') }, { flush: 'sync' })
    useOutsideClick(root, () => !!side.value && (props.closeOnClickOutside ?? componentConfig.value.closeOnClickOutside), () => close('outside'))
    onBeforeUnmount(() => deactivateSwipeCell(token))
    expose({ open, close: () => close() })
    return { bem, root, content, left, right, offset, side, dragging, isDisabled, down, move, up, cancel, click, keydown,
      open, close: () => close() }
  },
}
</script>

<style scoped>
.eli-swipe-cell { position: relative; min-width: 0; overflow: hidden; touch-action: pan-y pinch-zoom; background: var(--eli-color-bg-card); }
.eli-swipe-cell__actions { position: absolute; inset-block: 0; display: flex; align-items: stretch; width: max-content; max-width: 100%; overflow: auto; }
.eli-swipe-cell__actions--left { left: 0; }
.eli-swipe-cell__actions--right { right: 0; }
.eli-swipe-cell__content { position: relative; min-width: 0; background: var(--eli-color-bg-card); transition: transform var(--eli-swipe-cell-duration) ease; }
.eli-swipe-cell.is-dragging .eli-swipe-cell__content { transition: none; user-select: none; }
.eli-swipe-cell:focus-visible, .eli-swipe-cell :deep(button:focus-visible) { outline: .125rem solid var(--eli-color-primary); outline-offset: -.125rem; }
@media (prefers-reduced-motion: reduce) { .eli-swipe-cell__content { transition: none; } }
</style>
