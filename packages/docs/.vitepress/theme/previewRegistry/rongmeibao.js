import { h } from "vue";
import { EliRmbButton } from "vue-elite-ui";

function createRmbButton(text, props = {}, style = undefined) {
  return h(EliRmbButton, { ...props, customStyle: style }, () => text);
}

export const rongmeibaoPreviewRegistry = {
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
};
