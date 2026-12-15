import { dataPreviews } from '../dataExamples.js'
import { h } from "vue";
import { EliRmbBacktop, EliRmbButton } from 'vue-elite-ui'
import { createRmbComponentState } from '../rmbComponentPreview.js'
import Radio from '../rmbExamples/Radio.vue'
import Checkbox from '../rmbExamples/Checkbox.vue'
import Tag from '../rmbExamples/Tag.vue'
import NavigationBar from '../rmbExamples/NavigationBar.vue'

const componentPreviews = {
  'rongmeibao-radio': {
    component: Radio, title: 'Radio 单选框',
    scenes: [
      ['form', '表单单选', '选择商品来源'],
      ['bank', '银行卡行', '查看卡号与切换账户'],
      ['filter', '煤种筛选', '再次选择可清空'],
      ['standalone', '独立与图标', '数字 0 与自定义图标'],
    ],
    controls: [
      { key: 'disabled', label: '禁用' },
      { key: 'customIcon', label: '自定义图标', when: (s) => s.activeScene === 'standalone' },
      { kind: 'group', key: 'direction', label: '排列', items: ['horizontal', 'vertical'], when: (s) => s.activeScene === 'form' },
    ],
  },
  'rongmeibao-checkbox': {
    component: Checkbox, title: 'Checkbox 复选框',
    scenes: [
      ['agreement', '协议勾选', '独立打开协议链接'],
      ['settlement', '结算全选', '分组、折叠与半选'],
      ['draft', '筛选草稿', '取消或确认偏好'],
    ],
    controls: [
      { key: 'disabled', label: '禁用保值' },
      { key: 'square', label: '方形图标', when: s => s.activeScene !== 'draft' },
      { key: 'mixed', label: '显示半选', when: (s) => s.activeScene === 'settlement' },
    ],
  },
  'rongmeibao-tag': {
    component: Tag, title: 'Tag 标签',
    scenes: [
      ['presets', '业务预设', '商家身份、属性与状态'],
      ['history', '常用货名', '省略、移除与恢复'],
    ],
    controls: [
      { key: 'plain', label: '朴素' },
      { key: 'custom', label: '圆角' },
      { kind: 'group', key: 'size', label: '尺寸', items: ['small', 'medium', 'large'] },
    ],
  },
  'rongmeibao-navigation-bar': {
    component: NavigationBar, title: 'Navigation Bar 顶部导航栏', chromeless: true,
    scenes: [
      ['page', '页面导航', '无返回按钮的列表页'],
      ['detail', '详情导航', '返回、标题与右侧操作'],
      ['extended', '搜索与筛选', '横向页签与扩展区'],
      ['layout', '动态定位', '滚动时观察高度与占位'],
    ],
    controls: [
      { key: 'inverse', label: '白色前景' },
      { key: 'disabled', label: '禁用帮助' },
      { key: 'statusBar', label: '零高系统占位' },
      { key: 'placeholder', label: '固定时占位', when: s => s.activeScene === 'layout' && s.position === 'fixed' },
      { kind: 'group', key: 'position', label: '定位', items: ['static', 'sticky', 'fixed'], when: (s) => s.activeScene === 'layout' },
    ],
  },
};
const newComponentRegistry = Object.fromEntries(Object.entries(componentPreviews).map(([type, descriptor]) => [type, {
  ...descriptor, liveExample: true, theme: 'rongmeibao', description: '基于真实荣煤宝业务模式，预览直接渲染导出的组件。',
  scenes: descriptor.scenes.map(([key, label, note]) => ({ key, label, note })),
  createState: () => createRmbComponentState(type),
  render: (state) => h(descriptor.component, { state }),
  toSourceState: (state) => state,
}]));

function createRmbButton(text, props = {}, style = undefined) {
  return h(EliRmbButton, { ...props, customStyle: style }, () => text);
}

const customBacktopImage =
  "data:image/svg+xml;charset=UTF-8,%3Csvg%20width%3D%2280%22%20height%3D%2280%22%20viewBox%3D%220%200%2080%2080%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Ccircle%20cx%3D%2240%22%20cy%3D%2240%22%20r%3D%2239%22%20fill%3D%22%23FFE8D9%22%20stroke%3D%22%23F59E0B%22%20stroke-width%3D%222%22/%3E%3Cpath%20d%3D%22M24%2020H56%22%20stroke%3D%22%23C2410C%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M40%2050V28%22%20stroke%3D%22%23C2410C%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22/%3E%3Cpath%20d%3D%22M30%2038L40%2028L50%2038%22%20fill%3D%22none%22%20stroke%3D%22%23C2410C%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22/%3E%3Ctext%20x%3D%2240%22%20y%3D%2265%22%20text-anchor%3D%22middle%22%20font-size%3D%2218%22%20fill%3D%22%23C2410C%22%20font-family%3D%22PingFang%20SC%2C%20Microsoft%20YaHei%2C%20sans-serif%22%3ETOP%3C/text%3E%3C/svg%3E";

