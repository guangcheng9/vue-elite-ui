<template>
  <div v-bind="rootAttrs" :class="rootClass" :style="rootStyle" @click="handleClick">
    <div v-if="!isChip && mergedLabelPosition === 'left'" :id="labelId" ref="labelRef" class="eli-checkbox__label">
      <slot :checked="isChecked" :disabled="isDisabled" :indeterminate="mixed" />
    </div>
    <span
      ref="controlRef"
      v-bind="controlAttrs"
      class="eli-checkbox__input"
      :class="{ 'is-visually-hidden': isChip }"
      role="checkbox"
      :aria-checked="mixed ? 'mixed' : isChecked"
      :aria-disabled="isDisabled"
      :aria-labelledby="labelledBy"
      :tabindex="tabIndex"
      @keydown="handleKeydown"
      @focus="handleFocus"
      @blur="focusVisible = false"
    >
      <slot v-if="!isChip" name="icon" :checked="isChecked" :disabled="isDisabled" :indeterminate="mixed">
        <span
          class="eli-checkbox__icon"
          :class="['eli-checkbox__icon--' + mergedShape, { 'is-checked': isChecked || mixed }]"
          :style="iconStyle"
          aria-hidden="true"
        >
          <svg v-if="mixed" class="eli-checkbox__check" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 6H10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
          <svg v-else-if="isChecked" class="eli-checkbox__check" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 6.5L4.8 9.3L10 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </slot>
    </span>
    <div v-if="isChip || mergedLabelPosition === 'right'" :id="labelId" ref="labelRef" class="eli-checkbox__label">
      <slot :checked="isChecked" :disabled="isDisabled" :indeterminate="mixed" />
    </div>
  </div>
</template>

<script>
import { computed, getCurrentInstance, inject, ref } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { CHECKBOX_GROUP_KEY } from "./constants.js";

const { name, bem } = createNamespace("checkbox");
const interactiveSelector = 'a, button, input, select, textarea, summary, [role="button"], [role="link"], [contenteditable]:not([contenteditable="false"]), [data-eli-choice-ignore]';

export default {
  name,
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, default: false },
    name: { type: [String, Number], default: "" },
    shape: { type: String, default: "", validator: (value) => ["", "round", "square"].includes(value) },
    indeterminate: { type: Boolean, default: undefined },
    appearance: { type: String, default: "", validator: (value) => ["", "control", "chip"].includes(value) },
    block: { type: Boolean, default: undefined },
    disabled: { type: Boolean, default: undefined },
    labelDisabled: { type: Boolean, default: undefined },
    labelPosition: { type: String, default: "", validator: (value) => ["", "left", "right"].includes(value) },
    checkedColor: { type: String, default: undefined },
    iconSize: { type: String, default: "" },
    customStyle: { type: [String, Object], default: "" },
  },
  emits: ["click", "update:modelValue", "change"],
  setup(props, { attrs, emit, expose }) {
    const { componentConfig } = useConfig("checkbox");
    const group = inject(CHECKBOX_GROUP_KEY, null);
    const uid = getCurrentInstance().uid;
    const labelId = "eli-checkbox-label-" + uid;
    const controlRef = ref(null);
    const labelRef = ref(null);
    const focusVisible = ref(false);
    const mixed = computed(() => props.indeterminate ?? componentConfig.value.indeterminate ?? false);
    const mergedShape = computed(() => props.shape || componentConfig.value.shape || "square");
    const isChip = computed(() => (props.appearance || componentConfig.value.appearance || "control") === "chip");
    const mergedBlock = computed(() => props.block ?? componentConfig.value.block ?? false);
    const mergedLabelPosition = computed(() => props.labelPosition || componentConfig.value.labelPosition || "right");
    const mergedLabelDisabled = computed(() => props.labelDisabled ?? componentConfig.value.labelDisabled ?? false);
    // 整组禁用锁定所有子项；子项显式 false 不能解除父级锁定。
    const isDisabled = computed(() => !!group?.disabled.value || (props.disabled ?? componentConfig.value.disabled ?? false));
    const isChecked = computed(() => group ? group.value.value.includes(props.name) : props.modelValue);
    const tabIndex = computed(() => isDisabled.value ? -1 : 0);
    const rootAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !key.startsWith("aria-") && key !== "tabindex" && key !== "role")));
    const controlAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => key.startsWith("aria-"))));
    const labelledBy = computed(() => attrs["aria-label"] !== undefined ? attrs["aria-labelledby"] : (attrs["aria-labelledby"] ?? labelId));
    const rootClass = computed(() => [bem(), {
      [bem("", "checked")]: isChecked.value,
      [bem("", "indeterminate")]: mixed.value,
      [bem("", "disabled")]: isDisabled.value,
      [bem("", "label-left")]: !isChip.value && mergedLabelPosition.value === "left",
      [bem("", "block")]: mergedBlock.value,
      [bem("", "chip")]: isChip.value,
      [bem("", "focus-visible")]: focusVisible.value,
    }]);
    const iconStyle = computed(() => ({
      width: props.iconSize || componentConfig.value.iconSize || "var(--eli-checkbox-size, 1.125rem)",
      height: props.iconSize || componentConfig.value.iconSize || "var(--eli-checkbox-size, 1.125rem)",
    }));
    const rootStyle = computed(() => [
      { "--eli-checkbox-checked-color": props.checkedColor ?? componentConfig.value.checkedColor },
      props.customStyle,
    ]);

    function focus() { controlRef.value?.focus?.(); }
    // 独立协议只提交布尔值；组模式只请求新的 ID 数组，已有不可操作值由父级保留。
    function select() {
      if (isDisabled.value || (isChip.value && mergedLabelDisabled.value)) return;
      if (group) {
        if (props.name !== "") group.toggle(props.name);
        return;
      }
      const next = !isChecked.value;
      emit("update:modelValue", next);
      emit("change", next);
    }

    function handleClick(event) {
      if (isDisabled.value) return;
      const target = event.target?.nodeType === 3 ? event.target.parentElement : event.target;
      const interactive = target?.closest?.(interactiveSelector);
      // 协议链接、银行卡按钮等独立操作保留自身行为，不连带选择或子项 click。
      if (interactive && event.currentTarget.contains(interactive)) return;
      const onControl = controlRef.value?.contains?.(target);
      const onLabel = labelRef.value?.contains?.(target);
      if (!isChip.value && !mergedBlock.value && !onControl && !onLabel) return;
      if ((onControl && !isChip.value) || !mergedLabelDisabled.value) { focus(); select(); }
      emit("click", event);
    }

    function handleKeydown(event) {
      if (isDisabled.value || (event.key !== " " && event.key !== "Spacebar")) return;
      event.preventDefault();
      if (event.repeat) return;
      focusVisible.value = true;
      select();
      emit("click", event);
    }

    function handleFocus() {
      focusVisible.value = !!controlRef.value?.matches?.(":focus-visible");
    }

    expose({ focus });
    return { mixed, rootAttrs, controlAttrs, rootClass, rootStyle, iconStyle, labelId, labelledBy, labelRef, controlRef, focusVisible, mergedShape, mergedLabelPosition, isChip, isChecked, isDisabled, tabIndex, handleClick, handleKeydown, handleFocus };
  },
};
</script>

