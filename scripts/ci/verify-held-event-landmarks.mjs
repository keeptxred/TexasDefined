import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
const pins={
  "src/data/major-event-expanded-authority-tranche42.server.ts": "58ba92abea0797cb65467d6e8fa11214a58c0761",
  "src/data/major-event-expanded-authority-tranche59.server.ts": "5c2931e5fdf5bfed8a9fc2f198fdca500a12b07f",
  "src/data/major-event-page.server.ts": "5cbfe5e299e71bf84d7ce98d38bc153b1ac628a6",
  "src/data/major-event-index.ts": "9844c672efb254c305582f050a0cccfb526021b9",
  "src/lib/seo.ts": "e0c99e470df56616ac80fd0cd21c119ccc63e9bf",
  "src/routes/event.$slug.tsx": "495fc1bfb881f6e46e233436504a4697b631ea8d"
};
const read=p=>readFileSync(p,"utf8"),digest=b=>createHash("sha256").update(b).digest("hex"),gitBlob=b=>createHash("sha1").update(Buffer.from("blob "+b.length+"\0")).update(b).digest("hex");
for(const [p,sha] of Object.entries(pins))assert.equal(gitBlob(readFileSync(p)),sha,"Unrelated held source/SEO blob changed: "+p);
const route=read("src/routes/event.$slug.lazy.tsx"),expr=route.match(/const VisitorContainer = ([^\n]+);/)[1],container=new Function("page","return "+expr);
const names=["concho-christmas-tour-of-lights","fulton-oysterfest","galveston-island-shrimp-festival","gaylord-texan-ice"];
for(const slug of names)assert.equal(container({slug}),"div");for(const slug of ["other-event","galveston-island-shrimp-festival-extra","gaylord-texan-ice-unknown","grapevine-north-pole-express"])assert.equal(container({slug}),"main");
assert.ok(route.includes('const STAY_NEARBY_SLOT = \'<div data-stay-nearby-slot aria-label="Places to stay near this event"></div>\';'),"Fulton group fix is a separate candidate");
const cases=[{slug:names[2],file:"src/data/major-event-expanded-authority-tranche42.server.ts",title:"Galveston Island Shrimp Festival 2027: Dates & Galveston Guide",description:"Galveston Island Shrimp Festival 2027 in Galveston, Texas: dates, official sources and practical trip planning."},{slug:names[3],file:"src/data/major-event-expanded-authority-tranche59.server.ts",title:"Gaylord Texan ICE! 2026: Harry Potter, Tickets & Grapevine Christmas",description:"Plan Gaylord Texan ICE! featuring Harry Potter, Nov. 13, 2026–Jan. 3, 2027: timed tickets, cold-room advice, resort attractions and a Grapevine holiday weekend."}];
function sourceRecord(c){const s=read(c.file),i=s.indexOf('  {\n    slug: "'+c.slug+'"'),j=s.indexOf("\n  },",i)+4;assert.ok(i>=0&&j>i);return new Function("return "+s.slice(i,j).trim().replace(/,$/,""))()}
const norm=s=>s.replace(/\s+/g," ").trim();
for(const c of cases){c.record=sourceRecord(c);assert.equal(c.record.slug,c.slug);assert.ok(c.record.planningSections.length>=3);c.body=c.record.planningSections.map(x=>norm(x.body));}
console.log("Exact held source/SEO blobs and eight named/unrelated landmark controls passed; no held copy fact certification.");
if(process.argv.includes("--check-bootstrap"))process.exit(0);
const worker=process.env.LANDMARK_WORKER,sha=process.env.LANDMARK_SOURCE_SHA,ledger=process.env.LANDMARK_LEDGER;assert.match(worker,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);assert.match(sha,/^[a-f0-9]{40}$/);assert.match(ledger,/^[1-9][0-9]*$/);
const require=createRequire(import.meta.url),{chromium}=require("/tmp/td-held-event-landmarks-chrome/node_modules/playwright-core"),axe=require("/tmp/td-held-event-landmarks-chrome/node_modules/axe-core");const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const origins=["https://texasdefined.com","https://texasdefined-site.freddy-coppola.workers.dev"],out="artifacts/held-event-landmarks";mkdirSync(out,{recursive:true});const report={sourceCommit:sha,workerVersion:worker,ledgerId:ledger,deployRun:process.env.LANDMARK_DEPLOY_RUN,deployAttempt:process.env.LANDMARK_DEPLOY_ATTEMPT,sourceCopyCertified:false,opening:[],closing:[],cases:[],sitemaps:[],failures:[]};const save=()=>writeFileSync(out+"/report.json",JSON.stringify(report,null,2)+"\n");
async function get(o,p,agent){const r=await fetch(o+p,{redirect:"manual",headers:{"Cache-Control":"no-cache",...(agent?{"User-Agent":agent}:{})},signal:AbortSignal.timeout(25000)});assert.equal(r.status,200);assert.equal(r.headers.get("x-texasdefined-worker-version"),worker);return r}
async function proof(){return Promise.all(origins.flatMap(o=>cases.map(async c=>{const p="/event/"+c.slug,r=await get(o,p);await r.body?.cancel();return{o,p,worker,status:200}})))}
try{report.opening=await proof();
for(const [i,o] of origins.entries()){
 const xml=await(await get(o,"/sitemap.xml")).text();
 for(const c of cases){const p="/event/"+c.slug,canonical=origins[0]+p;assert.equal(xml.split("<loc>"+canonical+"</loc>").length-1,0);report.sitemaps.push({o,p,occurrences:0});const bot=await(await get(o,p,"Googlebot")).text();assert.ok(bot.includes(canonical));assert.match(bot,/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i);
 for(const width of [1366,390,320]){const ctx=await browser.newContext({viewport:{width,height:900},extraHTTPHeaders:{"Cache-Control":"no-cache"}}),page=await ctx.newPage(),row={o,p,width,pass:false},errors=[];page.on("pageerror",e=>errors.push(String(e).slice(0,150)));
 try{const r=await page.goto(o+p,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()["x-texasdefined-worker-version"],worker);await page.locator("main h1").first().waitFor({state:"visible"});await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1",null,{timeout:40000});
 const d=await page.evaluate(()=>({title:document.title,desc:document.querySelector('meta[name=description]')?.content,robots:document.querySelector('meta[name=robots]')?.content,canonical:[...document.querySelectorAll('link[rel=canonical]')].map(n=>n.href),mainCount:document.querySelectorAll("main").length,main:document.querySelector("main")?.innerText,h1:[...document.querySelectorAll("main h1")].map(n=>n.innerText),scroll:document.documentElement.scrollWidth,links:[...document.querySelectorAll("main a[href]")].map(n=>n.getAttribute("href")),schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent))}));
 Object.assign(row,{title:d.title,description:d.desc,robots:d.robots,canonical:d.canonical,mainCount:d.mainCount});assert.equal(d.title,c.title);assert.equal(d.desc,c.description);assert.match(d.robots,/noindex/i);assert.deepEqual(d.canonical,[canonical]);assert.equal(d.mainCount,1);assert.deepEqual(d.h1,[c.record.name]);assert.ok(d.scroll<=width+1);
 const body=norm(d.main);for(const t of c.body)assert.ok(body.includes(t),"Pinned existing planning body missing (not source certification): "+c.slug);assert.ok(body.includes(c.record.sourceCheckedAt));assert.ok(d.links.includes(c.record.officialUrl));const schema=JSON.stringify(d.schema);assert.match(schema,/"Event"/);assert.doesNotMatch(schema,/"offers"\s*:/);
 await page.addScriptTag({content:axe.source});const ax=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));row.axeViolations=ax.violations.map(v=>v.id);row.axeIncomplete=ax.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}));assert.deepEqual(row.axeViolations,[]);assert.deepEqual(errors,[]);const screenshot=i+"-"+c.slug+"-"+width+".png",png=await page.screenshot({path:out+"/"+screenshot,fullPage:true});Object.assign(row,{pass:true,existingCopyPreserved:true,sourceCopyCertified:false,screenshot,screenshotSha256:digest(png),bodyTextSha256:digest(body)})}
 catch(e){row.error=String(e).slice(0,400);report.failures.push(row)}finally{report.cases.push(row);await ctx.close();save()}
 }}}
 report.closing=await proof();
}finally{await browser.close();save()}assert.equal(report.failures.length,0);assert.equal(report.cases.length,12);assert.equal(report.sitemaps.length,4);
