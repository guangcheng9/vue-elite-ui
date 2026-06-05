<template>
  <EliBacktop
    v-bind="passThroughBindings"
    :target="mergedBacktopProps.target"
    :position-mode="mergedBacktopProps.positionMode"
    :container="mergedBacktopProps.container"
    :right="mergedBacktopProps.right"
    :bottom="mergedBacktopProps.bottom"
    :offset="mergedBacktopProps.offset"
    :duration="mergedBacktopProps.duration"
    :immediate="mergedBacktopProps.immediate"
    :visible="mergedBacktopProps.visible"
    :z-index="mergedBacktopProps.zIndex"
    :teleport-to="mergedBacktopProps.teleportTo"
    :custom-style="mergedStyle"
    @click="handleClick"
    @show="handleShow"
    @hide="handleHide"
  >
    <slot>
      <img
        v-if="mergedImage"
        :src="mergedImage"
        :alt="mergedImageAlt"
        class="eli-rmb-backtop__image"
        :style="mergedImageStyle"
      />
    </slot>
  </EliBacktop>
</template>

<script>
import { computed } from "vue";
import EliBacktop from "../../eli-backtop/eli-backtop.vue";
import { useConfig } from "../../../composables/useConfig.js";
import {
  RMB_BACKTOP_PRESETS,
  RMB_BACKTOP_VARIANTS,
} from "./rmb-backtop-presets.js";

const FORWARDED_ATTR_BLACKLIST = new Set(["class", "style"]);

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

function pickValue(...values) {
  return values.find((value) => value !== undefined);
}

export default {
  name: "EliRmbBacktop",
  components: {
    EliBacktop,
  },
  inheritAttrs: false,
  props: {
    variant: {
      type: String,
      default: "",
      validator: (val) => ["", ...RMB_BACKTOP_VARIANTS].includes(val),
    },
    image: {
      type: String,
      default: "",
    },
    imageAlt: {
      type: String,
      default: "",
    },
    imageStyle: {
      type: [String, Object],
      default: "",
    },
    target: {
      type: [String, Object],
      default: undefined,
    },
    positionMode: {
      type: String,
      default: undefined,
      validator: (val) => ["viewport", "container", undefined].includes(val),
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
    backtopProps: {
      type: Object,
      default: () => ({}),
    },
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["click", "show", "hide"],
  setup(props, { attrs, emit }) {
    const { componentConfig } = useConfig("rmbBacktop");

    const mergedVariant = computed(
      () => props.variant || componentConfig.value.variant || "label",
    );

    const preset = computed(
      () => RMB_BACKTOP_PRESETS[mergedVariant.value] || RMB_BACKTOP_PRESETS.label,
    );

    const mergedBacktopProps = computed(() => {
      const config = componentConfig.value || {};
      const extraProps = props.backtopProps || {};

      return {
        target: pickValue(props.target, extraProps.target, config.target),
        positionMode: pickValue(
          props.positionMode,
          extraProps.positionMode,
          config.positionMode,
          "viewport",
        ),
        container: pickValue(props.container, extraProps.container, config.container),
        right: pickValue(props.right, extraProps.right, config.right, "1.25rem"),
        bottom: pickValue(props.bottom, extraProps.bottom, config.bottom, "6.4375rem"),
        offset: pickValue(props.offset, extraProps.offset, config.offset, 200),
        duration: pickValue(props.duration, extraProps.duration, config.duration, 300),
        immediate: pickValue(
          props.immediate,
          extraProps.immediate,
          config.immediate,
          false,
        ),
        visible: pickValue(props.visible, extraProps.visible, config.visible),
        zIndex: pickValue(props.zIndex, extraProps.zIndex, config.zIndex, 1400),
        teleportTo: pickValue(
          props.teleportTo,
          extraProps.teleportTo,
          config.teleportTo,
          "",
        ),
      };
    });

    const mergedImage = computed(
      () => props.image || preset.value.image || "",
    );
    const mergedImageAlt = computed(
      () =>
        props.imageAlt
        || preset.value.imageAlt
        || "返回顶部",
    );

    const mergedStyle = computed(() =>
      mergeStyleValue(
        {
          padding: "0",
          minWidth: "0",
          width: "auto",
          height: "auto",
          border: "none",
          borderRadius: "0",
          background: "transparent",
          boxShadow: "none",
          transform: "none",
        },
        mergeStyleValue(props.backtopProps?.customStyle, props.customStyle),
      ));

    const mergedImageStyle = computed(() =>
      mergeStyleValue(
        {
          display: "block",
          width: "2.5rem",
          height: "2.5rem",
        },
        props.imageStyle,
      ));

    const passThroughBindings = computed(() => ({
      ...Object.fromEntries(
        Object.entries(attrs).filter(
          ([key]) => !FORWARDED_ATTR_BLACKLIST.has(key),
        ),
      ),
    }));

    function handleClick(event) {
      emit("click", event);
    }

    function handleShow() {
      emit("show");
    }

    function handleHide() {
      emit("hide");
    }

    return {
      mergedBacktopProps,
      mergedImage,
      mergedImageAlt,
      mergedStyle,
      mergedImageStyle,
      passThroughBindings,
      handleClick,
      handleShow,
      handleHide,
    };
  },
};
</script>

<style scoped>
:deep(.eli-backtop) {
  min-width: 0;
  width: auto;
  height: auto;
  padding: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

:deep(.eli-backtop:hover) {
  transform: none;
  box-shadow: none;
}

:deep(.eli-backtop .eli-backtop__content) {
  display: block;
  line-height: 0;
}

.eli-rmb-backtop__image {
  display: block;
  width: 2.5rem;
  height: 2.5rem;
}
</style>
