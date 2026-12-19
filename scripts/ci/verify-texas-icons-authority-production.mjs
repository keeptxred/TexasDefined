// Production evidence for exact 25 routes. Run only after protected deployment;
// this is not an indexing, manual accessibility or authority-score certificate.
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const require = createRequire(import.meta.url);
const { chromium } = require("/tmp/td-icons-qa/node_modules/playwright-core");
const axe = require("/tmp/td-icons-qa/node_modules/axe-core");
const data = JSON.parse(await readFile("src/data/texas-icons-authority-20261217.json", "utf8"));
const pictureSource = await readFile("src/data/texas-icons-authority-portraits.ts", "utf8");
const pictures = new Map([...pictureSource.matchAll(/^  "([^"]+)": \{([\s\S]*?)^  \},/gm)].map((match) => [
  match[1], {
    sourcePage: match[2].match(/sourcePage: "([^"]+)"/)[1],
    alt: match[2].match(/alt: "([^"]+)"/)[1],
    credit: match[2].match(/credit: "([^"]+)"/)[1],
  },
]));
const origin = "https://texasdefined.com";
const out = "artifacts/texas-icons-authority-live";
const report = { checkedAt: new Date().toISOString(), revision: process.env.GITHUB_SHA ?? null, cases: [], sitemap: [], failures: [] };
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN, args: ["--no-sandbox"] });
const modes = [
  { name: "desktop", viewport: { width: 1440, height: 900 }, js: true },
  { name: "mobile", viewport: { width: 390, height: 844 }, js: true },
  { name: "SSR", viewport: { width: 1280, height: 900 }, js: false },
];
try {
  for (const [slug, record] of Object.entries(data)) {
    const url = origin + "/texas-icons/" + slug;
    for (const mode of modes) {
      const row = { slug, mode: mode.name, checks: {}, errors: [] };
      report.cases.push(row);
      const context = await browser.newContext({ viewport: mode.viewport, javaScriptEnabled: mode.js });
      try {
        const page = await context.newPage();
        page.on("pageerror", (error) => row.errors.push(error.message));
        const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
        row.checks.status = response?.status() === 200;
        row.workerVersion = response?.headers()["x-texasdefined-worker-version"] ?? null;
        const article = page.locator("article").first();
        await article.locator("h1").waitFor({ state: "visible", timeout: 12000 });
        // With JavaScript disabled, DOMContentLoaded can occur before the
        // stylesheet finishes loading. Measure the rendered page, not the
        // brief unstyled navigation and article layout. A missing stylesheet
        // still fails the bounded wait; the overflow assertion is unchanged.
        const cssWaitDeadline = Date.now() + 30000;
        for (;;) {
          const ready = await page.evaluate(() => {
            const stylesheets = [...document.querySelectorAll('link[rel="stylesheet"]')];
            return stylesheets.length > 0 && stylesheets.every((link) => link.sheet !== null);
          });
          if (ready) break;
          if (Date.now() >= cssWaitDeadline) throw new Error("Rendered page stylesheet did not load");
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        const visible = await article.innerText();
        const links = await article.locator("a[href]").evaluateAll((a) => a.map((link) => link.href));
        row.checks.content = visible.includes(record.heading) && visible.includes(record.question.question) &&
          visible.includes(record.question.answer) && record.notes.every((note) => visible.includes(note.body));
        row.checks.links = record.notes.every((note) => links.includes(note.source.url)) &&
          record.relatedLinks.every((link) => links.includes(origin + link.href));
        const seo = await page.evaluate(() => ({
          title: document.title,
          description: document.querySelector('meta[name="description"]')?.content,
          robots: document.querySelector('meta[name="robots"]')?.content,
          canonical: document.querySelector('link[rel="canonical"]')?.href,
          modified: document.querySelector('meta[property="article:modified_time"]')?.content,
          schemas: [...document.querySelectorAll('script[type="application/ld+json"]')].map((node) => {
            try { return JSON.parse(node.textContent); } catch { return null; }
          }),
          h1: document.querySelectorAll("h1").length,
          overflow: document.documentElement.scrollWidth - innerWidth,
        }));
        row.checks.metadata = seo.title.includes(record.seoTitle) && seo.description === record.description &&
          seo.canonical === url && seo.modified === "2026-12-17" && seo.h1 === 1 &&
          !/noindex/i.test((seo.robots ?? "") + (response?.headers()["x-robots-tag"] ?? ""));
        row.checks.schema = seo.schemas.some((s) => s?.["@type"] === "Person" && s.url === url) &&
          seo.schemas.some((s) => s?.["@type"] === "BreadcrumbList") && seo.schemas.every(Boolean);
        row.checks.layout = seo.overflow <= 10;
        const picture = pictures.get(slug);
        if (picture) {
          const img = article.locator("img").first();
          row.checks.licensedImage = await img.getAttribute("alt") === picture.alt && links.includes(picture.sourcePage) &&
            seo.schemas.some((s) => s?.image?.["@type"] === "ImageObject" &&
              s.image.acquireLicensePage === picture.sourcePage && s.image.creditText === picture.credit &&
              s.image.license === "https://creativecommons.org/publicdomain/mark/1.0/");
          if (mode.js) {
            row.checks.deliveredImage = await img.evaluate(async (i) => {
              i.loading = "eager";
              await Promise.race([i.decode().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 8000))]);
              return i.complete && i.naturalWidth > 0;
            });
          }
        }
        if (mode.js) {
          await page.addScriptTag({ content: axe.source });
          row.accessibility = await page.evaluate(async () => {
            const result = await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } });
            return {
              violations: result.violations.map((issue) => ({ id: issue.id, impact: issue.impact, targets: issue.nodes.map((node) => node.target) })),
              incomplete: result.incomplete.map((issue) => issue.id),
            };
          });
          row.checks.axe = row.accessibility.violations.length === 0;
          await page.keyboard.press("Tab");
          row.checks.keyboard = await page.evaluate(() => document.activeElement !== document.body);
          await page.screenshot({ path: `${out}/${slug}-${mode.name}.png`, animations: "disabled", timeout: 12000 });
        }
        row.checks.javascript = row.errors.length === 0;
      } catch (error) { row.errors.push(String(error)); row.checks.render = false; }
      finally { await context.close(); }
      for (const [key, ok] of Object.entries(row.checks)) if (!ok) report.failures.push({ slug, mode: mode.name, key });
      console.log(slug, mode.name, JSON.stringify(row.checks), JSON.stringify(row.errors));
    }
  }
  const response = await fetch(origin + "/sitemap-texas-icons.xml", { signal: AbortSignal.timeout(15000) });
  const xml = await response.text();
  for (const slug of Object.keys(data)) {
    const entry = /<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g;
    const exact = [...xml.matchAll(entry)].filter((match) => match[1] === origin + "/texas-icons/" + slug);
    const result = { slug, ok: response.ok && exact.length === 1 && exact[0][2] === "2026-12-17" };
    report.sitemap.push(result);
    if (!result.ok) report.failures.push({ slug, key: "sitemap" });
  }
} finally {
  await browser.close();
  await writeFile(out + "/report.json", JSON.stringify(report, null, 2) + "\n");
}
console.log(report.cases.length + " real Chrome cases; " + report.failures.length + " failures. Automated accessibility results do not constitute a manual WCAG assessment.");
if (report.failures.length) process.exitCode = 1;
