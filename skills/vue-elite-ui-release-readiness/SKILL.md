---
name: vue-elite-ui-release-readiness
description: Use to verify Vue Elite UI feature completion, create or validate a scope-locked selective release for the component package and docs site, identify release blockers, and synchronize release status.
---

# Vue Elite UI Release Readiness

Announce at start: "I'm using the vue-elite-ui-release-readiness skill to verify the requested changes and their release status."

## 文档站首页版本同步（强制）

- 文档站“已上线版本”的唯一当前值保存在仓库根目录 `releases/current-docs.json`。该文件必须包含 `releaseId`、`version`、`status`、`siteUrl`、`deploymentDate` 和可核验 `evidence`；`version` 不带 `v`，`releaseId` 带 `v`。初始已核验线上版本为 `v0.0.1`。
- VitePress 配置与首页徽标读取该状态文件；不要在 `HomePage.vue`、`packages/docs/package.json` 或根 `package.json` 手工写线上版本。package.json 版本属于包/工作区元数据，不等于文档站生产版本。
- `release:build` 必须将冻结 lock 的 `version` 注入候选文档站构建，并检查生成后的首页 HTML 确实展示同一版本。候选站显示即将发布的版本；普通开发/预览构建显示 `current-docs.json` 中最近一次已线上核验的版本。
- 只有在生产部署结束且独立线上审计通过后，才更新 `releases/current-docs.json`，并与该版本的部署结果、审计证据和 `docs/上线记录.md` 一起提交。候选构建、部署脚本成功退出、未核验的部分上线都不能推进当前版本指针。失败/部分部署时保留上一个已核验版本。
- 每次发版 review/verify 都要核对三处一致：lock 版本、冻结站点 `index.html` 首页徽标、站点 release manifest 版本。上线后再核对线上首页徽标与 `current-docs.json`。不得将组件包上传状态误当作文档站版本状态。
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

## 分步选择性发布

当要从已完成待上线功能中安排下一版时，使用仓库内的**同一份功能选择清单**同时生成组件包和文档站；不能分别勾选两个目标，也不能用隐藏导航代替排除产物。

1. 先阅读[选择性发布操作参考](./references/selective-release.md)，检查 `releases/baselines/` 与 `releases/features/catalog.json`。功能单元声明新增/修改的组件、页面、源提交、依赖和不可拆分原因；提交历史耦合形成的前置单元必须作为显式依赖展示，不能悄悄带入。
2. 运行 `pnpm release:features` 查看基线和未选功能。先运行 `pnpm release:plan --version <新版本> --base v0.0.1 --select <功能ID,...> --dry-run` 审核累计范围和依赖，再不带 `--dry-run` 保存计划。非交互环境补选依赖时必须显式加 `--accept-dependencies`。
3. 对计划运行 `pnpm release:check --plan <计划文件>`，再依次运行 `pnpm release:assemble --plan <计划文件>` 和 `pnpm release:build --lock <锁文件>`。只让冻结候选快照驱动构建；不要从开发工作区 `HEAD` 复制全量组件/文档，也不要人工改 dist。
4. 运行 `pnpm release:verify --lock <锁文件>`。核对组件包导出、tarball 文件边界、隔离安装/SSR/CSS、文档路由、范围 hash 和明确的未选项。必须同时完成所选项正向验收与未选增强的基线行为/负向检查。
5. 只有用户明确确认线上基线、候选范围和生产目标后，才进入正式发包/部署流程。构建成功、版本计划、源码提交或 `artifacts-verified` 不是已上线证据；不得自行运行 `npm publish` 或 `docs.sh`。`docs.sh` 默认 overlay；只有生产 review 目标中的 `deploymentMode` 明确选择并批准 `replace`，才可清理旧文件。选择性发布需用 replace 确保线上路由集合与锁定范围一致，首页-only 更新优先 overlay。脚本不提权或自动修复权限；写入检查失败即停止。
6. 部分发布时保留同一 `releaseId`、scope hash 和阶段结果；仅重试失败目标，先核验已成功目标，不重复发包。只有包与站点都按相同清单成功后，才能更新[上线记录](../../docs/上线记录.md)并将功能转为已上线。

当前 v0.0.1 基线与线上部署事实见 `releases/baselines/v0.0.1.json`、`releases/current-docs.json` 和对应审计。来源核验与线上版本状态是不同概念：当前版本指针只由实际已部署且线上审计通过的文档站更新。

## 手动上线模式

用户要求手动上线时，使用 [分步上线操作手册](../../docs/releases/分步上线操作手册.md) 做逐阶段发布核对。先只读核验线上审计、plan、lock、artifact manifest、tarball/site SHA-256、scopeHash、目标 registry 与服务器配置，并向用户列出精确范围和阻断项。当前 v0.0.1 原始历史包仍为 `package-unverified`。2026-12-17 已按明确选择的 `business-data-components` 在本地重建 28 个导出/24 个组件页，lock 映射与线上路由审计相符，并生成验收 `.tgz` 和文档站候选；详见 `docs/releases/本次上线说明.md`。这不证明历史 registry 来源、线上正文逐项一致或生产部署完成，基线 `onlineVerified` 仍为 false。

该 skill 是人工发布核对流程，不是自动部署器。不要绕过 review/approval 自动执行 `npm publish`、SSH/SCP 上传、生产目录写入、符号链接切换或回滚。即使用户要求“用 skill 上线”，也先给出将执行的具体目标、版本、tarball/hash 与站点制品/hash，并等待对相应生产动作和目标的明确授权；一次授权只覆盖明确说明的动作。每一步完成后核实远端结果并更新结果记录，失败标记 partial，只重试失败目标。

