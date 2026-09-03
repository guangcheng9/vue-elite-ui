<template>
  <div :class="rootClass" :style="rootStyle">
    <slot />
  </div>
</template>

<script>
import { computed, provide } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { CHECKBOX_GROUP_KEY } from "../eli-checkbox/constants.js";

const { name, bem } = createNamespace("checkbox-group");

export default {
  name,
  props: {
    // v-model 绑定值（选中项数组）
    modelValue: {
      type: Array,
      default: () => [],
    },
    // 排列方向
    direction: {
      type: String,
      default: "",
      validator: (val) => ["", "horizontal", "vertical"].includes(val),
    },
    // 禁用全部子 Checkbox
    disabled: {
      type: Boolean,
      default: undefined,
    },
    // 自定义样式
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["update:modelValue", "change"],
  setup(props, { emit }) {
    const { componentConfig } = useConfig("checkboxGroup");

    const mergedDirection = computed(
      () => props.direction || componentConfig.value.direction || "vertical",
    );
    const mergedDisabled = computed(() =>
      props.disabled !== undefined
        ? props.disabled
        : componentConfig.value.disabled || false,
    );

    const groupValue = computed(() => props.modelValue);

    function toggle(value) {
      if (mergedDisabled.value) return;
      const next = groupValue.value.includes(value)
        ? groupValue.value.filter((item) => item !== value)
        : [...groupValue.value, value];
      emit("update:modelValue", next);
      emit("change", next);
    }

    provide(CHECKBOX_GROUP_KEY, {
      value: groupValue,
      disabled: mergedDisabled,
      toggle,
    });

    const rootClass = computed(() => {
      const classes = [bem()];
      classes.push(bem("", mergedDirection.value));
      return classes.join(" ");
    });

    const rootStyle = computed(() => {
      if (typeof props.customStyle === "string") return props.customStyle;
      if (typeof props.customStyle === "object") return props.customStyle;
      return "";
    });

    return {
      rootClass,
      rootStyle,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-checkbox-group {
  display: flex;
  box-sizing: border-box;
}

.eli-checkbox-group--vertical {
  flex-direction: column;
  gap: var(--eli-checkbox-group-gap-vertical);
}

.eli-checkbox-group--horizontal {
  flex-direction: row;
  flex-wrap: wrap;
  gap: var(--eli-checkbox-group-gap-horizontal);
}
</style>
