# vue-elite-ui

🎨 一个精致的 Vue Web Vue 3 组件库，支持 H5 / Web / Capacitor 移动端适配。

## ✨ 特性

- 🚀 **Vue 3** — 基于 Composition API
- 📦 **按需引入** — 支持全局注册和 ES module 按需导入
- 🎨 **主题定制** — CSS 变量 + 深色模式
- ⚙️ **全局配置** — 统一管理组件默认值
- 📱 **多端适配** — Web / Capacitor
- 📖 **完善文档** — VitePress 驱动，带组件预览

## 功能设计与上线状态

[功能设计](./docs/plans/) · [待上线记录](./docs/待上线记录.md) · [上线记录](./docs/上线记录.md)

功能设计按创建日期归档。两份上线文档持续记录整个项目的开发完成时间和实际上线时间。

## 📦 安装

> 当前包还没有发布到公共 npm registry。发布前请使用 workspace 或本地路径安装。

```bash
pnpm add ../vue-elite-ui/packages/vue-elite-ui
```

## 🚀 快速开始

```js
// main.js
import { createSSRApp } from "vue";
import { createEliteUI } from "vue-elite-ui";
import "vue-elite-ui/style.css";

export function createApp() {
  const app = createSSRApp(App);
  const eliteUI = createEliteUI({
    theme: "light",
  });
  app.use(eliteUI);
  return { app };
}
```

```html
<template>
  <eli-button type="primary">按钮</eli-button>
</template>
```

## 📱 移动端尺寸

组件库默认使用 `rem` 尺寸 token，不主动设置 `html` 根字号。业务项目可以在全局样式里配置：

```css
html {
  font-size: 16px;
}

@media (max-width: 480px) {
  html {
    font-size: 4.2667vw;
  }
}
```

也可以直接覆盖组件变量：

```css
:root {
  --eli-button-height-medium: 2.75rem;
  --eli-spacing-md: 0.875rem;
}
```

## 📌 项目必读规则

开始新增或修改组件前，请先阅读文档中的单位规则：

- [项目规则](D:/workspace/项目基础搭建/vue-elite-ui/packages/docs/guide/rules.md)
- [尺寸规范](D:/workspace/项目基础搭建/vue-elite-ui/packages/docs/guide/unit.md)

当前仓库统一约定：

- 组件库最终产物统一使用 `rem` 作为标准尺寸单位
- 设计稿中的 `px`、`rpx` 只作为输入或源码阶段的中间表达，落到代码时必须换算为 `rem`
- `px` 仅允许用于 `1px` 边框、阴影微调等精细视觉场景
- `vw`、`vh` 仅建议用于宿主项目页面级适配或根字号策略，不默认写入通用组件内部
- 如需在组件源码或公开文档中使用 `px`、`vw`、`vh`、`rpx` 等非默认单位，必须先确认用途、影响范围和替代方案

## 📁 项目结构

```
vue-elite-ui/
├── packages/
│   ├── vue-elite-ui/    # 组件库核心
│   ├── docs/            # VitePress 文档站
│   └── demo/            # Vue Web 演示项目(暂时先不进行同步)
├── package.json
└── pnpm-workspace.yaml
```

## 📖 文档

```bash
pnpm dev:docs
```

## 📄 License

MIT
