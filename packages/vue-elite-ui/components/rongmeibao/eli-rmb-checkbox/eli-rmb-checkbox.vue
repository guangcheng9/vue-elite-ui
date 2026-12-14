<template>
  <EliCheckbox
    ref="baseRef"
    v-bind="{ ...rootBindings, ...mergedProps }"
    :class="['eli-rmb-checkbox', 'eli-rmb-checkbox--' + mergedVariant]"
    :model-value="modelValue"
    :name="name"
    :custom-style="mergedStyle"
    @update:model-value="handleUpdate"
    @change="handleChange"
    @click="handleClick"
  >
    <template #default="slotProps"><slot v-bind="slotProps" /></template>
    <template v-if="$slots.icon" #icon="slotProps"><slot name="icon" v-bind="slotProps" /></template>
  </EliCheckbox>
</template>

<script>
import { computed, ref } from "vue";
import EliCheckbox from "../../eli-checkbox/eli-checkbox.vue";
import { useConfig } from "../../../composables/useConfig.js";
import { RMB_CHECKBOX_PRESETS, RMB_CHECKBOX_VARIANTS } from "./rmb-checkbox-presets.js";

const allowedProps = ["shape", "disabled", "labelDisabled", "labelPosition", "checkedColor", "iconSize"];
const pickValue = (...values) => values.find((value) => value !== undefined);

function mergeStyle(baseStyle, overrideStyle) {
  if (!overrideStyle) return baseStyle;
  if (typeof overrideStyle === "string") {
    const baseText = Object.entries(baseStyle || {}).map(([key, value]) => key + ": " + value).join("; ");
    return [baseText, overrideStyle].filter(Boolean).join("; ");
  }
  return { ...(baseStyle || {}), ...overrideStyle };
}

export default {
  name: "EliRmbCheckbox",
  components: { EliCheckbox },
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, default: false },
    name: { type: [String, Number], default: "" },
    variant: { type: String, default: "", validator: (value) => ["", ...RMB_CHECKBOX_VARIANTS].includes(value) },
    shape: { type: String, default: undefined, validator: (value) => [undefined, "square", "round"].includes(value) },
    indeterminate: { type: Boolean, default: undefined },
    disabled: { type: Boolean, default: undefined },
    labelDisabled: { type: Boolean, default: undefined },
    labelPosition: { type: String, default: undefined, validator: (value) => [undefined, "left", "right"].includes(value) },
    checkedColor: { type: String, default: undefined },
    iconSize: { type: String, default: undefined },
    checkboxProps: { type: Object, default: () => ({}) },
    customStyle: { type: [String, Object], default: "" },
  },
  emits: ["update:modelValue", "change", "click"],
  setup(props, { attrs, emit, expose }) {
    const { componentConfig } = useConfig("rmbCheckbox");
    const baseRef = ref(null);
    const mergedVariant = computed(() => {
      const variant = props.variant || componentConfig.value.variant || "default";
      return RMB_CHECKBOX_VARIANTS.includes(variant) ? variant : "default";
    });
    const preset = computed(() => RMB_CHECKBOX_PRESETS[mergedVariant.value]);
    const mergedProps = computed(() => {
      const config = componentConfig.value;
      const extra = props.checkboxProps || {};
      // 只读取已公布的基础外观参数，不能通过透传对象覆盖模型、标识或监听器。
      const result = Object.fromEntries(allowedProps.map((key) => [key, pickValue(props[key], extra[key], preset.value[key], config[key])]));
      result.indeterminate = props.indeterminate ?? config.indeterminate ?? false;
      result.appearance = preset.value.appearance;
      result.block = preset.value.block;
      return result;
    });
    const mergedStyle = computed(() => mergeStyle(preset.value.cssVars, props.customStyle));
    const rootBindings = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => ["class", "style", "id", "title"].includes(key) || key.startsWith("aria-") || key.startsWith("data-"))));
    function handleUpdate(value) { emit("update:modelValue", value); }
    function handleChange(value) { emit("change", value); }
    function handleClick(event) { emit("click", event); }
    expose({ focus: () => baseRef.value?.focus() });
    return { baseRef, mergedVariant, mergedProps, mergedStyle, rootBindings, handleUpdate, handleChange, handleClick };
  },
};
</script>

<style scoped>
.eli-rmb-checkbox.eli-checkbox {
  --eli-checkbox-border-color: var(--eli-rmb-choice-border-color, var(--eli-color-border));
  --eli-checkbox-label-color: var(--eli-rmb-choice-label-color, var(--eli-color-text-primary));
  --eli-checkbox-font-size: 0.9375rem;
  --eli-checkbox-block-min-height: 2.75rem;
  --eli-checkbox-block-padding: 0.75rem 0;
}
</style>