function createBacktopCards() {
  return Array.from({ length: 18 }, (_, index) =>
    h("div", { class: "rmb-backtop-preview__card" }, `内容区块 ${index + 1}`),
  );
}

function createRmbBacktopPageDemo(state, props = {}) {
  const pageClass = `rmb-backtop-page--${state.activeScene}`;
  const pageBodyClass = `rmb-backtop-page__body--${state.activeScene}`;

  return h("section", { class: "rmb-preview__section" }, [
    h("h3", props.title || "返回顶部"),
    h("div", { class: ["rmb-backtop-page", "rmb-backtop-page--full", pageClass] }, [
      h(
        "div",
        {
          class: ["rmb-backtop-page__body", pageBodyClass],
        },
        [
          h("div", { class: "rmb-backtop-page__hero" }, [
            h("strong", "整页滚动效果"),
            h("p", props.note || "滚动整个页面区域后，再显示返回顶部按钮。"),
          ]),
          ...createBacktopCards(),
        ],
      ),
      h(EliRmbBacktop, {
        target: `.${pageBodyClass}`,
        container: `.${pageClass}`,
        positionMode: "container",
        offset: 120,
        ...props.componentProps,
      }),
    ]),
  ]);
}

function createRmbBacktopContainerDemo(state, props = {}) {
  const wrapperClass = `rmb-backtop-panel--${state.activeScene}`;
  const targetClass = `rmb-backtop-panel__scroll--${state.activeScene}`;

  return h("section", { class: "rmb-preview__section" }, [
    h("h3", props.title || "返回顶部"),
    h("div", { class: "rmb-backtop-page" }, [
      h("div", { class: "rmb-backtop-page__hero rmb-backtop-page__hero--compact" }, [
        h("strong", "容器滚动效果"),
        h("p", props.note || "按钮固定在局部滚动容器右下角，不影响整页布局。"),
      ]),
      h("div", { class: ["rmb-backtop-panel", wrapperClass] }, [
        h(
          "div",
          {
            class: ["rmb-backtop-panel__scroll", targetClass],
          },
          [
            h("div", { class: "rmb-backtop-panel__inner" }, [
              h("strong", "滚动这个内容容器"),
              h("p", "这是局部内容区域，更接近列表、卡片流或弹层内的滚动场景。"),
              ...createBacktopCards(),
            ]),
          ],
        ),
        h(EliRmbBacktop, {
          target: `.${targetClass}`,
          container: `.${wrapperClass}`,
          positionMode: "container",
          offset: 120,
          ...props.componentProps,
        }),
      ]),
    ]),
  ]);
}

