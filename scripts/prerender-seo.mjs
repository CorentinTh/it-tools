import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { parse } from 'yaml';

const projectRoot = process.cwd();
const distDirectory = join(projectRoot, 'dist');
const toolsDirectory = join(projectRoot, 'src', 'tools');
const guidesFile = join(projectRoot, 'src', 'content', 'tool-guides.json');
const articlesFile = join(projectRoot, 'src', 'content', 'guides.json');
const siteUrl = 'https://wowtoolbar.com';

const escapeHtml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

async function findFiles(directory, fileName) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await findFiles(fullPath, fileName)));
    } else if (entry.name === fileName) {
      files.push(fullPath);
    }
  }

  return files;
}

function extractStrings(source) {
  return [...source.matchAll(/['"]([^'"]+)['"]/g)].map((match) => match[1]);
}

function humanizeSlug(slug) {
  return slug
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

async function loadTools() {
  const locale = parse(await readFile(join(projectRoot, 'locales', 'en.yml'), 'utf8'));
  const indexFiles = await findFiles(toolsDirectory, 'index.ts');
  const tools = [];

  for (const file of indexFiles) {
    const source = await readFile(file, 'utf8');
    const path = source.match(/\bpath:\s*['"]([^'"]+)['"]/)?.[1];

    if (!path?.startsWith('/')) {
      continue;
    }

    const slug = path.slice(1);
    const translatedTool = locale.tools?.[slug];
    const keywordsSource = source.match(/\bkeywords:\s*\[([\s\S]*?)\]/)?.[1] ?? '';
    const redirectsSource = source.match(/\bredirectFrom:\s*\[([\s\S]*?)\]/)?.[1] ?? '';

    tools.push({
      path,
      slug,
      title: translatedTool?.title ?? humanizeSlug(slug),
      description: translatedTool?.description ?? `Use the ${humanizeSlug(slug)} online in your browser.`,
      keywords: extractStrings(keywordsSource),
      redirectFrom: extractStrings(redirectsSource).filter((redirect) => redirect.startsWith('/')),
    });
  }

  return tools.sort((a, b) => a.title.localeCompare(b.title));
}

function replaceMeta(html, attribute, key, content) {
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}=["']${key}["'])[^>]*>`, 'i');
  const replacement = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;

  return pattern.test(html)
    ? html.replace(pattern, replacement)
    : html.replace('</head>', `    ${replacement}\n  </head>`);
}

function setHead(html, { title, description, canonical }) {
  const canonicalUrl = `${siteUrl}${canonical}`;
  let output = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);

  output = replaceMeta(output, 'name', 'description', description);
  output = replaceMeta(output, 'itemprop', 'name', title);
  output = replaceMeta(output, 'itemprop', 'description', description);
  output = replaceMeta(output, 'property', 'og:url', canonicalUrl);
  output = replaceMeta(output, 'property', 'og:title', title);
  output = replaceMeta(output, 'property', 'og:description', description);
  output = replaceMeta(output, 'property', 'og:type', 'website');
  output = replaceMeta(output, 'name', 'twitter:title', title);
  output = replaceMeta(output, 'name', 'twitter:description', description);
  output = output.replace(
    /<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  );

  return output;
}

function addStructuredData(html, tool, guide) {
  if (!guide) {
    return html;
  }

  const canonicalUrl = `${siteUrl}${tool.path}`;
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: guide.seoTitle,
        url: canonicalUrl,
        description: guide.seoDescription,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript and a modern web browser',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: guide.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      },
    ],
  };
  const json = JSON.stringify(data).replaceAll('<', '\\u003c');
  const cleanHtml = html.replace(
    /\s*<script id="tool-structured-data" type="application\/ld\+json">[\s\S]*?<\/script>/gi,
    '',
  );

  return cleanHtml.replace(
    '</head>',
    `    <script id="tool-structured-data" type="application/ld+json">${json}</script>\n  </head>`,
  );
}

