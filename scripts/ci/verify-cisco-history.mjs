import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { ciscoSantaClausBankRobberyArticle as article } from "../../src/data/fixtures/cisco-santa-claus-bank-robbery.ts";
import { isArticleIndexReady, articleBodyWordCount } from "../../src/data/fixtures/texas-gateway-index-readiness.ts";
import { imageRightsFor } from "../../src/data/image-rights.ts";
import { localArticleAuthoritySources } from "../../src/data/local-article-authority-sources.ts";
const canonical = "https://texasdefined.com/article/cisco-santa-claus-bank-robbery";
const path = new URL(canonical).pathname;
const sources = localArticleAuthoritySources[article.slug];
// Bind machine-readable rights to the same exact primary hero that is shown
// and credited on this article. A visible link alone is not ImageObject rights.
const expectedHeroRights = {
  license: "https://creativecommons.org/licenses/by-sa/4.0/",
  creator: { "@type": "Person", name: "Renelibrary" },
  acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Downtown_Cisco_1.jpg",
  copyrightNotice: "© Renelibrary",
};
const primaryImageId = canonical + "#primaryimage";
// The established delivery adapter rewrites this exact Commons URL to our
// own /media/remote endpoint. Verify the delivered URL rather than the raw fixture.
const deliveredHeroUrl = "https://texasdefined.com/media/remote?url=" + encodeURIComponent(article.hero.src);
const expectedHeroImage = {
  "@type": "ImageObject", "@id": primaryImageId, url: deliveredHeroUrl,
  contentUrl: deliveredHeroUrl, caption: article.hero.alt, width: 1280, height: 853,
  representativeOfPage: true, creditText: article.hero.credit, ...expectedHeroRights,
};
const expectedOg = { image: deliveredHeroUrl, width: "1280", height: "853" };
function verifyHeroSchema(schemas) {
  const graph = schemas.flatMap(s => Array.isArray(s["@graph"]) ? s["@graph"] : [s]);
  const images = graph.filter(s => s["@id"] === primaryImageId);
  assert.equal(images.length, 1, "one exact article primary ImageObject");
  for (const [key, value] of Object.entries(expectedHeroImage)) {
    assert.deepEqual(images[0][key], value, "primary ImageObject " + key);
  }
  const articles = graph.filter(s => s["@id"] === canonical + "#article");
  assert.equal(articles.length, 1);
  assert.deepEqual(articles[0].image, [{ "@id": primaryImageId }]);
}
function verifyHeroOg(og, robots) {
  assert.deepEqual(og, expectedOg);
  assert.ok(robots.split(",").map(v=>v.trim()).includes("max-image-preview:large"));
}
for (const src of [article.hero.src, "/remote?url="+encodeURIComponent(article.hero.src), "/media/remote?url="+encodeURIComponent("/remote?url="+encodeURIComponent(article.hero.src))]) assert.deepEqual(imageRightsFor(src), expectedHeroRights);
for (const src of [
  article.hero.src.replace("thumb.wikimedia.org", "thumb.wikimedia.org.example.com"),
  article.hero.src.replace("1280px-Downtown", "640px-Downtown"),
  article.hero.src+"?replacement=true", "https://example.com/Downtown_Cisco_1.jpg?source=thumb.wikimedia.org",
  "/images/Downtown_Cisco_1.jpg", "/remote?url="+encodeURIComponent("https://example.com/Downtown_Cisco_1.jpg"),
  "/remote?url="+encodeURIComponent(article.hero.src)+"&url="+encodeURIComponent("https://example.com"),
  "https://evil.example/remote?url="+encodeURIComponent(article.hero.src),
]) assert.equal(imageRightsFor(src), null, src);
const heroGraph = [{"@graph":[expectedHeroImage, {"@id":canonical+"#article", image:[{"@id":primaryImageId}]}]}];
verifyHeroSchema(heroGraph);
for (const mutate of [
  g=>delete g[0]["@graph"][0].license,
  g=>g[0]["@graph"][0].creator.name="Other",
  g=>g[0]["@graph"][0].contentUrl="https://example.com/Downtown_Cisco_1.jpg",
  g=>g[0]["@graph"][0].acquireLicensePage="https://example.com/",
  g=>g[0]["@graph"][0].width=640,
  g=>g[0]["@graph"][1].image=[],
  g=>g[0]["@graph"].push(g[0]["@graph"][0]),
]) { const bad=structuredClone(heroGraph);mutate(bad);assert.throws(()=>verifyHeroSchema(bad)); }
verifyHeroOg(expectedOg, "index, follow, max-image-preview:large");
assert.throws(()=>verifyHeroOg({...expectedOg,width:"640"}, "index, follow, max-image-preview:large"));
assert.throws(()=>verifyHeroOg(expectedOg, "index, follow"));
console.log("Cisco exact primary ImageObject, preview and source rights: 5 positive, 17 negative controls passed.");

