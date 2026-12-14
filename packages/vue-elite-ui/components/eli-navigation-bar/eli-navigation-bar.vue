<template>
  <header
    ref="headerRef"
    v-bind="$attrs"
    :class="rootClass"
    :style="[rootStyle, $attrs.style]"
  >
    <div
      v-if="mergedStatusBar"
      class="eli-navigation-bar__status"
      :style="statusStyle"
      aria-hidden="true"
    />

    <div class="eli-navigation-bar__main">
      <div
        class="eli-navigation-bar__side eli-navigation-bar__side--left"
        :class="{ 'eli-navigation-bar__side--empty': !mergedShowBack && !$slots.left }"
      >
        <div ref="leftRef" class="eli-navigation-bar__side-content">
        <button
          v-if="mergedShowBack"
          class="eli-navigation-bar__icon-button"
          type="button"
          :aria-label="backText"
          @click="handleBack"
        >
          <slot name="back">
            <span class="eli-navigation-bar__back-icon" />
          </slot>
        </button>
        <slot name="left" />
        </div>
      </div>

      <div class="eli-navigation-bar__title-wrap">
        <div class="eli-navigation-bar__title-line">
          <slot name="title">
            <span class="eli-navigation-bar__title">{{ title }}</span>
          </slot>
          <button
            v-if="showTitleArrow"
            class="eli-navigation-bar__title-arrow-button"
            type="button"
            aria-label="切换标题"
            @click="handleTitleClick"
          >
            <span class="eli-navigation-bar__title-arrow" />
          </button>
        </div>
        <div v-if="subtitle || $slots.subtitle" class="eli-navigation-bar__subtitle">
          <slot name="subtitle">{{ subtitle }}</slot>
        </div>
      </div>

      <div class="eli-navigation-bar__side eli-navigation-bar__side--right">
        <div ref="rightRef" class="eli-navigation-bar__side-content">
        <slot name="right">
          <button
            v-for="action in normalizedActions"
            :key="action.key"
            :class="[
              'eli-navigation-bar__action',
              action.type === 'text' ? 'eli-navigation-bar__action--text' : '',
            ]"
            type="button"
            :aria-label="action.label"
            :disabled="action.disabled"
            @click="handleActionClick(action, $event)"
          >
            <span v-if="action.type === 'text'" class="eli-navigation-bar__action-text">
              {{ action.text ?? action.label }}
            </span>
            <slot v-else name="action" :action="action">
              <span class="eli-navigation-bar__star-icon" aria-hidden="true" />
            </slot>
          </button>
        </slot>
        </div>
      </div>
    </div>

    <div v-if="normalizedTabs.length" class="eli-navigation-bar__tabs-row">
      <nav
        class="eli-navigation-bar__tabs"
        aria-label="导航标签"
      >
        <button
          v-for="tab in normalizedTabs"
          :key="tab.value"
          :class="[
            'eli-navigation-bar__tab',
            tab.value === currentTab ? 'eli-navigation-bar__tab--active' : '',
          ]"
          type="button"
          :disabled="tab.disabled"
          :aria-current="tab.value === currentTab ? 'page' : undefined"
          @click="handleTabClick(tab, $event)"
        >
          <span class="eli-navigation-bar__tab-text">{{ tab.label }}</span>
        </button>
      </nav>
      <div v-if="$slots['tabs-extra']" class="eli-navigation-bar__tabs-extra">
        <slot name="tabs-extra" />
      </div>
    </div>
    <div v-if="$slots.extend" class="eli-navigation-bar__extend">
      <slot name="extend" />
    </div>
  </header>
  <div
    v-if="hasPlaceholder"
    class="eli-navigation-bar__placeholder"
    :style="{ height: `${measuredHeight}px` }"
    aria-hidden="true"
  />
</template>

<script>
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, watch } from "vue";
import { createNamespace } from "../../utils/bem.js";
import { useConfig } from "../../composables/useConfig.js";
import { addUnit } from "../../utils/platform.js";

const { name, bem } = createNamespace("navigation-bar");

function normalizeAction(action, index) {
  if (typeof action === "string") {
    return {
      key: action,
      type: "icon",
      label: action,
    };
  }

  return {
    key: action.key ?? action.name ?? action.label ?? `action-${index}`,
    type: action.type ?? "icon",
    label: action.label ?? action.text ?? `操作${index + 1}`,
    text: action.text,
    disabled: Boolean(action.disabled),
    raw: action,
  };
}

