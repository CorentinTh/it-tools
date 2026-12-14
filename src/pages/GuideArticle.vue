<script setup lang="ts">
import { computed } from 'vue';
import { useHead } from '@vueuse/head';
import { useRoute } from 'vue-router';
import { guides } from '@/content/guides';
import NotFound from './404.page.vue';
const route = useRoute();
const guide = computed(() => guides.find((item) => item.slug === route.params.slug));
useHead(() =>
  guide.value
    ? { title: `${guide.value.title} | WowToolbar`, meta: [{ name: 'description', content: guide.value.description }] }
    : { title: 'Guide not found | WowToolbar' },
);
</script>
<template>
  <main v-if="guide" class="article-page">
    <RouterLink to="/guides" class="back">← All guides</RouterLink>
    <p class="eyebrow">DEVELOPER GUIDE / {{ guide.updated }}</p>
    <h1>{{ guide.title }}</h1>
    <p class="lede">{{ guide.description }}</p>
    <section v-for="section in guide.sections" :key="section.heading">
      <h2>{{ section.heading }}</h2>
      <p>{{ section.body }}</p>
    </section>
    <RouterLink class="tool-cta" :to="guide.toolPath">Open the related WowToolbar tool</RouterLink>
  </main>
  <NotFound v-else />
</template>
<style scoped lang="less">
.article-page {
  width: min(760px, calc(100% - 32px));
  margin: 50px auto 80px;
}
.back {
  color: #8ca0a6;
}
.eyebrow {
  margin-top: 42px;
  color: #46f0b4;
  font:
    12px ui-monospace,
    monospace;
  letter-spacing: 0.08em;
}
h1 {
  color: #eafff8;
  font-size: clamp(34px, 6vw, 64px);
  line-height: 1.05;
  letter-spacing: -0.04em;
}
.lede {
  color: #9bb0b4;
  font-size: 20px;
  line-height: 1.6;
}
section {
  margin-top: 36px;
}
h2 {
  color: #eafff8;
}
section p {
  color: #b5c5c7;
  font-size: 17px;
  line-height: 1.8;
}
.tool-cta {
  display: inline-block;
  margin-top: 30px;
  padding: 14px 18px;
  background: #46f0b4;
  color: #071014;
  font-weight: 700;
  text-decoration: none;
  border-radius: 6px;
}
</style>
