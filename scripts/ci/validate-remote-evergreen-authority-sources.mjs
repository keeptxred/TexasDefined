import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {verifyStaticEvergreenSitemap,EVERGREEN_SITEMAP_URL} from "./evergreen-static-sitemap-witness.mjs";
import {requireReaderWorker,SignedReaderWorkerMismatch} from "./reader-postsign-worker.mjs";

const REQUIRED_SLUGS = [
  "sam-houston-texas-life-legacy",
  "davy-crockett-texas-alamo-legend",
  "william-barret-travis-alamo-commander",
  "james-bowie-texas-alamo-life-legend",
  "stephen-f-austin-father-of-texas",
  "mirabeau-b-lamar-president-republic-texas",
  "juan-seguin-tejano-texas-revolution",
  "audie-murphy-texas-war-hero-actor",
  "chester-nimitz-texas-fleet-admiral",
  "chris-kyle-texas-navy-seal-life-legacy",
  "heb-texas-grocery-history-culture",
  "bucees-texas-road-trip-history",
  "king-ranch-texas-history-cattle-legacy",
  "san-antonio-spurs-texas-basketball-culture",
  "texas-high-school-football-friday-night-lights",
  "san-antonio-stock-show-rodeo-history-guide",
  "fort-worth-stockyards-history-cattle-culture",
  "blue-bell-ice-cream-brenham-texas-history",
  "texas-oil-boom-wichita-falls-west-texas-rigs",
];

const APPROVED_SOURCE_HOSTS = new Set([
  "archive.cdc.gov", "www.justice.gov", "thc.texas.gov", "arlingtoncemetery.mil", "buc-ees.com", "careers.heb.com", "chron.com", "fortworthtexas.gov", "gov.texas.gov",
  "history.navy.mil", "king-ranch.com", "newsroom.heb.com", "nba.com", "sanantonio.gov", "sarodeo.com",
  "thealamo.org", "tshaonline.org", "tsl.texas.gov", "uiltexas.org", "www.arlingtoncemetery.mil", "www.bluebell.com",
  "www.chron.com", "www.fda.gov", "www.fortworthtexas.gov", "www.history.navy.mil", "www.nba.com", "www.navy.mil",
  "www.rrc.texas.gov", "www.sanantonio.gov", "www.sarodeo.com", "www.thealamo.org", "www.tshaonline.org",
  "www.tsl.texas.gov", "www.uiltexas.org",
]);

const sourceUrl = new URL("../../src/data/remote-evergreen-authority-sources.ts", import.meta.url);
const sourceText = readFileSync(sourceUrl, "utf8");
const fallbackUrl = new URL("../../src/data/remote-evergreen-source-fallbacks.ts", import.meta.url);
const fallbackText = readFileSync(fallbackUrl, "utf8");
const queriesUrl = new URL("../../src/data/queries.ts", import.meta.url);
const queriesText = readFileSync(queriesUrl, "utf8");
const articleRouteUrl = new URL("../../src/routes/article.$slug.tsx", import.meta.url);
const articleRouteText = readFileSync(articleRouteUrl, "utf8");
const entries = new Map();
const fallbacks = new Map();

for (const line of sourceText.split(/\r?\n/)) {
  const entryMatch = line.match(/^\s{2}"([^"]+)": \[(.*)\],?$/);
  if (!entryMatch) continue;
  const [, slug, listText] = entryMatch;
  const sources = [];
  const sourcePattern = /\{ label: "([^"]+)", url: "([^"]+)", scope: "([^"]+)" \}/g;
  let match;
  while ((match = sourcePattern.exec(listText)) !== null) sources.push({ label: match[1], url: match[2], scope: match[3] });
  if (!sources.length) throw new Error(`Could not parse authority sources for ${slug}`);
  entries.set(slug, sources);
}

for (const line of fallbackText.split(/\r?\n/)) {
  const match = line.match(/^\s{2}"([^"]+)": \{ name: "([^"]+)", url: "([^"]+)" \},?$/);
  if (!match) continue;
  fallbacks.set(match[1], { name: match[2], url: match[3] });
}