function normalizeTab(tab, index) {
  if (typeof tab === "string") {
    return {
      label: tab,
      value: tab,
      disabled: false,
    };
  }

  return {
    label: tab.label ?? tab.text ?? String(tab.value ?? index),
    value: tab.value ?? tab.name ?? tab.label ?? index,
    disabled: Boolean(tab.disabled),
    raw: tab,
  };
}

export default {
  name,
  inheritAttrs: false,
  props: {
    title: {
      type: String,
      default: "",
    },
    subtitle: {
      type: String,
      default: "",
    },
    showBack: {
      type: Boolean,
      default: undefined,
    },
    backText: {
      type: String,
      default: "返回",
    },
    titleAlign: {
      type: String,
      default: "",
      validator: (val) => ["", "auto", "left", "center"].includes(val),
    },
    titleArrow: {
      type: Boolean,
      default: false,
    },
    actions: {
      type: Array,
      default: () => [],
    },
    tabs: {
      type: Array,
      default: () => [],
    },
    activeTab: {
      type: [String, Number],
      default: undefined,
    },
    tabStyle: {
      type: String,
      default: "",
      validator: (val) => ["", "pill", "underline"].includes(val),
    },
    statusBar: {
      type: Boolean,
      default: undefined,
    },
    statusBarHeight: {
      type: [String, Number],
      default: "",
    },
    border: {
      type: Boolean,
      default: false,
    },
    background: {
      type: String,
      default: undefined,
    },
    foregroundColor: {
      type: String,
      default: undefined,
    },
    position: {
      type: String,
      default: undefined,
      validator: (value) => [undefined, "static", "sticky", "fixed"].includes(value),
    },
    placeholder: {
      type: Boolean,
      default: undefined,
    },
    offsetTop: {
      type: [String, Number],
      default: undefined,
    },
    zIndex: {
      type: Number,
      default: undefined,
    },
    customStyle: {
      type: [String, Object],
      default: "",
    },
  },
  emits: ["back", "title-click", "action-click", "update:activeTab", "tab-click", "layout-change"],
  setup(props, { emit }) {
    const { componentConfig } = useConfig("navigationBar");
    const headerRef = ref(null);
    const leftRef = ref(null);
    const rightRef = ref(null);
    const measuredHeight = ref(0);
    const measuredSideWidth = ref(undefined);
    const mergedPosition = computed(() => props.position ?? componentConfig.value.position ?? "static");
    const hasPlaceholder = computed(() =>
      mergedPosition.value === "fixed" && (props.placeholder ?? componentConfig.value.placeholder ?? true),
    );

    const mergedShowBack = computed(() =>
      props.showBack !== undefined
        ? props.showBack
        : componentConfig.value.showBack || false,
    );
    const mergedStatusBar = computed(() =>
      props.statusBar !== undefined
        ? props.statusBar
        : componentConfig.value.statusBar !== false,
    );
    const mergedTitleAlign = computed(() => {
      const align = props.titleAlign || componentConfig.value.titleAlign || "auto";
      if (align === "auto") return mergedShowBack.value ? "center" : "left";
      return align;
    });
    const mergedTabStyle = computed(
      () => props.tabStyle || componentConfig.value.tabStyle || "pill",
    );
    const mergedStatusBarHeight = computed(
      () =>
        (props.statusBarHeight !== "" ? props.statusBarHeight : undefined) ??
        componentConfig.value.statusBarHeight ??
        "2.75rem",
    );

    const normalizedActions = computed(() =>
      props.actions.map((action, index) => normalizeAction(action, index)),
    );
    const normalizedTabs = computed(() =>
      props.tabs.map((tab, index) => normalizeTab(tab, index)),
    );
    const currentTab = computed(() => {
      if (props.activeTab !== undefined) return props.activeTab;
      return normalizedTabs.value[0]?.value;
    });
    const showTitleArrow = computed(() => props.titleArrow);

    const rootClass = computed(() => {
      const classes = [
        bem(),
        bem("", mergedTitleAlign.value),
        bem("", `tabs-${mergedTabStyle.value}`),
      ];
      if (props.border) classes.push(bem("", "border"));
      if (normalizedTabs.value.length) classes.push(bem("", "with-tabs"));
      classes.push(bem("", mergedPosition.value));
      return classes.join(" ");
    });

    const rootStyle = computed(() => {
      const style = {};
      const background = props.background ?? componentConfig.value.background;
      const foreground = props.foregroundColor ?? componentConfig.value.foregroundColor;
      const offsetTop = props.offsetTop ?? componentConfig.value.offsetTop;
      const zIndex = props.zIndex ?? componentConfig.value.zIndex;
      if (background !== undefined) style["--eli-navigation-bar-bg"] = background;
      if (foreground !== undefined) {
        style["--eli-navigation-bar-color"] = foreground;
        style["--eli-navigation-bar-subtitle-color"] = foreground;
        style["--eli-navigation-bar-action-color"] = foreground;
      }
      if (offsetTop !== undefined) style["--eli-navigation-bar-offset-top"] = addUnit(offsetTop);
      if (zIndex !== undefined) style["--eli-navigation-bar-z-index"] = zIndex;
      if (measuredSideWidth.value !== undefined) {
        // DOM dimensions are CSS pixels, independent of the document's rem scale.
        style["--eli-navigation-bar-side-reserve"] = `${measuredSideWidth.value}px`;
      }
      return [style, props.customStyle];
    });

    const statusStyle = computed(() => ({
      height: addUnit(mergedStatusBarHeight.value),
    }));

    let ownerWindow;
    let resizeObserver;
    let fontSet;
    let frame = 0;
    let mounted = false;
    let lastLayout;

    function readSize(element, property) {
      const value = element?.[property];
      return typeof value === "number" && Number.isFinite(value) ? Math.max(0, value) : 0;
    }

    function measureLayout() {
      if (!mounted || !headerRef.value) return;
      // offsetHeight/offsetWidth use unscaled CSS pixels; a transformed phone
      // preview must not shrink the placeholder a second time.
      const height = readSize(headerRef.value, "offsetHeight");
      measuredHeight.value = height;
      measuredSideWidth.value = Math.max(readSize(leftRef.value, "offsetWidth"), readSize(rightRef.value, "offsetWidth"));
      const layout = { height, placeholderHeight: hasPlaceholder.value ? height : 0 };
      if (!lastLayout || layout.height !== lastLayout.height || layout.placeholderHeight !== lastLayout.placeholderHeight) {
        lastLayout = layout;
        emit("layout-change", layout);
      }
    }

    function scheduleMeasure() {
      if (!mounted || frame) return;
      if (typeof ownerWindow?.requestAnimationFrame === "function") {
        frame = ownerWindow.requestAnimationFrame(() => {
          frame = 0;
          measureLayout();
        });
      } else {
        nextTick(measureLayout);
      }
    }

    onMounted(() => {
      mounted = true;
      ownerWindow = headerRef.value?.ownerDocument?.defaultView;
      measureLayout();
      if (typeof ownerWindow?.ResizeObserver === "function") {
        resizeObserver = new ownerWindow.ResizeObserver(scheduleMeasure);
        [headerRef.value, leftRef.value, rightRef.value].forEach((element) => {
          if (element) resizeObserver.observe(element);
        });
      }
      ownerWindow?.addEventListener("resize", scheduleMeasure);
      fontSet = headerRef.value?.ownerDocument?.fonts;
      fontSet?.addEventListener?.("loadingdone", scheduleMeasure);
      fontSet?.ready?.then(scheduleMeasure);
    });
    onUpdated(scheduleMeasure);
    watch(hasPlaceholder, scheduleMeasure, { flush: "post" });
    onBeforeUnmount(() => {
      mounted = false;
      resizeObserver?.disconnect();
      ownerWindow?.removeEventListener("resize", scheduleMeasure);
      fontSet?.removeEventListener?.("loadingdone", scheduleMeasure);
      if (frame) ownerWindow?.cancelAnimationFrame?.(frame);
    });

    function handleBack(event) {
      emit("back", event);
    }

    function handleTitleClick(event) {
      emit("title-click", event);
    }

    function handleActionClick(action, event) {
      if (action.disabled) return;
      emit("action-click", action.raw || action, event);
    }

    function handleTabClick(tab, event) {
      if (tab.disabled) return;
      emit("update:activeTab", tab.value);
      emit("tab-click", tab.raw || tab);

      // 滚动让选中的 tab 居中
      const button = event?.currentTarget;
      const container = button?.parentElement;
      if (!container) return;
      const buttonLeft = button.offsetLeft;
      const buttonWidth = button.offsetWidth;
      const containerWidth = container.offsetWidth;
      const scrollLeft = buttonLeft - (containerWidth / 2) + (buttonWidth / 2);
      const reduceMotion = ownerWindow?.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (typeof container.scrollTo === "function") {
        container.scrollTo({ left: scrollLeft, behavior: reduceMotion ? "auto" : "smooth" });
      } else {
        container.scrollLeft = scrollLeft;
      }
    }

    return {
      rootClass,
      headerRef,
      leftRef,
      rightRef,
      measuredHeight,
      hasPlaceholder,
      rootStyle,
      statusStyle,
      mergedShowBack,
      mergedStatusBar,
      normalizedActions,
      normalizedTabs,
      currentTab,
      showTitleArrow,
      handleBack,
      handleTitleClick,
      handleActionClick,
      handleTabClick,
    };
  },
};
</script>

