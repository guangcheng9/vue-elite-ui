<template>
  <div v-bind="rootAttrs" :class="rootClass" :style="rootStyle" @click="handleClick">
    <div v-if="!isChip && mergedLabelPosition === 'left'" :id="labelId" ref="labelRef" class="eli-radio__label">
      <slot :checked="isChecked" :disabled="isDisabled" />
    </div>
    <span
      ref="controlRef"
      v-bind="controlAttrs"
      class="eli-radio__input"
      :class="{ 'is-visually-hidden': isChip }"
      role="radio"
      :aria-checked="isChecked"
      :aria-disabled="isDisabled"
      :aria-labelledby="labelledBy"
      :tabindex="tabIndex"
      @keydown="handleKeydown"
      @focus="handleFocus"
      @blur="focusVisible = false"
    >
      <slot v-if="!isChip" name="icon" :checked="isChecked" :disabled="isDisabled">
        <span
          class="eli-radio__icon"
          :class="['eli-radio__icon--' + mergedShape, { 'is-checked': isChecked }]"
          :style="iconStyle"
          aria-hidden="true"
        >
          <span v-if="isChecked && mergedShape === 'round' && mergedIconType === 'dot'" class="eli-radio__dot" />
          <svg v-else-if="isChecked" class="eli-radio__check" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 6.5L4.8 9.3L10 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </slot>
    </span>
    <div v-if="isChip || mergedLabelPosition === 'right'" :id="labelId" ref="labelRef" class="eli-radio__label">
      <slot :checked="isChecked" :disabled="isDisabled" />
    </div>
  </div>
</template>

<script>
import { computed, getCurrentInstance, inject, onBeforeUnmount, ref } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { RADIO_GROUP_KEY } from "./constants.js";

const { name, bem } = createNamespace("radio");
const interactiveSelector = 'a, button, input, select, textarea, summary, [role="button"], [role="link"], [contenteditable]:not([contenteditable="false"]), [data-eli-choice-ignore]';

export default {
  name,
  inheritAttrs: false,
  props: {
    modelValue: { type: [String, Number], default: "" },
    name: { type: [String, Number], default: "" },
    shape: { type: String, default: "", validator: (value) => ["", "round", "square"].includes(value) },
    iconType: { type: String, default: "", validator: (value) => ["", "dot", "check"].includes(value) },
    appearance: { type: String, default: "", validator: (value) => ["", "control", "chip"].includes(value) },
    block: { type: Boolean, default: undefined },
    allowClear: { type: Boolean, default: undefined },
    disabled: { type: Boolean, default: undefined },
    labelDisabled: { type: Boolean, default: undefined },
    labelPosition: { type: String, default: "", validator: (value) => ["", "left", "right"].includes(value) },
    checkedColor: { type: String, default: undefined },
    iconSize: { type: String, default: "" },
    customStyle: { type: [String, Object], default: "" },
  },
  emits: ["click", "update:modelValue", "change"],
  setup(props, { attrs, emit, expose }) {
    const { componentConfig } = useConfig("radio");
    const group = inject(RADIO_GROUP_KEY, null);
    const uid = getCurrentInstance().uid;
    const labelId = "eli-radio-label-" + uid;
    const controlRef = ref(null);
    const labelRef = ref(null);
    const focusVisible = ref(false);
    const mergedShape = computed(() => props.shape || componentConfig.value.shape || "round");
    const mergedIconType = computed(() => props.iconType || componentConfig.value.iconType || "dot");
    const isChip = computed(() => (props.appearance || componentConfig.value.appearance || "control") === "chip");
    const mergedBlock = computed(() => props.block ?? componentConfig.value.block ?? false);
    const mergedLabelPosition = computed(() => props.labelPosition || componentConfig.value.labelPosition || "right");
    const mergedLabelDisabled = computed(() => props.labelDisabled ?? componentConfig.value.labelDisabled ?? false);
    const mergedAllowClear = computed(() => group ? group.allowClear.value : (props.allowClear ?? componentConfig.value.allowClear ?? false));
    // 整组禁用锁定所有子项；子项显式 false 不能解除父级锁定。
    const isDisabled = computed(() => !!group?.disabled.value || (props.disabled ?? componentConfig.value.disabled ?? false));
    const isChecked = computed(() => props.name !== "" && (group ? group.value.value : props.modelValue) === props.name);
    const tabIndex = computed(() => isDisabled.value ? -1 : (group ? group.getTabIndex(uid) : 0));
    const rootAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => !key.startsWith("aria-") && key !== "tabindex" && key !== "role")));
    const controlAttrs = computed(() => Object.fromEntries(Object.entries(attrs).filter(([key]) => key.startsWith("aria-"))));
    const labelledBy = computed(() => attrs["aria-label"] !== undefined ? attrs["aria-labelledby"] : (attrs["aria-labelledby"] ?? labelId));
    const rootClass = computed(() => [bem(), {
      [bem("", "checked")]: isChecked.value,
      [bem("", "disabled")]: isDisabled.value,
      [bem("", "label-left")]: !isChip.value && mergedLabelPosition.value === "left",
      [bem("", "block")]: mergedBlock.value,
      [bem("", "chip")]: isChip.value,
      [bem("", "focus-visible")]: focusVisible.value,
    }]);
    const iconStyle = computed(() => ({
      width: props.iconSize || componentConfig.value.iconSize || "var(--eli-radio-size, 1.125rem)",
      height: props.iconSize || componentConfig.value.iconSize || "var(--eli-radio-size, 1.125rem)",
    }));
    const rootStyle = computed(() => [
      { "--eli-radio-checked-color": props.checkedColor ?? componentConfig.value.checkedColor },
      props.customStyle,
    ]);

    function focus() { controlRef.value?.focus?.(); }
    // 点击/Space 可显式取消筛选，方向键只请求目标值，不能反向清空。
    function select(canClear = true) {
      if (isDisabled.value || props.name === "" || (isChip.value && mergedLabelDisabled.value)) return;
      if (group) {
        group.toggle(props.name, canClear);
        return;
      }
      const next = isChecked.value && canClear && mergedAllowClear.value ? "" : props.name;
      if (next === props.modelValue) return;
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
      if (isDisabled.value) return;
      if (group && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        focusVisible.value = true;
        group.move(uid, event.key);
      } else if (event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        if (event.repeat) return;
        focusVisible.value = true;
        select();
        emit("click", event);
      }
    }

    function handleFocus() {
      focusVisible.value = !!controlRef.value?.matches?.(":focus-visible");
      group?.setFocused(uid);
    }

    if (group) {
      const unregister = group.register({ uid, name: computed(() => props.name), disabled: isDisabled, element: controlRef, focus, select });
      onBeforeUnmount(unregister);
    }
    expose({ focus });
    return { rootAttrs, controlAttrs, rootClass, rootStyle, iconStyle, labelId, labelledBy, labelRef, controlRef, focusVisible, mergedShape, mergedIconType, mergedLabelPosition, isChip, isChecked, isDisabled, tabIndex, handleClick, handleKeydown, handleFocus };
  },
};
</script>

