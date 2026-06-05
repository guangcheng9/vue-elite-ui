function indent(text, spaces = 2) {
  return text
    .split("\n")
    .map((line) => `${" ".repeat(spaces)}${line}`)
    .join("\n");
}

function formatObjectLiteral(objectValue) {
  const entries = Object.entries(objectValue);
  if (!entries.length) return "{}";
  const lines = entries.map(([key, value]) => `  ${key}: ${value},`);
  return `{\n${lines.join("\n")}\n}`;
}

function wrapSfc(template, scriptLines = []) {
  const scriptContent = scriptLines.length
    ? scriptLines.join("\n")
    : "// 当前示例无需额外脚本逻辑";

  return `<template>
${template}
</template>

<script setup>
${scriptContent}
</script>`;
}

function buildAttrs(attrs) {
  return attrs.filter(Boolean).join("\n");
}

function buildButtonSource(state) {
  const attrs = buildAttrs([
    state.type !== "default" ? `type="${state.type}"` : "",
    state.size !== "medium" ? `size="${state.size}"` : "",
    state.plain ? "plain" : "",
    state.round ? "round" : "",
    state.square ? "square" : "",
    state.disabled ? "disabled" : "",
    state.loading ? "loading" : "",
    state.block ? "block" : "",
    state.customColor ? `color="#7c3aed"` : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          boxShadow: `'0 8px 18px rgba(67, 97, 238, 0.22)'`,
        })}"`
      : "",
    `@click="handleClick"`,
  ]);

  const template = `<eli-button
${indent(attrs, 2)}
>
  按钮内容
</eli-button>`;

  return wrapSfc(template, [
    "function handleClick(event) {",
    "  console.log('button click', event);",
    "}",
  ]);
}

function buildTagSource(state) {
  const attrs = buildAttrs([
    state.type !== "default" ? `type="${state.type}"` : "",
    state.size !== "medium" ? `size="${state.size}"` : "",
    state.plain ? "plain" : "",
    state.round ? "round" : "",
    state.mark ? "mark" : "",
    state.closeable ? "closeable" : "",
    state.useText ? `text="text 属性"` : "",
    state.customColor ? `color="#f0abfc"` : "",
    state.textColor ? `text-color="#7c3aed"` : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          boxShadow: `'0 6px 14px rgba(124, 58, 237, 0.22)'`,
        })}"`
      : "",
    `@click="handleClick"`,
    state.closeable ? `@close="handleClose"` : "",
  ]);

  const content = state.useText ? "" : "\n  标签内容\n";
  const template = `<eli-tag
${indent(attrs, 2)}
>${content}</eli-tag>`;

  const scriptLines = [
    "function handleClick(event) {",
    "  console.log('tag click', event);",
    "}",
  ];

  if (state.closeable) {
    scriptLines.push(
      "",
      "function handleClose(event) {",
      "  console.log('tag close', event);",
      "}",
    );
  }

  return wrapSfc(template, scriptLines);
}

function buildLoadingSource(state) {
  const attrs = buildAttrs([
    state.type !== "circular" ? `type="${state.type}"` : "",
    state.size !== "30" ? `:size="${state.size}"` : "",
    state.color ? `color="#2ec4b6"` : "",
    state.text ? `text="加载中..."` : "",
    state.textSize ? `:text-size="18"` : "",
    state.textColor ? `text-color="#e63946"` : "",
    state.vertical ? "vertical" : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          padding: `'14px'`,
          background: `'rgba(67, 97, 238, 0.08)'`,
          borderRadius: `'12px'`,
        })}"`
      : "",
  ]);

  const slotBlock = state.slot ? "\n  <strong>slot</strong>\n" : "\n";
  const template = `<eli-loading
${indent(attrs, 2)}
>${slotBlock}</eli-loading>`;

  return wrapSfc(template);
}

function buildToastSource(state) {
  const attrs = buildAttrs([
    `v-model:show="showToast"`,
    `message="${state.longMessage ? "这是一条较长的提示内容" : state.type}"`,
    state.type !== "text" ? `type="${state.type}"` : "",
    state.position !== "center" ? `position="${state.position}"` : "",
    state.noDuration ? `:duration="0"` : "",
    state.overlay ? "overlay" : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          backgroundColor: `'#7c3aed'`,
          borderRadius: `'18px'`,
        })}"`
      : "",
  ]);

  const closeButton = state.noDuration
    ? `\n\n<button type="button" @click="showToast = false">关闭 Toast</button>`
    : "";

  const template = `<div>
  <eli-button type="primary" @click="showToast = true">显示 Toast</eli-button>${closeButton}

  <eli-toast
${indent(attrs, 4)}
  />
</div>`;

  return wrapSfc(template, ["import { ref } from 'vue';", "", "const showToast = ref(false);"]);
}

