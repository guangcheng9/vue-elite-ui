import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(new URL("../packages/docs/package.json", import.meta.url));
const vue = require("vue");
const { renderToString } = require("vue/server-renderer");
const library = await import("../packages/vue-elite-ui/dist/vue-elite-ui.es.js");

for (const name of [
  "ELITE_UI_CONFIG_KEY",
  "createConfig",
  "EliRadio",
  "EliButton",
  "EliSwitch",
  "EliBacktop",
  "EliRmbBacktop",
  "EliRmbButton",
  "EliToast",
  "EliPopup",
  "EliNavigationBar",
]) {
  assert.ok(library[name], "The built library must export " + name);
}

async function renderComponent(component, props = {}, slots = {}, config = {}) {
  const app = vue.createSSRApp({
    render() {
      return vue.h(component, props, slots);
    },
  });
  app.provide(library.ELITE_UI_CONFIG_KEY, library.createConfig(config));
  const context = {};
  const html = await renderToString(app, context);
  return { html, teleports: context.teleports || {} };
}

const loadingConfig = { loading: { type: 'spinner', vertical: true } };
const inheritedLoading = await renderComponent(library.EliLoading, { text: '请稍候' }, {}, loadingConfig);
assert.match(inheritedLoading.html, /eli-loading__spinner/);
assert.match(inheritedLoading.html, /eli-loading__text--vertical/);
const explicitLoading = await renderComponent(library.EliLoading, { type: 'circular', vertical: false, text: '请稍候' }, {}, loadingConfig);
assert.match(explicitLoading.html, /eli-loading__circular/);
assert.doesNotMatch(explicitLoading.html, /eli-loading__text--vertical/);

const radioRight = await renderComponent(library.EliRadio, {}, { default: () => "Radio label" });
assert.ok(radioRight.html.indexOf("eli-radio__input") < radioRight.html.indexOf("eli-radio__label"), "Radio defaults to its label on the right");
assert.equal((radioRight.html.match(/Radio label/g) || []).length, 1, "Radio renders the default label once");
const radioLeft = await renderComponent(
library.EliRadio,
{},
{ default: () => "Radio label" },
{ radio: { labelPosition: "left" } },
);
assert.ok(radioLeft.html.indexOf("eli-radio__label") < radioLeft.html.indexOf("eli-radio__input"), "Radio honors the configured left label position");

const configuredButton = await renderComponent(
library.EliButton,
{},
{ default: () => "Save" },
{ button: { disabled: true, loading: true } },
);
assert.match(configuredButton.html, /<button[^>]*disabled(?:="")?/, "Button config can disable the button");
assert.ok(configuredButton.html.includes("eli-button__loading"), "Button config can show its loading indicator");
const overriddenButton = await renderComponent(
library.EliButton,
{ disabled: false, loading: false },
{ default: () => "Save" },
{ button: { disabled: true, loading: true } },
);
assert.doesNotMatch(overriddenButton.html, /<button[^>]*\sdisabled(?:="")?(?:\s|>)/, "Explicit false overrides configured disabled");
assert.ok(!overriddenButton.html.includes("eli-button__loading"), "Explicit false overrides configured loading");

const configuredSwitch = await renderComponent(library.EliSwitch, {}, {}, { switch: { loading: true } });
assert.ok(configuredSwitch.html.includes("eli-switch__loading"), "Switch config renders its loading indicator");
const overriddenSwitch = await renderComponent(library.EliSwitch, { loading: false }, {}, { switch: { loading: true } });
assert.ok(!overriddenSwitch.html.includes("eli-switch__loading"), "Explicit false overrides configured Switch loading");

