---
name: vue-elite-ui-release-readiness
description: Use to verify Vue Elite UI feature completion, check builds and package exports, identify release blockers, and synchronize pending or confirmed releases in docs.
---

# Vue Elite UI Release Readiness

Announce at start: "I'm using the vue-elite-ui-release-readiness skill to verify the requested changes and their release status."

## Goal

Verify the requested scope against repository evidence and distinguish development completion from actual publication.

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

Review the areas affected by the requested change.

1. Component coverage
2. Documentation coverage
3. Demo coverage
4. Build scripts and package exports
5. Theme/config completeness
6. Lint/test/typecheck gaps
7. Release blockers

## 工程检查

在仓库根目录运行 `pnpm verify`，与 [CI](../../.github/workflows/verify.yml) 一致。它依次执行 ESLint、组件库 vue-tsc、构建后的全部回归、独立压缩包安装、Demo 和文档站构建。单独运行 `pnpm test` 会先构建再执行 `scripts/check-*.mjs`，新增脚本沿用该命名。改动打包或导出时用 `pnpm test:package` 检查 ESM、CommonJS、SSR 与 CSS。工作区示例使用源码别名，不能替代外部安装验证。

## 功能验收

按[功能设计与状态同步](../vue-elite-ui-component-dev/SKILL.md#功能设计与状态同步)核对实际导出、组件使用文档、预览源码和本次设计。通过约定验证后，在 `docs/` 将该项标为开发已完成、待上线。验证未完成时保留当前状态。在回复中说明验证结果、已知限制与未验证平台，无需另写验收报告。

涉及选择、表单、按钮或上传时，构建后运行 [check-form-components.mjs](../../scripts/check-form-components.mjs)，并按[通用选择器与表单校验](../../docs/plans/2026-12-15-通用选择器与表单校验.md)复核键盘操作、旧请求和旧校验、混合上传队列、重复提交与窄屏提示。

列表或标签页调整后运行 [check-list-components.mjs](../../scripts/check-list-components.mjs)。使用同一组数据复核[运单列表与分页](../../docs/plans/2026-12-15-运单列表与分页.md)，检查完整数组、已分页数组、前端切片、后端请求、末页缩减、筛选乱序、追加失败重试和键盘操作。

操作反馈变更后运行 [check-feedback-components.mjs](../../scripts/check-feedback-components.mjs)。按[对话框与动作面板](../../docs/plans/2026-12-15-对话框与动作面板.md)检查确认、取消、遮罩、焦点、异步失败和中途关闭。

## 上线登记

- 盘点时核对[组件入口](../../packages/vue-elite-ui/index.js)、历史提交、功能设计、[待上线记录](../../docs/待上线记录.md)和[上线记录](../../docs/上线记录.md)。保留以前日期、版本和已移除组件的历史条目。每次新增和后续修改分别记录。
- 开发完成时间取实际完成或验收记录。历史资料不足时可用首次交付该变更的提交日期作参考，标明“参考”和提交编号。上线时间取用户确认、正式发布记录或部署结果。构建、Git 提交、部署脚本及包内版本号均不足以确定上线时间。
- 核实上线后，按实际发布目标登记开发完成时间、上线时间、内容、版本或提交、设计链接及依据。组件包、业务环境与文档站分别登记。归档前核对原开发完成时间。部分上线时保留未覆盖项并更新待上线数量。
- 上线情况待核实的变更单列，核实后移至对应位置。已确认回滚时保留原上线记录，补充回滚时间和原因，并恢复受影响的待上线项。
