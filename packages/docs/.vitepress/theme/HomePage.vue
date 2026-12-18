<script setup>
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

const { theme } = useData()

const activePreview = ref('Button')
const componentItems = [
  { name: 'Button', label: '按钮', kind: '基础', tone: 'blue' },
  { name: 'Input', label: '输入框', kind: '表单', tone: 'cyan' },
  { name: 'Calendar', label: '日历', kind: '数据', tone: 'violet' },
  { name: 'Dialog', label: '对话框', kind: '反馈', tone: 'pink' },
]

const currentComponent = computed(() => componentItems.find((item) => item.name === activePreview.value) || componentItems[0])

const featureItems = [
  { icon: '◈', title: 'Vue 3 驱动', details: '基于 Composition API，提供极致的开发体验和完整的类型推导', accent: 'blue' },
  { icon: '⌘', title: '按需引入', details: '支持全局注册和 ES module 按需导入，适合 Vite、Vue Web 和 Capacitor 项目', accent: 'cyan' },
  { icon: '✦', title: '主题定制', details: '基于 CSS 变量的主题系统，内置深色模式，轻松定制品牌风格', accent: 'violet' },
  { icon: '⚙', title: '全局配置', details: '提供全局配置系统，一次设置所有组件默认值，统一控制组件行为', accent: 'pink' },
  { icon: '▣', title: '多端适配', details: '完美适配 H5、微信、Capacitor、App 等多端环境，一套代码多端运行', accent: 'blue' },
  { icon: '✓', title: '质量保障', details: '完善的文档和示例，严格的代码规范，持续的版本迭代和维护', accent: 'cyan' },
]

const quickLinks = [
  { index: '01', title: '快速开始', desc: '三分钟完成安装并运行第一个组件', link: '/guide/quickstart', arrow: '↗' },
  { index: '02', title: '组件索引', desc: '浏览基础、反馈与荣煤宝组件族', link: '/components/button', arrow: '↗' },
  { index: '03', title: '主题定制', desc: '用 CSS 变量定义属于你的产品风格', link: '/guide/theme', arrow: '↗' },
]
</script>