const actualSlugs = [...entries.keys()].sort();
const fallbackSlugs = [...fallbacks.keys()].sort();
const requiredSlugs = [...REQUIRED_SLUGS].sort();
if (JSON.stringify(actualSlugs) !== JSON.stringify(requiredSlugs)) {
  throw new Error(`Evergreen authority cohort mismatch. Expected ${requiredSlugs.join(", ")}; found ${actualSlugs.join(", ")}`);
}
if (JSON.stringify(fallbackSlugs) !== JSON.stringify(requiredSlugs)) {
  throw new Error(`Evergreen primary-source fallback mismatch. Expected ${requiredSlugs.join(", ")}; found ${fallbackSlugs.join(", ")}`);
}

for (const slug of REQUIRED_SLUGS) {
  const sources = entries.get(slug);
  if (!sources || sources.length < 2) throw new Error(`${slug} must have at least two authority sources`);
  const urls = new Set(sources.map((source) => source.url));
  if (urls.size !== sources.length) throw new Error(`${slug} contains duplicate authority-source URLs`);
  for (const source of sources) {
    if (source.label.trim().length < 8) throw new Error(`${slug} has an authority-source label shorter than 8 characters`);
    if (source.scope.trim().length < 20) throw new Error(`${slug} has an authority-source scope shorter than 20 characters`);
    const url = new URL(source.url);
    if (url.protocol !== "https:") throw new Error(`${slug} uses a non-HTTPS authority source: ${source.url}`);
    if (!APPROVED_SOURCE_HOSTS.has(url.hostname) && !(slug === "james-bowie-texas-alamo-life-legend" && url.href === "https://collections.briscoecenter.org/repositories/2/resources/2048") && !(slug === "audie-murphy-texas-war-hero-actor" && ["https://www.govinfo.gov/content/pkg/CREC-2024-01-11/html/CREC-2024-01-11-pt1-PgE26-4.htm","https://cottonmuseum.com/visit/","https://cottonmuseum.com/education/","https://cottonmuseum.com/","https://cottonmuseum.com/faq/"].includes(url.href))) throw new Error(`${slug} uses an unapproved authority-source host: ${url.hostname}`);
  }

  const fallback = fallbacks.get(slug);
  if (!fallback) throw new Error(`${slug} is missing its compact primary-source fallback`);
  if (fallback.name.trim().length < 3) throw new Error(`${slug} has an invalid fallback source name`);
  const fallbackParsedUrl = new URL(fallback.url);
  if (fallbackParsedUrl.protocol !== "https:") throw new Error(`${slug} uses a non-HTTPS fallback source: ${fallback.url}`);
  if (!APPROVED_SOURCE_HOSTS.has(fallbackParsedUrl.hostname)) throw new Error(`${slug} uses an unapproved fallback source host: ${fallbackParsedUrl.hostname}`);
  if (fallback.url !== sources[0].url || fallback.name !== sources[0].label) {
    throw new Error(`${slug} compact fallback must exactly match the first audited authority source`);
  }
}

for (const marker of [
  'const SOURCES_HEADING = "Sources and further reading";',
  'export function ensureRemoteEvergreenSourceFallback(article: Article): Article',
  'const sourceName = article.sourceName?.trim() || fallback.name;',
  'const sourceUrl = article.sourceUrl?.trim() || fallback.url;',
  '{ type: "heading" as const, text: SOURCES_HEADING }',
  'if (updatedAt !== article.updatedAt) return { ...article, sourceName, sourceUrl, body, updatedAt };',
  'return { ...article, sourceName, sourceUrl, body };',
]) {
  if (!fallbackText.includes(marker)) throw new Error(`Compact evergreen source fallback is missing marker: ${marker}`);
}

for (const marker of [
  'import { ensureRemoteEvergreenSourceFallback } from "./remote-evergreen-source-fallbacks";',
  'return prepareArticleForDelivery(ensureRemoteEvergreenSourceFallback(article));',
  'if (localArticle.sourceName && localArticle.sourceUrl) return prepareArticleDetail(localArticle);',
  'return prepareArticleDetail(sourceHydratedLocalArticle);',
  'return remoteArticle ? prepareArticleDetail(remoteArticle) : null;',
]) {
  if (!queriesText.includes(marker)) throw new Error(`Article query is missing synchronous evergreen fallback marker: ${marker}`);
}
if (queriesText.includes('await import("./remote-evergreen-authority-sources")')) {
  throw new Error("Article query must not depend on a runtime dynamic authority-source import for the governed 19-page fallback.");
}

