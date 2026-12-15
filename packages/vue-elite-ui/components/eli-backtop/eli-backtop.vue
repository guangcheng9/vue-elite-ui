<template>
  <Teleport :to="teleportTarget || 'body'" :disabled="!teleportTarget">
    <Transition name="eli-backtop-fade">
      <button
        v-if="shouldShow"
        v-bind="$attrs"
        :class="rootClass"
        :style="[rootStyle, $attrs.style]"
        type="button"
        @click="handleClick"
      >
        <span v-if="$slots.prefix" class="eli-backtop__prefix">
          <slot name="prefix" />
        </span>
        <span class="eli-backtop__content"><slot>顶部</slot></span>
        <span v-if="$slots.suffix" class="eli-backtop__suffix">
          <slot name="suffix" />
        </span>
      </button>
    </Transition>
  </Teleport>
</template>

<script>
import { oneOf } from "../../utils/validator.js";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { addUnit } from "../../utils/platform.js";

const { name, bem } = createNamespace("backtop");

export default {
  name,
  inheritAttrs: false,
  props: {
    target: {
      type: [String, Object],
      default: undefined,
    },
    positionMode: {
      type: String,
      default: undefined,
      validator: oneOf(["viewport", "container", undefined]),
    },
    container: {
      type: [String, Object],
      default: undefined,
    },
    right: {
      type: [String, Number],
      default: undefined,
    },
    bottom: {
      type: [String, Number],
      default: undefined,
    },
    offset: {
      type: Number,
      default: undefined,
    },
    duration: {
      type: Number,
      default: undefined,
    },
    immediate: {
      type: Boolean,
      default: undefined,
    },
    visible: {
      type: Boolean,
      default: undefined,
    },
    zIndex: {
      type: Number,
      default: undefined,
    },
    teleportTo: {
      type: String,
      default: "",
    },
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["click", "show", "hide"],
  setup(props, { emit }) {
    const { componentConfig, globalConfig } = useConfig("backtop");

    const currentTarget = ref(null);
    const currentContainer = ref(null);
    const autoVisible = ref(false);
    const animationFrameId = ref(0);
    const lastVisibleState = ref(false);
    const patchedContainerPosition = ref("");
    const hasPatchedContainerPosition = ref(false);

    const mergedPositionMode = computed(() =>
      props.positionMode || componentConfig.value.positionMode || "viewport",
    );
    const mergedRight = computed(() =>
      props.right !== undefined
        ? props.right
        : (componentConfig.value.right ?? "1rem"),
    );
    const mergedBottom = computed(() =>
      props.bottom !== undefined
        ? props.bottom
        : (componentConfig.value.bottom ?? "5rem"),
    );
    const mergedOffset = computed(() =>
      props.offset !== undefined
        ? props.offset
        : (componentConfig.value.offset ?? 200),
    );
    const mergedDuration = computed(() =>
      props.duration !== undefined
        ? props.duration
        : (componentConfig.value.duration ?? 300),
    );
    const mergedImmediate = computed(() =>
      props.immediate !== undefined
        ? props.immediate
        : (componentConfig.value.immediate ?? false),
    );
    const mergedZIndex = computed(() =>
      props.zIndex !== undefined
        ? props.zIndex
        : (componentConfig.value.zIndex ?? (globalConfig.zIndex + 400)),
    );
    const shouldShow = computed(() =>
      props.visible !== undefined ? props.visible : autoVisible.value,
    );
    const canUseContainerMode = computed(() =>
      !!currentContainer.value
      && currentContainer.value !== currentTarget.value,
    );
    const actualPositionMode = computed(() => {
      if (
        mergedPositionMode.value === "container"
        && canUseContainerMode.value
      ) {
        return "container";
      }

      return "viewport";
    });
    const teleportTarget = computed(() => {
      if (actualPositionMode.value === "container") {
        return currentContainer.value;
      }

      return props.teleportTo || null;
    });

    const rootClass = computed(() =>
      [bem(), bem("", actualPositionMode.value)].join(" "),
    );

    const rootStyle = computed(() => {
      const style = {
        right: addUnit(mergedRight.value),
        bottom: addUnit(mergedBottom.value),
      };

      if (mergedZIndex.value !== undefined) {
        style.zIndex = mergedZIndex.value;
      }
      if (actualPositionMode.value === "container") {
        style.position = "absolute";
      }

      if (typeof props.customStyle === "string") {
        return [style, props.customStyle];
      }
      if (typeof props.customStyle === "object") {
        Object.assign(style, props.customStyle);
      }

      return style;
    });

    function resolveElement(source, fallbackWindow = false) {
      if (typeof window === "undefined" || typeof document === "undefined") {
        return fallbackWindow ? null : null;
      }

      if (!source) {
        return fallbackWindow ? window : null;
      }

      if (typeof source === "string") {
        return document.querySelector(source);
      }

      if (source && typeof source.addEventListener === "function") {
        return source;
      }

      return fallbackWindow ? window : null;
    }

    function resolveTarget() {
      return resolveElement(props.target, true);
    }

    function resolveContainer() {
      return resolveElement(props.container, false);
    }

    function getScrollTop(target) {
      if (!target || typeof window === "undefined") return 0;

      if (target === window) {
        return (
          window.pageYOffset ||
          document.documentElement.scrollTop ||
          document.body.scrollTop ||
          0
        );
      }

      return target.scrollTop || 0;
    }

    function setScrollTop(target, value) {
      if (!target || typeof window === "undefined") return;

      if (target === window) {
        window.scrollTo(0, value);
        return;
      }

      target.scrollTop = value;
    }

    function syncVisibleState() {
      autoVisible.value = getScrollTop(currentTarget.value) >= mergedOffset.value;
    }

    function bindTarget() {
      unbindTarget();
      currentTarget.value = resolveTarget();

      if (
        currentTarget.value &&
        typeof currentTarget.value.addEventListener === "function"
      ) {
        currentTarget.value.addEventListener("scroll", syncVisibleState, {
          passive: true,
        });
      }

      syncVisibleState();
    }

    function patchContainerPosition() {
      restoreContainerPosition();

      if (
        actualPositionMode.value !== "container"
        || !currentContainer.value
        || typeof window === "undefined"
      ) {
        return;
      }

      const computedStyle = window.getComputedStyle(currentContainer.value);
      if (computedStyle.position !== "static") {
        return;
      }

      patchedContainerPosition.value = currentContainer.value.style.position;
      hasPatchedContainerPosition.value = true;
      currentContainer.value.style.position = "relative";
    }

    function bindContainer() {
      restoreContainerPosition();
      currentContainer.value = resolveContainer();
      patchContainerPosition();
    }

    function unbindTarget() {
      if (
        currentTarget.value &&
        typeof currentTarget.value.removeEventListener === "function"
      ) {
        currentTarget.value.removeEventListener("scroll", syncVisibleState);
      }
      currentTarget.value = null;
    }

    function restoreContainerPosition() {
      if (
        currentContainer.value
        && hasPatchedContainerPosition.value
      ) {
        currentContainer.value.style.position = patchedContainerPosition.value;
      }

      patchedContainerPosition.value = "";
      hasPatchedContainerPosition.value = false;
    }

    function unbindContainer() {
      restoreContainerPosition();
      currentContainer.value = null;
    }

    function stopAnimation() {
      if (animationFrameId.value) {
        cancelAnimationFrame(animationFrameId.value);
        animationFrameId.value = 0;
      }
    }

    function scrollToTop(target) {
      const startTop = getScrollTop(target);
      if (startTop <= 0) return;

      if (mergedImmediate.value || mergedDuration.value <= 0) {
        setScrollTop(target, 0);
        return;
      }

      const startTime = performance.now();
      const duration = mergedDuration.value;

      stopAnimation();

      const step = (timestamp) => {
        const progress = Math.min((timestamp - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setScrollTop(target, Math.round(startTop * (1 - eased)));

        if (progress < 1) {
          animationFrameId.value = requestAnimationFrame(step);
          return;
        }

        setScrollTop(target, 0);
        animationFrameId.value = 0;
      };

      animationFrameId.value = requestAnimationFrame(step);
    }

    function handleClick(event) {
      emit("click", event);
      scrollToTop(currentTarget.value || resolveTarget());
    }

    watch(
      () => props.target,
      async () => {
        await nextTick();
        bindTarget();
      },
    );

    watch(
      () => props.container,
      async () => {
        await nextTick();
        bindContainer();
      },
    );

    watch(
      () => mergedPositionMode.value,
      async () => {
        await nextTick();
        bindContainer();
      },
    );

    watch(
      () => mergedOffset.value,
      () => {
        if (props.visible === undefined) {
          syncVisibleState();
        }
      },
    );

    watch(
      shouldShow,
      (value) => {
        if (value === lastVisibleState.value) return;
        lastVisibleState.value = value;
        emit(value ? "show" : "hide");
      },
      { immediate: true },
    );

    onMounted(async () => {
      await nextTick();
      bindTarget();
      bindContainer();
    });

    onBeforeUnmount(() => {
      stopAnimation();
      unbindTarget();
      unbindContainer();
    });

    return {
      rootClass,
      rootStyle,
      shouldShow,
      teleportTarget,
      handleClick,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-backtop {
  position: fixed;
  right: 1rem;
  bottom: 5rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--eli-spacing-xs);
  min-width: var(--eli-backtop-size);
  height: var(--eli-backtop-size);
  padding: 0 var(--eli-spacing-md);
  border: none;
  border-radius: var(--eli-radius-round);
  background: var(--eli-backtop-bg);
  color: var(--eli-backtop-color);
  box-shadow: var(--eli-backtop-shadow);
  font-size: var(--eli-font-size-sm);
  font-weight: var(--eli-font-weight-medium);
  line-height: 1;
  cursor: pointer;
  transition:
    transform var(--eli-duration-fast) var(--eli-easing),
    box-shadow var(--eli-duration-fast) var(--eli-easing),
    opacity var(--eli-duration-fast) var(--eli-easing);
}

.eli-backtop:hover {
  transform: translateY(-0.125rem);
  box-shadow: var(--eli-shadow-lg);
}

.eli-backtop__prefix,
.eli-backtop__suffix,
.eli-backtop__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.eli-backtop__content {
  white-space: nowrap;
}

.eli-backtop-fade-enter-active,
.eli-backtop-fade-leave-active {
  transition:
    opacity var(--eli-duration-fast) var(--eli-easing),
    transform var(--eli-duration-fast) var(--eli-easing);
}

.eli-backtop-fade-enter-from,
.eli-backtop-fade-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}
</style>
