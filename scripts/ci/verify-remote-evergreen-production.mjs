import { parseReaderReceipt, requireReaderWorker, SignedReaderWorkerMismatch } from "./reader-postsign-worker.mjs";
import {readFileSync} from "node:fs";
import {verifyStaticEvergreenSitemap} from "./evergreen-static-sitemap-witness.mjs";
const signedReaderReceipt = parseReaderReceipt(process.env);
const ORIGIN = "https://texasdefined.com";
const SITEMAP = `${ORIGIN}/sitemap-evergreen.xml`;
const USER_AGENT = "Mozilla/5.0 TexasDefinedProductionVerifier/1.0";
const MAX_ATTEMPTS = 10;
const RETRY_DELAY_MS = 30_000;
const REQUEST_TIMEOUT_MS = 30_000;

const slugs = [
  "sam-houston-texas-life-legacy", "davy-crockett-texas-alamo-legend", "william-barret-travis-alamo-commander",
  "james-bowie-texas-alamo-life-legend", "stephen-f-austin-father-of-texas", "mirabeau-b-lamar-president-republic-texas",
  "juan-seguin-tejano-texas-revolution", "audie-murphy-texas-war-hero-actor", "chester-nimitz-texas-fleet-admiral",
  "chris-kyle-texas-navy-seal-life-legacy", "heb-texas-grocery-history-culture", "bucees-texas-road-trip-history",
  "king-ranch-texas-history-cattle-legacy", "san-antonio-spurs-texas-basketball-culture",
  "texas-high-school-football-friday-night-lights", "san-antonio-stock-show-rodeo-history-guide",
  "fort-worth-stockyards-history-cattle-culture", "blue-bell-ice-cream-brenham-texas-history",
  "texas-oil-boom-wichita-falls-west-texas-rigs",
];

