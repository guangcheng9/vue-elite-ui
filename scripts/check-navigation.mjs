import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../packages/docs/package.json', import.meta.url));
const vue = require('vue');
const { renderToString } = require('vue/server-renderer');
const { EliNavigationBar: base, EliRmbNavigationBar: rmb } = await import('../packages/vue-elite-ui/dist/vue-elite-ui.es.js');
const warnings = [];
async function ssr(component, props, slots = {}) {
  const app = vue.createSSRApp({ render: () => vue.h(component, props, slots) });
  app.config.warnHandler = (message) => warnings.push(message);
  return renderToString(app);
}
const normal = await ssr(base, { title: 'Flow' });
assert.ok(normal.includes('eli-navigation-bar--static'));
assert.ok(!normal.includes('eli-navigation-bar__placeholder'));
const fixed = await ssr(base, { position: 'fixed', statusBarHeight: 0, zIndex: 0, id: 'nav', style: { color: 'red' } }, { extend: () => vue.h('input', { 'aria-label': 'Search' }) });
assert.match(fixed, /height:0rem/);
assert.match(fixed, /--eli-navigation-bar-z-index:0/);
assert.ok(fixed.includes('eli-navigation-bar__extend'));
assert.equal((fixed.match(/id="nav"/g) || []).length, 1);
const business = await ssr(rmb, { variant: 'detail', background: 'transparent', tone: 'inverse', navigationBarProps: { statusBarHeight: 0, zIndex: 0, showBack: false, activeTab: 9, onBack() { throw new Error('unbounded override'); } } });
assert.ok(business.includes('eli-navigation-bar__back-icon'));
assert.ok(!business.includes('eli-navigation-bar__status'));
assert.ok(business.includes('eli-navigation-bar--fixed'));
assert.ok(business.includes('--eli-navigation-bar-bg:transparent'));
assert.ok(business.includes('--eli-rmb-navigation-bar-inverse-color'));
const noBack = await ssr(rmb, { variant: 'detail', showBack: false, position: 'sticky', actions: [{ key: 0, label: 'Help' }] });
assert.ok(!noBack.includes('eli-navigation-bar__back-icon'));
assert.ok(!noBack.includes('eli-navigation-bar__placeholder'));
assert.ok(!noBack.includes('eli-navigation-bar__star-icon'));
assert.ok(noBack.includes('Help'));
assert.deepEqual(warnings, []);

let height = 80;
let frames = new Map();
let frameId = 0;
const observers = [];
const listeners = new Set();
const win = {
  ResizeObserver: class {
    constructor(callback) { this.callback = callback; this.elements = []; observers.push(this); }
    observe(element) { this.elements.push(element); }
    disconnect() { this.disconnected = true; }
  },
  requestAnimationFrame(callback) { frames.set(++frameId, callback); return frameId; },
  cancelAnimationFrame(id) { frames.delete(id); },
  addEventListener(name, callback) { listeners.add(callback); },
  removeEventListener(name, callback) { listeners.delete(callback); },
  matchMedia() { return { matches: true }; },
};
const document = { defaultView: win };
function element(type, text = '') {
  return { type, text, props: {}, children: [], parent: null, ownerDocument: document,
    get offsetHeight() { return type === 'header' ? height : 0; },
    get offsetWidth() { return 24; },
    get offsetLeft() { return 0; },
    get parentElement() { return this.parent; },
  };
}
const renderer = vue.createRenderer({
  createElement: (type) => element(type),
  createText: (text) => element('#text', text),
  createComment: (text) => element('#comment', text),
  setText: (node, text) => { node.text = text; },
  setElementText: (node, text) => { node.text = text; node.children = []; },
  patchProp: (node, key, before, after) => { node.props[key] = after; },
  insert(node, parent, anchor) {
    if (node.parent) node.parent.children.splice(node.parent.children.indexOf(node), 1);
    const at = anchor ? parent.children.indexOf(anchor) : -1;
    parent.children.splice(at < 0 ? parent.children.length : at, 0, node); node.parent = parent;
  },
  remove(node) { if (node.parent) node.parent.children.splice(node.parent.children.indexOf(node), 1); node.parent = null; },
  parentNode: (node) => node.parent,
  nextSibling: (node) => node.parent?.children[node.parent.children.indexOf(node) + 1] || null,
  setScopeId() {},
});
const state = vue.reactive({ position: 'fixed', placeholder: true, extended: false, activeTab: 0 });
const layouts = [];
let actions = 0;
let tabs = 0;
const app = renderer.createApp({ render: () => vue.h(rmb, { position: state.position, placeholder: state.placeholder, tabs: [{ label: 'Zero', value: 0 }, { label: 'Disabled', value: 1, disabled: true }], activeTab: state.activeTab, actions: [{ key: 'help', label: 'Help' }], onLayoutChange: (value) => layouts.push(value), onActionClick: () => actions++, 'onUpdate:activeTab': () => tabs++ }, { extend: () => state.extended ? vue.h('p', 'Hint') : null }) });
const root = element('root');
app.mount(root);
async function flush() {
  await vue.nextTick();
  for (let tries = 0; frames.size && tries < 5; tries++) { const pending = frames; frames = new Map(); for (const callback of pending.values()) callback(); await vue.nextTick(); }
}
await flush();
assert.deepEqual(layouts.at(-1), { height: 80, placeholderHeight: 80 });
height = 128; state.extended = true; observers[0].callback();
await flush();
assert.deepEqual(layouts.at(-1), { height: 128, placeholderHeight: 128 });
state.placeholder = false; await flush();
assert.deepEqual(layouts.at(-1), { height: 128, placeholderHeight: 0 });
state.position = 'sticky'; state.placeholder = true; await flush();
assert.equal(layouts.at(-1).placeholderHeight, 0);
function find(node, test) { if (test(node)) return node; for (const child of node.children) { const result = find(child, test); if (result) return result; } }
const help = find(root, (node) => node.props['aria-label'] === 'Help');
help.props.onClick({ currentTarget: help });
assert.equal(actions, 1);
const disabledTab = find(root, (node) => node.type === 'button' && node.props.disabled === true);
disabledTab.props.onClick({ currentTarget: disabledTab });
assert.equal(tabs, 0);
const validTab = find(root, (node) => node.type === 'button' && node.props['aria-current'] === 'page');
validTab.props.onClick({ currentTarget: validTab });
assert.equal(tabs, 1);
height = undefined; observers[0].callback(); await flush();
assert.deepEqual(layouts.at(-1), { height: 0, placeholderHeight: 0 });
app.unmount();
assert.equal(observers[0].disconnected, true);
assert.equal(listeners.size, 0);
assert.equal(frames.size, 0);
console.log('Navigation: SSR attributes/zero values/slot bounds, dynamic height, placeholder modes, event forwarding and observer cleanup passed.');
