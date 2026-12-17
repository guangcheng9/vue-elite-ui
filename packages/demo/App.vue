<script setup>
import logoUrl from "../docs/public/logo.svg";
</script>

<template>
  <main class="demo-shell">
    <header class="demo-brand">
      <img :src="logoUrl" alt="Vue Elite UI" class="demo-brand__logo" />
      <h1>vue-elite-ui</h1>
    </header>
    <p>精致的 Vue 3 Web 组件库</p>
    <section class="demo-section">
      <h2>Button</h2>
      <div class="demo-row">
        <eli-button>默认按钮</eli-button>
        <eli-button type="primary">主要按钮</eli-button>
        <eli-button type="success">成功按钮</eli-button>
        <eli-button type="warning">警告按钮</eli-button>
        <eli-button type="danger">危险按钮</eli-button>
      </div>
    </section>
    <section class="demo-section">
      <h2>Tag</h2>
      <div class="demo-row">
        <eli-tag>默认标签</eli-tag>
        <eli-tag type="primary">主要标签</eli-tag>
        <eli-tag type="success">成功标签</eli-tag>
        <eli-tag type="warning">警告标签</eli-tag>
      </div>
    </section>
    <section class="demo-section">
      <h2>Loading</h2>
      <div class="demo-row">
        <eli-loading />
        <eli-loading text="加载中" />
      </div>
    </section>
    <section class="demo-section">
      <h2>Navigation Bar</h2>
      <div class="demo-phone">
        <eli-navigation-bar
          title="标题"
          subtitle="说明文字"
          title-align="left"
          :actions="['star-1', 'star-2', 'star-3']"
        />
        <eli-navigation-bar
          title="标题"
          title-arrow
          show-back
          :actions="[{ type: 'text', text: '编辑', key: 'edit' }]"
        />
        <eli-navigation-bar
          title="标题"
          show-back
          :tabs="['已选', '未选', '未选', '未选', '未选', '未选']"
          active-tab="已选"
        />
      </div>
    </section>
    <section class="demo-section">
      <h2>荣煤宝组件 / RMB Button</h2>
      <div class="demo-column">
        <eli-rmb-button type="primary">强按钮</eli-rmb-button>
        <eli-rmb-button type="primary" plain>弱按钮</eli-rmb-button>
        <eli-rmb-button>次按钮</eli-rmb-button>
        <div class="demo-row">
          <eli-rmb-button text>次按钮</eli-rmb-button>
          <eli-rmb-button text type="primary">主按钮</eli-rmb-button>
        </div>
      </div>
    </section>
  </main>
</template>

<style>
body {
  margin: 0;
  background: #f7f8fb;
  color: #1f2430;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
    sans-serif;
}

.demo-shell {
  width: min(60rem, calc(100% - 3rem));
  margin: 0 auto;
  padding: 3rem 0;
}

.demo-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.demo-brand__logo {
  width: 3rem;
  height: 3rem;
  flex-shrink: 0;
}

.demo-shell h1 {
  margin: 0;
  font-size: 2.5rem;
}

.demo-shell p {
  margin: 0.5rem 0 2rem;
  color: #5f6675;
}

.demo-section {
  margin-bottom: 1.5rem;
  padding: 1.5rem;
  border: 1px solid #e6e8ef;
  border-radius: 0.5rem;
  background: #ffffff;
}

.demo-section h2 {
  margin: 0 0 1rem;
  font-size: 1.25rem;
}

.demo-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.demo-column {
  display: grid;
  gap: 0.75rem;
  max-width: 20rem;
}

.demo-phone {
  display: grid;
  gap: 1rem;
  width: min(25rem, 100%);
  overflow: hidden;
  border: 1px solid #e6e8ef;
  border-radius: 0.5rem;
  background: #f2f2f2;
}
</style>
