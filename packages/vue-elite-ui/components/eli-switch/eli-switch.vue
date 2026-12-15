<template>
  <div
    :class="rootClass"
    :style="rootStyle"
    role="switch"
    :aria-checked="isChecked ? 'true' : 'false'"
    :aria-disabled="isDisabled ? 'true' : 'false'"
    tabindex="0"
    @click="handleClick"
    @keydown.enter.prevent="toggle"
    @keydown.space.prevent="toggle"
  >
    <div class="eli-switch__track" :style="trackStyle">
      <div class="eli-switch__node" :style="nodeStyle">
        <slot name="node" :checked="isChecked">
          <span v-if="mergedLoading" class="eli-switch__loading" />
        </slot>
      </div>
    </div>
  </div>
</template>

<script>
import { oneOf } from "../../utils/validator.js";
import { computed } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";

const { name, bem } = createNamespace("switch");

export default {
  name,
  props: {
    // v-model 绑定值
    modelValue: {
      type: null,
      default: false,
    },
    // 禁用
    disabled: {
      type: Boolean,
      default: undefined,
    },
    // 加载中
    loading: {
      type: Boolean,
      default: undefined,
    },
    // 尺寸
    size: {
      type: String,
      default: "",
      validator: oneOf(["", "small", "medium", "large"]),
    },
    // 打开时轨道颜色
    activeColor: {
      type: String,
      default: "",
    },
    // 关闭时轨道颜色
    inactiveColor: {
      type: String,
      default: "",
    },
    // 打开时的值
    activeValue: {
      type: null,
      default: true,
    },
    // 关闭时的值
    inactiveValue: {
      type: null,
      default: false,
    },
    // 自定义样式
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["update:modelValue", "change", "click"],
  setup(props, { emit }) {
    const { componentConfig } = useConfig("switch");

    const mergedSize = computed(
      () => props.size || componentConfig.value.size || "medium",
    );
    const mergedLoading = computed(() =>
      props.loading !== undefined ? props.loading : componentConfig.value.loading || false,
    );
    const isDisabled = computed(() => {
      if (props.disabled !== undefined) return props.disabled;
      return componentConfig.value.disabled || false;
    });

    const isChecked = computed(() => props.modelValue === props.activeValue);

    const rootClass = computed(() => {
      const classes = [bem(), `eli-switch--${mergedSize.value}`];
      if (isChecked.value) classes.push(bem("", "checked"));
      if (isDisabled.value) classes.push(bem("", "disabled"));
      if (mergedLoading.value) classes.push(bem("", "loading"));
      return classes.join(" ");
    });

    const trackStyle = computed(() => {
      const style = {};
      if (isChecked.value && props.activeColor) {
        style.backgroundColor = props.activeColor;
      } else if (!isChecked.value && props.inactiveColor) {
        style.backgroundColor = props.inactiveColor;
      }
      return style;
    });

    const nodeStyle = computed(() => {
      const style = {};
      // 节点在打开态向右平移，使用局部 CSS 变量控制轨道宽度
      if (isChecked.value) {
        style.transform = `translateX(var(--eli-switch-node-offset))`;
      }
      return style;
    });

    const rootStyle = computed(() => {
      if (typeof props.customStyle === "string") return props.customStyle;
      if (typeof props.customStyle === "object") return props.customStyle;
      return "";
    });

    function toggle() {
      if (isDisabled.value || mergedLoading.value) return;
      const next = isChecked.value ? props.inactiveValue : props.activeValue;
      emit("update:modelValue", next);
      emit("change", next);
    }

    function handleClick(e) {
      if (isDisabled.value || mergedLoading.value) return;
      toggle();
      emit("click", e);
    }

    return {
      rootClass,
      rootStyle,
      trackStyle,
      nodeStyle,
      isChecked,
      isDisabled,
      mergedLoading,
      toggle,
      handleClick,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-switch {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  outline: none;
}

/* 尺寸预设：通过局部 CSS 变量覆盖轨道与节点尺寸 */
.eli-switch--small {
  --eli-switch-width: 2.25rem;
  --eli-switch-height: 1.25rem;
  --eli-switch-node-size: 0.875rem;
  --eli-switch-node-offset: 1rem;
}

.eli-switch--medium {
  --eli-switch-width: 3rem;
  --eli-switch-height: 1.75rem;
  --eli-switch-node-size: 1.375rem;
  --eli-switch-node-offset: 1.25rem;
}

.eli-switch--large {
  --eli-switch-width: 3.75rem;
  --eli-switch-height: 2.125rem;
  --eli-switch-node-size: 1.75rem;
  --eli-switch-node-offset: 1.625rem;
}

.eli-switch__track {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: var(--eli-switch-width);
  height: var(--eli-switch-height);
  border-radius: var(--eli-radius-round);
  background-color: var(--eli-switch-inactive-color);
  transition: background-color var(--eli-duration-fast) var(--eli-easing);
  box-sizing: border-box;
}

.eli-switch--checked .eli-switch__track {
  background-color: var(--eli-switch-active-color);
}

.eli-switch__node {
  position: absolute;
  left: calc((var(--eli-switch-height) - var(--eli-switch-node-size)) / 2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--eli-switch-node-size);
  height: var(--eli-switch-node-size);
  border-radius: 50%;
  background-color: var(--eli-switch-node-bg);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
  transition: transform var(--eli-duration-fast) var(--eli-easing);
}

/* 禁用 */
.eli-switch--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 加载中 */
.eli-switch--loading {
  cursor: wait;
}

.eli-switch__loading {
  display: inline-block;
  width: 56%;
  height: 56%;
  border: 2px solid transparent;
  border-top-color: var(--eli-switch-active-color);
  border-left-color: var(--eli-switch-active-color);
  border-radius: 50%;
  animation: eli-switch-spin 0.6s linear infinite;
}

@keyframes eli-switch-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
