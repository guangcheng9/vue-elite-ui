<template>
  <section class="phone-preview" :aria-label="`${title} 效果预览`">
    <div class="phone-preview__copy">
      <p class="phone-preview__eyebrow">交互预览</p>
      <h2>{{ title }}</h2>
      <p>{{ description }}</p>
      <button class="phone-preview__source-trigger" type="button" @click="sourceVisible = true">
        查看源码
      </button>
    </div>

    <div class="phone-preview__device">
      <div class="phone-preview__side phone-preview__side--left" />
      <div class="phone-preview__side phone-preview__side--right" />
      <div class="phone-preview__screen">
        <div class="phone-preview__notch"><span /></div>
        <div class="phone-preview__status">
          <span>9:41</span>
          <span class="phone-preview__status-icons"><i /><i /><b /></span>
        </div>

        <div class="phone-preview__appbar">
          <span class="phone-preview__back">‹</span>
          <span>{{ title }}</span>
          <span class="phone-preview__more">•••</span>
        </div>

        <div class="phone-preview__content" :class="`phone-preview__content--${type}`">
          <div class="phone-preview__controls">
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

          <PreviewScene :descriptor="currentPreview" :state="state" />
        </div>
      </div>
    </div>
  </section>

  <Teleport to="body">
    <div v-if="sourceVisible" class="phone-preview-source" @click.self="sourceVisible = false">
      <div class="phone-preview-source__panel" role="dialog" :aria-label="`${title} 源码示例`" aria-modal="true">
        <div class="phone-preview-source__header">
          <div>
            <p class="phone-preview-source__eyebrow">完整 SFC 示例</p>
            <strong>{{ title }}</strong>
          </div>
          <button class="phone-preview-source__close" type="button" @click="sourceVisible = false">关闭</button>
        </div>
        <pre class="phone-preview-source__code"><code>{{ previewSource }}</code></pre>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, defineComponent, h, onUnmounted, reactive, ref, watch } from "vue";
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

const { title, description, type } = defineProps({
  title: { type: String, required: true },
  description: {
    type: String,
    default: "模拟移动端页面中的组件展示效果。",
  },
  type: { type: String, required: true },
});

const sourceVisible = ref(false);
const currentType = ref(type);
const state = reactive(createPreviewState(type));

const currentPreview = computed(() => previewRegistry[type] || previewRegistry.button);
const activeControls = computed(() =>
  (currentPreview.value.controls || []).filter((control) =>
    typeof control.when === "function" ? control.when(state) : true,
  ),
);
const previewSource = computed(() =>
  buildPhonePreviewSource(type, getPreviewSourceState(type, state)),
);

function replaceState(nextType) {
  cleanupPreviewState(currentType.value, state);
  Object.keys(state).forEach((key) => {
    delete state[key];
  });
  Object.assign(state, createPreviewState(nextType));
  currentType.value = nextType;
}

function updateState(key, value) {
  state[key] = value;
}

watch(
  () => type,
  (nextType) => {
    replaceState(nextType);
  },
);

watch(sourceVisible, (visible) => {
  if (typeof document === "undefined") return;
  document.body.style.overflow = visible ? "hidden" : "";
});

onUnmounted(() => {
  cleanupPreviewState(currentType.value, state);
  if (typeof document !== "undefined") {
    document.body.style.overflow = "";
  }
});
</script>