<style scoped>
.eli-radio {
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
.eli-radio__input { display: inline-flex; align-items: center; justify-content: center; flex: none; outline: none; }
.eli-radio__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  border: 1px solid var(--eli-radio-border-color, var(--eli-color-border));
  background: transparent;
  color: var(--eli-radio-icon-color, #ffffff);
  transition: background-color var(--eli-duration-fast, 150ms) var(--eli-easing, ease), border-color var(--eli-duration-fast, 150ms) var(--eli-easing, ease);
}
.eli-radio__icon--round { border-radius: 50%; }
.eli-radio__icon--square { border-radius: var(--eli-radius-sm, 0.25rem); }
.eli-radio__icon.is-checked { border-color: var(--eli-radio-checked-color, var(--eli-color-primary)); background: var(--eli-radio-checked-color, var(--eli-color-primary)); }
.eli-radio__dot { width: 50%; height: 50%; border-radius: 50%; background: currentColor; }
.eli-radio__check { width: 70%; height: 70%; }
.eli-radio__label {
  min-width: 0;
  margin-left: var(--eli-radio-label-gap, 0.5rem);
  color: var(--eli-radio-label-color, var(--eli-color-text-regular));
  font-size: var(--eli-radio-font-size, var(--eli-font-size-md));
  line-height: var(--eli-line-height-md, 1.5);
  overflow-wrap: anywhere;
}
.eli-radio--label-left .eli-radio__label { order: -1; margin-left: 0; margin-right: var(--eli-radio-label-gap, 0.5rem); }
.eli-radio--block { display: flex; width: 100%; min-height: var(--eli-radio-block-min-height, 2.75rem); padding: var(--eli-radio-block-padding, 0.625rem 0); }
.eli-radio--block .eli-radio__label { flex: 1; }
.eli-radio--chip {
  justify-content: center;
  min-height: var(--eli-radio-chip-min-height, 2.25rem);
  padding: var(--eli-radio-chip-padding, 0.375rem 0.875rem);
  border: 1px solid var(--eli-radio-chip-border-color, transparent);
  border-radius: var(--eli-radio-chip-radius, var(--eli-radius-md, 0.375rem));
  background: var(--eli-radio-chip-bg, var(--eli-color-bg-page));
}
.eli-radio--chip .eli-radio__label { margin: 0; color: var(--eli-radio-chip-color, var(--eli-color-text-regular)); }
.eli-radio--chip.eli-radio--checked { border-color: var(--eli-radio-checked-color, var(--eli-color-primary)); background: var(--eli-radio-chip-checked-bg, var(--eli-color-bg)); }
.eli-radio--chip.eli-radio--checked .eli-radio__label { color: var(--eli-radio-checked-color, var(--eli-color-primary)); }
.eli-radio--focus-visible { outline: 0.125rem solid var(--eli-radio-checked-color, var(--eli-color-primary)); outline-offset: 0.1875rem; }
.eli-radio--disabled { cursor: not-allowed; opacity: var(--eli-radio-disabled-opacity, 0.68); }
.eli-radio--disabled .eli-radio__label { color: var(--eli-radio-disabled-color, var(--eli-color-text-regular)); }
.eli-radio__input.is-visually-hidden { position: absolute; width: 0.0625rem; height: 0.0625rem; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (prefers-reduced-motion: reduce) { .eli-radio__icon { transition: none; } }
</style>
