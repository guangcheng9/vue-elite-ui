<template>
  <div v-bind="rootAttrs" :class="rootClass" :style="rootStyle" @click="handleRootClick">
    <component
      :is="isClickable ? 'button' : 'span'"
      v-bind="contentAttrs"
      class="eli-tag__content"
      :type="isClickable ? 'button' : undefined"
      @click="handleContentClick"
    >
      <span class="eli-tag__text"><slot>{{ text }}</slot></span>
    </component>
    <button
      v-if="mergedCloseable"
      class="eli-tag__close"
      type="button"
      aria-label="移除标签"
      @click.stop="handleClose"
      @keydown.stop
      @keyup.stop
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>
</template>

<script>
import { oneOf } from "../../utils/validator.js";
import { computed } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { addUnit } from "../../utils/platform.js";

const { name, bem } = createNamespace("tag");

export default {
  name,
  inheritAttrs: false,
  props: {
    type: {
      type: String,
      default: "",
      validator: oneOf(["", "default", "primary", "success", "warning", "danger", "info"]),
    },
    size: {
      type: String,
      default: "",
      validator: oneOf(["", "large", "medium", "small"]),
    },
    plain: { type: Boolean, default: undefined },
    round: { type: Boolean, default: undefined },
    mark: { type: Boolean, default: false },
    closeable: { type: Boolean, default: undefined },
    // undefined preserves the original pointer-only click contract.
    clickable: { type: Boolean, default: undefined },
    ellipsis: { type: Boolean, default: undefined },
    maxWidth: { type: [String, Number], default: undefined },
    text: { type: String, default: "" },
    color: { type: String, default: "" },
    textColor: { type: String, default: "" },
    customStyle: { type: [String, Object], default: "" },
  },
  emits: ["click", "close"],
  setup(props, { attrs, emit }) {
    const { componentConfig } = useConfig("tag");
    const mergedType = computed(() => props.type || componentConfig.value.type || "default");
    const mergedSize = computed(() => props.size || componentConfig.value.size || "medium");
    const resolveBoolean = (key, fallback = false) => computed(() =>
      props[key] !== undefined ? props[key] : (componentConfig.value[key] ?? fallback),
    );
    const mergedPlain = resolveBoolean("plain");
    const mergedRound = resolveBoolean("round");
    const mergedCloseable = resolveBoolean("closeable");
    const mergedEllipsis = resolveBoolean("ellipsis");
    const mergedClickable = computed(() =>
      props.clickable !== undefined ? props.clickable : componentConfig.value.clickable,
    );
    const isClickable = computed(() => mergedClickable.value === true);
    const isContentAttribute = (key) => isClickable.value && (key.startsWith("aria-") || key === "tabindex");
    const rootAttrs = computed(() => Object.fromEntries(
      Object.entries(attrs).filter(([key]) => !isContentAttribute(key)),
    ));
    const contentAttrs = computed(() => Object.fromEntries(
      Object.entries(attrs).filter(([key]) => isContentAttribute(key)),
    ));
    const rootClass = computed(() => {
      const classes = [bem(), bem("", mergedType.value), bem("", mergedSize.value)];
      if (mergedPlain.value) classes.push(bem("", "plain"));
      if (mergedRound.value) classes.push(bem("", "round"));
      if (props.mark) classes.push(bem("", "mark"));
      if (isClickable.value) classes.push(bem("", "clickable"));
      if (mergedEllipsis.value) classes.push(bem("", "ellipsis"));
      return classes;
    });
    const rootStyle = computed(() => {
      const style = {};
      const maxWidth = props.maxWidth !== undefined ? props.maxWidth : componentConfig.value.maxWidth;
      if (maxWidth !== undefined && maxWidth !== "") style.maxWidth = addUnit(maxWidth);
      if (props.color) {
        style.backgroundColor = props.color;
        style.borderColor = props.color;
      }
      if (props.textColor) style.color = props.textColor;
      return [style, props.customStyle];
    });
    function handleRootClick(event) {
      if (mergedClickable.value === undefined) emit("click", event);
    }
    function handleContentClick(event) {
      if (isClickable.value) emit("click", event);
    }
    function handleClose(event) {
      emit("close", event);
    }
    return {
      rootAttrs, contentAttrs, rootClass, rootStyle, isClickable, mergedCloseable,
      handleRootClick, handleContentClick, handleClose,
    };
  },
};
</script>