export const rongmeibaoPreviewRegistry = {
  ...dataPreviews(true),
  ...newComponentRegistry,
  "rongmeibao-button": {
    title: "Button 按钮",
    description:
      "这里展示的是基于 <code>EliButton</code> 封装后的荣煤宝按钮预设，使用时直接传 <code>variant</code> 即可。",
    theme: "rongmeibao",
    scenes: [
      { key: "main", label: "主要按钮", note: "预设主次按钮" },
      { key: "text", label: "文字按钮", note: "轻量文本操作" },
      { key: "group", label: "组合按钮", note: "左右拼接按钮" },
      { key: "footerPrimary", label: "吸底按钮", note: "底部主操作" },
      { key: "override", label: "样式覆盖", note: "覆盖参数和变量" },
    ],
    controls: [],
    createState: () => ({
      activeScene: "main",
    }),
    render: (state) => {
      if (state.activeScene === "main") {
        return h("section", { class: "rmb-preview__section" }, [
          h("h3", "主要按钮"),
          h("div", { class: "rmb-preview__stack" }, [
            createRmbButton("强按钮", { variant: "primary", block: true }),
            createRmbButton("强按钮", { variant: "primary-solid", block: true }),
            createRmbButton("次按钮", { variant: "secondary", block: true }),
          ]),
        ]);
      }

      if (state.activeScene === "text") {
        return h("section", { class: "rmb-preview__section" }, [
          h("h3", "文字按钮"),
          h("div", { class: "rmb-preview__text-demo" }, [
            createRmbButton("文字按钮", { variant: "text" }),
          ]),
        ]);
      }

      if (state.activeScene === "group") {
        return h("section", { class: "rmb-preview__section" }, [
          h("h3", "组合按钮"),
          h("div", { class: "rmb-preview__stack" }, [
            h("div", { class: "rmb-preview__inline rmb-preview__inline--attached" }, [
              createRmbButton("次按钮", { variant: "group-left" }),
              createRmbButton("主按钮", { variant: "group-right" }),
            ]),
            h("div", { class: "rmb-preview__inline rmb-preview__inline--center" }, [
              createRmbButton(
                "次按钮",
                { variant: "secondary", size: "small" },
                { width: "6rem", borderRadius: "1.4375rem" },
              ),
              createRmbButton(
                "次按钮",
                { variant: "secondary", size: "small" },
                {
                  width: "6rem",
                  borderRadius: "1.4375rem",
                  "--eli-rmb-button-border": "#D81F06",
                  "--eli-rmb-button-color": "#D81F06",
                },
              ),
            ]),
            createRmbButton("禁用按钮", { variant: "primary", disabled: true, block: true }),
          ]),
        ]);
      }

      if (state.activeScene === "footerPrimary") {
        return h("section", { class: "rmb-preview__section rmb-preview__section--footer" }, [
          h("h3", "吸底按钮"),
          h("div", { class: "rmb-preview__dock-card rmb-preview__dock-card--fixed" }, [
            h("div", { class: "rmb-preview__footer-primary-button" }, [
              createRmbButton("吸底按钮", { variant: "footer" }),
            ]),
            h("div", { class: "rmb-preview__home-indicator" }),
          ]),
        ]);
      }

      return h("section", { class: "rmb-preview__section" }, [
        h("h3", "样式覆盖"),
        h("div", { class: "rmb-preview__stack" }, [
          createRmbButton(
            "覆盖预设样式",
            { variant: "primary", block: true },
            {
              "--eli-rmb-button-radius": "0.75rem",
              "--eli-rmb-button-bg": "linear-gradient(90deg, #f97316 0%, #ef4444 100%)",
            },
          ),
          createRmbButton(
            "覆盖参数和样式",
            { variant: "secondary", block: true, buttonProps: { color: "#D81F06" } },
            {
              "--eli-rmb-button-border": "#D81F06",
              "--eli-rmb-button-color": "#D81F06",
            },
          ),
        ]),
      ]);
    },
    toSourceState: (state) => ({
      activeScene: state.activeScene,
    }),
  },
  "rongmeibao-backtop": {
    title: "Backtop 返回顶部",
    description:
      "这里展示的是基于 <code>EliBacktop</code> 封装后的荣煤宝返回顶部组件，默认提供两种内置图片样式。",
    theme: "rongmeibao",
    scenes: [
      { key: "label", label: "文案款", note: "整页滚动场景" },
      { key: "icon", label: "箭头款", note: "整页滚动场景" },
      { key: "container", label: "容器滚动", note: "局部容器右下角悬浮" },
      { key: "custom", label: "自定义图", note: "整页滚动 + 自定义图片" },
    ],
    controls: [],
    createState: () => ({
      activeScene: "label",
    }),
    render: (state) => {
      if (state.activeScene === "icon") {
        return createRmbBacktopPageDemo(state, {
          title: "箭头款",
          note: "使用 variant='icon' 切换为纯箭头图片，并展示整页滚动场景。",
          componentProps: {
            variant: "icon",
          },
        });
      }

      if (state.activeScene === "container") {
        return createRmbBacktopContainerDemo(state, {
          title: "容器滚动",
          note: "按钮固定在局部滚动容器右下角，更适合卡片区或长列表模块。",
          componentProps: {
            variant: "label",
          },
        });
      }

      if (state.activeScene === "custom") {
        return createRmbBacktopPageDemo(state, {
          title: "自定义图片",
          note: "通过 image 传入自定义图片地址，仍然保持整页滚动回顶能力。",
          componentProps: {
            image: customBacktopImage,
            imageAlt: "自定义返回顶部",
          },
        });
      }

      return createRmbBacktopPageDemo(state, {
        title: "文案款",
        note: "默认使用带“顶部”文案的图片样式，并展示整页滚动效果。",
        componentProps: {
          variant: "label",
        },
      });
    },
    toSourceState: (state) => ({
      activeScene: state.activeScene,
    }),
  },
};
