---
name: vue-elite-ui-rongmeibao-component-pattern
description: "Use when adding, redesigning, reviewing, or documenting any `荣煤宝` / `RMB` business component in this repository. This skill enforces the RongMeiBao layering rule: every RongMeiBao component must sit on top of a corresponding base component in `packages/vue-elite-ui/components`, expose business presets instead of raw low-level styling, and keep implementation, docs, and preview examples synchronized."
---

# Vue Elite Ui Rongmeibao Component Pattern

Announce at start: "I'm using the vue-elite-ui-rongmeibao-component-pattern skill to keep the RongMeiBao business component layered on top of a base component."

## Goal

Turn a generic component into a stable RongMeiBao business component without duplicating base behavior.

The result must preserve this architecture:

- Base component: reusable, generic, design-system level
- RongMeiBao component: business preset layer built on top of the base component
- Docs: explain direct business usage and show how the wrapper is implemented

## Required Reading

Inspect these before proposing or editing a RongMeiBao component:

- `packages/vue-elite-ui/components/<base-component>`
- `packages/vue-elite-ui/components/rongmeibao`
- `packages/vue-elite-ui/index.js`
- `packages/vue-elite-ui/config/defaults.js`
- `packages/docs/components`
- `packages/docs/.vitepress/config.js`
- `packages/docs/.vitepress/theme/RmbButtonPreview.vue` or the relevant preview component
- `skills/vue-elite-ui-component-design/SKILL.md`
- `skills/vue-elite-ui-docs-sync/SKILL.md`

If the task is about a new pattern or unclear API, also read `skills/vue-elite-ui-component-design/SKILL.md` first and stop after design until the user approves implementation.

## Layering Rule

Every RongMeiBao component must satisfy all of these rules:

1. Create or reuse a generic base component first.
2. Implement the RongMeiBao component as a wrapper around that base component, not as a parallel raw DOM reimplementation.
3. If `packages/vue-elite-ui/components/rongmeibao` contains multiple business components, each component must live in its own child directory, and its preset/helper files must stay beside it.
4. Put generic behavior in the base component:
   - accessibility
   - interaction logic
   - loading / disabled / open-close states
   - common props and events
   - theme token integration
5. Put business semantics in the RongMeiBao wrapper:
   - `variant` or business preset mapping
   - business copy defaults
   - RongMeiBao-specific class names or CSS variables
   - business layout shortcuts
6. Do not make docs depend on long `custom-style` objects as the main usage story.
7. Keep override escape hatches:
   - props that intentionally override presets
   - `class`
   - `style` / `customStyle`
   - CSS variables when visual overrides are needed

## Workflow

### 1. Identify the pair

- Determine the base component name and path.
- Determine the RongMeiBao wrapper name and path.
- If no generic base exists, design that first instead of building the business component directly on raw elements.

### 2. Split responsibilities

Use this decision rule:

- If another product team could reuse it, it belongs in the base component.
- If it only exists because RongMeiBao wants a specific business appearance or shortcut, it belongs in the wrapper.

### 3. Implement the wrapper

Preferred implementation shape:

- Import the base component directly.
- Map RongMeiBao business props to base component props with computed merges.
- Keep priority explicit:
  `explicit wrapper props > pass-through business overrides > preset > global config`
- Prefer CSS variables and preset objects over duplicated inline style blocks.
- Preserve event forwarding from the base component.
- Keep pass-through objects such as `buttonProps` / `backtopProps` intentionally scoped to the base component's supported public props; do not rely on broad fragment-attribute forwarding as a hidden API.

### 4. Update docs in the same turn

For every RongMeiBao component update:

- update the component doc page
- show direct business usage with the exported RongMeiBao component name
- include two code sections when the page is pattern-heavy:
  - component usage
  - component implementation source
- keep preview/demo examples aligned with the wrapper API, not the low-level base API
- explain the supported override path when users need to customize appearance
- if the component has distinct usage contexts, such as full-page scroll versus inner-container scroll, preview and docs should present them as separate scenarios
- if a preview depends on scrolling, loading, or overflow thresholds, make the mock content long enough to prove the component state actually changes inside the preview shell

### 5. Verify the contract

Prefer these checks when available:

- `npm run build` in `packages/vue-elite-ui`
- `pnpm build:docs`

Do not claim the RongMeiBao component is complete unless both the wrapper and the docs reflect the same public API.

### 6. Confirm unfinished work

Before handoff, audit every required base component, wrapper, docs, preview, source-viewer, demo, and verification item.

- Report any unfinished items and keep the affected feature status current in `docs/`.
- Do not treat build success as completion when docs, interactive preview, or visual verification is still missing.

## Output Checklist

Before finishing, confirm all of these are true:

- A base component exists and remains generic.
- The RongMeiBao component wraps the base component instead of duplicating it.
- Business presets are visible in the wrapper API.
- Users can still override parameters and styles intentionally.
- Docs explain the business component directly.
- Preview examples use the wrapper API.
- The feature design and current status reflect both the base component and the wrapper.

## Reference

Read `references/rongmeibao-component-checklist.md` when you need a condensed implementation checklist while editing.

## Data-backed wrappers

- CityPicker, Upload, Calendar and DatePicker use the shared wrapper in `components/shared/business.js`. Keep the import, allowed overrides, exposed methods and preset table in the individual `eli-rmb-*` directory.
- Keep model updates, request lifecycle, response transforms and defaults in the base component. Test omitted sources separately from explicit empty arrays and failed requests. Use only local or simulated uploads in docs.
- Maintain the live examples and source snapshots in `packages/docs/.vitepress/theme/dataExamples/` and the two preview registries. Verify with `node scripts/check-preview-sources.mjs` and `node scripts/check-data-components.mjs` after rebuilding the library.

## 业务组件变更

按[功能设计与状态同步](../vue-elite-ui-component-dev/SKILL.md#功能设计与状态同步)在同一份功能设计中说明基础组件、业务预设和示例的变化，在 `docs/` 按实际交付范围同步状态。[荣煤宝顶部导航栏](../../docs/plans/2026-12-14-荣煤宝单选框、复选框、标签、顶部导航栏规划.md)提供 `extend` 插槽，[运单搜索示例](../../docs/plans/2026-12-15-输入框搜索框与多行文本.md)通过该插槽组合搜索框，查询逻辑由页面处理。

[表单接入](../../docs/plans/2026-12-15-通用选择器与表单校验.md)中 `EliRmbButton` 将 `native-type` 传给基础按钮。`EliRmbUpload` 通过 `methods` 显式转发 `getStatus()`。上传模型只包含成功文件，是否拦截上传中或失败的提交由页面决定。

运单页可以组合通用 `EliTabs`、`EliBadge`、`EliEmpty` 和 `EliList`。顶部页面导航沿用 `EliRmbNavigationBar`。分页模式、运单行样式和接口字段由页面选择，已有分页逻辑可直接使用 `pagination=true`。参见[运单列表与分页](../../docs/plans/2026-12-15-运单列表与分页.md)。

运单操作可直接组合 [EliActionSheet](../../packages/docs/components/action-sheet.md) 和 [EliDialog](../../packages/docs/components/dialog.md)。选项权限、危险操作的二次确认、接口请求与刷新列表由业务页面串联。明确有品牌预设需求后再考虑业务封装。
