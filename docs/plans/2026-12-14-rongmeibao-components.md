# 荣煤宝单选框、复选框、标签、顶部导航栏规划

日期：2026-12-14。六个组件已实现，组件库和文档站构建通过。验证记录见第 10 节。

本批一次性规划四类荣煤宝组件及两个组组件，共六个导出。方案依据本仓库组件、项目 skill，以及 `rmb_3.0/frontend/trade-store/packages/trade-store-app` 的实际声明、调用和处理逻辑。实现范围限于组件库、文档站和回归脚本。参考业务项目未改动。

## 1. 范围与业务依据

| 类别 | 新增导出 | 基础组件 | 实际使用驱动 |
| --- | --- | --- | --- |
| 单选框 | `EliRmbRadio`、`EliRmbRadioGroup` | `EliRadio`、`EliRadioGroup` | 发货计划选项、银行卡选择、可取消的煤种筛选、行情煤种选项 |
| 复选框 | `EliRmbCheckbox`、`EliRmbCheckboxGroup` | `EliCheckbox`、`EliCheckboxGroup` | 登录协议、结算运单与分组全选、偏好和目的地筛选 |
| 标签 | `EliRmbTag` | `EliTag` | 自营/诚信商家、商家属性、待执行/默认、含税、常用货名 |
| 顶部导航栏 | `EliRmbNavigationBar` | `EliNavigationBar` | 固定标题与占位、透明背景、明暗前景、分享/客服/帮助、搜索与筛选扩展区 |

每个包装器直接使用对应基础组件。基础层负责通用交互、语义、布局机制和可访问性；荣煤宝层负责业务外观预设、品牌变量和默认布局。组组件复用基础上下文，不建立第二套选中状态。交付四个业务文档页，两个组组件分别在单选、复选页说明。

### 必须先区分的业务语义

- 结算详情的 `.radio` 实际是多选及全选，需映射到 Checkbox；圆形外观不决定单选语义。
- 行情煤种与用户偏好虽然长得像标签，分别属于单选、多选；由 Radio/Checkbox 的 `chip` 预设承接，展示 Tag 不增加选择模型。
- `multiple-select` 的 `value` 是弹层显隐，确认结果另行返回对象；不能直接照搬成新组组件的 `v-model`。
- 顶部导航包含搜索、筛选等任意扩展内容，不能只规划标题加一排 tabs；独立内容 tabs 也不必套进导航栏。

### 平台边界

参考项目是 Vue 3 + uni-app，使用 `view/image`、`rpx`、`uni.*` 和本地 uView。本组件库当前面向 Web/Capacitor；本次复用业务模式并规划 Web 组件，不承诺原生 App/小程序可直接替换。路由、页面栈、原生分享/客服、`map/video` 覆盖层、安全区来源由宿主适配；基础库不引入 uni-app、uView、z-paging 或业务 API。

## 2. 公共约定

- 模型由父组件控制，外部改值立即更新。选项 `name` 为组内唯一的非空字符串或数字，数字 `0` 合法；单选以 `''` 表示无选择，不强制转换字符串 ID 或中文值。
- `variant`：显式值 > 对应荣煤宝全局配置 > 组件默认预设。
- 普通参数：显式包装器 props > 受限 `*Props` > 预设 > 全局配置 > 基础默认值。未传布尔值用 `undefined` 区分；显式 `false`、数值 `0` 和可清空文本的 `''` 必须有效。
- 组禁用优先于单项 `disabled=false`。禁用冻结交互，不清除已有选择；支付资格、权限和禁用原因由页面计算、展示。
- `*Props` 只允许文档列明的基础参数；模型、标识、监听器不能隐式覆盖。包装器显式声明并转发事件一次。
- 提供 `customStyle`，保留根节点 `class/style` 与明确的 `aria-*/data-*` 出口；有布局外壳时必须说明这些属性落在哪个节点。业务外观主要通过预设和 CSS 变量表达。
- 配置键：`rmbRadio`、`rmbRadioGroup`、`rmbCheckbox`、`rmbCheckboxGroup`、`rmbTag`、`rmbNavigationBar`。模型值、回调及业务数据不进全局配置。
- 发布样式使用 `rem`，容器布局使用 `%`、flex；细边框可用 `1px`。不发布 `rpx`，不将业务项目的固定顶部留白视作设备安全区。

## 3. 单选框

### 预设与真实场景

