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
          <template v-if="type === 'button'">
            <div class="phone-preview__controls">
              <ControlGroup label="type" :items="buttonTypes" v-model="buttonType" />
              <ControlGroup label="size" :items="buttonSizes" v-model="buttonSize" />
              <ControlToggle label="plain" v-model="buttonPlain" />
              <ControlToggle label="round" v-model="buttonRound" />
              <ControlToggle label="square" v-model="buttonSquare" />
              <ControlToggle label="disabled" v-model="buttonDisabled" />
              <ControlToggle label="loading" v-model="buttonLoading" />
              <ControlToggle label="block" v-model="buttonBlock" />
              <ControlToggle label="color" v-model="buttonCustomColor" />
              <ControlToggle label="custom-style" v-model="buttonCustomStyle" />
            </div>
            <button
              class="eli-demo-button"
              :class="buttonClass"
              :style="buttonStyle"
              :disabled="buttonDisabled || buttonLoading"
              @click="tapButton('preview')"
            >
              <span v-if="buttonLoading" class="eli-demo-button__loading" />
              {{ buttonText }}
            </button>
            <p class="phone-preview__hint">{{ buttonHint }}</p>
          </template>

          <template v-else-if="type === 'tag'">
            <div class="phone-preview__controls">
              <ControlGroup label="type" :items="tagTypes" v-model="tagType" />
              <ControlGroup label="size" :items="tagSizes" v-model="tagSize" />
              <ControlToggle label="plain" v-model="tagPlain" />
              <ControlToggle label="round" v-model="tagRound" />
              <ControlToggle label="mark" v-model="tagMark" />
              <ControlToggle label="closeable" v-model="tagCloseable" />
              <ControlToggle label="text" v-model="tagUseText" />
              <ControlToggle label="color" v-model="tagCustomColor" />
              <ControlToggle label="text-color" v-model="tagTextColor" />
              <ControlToggle label="custom-style" v-model="tagCustomStyle" />
            </div>
            <button
              v-if="tagVisible"
              class="eli-demo-tag"
              :class="tagClass"
              :style="tagStyle"
              @click="selectTag"
            >
              {{ tagUseText ? "text 属性" : "标签内容" }}
              <span v-if="tagCloseable" class="eli-demo-tag__close" @click.stop="closeTag">×</span>
            </button>
            <button v-else class="eli-demo-link" @click="tagVisible = true">恢复标签</button>
            <p class="phone-preview__hint">{{ selectedTag }}</p>
          </template>

          <template v-else-if="type === 'toast'">
            <div class="phone-preview__controls">
              <ControlGroup label="type" :items="toastTypes" v-model="toastType" />
              <ControlGroup label="position" :items="toastPositions" v-model="toastPosition" />
              <ControlToggle label="duration=0" v-model="toastNoDuration" />
              <ControlToggle label="overlay" v-model="toastOverlay" />
              <ControlToggle label="message" v-model="toastLongMessage" />
              <ControlToggle label="custom-style" v-model="toastCustomStyle" />
            </div>
            <button class="eli-demo-button eli-demo-button--primary" @click="showToast">
              show
            </button>
            <div v-if="toastVisible && toastOverlay" class="eli-demo-toast__shield" />
            <div v-if="toastVisible && toastOverlay" class="eli-demo-toast__notice">
              overlay 已开启，会阻止点击穿透
            </div>
            <button v-if="toastVisible" class="eli-demo-link eli-demo-link--floating" @click="toastVisible = false">
              关闭 Toast
            </button>
            <div
              v-if="toastVisible"
              class="eli-demo-toast"
              :class="[`eli-demo-toast--${toastType}`, `eli-demo-toast--${toastPosition}`]"
              :style="toastStyle"
            >
              <div v-if="toastType === 'loading'" class="eli-demo-toast__loading" />
              <div v-else-if="toastType !== 'text'" class="eli-demo-toast__icon">
                {{ toastType === "success" ? "✓" : "×" }}
              </div>
              <div>{{ toastMessage }}</div>
            </div>
          </template>

          <template v-else-if="type === 'loading'">
            <div class="phone-preview__controls">
              <ControlGroup label="type" :items="loadingTypes" v-model="loadingType" />
              <ControlGroup label="size" :items="loadingSizes" v-model="loadingSize" />
              <ControlToggle label="color" v-model="loadingColor" />
              <ControlToggle label="text" v-model="loadingText" />
              <ControlToggle label="text-size" v-model="loadingTextSize" />
              <ControlToggle label="text-color" v-model="loadingTextColor" />
              <ControlToggle label="vertical" v-model="loadingVertical" />
              <ControlToggle label="custom-style" v-model="loadingCustomStyle" />
              <ControlToggle label="slot" v-model="loadingSlot" />
            </div>
            <div class="eli-demo-loading" :class="{ 'eli-demo-loading--vertical': loadingVertical }" :style="loadingStyle">
              <div
                class="eli-demo-loading__icon"
                :class="{ 'eli-demo-loading__icon--spinner': loadingType === 'spinner' }"
                :style="loadingIconStyle"
              />
              <span v-if="loadingText" :style="loadingTextStyle">加载中...</span>
              <strong v-if="loadingSlot" class="eli-demo-loading__slot">slot</strong>
            </div>
          </template>

          <template v-else-if="type === 'popup'">
            <div class="phone-preview__controls">
              <ControlGroup label="position" :items="popupPositions" v-model="popupPosition" />
              <ControlToggle label="round" v-model="popupRound" />
              <ControlToggle label="closeable" v-model="popupCloseable" />
              <ControlToggle label="close-on-click-overlay" v-model="popupCloseOnOverlay" />
              <ControlToggle label="duration" v-model="popupSlow" />
              <ControlToggle label="z-index" v-model="popupHighZIndex" />
              <ControlToggle label="safe-area" v-model="popupSafeArea" />
              <ControlToggle label="overlay-style" v-model="popupOverlayStyleOn" />
              <ControlToggle label="custom-style" v-model="popupCustomStyle" />
              <ControlToggle
                v-if="['top', 'bottom'].includes(popupPosition)"
                label="height"
                v-model="popupUseHeight"
              />
              <ControlToggle
                v-if="['left', 'right'].includes(popupPosition)"
                label="width"
                v-model="popupUseWidth"
              />
            </div>
            <button class="eli-demo-button eli-demo-button--primary" @click="openPopup">
              show
            </button>
            <p class="phone-preview__hint">{{ popupHint }}</p>
          </template>
        </div>

        <template v-if="type === 'popup' && popupVisible">
          <div
            class="eli-demo-popup__overlay"
            :class="{ 'is-tinted': popupOverlayStyleOn, 'is-high': popupHighZIndex }"
            :style="{ transitionDuration: popupDuration }"
            @click="handlePopupOverlay"
          />
          <div
            class="eli-demo-popup"
            :class="popupClass"
            :style="[popupStyle, popupDimensionStyle, { transitionDuration: popupDuration }]"
          >
            <button v-if="popupCloseable" class="eli-demo-popup__close" @click="closePopup">×</button>
            <strong>{{ popupPosition }} 弹出层</strong>
            <p>{{ popupCloseOnOverlay ? "点击遮罩会关闭" : "遮罩点击只触发事件" }}</p>
            <button class="eli-demo-button eli-demo-button--block" @click="closePopup">确认</button>
          </div>
        </template>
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
import { computed, defineComponent, h, onUnmounted, ref, watch } from "vue";
import { buildPhonePreviewSource } from "./phonePreviewSource.js";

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
          class: ["phone-preview__toggle", { "is-on": props.modelValue }],
          onClick: () => emit("update:modelValue", !props.modelValue),
        },
        props.label,
      );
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

