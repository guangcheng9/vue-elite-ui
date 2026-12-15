<template>
  <section
    :class="rootClass"
    :aria-label="`${resolvedTitle} 效果预览`"
  >
    <div :class="copyClass">
      <p :class="eyebrowClass">{{ descriptor.theme === "rongmeibao" ? "荣煤宝组件" : "交互预览" }}</p>
      <h2>{{ resolvedTitle }}</h2>
      <p v-if="resolvedDescription" v-html="resolvedDescription" />
      <button :class="sourceButtonClass" type="button" @click="sourceVisible = true">
        查看源码
      </button>

      <div v-if="descriptor.scenes?.length" class="rmb-preview__nav">
        <button
          v-for="item in descriptor.scenes"
          :key="item.key"
          class="rmb-preview__nav-item"
          :class="{ 'is-active': state.activeScene === item.key }"
          type="button"
          @click="updateState('activeScene', item.key)"
        >
          <span>{{ item.label }}</span>
          <small>{{ item.note }}</small>
        </button>
      </div>
    </div>

    <div :class="deviceClass">
      <div class="phone-preview__side phone-preview__side--left" />
      <div class="phone-preview__side phone-preview__side--right" />
      <div :class="screenClass">
        <div class="phone-preview__notch"><span /></div>
        <div v-if="showStatus" class="phone-preview__status">
          <span>9:41</span>
          <span class="phone-preview__status-icons"><i /><i /><b /></span>
        </div>

        <div v-if="showAppbar" class="phone-preview__appbar">
          <span class="phone-preview__back">‹</span>
          <span>{{ sceneTitle }}</span>
          <span class="phone-preview__more">•••</span>
        </div>

        <div :class="[contentClass, { 'eli-theme-dark': mounted && isDark && descriptor.liveExample }]">
          <div v-if="activeControls.length" class="phone-preview__controls">
            <template v-for="control in activeControls" :key="control.key">
              <ControlGroup
                v-if="control.kind === 'group'"
                :label="control.label"
                :items="control.items"
                :model-value="state[control.key]"
                @update:model-value="(value) => updateState(control.key, value)"
              />
              <ControlToggle
                v-else
                :label="control.label"
                :model-value="state[control.key]"
                @update:model-value="(value) => updateState(control.key, value)"
              />
            </template>
          </div>

          <PreviewScene :descriptor="descriptor" :state="state" />
        </div>
      </div>
    </div>
  </section>

  <Teleport to="body">
    <div v-if="sourceVisible" class="phone-preview-source" @click.self="sourceVisible = false">
      <div class="phone-preview-source__panel" role="dialog" :aria-label="`${resolvedTitle} 源码示例`" aria-modal="true">
        <div class="phone-preview-source__header">
          <div>
            <p class="phone-preview-source__eyebrow">完整 SFC 示例</p>
            <strong>{{ resolvedTitle }}</strong>
          </div>
          <button class="phone-preview-source__close" type="button" @click="sourceVisible = false">关闭</button>
        </div>
        <pre class="phone-preview-source__code"><code>{{ previewSource }}</code></pre>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, defineComponent, h, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import { useData } from "vitepress";
import { buildPhonePreviewSource } from "./phonePreviewSource.js";
import {
  cleanupPreviewState,
  createPreviewState,
  getPreviewSourceState,
  previewRegistry,
} from "./previewRegistry.js";

const ControlGroup = defineComponent({
  props: {
    label: { type: String, required: true },
    items: { type: Array, required: true },
    modelValue: { type: String, required: true },
  },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    return () =>
      h("div", { class: "phone-preview__control" }, [
        h("span", props.label),
        h(
          "div",
          { class: "phone-preview__chips" },
          props.items.map((item) =>
            h(
              "button",
              {
                type: "button",
                class: ["phone-preview__chip", { "is-on": props.modelValue === item }],
                "aria-pressed": props.modelValue === item,
                onClick: () => emit("update:modelValue", item),
              },
              item,
            ),
          ),
        ),
      ]);
  },
});

const ControlToggle = defineComponent({
  props: {
    label: { type: String, required: true },
    modelValue: { type: Boolean, required: true },
  },
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    return () =>
      h(
        "button",
        {
          type: "button",
          class: ["phone-preview__toggle", { "is-on": props.modelValue }],
          "aria-pressed": props.modelValue,
          onClick: () => emit("update:modelValue", !props.modelValue),
        },
        props.label,
      );
  },
});