function buildPopupSource(state) {
  const dimensionAttrs = [];
  if (state.useHeight && ["top", "bottom"].includes(state.position)) {
    dimensionAttrs.push(`height="16rem"`);
  }
  if (state.useWidth && ["left", "right"].includes(state.position)) {
    dimensionAttrs.push(`width="18rem"`);
  }

  const attrs = buildAttrs([
    `v-model:show="showPopup"`,
    state.position !== "bottom" ? `position="${state.position}"` : "",
    state.round ? "round" : "",
    state.closeable ? "closeable" : "",
    state.closeOnOverlay ? "" : `:close-on-click-overlay="false"`,
    state.slow ? `:duration="650"` : "",
    state.highZIndex ? `:z-index="3000"` : "",
    state.safeArea ? "" : `:safe-area-inset-bottom="false"`,
    state.overlayStyleOn
      ? `:overlay-style="${formatObjectLiteral({
          backgroundColor: `'rgba(67, 97, 238, 0.28)'`,
        })}"`
      : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          backgroundColor: `'#f8fafc'`,
          border: `'2px solid #4361ee'`,
        })}"`
      : "",
    ...dimensionAttrs,
    `@open="handleOpen"`,
    `@close="handleClose"`,
    `@click-overlay="handleOverlayClick"`,
  ]);

  const template = `<div>
  <eli-button type="primary" @click="showPopup = true">显示弹出层</eli-button>

  <eli-popup
${indent(attrs, 4)}
  >
    <div style="padding: 24px 18px 28px;">
      <strong>{{ popupTitle }}</strong>
      <p>{{ popupDescription }}</p>
      <eli-button block type="primary" @click="showPopup = false">确认</eli-button>
    </div>
  </eli-popup>
</div>`;

  return wrapSfc(template, [
    "import { computed, ref } from 'vue';",
    "",
    "const showPopup = ref(false);",
    "const popupTitle = computed(() => `${popupPositionLabel.value} 弹出层`);",
    `const popupDescription = ${state.closeOnOverlay ? "'点击遮罩会关闭'" : "'遮罩点击只触发事件'"};`,
    `const popupPositionLabel = ref('${state.position}');`,
    "",
    "function handleOpen() {",
    "  console.log('popup open');",
    "}",
    "",
    "function handleClose() {",
    "  console.log('popup close');",
    "}",
    "",
    "function handleOverlayClick() {",
    "  console.log('popup overlay click');",
    "}",
  ]);
}

function buildBacktopSource(state) {
  const attrs = buildAttrs([
    state.positionMode === "container" ? `target=".demo-scroll-box__body"` : "",
    state.positionMode === "container" ? `container=".demo-scroll-box"` : "",
    state.positionMode === "container" ? `position-mode="container"` : "",
    state.offset !== 200 ? `:offset="${state.offset}"` : "",
    state.duration !== 300 ? `:duration="${state.duration}"` : "",
    state.immediate ? "immediate" : "",
    state.right !== "1rem" ? `right="${state.right}"` : "",
    state.bottom !== "1rem" ? `bottom="${state.bottom}"` : "",
    state.manualVisible ? `:visible="${state.visible}"` : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          background: `'linear-gradient(135deg, #4361ee, #7c3aed)'`,
          boxShadow: `'0 10px 24px rgba(67, 97, 238, 0.24)'`,
        })}"`
      : "",
    `@click="handleClick"`,
    state.manualVisible ? `@show="handleShow"` : "",
    state.manualVisible ? `@hide="handleHide"` : "",
  ]);

  const demoScrollBox = state.positionMode === "container"
    ? `<div
  class="demo-scroll-box"
  style="
    position: relative;
    height: 20rem;
    border: 1px solid #e8e8ed;
    border-radius: 0.75rem;
    overflow: hidden;
  "
>
  <div
    class="demo-scroll-box__body"
    style="height: 100%; overflow: auto; padding: 1rem;"
  >
    <div style="height: 62.5rem;">容器内滚动内容</div>
  </div>
</div>

`
    : `<div style="height: 87.5rem; padding: 1rem;">
  向下滚动页面后查看返回顶部按钮
</div>

`;

  const slotLines = [];
  if (state.prefix) {
    slotLines.push("  <template #prefix>↑</template>");
  }
  slotLines.push("  顶部");
  if (state.suffix) {
    slotLines.push("  <template #suffix>TOP</template>");
  }
  const slotContent = `\n${slotLines.join("\n")}\n`;

  const template = `<div>
  ${demoScrollBox}<eli-backtop
${indent(attrs, 4)}
  >${slotContent}  </eli-backtop>
</div>`;

  const scriptLines = [
    "function handleClick(event) {",
    "  console.log('backtop click', event);",
    "}",
  ];

  if (state.manualVisible) {
    scriptLines.push(
      "",
      "function handleShow() {",
      "  console.log('backtop show');",
      "}",
      "",
      "function handleHide() {",
      "  console.log('backtop hide');",
      "}",
    );
  }

  return wrapSfc(template, scriptLines);
}

