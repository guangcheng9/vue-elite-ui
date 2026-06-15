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
- If any required item is incomplete, ask the user whether to continue now or move it to a later phase.
- Incomplete items may be deferred to a later phase only after they are named clearly for the user.
- Never omit known incomplete docs, preview, source-viewer, demo, export, config, theme, or verification work from the handoff.

## Handoff

Summarize:

- What changed in component code
- What shared entry/config/theme files changed
- What verification ran
- What must still be handled by docs sync or a later phase