const backtop = await renderComponent(
library.EliBacktop,
  { visible: true, teleportTo: "#backtop-portal", zIndex: 0, id: "slot-backtop", customStyle: { right: "2rem" } },
{
  prefix: () => "PRE",
  default: () => "Go up",
  suffix: () => "POST",
},
);
assert.ok(backtop.teleports["#backtop-portal"], "Backtop teleports to its requested target");
const backtopHtml = backtop.teleports["#backtop-portal"];
assert.ok(backtopHtml.includes('id="slot-backtop"'), "Backtop forwards caller attributes to its button");
assert.ok(backtopHtml.includes("eli-backtop__prefix") && backtopHtml.includes("PRE"), "Backtop renders its prefix slot");
assert.ok(backtopHtml.includes("eli-backtop__content") && backtopHtml.includes("Go up"), "Backtop renders its default slot");
assert.ok(backtopHtml.includes("eli-backtop__suffix") && backtopHtml.includes("POST"), "Backtop renders its suffix slot");
assert.match(backtopHtml, /z-index:\s*0/, "Backtop preserves an explicit zero z-index");
assert.match(backtopHtml, /right:\s*2rem/, "Backtop applies its custom style");
const backtopAttrs = await renderComponent(library.EliBacktop, {
  visible: true,
  id: "caller-backtop",
  class: "caller-class",
  "aria-label": "Return to beginning",
  style: { right: "9rem", color: "red" },
});
assert.ok(backtopAttrs.html.includes('id="caller-backtop"'), "Backtop forwards id");
assert.ok(backtopAttrs.html.includes('aria-label="Return to beginning"'), "Backtop forwards aria attributes");
assert.ok(backtopAttrs.html.includes("caller-class"), "Backtop merges caller classes with its own");
assert.match(backtopAttrs.html, /right:\s*9rem/, "Backtop caller style takes precedence over its computed position");

const rmbBacktop = await renderComponent(
library.EliRmbBacktop,
{
  visible: true,
  teleportTo: "#rmb-backtop-portal",
  id: "rmb-backtop",
  class: "caller-rmb-class",
  "aria-label": "RMB top",
  zIndex: 0,
  style: { width: "9rem", right: "8rem" },
},
{},
);
assert.ok(rmbBacktop.teleports["#rmb-backtop-portal"], "RMB Backtop forwards its teleport target");
const rmbBacktopHtml = rmbBacktop.teleports["#rmb-backtop-portal"];
assert.ok(rmbBacktopHtml.includes('id="rmb-backtop"'), "RMB Backtop forwards id to the rendered button");
assert.ok(rmbBacktopHtml.includes('aria-label="RMB top"'), "RMB Backtop forwards aria attributes");
assert.ok(rmbBacktopHtml.includes("caller-rmb-class"), "RMB Backtop preserves caller classes");
assert.match(rmbBacktopHtml, /z-index:\s*0/, "RMB Backtop preserves an explicit zero z-index");
assert.match(rmbBacktopHtml, /width:\s*9rem/, "RMB Backtop caller style overrides its preset width");
assert.match(rmbBacktopHtml, /right:\s*8rem/, "RMB Backtop caller style overrides its preset position");
assert.ok(rmbBacktopHtml.includes("eli-rmb-backtop__image"), "RMB Backtop renders its default image");
const rmbBacktopSlot = await renderComponent(library.EliRmbBacktop, { visible: true }, { default: () => "Custom control" });
assert.ok(rmbBacktopSlot.html.includes("Custom control"), "RMB Backtop allows a custom default slot");
assert.ok(!rmbBacktopSlot.html.includes("eli-rmb-backtop__image"), "RMB Backtop custom slot replaces the preset image");

