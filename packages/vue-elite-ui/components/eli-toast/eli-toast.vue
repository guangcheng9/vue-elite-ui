<template>
  <Teleport to="body">
    <div
      v-if="visible && mergedOverlay"
      class="eli-toast__overlay"
      aria-hidden="true"
      @click.stop
      @wheel.prevent
      @touchmove.prevent
    />
    <div
      v-if="visible"
      v-bind="$attrs"
      :class="rootClass"
      :style="rootStyle"
      role="status"
    >
      <!-- 图标区域 -->
      <div v-if="type !== 'text'" class="eli-toast__icon">
        <div v-if="type === 'loading'" class="eli-toast__loading" />
        <span v-else-if="type === 'success'" class="eli-toast__icon-text">✓</span>
        <span v-else-if="type === 'fail'" class="eli-toast__icon-text">✕</span>
      </div>

      <!-- 文本 -->
      <span class="eli-toast__text">{{ message }}</span>
    </div>
  </Teleport>
</template>

<script>
import { oneOf } from "../../utils/validator.js";
import { ref, computed, onBeforeUnmount, watch } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";

const { name, bem } = createNamespace("toast");

export default {
  name,
  inheritAttrs: false,
  props: {
    // 是否显示
    show: {
      type: Boolean,
      default: false,
    },
    // 消息内容
    message: {
      type: String,
      default: "",
    },
    // 类型: text | success | fail | loading
    type: {
      type: String,
      default: "text",
      validator: oneOf(["text", "success", "fail", "loading"]),
    },
    // 位置: top | center | bottom
    position: {
      type: String,
      default: "",
      validator: oneOf(["", "top", "center", "bottom"]),
    },
    // 展示时长 (ms), 0 为不自动关闭
    duration: {
      type: Number,
      default: undefined,
    },
    // 是否显示遮罩
    overlay: {
      type: Boolean,
      default: undefined,
    },
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["update:show", "close"],
  setup(props, { emit }) {
    const { componentConfig } = useConfig("toast");

    const visible = ref(props.show);
    let timer = null;

    const mergedPosition = computed(
      () => props.position || componentConfig.value.position || "center",
    );
    const mergedDuration = computed(() =>
      props.duration !== undefined
        ? props.duration
        : (componentConfig.value.duration ?? 2000),
    );
    const mergedOverlay = computed(() =>
      props.overlay !== undefined
        ? props.overlay
        : (componentConfig.value.overlay ?? false),
    );

    const rootClass = computed(() => {
      const classes = [
        bem(),
        bem("", mergedPosition.value),
        bem("", props.type),
      ];
      if (mergedOverlay.value) classes.push(bem("", "overlay"));
      return classes.join(" ");
    });

    const rootStyle = computed(() => {
      const style = {};
      if (typeof props.customStyle === "string") {
        return [style, props.customStyle];
      }
      if (typeof props.customStyle === "object") {
        Object.assign(style, props.customStyle);
      }
      return style;
    });

    function startTimer() {
      clearTimer();
      if (
        typeof window !== "undefined"
        && mergedDuration.value > 0
        && props.type !== "loading"
      ) {
        timer = setTimeout(() => {
          close();
        }, mergedDuration.value);
      }
    }

    function clearTimer() {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
    }

    function close() {
      clearTimer();
      if (!visible.value) return;
      visible.value = false;
      emit("update:show", false);
      emit("close");
    }

    watch(
      () => props.show,
      (val) => {
        const wasVisible = visible.value;
        visible.value = val;
        if (val) {
          startTimer();
        } else {
          clearTimer();
          if (wasVisible) emit("close");
        }
      },
      { immediate: true },
    );

    watch([mergedDuration, () => props.type], () => {
      if (visible.value) startTimer();
    });

    onBeforeUnmount(clearTimer);

    return {
      visible,
      rootClass,
      rootStyle,
      mergedOverlay,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-toast__overlay {
  position: fixed;
  inset: 0;
  z-index: calc(var(--eli-z-index-toast) - 1);
  background: transparent;
  pointer-events: auto;
  touch-action: none;
}

.eli-toast {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  z-index: var(--eli-z-index-toast);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--eli-spacing-md) var(--eli-spacing-lg);
  max-width: 70%;
  background-color: rgba(26, 26, 46, 0.88);
  color: #ffffff;
  border-radius: var(--eli-radius-lg);
  font-size: var(--eli-font-size-md);
  word-break: break-word;
  box-shadow: var(--eli-shadow-lg);
  pointer-events: none;
  animation: eli-toast-fadein var(--eli-duration-fast) var(--eli-easing);
}

/* 位置 */
.eli-toast--top {
  top: 15%;
}

.eli-toast--center {
  top: 50%;
  transform: translate(-50%, -50%);
}

.eli-toast--bottom {
  bottom: 15%;
}

/* 带图标的 toast */
.eli-toast--success,
.eli-toast--fail,
.eli-toast--loading {
  min-width: var(--eli-toast-card-min-size);
  min-height: var(--eli-toast-card-min-size);
  padding: var(--eli-spacing-lg);
}

/* 图标 */
.eli-toast__icon {
  margin-bottom: var(--eli-spacing-sm);
}

.eli-toast__icon-text {
  font-size: var(--eli-toast-icon-size);
  font-weight: bold;
}

/* loading 动画 */
.eli-toast__loading {
  width: var(--eli-toast-icon-size);
  height: var(--eli-toast-icon-size);
  border: 3px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: eli-rotate 0.8s linear infinite;
}

.eli-toast__text {
  text-align: center;
  line-height: var(--eli-line-height-md);
}

/* 遮罩模式 - 阻止点击穿透 */
.eli-toast--overlay {
  pointer-events: auto;
}

@keyframes eli-toast-fadein {
  from {
    opacity: 0;
    transform: translateX(-50%) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) scale(1);
  }
}

.eli-toast--center {
  animation-name: eli-toast-fadein-center;
}

@keyframes eli-toast-fadein-center {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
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
