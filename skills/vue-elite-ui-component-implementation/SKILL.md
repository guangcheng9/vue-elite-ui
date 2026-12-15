---
name: vue-elite-ui-component-implementation
description: Use after a Vue Elite UI component design is approved and code changes should be made. Trigger when implementing or modifying component source, registration exports, config defaults, theme tokens, demo wiring, and component-level verification in this repository.
---

# Vue Elite UI Component Implementation

Announce at start: "I'm using the vue-elite-ui-component-implementation skill to build the approved component changes."

## Preconditions

- A component design exists and the user approved implementation.
- The intended API, states, and docs impact are already known.

If either precondition is missing, stop and use `skills/vue-elite-ui-component-design/SKILL.md` first.

## Required Reading

Inspect the existing implementation patterns before editing:

- `packages/vue-elite-ui/index.js`
- Similar components under `packages/vue-elite-ui/components`
- Shared helpers in `packages/vue-elite-ui/utils`, `packages/vue-elite-ui/composables`, and `packages/vue-elite-ui/config`
- Theme tokens in `packages/vue-elite-ui/theme/variables.css` and `packages/vue-elite-ui/theme/dark.css`

## Implementation Rules

1. Create or update the component at `packages/vue-elite-ui/components/eli-<name>/eli-<name>.vue`.
2. Keep naming, BEM classes, props style, and emit conventions aligned with existing components.
3. Update `packages/vue-elite-ui/index.js` in the same turn when the public component surface changes.
4. Update `packages/vue-elite-ui/config/defaults.js` when the component uses configurable defaults.
5. Add theme variables only when a reusable token is justified; do not create one-off CSS variables casually.
6. Prefer minimal, repository-native changes over introducing new abstraction layers.
7. Default new component dimensions, spacing, radii, and typography to `rem`-based tokens or `rem` values.
8. Use `%`, `flex`, or `grid` for container-relative layout behavior instead of forcing fixed `rem` widths everywhere.
9. Reserve `px` for hairline borders, shadows, and similar visual-detail cases.
10. Do not leave `rpx` in shipped component CSS unless the task explicitly includes a verified build-stage conversion pipeline.
11. If requirements arrive in `px` or `rpx`, convert them to `rem` before writing component CSS, theme tokens, or docs-facing examples.
12. Before introducing `px`, `vw`, `vh`, or shipped `rpx` outside the narrow allowed cases, stop and confirm the unit's purpose, scope, and alternatives with the user.

## Verification

Before handoff, run the narrowest relevant checks available, usually one or more of:

- `pnpm build:lib`
- `pnpm build:demo`
- `pnpm lint`

If a command fails because the repository lacks setup, report the failure cause and continue with the next-best validation path.

## Completion Gate

Before the final response, audit every required item from this skill and any paired skill used in the turn, especially `vue-elite-ui-docs-sync`.

- Do not claim the component task is complete merely because implementation builds.
- Explicitly separate completed items, incomplete items, and verification results.
- If any required item remains blocked, report the blocker and keep the matching status current in `docs/`.
- Never omit known incomplete docs, preview, source-viewer, demo, export, config, theme, or verification work from the handoff.

## Handoff

Summarize:

- What changed in component code
- What shared entry/config/theme files changed
- What verification ran
- Any remaining documentation or verification gaps

## 实现与状态同步

开始实现时按[功能设计与状态同步](../vue-elite-ui-component-dev/SKILL.md#功能设计与状态同步)将对应条目标为 `开发中`。实现完成后标为 `待验证`，并在同一份设计中校准实际新增、调整和兼容影响。详细调用方式写在组件使用文档中。

输入类组件共享 `components/shared/text.js` 和 `text.css`。保留原生输入法合成行为、字符串模型、实际控件的无障碍属性和外层的样式覆盖。`EliSearch` 复用 `EliInput`。检查回车搜索、父表单、取消与清空的独立行为。见[输入框、搜索框与多行文本](../../docs/plans/2026-12-15-输入框搜索框与多行文本.md)。

[选择器与表单](../../docs/plans/2026-12-15-通用选择器与表单校验.md)复用 `PickerSheet`、`usePicker` 和 `useListSource`。表单字段挂载时注册，卸载时移除。控件绑定页面模型，插槽 `attrs` 传给实际输入元素。检测模型、规则和字段集合变化，丢弃过期校验。表单操作按钮默认使用 `button`，提交按钮显式指定 `native-type="submit"`。

[列表分页实现](../../packages/vue-elite-ui/components/eli-list/usePagination.js)中，`false` 和 `true` 原样展示数据，仅 `client` 切片。`server` 通过共享 `requestData` 接入页面接口，更新筛选时取消前一次请求，响应转换后再核对取消信号。追加成功才推进页码，失败重试原页。卸载时清理请求和观察器。

[操作反馈共用逻辑](../../packages/vue-elite-ui/components/shared/feedback.js)配合 `EliPopup` 管理焦点、取消和前置检查。接管 `click-overlay` 时关闭 Popup 自带的遮罩关闭行为。拒绝遮罩关闭时把焦点留在面板内。等待时防止重复提交，外部关闭或卸载时中止 `signal`，避免旧结果影响新面板。操作按钮使用原生 `type="button"`。
