<template>
  <form :class="bem()" :style="customStyle" novalidate @submit.prevent="submit">
    <slot />
  </form>
</template>

<script>
import { nextTick, onBeforeUnmount, provide, watch } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { formKey, validateField } from './validation.js'

const { name, bem } = createNamespace('form')
export default {
  name,
  props: {
    model: { type: Object, required: true },
    rules: { type: Object, default: () => ({}) },
    focusOnError: { type: Boolean, default: undefined },
    customStyle: [String, Object],
  },
  emits: ['submit', 'failed'],
  setup(props, { emit, expose }) {
    const { componentConfig } = useConfig('form')
    const fields = new Set()
    let revision = 0
    let submitting = false
    function invalidate() {
      revision++
      submitting = false
    }
    function register(field) {
      invalidate()
      fields.add(field)
      return () => {
        fields.delete(field)
        invalidate()
      }
    }
    provide(formKey, { props, register, invalidate })
    watch([() => props.model, () => props.rules], invalidate, { deep: true, flush: 'sync' })
    onBeforeUnmount(invalidate)

    function clearValidate(name) {
      invalidate()
      for (const field of fields) {
        if (name == null || name === field.name) field.setError('')
      }
    }
    async function run(submit) {
      if (submitting) return false
      submitting = submit
      const current = ++revision
      try {
        // Keyed fields can be reordered without remounting. Use the current document order.
        const active = [...fields].filter(field => field.name).sort((a, b) => {
          const position = a.element.compareDocumentPosition?.(b.element)
          return position & 2 ? 1 : position & 4 ? -1 : 0
        })
        const results = await Promise.all(active.map(field => validateField(field, props.model)))
        if (current !== revision) return false
        const errors = []
        let first
        for (const [i, field] of active.entries()) {
          const message = results[i]
          field.setError(field.error ? '' : message)
          if (message) {
            first ||= field
            errors.push({ name: field.name, message })
          }
        }
        if (first) {
          await nextTick()
          if (current !== revision) return false
          if (props.focusOnError ?? componentConfig.value.focusOnError) first.focus()
          if (current !== revision) return false
          if (submit) emit('failed', errors)
          return false
        }
        if (submit) emit('submit', props.model)
        return true
      } finally {
        if (current === revision) submitting = false
      }
    }
    expose({ validate: () => run(false), clearValidate })
    return { bem, submit: () => run(true) }
  },
}
</script>

<style scoped>
.eli-form { display: flex; flex-direction: column; gap: var(--eli-form-gap); min-width: 0; }
</style>
