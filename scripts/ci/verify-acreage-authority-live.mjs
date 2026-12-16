import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { load } from "cheerio";

const origin = "https://texasdefined.com";
const path = "/article/texas-first-year-acreage";
const canonical = origin + path;
const dir = ".artifacts/texas-acreage-authority";
const report = { checkedAt: new Date().toISOString(), canonical, checks: [], browser: [] };
const failures = [];
const check = (name, pass, evidence = "") => {
  report.checks.push({ name, pass: Boolean(pass), evidence });
  if (!pass) failures.push(name);
};
await mkdir(dir, { recursive: true });
const get = async (url) => {
  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(45_000), headers: { "user-agent": "TexasDefined scoped editorial acceptance/1.0" } });
  if (!response.ok || response.headers.get("cf-mitigated") === "challenge") throw new Error(`${url}: HTTP ${response.status}`);
  return response;
};
try {
  const response = await get(canonical);
  const $ = load(await response.text());
  const graph = $('script[type="application/ld+json"]').toArray().flatMap(node => {
    const value = JSON.parse($(node).text()); return value["@graph"] ?? [value];
  });
  const article = graph.find(node => node["@type"] === "Article");
  const person = graph.find(node => node["@type"] === "Person" && node.name === "Braden Chupp");
  const citations = article?.citation ?? [];
  check("200, one H1, exact canonical, indexable", response.status === 200 && $("h1").length === 1 && $('link[rel="canonical"]').length === 1 && $('link[rel="canonical"]').attr("href") === canonical && !/noindex/i.test($('meta[name="robots"]').attr("content") ?? "") && !/noindex/i.test(response.headers.get("x-robots-tag") ?? ""));
  check("specific, complete search title and description", $("title").text().includes("Tractor vs. Mini Skid Steer") && $('meta[name="description"]').attr("content")?.endsWith("rent-versus-buy costs."));
  check("unique original contributor and 15 sources", person && article?.author?.["@id"] === person["@id"] && citations.length === 15 && new Set(citations).size === 15);
  check("explicit topical Article entities only", article?.about?.map(node => node.name).join("|") === "Texas rural acreage ownership|Compact utility loaders and mini skid steers|Compact tractors|Brush, driveway and fence maintenance" && article?.mentions?.length === 4 && !/county\/(clay|hill|limestone|real)|padre-island-national-seashore|wildlife-species\/bobcat/i.test(JSON.stringify([article?.about, article?.mentions])));
  check("comparison table SSR with header scope and four options", $('section[aria-labelledby="acreage-decision-title"] table tbody tr').length === 4 && $('section[aria-labelledby="acreage-decision-title"] th[scope="col"]').length === 2 && $('section[aria-labelledby="acreage-decision-title"] th[scope="row"]').length === 4);
  const faq = $("h3").toArray().filter(h => $(h).text().trim().endsWith("?"));
  check("six separately headed FAQs", faq.length === 6);
  const intro = $("main").text();
  const note = $("#acreage-editorial-disclosure");
  const early = $("#acreage-affiliation-disclosure");
  const notesHeading = $("#authority-sources-heading");
  const disclosureText = note.text();
  const leadIndex = intro.indexOf("You closed on the land.");
  const faqIndex = intro.indexOf("Will cutting brush once keep it from returning?");
  const noteIndex = intro.indexOf(disclosureText);
  check("short commercial affiliation near byline before body", early.length === 1 && early.text().includes("Chupp Industrial sells equipment.") && early.find('a[href="#authority-sources-heading"]').length === 1 && intro.indexOf(early.text()) >= 0 && intro.indexOf(early.text()) < leadIndex);
  check("complete original editorial disclosure moved after FAQs into sources", note.length === 1 && notesHeading.text() === "Editorial Transparency & Sources" && note.closest('section[aria-labelledby="authority-sources-heading"]').length === 1 && note.next("ul").find("li").length === 15 && leadIndex >= 0 && faqIndex > leadIndex && noteIndex > faqIndex && disclosureText.includes("not a product endorsement or a paid placement") && disclosureText.includes("Oklahoma shop, not on a Texas property") && disclosureText.includes("Sources checked December 15, 2026") && intro.split("Guest contributor Braden Chupp of Chupp Industrial supplied the original article").length === 2);
  check("all quick navigation targets exist", $('nav[aria-label="Jump to acreage planning topics"] a').toArray().length === 6 && $('nav[aria-label="Jump to acreage planning topics"] a').toArray().every(a => $(a).attr("href")?.startsWith("#") && $($(a).attr("href")).length === 1));
  check("qualified commercial link", $('a[href="https://chuppindustrial.com/products/mini-skid-steers"]').length === 1 && $('a[href="https://chuppindustrial.com/products/mini-skid-steers"]').attr("rel")?.split(/\s+/).includes("nofollow"));
  for (const link of ["/article/buying-land-in-texas-guide", "/article/texas-ecoregions-habitats-guide", "/article/texas-rural-wells-water-guide", "/article/texas-septic-systems-homeowner-guide", "/article/texas-wildfire-home-protection-guide", "/real-estate", "/authors/braden-chupp"]) {
    check("outbound live " + link, $('a[href="' + link + '"]').length > 0 && (await get(origin + link)).status === 200);
  }
  for (const link of ["/article/buying-land-in-texas-guide", "/article/texas-ecoregions-habitats-guide", "/real-estate", "/texas-living", "/authors/braden-chupp"]) {
    const doc = load(await (await get(origin + link)).text());
    check("inbound discovery " + link, doc('a[href="' + path + '"]').length > 0);
  }
  for (const name of ["auger-bits", "brush-cutter", "grapple-bucket"]) {
    const src = "/images/editorial/texas-first-year-acreage/" + name + ".webp";
    const img = $('img[src="' + src + '"]');
    const bytes = Buffer.from(await (await get(origin + src)).arrayBuffer());
    check("original image and accessible attributes " + name, img.length === 1 && Boolean(img.attr("alt") && img.attr("width") && img.attr("height")) && bytes.toString("ascii",8,12) === "WEBP", bytes.length);
  }
  const sitemapResponse = await get(origin + "/sitemap.xml");
  const xml = load(await sitemapResponse.text(), { xmlMode: true });
  const rows = xml("url").toArray().filter(node => xml(node).find("loc").text() === canonical);
  check("exactly one live canonical sitemap row with honest material edit date", rows.length === 1 && xml(rows[0]).find("lastmod").text().startsWith("2026-12-15"), { count: rows.length, lastmod: rows.length ? xml(rows[0]).find("lastmod").text() : null, age: sitemapResponse.headers.get("age") });
  const rss = await (await get(origin + "/rss.xml")).text();
  check("RSS discovery", rss.includes(canonical));
} catch (error) { check("live SSR and discovery verification completed", false, String(error)); }
// Use isolated, pinned browser dependencies installed only when this article changes.
const require = createRequire("/tmp/texasdefined-acreage-qa/package.json");
let browser;
try {
  const { chromium } = require("playwright-core");
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
  for (const width of [320,390,1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width < 500, hasTouch: width < 500, deviceScaleFactor: 1, reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    try {
      const response = await page.goto(canonical, { waitUntil: "domcontentloaded", timeout: 45_000 });
      await page.locator("#acreage-decision-title").waitFor({ state: "visible", timeout: 25_000 });
      await page.waitForFunction(() => { const img = document.querySelector('img[src*="texas-first-year-acreage/auger-bits"]'); return img?.complete && img.naturalWidth > 0; }, null, { timeout: 25_000 });
      await page.screenshot({ path: `${dir}/hero-${width}.png`, animations: "disabled" });
      const data = await page.evaluate(() => ({
        viewport: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        headings: document.querySelectorAll("h1").length,
        main: document.querySelectorAll("main").length,
        comparison: document.querySelector("section[aria-labelledby='acreage-decision-title'] table")?.getBoundingClientRect().width,
        targets: [...document.querySelectorAll("nav[aria-label='Jump to acreage planning topics'] a")].every(el => !!document.getElementById(el.hash.slice(1))),
      }));
      report.browser.push({ width, status: response?.status(), ...data, errors });
      check("Chrome " + width + "px: readable layout and functional anchors", response?.ok() && data.scrollWidth <= data.viewport + 2 && data.headings === 1 && data.main === 1 && data.comparison <= data.viewport && data.targets && errors.length === 0, data);
      await page.locator("#acreage-decision-title").scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${dir}/decision-${width}.png`, animations: "disabled" });
      await page.locator("nav[aria-label='Jump to acreage planning topics'] a").first().focus();
      check("Chrome " + width + "px: keyboard focus on jump link", await page.locator("nav[aria-label='Jump to acreage planning topics'] a").first().evaluate(el => document.activeElement === el));
    } catch(error) { check("Chrome " + width + "px", false, String(error)); }
    finally { await context.close(); }
  }
} catch(error) { check("Chrome launch", false, String(error)); }
finally { await browser?.close(); }
report.failures = failures;
await writeFile(dir + "/result.json", JSON.stringify(report,null,2));
console.log("ACREAGE_AUTHORITY_LIVE", JSON.stringify(report));
if (failures.length) process.exitCode = 1;