| `variant` | 默认布局 | 对应业务 |
| --- | --- | --- |
| `default`，默认 | 行内圆形图标，文字在右 | 发货计划的商品来源、结算方式等横向选项 |
| `row` | 文字在左、图标在右，整行命中，允许多行内容 | 选择收款银行卡；说明与额外按钮放入文字插槽 |
| `chip` | 无独立图标的文字选项块，可横向换行；灰底未选、品牌色选中 | 行情煤种、煤种筛选；保留单选语义 |

默认圆形勾选与业务实际图形对齐，通过基础 `shape=round`、新增 `iconType=check` 实现；基础 Radio 原有圆点默认值保持兼容。`iconType` 只决定 round 内的图形，square 继续使用勾选。`row` 不内置银行卡字段、余额或导航。`chip` 的背景、边框、间距使用局部变量；不复用 Tag 的点击来维护模型。

### 公共 API

| 组件 | 参数 | 契约 |
| --- | --- | --- |
| Radio | `modelValue` / `v-model` | 独立模式为 `string \| number`，与 `name` 比较；默认 `''` |
| Radio | `name` | 当前选项值；组内只由组模型决定是否选中 |
| Radio | `variant` | `default \| row \| chip` |
| Radio | `allowClear` | 独立模式默认 `false`；组内统一由 Group 控制，单项不覆盖组 |
| Radio | `disabled`、`labelDisabled` | 禁用；后者限制仅图标切换，默认 `false` |
| Radio | `labelPosition`、`checkedColor`、`iconSize` | 显式覆盖外观 |
| Radio | `radioProps` | 仅 `shape`、新增 `iconType=dot\|check`、`disabled`、`labelDisabled`、`labelPosition`、`checkedColor`、`iconSize` |
| RadioGroup | `modelValue` / `v-model` | `string \| number`，默认 `''`；组内单项不另绑模型 |
| RadioGroup | `direction`、`disabled`、`allowClear` | 默认纵向、可横向；整组禁用；是否再次激活已选项清空，默认 `false` |

Radio 插槽：`default` 为文字或富内容，`icon({ checked, disabled })` 承接自有图形。`chip` 不渲染独立图标，因此 `iconSize/shape/iconType/labelPosition/icon` 在该预设下不参与显示；`labelDisabled=true` 时整个 chip 不触发选择，仍可聚焦并感知状态。RadioGroup 提供默认插槽。

### 状态与事件

- 默认重复激活已选项不更新。筛选显式设置 `allowClear=true` 时，再次点击或 Space 激活当前项发出 `''`；方向键选择目标项，不因目标已选而清空。这个能力来自真实筛选行为，不应用于所有表单。
- 独立项发 `update:modelValue(value)`、`change(value)`；组内仅 Group 发模型与 `change`，子项仍可发自身的 `click(event)`。`change` 直接给值，不包装为 `{ detail }`，不强制转换数字。
- 覆盖未选、选中、两类禁用和焦点态。禁用项不发交互事件；`labelDisabled=true` 时普通文字点击可发 `click`，不更新模型；默认预设的外围空白不扩大为整行选择。
- `row/chip` 的命中由基础层支持；增加通用 `appearance=control\|chip` 与 `block`，荣煤宝预设仅映射它们。基础默认维持原行内行为。文字插槽内的按钮、链接不能连带选择。
- RadioGroup 提供单选组语义与焦点管理：Tab 进入选中项或首个可用项，方向键跳过禁用项，Space 选择；可清空后焦点保留在当前项。
- 银行卡眼睛按钮、筛选字典联动、选中后关闭页面或发起查询仍由使用方处理。

## 4. 复选框

### 预设与 API

| `variant` | 默认布局 | 对应业务 |
| --- | --- | --- |
| `default`，默认 | 圆形勾选与右侧文字 | 登录协议、结算单项、分组头和全选 |
| `row` | 左文字右图标，整行命中、内容可换行 | 带说明的多选列表 |
| `chip` | 无独立图标的文字选项块，可换行 | 用户偏好、目的地和多项煤质筛选 |

Checkbox 新增通用 `shape=square\|round`，基础默认继续为方形，荣煤宝普通预设默认为圆形。布局与图形分离；默认图标插槽仍可覆盖。

