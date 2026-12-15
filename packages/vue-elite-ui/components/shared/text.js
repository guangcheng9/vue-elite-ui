import { computed, nextTick, ref } from 'vue'
import { useConfig } from '../../composables/useConfig.js'
import './text.css'

export const textProps = {
  modelValue: { type: String, default: '' },
  placeholder: String,
  maxlength: { type: [Number, String], validator: value => /^\d+$/.test(String(value)) },
  readonly: { type: Boolean, default: undefined },
  disabled: { type: Boolean, default: undefined },
  customStyle: [String, Object],
}
export const textEvents = ['update:modelValue', 'change', 'focus', 'blur']

// Read attrs during render so listener and accessibility updates follow the actual field.
export function fieldAttrs({ class: rootClass, style, value, ...native }) {
  return native
}

export function useTextField(key, props, { emit, expose }) {
  const { componentConfig } = useConfig(key)
  const field = ref(null)
  const disabled = computed(() => props.disabled ?? componentConfig.value.disabled)
  const readonly = computed(() => props.readonly ?? componentConfig.value.readonly)
  const focus = () => field.value?.focus()
  const blur = () => field.value?.blur()
  expose({ focus, blur })

  // Vue's native v-model buffers composition. Some keyboards also deliver a final
  // input in the same tick as compositionend, before the parent echoes the value.
  let pending
  const text = computed({
    get: () => props.modelValue ?? '',
    set(value) {
      if (disabled.value || readonly.value || value === (pending ?? text.value)) return
      pending = value
      emit('update:modelValue', value)
      nextTick(() => { pending = undefined })
    },
  })
  function change(event) {
    if (!disabled.value && !readonly.value) emit('change', event.target.value, event)
  }
  return { field, text, focus, disabled, readonly, change, componentConfig, fieldAttrs }
}
