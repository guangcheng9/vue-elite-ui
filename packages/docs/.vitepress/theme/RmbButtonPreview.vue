<template>
  <section class="rmb-preview">
    <div class="rmb-preview__menu">
      <p class="rmb-preview__eyebrow">荣煤宝组件</p>
      <h2>Button 按钮</h2>
      <p class="rmb-preview__desc">
        这里展示的是基于 <code>EliButton</code> 封装后的荣煤宝按钮预设，使用时直接传
        <code>variant</code> 即可。
      </p>

      <div class="rmb-preview__nav">
        <button
          v-for="item in menuItems"
          :key="item.key"
          class="rmb-preview__nav-item"
          :class="{ 'is-active': activeKey === item.key }"
          type="button"
          @click="activeKey = item.key"
        >
          <span>{{ item.label }}</span>
          <small>{{ item.note }}</small>
        </button>
      </div>
    </div>

    <div class="phone-preview__device rmb-preview__device">
      <div class="phone-preview__side phone-preview__side--left" />
      <div class="phone-preview__side phone-preview__side--right" />
      <div class="phone-preview__screen rmb-preview__screen">
        <div class="phone-preview__notch"><span /></div>
        <div class="phone-preview__status">
          <span>9:41</span>
          <span class="phone-preview__status-icons"><i /><i /><b /></span>
        </div>
        <div class="phone-preview__appbar">
          <span class="phone-preview__back">‹</span>
          <span>{{ current.label }}</span>
          <span class="phone-preview__more">•••</span>
        </div>
        <div class="rmb-preview__body">
          <template v-if="activeKey === 'main'">
            <section class="rmb-preview__section">
              <h3>主要按钮</h3>
              <div class="rmb-preview__stack">
                <EliRmbButton variant="primary" block>强按钮</EliRmbButton>
                <EliRmbButton variant="primary-solid" block>强按钮</EliRmbButton>
                <EliRmbButton variant="secondary" block>次按钮</EliRmbButton>
              </div>
            </section>
          </template>

          <template v-else-if="activeKey === 'text'">
            <section class="rmb-preview__section">
              <h3>文字按钮</h3>
              <div class="rmb-preview__text-demo">
                <EliRmbButton variant="text">文字按钮</EliRmbButton>
              </div>
            </section>
          </template>

          <template v-else-if="activeKey === 'group'">
            <section class="rmb-preview__section">
              <h3>组合按钮</h3>
              <div class="rmb-preview__stack">
                <div class="rmb-preview__inline rmb-preview__inline--attached">
                  <EliRmbButton variant="group-left">次按钮</EliRmbButton>
                  <EliRmbButton variant="group-right">主按钮</EliRmbButton>
                </div>

                <div class="rmb-preview__inline rmb-preview__inline--center">
                  <EliRmbButton
                    variant="secondary"
                    size="small"
                    :custom-style="{ width: '6rem', borderRadius: '1.4375rem' }"
                  >
                    次按钮
                  </EliRmbButton>
                  <EliRmbButton
                    variant="secondary"
                    size="small"
                    :custom-style="{
                      width: '6rem',
                      borderRadius: '1.4375rem',
                      '--eli-rmb-button-border': '#D81F06',
                      '--eli-rmb-button-color': '#D81F06',
                    }"
                  >
                    次按钮
                  </EliRmbButton>
                </div>

                <EliRmbButton variant="primary" disabled block>禁用按钮</EliRmbButton>
              </div>
            </section>
          </template>

          <template v-else-if="activeKey === 'footerPrimary'">
            <section class="rmb-preview__section rmb-preview__section--footer">
              <h3>吸底按钮</h3>
              <div class="rmb-preview__dock-card rmb-preview__dock-card--fixed">
                <div class="rmb-preview__footer-primary-button">
                  <EliRmbButton variant="footer">吸底按钮</EliRmbButton>
                </div>
                <div class="rmb-preview__home-indicator" />
              </div>
            </section>
          </template>

          <template v-else-if="activeKey === 'override'">
            <section class="rmb-preview__section">
              <h3>样式覆盖</h3>
              <div class="rmb-preview__stack">
                <EliRmbButton
                  variant="primary"
                  block
                  :custom-style="{
                    '--eli-rmb-button-radius': '0.75rem',
                    '--eli-rmb-button-bg': 'linear-gradient(90deg, #f97316 0%, #ef4444 100%)',
                  }"
                >
                  覆盖预设样式
                </EliRmbButton>
                <EliRmbButton
                  variant="secondary"
                  block
                  :button-props="{ color: '#D81F06' }"
                  :custom-style="{ '--eli-rmb-button-border': '#D81F06', '--eli-rmb-button-color': '#D81F06' }"
                >
                  覆盖参数和样式
                </EliRmbButton>
              </div>
            </section>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from "vue";
