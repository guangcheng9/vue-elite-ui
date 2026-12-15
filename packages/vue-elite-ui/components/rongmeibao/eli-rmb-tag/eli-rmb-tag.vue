<template>
  <EliTag
    v-bind="{ ...passThroughAttrs, ...mergedTagProps }"
    :class="['eli-rmb-tag', `eli-rmb-tag--${mergedVariant}`]"
    :custom-style="mergedStyle"
    @click="handleClick"
    @close="handleClose"
  >
    <template v-if="$slots.default" #default><slot /></template>
  </EliTag>
</template>

<script>
import { oneOf } from "../../../utils/validator.js";
import { computed, normalizeStyle } from "vue";
import EliTag from "../../eli-tag/eli-tag.vue";
import { useConfig } from "../../../composables/useConfig.js";
import { RMB_TAG_PRESETS, RMB_TAG_VARIANTS, getRmbTagSizeVars } from "./rmb-tag-presets.js";

const booleanProps = ["plain", "round", "mark", "closeable", "clickable", "ellipsis"];

export default {
  name: "EliRmbTag",
  components: { EliTag },
  inheritAttrs: false,
  props: {
    variant: {
      type: String, default: "",
      validator: oneOf(["", ...RMB_TAG_VARIANTS]),
    },
    text: { type: String, default: undefined },
    size: {
      type: String, default: "",
      validator: oneOf(["", "small", "medium", "large"]),
    },
    plain: { type: Boolean, default: undefined },
    round: { type: Boolean, default: undefined },
    mark: { type: Boolean, default: undefined },
    closeable: { type: Boolean, default: undefined },
    clickable: { type: Boolean, default: undefined },
    ellipsis: { type: Boolean, default: undefined },
    maxWidth: { type: [String, Number], default: undefined },
    tagProps: { type: Object, default: () => ({}) },
    customStyle: { type: [String, Object], default: "" },
  },
  emits: ["click", "close"],
  setup(props, { attrs, emit }) {
    const { componentConfig } = useConfig("rmbTag");
    const mergedVariant = computed(() => {
      const value = props.variant || componentConfig.value.variant || "default";
      return RMB_TAG_VARIANTS.includes(value) ? value : "default";
    });
    const preset = computed(() => RMB_TAG_PRESETS[mergedVariant.value]);
    const mergedTagProps = computed(() => {
      const config = componentConfig.value || {};
      const extraProps = props.tagProps || {};
      const result = {
        text: props.text !== undefined ? props.text : "",
        size: props.size || preset.value.size || config.size || "medium",
        maxWidth: props.maxWidth !== undefined ? props.maxWidth : (config.maxWidth ?? "100%"),
      };
      for (const key of booleanProps) {
        result[key] = props[key] !== undefined ? props[key] : (preset.value[key] ?? config[key] ?? false);
      }
      for (const key of ["color", "textColor"]) {
        if (extraProps[key] !== undefined) result[key] = extraProps[key];
      }
      return result;
    });
    const mergedStyle = computed(() => normalizeStyle([
      preset.value.cssVars,
      getRmbTagSizeVars(mergedTagProps.value.size),
      props.customStyle,
    ]));
    const passThroughAttrs = computed(() => Object.fromEntries(
      Object.entries(attrs).filter(([key]) =>
        ["class", "style", "id", "title"].includes(key) ||
        (key === "tabindex" && mergedTagProps.value.clickable) ||
        key.startsWith("aria-") || key.startsWith("data-"),
      ),
    ));
    function handleClick(event) { emit("click", event); }
    function handleClose(event) { emit("close", event); }
    return { mergedVariant, mergedTagProps, mergedStyle, passThroughAttrs, handleClick, handleClose };
  },
};
</script>