function addPrerenderStyles(html) {
  const cleanHtml = html.replace(/\s*<style id="seo-prerender-styles">[\s\S]*?<\/style>/gi, '');
  const styles = `
    <style id="seo-prerender-styles">
      .seo-prerendered-content { max-width: 1080px; margin: 0 auto; padding: 64px 24px; color: #dcefeb; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .seo-prerendered-content h1 { max-width: 850px; margin: 12px 0 20px; font: 700 clamp(2.25rem, 6vw, 4.75rem)/1.02 system-ui, sans-serif; letter-spacing: -0.05em; }
      .seo-prerendered-content h2 { margin-top: 48px; font: 650 1.25rem/1.3 system-ui, sans-serif; }
      .seo-prerendered-content h3 { margin: 0 0 12px; font: 650 1rem/1.3 system-ui, sans-serif; }
      .seo-prerendered-content p { max-width: 760px; color: #8ba3aa; font: 400 1rem/1.7 system-ui, sans-serif; }
      .seo-prerendered-content .eyebrow { color: #54f5c4; letter-spacing: .08em; }
      .seo-prerendered-content ul { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; padding: 0; list-style: none; }
      .seo-prerendered-content a { display: block; padding: 12px 14px; color: #bfffea; background: #0d1b1f; border: 1px solid #19353b; border-radius: 8px; text-decoration: none; }
      .seo-guide-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; margin-top: 28px; }
      .seo-guide-card { padding: 20px; background: #0a171b; border: 1px solid #19353b; border-radius: 10px; }
      .seo-guide-card ol, .seo-guide-card ul { display: block; padding-left: 20px; list-style: initial; }
      .seo-guide-card li { margin: 8px 0; color: #8ba3aa; font: 400 1rem/1.55 system-ui, sans-serif; }
      .seo-guide-card dl { margin: 0; }
      .seo-guide-card dt { margin-top: 12px; color: #54f5c4; font: 700 .75rem/1.4 system-ui, sans-serif; letter-spacing: .08em; text-transform: uppercase; }
      .seo-guide-card dd { margin: 5px 0 0; color: #8ba3aa; white-space: pre-wrap; overflow-wrap: anywhere; }
      .seo-faq details { max-width: 760px; border-top: 1px solid #19353b; }
      .seo-faq summary { padding: 16px 0; cursor: pointer; font: 600 1rem/1.4 system-ui, sans-serif; }
      body { margin: 0; background: #071014; }
    </style>`;

  return cleanHtml.replace('</head>', `${styles}\n  </head>`);
}

function renderLinks(tools) {
  return tools.map((tool) => `<li><a href="${escapeHtml(tool.path)}">${escapeHtml(tool.title)}</a></li>`).join('');
}

function relatedToolsFor(tool, tools) {
  const sourceKeywords = new Set([tool.slug, ...tool.keywords].flatMap((keyword) => keyword.split('-')));

  return tools
    .filter((candidate) => candidate.path !== tool.path)
    .map((candidate) => ({
      candidate,
      score: [candidate.slug, ...candidate.keywords]
        .flatMap((keyword) => keyword.split('-'))
        .filter((keyword) => sourceKeywords.has(keyword)).length,
    }))
    .sort((a, b) => b.score - a.score || a.candidate.title.localeCompare(b.candidate.title))
    .slice(0, 6)
    .map(({ candidate }) => candidate);
}

function renderHome(tools) {
  return `<main class="seo-prerendered-content">
    <p class="eyebrow">HELLO, BUILDER_</p>
    <h1>Your digital workbench. Sharp tools, zero clutter.</h1>
    <p>${
      tools.length
    } free online utilities for developers. Generate, convert, encode and inspect data directly from one focused workspace.</p>
    <nav aria-label="Developer tools">
      <h2>Explore all developer tools</h2>
      <ul>${renderLinks(tools)}</ul>
    </nav>
    <p><a href="/guides">Browse developer guides</a></p>
  </main>`;
}

