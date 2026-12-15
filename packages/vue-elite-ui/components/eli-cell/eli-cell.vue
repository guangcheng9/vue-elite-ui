<template>
  <component
    :is="interactive ? 'button' : 'div'"
    v-bind="$attrs"
    :type="interactive ? 'button' : undefined"
    :disabled="interactive && isDisabled"
    :class="[bem(), { 'is-clickable': interactive, 'is-bordered': border ?? componentConfig.border }]"
    :style="customStyle"
    @click="handleClick"
  >
    <span v-if="$slots.icon" :class="bem('icon')" aria-hidden="true"><slot name="icon" /></span>
    <span v-if="$slots.title || hasContent(title) || $slots.description || hasContent(description)" :class="bem('body')">
      <span v-if="$slots.title || hasContent(title)" :class="bem('title')"><slot name="title">{{ title }}</slot></span>
      <span v-if="$slots.description || hasContent(description)" :class="bem('description')">
        <slot name="description">{{ description }}</slot>
      </span>
    </span>
    <component :is="interactive ? 'span' : 'div'" v-if="$slots.value || $slots.default || hasContent(value)" :class="bem('value')">
      <slot name="value"><slot>{{ value }}</slot></slot>
    </component>
    <svg v-if="isLink" :class="bem('arrow')" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="m6 3 5 5-5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </component>
</template>

<script>
import { computed } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'

const { name, bem } = createNamespace('cell')
const hasContent = value => value != null && value !== ''

export default {
  name,
  inheritAttrs: false,
  props: {
    title: [String, Number],
    description: [String, Number],
    value: [String, Number],
    clickable: Boolean,
    isLink: Boolean,
    disabled: { type: Boolean, default: undefined },
    border: { type: Boolean, default: undefined },
    customStyle: [String, Object],
  },
  emits: ['click'],
  setup(props, { emit }) {
    const { componentConfig } = useConfig('cell')
    const interactive = computed(() => props.clickable || props.isLink)
    const isDisabled = computed(() => props.disabled ?? componentConfig.value.disabled)
    function handleClick(event) {
      if (interactive.value && !isDisabled.value) emit('click', event)
    }
    return { bem, hasContent, componentConfig, interactive, isDisabled, handleClick }
  },
}
</script>

<style scoped>
.eli-cell {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--eli-spacing-sm);
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: var(--eli-cell-min-height);
  margin: 0;
  padding: var(--eli-cell-padding-y) var(--eli-cell-padding-x);
  border: 0;
  border-radius: 0;
  background: var(--eli-color-bg-card);
  color: var(--eli-color-text-primary);
  font: inherit;
  font-size: var(--eli-font-size-md);
  line-height: var(--eli-line-height-md);
  text-align: start;
  white-space: normal;
  overflow-wrap: anywhere;
}
.eli-cell.is-bordered::after {
  content: '';
  position: absolute;
  inset: auto 0 0 var(--eli-cell-padding-x);
  border-bottom: 1px solid var(--eli-color-divider);
  pointer-events: none;
}
.eli-cell.is-clickable { appearance: none; cursor: pointer; }
.eli-cell:enabled:active { background: var(--eli-color-bg-page); }
.eli-cell:focus-visible { outline: .125rem solid var(--eli-color-primary); outline-offset: -.125rem; }
.eli-cell:disabled { cursor: not-allowed; opacity: .5; }
.eli-cell__icon { display: inline-flex; flex: none; color: var(--eli-color-primary); }
.eli-cell__body { display: flex; flex-direction: column; gap: var(--eli-spacing-xs); flex: 1; min-width: 0; }
.eli-cell__description { font-size: var(--eli-font-size-sm); color: var(--eli-color-text-regular); }
.eli-cell__value { min-width: 0; margin-inline-start: auto; text-align: end; color: var(--eli-color-text-regular); }
.eli-cell__body + .eli-cell__value { max-width: 62%; }
.eli-cell__arrow { flex: none; width: 1rem; height: 1rem; color: var(--eli-color-text-secondary); }
</style>
