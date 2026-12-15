<template>
  <div :class="bem()" :aria-busy="loading" :style="customStyle">
    <div v-if="loading" :class="[bem('placeholder'), { 'is-animated': animated ?? componentConfig.animated }]" aria-hidden="true" inert>
      <slot name="template">
        <div :class="bem('layout')">
          <span v-if="avatar" :class="[bem('avatar'), { 'is-round': avatarShape === 'round' }]"
            :style="sizeStyle(avatarSize)" />
          <div v-if="title || count" :class="bem('body')">
            <span v-if="title" :class="bem('title')" :style="sizeStyle(titleWidth)" />
            <span v-for="index in count" :key="index" :class="bem('row')" :style="{ width: widthAt(index) }" />
          </div>
        </div>
      </slot>
    </div>
    <slot v-else />
  </div>
</template>

<script>
import { computed } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { addUnit } from '../../utils/platform.js'
import { oneOf } from '../../utils/validator.js'

const { name, bem } = createNamespace('skeleton')
const sizeStyle = value => value == null || value === '' ? undefined : { width: addUnit(value) }
const validRows = n => Number.isInteger(n) && n >= 0 && n <= 100
export default {
  name,
  props: {
    loading: { type: Boolean, default: true },
    animated: { type: Boolean, default: undefined },
    avatar: Boolean,
    avatarShape: { type: String, default: 'round', validator: oneOf(['round', 'square']) },
    avatarSize: [String, Number],
    title: Boolean,
    titleWidth: [String, Number],
    rows: { type: Number, validator: validRows },
    rowWidth: [String, Number, Array],
    customStyle: [String, Object],
  },
  setup(props) {
    const { componentConfig } = useConfig('skeleton')
    const count = computed(() => {
      const rows = props.rows ?? componentConfig.value.rows
      return validRows(rows) ? rows : 3
    })
    function widthAt(index) {
      const width = Array.isArray(props.rowWidth) ? props.rowWidth[index - 1] : props.rowWidth
      if (typeof width === 'number' && Number.isFinite(width) && width >= 0) return addUnit(width)
      if (typeof width === 'string' && width.trim()) return addUnit(width.trim())
      return index === count.value && index > 1 ? '60%' : '100%'
    }
    return { bem, sizeStyle, componentConfig, count, widthAt }
  },
}
</script>

<style scoped>
.eli-skeleton { min-width: 0; }
.eli-skeleton__placeholder { pointer-events: none; }
.eli-skeleton__layout { display: flex; align-items: flex-start; gap: var(--eli-spacing-md); }
.eli-skeleton__body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--eli-skeleton-gap); }
.eli-skeleton__avatar, .eli-skeleton__title, .eli-skeleton__row {
  max-width: 100%;
  border-radius: var(--eli-radius-sm);
  background: var(--eli-skeleton-bg);
}
.eli-skeleton__avatar { width: var(--eli-skeleton-avatar-size); aspect-ratio: 1; }
.eli-skeleton__avatar.is-round { border-radius: 50%; }
.eli-skeleton__title { width: 40%; height: var(--eli-skeleton-title-height); }
.eli-skeleton__row { height: var(--eli-skeleton-row-height); }
@media (prefers-reduced-motion: no-preference) {
  .eli-skeleton__placeholder.is-animated { animation: eli-skeleton-pulse 1.4s ease-in-out infinite alternate; }
}
@keyframes eli-skeleton-pulse { to { opacity: .45; } }
</style>