const heldOriginalValueSlugs = new Set(["james-bowie-texas-alamo-life-legend", "audie-murphy-texas-war-hero-actor"]);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const fetchWithTimeout = (url) => fetch(url, {
  headers: { "user-agent": USER_AGENT }, redirect: "follow", signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
});
const decodeHtml = (value) => value.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&apos;", "'");
const extractAttribute = (html, attribute, value, target) => {
  const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`<[^>]+${attribute}=["']${escaped}["'][^>]+${target}=["']([^"']+)["']`, "i").exec(html)?.[1]
    ?? new RegExp(`<[^>]+${target}=["']([^"']+)["'][^>]+${attribute}=["']${escaped}["']`, "i").exec(html)?.[1] ?? null;
};
const robots = (html) => (html.match(/<meta[^>]+>/gi) ?? []).filter((tag) => /name=["']robots["']/i.test(tag))
  .flatMap((tag) => /content=["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase() ?? []);
const primarySource = (html) => {
  const at = html.indexOf("Primary source:");
  if (at < 0) return null;
  const raw = /<a\b[^>]*href=["']([^"']+)["']/i.exec(html.slice(at, at + 1500))?.[1];
  if (!raw) return null;
  try { const url = new URL(decodeHtml(raw), ORIGIN); return url.protocol === "https:" && url.origin !== ORIGIN ? url.href : null; } catch { return null; }
};

function verifyPrimarySitemap(response, xml, expectedUrl, receipt, cohort, holds) {
  if (response.status !== 200 || response.redirected || response.url !== expectedUrl)
    throw Error("Primary sitemap unavailable at exact origin: " + expectedUrl);
  if (receipt && response.headers.get("x-texasdefined-worker-version") !== receipt.workerVersion)
    throw new SignedReaderWorkerMismatch("Primary sitemap did not have exact signed Worker identity: " + expectedUrl);
  if (!/application\/xml|text\/xml/i.test(response.headers.get("content-type") ?? "") || !/<urlset\b/.test(xml))
    throw Error("Primary sitemap XML witness missing: " + expectedUrl);
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  for (const slug of cohort) {
    const canonical = ORIGIN + "/article/" + slug;
    const path = "/article/" + slug;
    const matching = locs.filter(loc => {
      try { return new URL(loc).pathname === path; } catch { return false; }
    });
    if (holds.has(slug) ? matching.length !== 0 : matching.length !== 1 || matching[0] !== canonical)
      throw Error("Unexpected original-value cohort primary sitemap membership: " + expectedUrl + " " + slug);
  }
  return {origin: new URL(expectedUrl).origin, locCount: locs.length};
}

// Assert exact per-file metadata and an actual user-visible source/rights link.
const exactHeldImageWitness = {
  "james-bowie-texas-alamo-life-legend": { width:1920, height:2754, license:"https://creativecommons.org/publicdomain/zero/1.0/", source:"https://commons.wikimedia.org/wiki/File:Bowie_knife%2C_blade_marked_G._Wostenholm_%26_Son%2C_Washington_Work%2C_I-XL%2C_the_real_IXL_knife%2C_The_Hunters_Companion_-_Lorenzo_de_Zavala_State_Archives_and_Library_Building_-_Austin%2C_Texas_-_DSC08363.jpg", creator:"Daderot" },
  "audie-murphy-texas-war-hero-actor": { width:1104, height:1600, license:"https://commons.wikimedia.org/wiki/File:Audie_Murphy.jpg#Licensing", source:"https://commons.wikimedia.org/wiki/File:Audie_Murphy.jpg", creator:"U.S. Army" },
};
function verifiedHeldImageWitness(slug, html, url) {
  const expected=exactHeldImageWitness[slug]; if(!expected) return false;
  const nodes=[];
  for(const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
    try { const schema=JSON.parse(match[1]); nodes.push(...(schema["@graph"]||[schema])); } catch { return false; }
  }
  const primary=nodes.filter(x=>x["@id"]===url+"#primaryimage"&&x["@type"]==="ImageObject");
  const image=primary[0];
  if(primary.length!==1||image.width!==expected.width||image.height!==expected.height||image.license!==expected.license||image.acquireLicensePage!==expected.source||image.creator?.name!==expected.creator) return false;
  const destinations=[...html.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)].map(x=>decodeHtml(x[1]));
  return destinations.includes(expected.source)&&destinations.includes(expected.license);
}

async function verifyPage(slug) {
  const url = `${ORIGIN}/article/${slug}`;
  try {
    const response = await fetchWithTimeout(url);
    requireReaderWorker(signedReaderReceipt,response.headers,response.url);
    if (response.status !== 200) return console.log(`WAIT page=${response.status} ${url}`), false;
    const html = await response.text();
    if (/Story unavailable|This story is no longer available|page not found|404[^0-9].*not found/i.test(html)) return console.log(`WAIT fallback-page ${url}`), false;
    const canonical = decodeHtml(extractAttribute(html, "rel", "canonical", "href") ?? "");
    if (canonical !== url) return console.log(`WAIT canonical=${JSON.stringify(canonical)} expected=${url}`), false;
    const directives = robots(html);
    const held = heldOriginalValueSlugs.has(slug);
    const tokens = directives.flatMap(d=>d.split(",").map(v=>v.trim()));
    const headerTokens=(response.headers.get("x-robots-tag")??"").toLowerCase().split(",").map(v=>v.trim());
    if (held ? headerTokens.includes("index") || headerTokens.includes("nofollow") : headerTokens.includes("noindex") || headerTokens.includes("nofollow")) return console.log(`WAIT conflicting X-Robots-Tag ${url}`),false;
    if (held ? (!tokens.includes("noindex") || !tokens.includes("follow") || tokens.includes("index") || tokens.includes("nofollow")) : (!tokens.includes("index") || !tokens.includes("follow") || tokens.includes("noindex") || tokens.includes("nofollow")))
      return console.log(`WAIT robots=${directives.join(" | ")} ${url}`), false;
    const decoded = decodeHtml(html);
    if (!/"@type"\s*:\s*"Article"/.test(decoded)) return console.log(`WAIT Article-schema ${url}`), false;
    if (slug === "james-bowie-texas-alamo-life-legend") {
      for (const marker of ["Read the evidence: two letters, eleven days apart","Three kinds of evidence for the business and marriage story","A source-based way to visit or study Bowie","https://www.tsl.texas.gov/sites/default/files/public/tslac/exhibits/homefortexashistory/TravisltrFeb13_transcript.pdf","/treasures/republic/alamo/travis-full-text.html","collections.briscoecenter.org/repositories/2/resources/2048","authority-sources-heading"]) if (!decoded.includes(marker)) return console.log(`WAIT exact Bowie reviewed primary-evidence marker ${marker}`),false;
    }
    if (slug === "audie-murphy-texas-war-hero-actor") {
      for (const marker of ["How to read three different accounts of Murphy","A North Texas research and museum trail","28 medals","33 awards","cottonmuseum.com/visit/","CREC-2024-01-11-pt1-PgE26-4.htm","authority-sources-heading"]) if (!decoded.includes(marker)) return console.log(`WAIT exact Audie reviewed evidence marker ${marker}`),false;
    }
    if (held && !verifiedHeldImageWitness(slug,html,url)) return console.log(`WAIT exact held image rights or dimensions ${url}`),false;
    const source = primarySource(decoded);
    if (!source || !decoded.includes("Sources and further reading")) return console.log(`WAIT sources ${url}`), false;
    const heroRaw = extractAttribute(html, "property", "og:image", "content");
    if (!heroRaw) return console.log(`WAIT hero-metadata ${url}`), false;
    const hero = new URL(decodeHtml(heroRaw), ORIGIN).href;
    const image = await fetchWithTimeout(hero);
    if (image.status !== 200 || !(image.headers.get("content-type") ?? "").toLowerCase().startsWith("image/"))
      return console.log(`WAIT hero=${image.status} ${hero} (${url})`), false;
    console.log(`PASS page=200 canonical=${held ? "held-noindex" : "indexable"} schema=Article sources=https hero=200 ${url} source=${source}`);
    return true;
  } catch (error) {
    if(error instanceof SignedReaderWorkerMismatch) throw error;
    console.log(`WAIT request-error ${url}: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
  let sitemap = "";
  let sitemapStatus = 0;
  try {
    const response = await fetchWithTimeout(SITEMAP);
    if(signedReaderReceipt){
      const expectedBytes=readFileSync(new URL("../../public/sitemap-evergreen.xml",import.meta.url));
      const verified=await verifyStaticEvergreenSitemap(signedReaderReceipt,response,expectedBytes);
      sitemapStatus=response.status;sitemap=verified.xml;
      console.log("Exact evergreen static sitemap evidence "+JSON.stringify(verified.evidence));
    } else {sitemapStatus=response.status;sitemap=await response.text();}
  }
  catch (error) { if(error instanceof SignedReaderWorkerMismatch) throw error; console.log(`WAIT evergreen-sitemap=request-error ${error instanceof Error ? error.message : String(error)}`); }
  let failures = 0;
  for (const slug of slugs) {
    const url = `${ORIGIN}/article/${slug}`;
    if (sitemapStatus !== 200 || sitemap.includes(`<loc>${url}</loc>`) === heldOriginalValueSlugs.has(slug)) { console.log(`WAIT evergreen-sitemap=${sitemapStatus} unexpected-membership=${url}`); failures += 1; continue; }
    if (!(await verifyPage(slug))) failures += 1;
  }
  if (!failures) {
    // One bounded read per origin after cohort checks, not a second crawl.
    for (const sitemapOrigin of [ORIGIN, "https://texasdefined-site.freddy-coppola.workers.dev"]) {
      const expectedUrl = sitemapOrigin + "/sitemap.xml";
      const primary = await fetchWithTimeout(expectedUrl);
      const proof = verifyPrimarySitemap(primary, await primary.text(), expectedUrl, signedReaderReceipt, slugs, heldOriginalValueSlugs);
      console.log("Exact original-value primary sitemap evidence " + JSON.stringify(proof));
    }
    if(signedReaderReceipt) console.log("Exact remote evergreen document evidence "+JSON.stringify(signedReaderReceipt));
    console.log("All 19 remote evergreen articles are live, canonical, sourced, image-backed and structured; 17 indexable in evergreen sitemap, two exact noindex/follow holds excluded.");
    process.exit(0);
  }
  console.log(`Production is not ready for ${failures} cohort check(s); attempt ${attempt}/${MAX_ATTEMPTS}.`);
  if (attempt < MAX_ATTEMPTS) await sleep(RETRY_DELAY_MS);
}
console.error("Remote evergreen production verification failed after deployment propagation window.");
process.exit(1);
