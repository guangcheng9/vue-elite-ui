<template>
  <div ref="root" :class="[bem(), { 'is-error': message }]" :style="customStyle" role="group" tabindex="-1"
    :aria-label="label" :aria-describedby="attrs['aria-describedby']" :aria-invalid="attrs['aria-invalid']">
    <div v-if="label" :class="bem('label')">
      {{ label }}<span v-if="isRequired" aria-hidden="true">*</span>
    </div>
    <div ref="control" :class="bem('control')"><slot :attrs="attrs" :error="message" /></div>
    <div v-if="message" :id="errorId" :class="bem('error')" role="alert">{{ message }}</div>
  </div>
</template>

<script>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { formKey } from '../eli-form/validation.js'

const { name, bem } = createNamespace('form-item')
let sequence = 0
export default {
  name,
  props: {
    name: String, label: String, error: String,
    required: { type: Boolean, default: undefined },
    customStyle: [String, Object],
  },
  setup(props) {
    const { componentConfig } = useConfig('formItem')
    const form = inject(formKey, null)
    const root = ref(null), control = ref(null), errorId = ref()
    const ruleError = ref('')
    const message = computed(() => props.error || ruleError.value)
    const rules = computed(() => {
      const value = form?.props.rules?.[props.name]
      return value ? [].concat(value) : []
    })
    const isRequired = computed(() => rules.value.some(rule => rule.required) || (props.required ?? componentConfig.value.required))
    const attrs = computed(() => ({
      'aria-label': props.label,
      'aria-required': isRequired.value || undefined,
      'aria-invalid': message.value ? true : undefined,
      'aria-describedby': message.value ? errorId.value : undefined,
    }))
    function focus() {
      const target = control.value.querySelector?.('input:enabled:not([hidden]):not([type="hidden"]), textarea:enabled, select:enabled, button:enabled, [tabindex="0"]')
      ;(target || root.value).focus({ preventScroll: true })
      root.value.scrollIntoView?.({ block: 'nearest' })
    }
    let unregister
    onMounted(() => {
      // Create client-only IDs after hydration, including on Vue versions without useId().
      errorId.value = `eli-form-error-${++sequence}`
      unregister = form?.register({
        get name() { return props.name },
        get label() { return props.label },
        get required() { return isRequired.value },
        get rules() { return rules.value },
        get error() { return props.error },
        get element() { return root.value },
        setError(value) { ruleError.value = value }, focus,
      })
    })
    onBeforeUnmount(() => unregister?.())
    if (form) {
      watch([() => props.name, () => props.error, isRequired], () => {
        form.invalidate()
        ruleError.value = ''
      })
      watch([() => form.props.model[props.name], rules], () => { ruleError.value = '' }, { deep: true })
    }
    return { bem, root, control, errorId, attrs, isRequired, message }
  },
}
</script>

<style scoped>
.eli-form-item { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--eli-form-item-gap); font-size: var(--eli-font-size-md); color: var(--eli-color-text-primary); overflow-wrap: anywhere; }
.eli-form-item__label { font-weight: 500; line-height: 1.5; }
.eli-form-item__label span { margin-inline-start: .25rem; }
.eli-form-item__label span, .eli-form-item__error { color: var(--eli-form-error-color, var(--eli-color-danger-dark)); }
.eli-form-item__error { font-size: var(--eli-font-size-sm); line-height: 1.5; }
.eli-form-item__control { min-width: 0; }
.eli-form-item:focus-visible { outline: .125rem solid var(--eli-color-primary); outline-offset: .125rem; }
</style>
