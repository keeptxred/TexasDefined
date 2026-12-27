import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {createRequire} from "node:module";
import {createHash} from "node:crypto";
const path="/event/galveston-island-shrimp-festival",county="/county/galveston",events="/events",food="/explore/food-bbq",origins=["https://texasdefined.com","https://texasdefined-site.freddy-coppola.workers.dev"],canonical=origins[0]+path;
const title="Galveston Island Shrimp Festival 2027: Dates & Galveston Guide";
const description="Galveston Island Shrimp Festival 2027 in Galveston, Texas: dates, official sources and practical trip planning.";
const facts=["September 24–25, 2027","September 24 from 7:30–10 p.m.","Saturday September 25 with a 9 a.m. 5K","shrimp gumbo cook-off starting at 10 a.m.","Gumbo Stroll noon–4 p.m.","awards at 5:30 p.m.","festival attendance does not require a Gumbo Stroll ticket","tickets coming in 2027","covers tasting from participating cook teams","shrimp plate does not include it","Solo 5K registration excludes the Stroll","Day-of tasting tickets are planned for noon while supplies last, not guaranteed.","does not yet list new general ticket prices or confirmed sale availability","2302 Strand","11:30 a.m.","2816 Avenue R 1/2"];
const read=f=>readFileSync(f,"utf8"),digest=b=>createHash("sha256").update(b).digest("hex"),ledgerEvidence=JSON.parse(read("ops/editorial/auto-rewrite-evidence/issue-7233--event--galveston-island-shrimp-festival.json"));
const tranche=read("src/data/major-event-expanded-authority-tranche42.server.ts"),j=tranche.indexOf('slug: "galveston-island-shrimp-festival"'),record=tranche.slice(j,tranche.indexOf("\n  },",j));
function check(d){for(const f of facts)assert.ok(d.includes(f),f);assert.ok(!d.includes("FAQ still describes 2026"));assert.ok(!d.includes("archival 2026 FAQ"));}
check(record);assert.ok(record.includes('sourceCheckedAt: "2026-12-26"'));assert.ok(record.includes('href: "/explore/food-bbq"'));assert.ok(!record.includes('href: "/food"'));
const originalSources=["","schedule/","tickets/","faqs/","5k-fun-run/","gumbo-stroll/"].map(x=>"https://galvestonislandshrimpfestival.com/"+x);
assert.deepEqual(ledgerEvidence.sourceProof.map(x=>x.url),originalSources);assert.equal(ledgerEvidence.page,path);assert.equal(ledgerEvidence.issue,7233);assert.equal(ledgerEvidence.originalBotFacts.length,2);
for(const proof of ledgerEvidence.sourceProof){assert.ok(Number.isSafeInteger(proof.bytes)&&proof.bytes>0&&proof.bytes<850000);assert.match(proof.sha256,/^[a-f0-9]{64}$/);assert.ok(record.includes(proof.url));}
for(const f of ledgerEvidence.facts){assert.ok(originalSources.includes(f.sourceUrl));assert.ok(record.includes(f.newCopy));assert.ok(f.sourceQuote.length>=35&&f.sourceQuote.length<=200)}
for(const f of facts)assert.throws(()=>check(record.replaceAll(f,"")),undefined,"missing fact must fail: "+f);
const lazy=read("src/routes/event.$slug.lazy.tsx"),expr=lazy.match(/const VisitorContainer = ([^\n]+);/)[1],container=new Function("page","return "+expr);
for(const [slug,tag] of [["concho-christmas-tour-of-lights","div"],["fulton-oysterfest","div"],["galveston-island-shrimp-festival","div"],["unrelated-event","main"]])assert.equal(container({slug}),tag);
console.log("Exact Galveston source, copy, route and "+facts.length+" negative fact controls passed.");
if(process.argv.includes("--check-bootstrap"))process.exit(0);
if(process.argv.includes("--check-source")){
 const rows=[];
 for(const pin of ledgerEvidence.sourceProof){
  const r=await fetch(pin.url,{redirect:"manual",headers:{Accept:"text/html","User-Agent":"Mozilla/5.0","Accept-Encoding":"identity"},signal:AbortSignal.timeout(25000)});assert.equal(r.status,200,pin.url);assert.equal(r.url,pin.url);assert.match(r.headers.get("content-type")||"",/text\/html/i);
  const b=Buffer.from(await r.arrayBuffer());assert.ok(b.length<=850000);const raw=b.toString("utf8");console.log(JSON.stringify({source:pin.url,status:r.status,contentType:r.headers.get("content-type"),contentEncoding:r.headers.get("content-encoding"),bytes:b.length,sha256:digest(b),expectedBytes:pin.bytes,hasHtmlTitle:/<title\b/i.test(raw),hasEventIdentity:/Galveston Island Shrimp Festival/i.test(raw),hasChallengeMarker:/cf-chl-|Just a moment|captcha/i.test(raw),gzipMagic:b[0]===31&&b[1]===139}));assert.equal(b.length,pin.bytes,pin.url);assert.equal(digest(b),pin.sha256,pin.url);
  const plain=b.toString("utf8").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#8211;|&ndash;/g,"–").replace(/\s+/g," ").trim();
  for(const fact of ledgerEvidence.facts.filter(x=>x.sourceUrl===pin.url))assert.ok(plain.includes(fact.sourceQuote),"exact official quoted fragment missing: "+fact.sourceUrl+": "+fact.sourceQuote);
  rows.push({url:pin.url,bytes:b.length,sha256:digest(b)});
 }
 console.log(JSON.stringify({sourceReceipts:rows}));process.exit(0);
}
const worker=process.env.GALVESTON_WORKER,sha=process.env.GALVESTON_SOURCE_SHA,ledger=process.env.GALVESTON_LEDGER;
assert.match(worker,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);assert.match(sha,/^[a-f0-9]{40}$/);assert.match(ledger,/^[1-9][0-9]*$/);
const require=createRequire(import.meta.url),{chromium}=require("/tmp/td-galveston-shrimp-chrome/node_modules/playwright-core"),axe=require("/tmp/td-galveston-shrimp-chrome/node_modules/axe-core");
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const out="artifacts/galveston-shrimp-festival";mkdirSync(out,{recursive:true});const report={sourceCommit:sha,workerVersion:worker,ledgerId:ledger,deployRun:process.env.GALVESTON_DEPLOY_RUN,deployAttempt:process.env.GALVESTON_DEPLOY_ATTEMPT,opening:[],closing:[],cases:[],reciprocals:[],sitemaps:[],food:[],failures:[]};
const save=()=>writeFileSync(out+"/report.json",JSON.stringify(report,null,2)+"\n");
async function get(o,p,agent){const r=await fetch(o+p,{redirect:"manual",headers:{"Cache-Control":"no-cache",...(agent?{"User-Agent":agent}:{})},signal:AbortSignal.timeout(25000)});assert.equal(r.status,200);assert.equal(r.headers.get("x-texasdefined-worker-version"),worker);return r}
async function proof(){return Promise.all(origins.map(async o=>{const r=await get(o,path);await r.body?.cancel();return {o,worker,status:200}}))}
async function keyboard(page,l){await l.waitFor({state:"visible"});assert.equal(await l.evaluate(n=>n.tabIndex),0);await l.focus();assert.ok(await l.evaluate(n=>document.activeElement===n));await page.keyboard.press("Shift+Tab");assert.ok(!(await l.evaluate(n=>document.activeElement===n)));await page.keyboard.press("Tab");assert.ok(await l.evaluate(n=>document.activeElement===n))}
const meta=page=>page.evaluate(()=>({title:document.title,h1:[...document.querySelectorAll("main h1")].map(n=>n.innerText),canonical:[...document.querySelectorAll('link[rel=canonical]')].map(n=>n.href),description:document.querySelector('meta[name=description]')?.content,robots:document.querySelector('meta[name=robots]')?.content,main:document.querySelector("main")?.innerText,mainCount:document.querySelectorAll("main").length,scroll:document.documentElement.scrollWidth,links:[...document.querySelectorAll("main a[href]")].map(n=>n.getAttribute("href")),alt:[...document.querySelectorAll("main img")].filter(n=>!n.hasAttribute("alt")).length,schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent))}));
async function load(page,o,p){const r=await page.goto(o+p,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()["x-texasdefined-worker-version"],worker);await page.locator("main h1").first().waitFor({state:"visible"});await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1",null,{timeout:40000});}
async function audit(page,row){await page.addScriptTag({content:axe.source});const ax=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));row.axeViolations=ax.violations.map(v=>v.id);row.axeIncomplete=ax.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}));assert.deepEqual(row.axeViolations,[]);}
try{
 report.opening=await proof();
 for(const [i,o] of origins.entries()){
  const xml=await(await get(o,"/sitemap.xml")).text();assert.equal(xml.split("<loc>"+canonical+"</loc>").length-1,0,"image-rights staging changed");report.sitemaps.push({o,occurrences:0});
  const bot=await(await get(o,path,"Googlebot")).text();assert.ok(bot.includes(canonical)&&bot.includes("Galveston Island Shrimp Festival"));assert.match(bot,/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i);
  const foodHtml=await(await get(o,food)).text();assert.ok(foodHtml.includes(origins[0]+food));report.food.push({o,path:food,status:200,canonical:origins[0]+food});
  for(const width of [1366,390,320]){
   const ctx=await browser.newContext({viewport:{width,height:900},extraHTTPHeaders:{"Cache-Control":"no-cache"}}),page=await ctx.newPage(),errors=[];
   page.on("pageerror",e=>errors.push(String(e).slice(0,150)));
   const row={o,width,pass:false};
   try{
    await load(page,o,path);const d=await meta(page);Object.assign(row,{title:d.title,canonical:d.canonical,description:d.description,robots:d.robots,mainCount:d.mainCount,scroll:d.scroll});
    assert.deepEqual(d.h1,["Galveston Island Shrimp Festival"]);assert.deepEqual(d.canonical,[canonical]);assert.equal(d.title,title);assert.equal(d.description,description);assert.match(d.robots,/noindex/i);assert.equal(d.mainCount,1);assert.ok(d.scroll<=width+1);assert.equal(d.alt,0);check(d.main);assert.ok(d.main.includes("2026-12-26"));
    for(const u of originalSources)assert.ok(d.links.includes(u),u);for(const href of [county,events,food])assert.ok(d.links.includes(href),href);assert.ok(!d.links.includes("/food"));
    const schemaText=JSON.stringify(d.schema);assert.match(schemaText,/"Event"/);assert.match(schemaText,/"BreadcrumbList"/);assert.doesNotMatch(schemaText,/"offers"\s*:/);
    await keyboard(page,page.locator('main a[href="'+county+'"]').first());await keyboard(page,page.locator('main a[href="'+food+'"]').first());
    await audit(page,row);assert.deepEqual(errors,[]);const screenshot=i+"-galveston-"+width+".png",png=await page.screenshot({path:out+"/"+screenshot,fullPage:true});Object.assign(row,{pass:true,keyboard:true,screenshot,screenshotSha256:digest(png),bodyTextSha256:digest(d.main)});
   }catch(e){row.error=String(e).slice(0,350);report.failures.push(row)}finally{report.cases.push(row);await ctx.close();save()}
  }
  for(const p of [county,events]){
   const width=390,ctx=await browser.newContext({viewport:{width,height:900}}),page=await ctx.newPage(),row={o,path:p,width,pass:false};
   try{await load(page,o,p);const d=await meta(page);assert.deepEqual(d.canonical,[origins[0]+p]);assert.equal(d.mainCount,1);assert.ok(d.scroll<=width+1);const links=page.locator('main a[href="'+path+'"]');const candidates=await links.evaluateAll(ns=>ns.map((n,i)=>({i,text:n.innerText||n.getAttribute("aria-label")||"",tab:n.tabIndex})));const selected=candidates.find(n=>n.tab===0&&n.text.includes("Galveston Island Shrimp Festival"));assert.ok(selected,"no named keyboard-reachable Galveston reciprocal");await keyboard(page,links.nth(selected.i));const screenshot=i+"-"+(p===county?"county":"events")+"-"+width+".png",png=await page.screenshot({path:out+"/"+screenshot});Object.assign(row,{pass:true,candidates,selected,keyboard:true,canonical:d.canonical,screenshot,screenshotSha256:digest(png)});}catch(e){row.error=String(e).slice(0,350);report.failures.push(row)}finally{report.reciprocals.push(row);await ctx.close();save()}
  }
 }
 report.closing=await proof();
}finally{await browser.close();save()}
assert.equal(report.failures.length,0);assert.equal(report.cases.length,6);assert.equal(report.reciprocals.length,4);assert.equal(report.food.length,2);
