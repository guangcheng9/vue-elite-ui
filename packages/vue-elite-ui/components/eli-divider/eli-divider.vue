<template>
  <div
    :class="[bem(), vertical ? bem('', 'vertical') : bem('', contentPosition ?? componentConfig.contentPosition),
      { 'is-dashed': dashed ?? componentConfig.dashed }]"
    :style="[lineStyle, customStyle]"
    :role="vertical || !($slots.default || hasText) ? 'separator' : undefined"
    :aria-orientation="vertical ? 'vertical' : undefined"
  >
    <span v-if="!vertical && ($slots.default || hasText)" :class="bem('content')"><slot>{{ text }}</slot></span>
  </div>
</template>

<script>
import { computed } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { useConfig } from '../../composables/useConfig.js'
import { addUnit } from '../../utils/platform.js'
import { oneOf } from '../../utils/validator.js'

const { name, bem } = createNamespace('divider')
export default {
  name,
  props: {
    vertical: Boolean,
    dashed: { type: Boolean, default: undefined },
    text: [String, Number],
    contentPosition: { type: String, validator: oneOf(['left', 'center', 'right']) },
    color: String,
    margin: [String, Number],
    customStyle: [String, Object],
  },
  setup(props) {
    const { componentConfig } = useConfig('divider')
    const hasText = computed(() => props.text != null && props.text !== '')
    const lineStyle = computed(() => ({
      '--eli-divider-color': props.color,
      '--eli-divider-margin': addUnit(props.margin) || undefined,
    }))
    return { bem, componentConfig, hasText, lineStyle }
  },
}
</script>

<style scoped>
.eli-divider {
  display: flex;
  align-items: center;
  min-width: 0;
  margin-block: var(--eli-divider-margin, var(--eli-spacing-lg));
  color: var(--eli-color-text-regular);
  font-size: var(--eli-font-size-sm);
  line-height: var(--eli-line-height-md);
  --eli-divider-style: solid;
}
.eli-divider.is-dashed { --eli-divider-style: dashed; }
.eli-divider:not(.eli-divider--vertical)::before, .eli-divider:not(:empty)::after {
  content: '';
  flex: 1;
  min-width: 6%;
  border-top: 1px var(--eli-divider-style) var(--eli-divider-color, var(--eli-color-border));
}
.eli-divider__content {
  min-width: 0;
  margin-inline: var(--eli-spacing-md);
  text-align: center;
  overflow-wrap: anywhere;
}
.eli-divider--left:not(:empty)::before, .eli-divider--right:not(:empty)::after { flex-grow: .2; }
.eli-divider--vertical {
  display: inline-block;
  vertical-align: middle;
  flex: none;
  height: var(--eli-divider-vertical-height);
  margin: 0 var(--eli-divider-margin, var(--eli-spacing-sm));
  border-inline-start: 1px var(--eli-divider-style) var(--eli-divider-color, var(--eli-color-border));
}
</style>
