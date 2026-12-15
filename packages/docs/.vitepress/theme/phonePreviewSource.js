import { buildDataExample } from './dataExamples.js'
import { buildRmbComponentSource } from './rmbComponentPreview.js';

function indent(text, spaces = 2) {
  return text
    .split("\n")
    .map((line) => `${" ".repeat(spaces)}${line}`)
    .join("\n");
}

function formatObjectLiteral(objectValue) {
  const entries = Object.entries(objectValue);
  if (!entries.length) return "{}";
  const lines = entries.map(([key, value]) => {
    const property = /^[A-Za-z_$][\w$]*$/.test(key)
      ? key
      : `'${key.replaceAll("\\", "\\\\").replaceAll("'", "\\'")}'`;
    return `  ${property}: ${value},`;
  });
  return `{\n${lines.join("\n")}\n}`;
}

function wrapSfc(template, scriptLines = []) {
  template = template.trim().replace(/^<template>\s*([\s\S]*?)\s*<\/template>$/, "$1");
  const components = [...new Set([...template.matchAll(/<(eli-[a-z-]+)(?=[\s/>])/g)].map((match) => match[1]))]
    .map((tag) => tag.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join(""));
  const imports = components.length
    ? [`import { ${components.join(", ")} } from 'vue-elite-ui';`, "import 'vue-elite-ui/style.css';"]
    : [];
  const scriptContent = [...imports, ...scriptLines].join("\n")
    || "// 当前示例无需额外脚本逻辑";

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
    `v-if="tagVisible"`,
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
  const template = `<div>
  <eli-tag
${indent(attrs, 2)}
>${content}</eli-tag>
  <eli-button v-if="!tagVisible" @click="tagVisible = true">恢复标签</eli-button>
</div>`;

  const scriptLines = [
    "import { ref } from 'vue';",
    "",
    `const tagVisible = ref(${state.visible !== false});`,
    "",
    "function handleClick(event) {",
    "  console.log('tag click', event);",
    "}",
  ];

  if (state.closeable) {
    scriptLines.push(
      "",
      "function handleClose(event) {",
      "  tagVisible.value = false;",
      "  console.log('tag close', event);",
      "}",
    );
  }

  return wrapSfc(template, scriptLines);
}

