<template>
  <div :class="rootClass" :style="rootStyle" @click="handleClick">
    <div
      v-if="mergedLabelPosition === 'left'"
      class="eli-radio__label"
      :class="{ 'is-disabled': isDisabled }"
      @click.stop="handleLabelClick"
    >
      <slot />
    </div>

    <div
      class="eli-radio__input"
      :class="{
        'is-checked': isChecked,
        'is-disabled': isDisabled,
      }"
      @click.stop="handleIconClick"
    >
      <slot name="icon" :checked="isChecked" :disabled="isDisabled">
        <div
          class="eli-radio__icon"
          :class="[`eli-radio__icon--${mergedShape}`, { 'is-checked': isChecked }]"
          :style="iconStyle"
        >
          <div v-if="mergedShape === 'round' && isChecked" class="eli-radio__dot" />
          <svg
            v-else-if="mergedShape === 'square' && isChecked"
            class="eli-radio__check"
            viewBox="0 0 12 12"
          >
            <path
              d="M2 6.5L4.8 9.3L10 3.5"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </slot>
    </div>

    <div
      v-if="mergedLabelPosition === 'right'"
      class="eli-radio__label"
      :class="{ 'is-disabled': isDisabled }"
      @click.stop="handleLabelClick"
    >
      <slot />
    </div>
  </div>
</template>

<script>
import { computed, inject } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { RADIO_GROUP_KEY } from "./constants.js";

const { name, bem } = createNamespace("radio");

export default {
  name,
  props: {
    // 该项的值
    name: {
      type: [String, Number],
      default: "",
    },
    // 形状
    shape: {
      type: String,
      default: "",
      validator: (val) => ["", "round", "square"].includes(val),
    },
    // 禁用
    disabled: {
      type: Boolean,
      default: undefined,
    },
    // 仅点图标切换，点文字不切换
    labelDisabled: {
      type: Boolean,
      default: undefined,
    },
    // 文字位置
    labelPosition: {
      type: String,
      default: "",
      validator: (val) => ["", "left", "right"].includes(val),
    },
    // 选中颜色
    checkedColor: {
      type: String,
      default: "",
    },
    // 图标尺寸
    iconSize: {
      type: String,
      default: "",
    },
    // 自定义样式
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["click", "update:modelValue"],
  setup(props, { emit }) {
    const { componentConfig } = useConfig("radio");
    const group = inject(RADIO_GROUP_KEY, null);

    const mergedShape = computed(
      () => props.shape || componentConfig.value.shape || "round",
    );
    const mergedLabelPosition = computed(
      () => props.labelPosition || componentConfig.value.labelPosition || "right",
    );
    const mergedIconSize = computed(
      () => props.iconSize || componentConfig.value.iconSize || "1.125rem",
    );
    const mergedLabelDisabled = computed(() =>
      props.labelDisabled !== undefined
        ? props.labelDisabled
        : componentConfig.value.labelDisabled || false,
    );

    const isDisabled = computed(() => {
      if (props.disabled !== undefined) return props.disabled;
      if (group) return group.disabled.value;
      return componentConfig.value.disabled || false;
    });

    const isChecked = computed(() => {
      if (group) return group.value.value === props.name;
      return false;
    });

    const rootClass = computed(() => {
      const classes = [bem()];
      if (isChecked.value) classes.push(bem("", "checked"));
      if (isDisabled.value) classes.push(bem("", "disabled"));
      if (mergedLabelPosition.value === "left") classes.push(bem("", "label-left"));
      return classes.join(" ");
    });

    const iconStyle = computed(() => {
      const style = {
        width: mergedIconSize.value,
        height: mergedIconSize.value,
      };
      if (props.checkedColor && isChecked.value) {
        style.borderColor = props.checkedColor;
        if (mergedShape.value === "round") {
          style.backgroundColor = props.checkedColor;
        } else {
          style.backgroundColor = props.checkedColor;
          style.color = "#ffffff";
        }
      }
      return style;
    });

    const rootStyle = computed(() => {
      if (typeof props.customStyle === "string") return props.customStyle;
      if (typeof props.customStyle === "object") return props.customStyle;
      return "";
    });

    function toggle() {
      if (isDisabled.value || isChecked.value) return;
      if (group) {
        group.toggle(props.name);
      } else {
        // 独立模式：用自身 modelValue（由父组件 v-model 提供）
        emit("update:modelValue", props.name);
      }
    }

    function handleIconClick(e) {
      if (isDisabled.value) return;
      toggle();
      emit("click", e);
    }

    function handleLabelClick(e) {
      if (isDisabled.value) return;
      if (!mergedLabelDisabled.value) {
        toggle();
      }
      emit("click", e);
    }

    function handleClick(e) {
      // 已由内部 input/label 处理，这里仅兜底触发 click
    }

    return {
      rootClass,
      rootStyle,
      iconStyle,
      mergedShape,
      mergedLabelPosition,
      isChecked,
      isDisabled,
      handleIconClick,
      handleLabelClick,
      handleClick,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-radio {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}

.eli-radio__input {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

.eli-radio__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  transition: all var(--eli-duration-fast) var(--eli-easing);
  color: #ffffff;
}

/* 圆形 */
.eli-radio__icon--round {
  border: 1px solid var(--eli-color-border);
  border-radius: 50%;
  background-color: transparent;
}

.eli-radio__icon--round.is-checked {
  border-color: var(--eli-color-primary);
  background-color: var(--eli-color-primary);
}

.eli-radio__dot {
  width: 50%;
  height: 50%;
  border-radius: 50%;
  background-color: #ffffff;
}

/* 方形 */
.eli-radio__icon--square {
  border: 1px solid var(--eli-color-border);
  border-radius: var(--eli-radius-sm);
  background-color: transparent;
}

.eli-radio__icon--square.is-checked {
  border-color: var(--eli-color-primary);
  background-color: var(--eli-color-primary);
}

.eli-radio__check {
  width: 70%;
  height: 70%;
}

/* 标签 */
.eli-radio__label {
  margin-left: var(--eli-radio-label-gap);
  font-size: var(--eli-font-size-md);
  color: var(--eli-color-text-regular);
  line-height: var(--eli-line-height-md);
}

.eli-radio--label-left .eli-radio__label {
  margin-left: 0;
  margin-right: var(--eli-radio-label-gap);
}

.eli-radio__label.is-disabled {
  color: var(--eli-color-text-disabled);
}

/* 禁用 */
.eli-radio--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