<style lang="css" scoped>
.eli-navigation-bar {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  background: var(--eli-navigation-bar-bg);
  color: var(--eli-navigation-bar-color);
  overflow: visible;
}

.eli-navigation-bar--fixed,
.eli-navigation-bar--sticky {
  top: var(--eli-navigation-bar-offset-top, 0);
  z-index: var(--eli-navigation-bar-z-index, calc(var(--eli-z-index-base, 1000) - 100));
}

.eli-navigation-bar--fixed {
  position: fixed;
  left: 0;
}

.eli-navigation-bar--sticky {
  position: sticky;
}

.eli-navigation-bar__placeholder {
  width: 100%;
  flex: none;
  pointer-events: none;
}

.eli-navigation-bar--border {
  border-bottom: 1px solid var(--eli-color-divider);
}

.eli-navigation-bar__status {
  width: 100%;
  flex: none;
}

.eli-navigation-bar__main {
  position: relative;
  display: flex;
  align-items: center;
  min-height: var(--eli-navigation-bar-height);
  padding: 0 var(--eli-navigation-bar-padding-x);
  box-sizing: border-box;
}

.eli-navigation-bar__side {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  min-width: 0;
  min-height: var(--eli-navigation-bar-height);
  flex: none;
}

.eli-navigation-bar__side-content {
  display: inline-flex;
  align-items: center;
  gap: var(--eli-navigation-bar-action-gap, 0.5rem);
  width: max-content;
}

