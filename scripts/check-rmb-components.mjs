import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(new URL("../packages/docs/package.json", import.meta.url));
const vue = require("vue");
const { renderToString } = require("vue/server-renderer");
const library = await import("../packages/vue-elite-ui/dist/vue-elite-ui.es.js");

for (const name of [
  "EliRmbRadio", "EliRmbRadioGroup", "EliRmbCheckbox", "EliRmbCheckboxGroup",
  "EliRmbTag", "EliRmbNavigationBar",
]) assert.ok(library[name], `Missing public export: ${name}`);

async function render(component, props = {}, slots = {}, config = {}) {
  const app = vue.createSSRApp({ render: () => vue.h(component, props, slots) });
  app.provide(library.ELITE_UI_CONFIG_KEY, library.createConfig(config));
  return renderToString(app);
}

const radioZero = await render(library.EliRmbRadio, {
  name: 0, modelValue: 0, allowClear: true, id: "radio-zero", radioProps: { shape: "round", iconType: "check", modelValue: "blocked" },
}, { default: () => "Zero" });
assert.match(radioZero, /aria-checked="true"/, "Radio accepts numeric zero as a selected value");
assert.match(radioZero, /eli-rmb-radio/, "RMB Radio keeps its business class");
assert.match(radioZero, /id="radio-zero"/, "RMB Radio forwards root attributes");
assert.doesNotMatch(radioZero, /blocked/, "radioProps cannot replace its model");
assert.match(radioZero, /eli-radio__check/, "RMB Radio uses its check-mark preset");

const radioGroup = await render(library.EliRmbRadioGroup, {
  modelValue: 0, disabled: true,
}, { default: () => vue.h(library.EliRmbRadio, { name: 0, disabled: false }, () => "Zero") });
assert.match(radioGroup, /aria-checked="true"/, "RadioGroup supplies the controlled selection");
assert.match(radioGroup, /role="radio"[^>]*aria-disabled="true"/, "A disabled RadioGroup cannot be re-enabled by a child");

const configuredChip = await render(library.EliRmbRadio, { name: "coal", modelValue: "coal" }, { default: () => "Coal" }, {
  rmbRadio: { variant: "chip", allowClear: true },
});
assert.match(configuredChip, /eli-radio--chip/, "RMB Radio reads its global variant config");
assert.match(configuredChip, /aria-checked="true"/, "Configured chip retains radio semantics");

const checkboxZero = await render(library.EliRmbCheckboxGroup, {
  modelValue: [0],
}, { default: () => vue.h(library.EliRmbCheckbox, { name: 0 }, () => "Zero") });
assert.match(checkboxZero, /aria-checked="true"/, "CheckboxGroup accepts numeric zero as an ID");
assert.match(checkboxZero, /eli-checkbox__icon--round/, "RMB Checkbox defaults to round check controls");

const mixed = await render(library.EliRmbCheckbox, {
  modelValue: false, indeterminate: true, shape: "square", id: "mixed-choice",
}, { default: () => "Partially selected" });
assert.match(mixed, /aria-checked="mixed"/, "Indeterminate Checkbox exposes mixed semantics");
assert.match(mixed, /eli-checkbox__icon--square/, "Checkbox shape can be explicitly overridden");
assert.match(mixed, /id="mixed-choice"/, "RMB Checkbox forwards root attributes");

const tag = await render(library.EliRmbTag, {
  variant: "merchant-self", clickable: true, closeable: true, ellipsis: true, maxWidth: "7rem",
  id: "merchant-tag", "aria-label": "自营商家",
}, { default: () => "自营" });
assert.match(tag, /eli-rmb-tag--merchant-self/, "RMB Tag selects a business preset");
assert.match(tag, /<button[^>]*class="eli-tag__content"/, "Clickable Tag renders a semantic button");
assert.match(tag, /class="eli-tag__close"/, "Closeable Tag renders an independent close button");
assert.match(tag, /aria-label="自营商家"/, "Clickable Tag places its accessible label on the control");

const navigation = await render(library.EliRmbNavigationBar, {
  title: "详情", variant: "detail", position: "static", placeholder: false,
  background: "transparent", tone: "inverse", showBack: false, navigationBarProps: { offsetTop: 0, zIndex: 0 },
});
assert.match(navigation, /eli-rmb-navigation-bar--detail/, "RMB Navigation Bar uses its detail preset");
assert.match(navigation, /详情/, "RMB Navigation Bar renders its title");
assert.doesNotMatch(navigation, /eli-navigation-bar__placeholder/, "placeholder=false does not render a layout spacer");
assert.doesNotMatch(navigation, /eli-navigation-bar__back-icon/, "showBack=false overrides the detail preset");