const buttonTypes = ["default", "primary", "success", "warning", "danger", "info"];
const buttonSizes = ["large", "medium", "small", "mini"];
const buttonType = ref("primary");
const buttonSize = ref("medium");
const buttonPlain = ref(false);
const buttonRound = ref(false);
const buttonSquare = ref(false);
const buttonDisabled = ref(false);
const buttonLoading = ref(false);
const buttonBlock = ref(false);
const buttonCustomColor = ref(false);
const buttonCustomStyle = ref(false);
const activeButton = ref("");
let buttonTimer;

const buttonClass = computed(() => [
  `eli-demo-button--${buttonType.value}`,
  `eli-demo-button--${buttonSize.value}`,
  {
    "eli-demo-button--plain": buttonPlain.value,
    "eli-demo-button--round": buttonRound.value,
    "eli-demo-button--square": buttonSquare.value,
    "eli-demo-button--block": buttonBlock.value,
    "is-disabled": buttonDisabled.value,
    "is-active": activeButton.value === "preview",
    "is-custom-style": buttonCustomStyle.value,
  },
]);
const buttonStyle = computed(() =>
  buttonCustomColor.value ? { backgroundColor: buttonPlain.value ? "transparent" : "#7c3aed", borderColor: "#7c3aed", color: buttonPlain.value ? "#7c3aed" : "#fff" } : {},
);
const buttonText = computed(() => {
  if (buttonLoading.value) return "加载中";
  return activeButton.value ? "click 事件" : "按钮内容";
});
const buttonHint = computed(() => {
  if (buttonDisabled.value) return "disabled：按钮不可点击";
  if (buttonLoading.value) return "loading：按钮不可点击并显示加载";
  return "slot：按钮文本来自默认插槽";
});
const buttonSourceState = computed(() => ({
  type: buttonType.value,
  size: buttonSize.value,
  plain: buttonPlain.value,
  round: buttonRound.value,
  square: buttonSquare.value,
  disabled: buttonDisabled.value,
  loading: buttonLoading.value,
  block: buttonBlock.value,
  customColor: buttonCustomColor.value,
  customStyle: buttonCustomStyle.value,
}));