| 组件 | 参数 | 契约 |
| --- | --- | --- |
| Checkbox | `modelValue` / `v-model` | 独立布尔值，默认 `false` |
| Checkbox | `name` | 组模式对应的字符串/数字 ID |
| Checkbox | `variant`、`shape` | 三种布局；`square \| round` 显式覆盖图形 |
| Checkbox | `indeterminate` | 默认 `false`，仅控制半选展示，不增加第三种模型值 |
| Checkbox | `disabled`、`labelDisabled` | 禁用及文字命中约束 |
| Checkbox | `labelPosition`、`checkedColor`、`iconSize` | 显式覆盖外观 |
| Checkbox | `checkboxProps` | 仅 `shape`、`disabled`、`labelDisabled`、`labelPosition`、`checkedColor`、`iconSize` |
| CheckboxGroup | `modelValue` / `v-model` | `Array<string \| number>`，默认 `[]` |
| CheckboxGroup | `direction`、`disabled` | 默认纵向，可横向换行；整组禁用 |

插槽：`default`、`icon({ checked, disabled, indeterminate })`；Group 只有默认插槽。基础也补齐 `appearance/block`。`chip` 无图标，图标和文字位置参数不参与显示；`labelDisabled=true` 时不切换，半选语义仍保留。

### 业务迁移与状态

- 独立 Checkbox 发 `update:modelValue(checked)`、新增 `change(checked)`；组内由 Group 发新数组及 `change(values)`，不修改传入数组，不重复加入值。每个可用项可 Tab 到达，以 Space 切换。
- 子项可发 `click(event)`，禁用项不发交互事件；`labelDisabled=true` 时正文点击可发 `click`，不更新模型。组内仅 Group 发模型更新与 `change`。外围空白和嵌套按钮的命中规则与 Radio 一致。
- 协议用独立布尔值；图标与正文均能切换，正文中的协议链接独立跳转，不改变勾选。
- 结算页面将每项 `selected` 映射到稳定运单 ID 数组。分组全选基于完整 `transportTrafficList`，全局全选基于完整 `trafficList`；折叠、搜索或显示前两条不应悄悄缩小全选范围。其他页面如果只选择当前结果，必须在页面明确规定范围。
- 全选/分组全选、可操作集合、支付资格、总金额都由页面计算。增加半选是本批建议的通用能力，真实结算目前仅有全选/未全选两态，迁移时由页面决定是否启用半选。
- 半选优先显示横线并提供 `aria-checked=mixed`；页面重算 `indeterminate`，组件不自行清除。全选示例在部分选中时设模型 `false`、半选 `true`，点击请求 `true`。修改选中集合时保留不可操作项已有值。
- 临时提交忙碌禁用不清空选择。旧页面禁点会提示原因，新示例应在父层独立说明区展示原因；组件 disabled 不发业务提示，也不内置支付资格判断。
- 弹层使用页面持有的 `draftValues`；打开复制已提交值，取消丢弃草稿，确认后提交。Group 仍是即时受控选择，不新增 `confirm/cancel/search`。旧选择器确认回传对象数组/单对象，业务适配层按 ID 映射、拼接“、”等显示字符串。

## 5. 标签

### 首版预设

首版业务预设优先覆盖有实际使用依据的外观，基础 Tag 的通用状态类型继续保留。预设只定义视觉，不判断业务字段或自动生成文案。

| `variant` | 业务示例 | 参考项目明色视觉依据 |
| --- | --- | --- |
| `default`，默认 | 普通分类/属性 | 跟随中性主题 |
| `merchant-self` | 自营 | 橙底 `#f87827`、白字 |
| `merchant-trust` | 诚信商家 | 金底 `#f4a81e`、白字 |
| `merchant-attribute` | 商家属性 | 底 `#fef8f2`、边 `#f8e6da`、字 `#bc722a` |
| `brand-solid` | 待执行、默认地址 | 荣煤宝红实底 `#d81f06`、白字 |
| `brand-soft` | 含税 | 浅红底 `#ffe8e5`、字 `#d81f06` |
| `brand-outline` | 置顶 | 浅红底 `#fff2f1`、品牌红描边/字 |
| `info-soft` | 常用货名 | 蓝浅底 `#eaf1ff`、字 `#3e6edb` |

`merchant-self/merchant-trust/brand-solid/brand-soft/brand-outline` 默认 `small`，`default/merchant-attribute/info-soft` 默认 `medium`；显式 `size` 优先。以上是视觉归并建议，不能把一个场景的固定宽度套到全部标签。服务保障的暖色样式保留为后续可选扩展，本批先用覆盖出口验证，不增加独立导出。

### API 与交互