.eli-navigation-bar__side--left {
  justify-content: flex-start;
}

.eli-navigation-bar__side--right {
  justify-content: flex-end;
  margin-left: auto;
}

.eli-navigation-bar__title-wrap {
  min-width: 0;
  color: var(--eli-navigation-bar-color);
}

.eli-navigation-bar--center .eli-navigation-bar__main {
  display: grid;
  /* 宽屏左右等宽。空间紧张时先收回空白，保留按钮实际宽度和标题。 */
  --side-track: minmax(max-content, min(var(--eli-navigation-bar-side-reserve, 4.5rem), max(0rem, 50% - 4rem)));
  grid-template-columns: var(--side-track) minmax(0, 1fr) var(--side-track);
  column-gap: 0.5rem;
}

.eli-navigation-bar--center .eli-navigation-bar__title-wrap {
  text-align: center;
}

.eli-navigation-bar--left .eli-navigation-bar__title-wrap {
  flex: 1;
  margin-right: 0.75rem;
  text-align: left;
}

.eli-navigation-bar--left .eli-navigation-bar__side--left {
  margin-right: 0.75rem;
}

.eli-navigation-bar--left .eli-navigation-bar__side--empty {
  margin-right: 0;
}

.eli-navigation-bar--left .eli-navigation-bar__side--empty + .eli-navigation-bar__title-wrap {
  padding-left: 0.75rem;
}

.eli-navigation-bar__title-line {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  max-width: 100%;
  gap: 0.25rem;
  vertical-align: top;
}

