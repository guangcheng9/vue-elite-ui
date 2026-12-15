<template>
  <div
    :class="[bem(), { 'is-inset': inset ?? componentConfig.inset, 'is-borderless': !(border ?? componentConfig.border) }]"
    :style="customStyle" role="group" :aria-label="title"
  >
    <div v-if="$slots.title || title" :class="bem('title')"><slot name="title">{{ title }}</slot></div>
    <div :class="bem('body')"><slot /></div>
  </div>
</template>

<script>
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'

const { name, bem } = createNamespace('cell-group')
export default {
  name,
  props: {
    title: String,
    inset: { type: Boolean, default: undefined },
    border: { type: Boolean, default: undefined },
    customStyle: [String, Object],
  },
  setup() {
    return { bem, componentConfig: useConfig('cellGroup').componentConfig }
  },
}
</script>

<style scoped>
.eli-cell-group { min-width: 0; }
.eli-cell-group__title {
  padding: var(--eli-spacing-md) var(--eli-cell-padding-x) var(--eli-spacing-sm);
  font-size: var(--eli-font-size-md);
  line-height: var(--eli-line-height-md);
  color: var(--eli-color-text-regular);
  overflow-wrap: anywhere;
}
.eli-cell-group.is-inset > .eli-cell-group__body {
  margin-inline: var(--eli-cell-group-inset);
  border-radius: var(--eli-cell-group-radius);
  overflow: hidden;
}
.eli-cell-group.is-inset > .eli-cell-group__title { padding-inline: var(--eli-cell-group-inset); }
.eli-cell-group__body > :deep(.eli-cell:last-child::after),
.eli-cell-group.is-borderless > .eli-cell-group__body > :deep(.eli-cell::after) { display: none; }
</style>