<style scoped>
.eli-checkbox {
  position: relative;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  max-width: 100%;
  border-radius: var(--eli-radius-xs, 0.125rem);
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}
.eli-checkbox__input { display: inline-flex; align-items: center; justify-content: center; flex: none; outline: none; }
.eli-checkbox__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 1px solid var(--eli-checkbox-border-color, var(--eli-color-border));
  background: transparent;
  color: var(--eli-checkbox-icon-color, #ffffff);
  transition: background-color var(--eli-duration-fast, 150ms) var(--eli-easing, ease), border-color var(--eli-duration-fast, 150ms) var(--eli-easing, ease);
}
.eli-checkbox__icon--round { border-radius: 50%; }
.eli-checkbox__icon--square { border-radius: var(--eli-radius-sm, 0.25rem); }
.eli-checkbox__icon.is-checked { border-color: var(--eli-checkbox-checked-color, var(--eli-color-primary)); background: var(--eli-checkbox-checked-color, var(--eli-color-primary)); }
.eli-checkbox__check { width: 70%; height: 70%; }
.eli-checkbox__label {
  min-width: 0;
  margin-left: var(--eli-checkbox-label-gap, 0.5rem);
  color: var(--eli-checkbox-label-color, var(--eli-color-text-regular));
  font-size: var(--eli-checkbox-font-size, var(--eli-font-size-md));
  line-height: var(--eli-line-height-md, 1.5);
  overflow-wrap: anywhere;
}
.eli-checkbox--label-left .eli-checkbox__label { order: -1; margin-left: 0; margin-right: var(--eli-checkbox-label-gap, 0.5rem); }
.eli-checkbox--block { display: flex; width: 100%; min-height: var(--eli-checkbox-block-min-height, 2.75rem); padding: var(--eli-checkbox-block-padding, 0.625rem 0); }
.eli-checkbox--block .eli-checkbox__label { flex: 1; }
.eli-checkbox--chip {
  justify-content: center;
  min-height: var(--eli-checkbox-chip-min-height, 2.25rem);
  padding: var(--eli-checkbox-chip-padding, 0.375rem 0.875rem);
  border: 1px solid var(--eli-checkbox-chip-border-color, transparent);
  border-radius: var(--eli-checkbox-chip-radius, var(--eli-radius-md, 0.375rem));
  background: var(--eli-checkbox-chip-bg, var(--eli-color-bg-page));
}
.eli-checkbox--chip .eli-checkbox__label { margin: 0; color: var(--eli-checkbox-chip-color, var(--eli-color-text-regular)); }
.eli-checkbox--chip.eli-checkbox--checked, .eli-checkbox--chip.eli-checkbox--indeterminate { border-color: var(--eli-checkbox-checked-color, var(--eli-color-primary)); background: var(--eli-checkbox-chip-checked-bg, var(--eli-color-bg)); }
.eli-checkbox--chip.eli-checkbox--checked .eli-checkbox__label, .eli-checkbox--chip.eli-checkbox--indeterminate .eli-checkbox__label { color: var(--eli-checkbox-checked-color, var(--eli-color-primary)); }
.eli-checkbox--focus-visible { outline: 0.125rem solid var(--eli-checkbox-checked-color, var(--eli-color-primary)); outline-offset: 0.1875rem; }
.eli-checkbox--disabled { cursor: not-allowed; opacity: var(--eli-checkbox-disabled-opacity, 0.68); }
.eli-checkbox--disabled .eli-checkbox__label { color: var(--eli-checkbox-disabled-color, var(--eli-color-text-regular)); }
.eli-checkbox__input.is-visually-hidden { position: absolute; width: 0.0625rem; height: 0.0625rem; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .eli-checkbox__icon { transition: none; } }
</style>
