<template>
  <div :class="rootClass" :style="rootStyle">
    <slot />
  </div>
</template>

<script>
import { computed, provide, ref } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { RADIO_GROUP_KEY } from "../eli-radio/constants.js";

const { name, bem } = createNamespace("radio-group");

export default {
  name,
  props: {
    // v-model 绑定值
    modelValue: {
      type: [String, Number],
      default: "",
    },
    // 排列方向
    direction: {
      type: String,
      default: "",
      validator: (val) => ["", "horizontal", "vertical"].includes(val),
    },
    // 禁用全部子 Radio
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
    const { componentConfig } = useConfig("radioGroup");

    const mergedDirection = computed(
      () => props.direction || componentConfig.value.direction || "vertical",
    );
    const mergedDisabled = computed(() =>
      props.disabled !== undefined
        ? props.disabled
        : componentConfig.value.disabled || false,
    );

    // 内部值，与 props.modelValue 同步
    const innerValue = ref(props.modelValue);

    const groupValue = computed(() => props.modelValue);

    function toggle(value) {
      if (mergedDisabled.value) return;
      if (groupValue.value === value) return;
      emit("update:modelValue", value);
      emit("change", value);
    }

    provide(RADIO_GROUP_KEY, {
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
.eli-radio-group {
  display: flex;
  box-sizing: border-box;
}

.eli-radio-group--vertical {
  flex-direction: column;
  gap: var(--eli-radio-group-gap-vertical);
}

.eli-radio-group--horizontal {
  flex-direction: row;
  flex-wrap: wrap;
  gap: var(--eli-radio-group-gap-horizontal);
}
</style>
