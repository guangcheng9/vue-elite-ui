<template>
  <EliRadioGroup
    v-bind="rootBindings"
    class="eli-rmb-radio-group"
    :model-value="modelValue"
    :direction="mergedProps.direction"
    :disabled="mergedProps.disabled"
    :allow-clear="mergedProps.allowClear"
    :custom-style="customStyle"
    @update:model-value="handleUpdate"
    @change="handleChange"
  ><slot /></EliRadioGroup>
</template>

<script>
import { oneOf } from "../../../utils/validator.js";
import { computed } from "vue";
import EliRadioGroup from "../../eli-radio-group/eli-radio-group.vue";
import { useConfig } from "../../../composables/useConfig.js";

export default {
  name: "EliRmbRadioGroup",
  components: { EliRadioGroup },
  inheritAttrs: false,
  props: {
    modelValue: { type: [String, Number], default: "" },
    direction: { type: String, default: undefined, validator: oneOf([undefined, "horizontal", "vertical"]) },
    disabled: { type: Boolean, default: undefined },
    allowClear: { type: Boolean, default: undefined },
    customStyle: { type: [String, Object], default: "" },
  },
  emits: ["update:modelValue", "change"],
  setup(props, { attrs, emit }) {
    const { componentConfig } = useConfig("rmbRadioGroup");
    const mergedProps = computed(() => ({
      direction: props.direction ?? componentConfig.value.direction ?? "vertical",
      disabled: props.disabled ?? componentConfig.value.disabled ?? false,
      allowClear: props.allowClear ?? componentConfig.value.allowClear ?? false,
    }));
    const rootBindings = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => ["class", "style", "id", "title"].includes(key) || key.startsWith("aria-") || key.startsWith("data-"))));
    function handleUpdate(value) { emit("update:modelValue", value); }
    function handleChange(value) { emit("change", value); }
    return { rootBindings, mergedProps, handleUpdate, handleChange };
  },
};
</script>
