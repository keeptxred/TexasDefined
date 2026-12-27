/**
 * Real Chrome acceptance for the ordinary public fishing access directory.
 * Exercise a real form submit and both viewport sizes; no sitewide crawl.
 */
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { parseFishingReceipt, observeFishingDocuments, verifyFishingDocuments } from "./fishing-worker-witness.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || "/tmp/texasdefined-fishing-access-qa/node_modules/playwright-core");
const origin = (process.env.PRODUCTION_ORIGIN || "https://texasdefined.com").replace(/\/$/, "");
const canonical = "https://texasdefined.com/fishing/access";
const output = "artifacts/fishing-access-browser";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
  headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const results = [], failures = [];
const receipt=parseFishingReceipt(process.env),documentObservations=[];let nativeDocumentWitness=null;
const cases = [
  { name: "desktop", viewport: { width: 1366, height: 900 }, mobile: false },
  { name: "mobile", viewport: { width: 390, height: 844 }, mobile: true },
];
async function listed(page, site, type) {
  // A document-level heading may attach while streamed SSR is being replaced
  // during hydration. Wait for and snapshot the actual card atomically.
  const handle = await page.waitForFunction(({ site }) => {
    const normalize = value => (value ?? "").trim().replace(/\s+/g, " ");
    const cards = [...document.querySelectorAll("article")].filter(card =>
      [...card.querySelectorAll("h2")].some(h => normalize(h.textContent) === site));
    if (cards.length !== 1) return false;
    const card = cards[0];
    const source = [...card.querySelectorAll("a")].find(a => /TPWD source and conditions/.test(a.textContent ?? ""));
    const kind = normalize(card.querySelector("p.eyebrow")?.textContent).toLowerCase();
    if (!source || !kind) return false;
    return { count: cards.length, kind, source: source.getAttribute("href") };
  }, { site }, { timeout: 30000, polling: 250 });
  const { count, kind, source } = await handle.jsonValue();
  await handle.dispose();
  assert.equal(count, 1, site + " must appear exactly once");
  assert.equal(kind, type, site + " type mismatch");
  assert.match(source ?? "", /^https:\/\/tpwd\.texas\.gov\/fishboat\/fish\/recreational\/lakes\/[a-z_]+\/access(?:2)?\.phtml$/);
}
async function assertSettledResponsiveLayout(page, expectedWidth, label) {
  // A streamed 200 can expose headings before <meta name="viewport"> and
  // the hashed CSS are applied. Never measure a temporarily desktop-sized
  // mobile layout or accept an unstyled document as production QA.
  try {
    await page.waitForFunction(({ expected }) => {
      const meta = document.querySelector('meta[name="viewport"]')?.getAttribute("content") || "";
      const css = [...document.querySelectorAll('link[rel="stylesheet"]')];
      return /width\s*=\s*device-width/i.test(meta)
        && css.length > 0 && css.every(link => Boolean(link.sheet))
        && window.innerWidth >= expected - 8 && window.innerWidth <= expected + 8
        && document.documentElement.scrollWidth <= window.innerWidth + 8;
    }, { expected: expectedWidth }, { timeout: 30000, polling: 250 });
  } catch (error) {
    const state = await page.evaluate(() => ({
      readyState: document.readyState,
      viewportMeta: document.querySelector('meta[name="viewport"]')?.getAttribute("content"),
      width: window.innerWidth, documentWidth: document.documentElement.scrollWidth,
      stylesheets: [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => ({ href: l.href, loaded: Boolean(l.sheet) })),
    }));
    throw new Error(label + ": responsive viewport, styles and layout not ready: " + JSON.stringify(state) + "; " + String(error));
  }
}

