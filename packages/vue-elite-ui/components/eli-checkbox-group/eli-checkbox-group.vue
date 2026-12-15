<template>
  <div :class="rootClass" :style="rootStyle" role="group" :aria-disabled="mergedDisabled">
    <slot />
  </div>
</template>

<script>
import { oneOf } from "../../utils/validator.js";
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
      validator: oneOf(["", "horizontal", "vertical"]),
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
      if (mergedDisabled.value || value === "") return;
      // 不修改父数组；去重只影响本次发出的数组，保留其他已有 ID（包括禁用项）。
      const current = [...new Set(groupValue.value)];
      const next = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];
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
      mergedDisabled,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-checkbox-group {
  display: flex;
  box-sizing: border-box;
  min-width: 0;
}

.eli-checkbox-group--vertical {
  flex-direction: column;
  align-items: flex-start;
  gap: var(--eli-checkbox-group-gap-vertical);
}

.eli-checkbox-group--horizontal {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--eli-checkbox-group-gap-horizontal);
}
</style>
