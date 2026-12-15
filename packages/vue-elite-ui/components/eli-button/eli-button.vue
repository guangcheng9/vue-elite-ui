<template>
  <button
    :type="nativeType === 'submit' || nativeType === 'reset' ? nativeType : 'button'"
    :class="rootClass"
    :style="rootStyle"
    :disabled="mergedDisabled || mergedLoading"
    @click="handleClick"
  >
    <!-- loading 状态 -->
    <div v-if="mergedLoading" class="eli-button__loading">
      <div class="eli-button__loading-icon" />
    </div>

    <!-- 按钮内容 -->
    <div class="eli-button__content">
      <slot />
    </div>
  </button>
</template>

<script>
import { computed } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";

const { name, bem } = createNamespace("button");

export default {
  name,
  props: {
    nativeType: {
      type: String,
      default: "button",
      validator: (val) => ["button", "submit", "reset"].includes(val),
    },
    // 按钮类型
    type: {
      type: String,
      default: "",
      validator: (val) =>
        [
          "",
          "default",
          "primary",
          "success",
          "warning",
          "danger",
          "info",
        ].includes(val),
    },
    // 按钮尺寸
    size: {
      type: String,
      default: "",
      validator: (val) =>
        ["", "large", "medium", "small", "mini"].includes(val),
    },
    // 朴素按钮
    plain: {
      type: Boolean,
      default: undefined,
    },
    // 圆角按钮
    round: {
      type: Boolean,
      default: undefined,
    },
    // 方形按钮
    square: {
      type: Boolean,
      default: false,
    },
    // 禁用状态
    disabled: {
      type: Boolean,
      default: undefined,
    },
    // 加载状态
    loading: {
      type: Boolean,
      default: undefined,
    },
    // 块级元素
    block: {
      type: Boolean,
      default: false,
    },
    // 自定义颜色
    color: {
      type: String,
      default: "",
    },
    // 自定义样式
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["click"],
  setup(props, { emit }) {
    const { componentConfig } = useConfig("button");

    // 合并全局配置和局部 props
    const mergedType = computed(
      () => props.type || componentConfig.value.type || "default",
    );
    const mergedSize = computed(
      () => props.size || componentConfig.value.size || "medium",
    );
    const mergedPlain = computed(() =>
      props.plain !== undefined
        ? props.plain
        : componentConfig.value.plain || false,
    );
    const mergedRound = computed(() =>
      props.round !== undefined
        ? props.round
        : componentConfig.value.round || false,
    );
    const mergedDisabled = computed(() =>
      props.disabled !== undefined
        ? props.disabled
        : componentConfig.value.disabled || false,
    );
    const mergedLoading = computed(() =>
      props.loading !== undefined
        ? props.loading
        : componentConfig.value.loading || false,
    );

    const rootClass = computed(() => {
      const classes = [
        bem(),
        bem("", mergedType.value),
        bem("", mergedSize.value),
      ];
      if (mergedPlain.value) classes.push(bem("", "plain"));
      if (mergedRound.value) classes.push(bem("", "round"));
      if (props.square) classes.push(bem("", "square"));
      if (mergedDisabled.value) classes.push(bem("", "disabled"));
      if (mergedLoading.value) classes.push(bem("", "loading"));
      if (props.block) classes.push(bem("", "block"));
      return classes.join(" ");
    });

    const rootStyle = computed(() => {
      const style = {};
      if (props.color) {
        style.backgroundColor = props.color;
        style.borderColor = props.color;
        style.color = "#ffffff";
        if (mergedPlain.value) {
          style.backgroundColor = "transparent";
          style.color = props.color;
        }
      }
      if (typeof props.customStyle === "string") {
        return [style, props.customStyle];
      }
      if (typeof props.customStyle === "object") {
        Object.assign(style, props.customStyle);
      }
      return style;
    });

    function handleClick(e) {
      if (mergedDisabled.value || mergedLoading.value) return;
      emit("click", e);
    }

    return {
      rootClass,
      rootStyle,
      mergedDisabled,
      mergedLoading,
      handleClick,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 var(--eli-spacing-lg);
  height: var(--eli-button-height-medium);
  font-size: var(--eli-font-size-md);
  font-weight: var(--eli-font-weight-medium);
  line-height: 1;
  border: 1px solid transparent;
  border-radius: var(--eli-radius-md);
  cursor: pointer;
  transition: all var(--eli-duration-fast) var(--eli-easing);
  box-sizing: border-box;
  -webkit-appearance: none;
  outline: none;
  background-color: var(--eli-color-bg-card);
  color: var(--eli-color-text-primary);
  border-color: var(--eli-color-border);
}

.eli-button::after {
  border: none;
}

/* ========== 类型 ========== */
.eli-button--primary {
  background-color: var(--eli-color-primary);
  border-color: var(--eli-color-primary);
  color: #ffffff;
}

.eli-button--success {
  background-color: var(--eli-color-success);
  border-color: var(--eli-color-success);
  color: #ffffff;
}

.eli-button--warning {
  background-color: var(--eli-color-warning);
  border-color: var(--eli-color-warning);
  color: #ffffff;
}

.eli-button--danger {
  background-color: var(--eli-color-danger);
  border-color: var(--eli-color-danger);
  color: #ffffff;
}

.eli-button--info {
  background-color: var(--eli-color-info);
  border-color: var(--eli-color-info);
  color: #ffffff;
}

/* ========== 朴素 ========== */
.eli-button--plain.eli-button--primary {
  background-color: rgba(67, 97, 238, 0.1);
  color: var(--eli-color-primary);
}
.eli-button--plain.eli-button--success {
  background-color: rgba(46, 196, 182, 0.1);
  color: var(--eli-color-success);
}
.eli-button--plain.eli-button--warning {
  background-color: rgba(255, 159, 28, 0.1);
  color: var(--eli-color-warning);
}
.eli-button--plain.eli-button--danger {
  background-color: rgba(230, 57, 70, 0.1);
  color: var(--eli-color-danger);
}
.eli-button--plain.eli-button--info {
  background-color: rgba(141, 153, 174, 0.1);
  color: var(--eli-color-info);
}

/* ========== 尺寸 ========== */
.eli-button--large {
  height: var(--eli-button-height-large);
  font-size: var(--eli-font-size-lg);
  padding: 0 var(--eli-spacing-xl);
}

.eli-button--small {
  height: var(--eli-button-height-small);
  font-size: var(--eli-font-size-sm);
  padding: 0 var(--eli-spacing-md);
}

.eli-button--mini {
  height: var(--eli-button-height-mini);
  font-size: var(--eli-font-size-xs);
  padding: 0 var(--eli-spacing-sm);
}

/* ========== 形状 ========== */
.eli-button--round {
  border-radius: var(--eli-radius-round);
}

.eli-button--square {
  border-radius: 0;
}

/* ========== 块级 ========== */
.eli-button--block {
  display: flex;
  width: 100%;
}

/* ========== 禁用 ========== */
.eli-button--disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* ========== 按压 ========== */
.eli-button--active {
  opacity: 0.8;
}

/* ========== loading ========== */
.eli-button__loading {
  margin-right: var(--eli-spacing-xs);
}

.eli-button__loading-icon {
  width: 1rem;
  height: 1rem;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: eli-rotate 0.8s linear infinite;
}

.eli-button__content {
  display: flex;
  align-items: center;
  justify-content: center;
}

@keyframes eli-rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