function renderGuide(guide) {
  if (!guide) {
    return '';
  }

  const steps = guide.howTo.map((step) => `<li>${escapeHtml(step)}</li>`).join('');
  const useCases = guide.useCases.map((useCase) => `<li>${escapeHtml(useCase)}</li>`).join('');
  const faq = guide.faq
    .map(
      (item) => `<details>
        <summary>${escapeHtml(item.question)}</summary>
        <p>${escapeHtml(item.answer)}</p>
      </details>`,
    )
    .join('');

  return `<section aria-label="Tool guide">
    <h2>About this tool</h2>
    <p>${escapeHtml(guide.intro)}</p>
    <div class="seo-guide-grid">
      <article class="seo-guide-card">
        <h3>How to use it</h3>
        <ol>${steps}</ol>
      </article>
      <article class="seo-guide-card">
        <h3>${escapeHtml(guide.example.title)}</h3>
        <dl>
          <dt>Input</dt><dd><code>${escapeHtml(guide.example.input)}</code></dd>
          <dt>Result</dt><dd><code>${escapeHtml(guide.example.output)}</code></dd>
        </dl>
      </article>
      <article class="seo-guide-card">
        <h3>Common uses</h3>
        <ul>${useCases}</ul>
      </article>
      <article class="seo-guide-card">
        <h3>Privacy</h3>
        <p>${escapeHtml(guide.privacy)}</p>
      </article>
    </div>
    <div class="seo-faq">
      <h2>Frequently asked questions</h2>
      ${faq}
    </div>
  </section>`;
}

function renderTool(tool, relatedTools, guide) {
  return `<main class="seo-prerendered-content">
    <p class="eyebrow">WOWTOOLBAR / ${escapeHtml(tool.slug.toUpperCase())}</p>
    <h1>${escapeHtml(tool.title)}</h1>
    <p>${escapeHtml(tool.description)}</p>
    <p>The interactive tool loads in your browser. No account is required.</p>
    ${renderGuide(guide)}
    <nav aria-label="Related developer tools">
      <h2>Related tools</h2>
      <ul>${renderLinks(relatedTools)}</ul>
    </nav>
  </main>`;
}

function renderSimplePage(title, description) {
  return `<main class="seo-prerendered-content">
    <p class="eyebrow">WOWTOOLBAR</p>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <p><a href="/">Explore WowToolbar</a></p>
  </main>`;
}

function injectContent(html, content) {
  return html.replace(/<div id="app">[\s\S]*?<\/div>/i, `<div id="app">${content}</div>`);
}