for (const { name, viewport, mobile } of cases) {
  const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile });
  await context.route(/googletagmanager|google-analytics|facebook\.com\/tr|\/api\/track/i, route => route.abort());
  const page = await context.newPage();
  const documents=observeFishingDocuments(page,origin,receipt);documentObservations.push({name,documents});
  await page.addInitScript(() => {
    // Simulate a visitor choosing a pier in the real SSR form, before React
    // can replace the control. Seed only the first visit of this viewport.
    if (location.pathname !== "/fishing/access" || location.search || sessionStorage.getItem("td-fishing-access-early-choice")) return;
    const chooseFromSsr = () => {
      const kind = document.querySelector("#fishing-access-filter-kind");
      if (!kind || !Array.from(kind.options).some(option => option.value === "pier")) return;
      sessionStorage.setItem("td-fishing-access-early-choice", "1");
      const beforeHydration = document.documentElement.dataset.tdRootHydrated !== "1";
      kind.value = "pier";
      kind.dispatchEvent(new Event("input", { bubbles: true }));
      kind.dispatchEvent(new Event("change", { bubbles: true }));
      window.__tdFishingAccessEarlyChoice = { beforeHydration, value: kind.value };
      window.__tdFishingAccessSsrSelect = kind;
      observer.disconnect();
    };
    const observer = new MutationObserver(chooseFromSsr);
    observer.observe(document, { childList: true, subtree: true });
    chooseFromSsr();
  });
  const jsErrors = [];
  page.on("pageerror", e => jsErrors.push(String(e)));
  try {
    const resp = await page.goto(origin + "/fishing/access", { waitUntil: "commit", timeout: 45000 });
    assert.equal(resp?.status(), 200, "ordinary public directory HTTP status");
    await page.getByRole("heading", { name: "Texas Fishing Access", exact: true }).waitFor({ timeout: 25000 });
    // Require the real populated directory before browser assertions; HTTP
    // commit alone is insufficient for streamed SSR.
    await page.waitForFunction(() => document.querySelectorAll("article").length >= 300,
      null, { timeout: 45000 });
    await page.locator('form[data-fishing-access-hydrated="true"]').waitFor({ timeout: 30000 });
    await page.waitForLoadState("load", { timeout: 30000 });
    assert.deepEqual(await page.evaluate(() => window.__tdFishingAccessEarlyChoice), { beforeHydration: true, value: "pier" },
      name + ": the regression must select pier from the streamed form before hydration");
    assert.equal(await page.getByLabel("Access type", { exact: true }).evaluate(
      control => control === window.__tdFishingAccessSsrSelect), true,
      name + ": hydration replaced the streamed access-type select");
    assert.equal(await page.getByLabel("Access type", { exact: true }).inputValue(), "pier",
      name + ": hydration discarded the visitor's early access-type choice");
    await assertSettledResponsiveLayout(page, viewport.width, name + " initial");
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), canonical);
    assert.doesNotMatch((await page.locator('meta[name="robots"]').evaluateAll(nodes => nodes.map(node => node.getAttribute("content") || "").join(" "))), /noindex/i, name + ": unexpected directory noindex");
    for (const [site, kind] of [
      ["Arkansas Bend", "boat ramp"],
      ["Bachman Lake public bank-fishing shoreline", "shore"],
      ["Paddle Point Park", "kayak launch"],
      ["Bear Creek Park", "boat ramp"],
      ["Tailrace public fishing pier", "pier"],
    ]) await listed(page, site, kind);
    const before = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth, viewport: window.innerWidth,
      count: document.querySelectorAll("article").length,
    }));
    assert.ok(before.width <= before.viewport + 8, name + ": horizontal page overflow");
    assert.ok(before.count >= 300, name + ": unexpectedly small source-backed access directory");
    await page.screenshot({ path: output + "/" + name + "-directory.png", fullPage: false, animations: "disabled" });

    const tests = [
      { type: "boat-ramp", present: ["Arkansas Bend", "Bear Creek Park"], absent: ["Paddle Point Park", "Bachman Lake public bank-fishing shoreline", "Tailrace public fishing pier"] },
      { type: "shore", present: ["Bachman Lake public bank-fishing shoreline"], absent: ["Arkansas Bend", "Bear Creek Park"] },
      { type: "pier", present: ["Tailrace public fishing pier"], absent: ["Arkansas Bend", "Bear Creek Park"] },
      { type: "kayak-launch", present: ["Paddle Point Park"], absent: ["Arkansas Bend", "Bachman Lake public bank-fishing shoreline"] },
    ];
    for (const t of tests) {
      // Clear commits a fresh streamed document. The early-choice regression
      // above covers interaction before hydration; this loop checks all four
      // filters and reset behavior on each settled form.
      await page.locator('form[data-fishing-access-hydrated="true"]').waitFor({ timeout: 30000 });
      const select = page.getByLabel("Access type", { exact: true });
      await select.selectOption(t.type);
      assert.equal(await select.inputValue(), t.type, name + ": wrong selected kind before submit");
      await Promise.all([
        page.waitForURL(url => url.pathname === "/fishing/access" && url.searchParams.get("kind") === t.type,
          { waitUntil: "commit", timeout: 30000 }),
        page.getByRole("button", { name: "Apply filters" }).click(),
      ]);
      for (const site of t.present) await listed(page, site, t.type === "boat-ramp" ? "boat ramp" : t.type === "kayak-launch" ? "kayak launch" : t.type === "pier" ? "pier" : "shore");
      await assertSettledResponsiveLayout(page, viewport.width, name + "/" + t.type);
      for (const site of t.absent) assert.equal(await page.getByRole("heading", { name: site, exact: true }).count(), 0, t.type + " filter leaked " + site);
      assert.ok((await page.evaluate(() => document.documentElement.scrollWidth)) <= viewport.width + 8, name + "/" + t.type + ": overflow");
      await Promise.all([
        page.waitForURL(origin + "/fishing/access", { waitUntil: "commit", timeout: 30000 }),
        page.getByRole("link", { name: "Clear", exact: true }).click(),
      ]);
    }
    if (!mobile) {
      const detail = origin + "/fishing/access/lake-lavon-clear-lake-park";
      const response = await page.goto(detail, { waitUntil: "domcontentloaded", timeout: 45000 });
      assert.equal(response?.status(), 200, "access detail HTTP status");
      await page.getByRole("heading", { name: "Clear Lake Park", exact: true, level: 1 }).waitFor();
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), canonical + "/lake-lavon-clear-lake-park",
        "access detail must own its canonical");
      assert.equal(await page.getByLabel("Access type", { exact: true }).count(), 0,
        "the directory form must not mount for its access detail child");
    }
    assert.deepEqual(jsErrors, [], name + ": uncaught JavaScript exceptions");
    const documentWitness=verifyFishingDocuments(documents,origin,receipt,["/fishing/access",...(!mobile?["/fishing/access/lake-lavon-clear-lake-park"]:[])]);
    results.push({ viewport: name, documentWitness, renderedFacilities: before.count, canonical, browserFilters: true, earlySelectionPreserved: true, sourceLinks: true, noOverflow: true, errors: jsErrors });
  } catch (error) {
    failures.push(name + ": " + String(error) + "; errors=" + jsErrors.join(";"));
    try { await page.screenshot({ path: output + "/" + name + "-failure.png", fullPage: false }); } catch {}
  } finally {
    await context.close();
  }
}
let nativeNoJavaScript = false;
const plainContext = await browser.newContext({
  viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, javaScriptEnabled: false,
});
const plain = await plainContext.newPage();
const plainDocuments=observeFishingDocuments(plain,origin,receipt);documentObservations.push({name:"native-no-JavaScript",documents:plainDocuments});
try {
  const response = await plain.goto(origin + "/fishing/access", { waitUntil: "domcontentloaded", timeout: 45000 });
  assert.equal(response?.status(), 200, "native directory HTTP status");
  const select = plain.getByLabel("Access type", { exact: true });
  await select.selectOption("pier");
  await Promise.all([
    plain.waitForURL(url => url.pathname === "/fishing/access" && url.searchParams.get("kind") === "pier",
      { waitUntil: "domcontentloaded", timeout: 30000 }),
    plain.getByRole("button", { name: "Apply filters" }).click(),
  ]);
  await plain.getByRole("heading", { name: "Tailrace public fishing pier", exact: true }).waitFor();
  assert.equal(await plain.getByRole("heading", { name: "Arkansas Bend", exact: true }).count(), 0);
  await Promise.all([
    plain.waitForURL(origin + "/fishing/access", { waitUntil: "domcontentloaded", timeout: 30000 }),
    plain.getByRole("link", { name: "Clear", exact: true }).click(),
  ]);
  assert.equal(await plain.getByLabel("Access type", { exact: true }).inputValue(), "");
  await plain.getByRole("heading", { name: "Arkansas Bend", exact: true }).waitFor();
  nativeDocumentWitness=verifyFishingDocuments(plainDocuments,origin,receipt,["/fishing/access"]);
  assert.ok(plainDocuments.some(x=>x.status===200&&x.path==="/fishing/access"&&new URLSearchParams(x.query).get("kind")==="pier"),"Native filtered document witness");
  assert.equal(nativeDocumentWitness.closingObservedDocument.query,"","Native clear document witness");
  nativeNoJavaScript = true;
} catch (error) {
  failures.push("native no-JavaScript form: " + String(error));
} finally {
  await plainContext.close();
}
await browser.close();
const report = { checkedAt: new Date().toISOString(), origin, canonical, receipt, documentObservations, results, nativeNoJavaScript, nativeDocumentWitness, failures, conditions: "Ordinary public URL; observed apex document responses are Worker-bound, no separate closing request or direct-origin claim; real desktop/mobile Chrome; retained streamed select, source-labeled access rows, four filters, detail isolation and native form submission without JavaScript" };
await writeFile(output + "/report.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report));
assert.deepEqual(failures, [], "Fishing access real-browser acceptance failed");