<template>
  <main class="elite-home">
    <div class="elite-home__ambient elite-home__ambient--one"></div>
    <div class="elite-home__ambient elite-home__ambient--two"></div>
    <div class="elite-home__grid"></div>

    <header class="elite-nav elite-shell">
      <a class="elite-brand" href="/" aria-label="vue-elite-ui 首页">
        <span class="elite-brand__mark"><img src="/logo.svg" alt="" /></span>
        <span>
          <strong>vue-elite-ui</strong>
          <small>精致的 Vue 组件库</small>
        </span>
      </a>
      <nav class="elite-nav__links" aria-label="主导航">
        <a href="/guide/">指南 <span>Guide</span></a>
        <a href="/components/button">组件 <span>Components</span></a>
        <a href="/guide/theme">主题 <span>Theme</span></a>
        <a href="/guide/rules">规范 <span>Rules</span></a>
      </nav>
      <div class="elite-nav__actions">
        <span class="elite-version">{{ theme.releaseVersion }}</span>
        <a class="elite-github" href="https://github.com/guangcheng9/vue-elite-ui" target="_blank" rel="noreferrer">GitHub <span>↗</span></a>
      </div>
    </header>

    <section class="elite-hero elite-shell">
      <div class="elite-hero__copy">
        <div class="elite-kicker"><span class="elite-kicker__dot"></span> VUE 3 · TYPESCRIPT · MOBILE READY</div>
        <h1>为界面，<br /><em>注入更多可能</em></h1>
        <p>精心打磨的 Vue 组件，让构建体验与产品质感同步升级。<br />从可靠的基础组件，到完整的移动端体验。</p>
        <div class="elite-hero__actions">
          <a class="elite-button elite-button--primary" href="/guide/">快速开始 <span>→</span></a>
          <a class="elite-button elite-button--glass" href="/components/button">浏览组件 <span>↗</span></a>
        </div>
        <div class="elite-hero__meta">
          <span><i></i> MIT License</span><span><i></i> Vue 3.4+</span><span><i></i> Tree-shakable</span>
        </div>
      </div>

      <div class="elite-hero__visual" aria-label="组件预览">
        <div class="elite-orbit elite-orbit--one"></div><div class="elite-orbit elite-orbit--two"></div>
        <span class="elite-float elite-float--one">&lt;/&gt;</span><span class="elite-float elite-float--two">✦</span><span class="elite-float elite-float--three">◌</span>
        <div class="elite-console">
          <div class="elite-console__topbar"><span class="elite-window-dots"><i></i><i></i><i></i></span><span>component-playground.vue</span><b>LIVE</b></div>
          <div class="elite-console__body">
            <div class="elite-console__code"><div><span>01</span> <b>&lt;script setup&gt;</b></div><div><span>02</span> <em>import</em> { ref } <em>from</em> <strong>'vue'</strong></div><div><span>03</span></div><div><span>04</span> <b>&lt;/script&gt;</b></div><div><span>05</span></div><div><span>06</span> <b>&lt;template&gt;</b></div><div><span>07</span>&emsp;&lt;EButton <em>type</em>=<strong>"primary"</strong>&gt;</div><div><span>08</span>&emsp;&emsp;Hello, Elite UI</div><div><span>09</span>&emsp;&lt;/EButton&gt;</div></div>
            <div class="elite-console__preview"><div class="elite-preview__label">COMPONENT PREVIEW</div><div class="elite-preview__buttons"><button class="preview-button preview-button--primary">Primary</button><button class="preview-button">Default</button></div><div class="preview-input">Input placeholder <span>⌕</span></div><div class="preview-select">Select option <span>⌄</span></div><div class="elite-preview__status"><i></i> Rendered in 12ms</div></div>
          </div>
        </div>
        <div class="elite-glass-chip elite-glass-chip--left"><span>◈</span><div><small>COMPONENTS</small><strong>30+ Ready to use</strong></div></div>
        <div class="elite-glass-chip elite-glass-chip--right"><span>✓</span><div><small>TYPE SAFE</small><strong>Fully typed API</strong></div></div>
      </div>
    </section>

    <section class="elite-marquee" aria-label="能力标签"><div class="elite-marquee__track"><span>COMPONENT SYSTEM</span><i>✦</i><span>DESIGN TOKENS</span><i>✦</i><span>MOBILE READY</span><i>✦</i><span>OPEN SOURCE</span><i>✦</i><span>COMPONENT SYSTEM</span><i>✦</i><span>DESIGN TOKENS</span><i>✦</i></div></section>

    <section class="elite-showcase elite-shell">
      <div class="elite-section-heading"><div><span class="elite-eyebrow">01 / COMPONENT PLAYGROUND</span><h2>即看即用的<br /><em>组件体验</em></h2></div><p>不用猜，不用想象。<br />在真实交互里感受每一个细节。</p></div>
      <div class="elite-showcase__panel">
        <div class="elite-showcase__sidebar"><span class="elite-side-label">COMPONENTS</span><button v-for="item in componentItems" :key="item.name" :class="['elite-component-tab', { 'is-active': activePreview === item.name } ]" @click="activePreview = item.name"><span class="elite-tab-icon" :class="`is-${item.tone}`">{{ item.name.slice(0, 1) }}</span><span><b>{{ item.name }}</b><small>{{ item.label }}</small></span><i>↗</i></button><a class="elite-side-link" href="/components/button">View all components <span>→</span></a></div>
        <div class="elite-showcase__stage"><div class="elite-stage__top"><div><span class="elite-eyebrow">LIVE PREVIEW / {{ currentComponent.name }}</span><h3>{{ currentComponent.name }} <small>{{ currentComponent.label }}</small></h3></div><span class="elite-status"><i></i> Interactive</span></div><div class="elite-demo-card" :class="`demo-${currentComponent.tone}`"><div class="elite-demo-card__shine"></div><div class="demo-header"><span class="demo-badge">{{ currentComponent.kind }}组件</span><span class="demo-menu">•••</span></div><div v-if="activePreview === 'Button'" class="demo-content demo-content--buttons"><button class="demo-btn demo-btn--primary">主要按钮</button><button class="demo-btn demo-btn--secondary">次要按钮</button><button class="demo-btn demo-btn--ghost">幽灵按钮</button><div class="demo-divider"></div><span class="demo-caption">Hover to explore interaction</span></div><div v-else-if="activePreview === 'Input'" class="demo-content"><label>项目名称</label><div class="demo-input">vue-elite-ui <span>⌕</span></div><label>组件描述</label><div class="demo-input demo-input--muted">输入一段描述...</div><span class="demo-caption">Focus state is built in</span></div><div v-else-if="activePreview === 'Calendar'" class="demo-content"><div class="calendar-head"><b>December 2026</b><span>‹&emsp;›</span></div><div class="calendar-grid"><b v-for="day in ['M','T','W','T','F','S','S']" :key="day">{{ day }}</b><span v-for="day in 30" :key="day" :class="{ 'is-today': day === 17 }">{{ day }}</span></div><span class="demo-caption">Flexible date selection</span></div><div v-else class="demo-content demo-content--dialog"><div class="dialog-window"><span class="dialog-icon">✦</span><b>确认发布组件？</b><p>新版本将同步到文档站。</p><div><button class="demo-btn demo-btn--secondary">取消</button><button class="demo-btn demo-btn--primary">确认</button></div></div></div></div><div class="elite-stage__footer"><span>Vue 3 compatible</span><span>TypeScript ready</span><span>Accessible by default</span></div></div>
      </div>
    </section>

    <section class="elite-quick elite-shell"><div class="elite-section-heading elite-section-heading--compact"><div><span class="elite-eyebrow">02 / START BUILDING</span><h2>从第一行代码<br /><em>开始创造</em></h2></div><p>清晰的文档，真实的示例，<br />让上手不再需要额外学习成本。</p></div><div class="elite-quick__grid"><a v-for="item in quickLinks" :key="item.index" class="elite-quick-card" :href="item.link"><span class="elite-quick-card__index">{{ item.index }}</span><div><h3>{{ item.title }} <span>{{ item.arrow }}</span></h3><p>{{ item.desc }}</p></div><span class="elite-quick-card__line"></span></a></div></section>

    <section class="elite-features elite-shell"><div class="elite-section-heading"><div><span class="elite-eyebrow">03 / WHY ELITE UI</span><h2>一套系统，<br /><em>多种可能</em></h2></div><p>由细节定义品质。<br />为每一次构建留下更多从容。</p></div><div class="elite-feature-grid"><article v-for="feature in featureItems" :key="feature.title" class="elite-feature-card" :class="`feature-${feature.accent}`"><div class="elite-feature-card__icon">{{ feature.icon }}</div><div><h3>{{ feature.title }}</h3><p>{{ feature.details }}</p></div><span class="elite-feature-card__arrow">↗</span></article></div></section>

    <section class="elite-cta elite-shell"><div class="elite-cta__glow"></div><div class="elite-cta__content"><span class="elite-eyebrow">READY WHEN YOU ARE</span><h2>让下一次构建，<br /><em>从容而漂亮。</em></h2><p>从一个按钮开始，构建属于你的完整体验。</p><a class="elite-button elite-button--light" href="/guide/">开始使用 <span>→</span></a></div><div class="elite-cta__orb"><span><img src="/logo.svg" alt="Vue Elite UI" style="display: block; width: 8rem; height: 8rem;" /></span><i></i><i></i><i></i></div></section>

    <footer class="elite-footer elite-shell"><div class="elite-footer__brand"><a class="elite-brand" href="/"><span class="elite-brand__mark"><img src="/logo.svg" alt="" /></span><span><strong>vue-elite-ui</strong><small>精致的 Vue Web 组件库</small></span></a><p>基于 MIT 许可发布<br />Copyright © 2024-present vue-elite-ui</p></div><div class="elite-footer__links"><div><b>EXPLORE</b><a href="/guide/">指南</a><a href="/components/button">组件</a><a href="/guide/theme">主题定制</a></div><div><b>COMMUNITY</b><a href="https://github.com/guangcheng9/vue-elite-ui" target="_blank" rel="noreferrer">GitHub ↗</a><a href="/docs/">更新日志</a><a href="/guide/rules">项目规则</a></div></div><div class="elite-footer__back"><a href="#top" aria-label="回到顶部">↑<small>BACK TO TOP</small></a></div></footer>
  </main>
</template>
