import { computed, ref, shallowRef, watch } from 'vue'

const point = event => ({ x: event.clientX, y: event.clientY })
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const center = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })
const limit = (offset, overflow) => Math.sign(offset) * Math.min(Math.abs(offset), Math.max(0, overflow / 2))

export function useGestures(maxZoom, step) {
  const stage = shallowRef(null), scale = ref(1), ready = ref(false)
  const x = ref(0), y = ref(0)
  const transform = computed(() => `translate(${x.value}px, ${y.value}px) scale(${scale.value})`)
  const pointers = new Map()
  let width, height, start, tap

  function clear() {
    pointers.clear()
    start = tap = undefined
    scale.value = 1
    x.value = y.value = 0
    ready.value = false
  }
  function loaded(event) {
    width = event.target.naturalWidth
    height = event.target.naturalHeight
    ready.value = !!(width && height)
  }
  // Keep the image point under the fingers anchored as the pinch midpoint moves.
  function zoom(value, from = undefined, to = from) {
    if (!ready.value || !stage.value) return
    const rect = stage.value.getBoundingClientRect()
    const next = Math.min(maxZoom.value, Math.max(1, value))
    const ratio = next / scale.value
    const fit = Math.min(rect.width / width, rect.height / height) * next
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2
    x.value = limit((to?.x ?? cx) - cx + (x.value + cx - (from?.x ?? cx)) * ratio, width * fit - rect.width)
    y.value = limit((to?.y ?? cy) - cy + (y.value + cy - (from?.y ?? cy)) * ratio, height * fit - rect.height)
    scale.value = next
  }
  watch(maxZoom, () => zoom(scale.value))
  watch(stage, (node, _, cleanup) => {
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => zoom(scale.value))
    observer.observe(node)
    cleanup(() => observer.disconnect())
  })
  function down(event) {
    if (event.button !== 0 || pointers.size >= 2 || event.target.closest?.('button')) return
    event.preventDefault()
    stage.value.setPointerCapture?.(event.pointerId)
    pointers.set(event.pointerId, point(event))
    if (pointers.size === 1) start = point(event)
    else start = tap = undefined
  }
  function move(event) {
    const before = pointers.get(event.pointerId)
    if (!before) return
    const after = point(event)
    pointers.set(event.pointerId, after)
    if (pointers.size === 2) {
      const other = [...pointers.values()].find(p => p !== after)
      const span = distance(before, other)
      if (span) zoom(scale.value * distance(after, other) / span, center(before, other), center(after, other))
    } else if (scale.value > 1) zoom(scale.value, before, after)
  }
  function cancel(event) {
    if (pointers.delete(event.pointerId)) start = tap = undefined
  }
  function up(event) {
    if (!pointers.delete(event.pointerId) || !start) return
    const end = point(event)
    const dx = end.x - start.x, dy = end.y - start.y
    start = undefined
    if (Math.hypot(dx, dy) < 8) {
      if (tap && event.timeStamp - tap.time < 320 && distance(tap, end) < 32) {
        zoom(scale.value > 1 ? 1 : 2, end)
        tap = undefined
      } else tap = { ...end, time: event.timeStamp }
    } else {
      tap = undefined
      if (scale.value === 1 && Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1)
    }
  }
  return { stage, scale, ready, transform, loaded, clear, zoom, down, move, up, cancel }
}
