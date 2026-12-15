<template>
  <EliCheckboxGroup
    v-bind="rootBindings"
    class="eli-rmb-checkbox-group"
    :model-value="modelValue"
    :direction="mergedProps.direction"
    :disabled="mergedProps.disabled"
    :custom-style="customStyle"
    @update:model-value="handleUpdate"
    @change="handleChange"
  ><slot /></EliCheckboxGroup>
</template>

<script>
import { oneOf } from "../../../utils/validator.js";
import { computed } from "vue";
import EliCheckboxGroup from "../../eli-checkbox-group/eli-checkbox-group.vue";
import { useConfig } from "../../../composables/useConfig.js";

export default {
  name: "EliRmbCheckboxGroup",
  components: { EliCheckboxGroup },
  inheritAttrs: false,
  props: {
    modelValue: { type: Array, default: () => [] },
    direction: { type: String, default: undefined, validator: oneOf([undefined, "horizontal", "vertical"]) },
    disabled: { type: Boolean, default: undefined },
    customStyle: { type: [String, Object], default: "" },
  },
  emits: ["update:modelValue", "change"],
  setup(props, { attrs, emit }) {
    const { componentConfig } = useConfig("rmbCheckboxGroup");
    const mergedProps = computed(() => ({
      direction: props.direction ?? componentConfig.value.direction ?? "vertical",
      disabled: props.disabled ?? componentConfig.value.disabled ?? false,
    }));
    const rootBindings = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => ["class", "style", "id", "title"].includes(key) || key.startsWith("aria-") || key.startsWith("data-"))));
    function handleUpdate(value) { emit("update:modelValue", value); }
    function handleChange(value) { emit("change", value); }
    return { rootBindings, mergedProps, handleUpdate, handleChange };
  },
};
</script>