async function writeRoute(path, html) {
  const targetDirectory = path === '/' ? distDirectory : join(distDirectory, path.replace(/^\//, ''));

  await mkdir(targetDirectory, { recursive: true });
  await writeFile(join(targetDirectory, 'index.html'), html, 'utf8');
}

function renderRedirect(baseHtml, sourcePath, targetPath) {
  const targetUrl = `${siteUrl}${targetPath}`;
  let html = setHead(baseHtml, {
    title: 'Redirecting - WowToolbar',
    description: 'This WowToolbar page has moved.',
    canonical: targetPath,
  });

  html = html.replace(
    '</head>',
    `    <meta http-equiv="refresh" content="0;url=${escapeHtml(targetPath)}" />\n  </head>`,
  );
  html = injectContent(html, renderSimplePage('This page has moved', `Continue to ${targetUrl}`));

  return html.replace(
    '</body>',
    `    <script>window.location.replace(${JSON.stringify(targetPath)});</script>\n  </body>`,
  );
}

function renderSitemap(paths) {
  const urls = paths.map((path) => `  <url>\n    <loc>${escapeHtml(`${siteUrl}${path}`)}</loc>\n  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

const tools = await loadTools();
const guides = JSON.parse(await readFile(guidesFile, 'utf8'));
const articles = JSON.parse(await readFile(articlesFile, 'utf8'));
const baseHtml = addPrerenderStyles(await readFile(join(distDirectory, 'index.html'), 'utf8'));

const homeHtml = injectContent(
  setHead(baseHtml, {
    title: 'WowToolbar - Free Online Developer Tools',
    description: `${tools.length} fast, private and free online utilities for developers in one focused workspace.`,
    canonical: '/',
  }),
  renderHome(tools),
);
await writeRoute('/', homeHtml);

const guidesDescription = 'Practical developer guides for JSON, Base64, JWT, timestamps, and TOTP.';
const articleLinks = articles.map((article) => ({
  path: `/guides/${article.slug}`,
  title: article.title,
}));
await writeRoute(
  '/guides',
  injectContent(
    setHead(baseHtml, {
      title: 'Developer Guides - WowToolbar',
      description: guidesDescription,
      canonical: '/guides',
    }),
    `<main class="seo-prerendered-content">
      <h1>Practical guides for everyday developer tasks.</h1>
      <p>${guidesDescription}</p>
      <ul>${renderLinks(articleLinks)}</ul>
    </main>`,
  ),
);

for (const article of articles) {
  const path = `/guides/${article.slug}`;
  const sections = article.sections.map(({ heading, body }) =>
    `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(body)}</p></section>`,
  ).join('');
  await writeRoute(
    path,
    injectContent(
      setHead(baseHtml, {
        title: `${article.title} | WowToolbar`,
        description: article.description,
        canonical: path,
      }),
      `<main class="seo-prerendered-content">
        <p><a href="/guides">All guides</a></p>
        <h1>${escapeHtml(article.title)}</h1>
        <p>${escapeHtml(article.description)}</p>
        ${sections}
        <p><a href="${escapeHtml(article.toolPath)}">Open the related WowToolbar tool</a></p>
      </main>`,
    ),
  );
}

for (const tool of tools) {
  const guide = guides[tool.path];
  const title = guide?.seoTitle ? `${guide.seoTitle} | WowToolbar` : `${tool.title} | WowToolbar`;
  const description = guide?.seoDescription ?? tool.description;
  const html = injectContent(
    addStructuredData(
      setHead(baseHtml, {
        title,
        description,
        canonical: tool.path,
      }),
      tool,
      guide,
    ),
    renderTool(tool, relatedToolsFor(tool, tools), guide),
  );

  await writeRoute(tool.path, html);

  for (const redirect of tool.redirectFrom) {
    await writeRoute(redirect, renderRedirect(baseHtml, redirect, tool.path));
  }
}

await writeRoute(
  '/about',
  injectContent(
    setHead(baseHtml, {
      title: 'About WowToolbar',
      description: 'Learn about WowToolbar, a free and open-source collection of focused online developer tools.',
      canonical: '/about',
    }),
    renderSimplePage(
      'About WowToolbar',
      'A free and open-source collection of focused online utilities for developers.',
    ),
  ),
);

await writeRoute(
  '/support',
  injectContent(
    setHead(baseHtml, {
      title: 'Support WowToolbar',
      description: 'Support the continued development and hosting of WowToolbar.',
      canonical: '/support',
    }),
    renderSimplePage('Support WowToolbar', 'Help keep useful developer tools free, focused and available.'),
  ),
);

const notFoundHtml = injectContent(
  setHead(baseHtml, {
    title: 'Page Not Found - WowToolbar',
    description: 'The requested WowToolbar page could not be found.',
    canonical: '/404.html',
  }),
  renderSimplePage('404 Not Found', 'The requested page does not exist.'),
);
await writeFile(join(distDirectory, '404.html'), notFoundHtml, 'utf8');

const indexablePaths = ['/', '/about', '/support', '/guides', ...articleLinks.map(({ path }) => path), ...tools.map((tool) => tool.path)];
await writeFile(join(distDirectory, 'sitemap.xml'), renderSitemap(indexablePaths), 'utf8');

console.log(
  `Pre-rendered ${indexablePaths.length} indexable routes and ${
    tools.flatMap((tool) => tool.redirectFrom).length
  } redirects.`,
);