function makeRenderer() {
  const root = { type: "root", props: {}, children: [], parent: null, text: "" };
  const renderer = vue.createRenderer({
    createElement: (type) => ({ type, props: {}, children: [], parent: null, text: "" }),
    createText: (text) => ({ type: "#text", props: {}, children: [], parent: null, text }),
    createComment: (text) => ({ type: "#comment", props: {}, children: [], parent: null, text }),
    setText: (node, text) => { node.text = text; },
    setElementText: (node, text) => { node.children = []; node.text = text; },
    patchProp: (node, key, _previous, next) => {
      if (next == null) delete node.props[key];
      else node.props[key] = next;
    },
    insert(node, parent, anchor = null) {
      if (node.parent) {
        const oldIndex = node.parent.children.indexOf(node);
        if (oldIndex >= 0) node.parent.children.splice(oldIndex, 1);
      }
      const index = anchor == null ? -1 : parent.children.indexOf(anchor);
      if (index < 0) parent.children.push(node);
      else parent.children.splice(index, 0, node);
      node.parent = parent;
      parent.text = "";
    },
    remove(node) {
      if (!node.parent) return;
      const siblings = node.parent.children;
      const index = siblings.indexOf(node);
      if (index >= 0) siblings.splice(index, 1);
      node.parent = null;
    },
    parentNode: (node) => node.parent,
    nextSibling: (node) => node.parent?.children[node.parent.children.indexOf(node) + 1] || null,
  });
  return { root, renderer };
}

function descendants(node) {
  return [node, ...(node.children || []).flatMap(descendants)];
}
function findClass(node, className) {
  return descendants(node).find((item) => {
    const value = item.props?.class;
    const classes = Array.isArray(value) ? value.flat(Infinity).join(" ") : String(value || "");
    return classes.split(/\s+/).includes(className);
  }) || null;
}
function addDomMethods(root) {
  for (const node of descendants(root)) {
    node.contains = (target) => {
      let current = target;
      while (current) {
        if (current === node) return true;
        current = current.parent;
      }
      return false;
    };
    node.focus = () => { node.focused = true; };
    node.matches = () => false;
    node.closest = () => null;
  }
}
function invoke(handler, event) {
  if (Array.isArray(handler)) handler.forEach((callback) => callback(event));
  else handler?.(event);
}
function click(root, target) {
  invoke(root.props.onClick, { target, currentTarget: root });
}
function mount(renderTree) {
  const host = makeRenderer();
  const app = host.renderer.createApp({ render: renderTree });
  app.mount(host.root);
  addDomMethods(host.root);
  return { ...host, app };
}

const radioState = vue.reactive({ value: "a", updates: [], changes: [], clicks: 0, disabled: false });
const radioHost = mount(() => vue.h(library.EliRmbRadioGroup, {
  modelValue: radioState.value,
  allowClear: true,
  disabled: radioState.disabled,
  "onUpdate:modelValue": (value) => { radioState.value = value; radioState.updates.push(value); },
  onChange: (value) => radioState.changes.push(value),
}, () => [
  vue.h(library.EliRmbRadio, { name: "a", variant: "chip", onClick: () => { radioState.clicks += 1; } }, () => "A"),
  vue.h(library.EliRmbRadio, { name: "b", variant: "chip" }, () => "B"),
]));
const radioA = findClass(radioHost.root, "eli-rmb-radio--chip");
click(radioA, radioA);
await vue.nextTick();
assert.equal(radioState.value, "", "Clicking the selected filter chip clears its group value");
assert.deepEqual(radioState.updates, [""], "RMB Radio forwards one model update");
assert.deepEqual(radioState.changes, [""], "RMB Radio forwards one change event");
assert.equal(radioState.clicks, 1, "RMB Radio forwards one item click");

