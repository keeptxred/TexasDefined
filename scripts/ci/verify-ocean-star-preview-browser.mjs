import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE_PATH || "/tmp/texasdefined-wp-qa/node_modules/playwright-core");
const origin = "http://127.0.0.1:18129";
const canonicalOrigin = "https://texasdefined.com";
const guide = "/destination/ocean-star-offshore-drilling-rig-museum-galveston";
const source = "https://commons.wikimedia.org/wiki/File:Ocean_Star_Drilling_Rig_Galveston_Texas_2024.jpg";
const license = "https://creativecommons.org/licenses/by/4.0/";
const alt = "Ocean Star offshore drilling rig at Galveston Harbor";
const links = ["/destination/battleship-texas", "/destination/galveston-railroad-museum", "/destination/bryan-museum-galveston"];
const dir = "artifacts/attraction-authority-browser";
const child = spawn("node_modules/.bin/wrangler", ["dev", "--config", "dist/server/wrangler.json", "--local", "--ip", "127.0.0.1", "--port", "18129", "--inspector-port", "0"], {
  detached: true, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, CI: "true", WRANGLER_SEND_METRICS: "false" },
});
let log = "", browser;
for (const stream of [child.stdout, child.stderr]) stream.on("data", tuple => { log = (log + tuple).slice(-12000); });
try {
  for (let i = 0; i < 75 && !log.includes("Ready on"); i++) {
    assert.equal(child.exitCode, null, log);
    await delay(1000);
  }
  assert.ok(log.includes("Ready on"), log);
  await mkdir(dir, { recursive: true });
  const get = path => fetch(origin + path, { signal: AbortSignal.timeout(45000) });
  for (const path of [guide, ...links, "/destination/battleship-texas"]) assert.equal((await get(path)).status, 200, path);
  const sitemap = await get("/sitemap-explore.xml");
  assert.equal(sitemap.status, 200, "Explore destination sitemap must render (fixture fallback is permitted)");
  const xml = await sitemap.text();
  assert.match(xml, /<urlset[\s>]/);
  assert.match(xml, /<loc>https:\/\/texasdefined\.com\/destination\//, "positive destination sitemap control");
  assert.equal(xml.split("<loc>" + canonicalOrigin + guide + "</loc>").length - 1, 1, "canonical Ocean Star guide appears exactly once in Explore sitemap");
  console.log("PASS Explore sitemap lane (local runtime; not independent production data).");

  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, headless: true, args: ["--no-sandbox"] });
  for (const width of [320, 390, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: width < 400, hasTouch: width < 400, serviceWorkers: "block" });
    try {
      await context.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net|\/api\/analytics|\/api\/track)/i, route => route.abort());
      const page = await context.newPage();
      const response = await page.goto(origin + guide, { waitUntil: "domcontentloaded", timeout: 45000 });
      assert.equal(response?.status(), 200);
      assert.equal(await page.locator('link[rel="canonical"]').count(), 1);
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), canonicalOrigin + guide);
      const robots = await page.locator('meta[name="robots"]').getAttribute("content");
      assert.match(robots ?? "", /(?:^|,\s*)index(?:,|$)/i);
      assert.doesNotMatch(robots ?? "", /noindex/i);
      assert.doesNotMatch(response.headers()["x-robots-tag"] ?? "", /noindex/i);
      assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
      assert.equal(await page.getByRole("heading", { level: 1 }).innerText(), "Ocean Star Museum");
      assert.ok(await page.getByRole("main").first().isVisible());
      assert.match(await page.title(), /^Ocean Star Museum, Galveston: Rig Tour & Visitor Guide/);
      assert.match(await page.locator('meta[name="description"]').getAttribute("content"), /ticket cutoff, parking and wheelchair access tips\.$/);
      assert.match(await page.getByRole("main").innerText(), /closed for regular boarding/);
      const image = page.getByRole("img", { name: alt, exact: true });
      await image.scrollIntoViewIfNeeded();
      await page.waitForFunction(label => [...document.images].some(img => img.alt === label && img.complete && img.naturalWidth > 0), alt, { timeout: 35000 });
      assert.ok(await image.isVisible());
      const actualSource = await image.evaluate(img => decodeURIComponent(img.currentSrc || img.src));
      assert.ok(actualSource.includes("Ocean_Star_Drilling_Rig_Galveston_Texas_2024.jpg"), actualSource);
      const credit = page.locator('a[href="' + source + '"]').filter({ hasText: "Larry D. Moore" });
      const licenseLink = page.locator('a[href="' + license + '"]');
      assert.ok(await credit.isVisible() && await licenseLink.first().isVisible());
      let licenseFocused = false;
      await credit.focus();
      for (let i = 0; i < 3; i++) {
        await page.keyboard.press("Tab");
        if (await page.evaluate(url => document.activeElement?.getAttribute("href") === url, license)) { licenseFocused = true; break; }
      }
      assert.ok(licenseFocused, "credit leads to the license by keyboard");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 8, "horizontal overflow: " + overflow);
      const schema = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes => nodes.flatMap(node => {
        const data = JSON.parse(node.textContent);
        return data["@graph"] ?? [data];
      }));
      assert.ok(schema.some(node => node["@id"] === canonicalOrigin + guide + "#attraction"));
      for (const path of links) assert.ok(await page.getByRole("main").locator('a[href="' + path + '"]').count(), path);
      await page.screenshot({ path: dir + "/ocean-star-" + width + ".png" });
      await page.goto(origin + "/destination/battleship-texas", { waitUntil: "domcontentloaded", timeout: 45000 });
      assert.ok(await page.getByRole("main").locator('a[href="' + guide + '"]').count(), "Battleship Texas links to Ocean Star");
      assert.match(await page.title(), /^Battleship Texas in Galveston: Closure, Viewing & Restoration/);
      assert.match(await page.locator('meta[name="description"]').getAttribute("content"), /check plans for its Pier 15 berth\.$/);
      console.log("PASS Ocean Star local Chrome", width);
    } finally { await context.close(); }
  }
} catch (error) {
  console.error(log);
  throw error;
} finally {
  await browser?.close();
  try { process.kill(-child.pid, "SIGTERM"); } catch (error) { if (error.code !== "ESRCH") throw error; }
}