import { EliRmbButton } from "vue-elite-ui";

const menuItems = [
  { key: "main", label: "主要按钮", note: "预设主次按钮" },
  { key: "text", label: "文字按钮", note: "轻量文本操作" },
  { key: "group", label: "组合按钮", note: "左右拼接按钮" },
  { key: "footerPrimary", label: "吸底按钮", note: "底部主操作" },
  { key: "override", label: "样式覆盖", note: "覆盖参数和变量" },
];

const activeKey = ref("main");

const current = computed(
  () => menuItems.find((item) => item.key === activeKey.value) || menuItems[0],
);
</script>

<style scoped>
.rmb-preview {
  display: grid;
  grid-template-columns: minmax(220px, 260px) minmax(0, 1fr);
  gap: 28px;
  align-items: start;
  margin: 24px 0 36px;
  padding: 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 20px;
  background:
    radial-gradient(circle at top left, rgba(245, 154, 52, 0.1), transparent 34%),
    var(--vp-c-bg-soft);
}

.rmb-preview__eyebrow {
  margin: 0 0 8px;
  color: #e24b1d;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.rmb-preview__menu h2 {
  margin: 0 0 8px;
  border-top: 0;
  padding-top: 0;
  font-size: 24px;
}

.rmb-preview__desc {
  margin: 0 0 18px;
  color: var(--vp-c-text-2);
  line-height: 1.7;
}

.rmb-preview__desc code {
  font-size: 0.92em;
}

.rmb-preview__nav {
  display: grid;
  gap: 10px;
}

.rmb-preview__nav-item {
  display: grid;
  gap: 4px;
  padding: 12px 14px;
  border: 1px solid #ead9d2;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.9);
  color: #5d5d5d;
  text-align: left;
  cursor: pointer;
}

.rmb-preview__nav-item span {
  font-size: 14px;
  font-weight: 700;
}

.rmb-preview__nav-item small {
  color: #9a8f89;
  font-size: 12px;
}

.rmb-preview__nav-item.is-active {
  border-color: #f1644b;
  background: #fff7f4;
  color: #e24b1d;
}

.rmb-preview__device {
  justify-self: center;
}

.rmb-preview__screen {
  min-height: 100%;
  background:
    linear-gradient(180deg, rgba(255, 247, 244, 0.96), rgba(246, 243, 240, 0.98) 22%, #f6f3f0);
}

.rmb-preview__body {
  position: relative;
  min-height: calc(100% - 5.4rem);
  padding: 1rem 0.8533rem 0.8533rem;
}

.rmb-preview__section {
  display: grid;
  gap: 14px;
}

.rmb-preview__section h3 {
  margin: 0;
  color: #262626;
  font-size: 22px;
  font-weight: 700;
}

.rmb-preview__stack {
  display: grid;
  gap: 14px;
}

.rmb-preview__inline {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.rmb-preview__inline--attached {
  gap: 0;
}

.rmb-preview__inline--center {
  justify-content: center;
}

.rmb-preview__text-demo {
  display: flex;
  justify-content: center;
}

.rmb-preview__section--footer {
  min-height: 100%;
  padding-top: 18px;
}

.rmb-preview__dock-card {
  display: grid;
  gap: 18px;
  padding: 12px 16px 8px;
  border: 1px solid #efefef;
  background: #ffffff;
}

.rmb-preview__dock-card--fixed {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 6.5rem;
  padding: 0 0 0.5rem;
  border: 0;
  box-shadow: 0 0 0.375rem 0.0625rem #00000017;
}

.rmb-preview__footer-primary-button {
  width: 8.2667rem;
  margin: 0.75rem auto 0;
}

.rmb-preview__home-indicator {
  width: 4.25rem;
  height: 0.25rem;
  margin: 0 auto;
  border-radius: 999px;
  background: #111111;
}

@media (max-width: 820px) {
  .rmb-preview {
    grid-template-columns: 1fr;
    padding: 18px;
  }

  .rmb-preview__device {
    width: min(100%, 375px);
    height: auto;
    aspect-ratio: 375 / 812;
  }
}
</style>
