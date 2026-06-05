<template>
  <PreviewEngine
    :preview-id="type"
    :title="title"
    :description="description"
  />
</template>

<script setup>
import PreviewEngine from "./PreviewEngine.vue";

defineProps({
  title: { type: String, default: "" },
  description: {
    type: String,
    default: "模拟移动端页面中的组件展示效果。",
  },
  type: { type: String, required: true },
});
</script>
