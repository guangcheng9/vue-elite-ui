# Vue Elite UI 基础组件开发规划

2026-12-15 · 设计提案，尚未实施。范围为 Vue 3 Web、H5 和 Capacitor。下文按通用组件导出计数，包含反馈组件，单选组和复选组各算一个导出。

**下一批建议做 `EliInput`、`EliSearch`、`EliTextarea`，先用运单搜索验证输入体验。** 第二批补通用选择和表单校验，让已有的地区、日期、单选、多选和上传能在同一张表单里使用。优先级依据本仓库的示例、可复用代码和[上一批业务场景记录](./2026-12-14-rongmeibao-components.md)，未另行统计业务项目调用量。

## 1. 目前能复用什么

[组件入口](../../packages/vue-elite-ui/index.js)在当前工作区注册并导出 **16 个通用组件、12 个荣煤宝组件**。[文档侧栏](../../packages/docs/.vitepress/config.js)对应 14 个通用页面和 10 个业务页面，两类选择组均与单项共用文档页。`CityPicker`、`DatePicker`、`Calendar`、`Upload` 和各自的荣煤宝封装仍是本地未提交改动，已纳入盘点，合入前需一并保留共享文件、示例和回归脚本。

| 已有能力 | 直接可见的缺口 | 对排期的影响 |
| --- | --- | --- |
| Button、Tag、NavigationBar、Backtop | [运单搜索示例](../../packages/docs/components/rongmeibao-navigation-bar.md)在 `extend` 里手写输入框和按钮，[城市搜索](../../packages/vue-elite-ui/components/eli-city-picker/eli-city-picker.vue)也使用原生输入 | 先做 Input 和 Search，分别处理文字编辑和搜索动作。城市搜索保留原有实时过滤语义 |
| Radio、RadioGroup、Checkbox、CheckboxGroup、Switch | 可单独选值，跨字段的标签、错误提示、校验和提交仍由页面组合 | 先提供输入控件，再用 FormItem 和 Form 管理字段与校验 |
| CityPicker、DatePicker、Calendar、Upload | 地区和日期已有专用组件，结算方式等普通字典仍缺通用选择入口 | Picker 直接复用[弹层](../../packages/vue-elite-ui/components/shared/PickerSheet.vue)、[选择状态](../../packages/vue-elite-ui/components/shared/picker.js)和[数据源](../../packages/vue-elite-ui/components/shared/data.js) |
| Popup、Toast、Loading | 已有遮罩、提示和加载能力，确认操作与菜单仍需组装 | Dialog 和 ActionSheet 可在后续复用 Popup |

## 2. 推荐开发顺序

| 批次 | 拟新增导出 | 首个可验收场景 | 范围与依赖 |
| --- | --- | --- | --- |
| 1 · 输入与搜索 | `EliInput`、`EliSearch`、`EliTextarea` | 导航栏内按车牌或运单号搜索，录入发货备注 | 先完成 Input，再组合 Search。Textarea 与 Input 共用中文输入和字数处理规则 |
| 2 · 表单提交 | `EliPicker`、`EliFormItem`、`EliForm` | 填联系人、选结算方式和地区日期、添加附件、校验并提交 | Picker 首版只做单列单选。FormItem 能独立布局，Form 统一校验。复用已有选择器和上传 |
| 3 · 列表浏览 | `EliTabs`、`EliBadge`、`EliEmpty`、`EliList` | 运单状态切换、待处理数量、无结果、加载更多和失败重试 | Tabs 处理页面内的内容切换，沿用 NavigationBar 现有导航接口。List 只管加载触发和状态，分页请求归页面 |
| 4 · 操作反馈 | `EliDialog`、`EliActionSheet` | 删除附件前确认、选择更多操作 | 复用 Popup 和 Button，统一取消、焦点恢复、禁用与异步确认防重入 |

`Cell / CellGroup` 在地址列表、设置页出现相同展示行时再抽取。`Icon` 先明确图标来源和命名。若后续出现独立的图标或列表行设计稿，可提前评估。首批不依赖这些组件。

## 3. 首批接口与交互提案

| 组件及目录 | 模型和主要属性 | 事件、插槽和方法 |
| --- | --- | --- |
| `EliInput` · `eli-input` | 字符串 `v-model`，`type`、`inputmode`、`placeholder`、`clearable`、`maxlength`、`disabled`、`readonly` | `update:modelValue`、`change`、`focus`、`blur`、`clear`，`prefix` / `suffix` 插槽，`focus()` / `blur()` |
| `EliSearch` · `eli-search` | 组合 Input，字符串 `v-model`，`placeholder`、`clearable`、`showCancel`、`disabled` | `update:modelValue`、`search(keyword)`、`clear`、`cancel`，`action` 插槽，`focus()` / `blur()` |
| `EliTextarea` · `eli-textarea` | 字符串 `v-model`，`rows`、`autosize`、`maxlength`、`showCount`、`placeholder`、`disabled`、`readonly` | `update:modelValue`、`change`、`focus`、`blur`，`count` 插槽，`focus()` / `blur()` |

