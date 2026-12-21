import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || "/tmp/texasdefined-wp-qa/node_modules/playwright-core");
const facts = JSON.parse(readFileSync("src/data/hunting/turkey-quarterly-facts.json", "utf8"));
const calendar = JSON.parse(readFileSync("src/data/hunting/turkey-season-calendar.json", "utf8"));
const origin = (process.env.PRODUCTION_ORIGIN || "https://texasdefined.com").replace(/\/$/, "");
const canonical = origin + "/hunting/turkey-hunting";
const proofDir = "artifacts/hunting-hub-responsive/turkey";
const runToken = encodeURIComponent((process.env.GITHUB_SHA || "scheduled") + "-" + (process.env.GITHUB_RUN_ID || Date.now()));
const turkeyPhoto = {
  alt: "Rio Grande wild turkey gobbler",
  path: "/images/hunting/rio-grande-wild-turkey-buffalo-lake.webp",
  source: "https://www.fws.gov/media/rio-grande-turkeys-buffalo-lake-refuge",
  width: 1200,
  height: 800,
};
const officialMapLinks = [
  { href: "https://tpwd.texas.gov/regulations/outdoor-annual/hunting/turkey-hunting-map-spring-zone", name: /Open TPWD’s official spring turkey zone map/ },
  { href: "https://tpwd.texas.gov/regulations/outdoor-annual/hunting/turkey-hunting-map-fall-zone", name: /Open TPWD’s official fall turkey zone map/ },
];
const essentialText = [
  "Official 2026–27 wild turkey season dates",
  "No unbearded hens",
  "Matagorda and Wharton",
  "National Refuge Spring Turkey drawings",
  "Two verified 2027 public turkey draw opportunities",
  "Find walk-in turkey hunting where it is actually legal",
  "Using TPWD turkey harvest numbers responsibly",
  "TPWD draw and survey data machine-checked " + facts.checkedAt,
  "Machine-checked " + facts.checkedAt,
];
const viewports = [
  { name: "desktop-canonical", width: 1440, height: 900, mobile: false, bypass: false },
  { name: "desktop-cache-bypassed", width: 1440, height: 900, mobile: false, bypass: true },
  { name: "mobile-390", width: 390, height: 844, mobile: true, bypass: false },
  { name: "small-mobile-320", width: 320, height: 720, mobile: true, bypass: false },
];
async function verifySourceMedia(page, origin) {
  const photo = page.locator("main img[alt^='" + turkeyPhoto.alt + "']");
  assert.equal(await photo.count(), 1, "exact sourced turkey photo is required");
  await photo.scrollIntoViewIfNeeded({ timeout: 15000 });
  const photoDetails = await photo.evaluate(async img => {
    let timer;
    const src = img.currentSrc || img.src;
    try {
      await Promise.race([
        img.decode(),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("15s decode deadline")), 15000); }),
      ]);
    } catch (cause) {
      throw new Error("Turkey photograph failed to decode: " + img.alt + " [" + src + "]", { cause });
    } finally { clearTimeout(timer); }
    return { complete: img.complete, width: img.naturalWidth, height: img.naturalHeight, src };
  });
  assert.ok(photoDetails.complete, "credited first-party turkey image must finish loading");
  assert.equal(photoDetails.src, origin + turkeyPhoto.path, "turkey photo must use the exact first-party asset");
  assert.deepEqual([photoDetails.width, photoDetails.height], [turkeyPhoto.width, turkeyPhoto.height], "real source image must decode at pinned dimensions");
  const figure = photo.locator("xpath=ancestor::figure[1]");
  assert.equal(await figure.count(), 1, "photo must have one enclosing figure");
  const attribution = figure.locator("figcaption").getByRole("link", { name: /Robert Burton.*public domain/i });
  assert.equal(await attribution.count(), 1, "photo caption must contain one exact credit/rights link");
  assert.ok(await attribution.isVisible(), "photo credit/rights must be visible");
  assert.equal(await attribution.getAttribute("href"), turkeyPhoto.source, "exact original photo credit/rights source");
  const maps = page.getByRole("region", { name: "Official Texas turkey hunting zone maps" });
  assert.equal(await maps.locator("img").count(), 0, "official maps are source links, not unlicensed copied images");
  for (const { href, name } of officialMapLinks) {
    const link = maps.getByRole("link", { name });
    assert.equal(await link.count(), 1, "one accessible direct official map link");
    assert.equal(await link.getAttribute("href"), href, "exact official TPWD map destination");
    assert.equal(await link.getAttribute("target"), "_blank");
    assert.match(await link.getAttribute("rel") ?? "", /\bnoopener\b/);
    assert.ok(await link.isVisible(), "official map link must be visible");
    await link.focus();
    assert.ok(await link.evaluate(el => document.activeElement === el), "official map link must be keyboard reachable");
  }
}

