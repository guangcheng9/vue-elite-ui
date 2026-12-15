<template>
  <span :class="[bem(), { 'is-wrapped': !!$slots.default }]" :style="customStyle">
    <slot />
    <span v-if="visible" :class="[bem('mark'), { 'is-dot': dot }]" :style="{ backgroundColor: color }"
      role="img" :aria-label="label ?? (dot ? '有新消息' : String(content))">{{ dot ? '' : text }}</span>
  </span>
</template>

<script>
import { computed } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'

const { name, bem } = createNamespace('badge')
export default {
  name,
  props: {
    content: [Number, String], dot: Boolean, hidden: Boolean, label: String, color: String,
    max: { type: Number, validator: n => typeof n === 'number' && Number.isInteger(n) && n >= 0 },
    showZero: { type: Boolean, default: undefined }, customStyle: [String, Object],
  },
  setup(props) {
    const { componentConfig } = useConfig('badge')
    const visible = computed(() => !props.hidden && (props.dot || (props.content != null && props.content !== '' &&
      (props.content !== 0 || (props.showZero ?? componentConfig.value.showZero)))))
    const text = computed(() => {
      const max = props.max ?? componentConfig.value.max
      return typeof props.content === 'number' && props.content > max ? `${max}+` : props.content
    })
    return { bem, visible, text }
  },
}
</script>

<style scoped>
.eli-badge { position: relative; display: inline-flex; align-items: center; vertical-align: middle; }
.eli-badge__mark {
  display: inline-flex; justify-content: center; align-items: center; box-sizing: border-box;
  min-width: var(--eli-badge-size); min-height: var(--eli-badge-size); padding: 0 .3125rem;
  font-size: var(--eli-font-size-xs); font-weight: 600; line-height: 1.2; font-variant-numeric: tabular-nums;
  white-space: nowrap; border-radius: var(--eli-radius-round); background: var(--eli-badge-bg); color: var(--eli-badge-color); pointer-events: none;
}
.eli-badge__mark.is-dot { padding: 0; min-width: .5rem; min-height: .5rem; }
.eli-badge.is-wrapped > .eli-badge__mark { position: absolute; top: 0; right: 0; transform: translate(50%,-50%); box-shadow: 0 0 0 .125rem var(--eli-color-bg-card); }
</style>