- 显式 props：`variant`、`text`、`size=small\|medium\|large`、`plain`、`round`、`mark`、`closeable`、新增 `clickable`、`ellipsis`、`maxWidth`、`customStyle`。默认内容自适应、不可关闭、不可交互、不省略，最大宽度默认受容器限制。
- `tagProps` 仅 `color/textColor`。基础补内容容器及对应参数；`ellipsis=true` 单行省略正文，关闭按钮不收缩。`maxWidth` 的公开示例使用 `rem`。尺寸默认由预设决定，非所有预设统一固定宽度。
- 默认 slot 优先于 `text`。荣煤宝 `clickable=false` 时主体不进入 Tab 序列、不发主体 click；历史货名设 `true`，基础提供按钮语义、Enter/Space 和焦点态。基础新增参数默认 `undefined`，未传时保持旧主体 click 行为，显式 false 才禁止主体激活，显式 true 启用完整键盘交互。
- 根外壳不设按钮角色，正文操作区与关闭原生 button 同级，避免交互元素嵌套；省略作用于正文内容容器。保持 `click(event)`、`close(event)`；关闭区点击和冒泡的键盘事件均不激活正文。是否移除、持久化、进入删除模式由页面负责；关闭按钮具有可访问名称。
- `plain=true` 统一映射到各预设的朴素背景/边框/文字 token；`false` 恢复该预设本身效果。`brand-outline` 自身已有描边，不依赖调用方反复搭配 plain。基础不再用硬编码蓝底覆盖业务变量。
- `goods_type` 决定自营/诚信、`seller_label` 拆商家属性、两票结算显示含税、执行时间决定待执行、合同状态字典和计数均留页面。
- 角标的绝对定位、资讯标题缩进、搜索历史的存储和条数留业务容器；`gc-u-badge` 的计数/红点不并入 Tag。

## 6. 顶部导航栏

### 预设和布局

| `variant` | 默认效果 |
| --- | --- |
| `page`，默认 | 不显示返回，标题按 `auto` 靠左 |
| `detail` | 显示返回，标题按 `auto` 居中 |

`titleAlign=auto` 根据实际 `showBack` 决定对齐；首页式“热销好煤”可显式居中且不返回。明暗前景、定位、背景和扩展区是独立参数，不派生大量组合预设。

参考 `rt-uni-title` 实际固定顶部并另设占位，因此本批给基础导航补通用定位/占位机制：基础默认 `position=static` 表示正常文档流，内部仍保留现有 relative 定位上下文，避免改变插槽和装饰锚点；荣煤宝默认为 `fixed`、`placeholder=true`。文档手机壳内演示须限定定位容器，另用真实页面验证固定效果。

### 公共 API

- 现有显式参数继续转发：`title/subtitle/showBack/backText/titleAlign/titleArrow/actions/tabs/activeTab/tabStyle/statusBar`，另有 `variant/customStyle`。
- 新增显式参数：`background`（CSS 背景值，含 transparent/rgba）、`tone=default\|inverse`（默认深字/深图标；inverse 白字/白图标）、`position=static\|sticky\|fixed`、`placeholder`。`background` 默认跟随主题，tone 不擅自重置它；旧 `theme=light` 映射 default，旧 `theme=dark` 映射 inverse。
- 基础用通用 `background/foregroundColor`、定位和占位参数；荣煤宝 `tone` 映射到前景变量。有限 `navigationBarProps` 支持 `statusBarHeight`、`border`、新增 `offsetTop`、`zIndex`；层级采用库的层级约定，不照搬 `3025`。
- `placeholder` 仅在 fixed 模式生效；static/sticky 使用自身正常文档流。占位跟随实际总高度，包括系统占位、标题、副标题、tabs 和扩展内容；使用尺寸观察，外部字体、换行、slot 或容器尺寸变化后重新测量，卸载清理。
- 新增基础 `layout-change({ height, placeholderHeight })` 并原样转发，值为测量得到的 CSS 像素数，`placeholderHeight` 在无占位时为 `0`；用于父页背景/滚动偏移换算。该测量单位不改变发布 CSS 的 rem 约定。SSR 输出正常内容，不访问 DOM，挂载后再测量。
- 荣煤宝 `statusBar` 默认 `false`，Web 不额外制造系统留白；宿主需要时显式开启，`statusBarHeight` 使用宿主数值或安全区表达式，`0` 必须有效。基础原默认保持兼容，不直接抄业务 `110rpx` 顶部 padding。宿主已处理安全区时不再重复增加。
- `v-model:activeTab`（模板 `v-model:active-tab`）对应唯一字符串/数字 `value`；推荐 `{ label, value, disabled }`，保留基础字符串数组能力。旧 `{name}` 列表的索引 `current/change(index)` 需由页面转为稳定值。
- `actions` 推荐 `{ key, type, text, label, disabled }`；分享、客服、帮助图形由 `action`/`right` 插槽提供，不统一显示占位星形。
- 事件保持 `back(event)`、`title-click(event)`、`action-click(action,event)`、`update:activeTab(value)`、`tab-click(tab)`；增加上述布局事件，均只转发一次。
- 保留 `title/subtitle/left/back/right/action({ action })/tabs-extra` 七个槽，新增基础 `extend`，放在内置 tabs 下方。搜索/筛选/tabs 顺序更复杂时，整个组合放 extend，内置 tabs 留空；包装器不再仿造这些业务输入控件。

