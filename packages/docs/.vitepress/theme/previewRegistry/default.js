import { dataPreviews } from '../dataExamples.js'
import { h } from "vue";

function createButton(text, options = {}) {
  return h(
    "button",
    {
      type: "button",
      class: ["eli-demo-button", options.class],
      style: options.style,
      disabled: options.disabled,
      onClick: options.onClick,
    },
    text,
  );
}

function stopTimer(timerKey, state) {
  if (!state[timerKey]) return;
  window.clearTimeout(state[timerKey]);
  state[timerKey] = 0;
}

function stopFrame(frameKey, state) {
  if (!state[frameKey]) return;
  window.cancelAnimationFrame(state[frameKey]);
  state[frameKey] = 0;
}

function buildButtonPreview(state) {
  const buttonClass = [
    `eli-demo-button--${state.type}`,
    `eli-demo-button--${state.size}`,
    {
      "eli-demo-button--plain": state.plain,
      "eli-demo-button--round": state.round,
      "eli-demo-button--square": state.square,
      "eli-demo-button--block": state.block,
      "is-disabled": state.disabled,
      "is-active": state.activeKey === "preview",
      "is-custom-style": state.customStyle,
    },
  ];

  const buttonStyle = state.customColor
    ? {
        backgroundColor: state.plain ? "transparent" : "#7c3aed",
        borderColor: "#7c3aed",
        color: state.plain ? "#7c3aed" : "#fff",
      }
    : {};

  const buttonText = state.loading
    ? "加载中"
    : state.activeKey
      ? "click 事件"
      : "按钮内容";

  const buttonHint = state.disabled
    ? "disabled：按钮不可点击"
    : state.loading
      ? "loading：按钮不可点击并显示加载"
      : "slot：按钮文本来自默认插槽";

  return [
    h(
      "button",
      {
        type: "button",
        class: ["eli-demo-button", buttonClass],
        style: buttonStyle,
        disabled: state.disabled || state.loading,
        onClick: () => {
          if (state.disabled || state.loading) return;
          state.activeKey = "preview";
          stopTimer("buttonTimer", state);
          state.buttonTimer = window.setTimeout(() => {
            state.activeKey = "";
          }, 1200);
        },
      },
      [
        state.loading ? h("span", { class: "eli-demo-button__loading" }) : null,
        buttonText,
      ],
    ),
    h("p", { class: "phone-preview__hint" }, buttonHint),
  ];
}

function buildTagPreview(state) {
  const tagClass = [
    `eli-demo-tag--${state.type}`,
    `eli-demo-tag--${state.size}`,
    {
      "eli-demo-tag--plain": state.plain,
      "eli-demo-tag--round": state.round,
      "eli-demo-tag--mark": state.mark,
      "is-custom-style": state.customStyle,
    },
  ];

  const tagStyle = {};
  if (state.customColor) {
    tagStyle.backgroundColor = "#f0abfc";
    tagStyle.borderColor = "#f0abfc";
  }
  if (state.textColor) {
    tagStyle.color = "#7c3aed";
  }

  const content = state.useText ? "text 属性" : "标签内容";

  return [
    state.visible
      ? h(
          "button",
          {
            type: "button",
            class: ["eli-demo-tag", tagClass],
            style: tagStyle,
            onClick: () => {
              state.hint = "click：标签已点击";
            },
          },
          [
            content,
            state.closeable
              ? h(
                  "span",
                  {
                    class: "eli-demo-tag__close",
                    onClick: (event) => {
                      event.stopPropagation();
                      state.visible = false;
                      state.hint = "close：标签已关闭";
                    },
                  },
                  "×",
                )
              : null,
          ],
        )
      : h(
          "button",
          {
            type: "button",
            class: "eli-demo-link",
            onClick: () => {
              state.visible = true;
              state.hint = "click：点击标签查看反馈";
            },
          },
          "恢复标签",
        ),
    h("p", { class: "phone-preview__hint" }, state.hint),
  ];
}

