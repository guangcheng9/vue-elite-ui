import { dataPreviews } from '../packages/docs/.vitepress/theme/dataExamples.js'
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(new URL("../packages/docs/package.json", import.meta.url));
const { compileScript, compileTemplate, parse } = require("vue/compiler-sfc");
import { buildPhonePreviewSource } from "../packages/docs/.vitepress/theme/phonePreviewSource.js";
import { defaultPreviewRegistry } from "../packages/docs/.vitepress/theme/previewRegistry/default.js";

const cases = [
  ["button", { type: "danger", size: "small", loading: true, block: true, customStyle: true }],
  ["tag", { type: "primary", size: "large", closeable: true, visible: true, customStyle: true }],
  ["tag", { type: "info", useText: true, closeable: true, visible: false }],
  ...["text", "success", "fail", "loading"].map((type) => ["toast", { type, position: "bottom", noDuration: type === "loading", customStyle: true }]),
  ...[20, 30, 40].flatMap((size) =>
    ["circular", "spinner"].map((type) => ["loading", { type, size: String(size), color: true, text: true, textSize: true, textColor: true, vertical: true, customStyle: true, slot: true }]),
  ),
  ...["top", "bottom", "left", "right", "center"].map((position) => ["popup", { position, useHeight: ["top", "bottom"].includes(position), useWidth: ["left", "right"].includes(position), customStyle: true, closeable: true, slow: true }]),
  ["backtop", { positionMode: "viewport", right: "1rem", bottom: "1rem", prefix: true, suffix: true, manualVisible: true, visible: true, customStyle: true }],
  ["backtop", { positionMode: "container", right: "2rem", bottom: "4rem", offset: 320, immediate: true }],
  ...["icon", "label", "container", "custom"].map((activeScene) => ["rongmeibao-backtop", { activeScene }]),
  ...["main", "text", "group", "footerPrimary", "override"].map((activeScene) => ["rongmeibao-button", { activeScene }]),
  ["rongmeibao-button", { activeScene: "main" }],
  ["navigation-bar", { title: "标题", titleAlign: "center", actionMode: "text", tabs: true, activeTab: "todo-5", showBack: true, titleArrow: true }],
  ["radio", { shape: "square", direction: "horizontal", activeName: "c", disabled: true, labelLeft: true, checkedColor: true, customStyle: true }],
  ["checkbox", { direction: "horizontal", selectedNames: ["a", "c"], disabled: true, labelLeft: true, checkedColor: true, customStyle: true }],
  ["switch", { size: "large", checked: false, disabled: true, loading: true, activeColor: true, inactiveColor: true, customStyle: true }],
];

for (const [type, descriptor] of Object.entries(defaultPreviewRegistry)) {
  const initial = descriptor.createState();
  cases.push([type, descriptor.toSourceState(initial)]);
  const enabled = Object.fromEntries(
    descriptor.controls.filter((control) => control.kind === "toggle").map((control) => [control.key, true]),
  );
  cases.push([type, descriptor.toSourceState({ ...initial, ...enabled })]);
  for (const control of descriptor.controls) {
    const values = control.kind === "toggle" ? [false, true] : control.items;
    for (const value of values) {
      cases.push([type, descriptor.toSourceState({ ...initial, [control.key]: value })]);
      cases.push([type, descriptor.toSourceState({ ...initial, ...enabled, [control.key]: value })]);
    }
  }
}

const exampleDir = new URL("../packages/docs/.vitepress/theme/rmbExamples/", import.meta.url);
const files = Object.fromEntries(readdirSync(exampleDir).map(file => [
  "./rmbExamples/" + file, readFileSync(new URL(file, exampleDir), "utf8"),
]));
const dataDir = new URL('../packages/docs/.vitepress/theme/dataExamples/', import.meta.url);
for (const file of readdirSync(dataDir)) files['./dataExamples/' + file] = readFileSync(new URL(file, dataDir), 'utf8');
for (const [type, preview] of Object.entries({ ...dataPreviews(false), ...dataPreviews(true) })) {
  for (const scene of preview.scenes) cases.push([type, { ...preview.createState(), activeScene: scene.key }]);
}
for (const [type, scenes] of Object.entries({
  radio: ["form", "bank", "filter", "standalone"],
  checkbox: ["agreement", "settlement", "draft"],
  tag: ["presets", "history"],
  "navigation-bar": ["page", "detail", "extended", "layout"],
})) {
  for (const activeScene of scenes) {
    cases.push(["rongmeibao-" + type, { activeScene }]);
    cases.push(["rongmeibao-" + type, {
      activeScene, disabled: true, selected: ["w4", "w5"], visible: false,
      standalone: 0, search: "</script>$&", position: "sticky", placeholder: false,
    }]);
  }
}