### 状态与宿主职责

- 覆盖透明渐变背景、明暗图标、长标题、右侧文字/图标按钮、禁用操作、无返回、长标签横向滚动、动态扩展区与固定占位。背景透明度由页面滚动源计算，组件只展示传值。
- 返回只发事件。页面负责 `safeNavigateBack`、单页入口回首页、离开前拦截；不内置 `uni.navigateBack/reLaunch` 或全局返回事件。分享、客服、帮助弹层同理由页面处理。
- tabs 保持受控；未传活动值时沿用基础首项展示，互动示例必须绑定模型。外部删项或值失效后的新活动值由父页决定。禁用项不能切换；会员门槛等额外条件由页面先转换为可操作状态。
- 选择 tabs 后沿用基础滚动居中；`tabs-extra` 固定在横向滚动区外。补当前项语义、可见焦点及禁用语义，不为缺少内容面板的导航硬加 tab 角色。
- 标题与不对称左右操作区不得重叠；right/extend 中弹出浮层不能被导航外壳无意裁切。
- 固定容器宽度、sticky 所属滚动容器、z-paging 内容偏移及原生 map/video 覆盖层由宿主布局决定；不直接绑定分页器。
- 旧占位公式是 `height + extendHeight`；报价页 height=0 且 extendHeight=0 时才完全不占位，该场景迁移用 `placeholder=false`，不等于隐藏标题。其他高度组合需按最终布局调整，不逐字映射。旧扩展高度手工估算改为自动测量，不能只在 mounted 缓存一次。

## 7. 样式与主题

- 共享 `--eli-rmb-color-primary`，明色使用 `#d81f06`，暗色强调沿用现有 `#ff6b57`；映射局部基础变量，不更换库的全局品牌色。
- Radio/Checkbox 接通已声明的组件级 checked token，补 shape、check/dot、chip 背景/文字/边框、block 命中布局 token；显式 `checkedColor` 有效。
- Tag 补背景、文字、边框、朴素背景和内容省略变量。业务表中的颜色是明色参考值；暗色使用单独的局部 token，检查小字号对比度，不直接把浅底色硬套到暗色页面。
- NavigationBar 补背景、前景、系统占位、定位/层级及扩展区变量；文字/返回/右侧图标遵守前景映射。
- 参考项目既有 `20/24/32rpx` 字号和不同标签高宽，不能统一照抄。实现时按本仓库 rem 规则建立尺寸 token，默认图标可从现有 `1.125rem` 起、整行最小命中高从 `2.75rem` 起，与参考场景逐项核对。
- 使用系统字体回退；不把特定设备的 PingFang 字体可用性当作依赖。标签关闭区保持尺寸，长行内容用最小高度，避免固定高裁切。

## 8. 文件与实施依赖

新增目录均在 `packages/vue-elite-ui/components/rongmeibao/`：

| 目录 | 文件 |
| --- | --- |
| `eli-rmb-radio/` | `eli-rmb-radio.vue`、`rmb-radio-presets.js` |
| `eli-rmb-radio-group/` | `eli-rmb-radio-group.vue` |
| `eli-rmb-checkbox/` | `eli-rmb-checkbox.vue`、`rmb-checkbox-presets.js` |
| `eli-rmb-checkbox-group/` | `eli-rmb-checkbox-group.vue` |
| `eli-rmb-tag/` | `eli-rmb-tag.vue`、`rmb-tag-presets.js` |
| `eli-rmb-navigation-bar/` | `eli-rmb-navigation-bar.vue`、`rmb-navigation-bar-presets.js` |

一次规划，按依赖顺序实现：