function buildLoadingSource(state) {
  const attrs = buildAttrs([
    state.type !== "circular" ? `type="${state.type}"` : "",
    `size="${Number(state.size) / 16}rem"`,
    state.color ? `color="#2ec4b6"` : "",
    state.text ? `text="加载中..."` : "",
    state.textSize ? `text-size="1.125rem"` : "",
    state.textColor ? `text-color="#e63946"` : "",
    state.vertical ? "vertical" : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          padding: `'0.875rem'`,
          background: `'rgba(67, 97, 238, 0.08)'`,
          borderRadius: `'0.75rem'`,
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
          borderRadius: `'1.125rem'`,
        })}"`
      : "",
  ]);

  const closeButton = state.noDuration || state.type === "loading"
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
    dimensionAttrs.push(`height="12rem"`);
  }
  if (state.useWidth && ["left", "right"].includes(state.position)) {
    dimensionAttrs.push(`width="14rem"`);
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
          border: `'0.125rem solid #4361ee'`,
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
    <div style="padding: 1.5rem 1.125rem 1.75rem;">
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
    state.bottom !== "5rem" ? `bottom="${state.bottom}"` : "",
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

function buildNavigationBarSource(state) {
  const usesTabs = state.tabs;
  const usesModel = usesTabs;
  const actions = state.actionMode === "none"
    ? ""
    : state.actionMode === "text"
      ? `:actions="[{ type: 'text', text: '编辑', key: 'edit' }]"`
      : `:actions="['favorite', 'collect', 'more']"`;

  const attrs = buildAttrs([
    `title="${state.title || "标题"}"`,
    state.subtitle ? `subtitle="说明文字"` : "",
    state.titleAlign !== "auto" ? `title-align="${state.titleAlign}"` : "",
    state.showBack ? "show-back" : "",
    state.titleArrow ? "title-arrow" : "",
    state.statusBar ? "" : `:status-bar="false"`,
    state.border ? "border" : "",
    state.tabStyle !== "pill" ? `tab-style="${state.tabStyle}"` : "",
    actions,
    usesTabs ? `:tabs="tabs"` : "",
    usesModel ? `v-model:active-tab="activeTab"` : "",
    state.showBack ? `@back="handleBack"` : "",
    state.titleArrow ? `@title-click="handleTitleClick"` : "",
    state.actionMode !== "none" ? `@action-click="handleActionClick"` : "",
    usesTabs ? `@tab-click="handleTabClick"` : "",
  ]);

  const template = `<eli-navigation-bar
${indent(attrs, 2)}
/>`;

  const scriptLines = [];

  if (usesTabs || usesModel) {
    scriptLines.push(
      "import { ref } from 'vue';",
      "",
      `const activeTab = ref(${JSON.stringify(state.activeTab || "selected")});`,
      "const tabs = [",
      "  { label: '已选', value: 'selected' },",
      "  { label: '未选', value: 'todo-1' },",
      "  { label: '未选', value: 'todo-2' },",
      "  { label: '未选', value: 'todo-3' },",
      "  { label: '未选', value: 'todo-4' },",
      "  { label: '未选', value: 'todo-5' },",
      "  { label: '未选', value: 'todo-6' },",
      "  { label: '未选', value: 'todo-7' },",
      "];",
    );
  }

  if (state.showBack) {
    if (scriptLines.length) scriptLines.push("");
    scriptLines.push(
      "function handleBack(event) {",
      "  console.log('navigation back', event);",
      "}",
    );
  }

  if (state.titleArrow) {
    if (scriptLines.length) scriptLines.push("");
    scriptLines.push(
      "function handleTitleClick(event) {",
      "  console.log('navigation title click', event);",
      "}",
    );
  }

  if (state.actionMode !== "none") {
    if (scriptLines.length) scriptLines.push("");
    scriptLines.push(
      "function handleActionClick(action, event) {",
      "  console.log('navigation action click', action, event);",
      "}",
    );
  }

  if (usesTabs) {
    if (scriptLines.length) scriptLines.push("");
    scriptLines.push(
      "function handleTabClick(tab) {",
      "  console.log('navigation tab click', tab);",
      "}",
    );
  }

  return wrapSfc(template, scriptLines);
}

function buildRongmeibaoButtonSource(state) {
  if (state.activeScene === "main") {
    return wrapSfc(`<template>
  <div style="display: grid; gap: 0.75rem; max-width: 20rem;">
    <eli-rmb-button variant="primary" block>强按钮</eli-rmb-button>
    <eli-rmb-button variant="primary-solid" block>强按钮</eli-rmb-button>
    <eli-rmb-button variant="secondary" block>次按钮</eli-rmb-button>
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
      block
      :custom-style="{
        '--eli-rmb-button-radius': '0.75rem',
        '--eli-rmb-button-bg': 'linear-gradient(90deg, #f97316 0%, #ef4444 100%)',
      }"
    >
      覆盖预设样式
    </eli-rmb-button>

    <eli-rmb-button
      variant="secondary"
      block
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

function buildRongmeibaoBacktopSource(state) {
  if (state.activeScene === "icon") {
    return wrapSfc(`<template>
  <div
    class="demo-backtop-page"
    style="
      position: relative;
      height: 100%;
      overflow: hidden;
      background: transparent;
    "
  >
    <div
      class="demo-backtop-page__body"
      style="height: 100%; overflow: auto;"
    >
      <div style="display: grid; gap: 0.75rem; min-height: 56rem; background: linear-gradient(180deg, #fff 0%, #fff7ed 100%);">
      <div>
        <strong style="display: block; padding: 1rem 1rem 0;">整页滚动效果</strong>
        <p style="margin: 0; padding: 0 1rem;">使用 variant='icon' 切换为纯箭头图片，并展示整页滚动场景。</p>
      </div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 1</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 2</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 3</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 4</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 5</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 6</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 7</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 8</div>
    </div>
    </div>

    <eli-rmb-backtop
      target=".demo-backtop-page__body"
      container=".demo-backtop-page"
      position-mode="container"
      variant="icon"
      :offset="120"
    />
  </div>
</template>`);
  }

  if (state.activeScene === "container") {
    return wrapSfc(`<template>
  <div style="display: grid; gap: 0.875rem;">
    <div
      style="
        padding: 0.875rem 1rem;
        border-radius: 1rem;
        background: linear-gradient(180deg, #fff 0%, #fff7ed 100%);
      "
    >
      <strong>容器滚动效果</strong>
      <p>按钮固定在局部滚动容器右下角，更适合卡片区或长列表模块。</p>
    </div>

    <div
      class="demo-scroll-box"
      style="
        position: relative;
        height: 15rem;
        border-radius: 1rem;
        overflow: hidden;
        background: linear-gradient(180deg, #fff 0%, #fff7ed 100%);
      "
    >
      <div
        class="demo-scroll-box__body"
        style="height: 100%; overflow: auto; padding: 1rem;"
      >
        <div style="display: grid; gap: 0.75rem; min-height: 42rem;">
          <div>
            <strong>滚动这个内容容器</strong>
            <p>这是局部内容区域，更接近列表、卡片流或弹层内的滚动场景。</p>
          </div>
          <div style="margin-top: 0.75rem; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 1</div>
          <div style="margin-top: 0.75rem; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 2</div>
          <div style="margin-top: 0.75rem; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 3</div>
          <div style="margin-top: 0.75rem; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 4</div>
          <div style="margin-top: 0.75rem; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 5</div>
          <div style="margin-top: 0.75rem; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 6</div>
        </div>
      </div>

      <eli-rmb-backtop
        target=".demo-scroll-box__body"
        container=".demo-scroll-box"
        position-mode="container"
        variant="label"
        :offset="120"
      />
    </div>
  </div>
</template>`);
  }

  if (state.activeScene === "custom") {
    return wrapSfc(`<template>
  <div
    class="demo-backtop-page"
    style="
      position: relative;
      height: 100%;
      overflow: hidden;
      background: transparent;
    "
  >
    <div
      class="demo-backtop-page__body"
      style="height: 100%; overflow: auto;"
    >
      <div style="display: grid; gap: 0.75rem; min-height: 56rem; background: linear-gradient(180deg, #fff 0%, #fff7ed 100%);">
      <div>
        <strong style="display: block; padding: 1rem 1rem 0;">整页滚动效果</strong>
        <p style="margin: 0; padding: 0 1rem;">通过 image 传入自定义图片地址，仍然保持整页滚动回顶能力。</p>
      </div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 1</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 2</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 3</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 4</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 5</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 6</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 7</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 8</div>
    </div>
    </div>

    <eli-rmb-backtop
      target=".demo-backtop-page__body"
      container=".demo-backtop-page"
      position-mode="container"
      :offset="120"
      image="data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2280%22%20height%3D%2280%22%20viewBox%3D%220%200%2080%2080%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Ccircle%20cx%3D%2240%22%20cy%3D%2240%22%20r%3D%2239%22%20fill%3D%22%23FFE8D9%22%20stroke%3D%22%23F59E0B%22%20stroke-width%3D%222%22/%3E%3Cpath%20d%3D%22M24%2020H56%22%20stroke%3D%22%23C2410C%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M40%2050V28%22%20stroke%3D%22%23C2410C%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M30%2038L40%2028L50%2038%22%20fill%3D%22none%22%20stroke%3D%22%23C2410C%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22/%3E%3Ctext%20x%3D%2240%22%20y%3D%2265%22%20text-anchor%3D%22middle%22%20font-size%3D%2218%22%20fill%3D%22%23C2410C%22%20font-family%3D%22PingFang%20SC%2C%20Microsoft%20YaHei%2C%20sans-serif%22%3ETOP%3C/text%3E%3C/svg%3E"
      image-alt="自定义返回顶部"
    />
  </div>
</template>`);
  }

  return wrapSfc(`<template>
  <div
    class="demo-backtop-page"
    style="
      position: relative;
      height: 100%;
      overflow: hidden;
      background: transparent;
    "
  >
    <div
      class="demo-backtop-page__body"
      style="height: 100%; overflow: auto;"
    >
      <div style="display: grid; gap: 0.75rem; min-height: 56rem; background: linear-gradient(180deg, #fff 0%, #fff7ed 100%);">
      <div>
        <strong style="display: block; padding: 1rem 1rem 0;">整页滚动效果</strong>
        <p style="margin: 0; padding: 0 1rem;">默认使用带“顶部”文案的图片样式，并展示整页滚动效果。</p>
      </div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 1</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 2</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 3</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 4</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 5</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 6</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 7</div>
      <div style="margin: 0.75rem 1rem 0; padding: 0.875rem 1rem; border-radius: 0.875rem; background: rgba(255,255,255,0.82);">内容区块 8</div>
    </div>
    </div>

    <eli-rmb-backtop
      target=".demo-backtop-page__body"
      container=".demo-backtop-page"
      position-mode="container"
      variant="label"
      :offset="120"
    />
  </div>
</template>`);
}

function buildRadioSource(state) {
  const options = [
    { name: "a", label: "选项一" },
    { name: "b", label: "选项二" },
    { name: "c", label: "选项三" },
    { name: "d", label: "选项四" },
  ];

  const groupAttrs = buildAttrs([
    `v-model="checked"`,
    state.direction !== "vertical" ? `direction="${state.direction}"` : "",
    state.disabled ? "disabled" : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          background: `'rgba(67, 97, 238, 0.06)'`,
          padding: `'0.75rem'`,
          borderRadius: `'0.5rem'`,
        })}"`
      : "",
  ]);

  const radioLines = options.map((option) => {
    const radioAttrs = buildAttrs([
      `name="${option.name}"`,
      state.shape !== "round" ? `shape="${state.shape}"` : "",
      state.labelLeft ? `label-position="left"` : "",
      state.checkedColor ? `checked-color="#7c3aed"` : "",
    ]);
    const attrStr = radioAttrs ? `\n${indent(radioAttrs, 2)}` : "";
    return `  <eli-radio${attrStr}
  >${option.label}</eli-radio>`;
  });

  const template = `<eli-radio-group
${indent(groupAttrs, 2)}
>
${radioLines.join("\n")}
</eli-radio-group>`;

  return wrapSfc(template, [
    "import { ref } from 'vue';",
    "",
    `const checked = ref(${JSON.stringify(state.activeName || "a")});`,
  ]);
}

function buildCheckboxSource(state) {
  const options = [
    { name: "a", label: "选项一" },
    { name: "b", label: "选项二" },
    { name: "c", label: "选项三" },
    { name: "d", label: "选项四" },
  ];

  const groupAttrs = buildAttrs([
    `v-model="checked"`,
    state.direction !== "vertical" ? `direction="${state.direction}"` : "",
    state.disabled ? "disabled" : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          background: `'rgba(67, 97, 238, 0.06)'`,
          padding: `'0.75rem'`,
          borderRadius: `'0.5rem'`,
        })}"`
      : "",
  ]);

  const checkboxLines = options.map((option) => {
    const checkboxAttrs = buildAttrs([
      `name="${option.name}"`,
      state.labelLeft ? `label-position="left"` : "",
      state.checkedColor ? `checked-color="#7c3aed"` : "",
    ]);
    const attrStr = checkboxAttrs ? `\n${indent(checkboxAttrs, 2)}` : "";
    return `  <eli-checkbox${attrStr}
  >${option.label}</eli-checkbox>`;
  });

  const template = `<eli-checkbox-group
${indent(groupAttrs, 2)}
>
${checkboxLines.join("\n")}
</eli-checkbox-group>`;

  const initialValue = `[${state.selectedNames.map((name) => `'${name}'`).join(", ")}]`;

  return wrapSfc(template, [
    "import { ref } from 'vue';",
    "",
    `const checked = ref(${initialValue});`,
  ]);
}

