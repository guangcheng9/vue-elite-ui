<template>
  <div ref="root" :class="[bem(), { 'is-pulling': state === 'pulling' }]" :style="customStyle"
    :tabindex="isDisabled ? undefined : 0" role="region" :aria-label="label" :aria-busy="state === 'loading'"
    @pointerdown="pointerDown" @pointermove="pointerMove" @pointerup="pointerUp" @pointercancel="pointerCancel"
    @lostpointercapture="pointerCancel" @touchstart.passive="touchStart" @touchmove="touchMove"
    @touchend="touchEnd" @touchcancel="cancel" @keydown="keydown">
    <div :class="bem('indicator')" :style="indicatorStyle" :aria-hidden="state === 'idle'" :inert="state === 'idle'">
      <div role="status" aria-live="polite">
        <slot name="indicator" :state="state" :distance="distance" :refresh="run">
          <button v-if="state === 'error'" type="button" :disabled="isDisabled" @click="run">刷新失败，重试</button>
          <span v-else>{{ message }}</span>
        </slot>
      </div>
    </div>
    <slot :refresh="run" :state="state" />
  </div>
</template>

<script>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'

const { name, bem } = createNamespace('pull-refresh')
const finite = (value, minimum, fallback) => Number.isFinite(value) && value >= minimum ? value : fallback
export default {
  name,
  props: {
    refresh: { type: Function, required: true },
    threshold: { type: Number, validator: value => typeof value === 'number' && Number.isFinite(value) && value >= 1 },
    successDuration: { type: Number, validator: value => typeof value === 'number' && Number.isFinite(value) && value >= 0 },
    disabled: { type: Boolean, default: undefined }, label: { type: String, default: '下拉刷新，按回车或空格刷新' },
    customStyle: [String, Object],
  },
  emits: ['refresh', 'success', 'error', 'state-change'],
  setup(props, { emit, expose }) {
    const { componentConfig } = useConfig('pullRefresh')
    const root = ref(null), state = ref('idle'), distance = ref(0)
    const threshold = computed(() => finite(props.threshold ?? componentConfig.value.threshold, 1, 64))
    const duration = computed(() => finite(props.successDuration ?? componentConfig.value.successDuration, 0, 600))
    const isDisabled = computed(() => props.disabled ?? componentConfig.value.disabled)
    const indicatorStyle = computed(() => ({
      height: state.value === 'idle' || state.value === 'pulling' ? `${distance.value}px` : 'var(--eli-pull-refresh-height)',
    }))
    const message = computed(() => ({ idle: '', pulling: distance.value >= threshold.value ? '释放刷新' : '下拉刷新',
      loading: '正在刷新…', success: '刷新成功' }[state.value]))
    let gesture, controller, timer
    function change(next) {
      if (state.value === next) return
      state.value = next
      emit('state-change', next)
    }
    function atTop(target) {
      if (typeof document === 'undefined') return true
      let node = target
      while (node && node !== document.body) {
        if (/(auto|scroll|overlay)/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight) return node.scrollTop <= 0
        node = node.parentElement
      }
      return (document.scrollingElement?.scrollTop ?? window.scrollY) <= 0
    }
    function begin(point, target, id, touch = false) {
      if (gesture) { cancel(); return }
      if (isDisabled.value || !['idle', 'error'].includes(state.value) || !atTop(target)
        || target.closest?.('button, input, textarea, select, a[href], [contenteditable="true"]')) return
      gesture = { id, touch, x: point.clientX, y: point.clientY, target, axis: '', previous: state.value }
    }
    function drag(point, event) {
      if (!gesture) return
      const dx = point.clientX - gesture.x, dy = point.clientY - gesture.y
      if (!gesture.axis && Math.hypot(dx, dy) >= 8) gesture.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
      if (gesture.axis === 'x' || dy < 0 || !atTop(gesture.target)) { cancel(); return }
      if (gesture.axis !== 'y') return
      if (event.cancelable !== false) event.preventDefault()
      distance.value = Math.min(threshold.value * 1.75, dy)
      change('pulling')
    }
    function end() {
      if (state.value === 'pulling' && distance.value >= threshold.value && atTop(gesture.target)) return run()
      cancel()
    }
    function cancel() {
      const previous = gesture?.previous
      gesture = undefined
      if (state.value === 'pulling') {
        distance.value = 0
        change(previous ?? 'idle')
      }
    }
    function pointerDown(event) {
      if (event.pointerType !== 'touch' && event.button === 0 && event.isPrimary !== false) begin(event, event.target, event.pointerId)
    }
    function pointerMove(event) {
      if (!gesture || gesture.touch || gesture.id !== event.pointerId) return
      drag(event, event)
      if (gesture?.axis === 'y') root.value?.setPointerCapture?.(event.pointerId)
    }
    function pointerUp(event) { if (gesture && !gesture.touch && gesture.id === event.pointerId) end() }
    function pointerCancel(event) { if (gesture && !gesture.touch && gesture.id === event.pointerId) cancel() }
    function touchStart(event) {
      if (event.touches.length !== 1) return cancel()
      const point = event.touches[0]
      begin(point, event.target, point.identifier, true)
    }
    function touchMove(event) {
      if (!gesture?.touch) return
      if (event.touches.length !== 1) return cancel()
      drag(event.touches[0], event)
    }
    function touchEnd(event) { if (gesture?.touch && !event.touches.length) end() }
    async function run() {
      if (isDisabled.value || state.value === 'loading') return
      gesture = undefined
      clearTimeout(timer)
      controller?.abort()
      const current = new AbortController()
      controller = current
      const { signal } = current
      distance.value = 0
      change('loading')
      const context = { signal }
      emit('refresh', context)
      try {
        await props.refresh(context)
        if (signal.aborted) return
        change('success')
        emit('success')
        timer = setTimeout(() => {
          if (!signal.aborted) { distance.value = 0; change('idle') }
        }, duration.value)
      } catch (error) {
        if (signal.aborted) return
        change('error')
        emit('error', error)
      }
    }
    function reset() {
      controller?.abort()
      clearTimeout(timer)
      gesture = undefined
      distance.value = 0
      change('idle')
    }
    function keydown(event) {
      if (isDisabled.value || event.target !== root.value || !['Enter', ' '].includes(event.key) || event.repeat) return
      event.preventDefault()
      run()
    }
    watch(isDisabled, value => { if (value) reset() }, { flush: 'sync' })
    onBeforeUnmount(() => { controller?.abort(); clearTimeout(timer) })
    expose({ refresh: run, reset })
    return { bem, root, state, distance, isDisabled, indicatorStyle, message, run, pointerDown, pointerMove, pointerUp, pointerCancel,
      touchStart, touchMove, touchEnd, cancel, keydown }
  },
}
</script>

<style scoped>
.eli-pull-refresh { min-width: 0; color: var(--eli-color-text-primary); }
.eli-pull-refresh__indicator { display: grid; place-items: center; overflow: hidden; font-size: var(--eli-font-size-sm); color: var(--eli-color-text-regular); transition: height .2s ease; }
.eli-pull-refresh__indicator button { min-height: 2.75rem; border: 0; padding: .5rem; background: transparent; color: var(--eli-color-danger-dark); font: inherit; cursor: pointer; }
.eli-pull-refresh.is-pulling .eli-pull-refresh__indicator { transition: none; user-select: none; }
.eli-pull-refresh:focus-visible { outline: .125rem solid var(--eli-color-primary); outline-offset: -.125rem; }
@media (prefers-reduced-motion: reduce) { .eli-pull-refresh__indicator { transition: none; } }
</style>