1. 基础选择：Radio 独立模型、allowClear、check 图形；Checkbox round/半选；共同补 chip/block、组禁用、事件、键盘和嵌套操作命中。
2. 基础展示与布局：Tag 颜色变量、关闭按钮、可交互语义及省略；NavigationBar 扩展区、背景/前景、定位/动态占位、尺寸事件和焦点语义。
3. 六个荣煤宝包装器、相邻预设文件、全局配置与主题；注册与按需导出。
4. 四类基础文档同步、四类荣煤宝文档与真实预览、源码生成及验证。参考业务项目只用于核对，不在本批批量替换页面。

公共修改：`packages/vue-elite-ui/index.js`、`config/defaults.js`、`theme/variables.css`、`theme/dark.css`，及对应六个基础组件。模型不放预设或配置；不另建一套选择状态 composable。尺寸观察属于基础导航，不在业务包装器复制。

## 9. 文档、预览与源码

新增 `packages/docs/components/` 下四页：`rongmeibao-radio.md`、`rongmeibao-checkbox.md`、`rongmeibao-tag.md`、`rongmeibao-navigation-bar.md`。每页说明真实场景、业务边界、预设、API、状态、覆盖、使用代码和封装源码；组 API 同页。

| 预览类型 | 必须覆盖 |
| --- | --- |
| `rongmeibao-radio` | 发货计划中文值；银行卡行含独立按钮与禁用原因；煤种 chip 单选和再次清空；独立/组模型、横纵向、数字 0、图标覆盖 |
| `rongmeibao-checkbox` | 协议链接隔离；圆/方形；偏好/目的地 chip；草稿取消/确认；运单分组及折叠后全选；半选可选增强；禁用保值 |
| `rongmeibao-tag` | 八种预设及真实业务文案；含税/身份由外层条件决定；可点可关闭常用货名、省略与恢复；尺寸/plain/主题覆盖 |
| `rongmeibao-navigation-bar` | page/detail；透明到实色；inverse；无返回；分享/客服/帮助；搜索/tabs/筛选扩展组合；动态固定占位、关闭占位、布局反馈；系统占位为 0；长列表/禁用/尾部操作 |

- `.vitepress/config.js` 补侧栏，`guide/index.md` 补清单，`guide/rongmeibao.md` 补封装索引。
- `.vitepress/theme/previewRegistry/rongmeibao.js` 注册四类；`phonePreviewSource.js` 生成与当前预览一致的 SFC，包含实际导入、模型、草稿/恢复和导航布局事件。沿用聚合入口与 PhonePreview 外壳。
- 新预览直接渲染六个真实组件，不用手写 DOM 模拟。现有四类基础预览的模拟逻辑不作为本批额外重构，但对应基础文档必须如实更新。
- 源码示例不写业务项目绝对路径、真实账户/银行卡数据或 uni API。原生平台适配在迁移说明中单列。
- 根 README 约定独立 `packages/demo` 暂不同步；交互演示集中在文档站。

## 10. 验证与交付判定

| 验证 | 通过条件 |
| --- | --- |
| 单选 | 独立/组受控一致；中文/字符串 ID/数字 0 正确；默认重复不更新；allowClear 再次激活清空，方向键不误清；组内单项不能覆盖组策略 |
| 复选 | 布尔/ID 数组契约一致；新数组不改父值；圆/方/chip 保持同一语义；全选覆盖折叠项且保留不可操作已有值；忙碌禁用不清空 |
| 草稿与命中 | 取消不提交、确认才写已提交值；协议链接/银行卡按钮不切换；普通文字及整行按预设可选择；禁用原因仍有独立展示 |
| 事件 | 一次操作按约定发一次更新；组/项不重复；Tag 关闭与主体点击独立；业务查询不被组件暗中触发 |
| 标签 | 八种明暗预设、条件文案、点击/关闭键盘隔离；基础 clickable 未传/false/true 兼容明确；长名省略且关闭区可点；移除/恢复由父页控制 |
| 导航 | background/tone 独立；fixed/sticky/static 正确；占位含动态 extend/tabs 且无重复系统留白；placeholder=false 不占位；尺寸事件含单位与正确零值 |
| 布局与键盘 | 单选方向键/Space、复选 Space、可点标签/关闭/导航按钮均可用且焦点可见；长标题不盖动作、扩展浮层不被裁切；无 DOM 的 SSR 可初始化 |
| 覆盖与主题 | 显式 false/0/空文本有效；受限透传不能覆模型；普通组件外观兼容；RMB 样式不污染基础；受限宽度/长文案/暗色可辨 |
| 文档源码 | 四类预览使用六个真实导出；当前状态与生成 SFC 一致，SFC 可编译；页面、侧栏、API 和实现源码一致 |

