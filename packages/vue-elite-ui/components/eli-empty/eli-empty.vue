<template>
  <div :class="bem()" :style="customStyle">
    <div :class="bem('image')">
      <slot name="image">
        <svg viewBox="0 0 112 84" fill="none" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
          <ellipse cx="56" cy="75" rx="44" ry="5" fill="currentColor" opacity=".09" />
          <path d="M16 48 28 25h54l14 23v21H16z" fill="currentColor" opacity=".13" />
          <g stroke="currentColor" stroke-width="2.5">
            <path d="m16 48 12-23h54l14 23" />
            <rect x="33" y="10" width="46" height="48" rx="4" fill="var(--eli-color-bg-card)" />
            <path d="M43 22h25M43 31h17" opacity=".65" />
            <path d="M16 48h26l5 8h18l5-8h26v18q0 5-5 5H21q-5 0-5-5z" fill="var(--eli-color-bg-page)" />
            <path d="m88 16 5-6m0 12 8-1M20 15l-4-5" stroke="var(--eli-color-primary)" />
          </g>
        </svg>
      </slot>
    </div>
    <div :class="bem('description')" role="status">{{ description ?? componentConfig.description }}</div>
    <slot />
  </div>
</template>

<script>
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
const { name, bem } = createNamespace('empty')
export default {
  name,
  props: { description: String, customStyle: [String, Object] },
  setup() { return { bem, componentConfig: useConfig('empty').componentConfig } },
}
</script>

<style scoped>
.eli-empty { display: flex; flex-direction: column; align-items: center; gap: .75rem; padding: 2rem .75rem; }
.eli-empty__image { display: flex; justify-content: center; width: var(--eli-empty-image-size); max-width: 100%; color: var(--eli-color-text-secondary); }
.eli-empty__image svg { width: 100%; }
.eli-empty__description { font-size: var(--eli-font-size-md); color: var(--eli-color-text-regular); text-align: center; overflow-wrap: anywhere; max-width: 100%; }
</style>