function buildToastPreview(state) {
  return [
    createButton("show", {
      class: "eli-demo-button--primary",
      onClick: () => {
        state.visible = true;
        stopTimer("toastTimer", state);
        if (!state.noDuration && state.type !== "loading") {
          state.toastTimer = window.setTimeout(() => {
            state.visible = false;
          }, 2000);
        }
      },
    }),
    state.visible && state.overlay
      ? h("div", { class: "eli-demo-toast__shield" })
      : null,
    state.visible && state.overlay
      ? h(
          "div",
          { class: "eli-demo-toast__notice" },
          "overlay 已开启，会阻止点击穿透",
        )
      : null,
    state.visible
      ? h(
          "button",
          {
            type: "button",
            class: ["eli-demo-link", "eli-demo-link--floating"],
            onClick: () => {
              state.visible = false;
            },
          },
          "关闭 Toast",
        )
      : null,
    state.visible
      ? h(
          "div",
          {
            class: [
              "eli-demo-toast",
              `eli-demo-toast--${state.type}`,
              `eli-demo-toast--${state.position}`,
            ],
            style: state.customStyle
              ? { backgroundColor: "#7c3aed", borderRadius: "1.125rem" }
              : {},
          },
          [
            state.type === "loading"
              ? h("div", { class: "eli-demo-toast__loading" })
              : state.type !== "text"
                ? h(
                    "div",
                    { class: "eli-demo-toast__icon" },
                    state.type === "success" ? "✓" : "×",
                  )
                : null,
            h(
              "div",
              state.longMessage ? "这是一条较长的提示内容" : state.type,
            ),
          ],
        )
      : null,
  ];
}

function buildLoadingPreview(state) {
  const loadingStyle = {
    color: state.color ? "#2ec4b6" : "#4361ee",
    padding: state.customStyle ? "0.875rem" : "",
    background: state.customStyle ? "rgba(67, 97, 238, 0.08)" : "",
    borderRadius: state.customStyle ? "0.75rem" : "",
  };

  const loadingIconStyle = {
    width: `${Number(state.size) / 16}rem`,
    height: `${Number(state.size) / 16}rem`,
  };

  const textStyle = {
    fontSize: state.textSize ? "1.125rem" : "",
    color: state.textColor ? "#e63946" : "",
  };

  return [
    h(
      "div",
      {
        class: [
          "eli-demo-loading",
          { "eli-demo-loading--vertical": state.vertical },
        ],
        style: loadingStyle,
      },
      [
        h("div", {
          class: [
            "eli-demo-loading__icon",
            { "eli-demo-loading__icon--spinner": state.type === "spinner" },
          ],
          style: loadingIconStyle,
        }),
        state.text ? h("span", { style: textStyle }, "加载中...") : null,
        state.slot ? h("strong", { class: "eli-demo-loading__slot" }, "slot") : null,
      ],
    ),
  ];
}

function buildPopupPreview(state) {
  const popupClass = [
    `eli-demo-popup--${state.position}`,
    {
      "is-open": state.visible,
      "is-round": state.round,
      "is-safe": state.safeArea,
      "is-custom-style": state.customStyle,
      "is-high": state.highZIndex,
    },
  ];

  const popupStyle = state.customStyle
    ? { backgroundColor: "#f8fafc", border: "0.125rem solid #4361ee" }
    : {};

  const popupDimensionStyle = {};
  if (state.useHeight && ["top", "bottom"].includes(state.position)) {
    popupDimensionStyle.height = "12rem";
  }
  if (state.useWidth && ["left", "right"].includes(state.position)) {
    popupDimensionStyle.width = "14rem";
  }

  return [
    createButton("show", {
      class: "eli-demo-button--primary",
      onClick: () => {
        state.visible = true;
        state.hint =
          state.useHeight || state.useWidth
            ? "open：当前使用自定义尺寸"
            : "open：当前由内容撑开尺寸";
      },
    }),
    h("p", { class: "phone-preview__hint" }, state.hint),
    state.visible
      ? h(
          "div",
          {
            class: [
              "eli-demo-popup__overlay",
              {
                "is-tinted": state.overlayStyleOn,
                "is-high": state.highZIndex,
              },
            ],
            style: {
              transitionDuration: state.slow ? "650ms" : "300ms",
            },
            onClick: () => {
              state.hint = "click-overlay：遮罩已点击";
              if (state.closeOnOverlay) {
                state.visible = false;
                state.hint = "close：弹层已关闭";
              }
            },
          },
        )
      : null,
    h(
      "div",
      {
        class: ["eli-demo-popup", popupClass],
        style: [
          popupStyle,
          popupDimensionStyle,
          { transitionDuration: state.slow ? "650ms" : "300ms" },
        ],
      },
      [
        state.closeable
          ? h(
              "button",
              {
                type: "button",
                class: "eli-demo-popup__close",
                onClick: () => {
                  state.visible = false;
                  state.hint = "close：弹层已关闭";
                },
              },
              "×",
            )
          : null,
        h("strong", `${state.position} 弹出层`),
        h(
          "p",
          state.closeOnOverlay ? "点击遮罩会关闭" : "遮罩点击只触发事件",
        ),
        createButton("确认", {
          class: "eli-demo-button--block",
          onClick: () => {
            state.visible = false;
            state.hint = "close：弹层已关闭";
          },
        }),
      ],
    ),
  ];
}

function getBacktopVisible(state) {
  return state.manualVisible
    ? state.visible
    : state.scrollTop >= Number(state.offset);
}

