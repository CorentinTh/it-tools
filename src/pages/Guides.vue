<script setup lang="ts">
import { useHead } from '@vueuse/head';
import { guides } from '@/content/guides';
useHead({
  title: 'Developer Guides - WowToolbar',
  meta: [{ name: 'description', content: 'Practical developer guides for JSON, Base64, JWT, timestamps, and TOTP.' }],
});
</script>
<template>
  <main class="guides-page">
    <p class="eyebrow">WOWTOOLBAR / GUIDES</p>
    <h1>Practical guides for everyday developer tasks.</h1>
    <p class="lede">Short explanations that lead directly to a free browser tool.</p>
    <div class="guide-list">
      <article v-for="guide in guides" :key="guide.slug">
        <p class="date">UPDATED {{ guide.updated }}</p>
        <h2>
          <RouterLink :to="`/guides/${guide.slug}`">{{ guide.title }}</RouterLink>
        </h2>
        <p>{{ guide.description }}</p>
        <RouterLink class="tool-link" :to="guide.toolPath">Open the tool</RouterLink>
      </article>
    </div>
  </main>
</template>
<style scoped lang="less">
.guides-page {
  width: min(960px, calc(100% - 32px));
  margin: 50px auto 80px;
}
.eyebrow,
.date {
  color: #46f0b4;
  font:
    12px ui-monospace,
    monospace;
  letter-spacing: 0.08em;
}
h1 {
  max-width: 760px;
  color: #eafff8;
  font-size: clamp(32px, 6vw, 62px);
  line-height: 1.05;
  letter-spacing: -0.04em;
}
.lede {
  color: #8ca0a6;
  font-size: 18px;
}
.guide-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-top: 36px;
}
article {
  padding: 24px;
  border: 1px solid #294139;
  background: #0e191d;
  border-radius: 10px;
}
h2 {
  margin: 8px 0;
  font-size: 22px;
}
h2 a {
  color: #eafff8;
  text-decoration: none;
}
article > p:not(.date) {
  color: #9bb0b4;
  line-height: 1.6;
}
.tool-link {
  color: #46f0b4;
}
@media (max-width: 700px) {
  .guide-list {
    grid-template-columns: 1fr;
  }
}
</style>
