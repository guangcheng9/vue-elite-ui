import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useConfig } from '../../composables/useConfig.js'

export const feedbackProps = {
  show: Boolean, title: String, cancelText: String, zIndex: Number, customStyle: [String, Object],
  closeOnClickOverlay: { type: Boolean, default: undefined },
}
export const feedbackEvents = ['update:show', 'open', 'close', 'cancel', 'error']

export function useDialogFocus() {
  const panel = ref(null)
  let previous
  const focus = node => node?.focus?.({ preventScroll: true })
  function restore() {
    focus(previous)
    previous = undefined
  }
  watch(panel, node => {
    if (node) {
      previous = typeof document === 'undefined' ? undefined : document.activeElement
      focus(node)
    } else restore()
  }, { flush: 'post' })
  onBeforeUnmount(restore)
  function trap(event) {
    const nodes = [...panel.value.querySelectorAll('button, input, textarea, select, a[href], [tabindex]')]
      .filter(node => node.tabIndex >= 0 && !node.matches(':disabled') && node.getClientRects().length)
    const first = nodes[0], last = nodes.at(-1)
    if (!first || event.target === panel.value || event.target === (event.shiftKey ? first : last)) {
      event.preventDefault()
      const target = (event.shiftKey ? last : first) || panel.value
      target.focus()
    }
  }
  return { panel, focus, trap }
}

export function useFeedback(key, props, emit) {
  const { componentConfig } = useConfig(key)
  const { panel, focus, trap } = useDialogFocus()
  const pending = ref(false)
  const overlay = computed(() => props.closeOnClickOverlay ?? componentConfig.value.closeOnClickOverlay)
  const cancelLabel = computed(() => props.cancelText ?? componentConfig.value.cancelText)
  let controller, closing = false
  function invalidate() {
    controller?.abort()
    controller = undefined
    pending.value = false
  }
  watch(() => props.show, invalidate, { flush: 'sync' })
  onBeforeUnmount(invalidate)

  function finish(event, ...args) {
    // Prevent another action before the parent applies the controlled show update.
    closing = true
    emit('update:show', false)
    emit(event, ...args)
    nextTick(() => { closing = false })
  }
  function cancel(reason) {
    if (!props.show || closing) return
    if (pending.value || (reason === 'overlay' && !overlay.value)) {
      // Clicking the non-focusable overlay can leave focus on the document body.
      if (reason === 'overlay') focus(panel.value)
      return
    }
    finish('cancel', reason)
  }
  async function run(guard, event, ...args) {
    if (!props.show || closing || pending.value) return
    if (guard) {
      controller = new AbortController()
      const { signal } = controller
      pending.value = true
      // The initiating button becomes disabled while waiting. Keep keyboard focus in the dialog.
      focus(panel.value)
      try {
        const result = await guard(...args, { signal })
        if (signal.aborted || result === false) return
      } catch (error) {
        if (!signal.aborted) emit('error', error, ...args)
        return
      } finally {
        if (!signal.aborted) {
          pending.value = false
          controller = undefined
        }
      }
    }
    if (props.show) finish(event, ...args)
  }
  return { panel, pending, overlay, cancelLabel, componentConfig, cancel, run, trap }
}