function tapButton(key) {
  if (buttonDisabled.value || buttonLoading.value) return;
  activeButton.value = key;
  window.clearTimeout(buttonTimer);
  buttonTimer = window.setTimeout(() => {
    activeButton.value = "";
  }, 1200);
}

const tagTypes = ["default", "primary", "success", "warning", "danger", "info"];
const tagSizes = ["large", "medium", "small"];
const tagType = ref("primary");
const tagSize = ref("medium");
const tagPlain = ref(false);
const tagRound = ref(false);
const tagMark = ref(false);
const tagCloseable = ref(true);
const tagUseText = ref(false);
const tagCustomColor = ref(false);
const tagTextColor = ref(false);
const tagCustomStyle = ref(false);
const tagVisible = ref(true);
const selectedTag = ref("click：点击标签查看反馈");
const tagClass = computed(() => [
  `eli-demo-tag--${tagType.value}`,
  `eli-demo-tag--${tagSize.value}`,
  {
    "eli-demo-tag--plain": tagPlain.value,
    "eli-demo-tag--round": tagRound.value,
    "eli-demo-tag--mark": tagMark.value,
    "is-custom-style": tagCustomStyle.value,
  },
]);
const tagSourceState = computed(() => ({
  type: tagType.value,
  size: tagSize.value,
  plain: tagPlain.value,
  round: tagRound.value,
  mark: tagMark.value,
  closeable: tagCloseable.value,
  useText: tagUseText.value,
  customColor: tagCustomColor.value,
  textColor: tagTextColor.value,
  customStyle: tagCustomStyle.value,
}));
const tagStyle = computed(() => {
  const style = {};
  if (tagCustomColor.value) {
    style.backgroundColor = "#f0abfc";
    style.borderColor = "#f0abfc";
  }
  if (tagTextColor.value) style.color = "#7c3aed";
  return style;
});
function selectTag() {
  selectedTag.value = "click：标签已点击";
}
function closeTag() {
  tagVisible.value = false;
  selectedTag.value = "close：标签已关闭";
}

const toastTypes = ["text", "success", "fail", "loading"];
const toastPositions = ["top", "center", "bottom"];
const toastType = ref("success");
const toastPosition = ref("center");
const toastNoDuration = ref(false);
const toastOverlay = ref(false);
const toastLongMessage = ref(false);
const toastCustomStyle = ref(false);
const toastVisible = ref(false);
let toastTimer;
const toastMessage = computed(() => (toastLongMessage.value ? "这是一条较长的提示内容" : toastType.value));
const toastStyle = computed(() => (toastCustomStyle.value ? { backgroundColor: "#7c3aed", borderRadius: "18px" } : {}));
const toastSourceState = computed(() => ({
  type: toastType.value,
  position: toastPosition.value,
  noDuration: toastNoDuration.value,
  overlay: toastOverlay.value,
  longMessage: toastLongMessage.value,
  customStyle: toastCustomStyle.value,
}));
function showToast() {
  toastVisible.value = true;
  window.clearTimeout(toastTimer);
  if (!toastNoDuration.value && toastType.value !== "loading") {
    toastTimer = window.setTimeout(() => {
      toastVisible.value = false;
    }, 1600);
  }
}

