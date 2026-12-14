<template>
  <EliNavigationBar
    v-bind="rootAttrs()"
    :class="rootClass"
    :title="title"
    :subtitle="subtitle"
    :show-back="mergedProps.showBack"
    :back-text="mergedProps.backText"
    :title-align="mergedProps.titleAlign"
    :title-arrow="mergedProps.titleArrow"
    :actions="actions"
    :tabs="tabs"
    :active-tab="activeTab"
    :tab-style="mergedProps.tabStyle"
    :status-bar="mergedProps.statusBar"
    :status-bar-height="mergedProps.statusBarHeight"
    :border="mergedProps.border"
    :background="mergedProps.background"
    :position="mergedProps.position"
    :placeholder="mergedProps.placeholder"
    :offset-top="mergedProps.offsetTop"
    :z-index="mergedProps.zIndex"
    :custom-style="mergedStyle"
    @back="onBack"
    @title-click="onTitleClick"
    @action-click="onActionClick"
    @update:active-tab="onUpdateActiveTab"
    @tab-click="onTabClick"
    @layout-change="onLayoutChange"
  >
    <template v-if="$slots.title" #title><slot name="title" /></template>
    <template v-if="$slots.subtitle" #subtitle><slot name="subtitle" /></template>
    <template v-if="$slots.left" #left><slot name="left" /></template>
    <template v-if="$slots.back" #back><slot name="back" /></template>
    <template v-if="$slots.right" #right><slot name="right" /></template>
    <template #action="scope">
      <slot name="action" v-bind="scope">
        <span class="eli-rmb-navigation-bar__action-label">{{ scope.action.text ?? scope.action.label }}</span>
      </slot>
    </template>
    <template v-if="$slots['tabs-extra']" #tabs-extra><slot name="tabs-extra" /></template>
    <template v-if="$slots.extend" #extend><slot name="extend" /></template>
  </EliNavigationBar>
</template>

<script>
import { computed, normalizeStyle } from "vue";
import EliNavigationBar from "../../eli-navigation-bar/eli-navigation-bar.vue";
import { useConfig } from "../../../composables/useConfig.js";
import { RMB_NAVIGATION_BAR_PRESETS, RMB_NAVIGATION_BAR_VARIANTS } from "./rmb-navigation-bar-presets.js";

const pickValue = (...values) => values.find((value) => value !== undefined);

export default {
  name: "EliRmbNavigationBar",
  components: { EliNavigationBar },
  inheritAttrs: false,
  props: {
    variant: { type: String, default: undefined, validator: (value) => value === undefined || RMB_NAVIGATION_BAR_VARIANTS.includes(value) },
    title: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    showBack: { type: Boolean, default: undefined },
    backText: { type: String, default: undefined },
    titleAlign: { type: String, default: undefined, validator: (value) => [undefined, "auto", "left", "center"].includes(value) },
    titleArrow: { type: Boolean, default: undefined },
    actions: { type: Array, default: () => [] },
    tabs: { type: Array, default: () => [] },
    activeTab: { type: [String, Number], default: undefined },
    tabStyle: { type: String, default: undefined, validator: (value) => [undefined, "pill", "underline"].includes(value) },
    statusBar: { type: Boolean, default: undefined },
    background: { type: String, default: undefined },
    tone: { type: String, default: undefined, validator: (value) => [undefined, "default", "inverse"].includes(value) },
    position: { type: String, default: undefined, validator: (value) => [undefined, "static", "sticky", "fixed"].includes(value) },
    placeholder: { type: Boolean, default: undefined },
    navigationBarProps: { type: Object, default: () => ({}) },
    customStyle: { type: [String, Object], default: "" },
  },
  emits: ["back", "title-click", "action-click", "update:activeTab", "tab-click", "layout-change"],
  setup(props, { attrs, emit }) {
    const { componentConfig } = useConfig("rmbNavigationBar");
    const mergedVariant = computed(() => props.variant ?? componentConfig.value.variant ?? "page");
    const preset = computed(() => RMB_NAVIGATION_BAR_PRESETS[mergedVariant.value] || RMB_NAVIGATION_BAR_PRESETS.page);
    const mergedTone = computed(() => props.tone ?? componentConfig.value.tone ?? "default");
    const mergedProps = computed(() => {
      const config = componentConfig.value;
      const extra = props.navigationBarProps || {};
      return {
        showBack: pickValue(props.showBack, preset.value.showBack, config.showBack, false),
        backText: pickValue(props.backText, config.backText, "返回"),
        titleAlign: pickValue(props.titleAlign, config.titleAlign, "auto"),
        titleArrow: pickValue(props.titleArrow, config.titleArrow, false),
        tabStyle: pickValue(props.tabStyle, config.tabStyle, "pill"),
        statusBar: pickValue(props.statusBar, config.statusBar, false),
        background: pickValue(props.background, config.background),
        position: pickValue(props.position, config.position, "fixed"),
        placeholder: pickValue(props.placeholder, config.placeholder, true),
        statusBarHeight: pickValue(extra.statusBarHeight, config.statusBarHeight),
        border: pickValue(extra.border, config.border, false),
        offsetTop: pickValue(extra.offsetTop, config.offsetTop),
        zIndex: pickValue(extra.zIndex, config.zIndex),
      };
    });
    const rootClass = computed(() => [
      "eli-rmb-navigation-bar",
      `eli-rmb-navigation-bar--${mergedVariant.value}`,
      `eli-rmb-navigation-bar--${mergedTone.value}`,
    ]);
    const mergedStyle = computed(() => {
      const inverse = mergedTone.value === "inverse";
      const foreground = inverse
        ? "var(--eli-rmb-navigation-bar-inverse-color, #ffffff)"
        : "var(--eli-rmb-navigation-bar-color, var(--eli-color-text-primary, #171a1d))";
      return normalizeStyle([
        {
          "--eli-navigation-bar-bg": mergedProps.value.background ?? "var(--eli-rmb-navigation-bar-bg, var(--eli-color-bg-card, #ffffff))",
          "--eli-navigation-bar-color": foreground,
          "--eli-navigation-bar-subtitle-color": inverse ? foreground : "var(--eli-rmb-navigation-bar-subtitle-color, var(--eli-color-text-secondary, #999999))",
          "--eli-navigation-bar-action-color": inverse ? foreground : "var(--eli-rmb-navigation-bar-accent-color, var(--eli-rmb-color-primary, #d81f06))",
          "--eli-navigation-bar-accent-color": "var(--eli-rmb-navigation-bar-accent-color, var(--eli-rmb-color-primary, #d81f06))",
          "--eli-navigation-bar-active-bg": "var(--eli-rmb-navigation-bar-active-bg, #fff0f0)",
        },
        props.customStyle,
      ]);
    });

    function rootAttrs() {
      return Object.fromEntries(Object.entries(attrs).filter(([key]) =>
        ["class", "style", "id", "role", "tabindex"].includes(key) || /^(aria-|data-|on[A-Z])/.test(key),
      ));
    }

    return {
      mergedProps, rootClass, mergedStyle, rootAttrs,
      onBack: (event) => emit("back", event),
      onTitleClick: (event) => emit("title-click", event),
      onActionClick: (action, event) => emit("action-click", action, event),
      onUpdateActiveTab: (value) => emit("update:activeTab", value),
      onTabClick: (tab) => emit("tab-click", tab),
      onLayoutChange: (layout) => emit("layout-change", layout),
    };
  },
};
</script>

<style scoped>
.eli-rmb-navigation-bar__action-label {
  font-size: var(--eli-navigation-bar-action-text-size, 0.875rem);
  line-height: 1.25;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