function buildSwitchSource(state) {
  const attrs = buildAttrs([
    `v-model="checked"`,
    state.size !== "medium" ? `size="${state.size}"` : "",
    state.disabled ? "disabled" : "",
    state.loading ? "loading" : "",
    state.activeColor ? `active-color="#2ec4b6"` : "",
    state.inactiveColor ? `inactive-color="#e63946"` : "",
    state.customStyle
      ? `:custom-style="${formatObjectLiteral({
          padding: `'0.75rem'`,
          background: `'rgba(67, 97, 238, 0.06)'`,
          borderRadius: `'0.5rem'`,
          boxShadow: `'0 0.25rem 0.75rem rgba(67, 97, 238, 0.18)'`,
          '--eli-switch-node-bg': `'#ffffff'`,
        })}"`
      : "",
    `@change="handleChange"`,
  ]);

  const template = `<eli-switch
${indent(attrs, 2)}
/>`;

  return wrapSfc(template, [
    "import { ref } from 'vue';",
    "",
    `const checked = ref(${state.checked});`,
    "",
    "function handleChange(value) {",
    "  console.log('switch change', value);",
    "}",
  ]);
}

const sourceBuilders = {
  button: buildButtonSource,
  tag: buildTagSource,
  toast: buildToastSource,
  loading: buildLoadingSource,
  popup: buildPopupSource,
  backtop: buildBacktopSource,
  "navigation-bar": buildNavigationBarSource,
  "rongmeibao-button": buildRongmeibaoButtonSource,
  "rongmeibao-backtop": buildRongmeibaoBacktopSource,
  radio: buildRadioSource,
  checkbox: buildCheckboxSource,
  switch: buildSwitchSource,
};

export function buildPhonePreviewSource(type, state, exampleFiles) {
  const example = buildDataExample(type, state, exampleFiles)
  if (example) return example
  if (['rongmeibao-radio', 'rongmeibao-checkbox', 'rongmeibao-tag', 'rongmeibao-navigation-bar'].includes(type)) {
    return buildRmbComponentSource(type, state, exampleFiles);
  }
  const builder = sourceBuilders[type];
  return builder ? builder(state) : wrapSfc("<div />");
}