<style scoped>
.eli-tag {
  --eli-tag-type-bg: var(--eli-color-bg-page);
  --eli-tag-type-color: var(--eli-color-text-regular);
  --eli-tag-type-border: var(--eli-color-border);
  --eli-tag-type-plain-bg: var(--eli-color-bg-page);
  --eli-tag-type-plain-color: var(--eli-color-text-regular);
  --eli-tag-type-plain-border: var(--eli-color-border);
  display: inline-flex;
  align-items: center;
  min-width: 0;
  max-width: var(--eli-tag-max-width, 100%);
  min-height: var(--eli-tag-height, var(--eli-tag-size-height, var(--eli-tag-height-medium)));
  padding: 0 var(--eli-tag-padding-x, var(--eli-tag-size-padding-x, var(--eli-spacing-sm)));
  background: var(--eli-tag-bg, var(--eli-tag-type-bg));
  color: var(--eli-tag-color, var(--eli-tag-type-color));
  font-size: var(--eli-tag-font-size, var(--eli-tag-size-font-size, var(--eli-font-size-sm)));
  line-height: var(--eli-tag-line-height, 1.4);
  border: 1px solid var(--eli-tag-border, var(--eli-tag-type-border));
  border-radius: var(--eli-tag-radius, var(--eli-radius-sm));
  box-sizing: border-box;
  vertical-align: middle;
  white-space: nowrap;
  transition: background-color var(--eli-duration-fast), color var(--eli-duration-fast), border-color var(--eli-duration-fast);
}
.eli-tag--primary {
  --eli-tag-type-bg: var(--eli-color-primary);
  --eli-tag-type-color: #ffffff;
  --eli-tag-type-border: transparent;
  --eli-tag-type-plain-bg: var(--eli-tag-primary-plain-bg, rgba(67, 97, 238, 0.1));
  --eli-tag-type-plain-color: var(--eli-color-primary);
  --eli-tag-type-plain-border: var(--eli-color-primary);
}
.eli-tag--success {
  --eli-tag-type-bg: var(--eli-color-success);
  --eli-tag-type-color: #ffffff;
  --eli-tag-type-border: transparent;
  --eli-tag-type-plain-bg: var(--eli-tag-success-plain-bg, rgba(46, 196, 182, 0.1));
  --eli-tag-type-plain-color: var(--eli-color-success);
  --eli-tag-type-plain-border: var(--eli-color-success);
}
.eli-tag--warning {
  --eli-tag-type-bg: var(--eli-color-warning);
  --eli-tag-type-color: #ffffff;
  --eli-tag-type-border: transparent;
  --eli-tag-type-plain-bg: var(--eli-tag-warning-plain-bg, rgba(255, 159, 28, 0.1));
  --eli-tag-type-plain-color: var(--eli-color-warning);
  --eli-tag-type-plain-border: var(--eli-color-warning);
}
.eli-tag--danger {
  --eli-tag-type-bg: var(--eli-color-danger);
  --eli-tag-type-color: #ffffff;
  --eli-tag-type-border: transparent;
  --eli-tag-type-plain-bg: var(--eli-tag-danger-plain-bg, rgba(230, 57, 70, 0.1));
  --eli-tag-type-plain-color: var(--eli-color-danger);
  --eli-tag-type-plain-border: var(--eli-color-danger);
}
.eli-tag--info {
  --eli-tag-type-bg: var(--eli-color-info);
  --eli-tag-type-color: #ffffff;
  --eli-tag-type-border: transparent;
  --eli-tag-type-plain-bg: var(--eli-tag-info-plain-bg, rgba(141, 153, 174, 0.1));
  --eli-tag-type-plain-color: var(--eli-color-info);
  --eli-tag-type-plain-border: var(--eli-color-info);
}
.eli-tag--plain {
  background: var(--eli-tag-plain-bg, var(--eli-tag-type-plain-bg));
  color: var(--eli-tag-plain-color, var(--eli-tag-type-plain-color));
  border-color: var(--eli-tag-plain-border, var(--eli-tag-type-plain-border));
}
.eli-tag--large {
  --eli-tag-size-height: var(--eli-tag-height-large);
  --eli-tag-size-font-size: var(--eli-font-size-md);
  --eli-tag-size-padding-x: var(--eli-spacing-md);
}
.eli-tag--small {
  --eli-tag-size-height: var(--eli-tag-height-small);
  --eli-tag-size-font-size: var(--eli-font-size-xs);
  --eli-tag-size-padding-x: var(--eli-spacing-xs);
}
.eli-tag--round { border-radius: var(--eli-radius-round); }
.eli-tag--mark { border-radius: 0 var(--eli-radius-round) var(--eli-radius-round) 0; }
.eli-tag__content {
  display: block;
  flex: 1 1 auto;
  min-width: 0;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-align: inherit;
  white-space: inherit;
  appearance: none;
}
.eli-tag--clickable .eli-tag__content { cursor: pointer; }
.eli-tag__text { display: block; min-width: 0; }
.eli-tag--ellipsis .eli-tag__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.eli-tag__close {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--eli-tag-close-size, 1rem);
  height: var(--eli-tag-close-size, 1rem);
  padding: 0;
  margin: 0 0 0 var(--eli-spacing-xs);
  border: 0;
  border-radius: var(--eli-radius-xs);
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 1;
  cursor: pointer;
  appearance: none;
}
.eli-tag__content:focus-visible, .eli-tag__close:focus-visible {
  outline: 0.125rem solid var(--eli-tag-focus-color, currentColor);
  outline-offset: 0.125rem;
}
.eli-tag__close:active { opacity: 0.65; }
</style>