function buildRongmeibaoButtonSource(state) {
  if (state.activeScene === "main") {
    return wrapSfc(`<template>
  <div style="display: grid; gap: 0.75rem; max-width: 20rem;">
    <eli-rmb-button variant="primary">强按钮</eli-rmb-button>
    <eli-rmb-button variant="primary-solid">强按钮</eli-rmb-button>
    <eli-rmb-button variant="secondary">次按钮</eli-rmb-button>
  </div>
</template>`);
  }

  if (state.activeScene === "text") {
    return wrapSfc(`<template>
  <eli-rmb-button variant="text">文字按钮</eli-rmb-button>
</template>`);
  }

  if (state.activeScene === "group") {
    return wrapSfc(`<template>
  <div style="display: grid; gap: 0.875rem;">
    <div style="display: flex; align-items: center;">
      <eli-rmb-button variant="group-left">次按钮</eli-rmb-button>
      <eli-rmb-button variant="group-right">主按钮</eli-rmb-button>
    </div>

    <div style="display: flex; justify-content: center; gap: 0.625rem;">
      <eli-rmb-button
        variant="secondary"
        size="small"
        :custom-style="{ width: '6rem', borderRadius: '1.4375rem' }"
      >
        次按钮
      </eli-rmb-button>
      <eli-rmb-button
        variant="secondary"
        size="small"
        :custom-style="{
          width: '6rem',
          borderRadius: '1.4375rem',
          '--eli-rmb-button-border': '#D81F06',
          '--eli-rmb-button-color': '#D81F06',
        }"
      >
        次按钮
      </eli-rmb-button>
    </div>

    <eli-rmb-button variant="primary" disabled block>禁用按钮</eli-rmb-button>
  </div>
</template>`);
  }

  if (state.activeScene === "footerPrimary") {
    return wrapSfc(`<template>
  <div
    style="
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      height: 6.5rem;
      background: #ffffff;
      box-shadow: 0 0 0.375rem 0.0625rem #00000017;
      padding: 0.75rem 1rem 0.5rem;
      box-sizing: border-box;
    "
  >
    <eli-rmb-button variant="footer">吸底按钮</eli-rmb-button>
  </div>
</template>`);
  }

  return wrapSfc(`<template>
  <div style="display: grid; gap: 0.75rem; max-width: 20rem;">
    <eli-rmb-button
      variant="primary"
      :custom-style="{
        '--eli-rmb-button-radius': '0.75rem',
        '--eli-rmb-button-bg': 'linear-gradient(90deg, #f97316 0%, #ef4444 100%)',
      }"
    >
      覆盖预设样式
    </eli-rmb-button>

    <eli-rmb-button
      variant="secondary"
      :button-props="{ color: '#D81F06' }"
      :custom-style="{
        '--eli-rmb-button-border': '#D81F06',
        '--eli-rmb-button-color': '#D81F06',
      }"
    >
      覆盖参数和样式
    </eli-rmb-button>
  </div>
</template>`);
}

const sourceBuilders = {
  button: buildButtonSource,
  tag: buildTagSource,
  toast: buildToastSource,
  loading: buildLoadingSource,
  popup: buildPopupSource,
  backtop: buildBacktopSource,
  "rongmeibao-button": buildRongmeibaoButtonSource,
};

export function buildPhonePreviewSource(type, state) {
  const builder = sourceBuilders[type];
  return builder ? builder(state) : wrapSfc("<div />");
}
