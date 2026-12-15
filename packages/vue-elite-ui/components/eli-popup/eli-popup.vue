<template>
  <!-- 遮罩层 -->
  <div
    v-if="show"
    class="eli-popup__overlay"
    :style="mergedOverlayStyle"
    @click="handleOverlayClick"
  />

  <!-- 弹出层 -->
  <div v-if="show" :class="rootClass" :style="rootStyle">
    <!-- 关闭按钮 -->
    <div v-if="mergedCloseable" class="eli-popup__close" @click="handleClose">
      ✕
    </div>

    <slot />
  </div>
</template>

<script>
import { oneOf } from "../../utils/validator.js";
import { computed, watch } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { addUnit } from "../../utils/platform.js";

const { name, bem } = createNamespace("popup");

export default {
  name,
  props: {
    // 是否显示
    show: {
      type: Boolean,
      default: false,
    },
    // 弹出位置: top | bottom | left | right | center
    position: {
      type: String,
      default: "",
      validator: oneOf(["", "top", "bottom", "left", "right", "center"]),
    },
    // 圆角
    round: {
      type: Boolean,
      default: undefined,
    },
    // 是否可关闭
    closeable: {
      type: Boolean,
      default: undefined,
    },
    // 点击遮罩关闭
    closeOnClickOverlay: {
      type: Boolean,
      default: undefined,
    },
    // 动画时长 (ms)
    duration: {
      type: Number,
      default: undefined,
    },
    // 顶部/底部弹出层高度
    height: {
      type: [String, Number],
      default: undefined,
    },
    // 左侧/右侧弹出层宽度
    width: {
      type: [String, Number],
      default: undefined,
    },
    // 自定义遮罩样式
    overlayStyle: {
      type: [String, Object],
      default: "",
    },
    // 自定义样式
    customStyle: {
      type: [String, Object],
      default: "",
    },
    // z-index
    zIndex: {
      type: Number,
      default: undefined,
    },
    // 安全区适配
    safeAreaInsetBottom: {
      type: Boolean,
      default: true,
    },
  },
  emits: ["update:show", "open", "close", "click-overlay"],
  setup(props, { emit }) {
    const { componentConfig } = useConfig("popup");

    const mergedPosition = computed(
      () => props.position || componentConfig.value.position || "bottom",
    );
    const mergedRound = computed(() =>
      props.round !== undefined
        ? props.round
        : (componentConfig.value.round ?? false),
    );
    const mergedCloseable = computed(() =>
      props.closeable !== undefined
        ? props.closeable
        : (componentConfig.value.closeable ?? false),
    );
    const mergedCloseOnClickOverlay = computed(() =>
      props.closeOnClickOverlay !== undefined
        ? props.closeOnClickOverlay
        : (componentConfig.value.closeOnClickOverlay ?? true),
    );
    const mergedDuration = computed(() =>
      props.duration !== undefined
        ? props.duration
        : (componentConfig.value.duration ?? 300),
    );
    const mergedHeight = computed(() =>
      props.height !== undefined ? props.height : componentConfig.value.height,
    );
    const mergedWidth = computed(() =>
      props.width !== undefined ? props.width : componentConfig.value.width,
    );

    const rootClass = computed(() => {
      const classes = [bem(), bem("", mergedPosition.value)];
      if (mergedRound.value) classes.push(bem("", "round"));
      if (
        props.safeAreaInsetBottom &&
        ["bottom"].includes(mergedPosition.value)
      ) {
        classes.push(bem("", "safe"));
      }
      return classes.join(" ");
    });

    const rootStyle = computed(() => {
      const style = {
        transitionDuration: `${mergedDuration.value}ms`,
        animationDuration: `${mergedDuration.value}ms`,
      };
      if (props.zIndex !== undefined) {
        style.zIndex = props.zIndex;
      }
      if (
        mergedHeight.value !== undefined &&
        ["top", "bottom"].includes(mergedPosition.value)
      ) {
        style.height = addUnit(mergedHeight.value);
      }
      if (
        mergedWidth.value !== undefined &&
        ["left", "right"].includes(mergedPosition.value)
      ) {
        style.width = addUnit(mergedWidth.value);
      }
      if (typeof props.customStyle === "string") {
        return [style, props.customStyle];
      }
      if (typeof props.customStyle === "object") {
        Object.assign(style, props.customStyle);
      }
      return style;
    });

    const mergedOverlayStyle = computed(() => {
      const style = {
        animationDuration: `${mergedDuration.value}ms`,
      };
      if (props.zIndex !== undefined) {
        style.zIndex = props.zIndex - 1;
      }
      if (typeof props.overlayStyle === "string") {
        return [style, props.overlayStyle];
      }
      if (typeof props.overlayStyle === "object") {
        Object.assign(style, props.overlayStyle);
      }
      return style;
    });

    function handleOverlayClick() {
      emit("click-overlay");
      if (mergedCloseOnClickOverlay.value) {
        handleClose();
      }
    }

    function handleClose() {
      if (!props.show) return;
      emit("update:show", false);
    }

    watch(
      () => props.show,
      (val) => {
        if (val) {
          emit("open");
        } else {
          emit("close");
        }
      },
    );

    return {
      rootClass,
      rootStyle,
      mergedOverlayStyle,
      mergedCloseable,
      handleOverlayClick,
      handleClose,
    };
  },
};
</script>