const read = p => readFileSync(p,"utf8");
const check = a => {
 assert.equal(a.slug,article.slug);
 assert.ok(isArticleIndexReady(a));
 assert.ok(articleBodyWordCount(a)>=1200);
 assert.equal(a.readingMinutes,Math.ceil(articleBodyWordCount(a)/220));
 assert.ok(a.dek.length>=120 && a.dek.length<=160);
 assert.ok(a.title.length<=48);
 assert.ok(a.body.filter(b=>b.type==="heading").length>=8);
 assert.ok(a.body.some(b=>b.type==="paragraph"&&b.text.includes("254-442-2537")&&b.text.includes("different opening schedules")));
 assert.ok(a.internalLinks.some(l=>l.href==="/county/eastland"));
 assert.ok(a.internalLinks.some(l=>l.href==="/texas-history"));
 assert.match(a.hero.credit,/Renelibrary.*CC BY-SA 4.0/);
 assert.match(a.hero.alt,/2015/);
 assert.match(a.hero.src,/Downtown_Cisco_1[.]jpg/);
 assert.ok(sources.length>=8 && new Set(sources.map(s=>s.url)).size===sources.length);
 assert.ok(sources.some(s=>s.url.includes("atlas.thc.texas.gov/Details/5133001782")));
 assert.ok(sources.some(s=>s.url.includes("texashistory.unt.edu/ark:/67531/metapth1927584")));
 assert.ok(sources.some(s=>s.url.includes("tsl.texas.gov/exhibits/prisons")));
};
check(article);
for(const mutate of [a=>a.body=[],a=>a.internalLinks=[],a=>a.hero.credit="",a=>a.dek="Too short",a=>a.readingMinutes=99]){
 const c=structuredClone(article);mutate(c);assert.throws(()=>check(c));
}
for(const [file,token] of [
 ["src/data/fixtures/lazy-historic-supporting.ts", 'import("./cisco-santa-claus-bank-robbery")'],
 ["src/routes/texas-history.lazy.tsx",'slug: "cisco-santa-claus-bank-robbery"'],
 ["src/data/fixtures/eastland-county-eastland-cisco-ranger-oil-cross-timbers.ts",path],
 ["src/data/heritage-photo-license-links.ts",path],
 ["src/data/image-rights.ts","Downtown_Cisco_1.jpg"],
 ["scripts/ci/verify-production-surfaces.mjs",path]
])assert.ok(read(file).includes(token),file);
const reviews=JSON.parse(read("ops/editorial/discovery-duplicate-review-ledger.json")).reviews;
const duplicate=reviews.filter(r=>r.canonicalPath===path);
assert.equal(duplicate.length,1);assert.equal(duplicate[0].decision,"new-canonical");assert.equal(duplicate[0].evidenceUrl,"https://github.com/keeptxred/TexasDefined/issues/8512#issuecomment-8097599029");
assert.deepEqual(duplicate[0].aliases,[]);
assert.ok(["repositoryCatalog","remoteCatalog","articleAndLodgingInventory","redirectHistory","productionRoutes","productionSitemaps","intentOverlap"].every(k=>duplicate[0].checks[k]==="reviewed"));
console.log("Cisco historical authority source/bootstrap, duplicate clearance and five negative controls passed.");
// Match a visible named contextual, sequentially keyboard-focusable link.
// History hub also deliberately contains a decorative card image link with
// tabindex=-1. Never use that duplicate as the keyboard acceptance target.
function reciprocalIndex(rows,route){
 const marker=route==="/texas-history"?"Open history guide":"Cisco’s 1927 Santa Claus bank robbery";
 const candidates=rows.map((r,i)=>({...r,i})).filter(r=>r.tabIndex===0&&r.text.includes(marker));
 assert.equal(candidates.length,1,"expected exact unique tabbable contextual reciprocal on "+route);
 return candidates[0].i;
}
const hubFixture=[{text:"",tabIndex:-1},{text:article.title,tabIndex:0},{text:article.title+" Open history guide",tabIndex:0}];
assert.equal(reciprocalIndex(hubFixture,"/texas-history"),2);
assert.equal(reciprocalIndex([{text:"Cisco’s 1927 Santa Claus bank robbery",tabIndex:0}],"/county/eastland"),0);
for(const bad of [[hubFixture[0]],[hubFixture[1]],[{...hubFixture[2],tabIndex:-1}],[hubFixture[2],hubFixture[2]]])assert.throws(()=>reciprocalIndex(bad,"/texas-history"));
console.log("Cisco exact reciprocal selector: 2 positive and 4 negative controls passed.");
if(process.argv.includes("--check-bootstrap"))process.exit(0);
if(process.argv.includes("--check-live")){
 const origins=["https://texasdefined.com","https://texasdefined-site.freddy-coppola.workers.dev"];
 const report=[];const failures=[];
 for(const origin of origins){
  for(const route of [path,"/county/eastland","/texas-history","/sitemap.xml"]){
   try{
    const response=await fetch(origin+route,{redirect:"manual",headers:{"Cache-Control":"no-cache"},signal:AbortSignal.timeout(25000)});
    assert.equal(response.status,200);
    const html=await response.text();
    if(route===path){
     assert.ok(html.includes(canonical)&&html.includes(article.title)&&html.includes("708 Avenue D")&&html.includes("Sources and further reading"));
     assert.match(html,/<meta[^>]+name="robots"[^>]+content="[^"]*\bindex\b[^"]*"/i);
     assert.doesNotMatch(html,/<meta[^>]+name="(?:robots|googlebot)"[^>]+content="[^"]*noindex/i);
     for(const source of sources)assert.ok(html.includes(source.url),source.url);
     assert.ok(html.includes("https://creativecommons.org/licenses/by-sa/4.0/"));
     const graphs = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>JSON.parse(m[1]));
     verifyHeroSchema(graphs);
    }else if(route==="/sitemap.xml")assert.equal(html.split("<loc>"+canonical+"</loc>").length-1,1);
    else assert.ok(html.includes('href="'+path+'"'),route+" lacks reciprocal link");
    report.push({origin,route,status:response.status,worker:response.headers.get("x-texasdefined-worker-version"),pass:true});
   }catch(error){failures.push({origin,route,error:String(error).slice(0,250)});}
  }
 }
 mkdirSync("artifacts/cisco-source",{recursive:true});writeFileSync("artifacts/cisco-source/live.json",JSON.stringify({checkedAt:new Date().toISOString(),report,failures},null,2)+"\n");
 assert.equal(failures.length,0,"Quarterly live reader check failed");process.exit(0);
}
const worker=process.env.CISCO_WORKER,sha=process.env.CISCO_SOURCE_SHA,ledger=process.env.CISCO_LEDGER;
assert.match(worker,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
assert.match(sha,/^[a-f0-9]{40}$/);assert.match(ledger,/^[1-9][0-9]*$/);
const require=createRequire(import.meta.url),{chromium}=require("/tmp/td-cisco-chrome/node_modules/playwright-core"),axe=require("/tmp/td-cisco-chrome/node_modules/axe-core");
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const origins=["https://texasdefined.com","https://texasdefined-site.freddy-coppola.workers.dev"];
const out="artifacts/cisco-history";mkdirSync(out,{recursive:true});
const report={sourceCommit:sha,workerVersion:worker,ledgerId:ledger,deployRun:process.env.CISCO_DEPLOY_RUN,deployAttempt:process.env.CISCO_DEPLOY_ATTEMPT,opening:[],closing:[],cases:[],reciprocals:[],sitemaps:[],failures:[]};
const save=()=>writeFileSync(out+"/report.json",JSON.stringify(report,null,2)+"\n");
const digest=b=>createHash("sha256").update(b).digest("hex");
async function get(o,p,agent){const r=await fetch(o+p,{redirect:"manual",headers:{"Cache-Control":"no-cache",...(agent?{"User-Agent":agent}:{})},signal:AbortSignal.timeout(25000)});assert.equal(r.status,200);assert.equal(r.headers.get("x-texasdefined-worker-version"),worker);return r;}
async function proof(){return Promise.all(origins.map(async o=>{const r=await get(o,path);await r.body?.cancel();return {o,worker,status:200};}));}
try{
 report.opening=await proof();
 for(const [i,o] of origins.entries()){
  const xml=await (await get(o,"/sitemap.xml")).text();assert.equal(xml.split("<loc>"+canonical+"</loc>").length-1,1);report.sitemaps.push({o,occurrences:1});
  const bot=await (await get(o,path,"Googlebot")).text();assert.ok(bot.includes(canonical));assert.ok(bot.includes(article.title));assert.match(bot,/<meta[^>]+name="robots"[^>]+content="[^"]*\bindex\b[^"]*"/i);assert.doesNotMatch(bot,/<meta[^>]+name="(?:robots|googlebot)"[^>]+content="[^"]*noindex/i);
  for(const width of [1366,390,320]){
   const ctx=await browser.newContext({viewport:{width,height:900},extraHTTPHeaders:{"Cache-Control":"no-cache"}});
   const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e).slice(0,150)));
   const row={o,width,pass:false};try{
    const resp=await page.goto(o+path,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(resp.status(),200);assert.equal(resp.headers()["x-texasdefined-worker-version"],worker);
    await page.locator("main h1").first().waitFor({state:"visible"});await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1",null,{timeout:40000});
    const d=await page.evaluate(()=>({title:document.title,og:{image:document.querySelector('meta[property="og:image"]')?.content,width:document.querySelector('meta[property="og:image:width"]')?.content,height:document.querySelector('meta[property="og:image:height"]')?.content},h1:[...document.querySelectorAll("main h1")].map(x=>x.innerText),canonical:[...document.querySelectorAll('link[rel=canonical]')].map(x=>x.href),description:document.querySelector('meta[name=description]')?.content,robots:document.querySelector('meta[name=robots]')?.content,main:document.querySelector("main")?.innerText,scroll:document.documentElement.scrollWidth,links:[...document.querySelectorAll("main a[href]")].map(x=>x.getAttribute("href")),alt:[...document.querySelectorAll("main img")].filter(x=>!x.hasAttribute("alt")).length,schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(x=>JSON.parse(x.textContent))}));
    assert.deepEqual(d.h1,[article.title]);assert.deepEqual(d.canonical,[canonical]);assert.ok(d.title.includes(article.title));assert.equal(d.description,article.dek);assert.match(d.robots,/\bindex\b/i);assert.doesNotMatch(d.robots,/noindex/i);
    assert.ok(d.main.includes("708 Avenue D")&&d.main.includes("1967")&&d.main.includes("Frequently asked questions")&&d.main.includes("Sources and further reading"));assert.ok(d.scroll<=width+1);assert.equal(d.alt,0);assert.match(JSON.stringify(d.schema),/"Article"/);verifyHeroSchema(d.schema);verifyHeroOg(d.og,d.robots);
    for(const l of article.internalLinks)assert.ok(d.links.includes(l.href)||d.links.includes(origins[0]+l.href),l.href);
    for(const s of sources)assert.ok(d.links.includes(s.url),s.url);
    assert.ok(d.links.includes("https://creativecommons.org/licenses/by-sa/4.0/"));
    const hero=page.locator('main img[alt="'+article.hero.alt+'"]').first();await hero.waitFor({state:"visible"});await hero.evaluate(n=>n.decode());assert.ok(await hero.evaluate(n=>n.naturalWidth>0));
    const link=page.locator('main a[href="/county/eastland"]').first();await link.focus();await page.keyboard.press("Shift+Tab");await page.keyboard.press("Tab");assert.ok(await link.evaluate(n=>document.activeElement===n));
    await page.addScriptTag({content:axe.source});const ax=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));assert.deepEqual(ax.violations.map(v=>v.id),[]);assert.deepEqual(errors,[]);
    const screenshot=i+"-cisco-"+width+".png",png=await page.screenshot({path:out+"/"+screenshot,fullPage:true});Object.assign(row,{pass:true,title:d.title,canonical:d.canonical,description:d.description,robots:d.robots,primaryImageRights:expectedHeroRights,og:d.og,noOverflow:true,keyboard:true,axeViolations:[],axeIncomplete:ax.incomplete.map(v=>v.id),screenshot,screenshotSha256:digest(png),bodyTextSha256:digest(d.main)});
   }catch(e){row.error=String(e).slice(0,350);report.failures.push(row);}finally{report.cases.push(row);await ctx.close();save();}
  }
  for(const p of ["/county/eastland","/texas-history"]){
   const ctx=await browser.newContext({viewport:{width:390,height:900}}),page=await ctx.newPage();
   const row={o,path:p,pass:false};try{const r=await page.goto(o+p,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()["x-texasdefined-worker-version"],worker);await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1",null,{timeout:40000});const links=page.locator('main a[href="'+path+'"]');await links.first().waitFor({state:"visible"});const candidates=await links.evaluateAll(nodes=>nodes.map(n=>({text:n.innerText,tabIndex:n.tabIndex})));row.candidates=candidates;const selected=reciprocalIndex(candidates,p),l=links.nth(selected);await l.waitFor({state:"visible"});assert.equal(await l.evaluate(n=>n.tabIndex),0);await l.focus();assert.ok(await l.evaluate(n=>document.activeElement===n));await page.keyboard.press("Shift+Tab");assert.ok(!(await l.evaluate(n=>document.activeElement===n)));await page.keyboard.press("Tab");assert.ok(await l.evaluate(n=>document.activeElement===n));const screenshot=i+"-reciprocal-"+(p==="/texas-history"?"history":"eastland")+"-390.png",png=await page.screenshot({path:out+"/"+screenshot});Object.assign(row,{pass:true,selected,keyboard:true,tabIndex:0,screenshot,screenshotSha256:digest(png)});}catch(e){row.error=String(e).slice(0,350);report.failures.push(row);}finally{report.reciprocals.push(row);await ctx.close();save();}
  }
 }
 report.closing=await proof();
}finally{await browser.close();save();}
assert.equal(report.failures.length,0);assert.equal(report.cases.length,6);assert.equal(report.reciprocals.length,4);