const PreviewScene = defineComponent({
  props: {
    descriptor: { type: Object, required: true },
    state: { type: Object, required: true },
  },
  setup(props) {
    return () => props.descriptor.render(props.state);
  },
});

const props = defineProps({
  previewId: { type: String, required: true },
  title: { type: String, default: "" },
  description: { type: String, default: "" },
});

const { isDark } = useData();
// VitePress restores the browser theme before hydration. Apply it after mount
// so the generated light HTML and the initial Vue render have the same class.
const mounted = ref(false);
onMounted(() => { mounted.value = true; });
const sourceVisible = ref(false);
const currentPreviewId = ref(props.previewId);
const state = reactive(createPreviewState(props.previewId));

const descriptor = computed(() => previewRegistry[props.previewId] || previewRegistry.button);
const resolvedTitle = computed(() => props.title || descriptor.value.title || props.previewId);
const resolvedDescription = computed(() => props.description || descriptor.value.description || "");
const activeScene = computed(() =>
  descriptor.value.scenes?.find((item) => item.key === state.activeScene) || descriptor.value.scenes?.[0] || null,
);
const sceneTitle = computed(() => activeScene.value?.label || resolvedTitle.value);
const activeControls = computed(() =>
  (descriptor.value.controls || []).filter((control) =>
    typeof control.when === "function" ? control.when(state) : true,
  ),
);
const previewSource = computed(() =>
  buildPhonePreviewSource(props.previewId, getPreviewSourceState(props.previewId, state)),
);

const rootClass = computed(() =>
  descriptor.value.theme === "rongmeibao" ? "rmb-preview" : "phone-preview",
);
const copyClass = computed(() =>
  descriptor.value.theme === "rongmeibao" ? "rmb-preview__menu" : "phone-preview__copy",
);
const eyebrowClass = computed(() =>
  descriptor.value.theme === "rongmeibao" ? "rmb-preview__eyebrow" : "phone-preview__eyebrow",
);
const sourceButtonClass = computed(() =>
  descriptor.value.theme === "rongmeibao"
    ? "phone-preview__source-trigger rmb-preview__source-trigger"
    : "phone-preview__source-trigger",
);
const deviceClass = computed(() =>
  descriptor.value.theme === "rongmeibao"
    ? "phone-preview__device rmb-preview__device"
    : "phone-preview__device",
);
const screenClass = computed(() => {
  if (descriptor.value.theme === "rongmeibao") {
    return "phone-preview__screen rmb-preview__screen";
  }
  return [
    "phone-preview__screen",
    descriptor.value.chromeless ? "phone-preview__screen--chromeless" : "",
  ]
    .filter(Boolean)
    .join(" ");
});
const contentClass = computed(() =>
  descriptor.value.theme === "rongmeibao"
    ? "rmb-preview__body"
    : `phone-preview__content phone-preview__content--${props.previewId}`,
);

// Chromeless previews render their own top app bar (e.g. navigation-bar), so the
// generic shell app bar is hidden and the shell status bar is driven by the
// preview's own status-bar state to avoid stacking two bars.
const showAppbar = computed(() => !descriptor.value.chromeless);
const showStatus = computed(() => {
  if (!descriptor.value.chromeless) return true;
  return state.statusBar !== false;
});

function replaceState(nextId) {
  cleanupPreviewState(currentPreviewId.value, state);
  Object.keys(state).forEach((key) => {
    delete state[key];
  });
  Object.assign(state, createPreviewState(nextId));
  currentPreviewId.value = nextId;
}

function updateState(key, value) {
  if (key === "activeScene" && state.activeScene !== value && descriptor.value.liveExample) {
    state.notice = "";
    if ("alpha" in state) state.alpha = 0;
  }
  state[key] = value;
}

watch(
  () => props.previewId,
  (nextId) => {
    replaceState(nextId);
  },
);

watch(sourceVisible, (visible) => {
  if (typeof document === "undefined") return;
  document.body.style.overflow = visible ? "hidden" : "";
});

onUnmounted(() => {
  cleanupPreviewState(currentPreviewId.value, state);
  if (typeof document !== "undefined") {
    document.body.style.overflow = "";
  }
});
</script>
