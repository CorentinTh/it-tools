<script lang="ts" setup>
import guides from '@/content/tool-guides.json';

type Guide = {
  seoTitle: string;
  seoDescription: string;
  intro: string;
  howTo: string[];
  example: { title: string; input: string; output: string };
  useCases: string[];
  privacy: string;
  faq: { question: string; answer: string }[];
};

const props = defineProps<{ path: string }>();
const guide = computed(() => (guides as Record<string, Guide>)[props.path]);
</script>

<template>
  <section v-if="guide" class="tool-guide" aria-label="Tool guide">
    <div class="guide-intro">
      <p class="guide-kicker">QUICK GUIDE_</p>
      <h2>About this tool</h2>
      <p>{{ guide.intro }}</p>
    </div>

    <div class="guide-grid">
      <article>
        <h2>How to use it</h2>
        <ol>
          <li v-for="step in guide.howTo" :key="step">{{ step }}</li>
        </ol>
      </article>

      <article>
        <h2>{{ guide.example.title }}</h2>
        <dl class="example">
          <div>
            <dt>Input</dt>
            <dd>
              <code>{{ guide.example.input }}</code>
            </dd>
          </div>
          <div>
            <dt>Result</dt>
            <dd>
              <code>{{ guide.example.output }}</code>
            </dd>
          </div>
        </dl>
      </article>

      <article>
        <h2>Common uses</h2>
        <ul>
          <li v-for="useCase in guide.useCases" :key="useCase">{{ useCase }}</li>
        </ul>
      </article>

      <article>
        <h2>Privacy</h2>
        <p>{{ guide.privacy }}</p>
      </article>
    </div>

    <div class="faq">
      <h2>Frequently asked questions</h2>
      <details v-for="item in guide.faq" :key="item.question">
        <summary>{{ item.question }}</summary>
        <p>{{ item.answer }}</p>
      </details>
    </div>
  </section>
</template>

<style lang="less" scoped>
.tool-guide {
  width: min(100%, 960px);
  margin: 56px auto 0;
  padding: 32px;
  box-sizing: border-box;
  color: var(--n-text-color);
  background: color-mix(in srgb, var(--n-color) 88%, transparent);
  border: 1px solid rgba(84, 245, 196, 0.2);
  border-radius: 14px;

  h2 {
    margin: 0 0 12px;
    font-size: 20px;
    line-height: 1.35;
  }

  p,
  li,
  dd {
    line-height: 1.7;
    opacity: 0.82;
  }
}

.guide-intro {
  max-width: 760px;

  .guide-kicker {
    margin: 0 0 8px;
    color: #37e6b0;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 13px;
    letter-spacing: 0.08em;
    opacity: 1;
  }
}

.guide-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-top: 24px;

  article {
    padding: 20px;
    border: 1px solid rgba(137, 178, 168, 0.18);
    border-radius: 10px;
  }

  ol,
  ul {
    margin: 0;
    padding-left: 20px;
  }
}

.example {
  display: grid;
  gap: 14px;
  margin: 0;

  dt {
    margin-bottom: 5px;
    color: #37e6b0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  dd {
    margin: 0;
  }

  code {
    display: block;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }
}

.faq {
  margin-top: 32px;

  details {
    border-top: 1px solid rgba(137, 178, 168, 0.18);
  }

  summary {
    padding: 16px 0;
    cursor: pointer;
    font-weight: 600;
  }

  p {
    margin: -4px 0 18px;
  }
}

@media (max-width: 720px) {
  .tool-guide {
    margin-top: 36px;
    padding: 22px 18px;
  }

  .guide-grid {
    grid-template-columns: 1fr;
  }
}
</style>
