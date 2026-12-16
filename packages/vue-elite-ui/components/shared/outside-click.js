import { watch } from 'vue'

export function useOutsideClick(root, enabled, close) {
  watch(enabled, (listen, _, cleanup) => {
    if (!listen || typeof document === 'undefined') return
    function outside(event) {
      if (!root.value?.contains(event.target)) close('outside')
    }
    document.addEventListener('click', outside, true)
    cleanup(() => document.removeEventListener('click', outside, true))
  })
}