const rmbButton = await renderComponent(
library.EliRmbButton,
{
  variant: "primary",
  round: false,
  block: false,
  disabled: false,
  loading: false,
  id: "rmb-action",
  class: "caller-button-class",
  "aria-label": "Submit request",
  style: { marginTop: "3px" },
  buttonProps: {
    round: true,
    block: true,
    disabled: true,
    loading: true,
    color: "#d00",
    customStyle: { outline: "1px solid red" },
  },
},
{ default: () => "Submit" },
{ rmbButton: { disabled: true, loading: true } },
);
assert.ok(rmbButton.html.includes('id="rmb-action"'), "RMB Button forwards id");
assert.ok(rmbButton.html.includes('aria-label="Submit request"'), "RMB Button forwards aria attributes");
assert.ok(rmbButton.html.includes("caller-button-class"), "RMB Button merges caller classes");
assert.ok(rmbButton.html.includes("eli-rmb-button"), "RMB Button keeps its variant class");
assert.ok(!rmbButton.html.includes("eli-button--round"), "RMB Button explicit false overrides buttonProps round");
assert.ok(!rmbButton.html.includes("eli-button--block"), "RMB Button explicit false overrides buttonProps block");
assert.ok(!rmbButton.html.includes("eli-button--disabled") && !rmbButton.html.includes(" disabled"), "RMB Button explicit false overrides disabled config and buttonProps");
assert.ok(!rmbButton.html.includes("eli-button--loading") && !rmbButton.html.includes("eli-button__loading"), "RMB Button explicit false overrides loading config and buttonProps");
assert.ok(rmbButton.html.includes("Submit"), "RMB Button renders its default slot");
assert.match(rmbButton.html, /outline:\s*1px solid red/, "RMB Button preserves buttonProps customStyle");
assert.match(rmbButton.html, /margin-top:\s*3px/, "RMB Button forwards caller style");

const navigation = await renderComponent(
library.EliNavigationBar,
{ tabs: [{ label: "One", value: "one" }] },
{ "tabs-extra": () => "More" },
);
const tabsRowStart = navigation.html.indexOf("eli-navigation-bar__tabs-row");
const navClose = navigation.html.indexOf("</nav>", tabsRowStart);
const extraStart = navigation.html.indexOf("eli-navigation-bar__tabs-extra", tabsRowStart);
assert.ok(tabsRowStart >= 0 && navClose >= 0 && extraStart > navClose, "Navigation extra slot is a sibling after the scrolling nav");

