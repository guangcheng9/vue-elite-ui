<template>
  <EliButton
    v-bind="passThroughBindings"
    :type="mergedButtonProps.type"
    :size="mergedButtonProps.size"
    :plain="mergedButtonProps.plain"
    :round="mergedButtonProps.round"
    :block="mergedButtonProps.block"
    :disabled="mergedButtonProps.disabled"
    :loading="mergedButtonProps.loading"
    :custom-style="mergedStyle"
    :class="mergedClass"
    @click="handleClick"
  >
    <slot />
  </EliButton>
</template>

<script>
import { computed } from "vue";
import EliButton from "../../eli-button/eli-button.vue";
import { useConfig } from "../../../composables/useConfig.js";
import {
  RMB_BUTTON_PRESETS,
  RMB_BUTTON_VARIANTS,
} from "./rmb-button-presets.js";

function styleObjectToString(styleObject) {
  return Object.entries(styleObject)
    .map(([key, value]) => `${key}: ${value}`)
    .join("; ");
}

function mergeStyleValue(baseStyle, overrideStyle) {
  if (!overrideStyle) return baseStyle;

  if (typeof baseStyle === "string" || typeof overrideStyle === "string") {
    const baseString =
      typeof baseStyle === "string" ? baseStyle : styleObjectToString(baseStyle || {});
    const overrideString =
      typeof overrideStyle === "string"
        ? overrideStyle
        : styleObjectToString(overrideStyle || {});

    return [baseString, overrideString].filter(Boolean).join("; ");
  }

  return {
    ...(baseStyle || {}),
    ...(overrideStyle || {}),
  };
}

function mergeBooleanProp(propValue, buttonPropValue, presetValue, configValue, fallbackValue = false) {
  if (propValue !== undefined) return propValue;
  if (buttonPropValue !== undefined) return buttonPropValue;
  if (presetValue !== undefined) return presetValue;
  if (configValue !== undefined) return configValue;
  return fallbackValue;
}

export default {
  name: "EliRmbButton",
  components: {
    EliButton,
  },
  inheritAttrs: false,
  props: {
    variant: {
      type: String,
      default: "",
      validator: (val) => ["", ...RMB_BUTTON_VARIANTS].includes(val),
    },
    type: {
      type: String,
      default: "",
      validator: (val) =>
        ["", "default", "primary", "success", "warning", "danger", "info"].includes(val),
    },
    size: {
      type: String,
      default: "",
      validator: (val) => ["", "large", "medium", "small", "mini"].includes(val),
    },
    plain: {
      type: Boolean,
      default: undefined,
    },
    round: {
      type: Boolean,
      default: undefined,
    },
    block: {
      type: Boolean,
      default: undefined,
    },
    text: {
      type: Boolean,
      default: undefined,
    },
    disabled: {
      type: Boolean,
      default: undefined,
    },
    loading: {
      type: Boolean,
      default: undefined,
    },
    buttonProps: {
      type: Object,
      default: () => ({}),
    },
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["click"],
  setup(props, { attrs, emit }) {
    const { componentConfig } = useConfig("rmbButton");

    const mergedVariant = computed(() => {
      if (props.variant) return props.variant;
      if (props.text === true) return "text";
      if (componentConfig.value.variant) return componentConfig.value.variant;
      if (componentConfig.value.text === true) return "text";
      return "secondary";
    });

    const preset = computed(
      () => RMB_BUTTON_PRESETS[mergedVariant.value] || RMB_BUTTON_PRESETS.secondary,
    );

    const mergedButtonProps = computed(() => {
      const config = componentConfig.value || {};
      const extraProps = props.buttonProps || {};

      return {
        type: props.type || extraProps.type || preset.value.type || config.type || "default",
        size: props.size || extraProps.size || preset.value.size || config.size || "medium",
        plain: mergeBooleanProp(
          props.plain,
          extraProps.plain,
          preset.value.plain,
          config.plain,
          false,
        ),
        round: mergeBooleanProp(
          props.round,
          extraProps.round,
          preset.value.round,
          config.round,
          false,
        ),
        block: mergeBooleanProp(
          props.block,
          extraProps.block,
          preset.value.block,
          config.block,
          false,
        ),
        disabled: mergeBooleanProp(
          props.disabled,
          extraProps.disabled,
          preset.value.disabled,
          config.disabled,
        ),
        loading: mergeBooleanProp(
          props.loading,
          extraProps.loading,
          preset.value.loading,
          config.loading,
        ),
      };
    });

    const mergedClass = computed(() => [
      "eli-rmb-button",
      `eli-rmb-button--${mergedVariant.value}`,
      {
        "eli-rmb-button--loading": mergedButtonProps.value.loading,
        "eli-rmb-button--disabled": mergedButtonProps.value.disabled,
      },
    ]);

    const mergedStyle = computed(() => {
      const presetStyle = preset.value.cssVars || {};
      const buttonPropStyle = props.buttonProps?.customStyle;

      return mergeStyleValue(
        mergeStyleValue(presetStyle, buttonPropStyle),
        props.customStyle,
      );
    });

    const passThroughBindings = computed(() => ({
      ...attrs,
      ...(props.buttonProps || {}),
    }));

    function handleClick(event) {
      emit("click", event);
    }

    return {
      mergedButtonProps,
      mergedClass,
      mergedStyle,
      passThroughBindings,
      handleClick,
    };
  },
};
</script>

<style scoped>
.eli-rmb-button.eli-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--eli-rmb-button-min-width, 4.625rem);
  width: var(--eli-rmb-button-width, auto);
  height: var(--eli-rmb-button-height, 2.625rem);
  padding: 0 var(--eli-rmb-button-padding-x, 1.125rem);
  border-width: 0.0625rem;
  border-style: solid;
  border-color: var(--eli-rmb-button-border, #999999);
  border-radius: var(--eli-rmb-button-radius, 1.40625rem);
  background: var(--eli-rmb-button-bg, #ffffff);
  color: var(--eli-rmb-button-color, #333333);
  font-family: "PingFangSC-Regular", "PingFang SC", sans-serif;
  font-size: var(--eli-rmb-button-font-size, 1rem);
  font-weight: var(--eli-rmb-button-font-weight, 400);
  line-height: 1;
  box-shadow: var(--eli-rmb-button-shadow, none);
  flex: var(--eli-rmb-button-flex, initial);
  margin-left: var(--eli-rmb-button-margin-left, 0);
}

.eli-rmb-button.eli-button .eli-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.eli-rmb-button.eli-button--block {
  width: var(--eli-rmb-button-width, 100%);
}

.eli-rmb-button.eli-button--disabled,
.eli-rmb-button.eli-button:disabled {
  border-color: #eeeeee;
  background: #eeeeee;
  color: #cccccc;
  opacity: 1;
}

.eli-rmb-button--text.eli-button {
  min-width: 0;
}

.eli-rmb-button--text.eli-button--disabled,
.eli-rmb-button--text.eli-button:disabled {
  border-color: transparent;
  background: transparent;
  color: #cccccc;
}

.eli-rmb-button--group-left.eli-button,
.eli-rmb-button--group-right.eli-button {
  box-shadow: none;
}

.eli-rmb-button--footer.eli-button {
  max-width: none;
}
</style>