let radioB = descendants(radioHost.root).filter((node) => String(node.props?.class || "").includes("eli-rmb-radio--chip"))[1];
click(radioB, radioB);
await vue.nextTick();
assert.equal(radioState.value, "b", "Clicking a different chip selects it");
const bControl = findClass(radioB, "eli-radio__input");
invoke(bControl.props.onKeydown, { key: "ArrowRight", repeat: false, preventDefault() {} });
await vue.nextTick();
assert.equal(radioState.value, "a", "Arrow navigation selects the next radio without clearing it");
radioState.disabled = true;
await vue.nextTick();
radioB = descendants(radioHost.root).filter((node) => String(node.props?.class || "").includes("eli-rmb-radio--chip"))[1];
click(radioB, radioB);
await vue.nextTick();
assert.equal(radioState.value, "a", "A disabled group remains locked despite child-level overrides");
radioHost.app.unmount();

const checkboxState = vue.reactive({ value: [], updates: [], changes: [], disabled: false });
const checkboxHost = mount(() => vue.h(library.EliRmbCheckboxGroup, {
  modelValue: checkboxState.value,
  disabled: checkboxState.disabled,
  "onUpdate:modelValue": (value) => { checkboxState.value = value; checkboxState.updates.push(value); },
  onChange: (value) => checkboxState.changes.push(value),
}, () => [
  vue.h(library.EliRmbCheckbox, { name: 0, disabled: false, variant: "row" }, () => "Zero"),
  vue.h(library.EliRmbCheckbox, { name: "blocked", disabled: true, variant: "row" }, () => "Blocked"),
]));
let checkboxZeroNode = findClass(checkboxHost.root, "eli-rmb-checkbox--row");
const zeroLabel = findClass(checkboxZeroNode, "eli-checkbox__label");
const originalSelection = checkboxState.value;
click(checkboxZeroNode, zeroLabel);
await vue.nextTick();
assert.deepEqual(originalSelection, [], "Selection must not mutate the caller array");
assert.deepEqual(checkboxState.value, [0], "CheckboxGroup adds numeric zero to a new selection array");
assert.deepEqual(checkboxState.updates, [[0]], "RMB Checkbox forwards one array update");
assert.deepEqual(checkboxState.changes, [[0]], "RMB Checkbox forwards one change event");
const zeroControl = findClass(checkboxZeroNode, "eli-checkbox__input");
invoke(zeroControl.props.onKeydown, { key: " ", repeat: false, preventDefault() {} });
await vue.nextTick();
assert.deepEqual(checkboxState.value, [], "Space toggles a grouped Checkbox");
checkboxState.value = [0, "blocked"];
checkboxState.disabled = true;
await vue.nextTick();
checkboxZeroNode = findClass(checkboxHost.root, "eli-rmb-checkbox--row");
const labelAfterDisable = findClass(checkboxZeroNode, "eli-checkbox__label");
click(checkboxZeroNode, labelAfterDisable);
await vue.nextTick();
assert.deepEqual(checkboxState.value, [0, "blocked"], "Disabling a CheckboxGroup prevents changes without clearing state");
checkboxHost.app.unmount();

for (const clickable of [undefined, false, true]) {
  let clicks = 0;
  let closes = 0;
  const host = mount(() => vue.h(library.EliTag, {
    text: "History", clickable, closeable: true,
    onClick: () => clicks++, onClose: () => closes++,
  }));
  const tagRoot = findClass(host.root, "eli-tag");
  const content = findClass(tagRoot, "eli-tag__content");
  assert.equal(content.type, clickable ? "button" : "span");
  const event = { target: content, currentTarget: content };
  invoke(content.props.onClick, event);
  click(tagRoot, content);
  assert.equal(clicks, clickable === false ? 0 : 1);
  let stopped = false;
  invoke(findClass(tagRoot, "eli-tag__close").props.onClick, { stopPropagation() { stopped = true; } });
  assert.ok(stopped);
  assert.equal(closes, 1);
  assert.equal(clicks, clickable === false ? 0 : 1);
  host.app.unmount();
}

const configured = { checkbox: { indeterminate: true } };
assert.match(await render(library.EliCheckbox, {}, {}, configured), /aria-checked="mixed"/);
assert.match(await render(library.EliCheckbox, { indeterminate: false }, {}, configured), /aria-checked="false"/);
const locked = await render(library.EliRmbCheckbox, {
  modelValue: true, disabled: false,
  checkboxProps: { modelValue: false, disabled: true, indeterminate: true },
}, {}, { rmbCheckbox: { disabled: true } });
assert.match(locked, /aria-checked="true"[^>]*aria-disabled="false"/);
console.log("RMB component checks passed: exports, SSR, bounded overrides, controlled updates, keyboard, disabled states and Tag event isolation.");