function makeHost() {
  const body = { type: "body", props: {}, children: [], parent: null, text: "" };
  const portals = new Map([["body", body]]);
  function makeNode(type, text = "") {
    return { type, props: {}, children: [], parent: null, text };
  }
  function detach(node) {
    if (!node.parent) return;
    const siblings = node.parent.children;
    const index = siblings.indexOf(node);
    if (index >= 0) siblings.splice(index, 1);
    node.parent = null;
  }
  const renderer = vue.createRenderer({
    createElement: (type) => makeNode(type),
    createText: (text) => makeNode("#text", text),
    createComment: (text) => makeNode("#comment", text),
    setText: (node, text) => { node.text = text; },
    setElementText: (node, text) => { node.children = []; node.text = text; },
    patchProp: (node, key, previous, next) => {
      if (next == null) delete node.props[key];
      else node.props[key] = next;
    },
    insert: (node, parent, anchor = null) => {
      detach(node);
      const index = anchor == null ? -1 : parent.children.indexOf(anchor);
      if (index < 0) parent.children.push(node);
      else parent.children.splice(index, 0, node);
      node.parent = parent;
      parent.text = "";
    },
    remove: detach,
    parentNode: (node) => node.parent,
    nextSibling: (node) => {
      if (!node.parent) return null;
      const siblings = node.parent.children;
      return siblings[siblings.indexOf(node) + 1] || null;
    },
    querySelector: (selector) => {
      const key = selector.replace(/^#/, "");
      if (!portals.has(key)) portals.set(key, makeNode(key));
      return portals.get(key);
    },
  });
  return { renderer, root: makeNode("root"), body, portals };
}

function findClass(node, className) {
  if (!node) return null;
  const classes = String(node.props?.class || "").split(/\s+/);
  if (classes.includes(className)) return node;
  for (const child of node.children || []) {
    const found = findClass(child, className);
    if (found) return found;
  }
  return null;
}

function createFakeClock() {
  let now = 0;
  let nextId = 1;
  const tasks = new Map();
  return {
    setTimeout(callback, delay = 0) {
      const id = nextId++;
      tasks.set(id, { callback, at: now + Math.max(0, Number(delay) || 0) });
      return id;
    },
    clearTimeout(id) { tasks.delete(id); },
    pending() { return tasks.size; },
    tick(amount) {
      const end = now + amount;
      while (true) {
        let selectedId = null;
        let selected = null;
        for (const [id, task] of tasks) {
          if (task.at <= end && (!selected || task.at < selected.at || (task.at === selected.at && id < selectedId))) {
            selectedId = id;
            selected = task;
          }
        }
        if (!selected) break;
        tasks.delete(selectedId);
        now = selected.at;
        selected.callback();
      }
      now = end;
    },
  };
}

function mountReactive(component, props, slots = {}, config = {}) {
  const host = makeHost();
  const app = host.renderer.createApp({
    setup() {
      return () => {
        const componentProps = { ...props };
        delete componentProps.events;
        return vue.h(component, {
        ...componentProps,
        "onUpdate:show": (value) => {
          props.show = value;
          props.events?.updates.push(value);
        },
        onClose: () => props.events?.closes.push("close"),
        onOpen: () => props.events?.opens.push("open"),
        onClickOverlay: () => props.events?.overlayClicks.push("overlay"),
        }, slots);
      };
    },
  });
  app.provide(library.ELITE_UI_CONFIG_KEY, library.createConfig(config));
  app.mount(host.root);
  return { ...host, app };
}

const oldGlobals = {
  window: Object.getOwnPropertyDescriptor(globalThis, "window"),
  setTimeout: globalThis.setTimeout,
  clearTimeout: globalThis.clearTimeout,
};
const clock = createFakeClock();
globalThis.window = {};
globalThis.setTimeout = clock.setTimeout;
globalThis.clearTimeout = clock.clearTimeout;
const mountedApps = [];
try {
  const toastProps = vue.reactive({
    show: true,
    type: "text",
    message: "Hello",
    duration: 100,
    overlay: true,
    events: { updates: [], closes: [], opens: [], overlayClicks: [] },
  });
  const toast = mountReactive(library.EliToast, toastProps);
  mountedApps.push(toast.app);
  await vue.nextTick();
  assert.equal(clock.pending(), 1, "Toast starts its timer immediately when initially shown");
  assert.ok(findClass(toast.body, "eli-toast__overlay"), "Toast mounts its blocking overlay in the body");
  assert.ok(findClass(toast.body, "eli-toast"), "Toast teleports its card into the body");
  clock.tick(99);
  await vue.nextTick();
  assert.ok(findClass(toast.body, "eli-toast"), "Toast remains visible until its full duration elapses");
  clock.tick(1);
  await vue.nextTick();
  assert.equal(toastProps.show, false, "Toast auto-close updates the parent show state");
  assert.deepEqual(toastProps.events.updates, [false], "Toast auto-close emits update:show once");
  assert.equal(toastProps.events.closes.length, 1, "Toast auto-close emits close once");
  assert.equal(clock.pending(), 0, "Toast removes its completed timer");
  assert.equal(findClass(toast.body, "eli-toast"), null, "Toast card is removed after closing");

  const loadingProps = vue.reactive({
    show: true,
    type: "loading",
    duration: 100,
    events: { updates: [], closes: [], opens: [], overlayClicks: [] },
  });
  const loadingToast = mountReactive(library.EliToast, loadingProps);
  mountedApps.push(loadingToast.app);
  await vue.nextTick();
  assert.equal(clock.pending(), 0, "Loading Toast does not auto-close");
  loadingProps.type = "text";
  await vue.nextTick();
  assert.equal(clock.pending(), 1, "Changing Loading Toast to text starts its timer");
  loadingProps.duration = 0;
  await vue.nextTick();
  assert.equal(clock.pending(), 0, "Setting Toast duration to zero clears its timer");
  clock.tick(500);
  await vue.nextTick();
  assert.equal(loadingProps.show, true, "A zero-duration Toast remains visible");

  const rescheduledProps = vue.reactive({
    show: true,
    duration: 100,
    events: { updates: [], closes: [], opens: [], overlayClicks: [] },
  });
  const rescheduledToast = mountReactive(library.EliToast, rescheduledProps);
  mountedApps.push(rescheduledToast.app);
  await vue.nextTick();
  clock.tick(50);
  rescheduledProps.duration = 200;
  await vue.nextTick();
  clock.tick(199);
  await vue.nextTick();
  assert.equal(rescheduledProps.show, true, "Changing Toast duration restarts the full timer");
  clock.tick(1);
  await vue.nextTick();
  assert.equal(rescheduledProps.show, false, "Rescheduled Toast closes after the new duration");

  const unmountProps = vue.reactive({
    show: true,
    duration: 300,
    events: { updates: [], closes: [], opens: [], overlayClicks: [] },
  });
  const unmountedToast = mountReactive(library.EliToast, unmountProps);
  await vue.nextTick();
  assert.equal(clock.pending(), 1, "Visible Toast has one active timer before unmount");
  unmountedToast.app.unmount();
  assert.equal(clock.pending(), 0, "Unmounting Toast clears its timer");
  clock.tick(1000);
  assert.deepEqual(unmountProps.events.updates, [], "Unmounted Toast cannot emit a later update");
  assert.deepEqual(unmountProps.events.closes, [], "Unmounted Toast cannot emit a later close");

  const popupProps = vue.reactive({
    show: false,
    closeable: true,
    closeOnClickOverlay: true,
    events: { updates: [], closes: [], opens: [], overlayClicks: [] },
  });
  const popup = mountReactive(library.EliPopup, popupProps, { default: () => "Popup body" });
  mountedApps.push(popup.app);
  await vue.nextTick();
  assert.deepEqual(popupProps.events.opens, [], "Hidden Popup does not emit open during setup");
  popupProps.show = true;
  await vue.nextTick();
  assert.deepEqual(popupProps.events.opens, ["open"], "Popup emits open when shown");
  popupProps.show = false;
  await vue.nextTick();
  assert.equal(popupProps.events.closes.length, 1, "External Popup close emits close once");
  popupProps.show = true;
  await vue.nextTick();
  const closeButton = findClass(popup.root, "eli-popup__close");
  assert.ok(closeButton && typeof closeButton.props.onClick === "function", "Popup renders its close control");
  closeButton.props.onClick();
  await vue.nextTick();
  assert.equal(popupProps.show, false, "Popup close control requests a hidden state");
  assert.deepEqual(popupProps.events.updates, [false], "Popup close control emits update:show once");
  assert.equal(popupProps.events.closes.length, 2, "Popup close control produces one close event");
  popupProps.show = true;
  await vue.nextTick();
  popupProps.closeOnClickOverlay = false;
  await vue.nextTick();
  const overlay = findClass(popup.root, "eli-popup__overlay");
  assert.ok(overlay && typeof overlay.props.onClick === "function", "Popup renders its overlay click handler");
  overlay.props.onClick({});
  await vue.nextTick();
  assert.deepEqual(popupProps.events.overlayClicks, ["overlay"], "Popup reports overlay clicks");
  assert.equal(popupProps.show, true, "Popup can keep open when overlay-close is disabled");
  assert.equal(popupProps.events.updates.length, 1, "Non-closing overlay click does not request a state update");
} finally {
  for (const app of mountedApps.reverse()) app.unmount();
  globalThis.setTimeout = oldGlobals.setTimeout;
  globalThis.clearTimeout = oldGlobals.clearTimeout;
  if (oldGlobals.window) Object.defineProperty(globalThis, "window", oldGlobals.window);
  else delete globalThis.window;
}

console.log("Component behavior regression checks passed (SSR, attrs/config/slots, Toast timers, Popup events).");