for (const [type, key] of [['input', 'order'], ['search', 'keyword'], ['textarea', 'note']]) {
  const state = { ...defaultPreviewRegistry[type].createState(), [key]: '00</script>$&\n运单' };
  const source = buildPhonePreviewSource(type, state, files);
  assert.ok(source.includes('00\\u003c/script>$&\\n运单'), `${type} must escape the live input in generated source`);
  assert.match(source, /import \{ Eli(Input|Search|Textarea) \} from 'vue-elite-ui'/);
  if (type === 'input') {
    assert.match(source, /const password = ref\(''\)/);
    assert.doesNotMatch(source, /state\.password/);
  }
  cases.push([type, state]);
}

for (const type of ['picker', 'form-item', 'form']) {
  const state = defaultPreviewRegistry[type].createState()
  if (type === 'form') Object.assign(state.model, { contact: '张</script>$&', payment: 0 })
  if (type === 'form-item') state.contact = '张</script>$&'
  if (type === 'picker') state.value = 0
  const source = buildPhonePreviewSource(type, state, files)
  if (type !== 'picker') assert.ok(source.includes('张\\u003c/script>$&'))
  if (type === 'form') assert.ok(source.includes('"payment": 0') && source.includes('native-type="submit"'))
  if (type === 'picker') assert.ok(source.includes('"value": 0'))
  cases.push([type, state])
}

for (const [type, changes, binding] of [
  ['dropdown-menu', { activeScene: 'orders', page: 2, sort: 1, submitted: '1206' }, 'v-model:page="state.page"'],
  ['dropdown-menu', { activeScene: 'simple', disabled: true }, 'v-model="state.cargo"'],
  ['dropdown-item', { activeScene: 'custom', weight: 30 }, '@input="setValue('],
  ['dropdown-item', { activeScene: 'options', payment: 0 }, 'v-model="state.payment"'],
  ['pull-refresh', { activeScene: 'retry', latest: 1210, failed: true }, 'if (signal.aborted) return'],
  ['swipe-cell', { activeScene: 'right', closeOnClickOutside: false }, 'v-for="order in state.orders"'],
  ['image', { activeScene: 'crop', contain: true, lazy: true }, ':lazy="state.lazy"'],
  ['image', { activeScene: 'error', recovered: true }, '#error="{ retry }"'],
  ['image-preview', { activeScene: 'proofs', show: true, index: 2, loop: true }, 'v-model:index="state.index"'],
  ['image-preview', { activeScene: 'upload', notice: '发货磅单' }, ':model-value="files"'],
  ['cell', { activeScene: 'switch', notify: false, disabled: true }, 'v-model="state.notify"'],
  ['cell-group', { activeScene: 'receipt', expanded: true, inset: false, border: false }, ':border="state.border"'],
  ['divider', { activeScene: 'vertical', dashed: true, accent: true, compact: true }, 'v-bind="options" vertical'],
  ['skeleton', { activeScene: 'orders', loading: true, animated: false, avatar: false, title: true }, ':avatar="state.avatar"'],
  ['skeleton', { activeScene: 'custom', loading: false }, ':loading="state.loading"'],
]) {
  const state = { ...defaultPreviewRegistry[type].createState(), ...changes }
  const source = buildPhonePreviewSource(type, state, files)
  for (const [key, value] of Object.entries(changes)) {
    assert.ok(source.includes(JSON.stringify(key) + ': ' + JSON.stringify(value)))
  }
  assert.ok(source.includes(binding))
  cases.push([type, state])
}

for (const scene of ['manual', 'client', 'server', 'more']) {
  const state = { ...defaultPreviewRegistry.list.createState(), activeScene: scene, status: 1, autoLoad: scene === 'more' }
  if (scene !== 'more') state.pages[scene] = 2
  const source = buildPhonePreviewSource('list', state, files)
  assert.ok(source.includes('"status": 1'))
  assert.ok(source.includes(scene === 'more' ? '"autoLoad": true' : `"${scene}": 2`))
  cases.push(['list', state])
}

for (const type of ['dialog', 'action-sheet']) {
  const state = { ...defaultPreviewRegistry[type].createState(), activeScene: 'async', show: true, overlay: false, notice: '关</script>$&' }
  const source = buildPhonePreviewSource(type, state, files)
  assert.ok(source.includes('关\\u003c/script>$&'))
  assert.ok(source.includes('"show": true') && source.includes('"overlay": false'))
  assert.ok(source.includes('v-model:show="state.show"'))
  assert.ok(source.includes(type === 'dialog' ? ':before-confirm=' : ':before-select='))
  cases.push([type, state])
}