在仓库根目录运行以下命令，先构建库，再验证当前产物。

```text
pnpm build:lib
node scripts/check-component-behavior.mjs
node scripts/check-config-theme.mjs
node scripts/check-rmb-components.mjs
node scripts/check-navigation.mjs
node scripts/check-preview-sources.mjs
pnpm build:docs
```

### 实施及验证记录（2026-12-14）

- 六个导出均已接入插件注册、按需导入和默认配置。普通组件保留圆点单选、方形复选和普通文档流导航的默认外观。
- [单选框](../../packages/docs/components/rongmeibao-radio.md)、[复选框](../../packages/docs/components/rongmeibao-checkbox.md)、[标签](../../packages/docs/components/rongmeibao-tag.md)、[顶部导航栏](../../packages/docs/components/rongmeibao-navigation-bar.md) 已接入侧栏、指南和手机预览。预览使用真实 Vue 示例，查看源码时将当前状态和样式写入独立 SFC。
- 组件库、文档站构建和上列 5 个回归脚本通过。460 个示例编译用例中有 26 个覆盖本次新增场景，包含输入中的脚本结束标签、数字 0、禁用值和已关闭标签。
- 在 Chromium 中检查了生产文档站的 13 个场景和源码编译。375 CSS 像素宽时各场景均无横向溢出。验证了方向键和空格、银行卡按钮与协议链接、分组及全部运单选择、草稿取消与确认、标签关闭与恢复、暗色标签、导航动作和动态扩展区。
- 独立 Web 页面验证了 fixed、sticky 和 static。含扩展区的导航实测高 92 CSS 像素，三种模式的占位分别为 92、0、0。在 285 CSS 像素宽度下，三个右侧操作与省略标题均可见。
- 环境遗留项包括根项目未提供 ESLint 可执行文件、文档站引用的 `/logo.svg` 缺失，以及 UMD 构建的默认导出与具名导出并存提示。本批未调整工具链、品牌资源和导出兼容策略。未验证原生端与业务项目接入。

## 11. 迁移映射与证据

以下业务路径均相对 `rmb_3.0/frontend/trade-store/packages/trade-store-app/`，行号对应本次只读核对快照，用于定位而非绑定机器目录。

| 来源与行号 | 已核实事实 → 新组件/页面分工 |
| --- | --- |
| `src/subPackages/package-four/delivery-plan/form/create.vue:19,165,342` | 字符串单选、整项赋值 → RadioGroup；默认不可再次取消 |
| `src/subPackages/freight-network/wallet/bank-cards.vue:12,93` | cardId 单选、不可提现项、独立眼睛按钮 → Radio row；权限和选中后返回由页面处理 |
| `src/components/good-filter/good-filter-ai.vue:617`；`good-filter-kuaimei.vue:708`（同目录） | 同项再点清空 → 显式 allowClear；筛选规则和查询留页面 |
| `src/pages/quotation/components/mine-price-trend.vue:13,118,220` | 行情煤种单选、选中后查询 → Radio chip；非展示 Tag |
| `src/subPackages/mine-package/login/mobileLogin.vue:35` | 独立协议布尔勾选，链接阻止冒泡 → Checkbox default 与正文插槽 |
| `src/components/index-user-label/index-user-label.vue:15,147`；`src/subPackages/mine-package/freight/index.vue:304` | 偏好/目的地多选 → Checkbox chip；字典、依赖与确认由页面处理 |
| `src/subPackages/package-four/settlement-management/seller-create.vue:235` | 结算多选 ID 数组 → CheckboxGroup |
| `src/subPackages/freight-network/payment-settlement/details.vue:13,146,662,709,903,920` | 圆形多选、完整分组/全部全选、显示前两条、禁点原因 → Checkbox；资格与总额留页面 |
| `src/components/multiple-select/multiple-select.vue:145,241,260,274`；`src/components/rt-uni-multi-picker/rt-uni-multi-picker.vue:11,57` | 显隐模型与确认对象分离、取消快照、排除禁用项 → 页面草稿 + ID 映射；不改 Group 标准模型 |
| `src/subPackages/package-four/store/components/goods-card.vue:13,75`；`src/subPackages/mine-package/goods-details/goods-details.vue:190,3633` | 自营/诚信固定视觉 → merchant-self/trust；goods_type 判断留页面 |
| `src/pages/mine/components/store-item.vue:19,119` | seller_label 属性标签 → merchant-attribute；分隔/过滤空串留页面 |
| `src/components/rt-uni-quotes-card/index.vue:139,295,588`；`src/subPackages/mine-package/shipping-address/shipping-address.vue:15,217` | 待执行/默认红标签 → brand-solid；执行时间与默认地址字段留页面 |
| `src/subPackages/package-four/quote/update-price/index.vue:28,451` | 两票显示含税 → brand-soft；结算模式判断留页面 |
| `src/subPackages/mine-package/coalInformation/components/list-card.vue:8,104,122` | 置顶样式 → brand-outline；定位和标题缩进留卡片 |
| `src/subPackages/freight-network/source-goods/create.vue:297,553,562,1135` | 可点可关闭蓝色常用货名、最大宽度和省略 → info-soft + clickable/closeable/ellipsis；删除模式/存储留页面 |
| `src/components/rt-uni-title/rt-uni-title.vue:2,15,21,46,81` | append/extend、fixed+占位、返回回调/页面栈 → NavigationBar 插槽、动态占位；路由归宿主 |
| `src/subPackages/freight-network/waybill-management/waybill-management.vue:3`；`src/subPackages/freight-network/payment-settlement/index.vue:5` | 搜索/tabs/二级筛选与分页 → extend 组合；不依赖 z-paging |
| `src/pages/quotation/Apicture/index.vue:7`；`src/subPackages/mine-package/vip/index.vue:5`；`src/subPackages/package-three/my-rights/my-rights.vue:4` | 分享/客服/帮助 append → 新组件 actions/right；原生行为留页面 |
| `src/subPackages/mine-package/coalInformation/news-list.vue:47`；`data-list.vue:3`（同目录） | 外部滚动背景、深底白字 → background/tone 独立受控 |
| `src/subPackages/package-four/quote/update-price/index.vue:3,358`；`src/subPackages/mine-package/vip-privileges/index.vue:12,64` | 读取占位算偏移/背景 → layout-change，明确 CSS 像素；不要继续手算 rpx |
| `src/components/gc-u-tabs-v3/gc-u-tabs-v3.vue` | current/change 为索引、横向滚动 → 页面 index/value 适配；独立 tabs 不强制进导航 |