- **输入时保留运单号前导零和编辑中的空格。**`name`、`id`、`autocomplete`、`aria-*` 等传到实际控件。输入时更新模型，`change` 沿用原生提交编辑的时机。拼音选词期间不提前回写半成品，确认候选词的回车不触发搜索。
- **点击搜索或按回车只触发一次 `search`。**清空写入空字符串并触发 `clear`，取消只发 `cancel`，由页面决定是否清空。筛选、请求、防抖和历史记录归页面。放入表单时确保搜索不会额外触发表单提交。
- **备注框支持回车换行。** 粘贴和外部回填后更新字数及高度。只读时允许选择复制，禁用时禁止编辑。清空和搜索按钮有可访问名称，键盘可操作。

## 4. 第二批需要提前确定的边界

- `EliPicker` 使用单值 `v-model` 和可选 `v-model:show`，支持 `data`、`dataSource`、`fields`、`trigger` / `option` / `empty` 插槽。数字 `0` 有效，保留字符串与数字类型。确认才更新值并发出 `change`、`confirm`，取消或按 Esc 丢弃草稿。验证空数组、加载失败、重试和旧响应迟到。多选沿用 CheckboxGroup，地区联动沿用 CityPicker。
- `EliFormItem` 用 `name` 对应表单字段，提供 `label`、`required`、`error` 和默认控件插槽。`EliForm` 读取 `model`、`rules`，提供 `validate()`、`clearValidate()` 和 `submit` / `failed` 事件。字段继续使用各自的 `v-model`，页面持有唯一一份数据。校验失败时关联错误提示，并定位首个错误字段。
- [Button](../../packages/vue-elite-ui/components/eli-button/eli-button.vue) 的 `type` 表示视觉类型，原生按钮没有显式 `type`。接入表单时建议增设 `nativeType`，区分普通按钮和提交按钮，并回归既有用法。检查搜索、选择、取消、移除等操作不会误提交。
- [Upload](../../packages/vue-elite-ui/components/eli-upload/useFiles.js) 的模型只包含成功文件。若页面要求所有文件完成才能提交，需要先明确上传中和失败状态如何向页面暴露，不能只靠数组长度判断。

## 5. 每批交付与验证

1. 按[组件开发入口](../../skills/vue-elite-ui-component-dev/SKILL.md)和[设计规则](../../skills/vue-elite-ui-component-design/SKILL.md)先确认对应批次的 API。按[实现约定](../../skills/vue-elite-ui-component-implementation/SKILL.md)将组件放在 `packages/vue-elite-ui/components/eli-<name>/eli-<name>.vue`，同步 `index.js` 的按需导出与全局注册。复用 `createNamespace()`、`useConfig()` 和主题变量，按需补 `config/defaults.js`、`theme/variables.css` 与 `theme/dark.css`。尺寸用 `rem`，布局用百分比、flex 或 grid。
2. 依照[文档同步规则](../../skills/vue-elite-ui-docs-sync/SKILL.md)更新 `packages/docs/components/`、`.vitepress/config.js`、`.vitepress/theme/previewRegistry/default.js` 和 `phonePreviewSource.js`。每个预览切换状态后，“查看源码”应能重现当前示例。顺带补齐[介绍页](../../packages/docs/guide/index.md)遗漏的组件。按 README 暂缓独立 Demo 同步。
3. 首批在手机预览中分别演示输入清空与只读、导航栏搜索、备注计数与自动增高。通过键盘、中文输入法、浅色与深色模式验证，检查窄屏布局。第二批再增加完整表单的失败、纠错、成功提交示例。
4. 在现有 `scripts/check-*.mjs` 中补相关回归，先运行 `pnpm build:lib`，再验证组件行为、配置主题、导航、数据组件、业务封装和预览源码，最后执行 `pnpm build:docs`。若有明确的品牌预设需求，再按[荣煤宝分层规则](../../skills/vue-elite-ui-rongmeibao-component-pattern/SKILL.md)封装并补业务预览。

## 6. 本次盘点的验证结果

按[阶段评估规则](../../skills/vue-elite-ui-release-readiness/SKILL.md)核对了当前工作区。`pnpm build:lib`、`pnpm build:docs` 与 6 个 `scripts/check-*.mjs` 脚本均通过，其中预览源码检查编译了 523 个 SFC 用例。本次没有进行浏览器交互或真机验收。UMD 构建仍提示默认导出与具名导出并存。

`pnpm lint` 因找不到 ESLint 可执行文件而失败。根项目未配置统一 `test` 和 `typecheck` 命令，仓库未见常用 CI 配置。建议先补齐 ESLint 依赖与配置，再将已有回归脚本串成一个测试命令，便于后续每批复查。
