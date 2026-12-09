import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const siteUrl = new URL(process.env.SITE_URL ?? 'https://wowtoolbar.com');
const key = 'c8643d75a2bb7bf87b416e3f9e270091';
const keyLocation = new URL(`/${key}.txt`, siteUrl).href;
const endpoint = process.env.INDEXNOW_ENDPOINT ?? 'https://api.indexnow.org/indexnow';
const isDryRun = process.argv.includes('--dry-run');

async function readSitemap() {
  try {
    return await readFile(join(process.cwd(), 'dist', 'sitemap.xml'), 'utf8');
  } catch {
    const response = await fetch(new URL('/sitemap.xml', siteUrl));

    if (!response.ok) {
      throw new Error(`Unable to read sitemap: HTTP ${response.status}`);
    }

    return response.text();
  }
}

function extractUrls(sitemap) {
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1].trim());
  const uniqueUrls = [...new Set(urls)];

  for (const url of uniqueUrls) {
    if (new URL(url).host !== siteUrl.host) {
      throw new Error(`Sitemap URL belongs to another host: ${url}`);
    }
  }

  if (uniqueUrls.length === 0) {
    throw new Error('No URLs were found in sitemap.xml');
  }

  if (uniqueUrls.length > 10_000) {
    throw new Error('IndexNow accepts at most 10,000 URLs per request');
  }

  return uniqueUrls;
}

const urlList = extractUrls(await readSitemap());
const payload = {
  host: siteUrl.host,
  key,
  keyLocation,
  urlList,
};

if (isDryRun) {
  console.log(`IndexNow dry run: ${urlList.length} URLs for ${siteUrl.host}`);
  console.log(`Key verification: ${keyLocation}`);
  process.exit(0);
}

const response = await fetch(endpoint, {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

if (![200, 202].includes(response.status)) {
  const details = await response.text();
  throw new Error(`IndexNow rejected the request: HTTP ${response.status} ${details}`.trim());
}

console.log(`IndexNow accepted ${urlList.length} URLs (HTTP ${response.status}).`);
console.log('Bing and participating search engines can now discover these URLs.');
