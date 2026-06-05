<template>
  <div :class="rootClass" :style="rootStyle" @click="handleClick">
    <slot>{{ text }}</slot>
    <div v-if="closeable" class="eli-tag__close" @click.stop="handleClose">
      ✕
    </div>
  </div>
</template>

<script>
import { computed } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";

const { name, bem } = createNamespace("tag");

export default {
  name,
  props: {
    // 标签类型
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
    // 尺寸
    size: {
      type: String,
      default: "",
      validator: (val) => ["", "large", "medium", "small"].includes(val),
    },
    // 朴素模式
    plain: {
      type: Boolean,
      default: undefined,
    },
    // 圆角
    round: {
      type: Boolean,
      default: undefined,
    },
    // 标记模式（左半圆角）
    mark: {
      type: Boolean,
      default: false,
    },
    // 可关闭
    closeable: {
      type: Boolean,
      default: undefined,
    },
    // 文本内容
    text: {
      type: String,
      default: "",
    },
    // 自定义颜色
    color: {
      type: String,
      default: "",
    },
    // 自定义文字颜色
    textColor: {
      type: String,
      default: "",
    },
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["click", "close"],
  setup(props, { emit }) {
    const { componentConfig } = useConfig("tag");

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
    const mergedCloseable = computed(() =>
      props.closeable !== undefined
        ? props.closeable
        : componentConfig.value.closeable || false,
    );

    const rootClass = computed(() => {
      const classes = [
        bem(),
        bem("", mergedType.value),
        bem("", mergedSize.value),
      ];
      if (mergedPlain.value) classes.push(bem("", "plain"));
      if (mergedRound.value) classes.push(bem("", "round"));
      if (props.mark) classes.push(bem("", "mark"));
      return classes.join(" ");
    });

    const rootStyle = computed(() => {
      const style = {};
      if (props.color) {
        style.backgroundColor = props.color;
        style.borderColor = props.color;
      }
      if (props.textColor) {
        style.color = props.textColor;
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
      emit("click", e);
    }

    function handleClose(e) {
      emit("close", e);
    }

    return {
      rootClass,
      rootStyle,
      handleClick,
      mergedCloseable,
      handleClose,
      closeable: mergedCloseable,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-tag {
  display: inline-flex;
  align-items: center;
  padding: 0 var(--eli-spacing-sm);
  height: var(--eli-tag-height-medium);
  font-size: var(--eli-font-size-sm);
  border: 1px solid transparent;
  border-radius: var(--eli-radius-sm);
  box-sizing: border-box;
  white-space: nowrap;
  transition: all var(--eli-duration-fast) var(--eli-easing);
}

/* ========== 类型 ========== */
.eli-tag--default {
  background-color: var(--eli-color-bg-page);
  color: var(--eli-color-text-regular);
  border-color: var(--eli-color-border);
}

.eli-tag--primary {
  background-color: var(--eli-color-primary);
  color: #ffffff;
}

.eli-tag--success {
  background-color: var(--eli-color-success);
  color: #ffffff;
}

.eli-tag--warning {
  background-color: var(--eli-color-warning);
  color: #ffffff;
}

.eli-tag--danger {
  background-color: var(--eli-color-danger);
  color: #ffffff;
}

.eli-tag--info {
  background-color: var(--eli-color-info);
  color: #ffffff;
}

/* ========== 朴素 ========== */
.eli-tag--plain.eli-tag--primary {
  background-color: rgba(67, 97, 238, 0.1);
  color: var(--eli-color-primary);
  border-color: var(--eli-color-primary);
}
.eli-tag--plain.eli-tag--success {
  background-color: rgba(46, 196, 182, 0.1);
  color: var(--eli-color-success);
  border-color: var(--eli-color-success);
}
.eli-tag--plain.eli-tag--warning {
  background-color: rgba(255, 159, 28, 0.1);
  color: var(--eli-color-warning);
  border-color: var(--eli-color-warning);
}
.eli-tag--plain.eli-tag--danger {
  background-color: rgba(230, 57, 70, 0.1);
  color: var(--eli-color-danger);
  border-color: var(--eli-color-danger);
}
.eli-tag--plain.eli-tag--info {
  background-color: rgba(141, 153, 174, 0.1);
  color: var(--eli-color-info);
  border-color: var(--eli-color-info);
}

/* ========== 尺寸 ========== */
.eli-tag--large {
  height: var(--eli-tag-height-large);
  font-size: var(--eli-font-size-md);
  padding: 0 var(--eli-spacing-md);
}

.eli-tag--small {
  height: var(--eli-tag-height-small);
  font-size: var(--eli-font-size-xs);
  padding: 0 var(--eli-spacing-xs);
}

/* ========== 形状 ========== */
.eli-tag--round {
  border-radius: var(--eli-radius-round);
}

.eli-tag--mark {
  border-radius: 0 var(--eli-radius-round) var(--eli-radius-round) 0;
}

/* ========== 关闭按钮 ========== */
.eli-tag__close {
  margin-left: var(--eli-spacing-xs);
  font-size: var(--eli-font-size-xs);
  cursor: pointer;
  opacity: 0.6;
  transition: opacity var(--eli-duration-fast);
}

.eli-tag__close:active {
  opacity: 1;
}
</style>