只有组件包与文档站均通过真实目标核验后，才手动新增下一版本基线。保持原始 `sourceCommit` 作为重放锚点，将 lock 的完整 `components`、`pages`、`cumulativeFeatures` 和两个目标的发布证据写入新基线；不要把隔离仓库中合成的 `candidateCommit` 冒充主仓库可达的源基线。该仓库暂无自动基线晋升命令，按操作手册的示例字段人工创建并 review。

## 组件文档与包导出映射

组件文档允许共用：一个文档页可以说明一个组件，也可以说明一组紧密相关的组件（例如 Radio 与 RadioGroup）。发布验收不要求“导出数量 = 文档页数量”，而要求映射完整且明确：每个公开组件导出必须且只能归属一个组件文档页；每个组件文档页必须对应至少一个本次发布的公开导出；不允许漏项、重复归属或未知导出。指南、首页和概览页不计入组件文档映射。

功能目录/lock/制品清单应记录显式的“组件导出 → 文档页”映射。release:verify 应检查包导出和组件文档路由的双向覆盖，并保证文档站由同一版本刚构建的 tgz 生成，包/站点的 release ID、版本、组件集合及 scopeHash 一致。

当前 v0.0.1 审计为 20 个包导出、16 个组件页；共享页面是允许的组织方式，不应为了凑数量而机械拆页。线上审计的 28 个映射导出、24 个页面也体现了这种多对一映射。发布记录应保留实际映射及历史证据。

release:publish 只将已验证 tarball 放到本地交付目录；它不部署文档站、不上传 GitHub/npm，也不代表线上发布。生产阶段分别核验包和站点使用同一 release ID、版本、组件映射和范围哈希；任一失败登记 partial，不得把候选状态写成已上线。

> 状态说明：`release:assemble`、`release:build` 与 `release:verify` 现已自动校验组件导出到文档页的显式映射完整性、唯一归属及包/站点 manifest 一致性。`release:verify` 通过是候选制品映射门禁，不代表线上基线已确认或生产发布已执行。

## Mandatory user approvals before any release/deployment

This section is authoritative over older wording above. The release operator must never infer production approval from a request to “publish”, a successful CLI run, an earlier version's approval, or approval to build a candidate.

Before assembly, run `pnpm release:review --plan <plan>` and present the full report in chat—not just counts or a file path. Include total/inherited/added/modified export counts, every component export and its component-doc page, new/modified components and docs, feature dependencies, exclusions, version, and review hash. Wait for an explicit user confirmation of this exact scope. Only then record approval using the same hash. Any plan/catalog/mapping change invalidates the approval. The `.tgz` remains local-only unless the user separately requests and confirms another destination.

After candidate `release:verify`, before production docs upload, run `pnpm release:review --lock <lock> --target <target-json>` and present the full report: SSH user/host/port, URL, webroot, exact package/site SHA-256 and `scopeHash`, plus all destructive effects. Wait for a separate explicit confirmation of that target and action; only then record a matching docs-deploy approval and run `pnpm release:deploy-docs`. Do not create or reuse approvals for the historical v0.0.1 after the fact.

### Historical uploader and risk

`docs.sh` 支持两种内容模式：`overlay` 只覆盖制品中的同名文件且不删除旧路由，适用于首页样式等路由范围不变的更新；`replace` 会清理目标目录中旧站点文件（保留 `.user.ini`、`.htaccess`），仅用于审核清单中明确标出的精确范围发布，并须设置 `DOCS_CONFIRM_REPLACE` 为精确 webroot。默认模式为 `overlay`。脚本默认不使用 sudo，不执行 `chown`、`chmod`、ACL 或 `usermod`；先检查部署用户对目标目录的写权限，不满足即失败并要求管理员另行配置权限。`DOCS_DIST_DIR` 指向冻结制品时不重建；未提供时仅执行普通 `pnpm build:docs`。`release:deploy-docs` 从审核目标读取 `deploymentMode`，把模式和是否清理写入 review hash 与用户确认清单。部署脚本退出码只表示通用首页/assets 检查通过，不代表线上 manifest、路由集合或逐页 hash 已审计；没有原子切换或自动回滚。

If the target, access method, or rollback plan is unverified, stop and report the blocker instead of deploying. After any authorized run, independently verify the deployed route inventory and available release evidence, record `partial` on any uncertainty/failure, and do not retry blindly. See [the step-by-step release manual](../../docs/releases/分步上线操作手册.md#本次增加发布前确认与线上文档站自动上传流程).

### 首次正式文档站发布

首次发布（无历史 registry/tarball 记录）时，不伪造历史证据，也不预先设置 `onlineVerified=true`。仅允许显式 `rebuildBaseline=true` 且 `onlineVerified=false` 的已审批 v0.0.1 候选走首次部署例外；部署后执行 `pnpm release:verify-first-docs-deploy --lock <lock> --target <target> --out <audit.json>`，检查本地锁定 tgz 导出、线上 VitePress 组件路由集合及 GitHub 链接。只有审计通过才将基线晋升为 `status=confirmed` / `onlineVerified=true`，记录本地 tgz 与线上 HTTP 审计来源；这不等于 npm/GitHub 制品发布。失败保持未核验并人工排查。
