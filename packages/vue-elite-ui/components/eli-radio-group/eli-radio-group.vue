<template>
  <div :class="rootClass" :style="customStyle" role="radiogroup" :aria-disabled="mergedDisabled" :aria-orientation="mergedDirection">
    <slot />
  </div>
</template>

<script>
import { oneOf } from "../../utils/validator.js";
import { computed, provide, ref, shallowReactive } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { RADIO_GROUP_KEY } from "../eli-radio/constants.js";

const { name, bem } = createNamespace("radio-group");

export default {
  name,
  props: {
    modelValue: { type: [String, Number], default: "" },
    direction: { type: String, default: "", validator: oneOf(["", "horizontal", "vertical"]) },
    disabled: { type: Boolean, default: undefined },
    allowClear: { type: Boolean, default: undefined },
    customStyle: { type: [String, Object], default: "" },
  },
  emits: ["update:modelValue", "change"],
  setup(props, { emit }) {
    const { componentConfig } = useConfig("radioGroup");
    const mergedDirection = computed(() => props.direction || componentConfig.value.direction || "vertical");
    const mergedDisabled = computed(() => props.disabled ?? componentConfig.value.disabled ?? false);
    const mergedAllowClear = computed(() => props.allowClear ?? componentConfig.value.allowClear ?? false);
    const groupValue = computed(() => props.modelValue);
    const items = shallowReactive([]);
    const focusedUid = ref(null);

    function register(item) {
      items.push(item);
      return () => {
        const index = items.indexOf(item);
        if (index !== -1) items.splice(index, 1);
      };
    }

    function availableItems() {
      // v-for 重排后以真实 DOM 顺序导航；SSR/挂载前保留注册顺序，不访问全局 DOM。
      return items.filter((item) => !item.disabled.value && item.name.value !== "").sort((left, right) => {
        const position = left.element.value?.compareDocumentPosition?.(right.element.value) ?? 0;
        return position & 2 ? 1 : position & 4 ? -1 : 0;
      });
    }

    function getTabIndex(uid) {
      const available = availableItems();
      const tabStop = available.find((item) => item.name.value === groupValue.value)
        || available.find((item) => item.uid === focusedUid.value)
        || available[0];
      return tabStop?.uid === uid ? 0 : -1;
    }

    function setFocused(uid) { focusedUid.value = uid; }

    function move(uid, key) {
      const available = availableItems();
      if (mergedDisabled.value || !available.length) return;
      const current = available.findIndex((item) => item.uid === uid);
      const offset = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
      const index = key === "Home" ? 0 : key === "End" ? available.length - 1 : (current + offset + available.length) % available.length;
      const target = available[index];
      target.focus();
      target.select(false);
    }

    function toggle(value, canClear = true) {
      if (mergedDisabled.value || value === "") return;
      const next = groupValue.value === value && canClear && mergedAllowClear.value ? "" : value;
      if (next === groupValue.value) return;
      emit("update:modelValue", next);
      emit("change", next);
    }

    provide(RADIO_GROUP_KEY, { value: groupValue, disabled: mergedDisabled, allowClear: mergedAllowClear, toggle, register, getTabIndex, setFocused, move });
    const rootClass = computed(() => [bem(), bem("", mergedDirection.value)]);
    return { rootClass, mergedDisabled, mergedDirection };
  },
};
</script>

<style scoped>
.eli-radio-group { display: flex; box-sizing: border-box; min-width: 0; }
.eli-radio-group--vertical { flex-direction: column; align-items: flex-start; gap: var(--eli-radio-group-gap-vertical, 0.625rem); }
.eli-radio-group--horizontal { flex-direction: row; flex-wrap: wrap; align-items: center; gap: var(--eli-radio-group-gap-horizontal, 1rem); }
</style>