for (const marker of [
  'import { remoteEvergreenAuthoritySources } from "@/data/remote-evergreen-authority-sources";',
  'const [authors, categories, related, destinations, completeGraph] = await Promise.all([',
  'const graph = articleAutoLinkGraph(article, completeGraph);',
  'return { article, authors, categories, related, destinations, graph, imageRights };',
  'const { article, graph, categories, destinations, authors, related, imageRights } = Route.useLoaderData();',
  'const primarySource = articlePrimarySource(article);',
  'citation: primarySource.url',
  'Primary source:',
  'Sources and further reading',
]) {
  if (!articleRouteText.includes(marker)) throw new Error(`Article route is missing SSR authority-source marker: ${marker}`);
}

if (articleRouteText.includes('useSuspenseQuery(articleQuery(')) {
  throw new Error('Article route must render the loader-resolved article directly instead of launching a second suspense article query.');
}

console.log(`Validated ${REQUIRED_SLUGS.length} audited authority records, exact compact synchronous fallbacks, all article delivery paths, and SSR source rendering.`);

// Public-directory XML is an immutable asset, not an HTML Worker document.
// The native fixture uses the actual checked-out bytes and exact 19-key inventory.
const heldOriginalValueSlugs = new Set(["james-bowie-texas-alamo-life-legend", "audie-murphy-texas-war-hero-actor"]);
const readinessPolicy = readFileSync(new URL("../../src/data/fixtures/texas-gateway-index-readiness.ts", import.meta.url),"utf8");
const exactHoldList=readinessPolicy.match(/ARTICLE_ORIGINAL_VALUE_HOLD_SLUGS = new Set<string>\(\[([\s\S]*?)\]\)/)?.[1] ?? "";
assert.deepEqual([...exactHoldList.matchAll(/"([^"]+)"/g)].map(m=>m[1]),[...heldOriginalValueSlugs]);
assert.ok(readinessPolicy.includes("if (ARTICLE_ORIGINAL_VALUE_HOLD_SLUGS.has(article.slug)) return false;"));
// Run the actual shared TypeScript policy against valid full articles and lazy stubs.
const {stripTypeScriptTypes}=await import("node:module");
const actualReadiness=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(readinessPolicy.replace(/^import type[^;]+;\n/m,""))).toString("base64"));
const readinessFixture={id:"remote-exact",brandId:"texasdefined",title:"Reviewed article",dek:"A sufficiently descriptive original article fixture with enough concrete information to meet the declared baseline requirement.",authorId:"historian",hero:{src:"https://example.org/hero.jpg",alt:"Illustration"},sourceName:"Source",sourceUrl:"https://example.org/source",body:[{type:"paragraph",text:"fixture ".repeat(900)}],readingMinutes:8};
for(const slug of REQUIRED_SLUGS){const article={...readinessFixture,slug};const held=heldOriginalValueSlugs.has(slug);assert.equal(actualReadiness.isArticleIndexReady(article),!held);assert.equal(actualReadiness.isArticleDiscoveryReady(article),!held);assert.equal(actualReadiness.shouldNoindexTexasGatewayArticle(article),held);assert.equal(actualReadiness.isArticleDiscoveryReady({...article,body:[]}),!held);}
assert.equal(actualReadiness.isArticleIndexReady({...readinessFixture,slug:"james-bowie-texas-alamo-life-legend-extra"}),true);
const exactStaticBytes = readFileSync(new URL("../../public/sitemap-evergreen.xml", import.meta.url));
const exactStaticPaths = [...exactStaticBytes.toString("utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
assert.deepEqual(exactStaticPaths,REQUIRED_SLUGS.filter(slug=>!heldOriginalValueSlugs.has(slug)).map(slug=>"https://texasdefined.com/article/"+slug));
const witnessReceipt={sourceSha:"4b8a07b05f1652fa3cdd61a2357f6c24aa375239",workerVersion:"7957efc2-922c-4075-8f8d-0e9f935572cf"};
const response=(over={})=>({url:EVERGREEN_SITEMAP_URL,redirected:false,status:200,headers:new Headers({"content-type":"application/xml"}),arrayBuffer:async()=>exactStaticBytes,...over});
const exact=await verifyStaticEvergreenSitemap(witnessReceipt,response(),exactStaticBytes);
assert.equal(exact.xml,exactStaticBytes.toString());assert.equal(exact.evidence.worker,null);assert.equal(exact.evidence.bytes,exactStaticBytes.length);assert.equal(exact.evidence.witness,"exact-static-source-bytes");
const present=await verifyStaticEvergreenSitemap(witnessReceipt,response({headers:new Headers({"content-type":"text/xml; charset=utf-8","x-texasdefined-worker-version":witnessReceipt.workerVersion})}),exactStaticBytes);
assert.equal(present.evidence.worker,witnessReceipt.workerVersion);
for(const over of [{status:503},{status:204},{url:EVERGREEN_SITEMAP_URL+"?wrong=1"},{url:"https://other.example/sitemap-evergreen.xml"},{redirected:true},{headers:new Headers({"content-type":"text/html"})},{headers:new Headers({"content-type":"application/xml","x-texasdefined-worker-version":"wrong"})},{arrayBuffer:async()=>Buffer.concat([exactStaticBytes,Buffer.from(" ")])},{arrayBuffer:async()=>Buffer.alloc(0)}])await assert.rejects(verifyStaticEvergreenSitemap(witnessReceipt,response(over),exactStaticBytes),SignedReaderWorkerMismatch);
await assert.rejects(verifyStaticEvergreenSitemap(null,response(),exactStaticBytes),SignedReaderWorkerMismatch);
await assert.rejects(verifyStaticEvergreenSitemap(witnessReceipt,response(),Buffer.alloc(0)),SignedReaderWorkerMismatch);
assert.throws(()=>requireReaderWorker(witnessReceipt,{},"https://texasdefined.com/article/example"),SignedReaderWorkerMismatch);
console.log("Exact static sitemap source-byte fixture passed: 17 canonical URLs and two exact original-value holds, two positive identity cases, 12 negative controls; HTML Worker identity unchanged.");


// Exercise the actual route key function without importing the unrelated router/data graph.
const primaryRoute = readFileSync(new URL("../../src/routes/sitemap[.]xml.ts", import.meta.url), "utf8");
assert.ok(primaryRoute.includes('import { ARTICLE_ORIGINAL_VALUE_HOLD_SLUGS } from "@/data/fixtures/texas-gateway-index-readiness";'));
const keySource = primaryRoute.slice(primaryRoute.indexOf("function primarySitemapCacheRequest("), primaryRoute.indexOf("const PRIORITY_SEO_LASTMOD"));
// The primary key now also depends on the actual static public-route hold policy.
// Import its exact source and genuine token predicate in isolated fixtures; never substitute an always-eligible result.
const publicRoutesText=readFileSync(new URL("../../src/lib/public-routes.ts",import.meta.url),"utf8");
const tokenSource=readFileSync(new URL("../../src/lib/public-route-tokens.ts",import.meta.url),"utf8");
const actualRouteToken=new Function(stripTypeScriptTypes(tokenSource).replaceAll("export ","")+"\nreturn hasUnresolvedPublicRouteToken;")();
const softballSource=JSON.parse(readFileSync(new URL("../../src/data/softball/published-team-index.json",import.meta.url),"utf8"));
const publicPolicy=new Function("publishedSoftballIndex","hasUnresolvedPublicRouteToken",stripTypeScriptTypes(publicRoutesText.replace(/^import .*;\n/gm,"")).replaceAll("export ","")+"\nreturn {isIndexablePublicPath,INDEXABLE_STATIC_PATHS,NON_INDEXABLE_PUBLIC_PATHS};")(softballSource,actualRouteToken);
const emergencyPath="/find-my-emergency-services";
assert.equal(publicPolicy.isIndexablePublicPath(emergencyPath),false);
assert.equal(publicPolicy.isIndexablePublicPath(emergencyPath+"/other"),true);
assert.equal(publicPolicy.INDEXABLE_STATIC_PATHS.includes(emergencyPath),false);
const actualCacheKey = new Function("ARTICLE_ORIGINAL_VALUE_HOLD_SLUGS", "TEXAS_DEER_AUTHORITY_TOPIC", "FISHING_TECHNIQUES_DIRECTORY_EDITORIAL_UPDATED_AT", "FISHING_TECHNIQUE_RESEARCH_UPDATED_AT", "FISHING_TECHNIQUE_EDITORIAL_UPDATED_AT", "VAN_CITY_COUNTY_LASTMOD", "OUTDOOR_GUIDES_LASTMOD", "MTB_GUIDE_LASTMOD", "STARGAZING_GUIDE_LASTMOD", "outdoorAdmission", "FOOD_BRAND_LASTMOD", "BRAND_ORIGINS_LASTMOD", "MADE_IN_TEXAS_LASTMOD", "ACREAGE_EDITORIAL_REVISION", stripTypeScriptTypes(keySource) + "\nreturn primarySitemapCacheRequest;")(actualReadiness.ARTICLE_ORIGINAL_VALUE_HOLD_SLUGS, {reviewedOn:"fixture"}, "a","b","c","d","e","f","g",{huntsville:{adult:1},rayRoberts:{adult:2},caprock:{adult:3}},"h","i","j","k");
const holdKey = (origin) => new URL(actualCacheKey(new Request(origin+"/sitemap.xml?external=1"),publicPolicy.isIndexablePublicPath(emergencyPath)).url);
const apexKey=holdKey("https://texasdefined.com"), directKey=holdKey("https://texasdefined-site.freddy-coppola.workers.dev");
assert.equal(apexKey.search,directKey.search);
assert.notEqual(apexKey.origin,directKey.origin);
assert.equal(apexKey.searchParams.has("external"),false);
assert.deepEqual(JSON.parse(apexKey.searchParams.get("article-original-value-holds")),[...heldOriginalValueSlugs].sort());
assert.equal(apexKey.searchParams.get("texas-acreage-editorial"),"k");
assert.equal(apexKey.searchParams.get("emergency-original-value-hold"),"held");
assert.equal(directKey.searchParams.get("emergency-original-value-hold"),"held");
// Exercise the actual GET prefix, including the real policy loader before the edge cache,
// without supplying a free isIndexablePublicPath function to the extracted key closure.
const getStart=primaryRoute.indexOf("GET: async ({ request }) => {");
const getEnd=primaryRoute.indexOf("\n        const {\n          getTexasCountyHousingCosts,",getStart);
assert.ok(getStart>=0&&getEnd>getStart);
const getPrefix=primaryRoute.slice(getStart+"GET: ".length,getEnd);
const policyImport='await import("@/lib/public-routes")';
assert.equal(getPrefix.split(policyImport).length,2);
assert.ok(getPrefix.indexOf(policyImport)<getPrefix.indexOf("primarySitemapCacheRequest(request"));
const factory=new Function("primarySitemapCacheRequest","getPrimarySitemapEdgeCache","loadPolicy","console","return ("+stripTypeScriptTypes(getPrefix.replace(policyImport,"await loadPolicy()")+"\nreturn cacheRequest; }")+")");
async function exerciseActualGet(origin,hit){
  const observed=[];
  const body=new Response("<urlset/>",{headers:{"content-type":"application/xml"}});
  const run=factory(actualCacheKey,()=>({match:async req=>{observed.push(["cache",req.url]);return hit?body:undefined;}}),async()=>{observed.push(["policy"]);return publicPolicy;},console);
  const result=await run({request:new Request(origin+"/sitemap.xml?external=1")});
  assert.deepEqual(observed,[["policy"],["cache",holdKey(origin).href]]);
  assert.equal(hit?result:result.url,hit?body:holdKey(origin).href);
}
for(const origin of [apexKey.origin,directKey.origin])for(const hit of [true,false])await exerciseActualGet(origin,hit);
const emergencyHoldList=publicPolicy.NON_INDEXABLE_PUBLIC_PATHS;
const emergencyIndex=emergencyHoldList.indexOf(emergencyPath);
assert.ok(emergencyIndex>=0);
try {
  emergencyHoldList.splice(emergencyIndex,1);
  assert.equal(publicPolicy.isIndexablePublicPath(emergencyPath),true);
  for(const origin of [apexKey.origin,directKey.origin]){
    const restoredKey=holdKey(origin);
    assert.equal(restoredKey.searchParams.get("emergency-original-value-hold"),"eligible");
    assert.notEqual(restoredKey.search,apexKey.search);
    assert.equal(restoredKey.searchParams.get("article-original-value-holds"),apexKey.searchParams.get("article-original-value-holds"));
  }
  for(const origin of [apexKey.origin,directKey.origin])for(const hit of [true,false])await exerciseActualGet(origin,hit);
  emergencyHoldList.push(emergencyPath+"/other");
  assert.equal(publicPolicy.isIndexablePublicPath(emergencyPath+"/other"),false);
  assert.equal(holdKey(apexKey.origin).searchParams.get("emergency-original-value-hold"),"eligible");
  emergencyHoldList.pop();
} finally { emergencyHoldList.splice(emergencyIndex,0,emergencyPath); }
assert.equal(holdKey(apexKey.origin).href,apexKey.href);
assert.equal(holdKey(directKey.origin).href,directKey.href);
const policyHolds=actualReadiness.ARTICLE_ORIGINAL_VALUE_HOLD_SLUGS;
const oldHolds=[...policyHolds];
try {
  policyHolds.clear(); oldHolds.reverse().forEach(slug=>policyHolds.add(slug));
  assert.equal(holdKey(apexKey.origin).href,apexKey.href);
  policyHolds.delete(oldHolds[0]);
  assert.notEqual(holdKey(apexKey.origin).href,apexKey.href);
  policyHolds.clear();
  assert.equal(holdKey(apexKey.origin).searchParams.get("article-original-value-holds"),"[]");
} finally {policyHolds.clear();oldHolds.forEach(slug=>policyHolds.add(slug));}
const liveVerifier = readFileSync(new URL("./verify-remote-evergreen-production.mjs", import.meta.url),"utf8");
const primaryWitnessSource=liveVerifier.slice(liveVerifier.indexOf("function verifyPrimarySitemap("),liveVerifier.indexOf("async function verifyPage("));
const actualPrimaryWitness=new Function("ORIGIN","SignedReaderWorkerMismatch",primaryWitnessSource+"\nreturn verifyPrimarySitemap;")("https://texasdefined.com",SignedReaderWorkerMismatch);
const primaryXml="<urlset>"+exactStaticPaths.map(loc=>"<url><loc>"+loc+"</loc></url>").join("")+"</urlset>";
for(const origin of [apexKey.origin,directKey.origin]){
  const url=origin+"/sitemap.xml";
  const res={status:200,redirected:false,url,headers:new Headers({"content-type":"application/xml","x-texasdefined-worker-version":witnessReceipt.workerVersion})};
  assert.equal(actualPrimaryWitness(res,primaryXml,url,witnessReceipt,REQUIRED_SLUGS,heldOriginalValueSlugs).locCount,17);
  for(const slug of heldOriginalValueSlugs) assert.throws(()=>actualPrimaryWitness(res,primaryXml.replace("</urlset>","<loc>"+origin+"/article/"+slug+"</loc></urlset>"),url,witnessReceipt,REQUIRED_SLUGS,heldOriginalValueSlugs));
  assert.throws(()=>actualPrimaryWitness(res,primaryXml.replace("<loc>"+exactStaticPaths[0]+"</loc>",""),url,witnessReceipt,REQUIRED_SLUGS,heldOriginalValueSlugs));
  assert.throws(()=>actualPrimaryWitness({...res,redirected:true},primaryXml,url,witnessReceipt,REQUIRED_SLUGS,heldOriginalValueSlugs));
  assert.throws(()=>actualPrimaryWitness({...res,headers:new Headers({"content-type":"application/xml","x-texasdefined-worker-version":"wrong"})},primaryXml,url,witnessReceipt,REQUIRED_SLUGS,heldOriginalValueSlugs),SignedReaderWorkerMismatch);
}
console.log("Actual original-value hold cache-key and both-origin primary XML witness controls passed.");
