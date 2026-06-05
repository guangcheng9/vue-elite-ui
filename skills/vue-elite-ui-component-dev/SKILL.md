---
name: vue-elite-ui-component-dev
description: Use when adding, changing, reviewing, or removing a Vue Elite UI component in this repository. This is the project-level entry skill for component work and coordinates a Superpowers-style workflow: inspect existing patterns, design first, wait for user approval before implementation, keep component code and docs synchronized, and verify build readiness before handoff.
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
   - Use `skills/vue-elite-ui-release-readiness/SKILL.md` when the user asks about progress, quality gates, release preparation, or what to do next.
3. If the user asks for end-to-end component delivery on a RongMeiBao business component, combine the design, `vue-elite-ui-rongmeibao-component-pattern`, implementation, docs-sync, and release-readiness skills in that order.
4. For non-RongMeiBao components, combine the design, implementation, docs-sync, and release-readiness skills in that order.
5. If the user asks only for analysis or planning, stop after the design or release-readiness skill and do not implement code.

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
