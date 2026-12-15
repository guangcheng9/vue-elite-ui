<template>
  <div :class="rootClass" :style="rootStyle">
    <!-- loading 图标 -->
    <div
      v-if="mergedType === 'circular'"
      class="eli-loading__circular"
      :style="iconStyle"
    />
    <div v-else class="eli-loading__spinner" :style="iconStyle">
      <div v-for="i in 12" :key="i" class="eli-loading__dot" />
    </div>

    <!-- 文本 -->
    <span
      v-if="text"
      class="eli-loading__text"
      :class="{ 'eli-loading__text--vertical': mergedVertical }"
      :style="textStyle"
    >
      {{ text }}
    </span>

    <slot />
  </div>
</template>

<script>
import { oneOf } from "../../utils/validator.js";
import { computed } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { addUnit } from "../../utils/platform.js";

const { name, bem } = createNamespace("loading");

export default {
  name,
  props: {
    // 类型: circular | spinner
    type: {
      type: String,
      default: "",
      validator: oneOf(["", "circular", "spinner"]),
    },
    // 图标大小
    size: {
      type: [Number, String],
      default: undefined,
    },
    // 颜色
    color: {
      type: String,
      default: "",
    },
    // 文字
    text: {
      type: String,
      default: "",
    },
    // 文字尺寸
    textSize: {
      type: [Number, String],
      default: "",
    },
    // 文字颜色
    textColor: {
      type: String,
      default: "",
    },
    // 垂直排列
    vertical: {
      type: Boolean,
      default: undefined,
    },
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  setup(props) {
    const { componentConfig } = useConfig("loading");

    const mergedType = computed(
      () => props.type || componentConfig.value.type || "circular",
    );
    const mergedSize = computed(() =>
      props.size !== undefined
        ? props.size
        : componentConfig.value.size || "var(--eli-loading-size)",
    );
    const mergedVertical = computed(() =>
      props.vertical !== undefined
        ? props.vertical
        : componentConfig.value.vertical || false,
    );

    const rootClass = computed(() => {
      const classes = [bem()];
      if (mergedVertical.value) classes.push(bem("", "vertical"));
      return classes.join(" ");
    });

    const rootStyle = computed(() => {
      const style = {};
      if (props.color) {
        style.color = props.color;
      }
      if (typeof props.customStyle === "string") {
        return [style, props.customStyle];
      }
      if (typeof props.customStyle === "object") {
        Object.assign(style, props.customStyle);
      }
      return style;
    });

    const iconStyle = computed(() => {
      const size = addUnit(mergedSize.value);
      return {
        width: size,
        height: size,
      };
    });

    const textStyle = computed(() => {
      const style = {};
      if (props.textSize) {
        style.fontSize = addUnit(props.textSize);
      }
      if (props.textColor) {
        style.color = props.textColor;
      }
      return style;
    });

    return {
      mergedType,
      rootClass,
      rootStyle,
      iconStyle,
      textStyle,
      mergedVertical,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-loading {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--eli-color-primary);
}

.eli-loading--vertical {
  flex-direction: column;
}

/* ========== Circular ========== */
.eli-loading__circular {
  width: var(--eli-loading-size);
  height: var(--eli-loading-size);
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: eli-rotate 0.8s linear infinite;
  box-sizing: border-box;
}

/* ========== Spinner ========== */
.eli-loading__spinner {
  position: relative;
  width: var(--eli-loading-size);
  height: var(--eli-loading-size);
  animation: eli-rotate 0.8s steps(12) infinite;
}

.eli-loading__dot {
  position: absolute;
  top: 0;
  left: 50%;
  width: 2px;
  height: 25%;
  margin-left: -1px;
  background-color: currentColor;
  border-radius: 40%;
  transform-origin: center bottom;
  opacity: 0;
}

.eli-loading__dot:nth-child(1) {
  transform: rotate(0deg);
  opacity: 1;
}
.eli-loading__dot:nth-child(2) {
  transform: rotate(30deg);
  opacity: 0.917;
}
.eli-loading__dot:nth-child(3) {
  transform: rotate(60deg);
  opacity: 0.833;
}
.eli-loading__dot:nth-child(4) {
  transform: rotate(90deg);
  opacity: 0.75;
}
.eli-loading__dot:nth-child(5) {
  transform: rotate(120deg);
  opacity: 0.667;
}
.eli-loading__dot:nth-child(6) {
  transform: rotate(150deg);
  opacity: 0.583;
}
.eli-loading__dot:nth-child(7) {
  transform: rotate(180deg);
  opacity: 0.5;
}
.eli-loading__dot:nth-child(8) {
  transform: rotate(210deg);
  opacity: 0.417;
}
.eli-loading__dot:nth-child(9) {
  transform: rotate(240deg);
  opacity: 0.333;
}
.eli-loading__dot:nth-child(10) {
  transform: rotate(270deg);
  opacity: 0.25;
}
.eli-loading__dot:nth-child(11) {
  transform: rotate(300deg);
  opacity: 0.167;
}
.eli-loading__dot:nth-child(12) {
  transform: rotate(330deg);
  opacity: 0.083;
}

/* ========== 文字 ========== */
.eli-loading__text {
  margin-left: var(--eli-spacing-sm);
  font-size: var(--eli-font-size-md);
  color: var(--eli-color-text-secondary);
}

.eli-loading__text--vertical {
  margin-left: 0;
  margin-top: var(--eli-spacing-sm);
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