for (const [type, state] of cases) {
  const filename = `${type}.vue`;
  const source = buildPhonePreviewSource(type, state, files);
  if (source.includes('data-eli-example')) {
    assert.ok(source.includes(JSON.stringify(state.activeScene)));
    assert.doesNotMatch(source, /defineProps|src=".\/example.css"/);
  } else if (source.includes("data-rmb-demo")) {
    assert.ok(source.includes(JSON.stringify(state.activeScene)));
    assert.match(source, /const state = reactive\(/);
    assert.doesNotMatch(source, /defineProps|src=".\/example.css"/);
    if (state.search) assert.ok(source.includes("\\u003c/script>$&"));
  }
  const parsed = parse(source, { filename });
  assert.equal(parsed.errors.length, 0, `${filename}: SFC parse failed: ${parsed.errors.map((error) => error.message).join(", ")}`);

  const script = compileScript(parsed.descriptor, { id: type });
  const template = compileTemplate({
    source: parsed.descriptor.template.content,
    filename,
    id: type,
    compilerOptions: { bindingMetadata: script.bindings },
  });
  assert.equal(template.errors.length, 0, `${filename}: template compilation failed: ${template.errors.map((error) => error.message).join(", ")}`);
  assert.doesNotMatch(parsed.descriptor.template.content, /<template>/, `${filename}: nested root template must not hide its children`);
  for (const [, tag] of parsed.descriptor.template.content.matchAll(/<(eli-[a-z-]+)(?=[\s/>])/g)) {
    const component = tag.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("");
    assert.ok(script.bindings[component], `${filename}: missing component import for ${tag}`);
  }
}

const switchSource = buildPhonePreviewSource("switch", {
  size: "medium",
  checked: true,
  customStyle: true,
});
assert.match(switchSource, /'--eli-switch-node-bg':/, "CSS custom property keys must be quoted in generated JavaScript");

const closedTagSource = buildPhonePreviewSource("tag", {
  type: "primary",
  size: "medium",
  closeable: true,
  visible: false,
});
assert.match(closedTagSource, /tagVisible\.value = false/, "closing a tag must update the source state");
assert.match(closedTagSource, /v-if="!tagVisible"/, "the source must expose a way to restore the closed tag");

const backtopSource = buildPhonePreviewSource("backtop", {
  positionMode: "viewport",
  right: "1rem",
  bottom: "1rem",
  offset: 200,
  duration: 300,
  prefix: true,
  suffix: true,
  manualVisible: true,
  visible: true,
});
assert.match(backtopSource, /bottom="1rem"/, "the preview's default bottom position must be explicit in generated source");
assert.match(backtopSource, /<template #prefix>↑<\/template>/);
assert.match(backtopSource, /<template #suffix>TOP<\/template>/);
assert.doesNotMatch(backtopSource, />顶部</, "named Backtop slots must not be suppressed by default slot content");

const radioSource = buildPhonePreviewSource("radio", {
  shape: "round", direction: "vertical", activeName: "c",
});
assert.match(radioSource, /const checked = ref\("c"\)/, "the source must retain the current Radio selection");
const rmbSource = buildPhonePreviewSource("rongmeibao-button", { activeScene: "main" });
assert.equal([...rmbSource.matchAll(/variant="(?:primary|primary-solid|secondary)" block/g)].length, 3);

const tagState = defaultPreviewRegistry.tag.createState();
const tag = defaultPreviewRegistry.tag.render(tagState)[0];
tag.children.find((child) => child?.props?.class === "eli-demo-tag__close").props.onClick({ stopPropagation() {} });
assert.equal(tagState.visible, false, "closing the preview tag must remove it");
defaultPreviewRegistry.tag.render(tagState)[0].props.onClick();
assert.equal(tagState.visible, true, "the preview restore action must show the tag again");

const previousWindow = globalThis.window;
let timerDelay;
globalThis.window = { setTimeout(callback, delay) { timerDelay = delay; return 1; }, clearTimeout() {} };
try {
  const toastState = defaultPreviewRegistry.toast.createState();
  defaultPreviewRegistry.toast.render(toastState)[0].props.onClick();
  assert.equal(timerDelay, 2000, "Toast preview duration must equal the component default");
} finally {
  if (previousWindow === undefined) delete globalThis.window;
  else globalThis.window = previousWindow;
}

const loadingState = defaultPreviewRegistry.loading.createState();
const loading = defaultPreviewRegistry.loading.render(loadingState)[0];
assert.equal(loading.children[0].props.style.width, "1.875rem");
assert.match(buildPhonePreviewSource("loading", defaultPreviewRegistry.loading.toSourceState(loadingState)), /size="1.875rem"/);
for (const [position, attribute, value] of [["bottom", "height", "12rem"], ["right", "width", "14rem"]]) {
  const popupState = { ...defaultPreviewRegistry.popup.createState(), position, useHeight: true, useWidth: true };
  const popup = defaultPreviewRegistry.popup.render(popupState).at(-1);
  assert.equal(popup.props.style[attribute], value);
  assert.ok(buildPhonePreviewSource("popup", defaultPreviewRegistry.popup.toSourceState(popupState)).includes(`${attribute}="${value}"`));
}

console.log(`Compiled ${cases.length} generated SFC cases and passed preview-source assertions.`);
