---
name: vue-elite-ui-component-dev
description: Use when designing, implementing, or reviewing Vue Elite UI components. Keep one feature design per request in docs/plans and sync development and release status in docs.
---

# Vue Elite UI Component Development

Announce at start: "I'm using the vue-elite-ui-component-dev skill to coordinate this component workflow."

Use this skill as the entry point for component work in this repository. It is intentionally thin: inspect the repo, decide which sibling skill(s) apply, then follow them.

## Repository Targets

- Repository root: `D:\workspace\项目基础搭建\vue-elite-ui`
- Component package: `D:\workspace\项目基础搭建\vue-elite-ui\packages\vue-elite-ui`
- Component source directory: `D:\workspace\项目基础搭建\vue-elite-ui\packages\vue-elite-ui\components`
- Component package entry: `D:\workspace\项目基础搭建\vue-elite-ui\packages\vue-elite-ui\index.js`
- Documentation site: `D:\workspace\项目基础搭建\vue-elite-ui\packages\docs`
- Documentation component pages: `D:\workspace\项目基础搭建\vue-elite-ui\packages\docs\components`
- Documentation VitePress config: `D:\workspace\项目基础搭建\vue-elite-ui\packages\docs\.vitepress\config.js`
- Documentation interactive phone preview: `D:\workspace\项目基础搭建\vue-elite-ui\packages\docs\.vitepress\theme\PhonePreview.vue`
- Documentation preview registry entry: `D:\workspace\项目基础搭建\vue-elite-ui\packages\docs\.vitepress\theme\previewRegistry.js`
- Documentation preview registry (default): `D:\workspace\项目基础搭建\vue-elite-ui\packages\docs\.vitepress\theme\previewRegistry\default.js`
- Documentation preview registry (RongMeiBao): `D:\workspace\项目基础搭建\vue-elite-ui\packages\docs\.vitepress\theme\previewRegistry\rongmeibao.js`
- Documentation preview source generator: `D:\workspace\项目基础搭建\vue-elite-ui\packages\docs\.vitepress\theme\phonePreviewSource.js`
- Demo app: `D:\workspace\项目基础搭建\vue-elite-ui\packages\demo`

## Workflow Router

1. Inspect the relevant existing component, docs page, theme tokens, and package entry before proposing any change.
2. Route to the right sibling skill:
   - Use `skills/vue-elite-ui-component-design/SKILL.md` when requirements are incomplete, API design is needed, or user asks what to build.
   - Use `skills/vue-elite-ui-component-implementation/SKILL.md` after the design is approved and code changes should be made.
   - Use `skills/vue-elite-ui-docs-sync/SKILL.md` when docs, sidebar, phone preview, source-viewer output, or API table alignment are part of the request.
   - Use `skills/vue-elite-ui-rongmeibao-component-pattern/SKILL.md` whenever the task adds or changes a `荣煤宝` / `RMB` business component, or when a business component must be layered on top of a base component.
   - Use `skills/vue-elite-ui-release-readiness/SKILL.md` when the user asks about current feature status, verification, or release preparation.
3. If the user asks for end-to-end component delivery on a RongMeiBao business component, combine the design, `vue-elite-ui-rongmeibao-component-pattern`, implementation, docs-sync, and release-readiness skills in that order.
4. For non-RongMeiBao components, combine the design, implementation, docs-sync, and release-readiness skills in that order.
5. If the user asks only for analysis or planning, stop after the design or release-readiness skill and do not implement code.

## 功能设计与状态同步

- 每次具体需求在 [docs/plans/](../../docs/plans/) 留一份 `YYYY-MM-DD-功能简介.md`。同一需求从设计到开发完成更新原文件，保留创建日期。独立的新需求单独记录。只整理文档或 Skill 时无需新增功能记录。
- 标题只写功能名。设计时写清本次要新增、修改或修复什么，按需说明关键交互、接口、边界和兼容影响。实现后按实际行为修订原设计。省略排期、开发顺序、进度流水和测试日志，不另建汇总或验收文档。
- [待上线记录](../../docs/待上线记录.md) 和 [上线记录](../../docs/上线记录.md) 是全项目长期文档，覆盖通用组件、业务组件、已有功能修改和文档站。跨日期、跨版本更新原文件，保留历史。日期文件名用于 `docs/plans/` 的单次设计。
- 在待上线记录中按功能同步设计链接、开发状态、开发完成时间、上线状态和上线时间。尚在设计、开发、验证中或受阻的条目单列在“进行中”，不计入待上线数量。没有进行中事项时省略该节。
- 通过约定验证后填实际开发完成时间，标记 `已完成`、`待上线`，上线时间填 `—`。已有组件的修改独立记录，不重复统计为新增组件，不覆盖首次完成时间。
- 发布并核实后，在上线记录中保留原开发完成时间，补充实际上线时间、渠道、版本和依据。只移走待上线记录中已发布的变更。时间使用北京时间，证据只到日期时只写日期。上线情况不明时单列为 `待核实`。

## Repository Conventions

- Existing components use Vue SFCs with the Options API plus Composition API helpers in `setup()`.
- Reuse `createNamespace()`, `useConfig()`, `defaultConfig`, theme variables, and existing validator patterns before inventing new abstractions.
- Keep docs examples and public API tables aligned with the actual component code in the same turn.
- If a component participates in PhonePreview, keep the preview controls and generated source examples aligned with the actual API in the same turn.
- If `components/rongmeibao` contains multiple business components, organize them as one child directory per component instead of flattening multiple component files at the same level.
- PhonePreview is now configuration-driven. When adding preview support for a new component, extend the appropriate preview registry group under `previewRegistry/` plus `phonePreviewSource.js` first; keep `previewRegistry.js` as the aggregation entry, and avoid adding new type-specific branches directly in `PhonePreview.vue` unless the shared preview shell itself must change.
- Prefer narrow edits that match current repository style over broad refactors.
- Treat `rem` as the default sizing unit across the component library. Use `%` for fill/layout relationships and keep `px` for fine-detail rendering only.
- If a user provides `px` or `rpx`, treat them as source inputs only and convert them to `rem` before they land in component code, theme tokens, or public docs examples.
- If a user prefers `rpx`, keep the published library contract Web-native: either convert at build time or express the design in `rem`, and document any root-font-size assumptions clearly.
- Before using `px`, `vw`, `vh`, or shipped `rpx` in a component implementation or public example, pause and confirm with the user why that unit is needed, what it affects, and why the default `rem` or container-relative approach is insufficient.
- When adding new size tokens or examples, make them configurable through CSS variables before considering new runtime config fields.

## Quality Bar

- Never skip the design phase just because a component sounds simple.
- Never claim a component is done unless the code, docs, and verification status are all accounted for.
- If build or lint commands are missing or broken, say so plainly and recommend the next repository improvement instead of hand-waving.