function animateBacktopToTop(state) {
  const target = state.stageEl;
  if (!target) return;

  const startTop = target.scrollTop;
  if (startTop <= 0) return;

  stopFrame("backtopFrame", state);

  if (state.immediate || Number(state.duration) <= 0) {
    target.scrollTop = 0;
    state.scrollTop = 0;
    return;
  }

  const duration = Number(state.duration);
  const startTime = performance.now();

  const step = (timestamp) => {
    const progress = Math.min((timestamp - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const nextTop = Math.round(startTop * (1 - eased));
    target.scrollTop = nextTop;
    state.scrollTop = nextTop;

    if (progress < 1) {
      state.backtopFrame = window.requestAnimationFrame(step);
      return;
    }

    target.scrollTop = 0;
    state.scrollTop = 0;
    state.backtopFrame = 0;
  };

  state.backtopFrame = window.requestAnimationFrame(step);
}

function buildBacktopPreview(state) {
  const visible = getBacktopVisible(state);
  const backtopStyle = {
    right: state.right,
    bottom: state.bottom,
  };
  const useContainerMode = state.positionMode === "container";

  return [
    h(
      "div",
      { class: "eli-demo-backtop__viewport" },
      [
        h(
          "div",
          {
            class: [
              "eli-demo-backtop__stage",
              { "is-container-mode": useContainerMode },
            ],
            ref: (element) => {
              state.stageEl = element;
            },
            onScroll: (event) => {
              state.scrollTop = event.target.scrollTop;
            },
          },
          [
            h("div", { class: "eli-demo-backtop__content" }, [
              h("strong", "滚动内容区"),
              h(
                "p",
                useContainerMode
                  ? "当前示例模拟容器内悬浮模式"
                  : "当前示例模拟视口悬浮模式",
              ),
              ...Array.from({ length: 6 }, (_, index) =>
                h("div", { class: "eli-demo-backtop__card" }, `内容区块 ${index + 1}`),
              ),
            ]),
          ],
        ),
        visible
          ? h(
              "div",
              {
                class: [
                  "eli-demo-backtop__overlay",
                  {
                    "is-viewport-mode": !useContainerMode,
                    "is-container-mode": useContainerMode,
                  },
                ],
              },
              [
                h(
                  "button",
                  {
                    type: "button",
                    class: [
                      "eli-demo-backtop",
                      { "is-custom-style": state.customStyle },
                    ],
                    style: backtopStyle,
                    onClick: () => {
                      animateBacktopToTop(state);
                    },
                  },
                  [
                    state.prefix
                      ? h("span", { class: "eli-demo-backtop__prefix" }, "↑")
                      : null,
                    h("span", "顶部"),
                    state.suffix
                      ? h("span", { class: "eli-demo-backtop__suffix" }, "TOP")
                      : null,
                  ],
                ),
              ],
            )
          : null,
      ],
    ),
    h(
      "p",
      { class: "phone-preview__hint" },
      state.manualVisible
        ? `visible：当前由外部控制，状态为 ${state.visible ? "显示" : "隐藏"}`
        : useContainerMode
          ? `container：按钮相对容器右下角定位；scrollTop ${state.scrollTop}px / offset ${state.offset}px`
          : `viewport：按钮相对视口右下角定位；scrollTop ${state.scrollTop}px / offset ${state.offset}px`,
    ),
  ];
}

function createNavigationAction(action, index, state) {
  const isText = action === "edit";
  return h(
    "button",
    {
      type: "button",
      class: [
        "eli-demo-navigation-bar__action",
        { "eli-demo-navigation-bar__action--text": isText },
      ],
      onClick: () => {
        state.hint = isText ? "action-click：编辑" : `action-click：图标 ${index + 1}`;
      },
    },
    isText
      ? "编辑"
      : h("span", { class: "eli-demo-navigation-bar__star" }),
  );
}

function buildNavigationBarPreview(state) {
  const resolvedTitleAlign = state.titleAlign === "auto"
    ? state.showBack ? "center" : "left"
    : state.titleAlign;
  const tabs = state.tabs
    ? [
        { label: "已选", value: "selected" },
        { label: "未选", value: "todo-1" },
        { label: "未选", value: "todo-2" },
        { label: "未选", value: "todo-3" },
        { label: "未选", value: "todo-4" },
        { label: "未选", value: "todo-5" },
        { label: "未选", value: "todo-6" },
        { label: "未选", value: "todo-7" },
      ]
    : [];

  const actions = state.actionMode === "none"
    ? []
    : state.actionMode === "text"
      ? ["edit"]
      : ["star-1", "star-2", "star-3"];

  return [
    h(
      "div",
      {
        class: [
          "eli-demo-navigation-bar",
          `eli-demo-navigation-bar--${resolvedTitleAlign}`,
          `eli-demo-navigation-bar--tabs-${state.tabStyle}`,
          {
            "eli-demo-navigation-bar--border": state.border,
            "eli-demo-navigation-bar--with-tabs": state.tabs,
          },
        ],
      },
      [
        h("div", { class: "eli-demo-navigation-bar__main" }, [
          h("div", { class: "eli-demo-navigation-bar__side" }, [
            state.showBack
              ? h(
                  "button",
                  {
                    type: "button",
                    class: "eli-demo-navigation-bar__back",
                    onClick: () => {
                      state.hint = "back：返回按钮已点击";
                    },
                  },
                  h("span"),
                )
              : null,
          ]),
          h("div", { class: "eli-demo-navigation-bar__title-wrap" }, [
            h("div", { class: "eli-demo-navigation-bar__title-line" }, [
              h("span", { class: "eli-demo-navigation-bar__title" }, state.title),
              state.titleArrow
                ? h(
                    "button",
                    {
                      type: "button",
                      class: "eli-demo-navigation-bar__title-arrow",
                      onClick: () => {
                        state.hint = "title-click：标题菜单已点击";
                      },
                    },
                    h("span"),
                  )
                : null,
            ]),
            state.subtitle
              ? h("div", { class: "eli-demo-navigation-bar__subtitle" }, "说明文字")
              : null,
          ]),
          h(
            "div",
            { class: "eli-demo-navigation-bar__side eli-demo-navigation-bar__side--right" },
            actions.map((action, index) => createNavigationAction(action, index, state)),
          ),
        ]),
        tabs.length
          ? h(
              "div",
              { class: "eli-demo-navigation-bar__tabs" },
              tabs.map((tab) =>
                h(
                  "button",
                  {
                    type: "button",
                    class: [
                      "eli-demo-navigation-bar__tab",
                      { "is-active": state.activeTab === tab.value },
                    ],
                    onClick: (e) => {
                      state.activeTab = tab.value;
                      state.hint = `tab-click：${tab.label}`;
                      // 滚动让选中的 tab 居中
                      const button = e.currentTarget;
                      const container = button.parentElement;
                      const buttonLeft = button.offsetLeft;
                      const buttonWidth = button.offsetWidth;
                      const containerWidth = container.offsetWidth;
                      const scrollLeft = buttonLeft - (containerWidth / 2) + (buttonWidth / 2);
                      container.scrollTo({ left: scrollLeft, behavior: "smooth" });
                    },
                  },
                  h("span", tab.label),
                ),
              ),
            )
          : null,
      ],
    ),
    h("p", { class: "phone-preview__hint" }, state.hint),
  ];
}

function buildRadioPreview(state) {
  const options = [
    { name: "a", label: "选项一" },
    { name: "b", label: "选项二" },
    { name: "c", label: "选项三" },
    { name: "d", label: "选项四" },
  ];

  const iconSize = "1.125rem";
  const checkedColor = state.checkedColor ? "#7c3aed" : "";

  return [
    h(
      "div",
      {
        class: [
          "eli-demo-radio-group",
          `eli-demo-radio-group--${state.direction}`,
          { "is-custom-style": state.customStyle },
        ],
      },
      options.map((option) => {
        const checked = state.activeName === option.name;
        const disabled = state.disabled;

        return h(
          "label",
          {
            class: [
              "eli-demo-radio",
              {
                "is-checked": checked,
                "is-disabled": disabled,
                "is-label-left": state.labelLeft,
              },
            ],
            onClick: () => {
              if (state.disabled) return;
              state.activeName = option.name;
              state.hint = `change：当前选中 ${option.name}`;
            },
          },
          [
            state.labelLeft
              ? h(
                  "span",
                  { class: "eli-demo-radio__label" },
                  option.label,
                )
              : null,
            h(
              "span",
              {
                class: [
                  "eli-demo-radio__input",
                  `eli-demo-radio__input--${state.shape}`,
                  { "is-checked": checked },
                ],
                style: {
                  width: iconSize,
                  height: iconSize,
                  borderColor: checked ? checkedColor || "#4361ee" : "#e8e8ed",
                  backgroundColor: checked
                    ? checkedColor || "#4361ee"
                    : "transparent",
                },
              },
              state.shape === "round" && checked
                ? h("span", { class: "eli-demo-radio__dot" })
                : state.shape === "square" && checked
                  ? h(
                      "svg",
                      {
                        class: "eli-demo-radio__check",
                        viewBox: "0 0 12 12",
                      },
                      h("path", {
                        d: "M2 6.5L4.8 9.3L10 3.5",
                        fill: "none",
                        stroke: "#ffffff",
                        "stroke-width": "2",
                        "stroke-linecap": "round",
                        "stroke-linejoin": "round",
                      }),
                    )
                  : null,
            ),
            !state.labelLeft
              ? h(
                  "span",
                  { class: "eli-demo-radio__label" },
                  option.label,
                )
              : null,
          ],
        );
      }),
    ),
    h(
      "p",
      { class: "phone-preview__hint" },
      state.disabled
        ? "disabled：整组禁用，不可切换"
        : state.hint,
    ),
  ];
}

function buildCheckboxPreview(state) {
  const options = [
    { name: "a", label: "选项一" },
    { name: "b", label: "选项二" },
    { name: "c", label: "选项三" },
    { name: "d", label: "选项四" },
  ];

  const iconSize = "1.125rem";
  const checkedColor = state.checkedColor ? "#7c3aed" : "";

  return [
    h(
      "div",
      {
        class: [
          "eli-demo-checkbox-group",
          `eli-demo-checkbox-group--${state.direction}`,
          { "is-custom-style": state.customStyle },
        ],
      },
      options.map((option) => {
        const checked = state.selectedNames.includes(option.name);
        const disabled = state.disabled;

        return h(
          "label",
          {
            class: [
              "eli-demo-checkbox",
              {
                "is-checked": checked,
                "is-disabled": disabled,
                "is-label-left": state.labelLeft,
              },
            ],
            onClick: () => {
              if (state.disabled) return;
              state.selectedNames = checked
                ? state.selectedNames.filter((name) => name !== option.name)
                : [...state.selectedNames, option.name];
              state.hint = `change：当前选中 [${state.selectedNames.join(", ")}]`;
            },
          },
          [
            state.labelLeft
              ? h(
                  "span",
                  { class: "eli-demo-checkbox__label" },
                  option.label,
                )
              : null,
            h(
              "span",
              {
                class: [
                  "eli-demo-checkbox__input",
                  { "is-checked": checked },
                ],
                style: {
                  width: iconSize,
                  height: iconSize,
                  borderColor: checked ? checkedColor || "#4361ee" : "#e8e8ed",
                  backgroundColor: checked
                    ? checkedColor || "#4361ee"
                    : "transparent",
                },
              },
              checked
                ? h(
                    "svg",
                    {
                      class: "eli-demo-checkbox__check",
                      viewBox: "0 0 12 12",
                    },
                    h("path", {
                      d: "M2 6.5L4.8 9.3L10 3.5",
                      fill: "none",
                      stroke: "#ffffff",
                      "stroke-width": "2",
                      "stroke-linecap": "round",
                      "stroke-linejoin": "round",
                    }),
                  )
                : null,
            ),
            !state.labelLeft
              ? h(
                  "span",
                  { class: "eli-demo-checkbox__label" },
                  option.label,
                )
              : null,
          ],
        );
      }),
    ),
    h(
      "p",
      { class: "phone-preview__hint" },
      state.disabled
        ? "disabled：整组禁用，不可切换"
        : state.hint,
    ),
  ];
}

function buildSwitchPreview(state) {
  const sizeMap = {
    small: { width: "2.25rem", height: "1.25rem", node: "0.875rem", offset: "1rem" },
    medium: { width: "3rem", height: "1.75rem", node: "1.375rem", offset: "1.25rem" },
    large: { width: "3.75rem", height: "2.125rem", node: "1.75rem", offset: "1.625rem" },
  };
  const size = sizeMap[state.size];

  const trackStyle = {
    width: size.width,
    height: size.height,
    borderRadius: "999rem",
    backgroundColor: state.checked
      ? state.activeColor ? "#2ec4b6" : "#4361ee"
      : state.inactiveColor ? "#e63946" : "#e8e8ed",
  };

  const nodeStyle = {
    width: size.node,
    height: size.node,
    left: `calc((${size.height} - ${size.node}) / 2)`,
    transform: state.checked ? `translateX(${size.offset})` : "translateX(0)",
  };

  const rootStyle = state.customStyle
    ? {
        background: "rgba(67, 97, 238, 0.06)",
        padding: "0.75rem",
        borderRadius: "0.5rem",
        "--eli-switch-node-bg": "#ffffff",
        boxShadow: "0 0.25rem 0.75rem rgba(67, 97, 238, 0.18)",
      }
    : {};

  return [
    h(
      "div",
      {
        class: [
          "eli-demo-switch",
          `eli-demo-switch--${state.size}`,
          {
            "is-checked": state.checked,
            "is-disabled": state.disabled,
            "is-loading": state.loading,
            "is-custom-style": state.customStyle,
          },
        ],
        style: rootStyle,
        onClick: () => {
          if (state.disabled || state.loading) return;
          state.checked = !state.checked;
          state.hint = `change：当前 ${state.checked ? "打开" : "关闭"}`;
        },
      },
      [
        h("div", { class: "eli-demo-switch__track", style: trackStyle }, [
          h("div", { class: "eli-demo-switch__node", style: nodeStyle }, [
            state.loading
              ? h("span", { class: "eli-demo-switch__loading" })
              : null,
          ]),
        ]),
      ],
    ),
    h(
      "p",
      { class: "phone-preview__hint" },
      state.disabled
        ? "disabled：开关禁用，不可切换"
        : state.loading
          ? "loading：加载中，不可切换"
          : state.hint,
    ),
  ];
}

export const defaultPreviewRegistry = {
  ...dataPreviews(false),
  button: {
    title: "Button 按钮",
    theme: "default",
    controls: [
      { kind: "group", key: "type", label: "type", items: ["default", "primary", "success", "warning", "danger", "info"] },
      { kind: "group", key: "size", label: "size", items: ["large", "medium", "small", "mini"] },
      { kind: "toggle", key: "plain", label: "plain" },
      { kind: "toggle", key: "round", label: "round" },
      { kind: "toggle", key: "square", label: "square" },
      { kind: "toggle", key: "disabled", label: "disabled" },
      { kind: "toggle", key: "loading", label: "loading" },
      { kind: "toggle", key: "block", label: "block" },
      { kind: "toggle", key: "customColor", label: "color" },
      { kind: "toggle", key: "customStyle", label: "custom-style" },
    ],
    createState: () => ({
      type: "primary",
      size: "medium",
      plain: false,
      round: false,
      square: false,
      disabled: false,
      loading: false,
      block: false,
      customColor: false,
      customStyle: false,
      activeKey: "",
      buttonTimer: 0,
    }),
    render: buildButtonPreview,
    toSourceState: (state) => ({
      type: state.type,
      size: state.size,
      plain: state.plain,
      round: state.round,
      square: state.square,
      disabled: state.disabled,
      loading: state.loading,
      block: state.block,
      customColor: state.customColor,
      customStyle: state.customStyle,
    }),
    cleanup: (state) => {
      stopTimer("buttonTimer", state);
    },
  },
  tag: {
    title: "Tag 标签",
    theme: "default",
    controls: [
      { kind: "group", key: "type", label: "type", items: ["default", "primary", "success", "warning", "danger", "info"] },
      { kind: "group", key: "size", label: "size", items: ["large", "medium", "small"] },
      { kind: "toggle", key: "plain", label: "plain" },
      { kind: "toggle", key: "round", label: "round" },
      { kind: "toggle", key: "mark", label: "mark" },
      { kind: "toggle", key: "closeable", label: "closeable" },
      { kind: "toggle", key: "useText", label: "text" },
      { kind: "toggle", key: "customColor", label: "color" },
      { kind: "toggle", key: "textColor", label: "text-color" },
      { kind: "toggle", key: "customStyle", label: "custom-style" },
    ],
    createState: () => ({
      type: "primary",
      size: "medium",
      plain: false,
      round: false,
      mark: false,
      closeable: true,
      useText: false,
      customColor: false,
      textColor: false,
      customStyle: false,
      visible: true,
      hint: "click：点击标签查看反馈",
    }),
    render: buildTagPreview,
    toSourceState: (state) => ({
      type: state.type,
      size: state.size,
      plain: state.plain,
      round: state.round,
      mark: state.mark,
      closeable: state.closeable,
      useText: state.useText,
      customColor: state.customColor,
      textColor: state.textColor,
      customStyle: state.customStyle,
      visible: state.visible,
    }),
  },
  toast: {
    title: "Toast 轻提示",
    theme: "default",
    controls: [
      { kind: "group", key: "type", label: "type", items: ["text", "success", "fail", "loading"] },
      { kind: "group", key: "position", label: "position", items: ["top", "center", "bottom"] },
      { kind: "toggle", key: "noDuration", label: "duration=0" },
      { kind: "toggle", key: "overlay", label: "overlay" },
      { kind: "toggle", key: "longMessage", label: "message" },
      { kind: "toggle", key: "customStyle", label: "custom-style" },
    ],
    createState: () => ({
      type: "success",
      position: "center",
      noDuration: false,
      overlay: false,
      longMessage: false,
      customStyle: false,
      visible: false,
      toastTimer: 0,
    }),
    render: buildToastPreview,
    toSourceState: (state) => ({
      type: state.type,
      position: state.position,
      noDuration: state.noDuration,
      overlay: state.overlay,
      longMessage: state.longMessage,
      customStyle: state.customStyle,
    }),
    cleanup: (state) => {
      stopTimer("toastTimer", state);
    },
  },
  loading: {
    title: "Loading 加载",
    theme: "default",
    controls: [
      { kind: "group", key: "type", label: "type", items: ["circular", "spinner"] },
      { kind: "group", key: "size", label: "size", items: ["20", "30", "40"] },
      { kind: "toggle", key: "color", label: "color" },
      { kind: "toggle", key: "text", label: "text" },
      { kind: "toggle", key: "textSize", label: "text-size" },
      { kind: "toggle", key: "textColor", label: "text-color" },
      { kind: "toggle", key: "vertical", label: "vertical" },
      { kind: "toggle", key: "customStyle", label: "custom-style" },
      { kind: "toggle", key: "slot", label: "slot" },
    ],
    createState: () => ({
      type: "circular",
      size: "30",
      color: false,
      text: true,
      textSize: false,
      textColor: false,
      vertical: false,
      customStyle: false,
      slot: false,
    }),
    render: buildLoadingPreview,
    toSourceState: (state) => ({
      type: state.type,
      size: state.size,
      color: state.color,
      text: state.text,
      textSize: state.textSize,
      textColor: state.textColor,
      vertical: state.vertical,
      customStyle: state.customStyle,
      slot: state.slot,
    }),
  },
  popup: {
    title: "Popup 弹出层",
    theme: "default",
    controls: [
      { kind: "group", key: "position", label: "position", items: ["top", "bottom", "left", "right", "center"] },
      { kind: "toggle", key: "round", label: "round" },
      { kind: "toggle", key: "closeable", label: "closeable" },
      { kind: "toggle", key: "closeOnOverlay", label: "close-on-click-overlay" },
      { kind: "toggle", key: "slow", label: "duration" },
      { kind: "toggle", key: "highZIndex", label: "z-index" },
      { kind: "toggle", key: "safeArea", label: "safe-area" },
      { kind: "toggle", key: "overlayStyleOn", label: "overlay-style" },
      { kind: "toggle", key: "customStyle", label: "custom-style" },
      {
        kind: "toggle",
        key: "useHeight",
        label: "height",
        when: (state) => ["top", "bottom"].includes(state.position),
      },
      {
        kind: "toggle",
        key: "useWidth",
        label: "width",
        when: (state) => ["left", "right"].includes(state.position),
      },
    ],
    createState: () => ({
      position: "bottom",
      round: true,
      closeable: true,
      closeOnOverlay: true,
      slow: false,
      highZIndex: false,
      safeArea: true,
      overlayStyleOn: false,
      customStyle: false,
      useHeight: false,
      useWidth: false,
      visible: false,
      hint: "open：点击 show 打开弹层",
    }),
    render: buildPopupPreview,
    toSourceState: (state) => ({
      position: state.position,
      round: state.round,
      closeable: state.closeable,
      closeOnOverlay: state.closeOnOverlay,
      slow: state.slow,
      highZIndex: state.highZIndex,
      safeArea: state.safeArea,
      overlayStyleOn: state.overlayStyleOn,
      customStyle: state.customStyle,
      useHeight: state.useHeight,
      useWidth: state.useWidth,
    }),
  },
  backtop: {
    title: "Backtop 返回顶部",
    theme: "default",
    controls: [
      { kind: "group", key: "positionMode", label: "mode", items: ["viewport", "container"] },
      { kind: "group", key: "offset", label: "offset", items: ["120", "200", "320"] },
      { kind: "group", key: "duration", label: "duration", items: ["0", "300", "600"] },
      { kind: "group", key: "right", label: "right", items: ["1rem", "2rem"] },
      { kind: "group", key: "bottom", label: "bottom", items: ["1rem", "2rem", "4rem"] },
      { kind: "toggle", key: "immediate", label: "immediate" },
      { kind: "toggle", key: "manualVisible", label: "visible" },
      {
        kind: "toggle",
        key: "visible",
        label: "visible=true",
        when: (state) => state.manualVisible,
      },
      { kind: "toggle", key: "prefix", label: "prefix" },
      { kind: "toggle", key: "suffix", label: "suffix" },
      { kind: "toggle", key: "customStyle", label: "custom-style" },
    ],
    createState: () => ({
      positionMode: "viewport",
      offset: "200",
      duration: "300",
      right: "1rem",
      bottom: "1rem",
      immediate: false,
      manualVisible: false,
      visible: true,
      prefix: false,
      suffix: false,
      customStyle: false,
      scrollTop: 0,
      stageEl: null,
      backtopFrame: 0,
    }),
    render: buildBacktopPreview,
    toSourceState: (state) => ({
      positionMode: state.positionMode,
      offset: Number(state.offset),
      duration: Number(state.duration),
      right: state.right,
      bottom: state.bottom,
      immediate: state.immediate,
      manualVisible: state.manualVisible,
      visible: state.visible,
      prefix: state.prefix,
      suffix: state.suffix,
      customStyle: state.customStyle,
    }),
    cleanup: (state) => {
      stopFrame("backtopFrame", state);
      state.stageEl = null;
    },
  },
  "navigation-bar": {
    title: "Navigation Bar 顶部导航栏",
    theme: "default",
    chromeless: true,
    controls: [
      { kind: "group", key: "titleAlign", label: "title-align", items: ["auto", "left", "center"] },
      { kind: "group", key: "actionMode", label: "actions", items: ["icon", "text", "none"] },
      { kind: "group", key: "tabStyle", label: "tab-style", items: ["pill", "underline"] },
      { kind: "toggle", key: "showBack", label: "show-back" },
      { kind: "toggle", key: "subtitle", label: "subtitle" },
      { kind: "toggle", key: "titleArrow", label: "title-arrow" },
      { kind: "toggle", key: "tabs", label: "tabs" },
      { kind: "toggle", key: "statusBar", label: "status-bar" },
      { kind: "toggle", key: "border", label: "border" },
    ],
    createState: () => ({
      title: "标题",
      titleAlign: "auto",
      actionMode: "icon",
      tabStyle: "pill",
      showBack: false,
      subtitle: true,
      titleArrow: false,
      tabs: false,
      statusBar: true,
      border: false,
      activeTab: "selected",
      hint: "状态栏高度由宿主系统状态栏占位填充",
    }),
    render: buildNavigationBarPreview,
    toSourceState: (state) => ({
      title: state.title,
      titleAlign: state.titleAlign,
      actionMode: state.actionMode,
      tabStyle: state.tabStyle,
      showBack: state.showBack,
      subtitle: state.subtitle,
      titleArrow: state.titleArrow,
      tabs: state.tabs,
      statusBar: state.statusBar,
      border: state.border,
      activeTab: state.activeTab,
    }),
  },
  radio: {
    title: "Radio 单选框",
    theme: "default",
    controls: [
      { kind: "group", key: "shape", label: "shape", items: ["round", "square"] },
      { kind: "group", key: "direction", label: "direction", items: ["vertical", "horizontal"] },
      { kind: "toggle", key: "disabled", label: "disabled" },
      { kind: "toggle", key: "labelLeft", label: "label-position=left" },
      { kind: "toggle", key: "checkedColor", label: "checked-color" },
      { kind: "toggle", key: "customStyle", label: "custom-style" },
    ],
    createState: () => ({
      shape: "round",
      direction: "vertical",
      disabled: false,
      labelLeft: false,
      checkedColor: false,
      customStyle: false,
      activeName: "a",
      hint: "change：当前选中 a",
    }),
    render: buildRadioPreview,
    toSourceState: (state) => ({
      shape: state.shape,
      direction: state.direction,
      disabled: state.disabled,
      labelLeft: state.labelLeft,
      checkedColor: state.checkedColor,
      customStyle: state.customStyle,
      activeName: state.activeName,
    }),
  },
  checkbox: {
    title: "Checkbox 复选框",
    theme: "default",
    controls: [
      { kind: "group", key: "direction", label: "direction", items: ["vertical", "horizontal"] },
      { kind: "toggle", key: "disabled", label: "disabled" },
      { kind: "toggle", key: "labelLeft", label: "label-position=left" },
      { kind: "toggle", key: "checkedColor", label: "checked-color" },
      { kind: "toggle", key: "customStyle", label: "custom-style" },
    ],
    createState: () => ({
      direction: "vertical",
      disabled: false,
      labelLeft: false,
      checkedColor: false,
      customStyle: false,
      selectedNames: ["a"],
      hint: "change：当前选中 [a]",
    }),
    render: buildCheckboxPreview,
    toSourceState: (state) => ({
      direction: state.direction,
      disabled: state.disabled,
      labelLeft: state.labelLeft,
      checkedColor: state.checkedColor,
      customStyle: state.customStyle,
      selectedNames: [...state.selectedNames],
    }),
  },
  switch: {
    title: "Switch 开关选择器",
    theme: "default",
    controls: [
      { kind: "group", key: "size", label: "size", items: ["small", "medium", "large"] },
      { kind: "toggle", key: "disabled", label: "disabled" },
      { kind: "toggle", key: "loading", label: "loading" },
      { kind: "toggle", key: "activeColor", label: "active-color" },
      { kind: "toggle", key: "inactiveColor", label: "inactive-color" },
      { kind: "toggle", key: "customStyle", label: "custom-style" },
    ],
    createState: () => ({
      size: "medium",
      disabled: false,
      loading: false,
      activeColor: false,
      inactiveColor: false,
      customStyle: false,
      checked: true,
      hint: "change：当前 打开",
    }),
    render: buildSwitchPreview,
    toSourceState: (state) => ({
      size: state.size,
      disabled: state.disabled,
      loading: state.loading,
      activeColor: state.activeColor,
      inactiveColor: state.inactiveColor,
      customStyle: state.customStyle,
      checked: state.checked,
    }),
  },
};
