import { computed, h, ref } from 'vue'
import { useConfig } from '../../composables/useConfig.js'

// Each wrapper declares its own preset table and the small subset of props that
// can be assigned through *Props. Models, request hooks and listeners stay direct.
export function createBusinessComponent({ name, key, base, presets, extra, allowed, methods }) {
  const baseKeys = Object.keys(base.props)
  const listeners = Object.fromEntries(base.emits.map(event => [event, 'on' + event[0].toUpperCase() + event.slice(1)]))
  return {
    name, inheritAttrs: false,
    props: {
      ...base.props, [extra]: Object,
      variant: { type: String, validator: v => Object.hasOwn(presets, v) },
    },
    emits: base.emits,
    setup(props, { attrs, emit, expose, slots }) {
      const { componentConfig } = useConfig(key)
      const baseRef = ref(null)
      const variant = computed(() => props.variant || componentConfig.value.variant)
      const forwarded = computed(() => {
        const config = componentConfig.value
        const preset = presets[variant.value] || {}
        const result = {}
        for (const prop of baseKeys) {
          const pass = allowed.includes(prop) ? props[extra]?.[prop] : undefined
          const value = props[prop] ?? pass ?? preset[prop] ?? config[prop]
          if (value !== undefined) result[prop] = value
        }
        if (props.dataSource !== undefined && props.data === undefined) delete result.data
        if (props.data !== undefined || props.dataSource !== undefined) {
          result.fields = props.fields
          result.transformResponse = props.transformResponse
        }
        return result
      })
      const handlers = Object.fromEntries(Object.entries(listeners).map(([event, on]) => [on, (...args) => emit(event, ...args)]))
      expose(Object.fromEntries(methods.map(method => [method, (...args) => baseRef.value?.[method](...args)])))
      return () => {
        const root = Object.fromEntries(Object.entries(attrs).filter(([key]) =>
          ['id', 'title'].includes(key) || key.startsWith('aria-') || key.startsWith('data-')))
        const cls = base.name.replace('eli-', 'eli-rmb-')
        return h(base, {
          ...root, ...forwarded.value, ...handlers, ref: baseRef,
          class: [cls, `${cls}--${variant.value}`, attrs.class],
          style: [{ '--eli-picker-accent': 'var(--eli-rmb-color-primary)',
            '--eli-picker-highlight': 'var(--eli-rmb-choice-chip-checked-bg)' }, attrs.style, props.customStyle],
        }, slots)
      }
    },
  }
}
