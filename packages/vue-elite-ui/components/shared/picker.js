import { computed, ref, watch } from 'vue'

export const pickerProps = {
  show: { type: Boolean, default: undefined },
  disabled: { type: Boolean, default: undefined },
  title: String,
  placeholder: String,
  customStyle: [String, Object],
}
export const pickerEvents = ['update:modelValue', 'update:show', 'confirm', 'cancel', 'change', 'error']

export function usePicker(options, emit) {
  const internal = ref(false)
  const visible = computed(() => !options.value.disabled && (options.value.show ?? internal.value))
  function toggle(show) {
    if (options.value.show === undefined) internal.value = show
    emit('update:show', show)
  }
  watch(() => options.value.disabled, disabled => {
    if (disabled && (internal.value || options.value.show)) toggle(false)
  })
  function open() { if (!options.value.disabled && !visible.value) toggle(true) }
  function cancel() {
    if (!visible.value) return
    toggle(false)
    emit('cancel')
  }
  function commit(value, detail) {
    if (!visible.value) return
    emit('update:modelValue', value)
    emit('change', value, detail)
    emit('confirm', value, detail)
    toggle(false)
  }
  return { visible, open, cancel, commit }
}
