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

## 本地开发与检查

推荐 Node.js 22.13 或更高的 22.x 版本，使用仓库指定的 pnpm 9.15.0。完整的 Node.js 版本范围见根目录 [package.json](./package.json) 的 `engines`。这些版本要求适用于本仓库的开发工具。

```bash
pnpm install --frozen-lockfile
pnpm verify
```

| 命令 | 检查范围 |
| --- | --- |
| `pnpm lint` | 组件、文档站、Demo 和脚本的 JS 与 Vue 规则，警告也会导致失败 |
| `pnpm typecheck` | 用 vue-tsc 检查组件库 JS、JSDoc 与 Vue 单文件组件，不生成类型声明 |
| `pnpm test` | 先构建组件库，再逐个执行 `scripts/check-*.mjs`，失败时停止 |
| `pnpm test:package` | 打包到临时目录，离线试装，校验组件注册、ESM、CommonJS、SSR 和 CSS |
| `pnpm verify` | 上述全部检查及 Demo、文档站构建，与 [GitHub Actions](./.github/workflows/verify.yml) 一致 |

文档站和 Demo 直接使用工作区源码，运行 `pnpm dev:docs` 或 `pnpm dev:demo` 前无需构建组件库。检查流程不会发布组件包或部署站点。

## 📦 安装

> 当前包还没有发布到公共 npm registry。发布前请使用 workspace 或本地路径安装。

```bash
# 在组件库仓库根目录运行
pnpm build:lib

# 在需要接入的 Vue 项目中运行
pnpm add ../vue-elite-ui/packages/vue-elite-ui
```

跨项目交付建议在仓库根目录执行 `pnpm -F vue-elite-ui pack`，将生成的 `.tgz` 文件交给接入项目安装。打包时会自动重新构建，具体用法见[安装说明](./packages/docs/guide/install.md)。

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