迁移时不照抄的现象：

- `src/subPackages/freight-network/payment-settlement/components/radio/index.vue:1` 为空模板，不能据文件名认为已有成熟共享 Radio。
- `src/subPackages/package-three/coal-blending-new/ai-calculator.vue` 的 checkbox 样式卡片点击去新页面，没有选择模型，不能列为 Checkbox 替换目标。
- `src/subPackages/mine-package/goods-details/goods-details.vue:1185,1219` 互斥选项都反转布尔值；迁移按目标值赋值，不当作可清空单选范式。
- `src/pages/quotation/price-adjustment-coal-mine.vue:3` 使用 `#right`，旧 rt-uni-title 实际只声明 append/extend；迁移检查须纠正失效插槽，不能依据调用宣称旧能力可用。
- 旧导航 `height/extendHeight` 只控制占位，硬编码顶部 padding 与一次 mounted 高度都不是完整安全区/动态测量方案。

本仓库约束与对应基础实现：

- [组件设计 skill](../../skills/vue-elite-ui-component-design/SKILL.md)、[荣煤宝封装 skill](../../skills/vue-elite-ui-rongmeibao-component-pattern/SKILL.md)、[文档同步 skill](../../skills/vue-elite-ui-docs-sync/SKILL.md)。
- [基础单选](../../packages/vue-elite-ui/components/eli-radio/eli-radio.vue)、[单选组](../../packages/vue-elite-ui/components/eli-radio-group/eli-radio-group.vue)、[基础复选](../../packages/vue-elite-ui/components/eli-checkbox/eli-checkbox.vue)、[复选组](../../packages/vue-elite-ui/components/eli-checkbox-group/eli-checkbox-group.vue)。
- [基础标签](../../packages/vue-elite-ui/components/eli-tag/eli-tag.vue)、[基础导航](../../packages/vue-elite-ui/components/eli-navigation-bar/eli-navigation-bar.vue)、[主题变量](../../packages/vue-elite-ui/theme/variables.css)、[荣煤宝预览注册](../../packages/docs/.vitepress/theme/previewRegistry/rongmeibao.js)。

尚无四类组件的独立完整设计稿；尺寸和暗色视觉按本库现有主题实现，未进行独立设计稿的逐像素验收。本批范围之外的 Picker/Badge、独立 Tabs、煤贸卡片、接口字典及原生平台适配不新增导出；以上组合示例只验证这四类组件的边界。
