function createSvgDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}

export const RMB_BACKTOP_VARIANTS = ["icon", "label"];

export const RMB_BACKTOP_PRESETS = {
  icon: {
    image: createSvgDataUri(`
      <svg width="80" height="80" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
        <circle cx="40" cy="40" r="39" fill="#F4F4F4" stroke="#D9D9D9" stroke-width="2"/>
        <path d="M24 18H56" stroke="#666666" stroke-width="4" stroke-linecap="round"/>
        <path d="M40 53V29" stroke="#666666" stroke-width="4" stroke-linecap="round"/>
        <path d="M29 40L40 29L51 40" fill="none" stroke="#666666" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `),
    imageAlt: "返回顶部",
  },
  label: {
    image: createSvgDataUri(`
      <svg width="80" height="80" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
        <circle cx="40" cy="40" r="39" fill="#F4F4F4" stroke="#D9D9D9" stroke-width="2"/>
        <path d="M24 18H56" stroke="#666666" stroke-width="4" stroke-linecap="round"/>
        <path d="M40 45V23" stroke="#666666" stroke-width="4" stroke-linecap="round"/>
        <path d="M29 34L40 23L51 34" fill="none" stroke="#666666" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <text x="40" y="66" text-anchor="middle" font-size="22" fill="#666666" font-family="PingFang SC, Microsoft YaHei, sans-serif">顶部</text>
      </svg>
    `),
    imageAlt: "回到顶部",
  },
};