const loadingTypes = ["circular", "spinner"];
const loadingSizes = ["20", "30", "40"];
const loadingType = ref("circular");
const loadingSize = ref("30");
const loadingColor = ref(false);
const loadingText = ref(true);
const loadingTextSize = ref(false);
const loadingTextColor = ref(false);
const loadingVertical = ref(false);
const loadingCustomStyle = ref(false);
const loadingSlot = ref(false);
const loadingStyle = computed(() => ({
  color: loadingColor.value ? "#2ec4b6" : "#4361ee",
  padding: loadingCustomStyle.value ? "14px" : "",
  background: loadingCustomStyle.value ? "rgba(67, 97, 238, 0.08)" : "",
  borderRadius: loadingCustomStyle.value ? "12px" : "",
}));
const loadingIconStyle = computed(() => {
  const size = `${Number(loadingSize.value) * 1.2}px`;
  return { width: size, height: size };
});
const loadingTextStyle = computed(() => ({
  fontSize: loadingTextSize.value ? "18px" : "",
  color: loadingTextColor.value ? "#e63946" : "",
}));
const loadingSourceState = computed(() => ({
  type: loadingType.value,
  size: loadingSize.value,
  color: loadingColor.value,
  text: loadingText.value,
  textSize: loadingTextSize.value,
  textColor: loadingTextColor.value,
  vertical: loadingVertical.value,
  customStyle: loadingCustomStyle.value,
  slot: loadingSlot.value,
}));

const popupPositions = ["top", "bottom", "left", "right", "center"];
const popupPosition = ref("bottom");
const popupRound = ref(true);
const popupCloseable = ref(true);
const popupCloseOnOverlay = ref(true);
const popupSlow = ref(false);
const popupHighZIndex = ref(false);
const popupSafeArea = ref(true);
const popupOverlayStyleOn = ref(false);
const popupCustomStyle = ref(false);
const popupUseHeight = ref(false);
const popupUseWidth = ref(false);
const popupVisible = ref(false);
const popupHint = ref("open：点击 show 打开弹层");
const popupDuration = computed(() => (popupSlow.value ? "650ms" : "220ms"));
const popupClass = computed(() => [
  `eli-demo-popup--${popupPosition.value}`,
  {
    "is-open": popupVisible.value,
    "is-round": popupRound.value,
    "is-safe": popupSafeArea.value,
    "is-custom-style": popupCustomStyle.value,
    "is-high": popupHighZIndex.value,
  },
]);
const popupStyle = computed(() => (popupCustomStyle.value ? { backgroundColor: "#f8fafc", border: "2px solid #4361ee" } : {}));
const popupDimensionStyle = computed(() => {
  if (
    popupUseHeight.value &&
    ["top", "bottom"].includes(popupPosition.value)
  ) {
    return { height: "12rem" };
  }
  if (
    popupUseWidth.value &&
    ["left", "right"].includes(popupPosition.value)
  ) {
    return { width: "14rem" };
  }
  return {};
});
const popupSourceState = computed(() => ({
  position: popupPosition.value,
  round: popupRound.value,
  closeable: popupCloseable.value,
  closeOnOverlay: popupCloseOnOverlay.value,
  slow: popupSlow.value,
  highZIndex: popupHighZIndex.value,
  safeArea: popupSafeArea.value,
  overlayStyleOn: popupOverlayStyleOn.value,
  customStyle: popupCustomStyle.value,
  useHeight: popupUseHeight.value,
  useWidth: popupUseWidth.value,
}));
function closePopup() {
  popupVisible.value = false;
  popupHint.value = "close：弹层已关闭";
}
function openPopup() {
  popupVisible.value = true;
  popupHint.value =
    popupUseHeight.value || popupUseWidth.value
      ? "open：当前使用自定义尺寸"
      : "open：当前由内容撑开尺寸";
}
function handlePopupOverlay() {
  popupHint.value = "click-overlay：遮罩已点击";
  if (popupCloseOnOverlay.value) closePopup();
}

const previewSource = computed(() => {
  const stateMap = {
    button: buttonSourceState.value,
    tag: tagSourceState.value,
    toast: toastSourceState.value,
    loading: loadingSourceState.value,
    popup: popupSourceState.value,
  };

  return buildPhonePreviewSource(type, stateMap[type] || {});
});

watch(sourceVisible, (visible) => {
  if (typeof document === "undefined") return;
  document.body.style.overflow = visible ? "hidden" : "";
});

onUnmounted(() => {
  if (typeof document !== "undefined") {
    document.body.style.overflow = "";
  }
});
</script>