<style lang="css" scoped>
/* ========== 遮罩 ========== */
.eli-popup__overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: var(--eli-color-bg-overlay);
  z-index: var(--eli-z-index-overlay);
  animation: eli-overlay-fadein var(--eli-duration-normal) var(--eli-easing);
}

/* ========== 弹出层 ========== */
.eli-popup {
  position: fixed;
  z-index: var(--eli-z-index-popup);
  background-color: var(--eli-color-bg-card);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  box-sizing: border-box;
  max-height: 100%;
  max-width: 100%;
  transition: transform var(--eli-duration-normal) var(--eli-easing);
}

/* ========== 位置 ========== */
.eli-popup--center {
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: var(--eli-radius-lg);
  min-width: var(--eli-popup-center-min-width);
  animation: eli-popup-center-in var(--eli-duration-normal) var(--eli-easing);
}

.eli-popup--bottom {
  bottom: 0;
  left: 0;
  width: 100%;
  animation: eli-popup-slide-up var(--eli-duration-normal) var(--eli-easing);
}

.eli-popup--top {
  top: 0;
  left: 0;
  width: 100%;
  animation: eli-popup-slide-down var(--eli-duration-normal) var(--eli-easing);
}

.eli-popup--left {
  top: 0;
  left: 0;
  height: 100%;
  animation: eli-popup-slide-right var(--eli-duration-normal) var(--eli-easing);
}

.eli-popup--right {
  top: 0;
  right: 0;
  height: 100%;
  animation: eli-popup-slide-left var(--eli-duration-normal) var(--eli-easing);
}

/* ========== 圆角 ========== */
.eli-popup--round.eli-popup--bottom {
  border-radius: var(--eli-radius-xl) var(--eli-radius-xl) 0 0;
}

.eli-popup--round.eli-popup--top {
  border-radius: 0 0 var(--eli-radius-xl) var(--eli-radius-xl);
}

.eli-popup--round.eli-popup--left {
  border-radius: 0 var(--eli-radius-xl) var(--eli-radius-xl) 0;
}

.eli-popup--round.eli-popup--right {
  border-radius: var(--eli-radius-xl) 0 0 var(--eli-radius-xl);
}

/* ========== 安全区 ========== */
.eli-popup--safe {
  padding-bottom: env(safe-area-inset-bottom);
}

/* ========== 关闭按钮 ========== */
.eli-popup__close {
  position: absolute;
  top: var(--eli-spacing-md);
  right: var(--eli-spacing-md);
  width: var(--eli-popup-close-size);
  height: var(--eli-popup-close-size);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--eli-font-size-lg);
  color: var(--eli-color-text-secondary);
  cursor: pointer;
  z-index: 1;
}

.eli-popup__close:active {
  opacity: 0.6;
}

/* ========== 动画 ========== */
@keyframes eli-overlay-fadein {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes eli-popup-center-in {
  from {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.85);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
}

@keyframes eli-popup-slide-up {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

@keyframes eli-popup-slide-down {
  from {
    transform: translateY(-100%);
  }
  to {
    transform: translateY(0);
  }
}

@keyframes eli-popup-slide-right {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(0);
  }
}

@keyframes eli-popup-slide-left {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}
</style>
