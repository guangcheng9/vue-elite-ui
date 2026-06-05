---
name: vue-elite-ui-release-readiness
description: Use when the user asks about project progress, quality gaps, milestone readiness, release preparation, or the best next step for Vue Elite UI. Trigger for build/readiness audits, packaging checks, missing test or lint coverage, docs/demo completeness, and roadmap recommendations grounded in the current repository state.
---

# Vue Elite UI Release Readiness

Announce at start: "I'm using the vue-elite-ui-release-readiness skill to assess current progress and next steps."

## Goal

Assess the project as a product, not just as a code snapshot. Determine what is finished, what is fragile, and what should happen next.

## Required Reading

Inspect the current state from source, not memory:

- Root `package.json`
- `packages/vue-elite-ui/package.json`
- `packages/docs/package.json`
- `packages/demo/package.json`
- `README.md`
- Current component list under `packages/vue-elite-ui/components`
- Current docs list under `packages/docs/components`
- Supporting config files when relevant

## Audit Checklist

Review at least these areas:

1. Component coverage
2. Documentation coverage
3. Demo coverage
4. Build scripts and package exports
5. Theme/config completeness
6. Lint/test/typecheck gaps
7. Release blockers
8. Highest-value next steps

## Output Format

Report in four parts:

1. Current stage
2. What is already solid
3. Risks and missing pieces
4. Recommended next actions in priority order

Base conclusions on repository evidence. If git history or CI data is unavailable, say so explicitly.
