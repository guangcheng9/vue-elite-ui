<template>
  <div :class="[bem(), $attrs.class, { 'is-disabled': disabled }]" :style="[customStyle, $attrs.style]">
    <div :class="[bem('body'), { 'is-auto': grow }]">
      <textarea ref="field" v-bind="fieldAttrs($attrs)" v-model="text" :class="bem('field')"
        :rows="rows ?? componentConfig.rows" :placeholder="placeholder" :maxlength="maxlength"
        :disabled="disabled" :readonly="readonly" @change="change"
        @focus="$emit('focus', $event)" @blur="$emit('blur', $event)" />
      <!-- The extra space reserves the final empty line after a trailing newline. -->
      <div v-if="grow" aria-hidden="true" :class="bem('mirror')">{{ text + ' ' }}</div>
    </div>
    <div v-if="showCount ?? componentConfig.showCount" :class="bem('count')">
      <slot name="count" :count="text.length" :maxlength="maxlength">{{ text.length }}<template v-if="maxlength != null"> / {{ maxlength }}</template></slot>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
import { createNamespace } from '../../utils/bem.js'
import { textEvents, textProps, useTextField } from '../shared/text.js'

const { name, bem } = createNamespace('textarea')
export default {
  name, inheritAttrs: false,
  props: {
    ...textProps,
    rows: { type: [Number, String], validator: value => /^[1-9]\d*$/.test(String(value)) },
    autosize: { type: Boolean, default: undefined },
    showCount: { type: Boolean, default: undefined },
  },
  emits: textEvents,
  setup(props, context) {
    const control = useTextField('textarea', props, context)
    const grow = computed(() => props.autosize ?? control.componentConfig.value.autosize)
    return { bem, ...control, grow }
  },
}
</script>

<style scoped>
.eli-textarea { flex-direction: column; align-items: stretch; padding-block: var(--eli-spacing-sm); }
.eli-textarea__body { display: grid; grid-template-columns: minmax(0, 1fr); }
.eli-textarea__field, .eli-textarea__mirror {
  grid-area: 1 / 1; white-space: pre-wrap; overflow-wrap: anywhere; line-height: var(--eli-input-line-height);
}
.eli-textarea__field { resize: vertical; }
.eli-textarea__body.is-auto .eli-textarea__field { resize: none; overflow: hidden; }
.eli-textarea__mirror { visibility: hidden; pointer-events: none; }
.eli-textarea__count {
  color: var(--eli-color-text-regular); text-align: end; font-size: var(--eli-font-size-sm);
  font-variant-numeric: tabular-nums; line-height: 1.5;
}
</style>