if (process.argv.includes("--source-media-fixture")) {
  const jsx = readFileSync("src/components/hunting/TurkeySeasonGuide.tsx", "utf8");
  const photo = jsx.match(/<figure>[\s\S]*?<\/figure>/g)?.find(markup => markup.includes(turkeyPhoto.path));
  const maps = jsx.match(/<section\b[^>]*aria-labelledby="turkey-zone-maps"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(photo && maps, "authored photo caption and map region are required");
  const html = (photoMarkup, mapMarkup) => "<main>" + (photoMarkup + mapMarkup).replace(/\bclassName=/g, "class=").replace(/=\{(\d+)\}/g, '="$1"') + "</main>";
  const fixtureOrigin = "http://turkey-media-fixture.invalid";
  const bytes = readFileSync("public" + turkeyPhoto.path);
  const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  try {
    const page = await browser.newPage({ viewport: {width: 390, height: 844} });
    let markup = html(photo, maps);
    await page.route("**/*", route => {
      if (route.request().url() === fixtureOrigin + turkeyPhoto.path) return route.fulfill({contentType:"image/webp",body:bytes});
      if (route.request().url() === fixtureOrigin + "/") return route.fulfill({contentType:"text/html; charset=utf-8",body:markup});
      return route.abort();
    });
    const load = async (photoMarkup, mapMarkup) => {
      markup = html(photoMarkup, mapMarkup);
      await page.goto(fixtureOrigin + "/", {waitUntil:"domcontentloaded"});
    };
    await load(photo, maps);
    await verifySourceMedia(page, fixtureOrigin);
    const scopedOldPhoto = page.locator("main img[alt^='" + turkeyPhoto.alt + "']");
    assert.equal(await page.locator("main figure").filter({has:scopedOldPhoto}).count(), 0, "regression control: old relative selector must not match");
    for (const [changedPhoto, changedMaps, expected] of [
      [photo.replace("public domain", "unknown rights"), maps, /credit\/rights link/],
      [photo.replace("<figcaption", "</figure><figure><figcaption"), maps, /credit\/rights link/],
      [photo.replace("<figcaption", "<figcaption hidden"), maps, /credit\/rights link/],
      [photo.replace(turkeyPhoto.source, "https://example.invalid/wrong"), maps, /exact original photo/],
      [photo, maps.replace(officialMapLinks[0].href, "https://example.invalid/wrong"), /exact official TPWD map/],
    ]) {
      await load(changedPhoto, changedMaps);
      await assert.rejects(verifySourceMedia(page, fixtureOrigin), expected);
    }
    console.log("Turkey source media Chromium fixture passed: exact authored photo, credit, official map links and five negative controls");
  } finally { await browser.close(); }
  process.exit(0);
}

await mkdir(proofDir, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const results = [];
try {
  for (const spec of viewports) {
   for (let attempt=1; attempt<=2; attempt++) {
    const context = await browser.newContext({
      viewport: { width: spec.width, height: spec.height },
      deviceScaleFactor: 1,
      isMobile: spec.mobile,
      hasTouch: spec.mobile,
      serviceWorkers: "block",
      extraHTTPHeaders: { "Cache-Control": "no-cache", Pragma: "no-cache" },
    });
    await context.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net|facebook\.com\/tr|\/api\/analytics|\/api\/track)/i, route => route.abort());
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    const requestUrl = canonical + (spec.bypass ? "?__td_turkey_browser_audit=" + runToken : "");
    try {
      const response = await page.goto(requestUrl, { waitUntil: "domcontentloaded", timeout: 60000 });
      assert.equal(response?.status(), 200, spec.name + " HTTP status");
      assert.equal(new URL(page.url()).pathname, "/hunting/turkey-hunting", "no unexpected redirect");
      await page.locator("main h1").first().waitFor({ state: "visible", timeout: 25000 });
      const snapshot = await page.evaluate(() => {
        const main = document.querySelector("main");
        const meta = (selector) => document.querySelector(selector)?.getAttribute("content") || "";
        const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')]
          .flatMap(el => {
            try {
              const obj = JSON.parse(el.textContent || "{}");
              return Array.isArray(obj["@graph"]) ? obj["@graph"] : [obj];
            } catch { return [{ "@type": "InvalidJSONLD" }]; }
          });
        return {
          title: document.title,
          description: meta('meta[name="description"]'),
          h1: [...document.querySelectorAll("main h1")].map(el => el.textContent?.trim()),
          canonicalLinks: [...document.querySelectorAll('link[rel="canonical"]')].map(el => el.href),
          robots: meta('meta[name="robots"]'),
          ogType: meta('meta[property="og:type"]'),
          ogImage: meta('meta[property="og:image"]'),
          ogUrl: meta('meta[property="og:url"]'),
          pageText: main?.innerText || "",
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          mainImages: [...(main?.querySelectorAll("img") || [])].map(img => ({
            src: img.currentSrc || img.src, alt: img.alt, width: img.naturalWidth, complete: img.complete,
          })),
          links: [...(main?.querySelectorAll("a[href]") || [])].map(a => ({
            href: a.href, rel: a.rel, target: a.target,
            sponsored: !!a.dataset.commercialPartner,
          })),
          faqCount: main?.querySelectorAll("details").length || 0,
          schemas: jsonLd.map(item => ({ type: item["@type"], dateModified: item.dateModified, headline: item.headline, url: item.url })),
          headings: [...(main?.querySelectorAll("h2, h3") || [])].map(h => h.textContent?.trim()),
        };
      });
      assert.equal(snapshot.h1.length, 1, spec.name + " exactly one main H1");
      assert.match(snapshot.h1[0], /turkey/i, "correct species headline");
      assert.ok(snapshot.title.length > 25 && /turkey/i.test(snapshot.title), "SEO title");
      assert.ok(snapshot.description.length >= 70, "SEO description");
      assert.deepEqual(snapshot.canonicalLinks, [canonical], "one exact canonical, even when cache-busted");
      assert.doesNotMatch(snapshot.robots, /noindex/i, "indexable turkey page");
      assert.equal(snapshot.ogUrl, canonical, "canonical social URL");
      assert.equal(snapshot.ogType, "article", "turkey page must be marked as article, not website");
      assert.match(snapshot.ogImage, /fws\.gov.*rio_grande_wild_turkey/i, "specific licensed turkey social image");
      assert.ok(snapshot.overflow <= 3, spec.name + " horizontal overflow " + snapshot.overflow + "px");
      assert.ok(snapshot.schemas.some(schema => schema.type === "Article" && schema.dateModified), "dated Article JSON-LD");
      assert.ok(snapshot.schemas.some(schema => schema.type === "FAQPage"), "FAQ structured data");
      assert.ok(snapshot.schemas.some(schema => schema.type === "BreadcrumbList"), "breadcrumb structured data");
      assert.ok(snapshot.faqCount >= 8, "real accessible FAQ disclosure controls");
      assert.ok(snapshot.headings.some(h => h.includes("Official 2026–27 wild turkey season dates")), "season table section");
      for (const marker of essentialText) assert.ok(snapshot.pageText.includes(marker), spec.name + " stale or missing: " + marker);
      for (const row of calendar.rows) assert.ok(snapshot.pageText.includes(row.dates), "official season date missing: " + row.id);

      await verifySourceMedia(page, origin);
      for (const item of snapshot.mainImages) {
        assert.ok(item.alt && item.alt.trim().length >= 12, "descriptive alt text on all article images");
        assert.ok(item.src.startsWith("https://"), "article images must use HTTPS");
      }
      assert.ok(snapshot.links.length >= 14, "authority page must retain source and internal links");
      for (const link of snapshot.links) {
        assert.ok(/^https?:/.test(link.href), "invalid main link scheme: " + link.href);
        if (link.target === "_blank") assert.ok(link.rel.includes("noopener") || link.rel.includes("noreferrer"), "external link safety (noreferrer implies noopener)");
        if (link.sponsored) assert.ok(link.rel.includes("sponsored") && link.rel.includes("nofollow"), "affiliate disclosure rel");
      }
      assert.ok(snapshot.pageText.includes("Affiliate disclosure:"), "visible affiliate disclosure");
      assert.ok(snapshot.links.some(l => l.href.startsWith("https://tpwd.texas.gov/regulations/outdoor-annual/regs/animals/turkey")), "official turkey regulation link");
      assert.ok(snapshot.links.some(l => l.href.startsWith("https://tpwd.texas.gov/huntwild/hunt/public/annual_public_hunting/search.phtml")), "official public legal-game finder link");
      if (spec.name === "desktop-canonical") {
        for (const path of ["/hunting", "/hunting/public-hunting", "/hunting/texas-hunting-license", "/hunting/drawn-hunts"]) {
          assert.ok(snapshot.links.some(link => new URL(link.href).pathname === path), "missing internal link " + path);
          // A published Worker can occasionally hit an isolated cold SSR 25s
          // timeout while its next request passes. Retry only transport
          // timeouts and transient 5xx, never broken links/4xx or a content
          // assertion. Every internal route still MUST return HTTP 2xx.
          let verified = false;
          for (let attempt = 1; attempt <= 3; attempt++) {
            try {
              const internal = await context.request.get(origin + path + "?__td_turkey_link_check=" + runToken, {
                timeout: 25000, headers: { "Cache-Control": "no-cache", Pragma: "no-cache" },
              });
              if (internal.ok()) { verified = true; break; }
              if (![500, 502, 503, 504].includes(internal.status()) || attempt === 3)
                throw Error("broken linked TexasDefined route " + path + ": HTTP " + internal.status());
              console.warn("TURKEY_TRANSIENT_LINK_SERVER_HTTP", JSON.stringify({path,attempt,status:internal.status()}));
            } catch (error) {
              if (error?.name !== "TimeoutError" || attempt === 3) throw error;
              console.warn("TURKEY_TRANSIENT_LINK_TIMEOUT", JSON.stringify({path,attempt}));
            }
          }
          assert.ok(verified, "linked TexasDefined route was not verified: " + path);
        }
      }
      assert.equal(errors.length, 0, "browser runtime errors: " + errors.join(" | "));
      await page.screenshot({ path: proofDir + "/" + spec.name + ".png", fullPage: true, timeout: 45000 });
      results.push({ viewport: spec.name, attempt, title: snapshot.title, canonical: snapshot.canonicalLinks[0], imageCount: snapshot.mainImages.length, links: snapshot.links.length, sourceCheck: facts.checkedAt, layoutOverflowPx: snapshot.overflow, schemas: snapshot.schemas.map(s => s.type), errors });
      console.log("TURKEY_BROWSER_VIEWPORT_PASS", spec.name);
      break;
    } catch (error) {
      // Only an unresolved image transport/decode timeout receives one fresh-context retry.
      // Real decode rejection, missing assets, content/layout/SEO and every other failure remain fatal.
      if (attempt===1 && String(error).includes("Turkey image decode exceeded 15 seconds:")) {
        console.warn("TURKEY_TRANSIENT_IMAGE_DECODE_TIMEOUT",JSON.stringify({viewport:spec.name,error:String(error)}));
        await page.screenshot({ path: proofDir + "/" + spec.name + "-TIMEOUT-RETRY.png", fullPage: true, timeout: 12000 }).catch(() => {});
        continue;
      }
      await page.screenshot({ path: proofDir + "/" + spec.name + "-FAILED.png", fullPage: true, timeout: 12000 }).catch(() => {});
      results.push({ viewport: spec.name, failure: String(error) });
      throw error;
    } finally {
      await context.close();
    }
   }
  }
  assert.equal(results.length, 4, "all four exact-page viewport/cache variants were tested");
  assert.equal(results[0].title, results[1].title, "canonical and cache-bypassed page titles agree");
  console.log("PASS exact turkey page: canonical + cache-bypass, 1440/390/320px Chrome, responsive layout, all dated season markers, indexed SEO, Article/FAQ schema, loaded credited photos/maps, source and internal links.");
} finally {
  await browser.close();
  await writeFile(proofDir + "/evidence.json", JSON.stringify({ route: canonical, sourceDate: facts.checkedAt, commit: process.env.GITHUB_SHA, results }, null, 2));
}