.eli-navigation-bar__title {
  display: block;
  min-width: 0;
  overflow: hidden;
  font-size: var(--eli-navigation-bar-title-size);
  font-weight: var(--eli-font-weight-normal);
  line-height: var(--eli-navigation-bar-title-line-height);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.eli-navigation-bar__subtitle {
  overflow: hidden;
  margin-top: 0.125rem;
  color: var(--eli-navigation-bar-subtitle-color);
  font-size: var(--eli-navigation-bar-subtitle-size);
  font-weight: var(--eli-font-weight-normal);
  line-height: var(--eli-navigation-bar-subtitle-line-height);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.eli-navigation-bar__icon-button,
.eli-navigation-bar__action,
.eli-navigation-bar__title-arrow-button,
.eli-navigation-bar__tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
  -webkit-appearance: none;
}

.eli-navigation-bar__icon-button,
.eli-navigation-bar__action {
  width: var(--eli-navigation-bar-icon-size);
  height: var(--eli-navigation-bar-icon-size);
  flex: none;
}

.eli-navigation-bar__action:disabled,
.eli-navigation-bar__tab:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.eli-navigation-bar__action--text {
  width: auto;
  min-width: var(--eli-navigation-bar-icon-size);
  padding: 0 0.125rem;
  color: var(--eli-navigation-bar-action-color, var(--eli-navigation-bar-accent-color));
}

.eli-navigation-bar__action-text {
  font-size: var(--eli-navigation-bar-action-text-size);
  font-weight: var(--eli-font-weight-normal);
  line-height: var(--eli-navigation-bar-action-text-line-height);
  white-space: nowrap;
}

.eli-navigation-bar__back-icon,
.eli-navigation-bar__star-icon,
.eli-navigation-bar__title-arrow {
  display: block;
  box-sizing: border-box;
}

.eli-navigation-bar__icon-button:focus-visible,
.eli-navigation-bar__action:focus-visible,
.eli-navigation-bar__title-arrow-button:focus-visible,
.eli-navigation-bar__tab:focus-visible {
  outline: 0.125rem solid currentColor;
  outline-offset: 0.125rem;
  border-radius: var(--eli-radius-xs, 0.125rem);
}

.eli-navigation-bar__extend {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  padding: var(--eli-navigation-bar-extend-padding, 0);
}

.eli-navigation-bar__back-icon {
  width: 0.75rem;
  height: 0.75rem;
  border-bottom: 0.125rem solid currentColor;
  border-left: 0.125rem solid currentColor;
  transform: rotate(45deg);
}

.eli-navigation-bar__star-icon {
  width: 1.375rem;
  height: 1.375rem;
  background: currentColor;
  clip-path: polygon(
    50% 3%,
    61% 35%,
    95% 35%,
    67% 55%,
    78% 90%,
    50% 68%,
    22% 90%,
    33% 55%,
    5% 35%,
    39% 35%
  );
}

.eli-navigation-bar__star-icon::after {
  display: block;
  width: 0.875rem;
  height: 0.875rem;
  margin: 0.21875rem;
  background: var(--eli-navigation-bar-bg);
  clip-path: inherit;
  content: "";
}

.eli-navigation-bar__title-arrow-button {
  width: 0.875rem;
  height: 0.875rem;
  flex: none;
}

.eli-navigation-bar__title-arrow {
  width: 0;
  height: 0;
  border-top: 0.25rem solid currentColor;
  border-right: 0.25rem solid transparent;
  border-left: 0.25rem solid transparent;
}

.eli-navigation-bar__tabs-row {
  display: flex;
  align-items: center;
  width: 100%;
  min-height: var(--eli-navigation-bar-tabs-height);
}

.eli-navigation-bar__tabs {
  display: flex;
  flex: 1;
  min-width: 0;
  align-items: center;
  gap: 1.125rem;
  min-height: var(--eli-navigation-bar-tabs-height);
  padding: 0 var(--eli-navigation-bar-padding-x);
  overflow-x: auto;
  overflow-y: hidden;
  box-sizing: border-box;
  scrollbar-width: none;
}

.eli-navigation-bar__tabs-extra {
  display: flex;
  flex: none;
  align-items: center;
  align-self: stretch;
  padding-right: var(--eli-navigation-bar-padding-x);
  background: var(--eli-navigation-bar-bg);
}

.eli-navigation-bar__tabs::-webkit-scrollbar {
  display: none;
}

.eli-navigation-bar__tab {
  position: relative;
  flex: 0 0 auto;
  min-width: 2.5rem;
  min-height: 1.75rem;
  color: var(--eli-navigation-bar-color);
}

.eli-navigation-bar__tab-text {
  position: relative;
  z-index: 1;
  display: block;
  padding: 0 0.375rem;
  font-size: var(--eli-navigation-bar-tab-text-size);
  font-weight: var(--eli-font-weight-normal);
  line-height: var(--eli-navigation-bar-tab-text-line-height);
  white-space: nowrap;
}

.eli-navigation-bar--tabs-pill .eli-navigation-bar__tab--active {
  color: var(--eli-navigation-bar-accent-color);
}

.eli-navigation-bar--tabs-pill .eli-navigation-bar__tab--active::before {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 2.875rem;
  height: 1.5rem;
  border-radius: var(--eli-radius-round);
  background: var(--eli-navigation-bar-active-bg);
  transform: translate(-50%, -50%);
  content: "";
}

.eli-navigation-bar--tabs-underline .eli-navigation-bar__tab--active {
  color: var(--eli-navigation-bar-accent-color);
  font-weight: var(--eli-font-weight-medium);
}

.eli-navigation-bar--tabs-underline .eli-navigation-bar__tab--active::after {
  position: absolute;
  bottom: -0.25rem;
  left: 50%;
  width: 1rem;
  height: 0.125rem;
  border-radius: var(--eli-radius-round);
  background: var(--eli-navigation-bar-accent-color);
  transform: translateX(-50%);
  content: "";
}
</style>
