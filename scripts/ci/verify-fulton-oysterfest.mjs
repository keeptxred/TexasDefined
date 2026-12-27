import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {createRequire} from "node:module";
import {createHash} from "node:crypto";
const path="/event/fulton-oysterfest",county="/county/aransas",origins=["https://texasdefined.com","https://texasdefined-site.freddy-coppola.workers.dev"],canonical=origins[0]+path;
const title="Fulton Oysterfest 2027: Dates & Visitor Guide";
const countyTitle="Aransas County, Texas: Rockport, Fulton & Bays";
const countyDescription="Explore Rockport, Fulton and Aransas Bay in Aransas County, Texas. Find local history, museums, coastal attractions, county facts and visitor links.";
const streetAddress="402 N Fulton Beach Road";
const description="Plan Fulton Oysterfest March 4–7, 2027: daily festival hours, $2/$5 admission, cash-only food vendors and visitor tips for Fulton, Texas.";
const facts=["March 4–7, 2027","Thursday 5–10 p.m.","Friday 5–11 p.m.","Saturday 10 a.m.–midnight","Sunday 10 a.m.–5 p.m.","$2 Thursday","$5 Friday through Sunday","ages 12 and older","Children younger than 12 enter free","free Thursday admission only","unavailable-ticket notice","food vendors accept cash only","402 N Fulton Beach Road","361-463-9955","accessible parking","golf-cart shuttles","do not infer a service-animal rule"];
const sources=["https://fultonoysterfest.org/","https://fultonoysterfest.org/tickets/","https://members.rockport-fulton.org/events/details/fulton-oysterfest-65161","https://fultonoysterfest.org/oysterfest-about/"];
const check=d=>{for(const x of facts)assert.ok(d.includes(x),x)};
const read=p=>readFileSync(p,"utf8");
const tranche=read("src/data/major-event-expanded-authority-tranche7.server.ts");
const record=tranche.slice(tranche.indexOf('slug: "fulton-oysterfest"'),tranche.indexOf("\n  },",tranche.indexOf('slug: "fulton-oysterfest"')));
check(record);for(const url of sources)assert.ok(record.includes(url));
const index=read("src/data/major-event-index.ts").split("\n").filter(x=>x.includes('slug: "fulton-oysterfest"'));
assert.equal(index.length,1);assert.ok(index[0].includes('sourceCheckedAt: "2026-12-26"')&&index[0].includes('venue: "Fulton Festival Grounds (Paws & Taws)"'));
const seo=read("src/lib/seo.ts");assert.ok(seo.includes(title)&&seo.includes(description));assert.ok(read("src/routes/event.$slug.tsx").includes(title));const countySource=read("src/components/content/CountyGuideSections.tsx");assert.ok(countySource.includes("aransas-fulton-oysterfest")&&countySource.includes('href="/event/fulton-oysterfest"'));assert.ok(description.length>=120&&description.length<=160);
const lazy=read("src/routes/event.$slug.lazy.tsx");assert.ok(lazy.includes('page.slug === "fulton-oysterfest"'));
assert.ok(index[0].includes('venueStreetAddress: "'+streetAddress+'"'));
const sharedEvent=read("src/data/major-event-page.server.ts");
assert.ok(sharedEvent.includes('data-stay-nearby-slot class="my-10" role="group" aria-label="Places to stay near ${esc(event.name)}"'));
assert.ok(lazy.includes('data-stay-nearby-slot role="group" aria-label="Places to stay near this event"'));
assert.ok(sharedEvent.includes('...(event.venueStreetAddress ? { streetAddress: event.venueStreetAddress } : {})'));
const countyRoute=read("src/routes/$kind.$slug.tsx");assert.ok(countyRoute.includes(countyTitle)&&countyRoute.includes(countyDescription));
function eventAddress(schema){const rows=schema.flatMap(x=>Array.isArray(x["@graph"])?x["@graph"]:[x]);const event=rows.find(x=>x["@type"]==="Event");assert.equal(event?.location?.["@type"],"Place");assert.equal(event?.location?.address?.["@type"],"PostalAddress");assert.equal(event?.location?.address?.streetAddress,streetAddress);assert.equal(event?.location?.address?.addressLocality,"Fulton");assert.equal(event?.location?.address?.addressRegion,"TX");assert.equal(event?.location?.address?.addressCountry,"US");assert.equal(event?.location?.address?.postalCode,undefined);}
const positiveAddress={"@type":"Event",location:{"@type":"Place",address:{"@type":"PostalAddress",streetAddress,addressLocality:"Fulton",addressRegion:"TX",addressCountry:"US"}}};eventAddress([positiveAddress]);for(const bad of [[],[{"@type":"Event",location:{...positiveAddress.location,address:{...positiveAddress.location.address,streetAddress:"Unknown"}}}],[{"@type":"Event",location:{...positiveAddress.location,address:{...positiveAddress.location.address,postalCode:"00000"}}}]])assert.throws(()=>eventAddress(bad));
function incompleteNodes(ax){return ax.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,html:n.html}))}));}
function assertStaySlot(slot){assert.equal(slot.role,"group");assert.equal(slot.label,"Places to stay near Fulton Oysterfest");assert.ok(slot.disclosure.includes("Affiliate disclosure"));assert.ok(slot.links.some(x=>x.rel.split(/\s+/).includes("sponsored")&&x.rel.split(/\s+/).includes("nofollow")));}

const goodSlot={role:"group",label:"Places to stay near Fulton Oysterfest",disclosure:"Affiliate disclosure: Texas Defined may earn a commission",links:[{rel:"sponsored nofollow noopener noreferrer"}]};assertStaySlot(goodSlot);
for(const bad of [{...goodSlot,role:null},{...goodSlot,label:""},{...goodSlot,disclosure:""},{...goodSlot,links:[{rel:"noopener noreferrer"}]}])assert.throws(()=>assertStaySlot(bad));
const ssrMarkup=sharedEvent.match(/const stayNearbyMarkup = (`[^]*?`);/)[1];
const renderStayFixture=new Function("event","esc","hotelBookingHref","hotelBookingLabel","return "+ssrMarkup);
for(const event of [{name:"Fulton Oysterfest",city:"Fulton"},{name:'Rock & Roll "Festival"',city:"Other"}]){
 const escape=s=>String(s).replaceAll("&","&amp;").replaceAll('"',"&quot;");
 const html=renderStayFixture(event,escape,"https://example.invalid/booking","Booking options");
 assert.ok(html.includes('role="group" aria-label="Places to stay near '+escape(event.name)+'"'));
 assert.ok(html.includes('rel="sponsored nofollow noopener noreferrer"')&&html.includes("Affiliate disclosure:")&&html.includes("Booking options"));
}
const clientRegex=lazy.slice(lazy.indexOf("const PLAN_VISIT_HEADING"),lazy.indexOf("const EVENT_DISCOVERY_TAIL"));
const clientSlot=lazy.match(/const STAY_NEARBY_SLOT = .*;/)[0];
const clientInject=lazy.slice(lazy.indexOf("function injectStayNearbySlot"),lazy.indexOf("function splitEventHtmlForParking")).replace("html: string","html");
const injectFixture=new Function(clientRegex+clientSlot+"\n"+clientInject+"\nreturn injectStayNearbySlot")();
for(const html of ["<h2>Planning your visit</h2><p>Info</p>","<h2>Other heading</h2>","<p>no heading</p>"]){
 const injected=injectFixture(html);assert.equal((injected.match(/data-stay-nearby-slot/g)||[]).length,1);assert.ok(injected.includes('role="group" aria-label="Places to stay near this event"'));assert.equal(injected.replace('<div data-stay-nearby-slot role="group" aria-label="Places to stay near this event"></div>',""),html);
}
const already=renderStayFixture({name:"Fulton Oysterfest",city:"Fulton"},s=>s,"https://example.invalid/booking","Booking options");assert.equal(injectFixture(already),already);

for(const x of facts)assert.throws(()=>check(record.replaceAll(x,"")),undefined,"missing fact must fail: "+x);
function selectReciprocal(rows){const matches=rows.map((r,i)=>({...r,i})).filter(r=>r.tab===0&&r.text.includes("Fulton Oysterfest"));assert.ok(matches.length>=1,"no named keyboard-reachable Fulton link");return matches[0].i}
assert.equal(selectReciprocal([{text:"",tab:-1},{text:"Fulton Oysterfest",tab:0}]),1);
for(const bad of [[],[{text:"Fulton Oysterfest",tab:-1}],[{text:"Another event",tab:0}]])assert.throws(()=>selectReciprocal(bad));
console.log("Fulton exact source facts, metadata, landmark and "+(facts.length+3)+" fail-closed controls passed.");
if(process.argv.includes("--check-bootstrap"))process.exit(0);
const worker=process.env.FULTON_WORKER,sha=process.env.FULTON_SOURCE_SHA,ledger=process.env.FULTON_LEDGER;
assert.match(worker,/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);assert.match(sha,/^[a-f0-9]{40}$/);assert.match(ledger,/^[1-9][0-9]*$/);
const require=createRequire(import.meta.url),{chromium}=require("/tmp/td-fulton-chrome/node_modules/playwright-core"),axe=require("/tmp/td-fulton-chrome/node_modules/axe-core");
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const out="artifacts/fulton-oysterfest";mkdirSync(out,{recursive:true});const report={sourceCommit:sha,workerVersion:worker,ledgerId:ledger,deployRun:process.env.FULTON_DEPLOY_RUN,deployAttempt:process.env.FULTON_DEPLOY_ATTEMPT,opening:[],closing:[],cases:[],reciprocals:[],sitemaps:[],failures:[]};
const save=()=>writeFileSync(out+"/report.json",JSON.stringify(report,null,2)+"\n"),digest=b=>createHash("sha256").update(b).digest("hex");
async function get(o,p,agent){const r=await fetch(o+p,{redirect:"manual",headers:{"Cache-Control":"no-cache",...(agent?{"User-Agent":agent}:{})},signal:AbortSignal.timeout(25000)});assert.equal(r.status,200);assert.equal(r.headers.get("x-texasdefined-worker-version"),worker);return r}
async function proof(){return Promise.all(origins.map(async o=>{const r=await get(o,path);await r.body?.cancel();return {o,worker,status:200}}))}
async function keyboard(page,l){await l.waitFor({state:"visible"});assert.equal(await l.evaluate(n=>n.tabIndex),0);await l.focus();assert.ok(await l.evaluate(n=>document.activeElement===n));await page.keyboard.press("Shift+Tab");assert.ok(!(await l.evaluate(n=>document.activeElement===n)));await page.keyboard.press("Tab");assert.ok(await l.evaluate(n=>document.activeElement===n))}
try{
 report.opening=await proof();
 for(const [i,o] of origins.entries()){
  const xml=await(await get(o,"/sitemap.xml")).text();assert.equal(xml.split("<loc>"+canonical+"</loc>").length-1,0,"image-rights staging changed");report.sitemaps.push({o,occurrences:0});
  const bot=await(await get(o,path,"Googlebot")).text();assert.ok(bot.includes(canonical)&&bot.includes("Fulton Oysterfest"));assert.match(bot,/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i);
  for(const width of [1366,390,320]){
   const ctx=await browser.newContext({viewport:{width,height:900},extraHTTPHeaders:{"Cache-Control":"no-cache"}}),page=await ctx.newPage(),errors=[];
   page.on("pageerror",e=>errors.push(String(e).slice(0,150)));
   const row={o,width,pass:false};try{
    const r=await page.goto(o+path,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()["x-texasdefined-worker-version"],worker);
    await page.locator("main h1").first().waitFor({state:"visible"});await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1",null,{timeout:40000});
    const d=await page.evaluate(()=>({title:document.title,h1:[...document.querySelectorAll("main h1")].map(n=>n.innerText),canonical:[...document.querySelectorAll('link[rel=canonical]')].map(n=>n.href),description:document.querySelector('meta[name=description]')?.content,robots:document.querySelector('meta[name=robots]')?.content,main:document.querySelector("main")?.innerText,mainCount:document.querySelectorAll("main").length,scroll:document.documentElement.scrollWidth,links:[...document.querySelectorAll("main a[href]")].map(n=>n.getAttribute("href")),alt:[...document.querySelectorAll("main img")].filter(n=>!n.hasAttribute("alt")).length,schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent))}));
    assert.deepEqual(d.h1,["Fulton Oysterfest"]);assert.deepEqual(d.canonical,[canonical]);assert.equal(d.title,title+" | Texas Defined");assert.equal(d.description,description);assert.match(d.robots,/noindex/i);assert.equal(d.mainCount,1);assert.ok(d.scroll<=width+1);assert.equal(d.alt,0);check(d.main);assert.ok(d.main.includes("2026-12-26"));for(const u of sources)assert.ok(d.links.includes(u),u);assert.ok(d.links.includes(county)&&d.links.includes("/events"));
    const schemaText=JSON.stringify(d.schema);assert.match(schemaText,/"Event"/);assert.match(schemaText,/"BreadcrumbList"/);assert.doesNotMatch(schemaText,/"offers"\s*:/);eventAddress(d.schema);
    const slot=await page.locator("main [data-stay-nearby-slot]").first().evaluate(n=>({role:n.getAttribute("role"),label:n.getAttribute("aria-label"),disclosure:n.innerText,links:[...n.querySelectorAll("a[rel]")].map(a=>({rel:a.rel}))}));assertStaySlot(slot);
    await keyboard(page,page.locator('main a[href="'+county+'"]').first());
    await page.addScriptTag({content:axe.source});const ax=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));row.axeIncompleteNodes=incompleteNodes(ax);assert.deepEqual(ax.violations.map(v=>v.id),[]);assert.ok(!row.axeIncompleteNodes.some(v=>v.id==="aria-prohibited-attr"&&v.nodes.some(n=>n.html.includes("data-stay-nearby-slot"))),"named generic stay slot remains prohibited");assert.deepEqual(errors,[]);
    const screenshot=i+"-fulton-"+width+".png",png=await page.screenshot({path:out+"/"+screenshot,fullPage:true});Object.assign(row,{pass:true,title:d.title,canonical:d.canonical,description:d.description,robots:d.robots,mainCount:d.mainCount,keyboard:true,axeViolations:[],axeIncomplete:ax.incomplete.map(v=>v.id),screenshot,screenshotSha256:digest(png),bodyTextSha256:digest(d.main)});
   }catch(e){row.error=String(e).slice(0,350);report.failures.push(row)}finally{report.cases.push(row);await ctx.close();save()}
  }
  for(const width of [1366,390,320]){const ctx=await browser.newContext({viewport:{width,height:900}}),page=await ctx.newPage(),row={o,path:county,width,pass:false};
  try{const r=await page.goto(o+county,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(r.status(),200);assert.equal(r.headers()["x-texasdefined-worker-version"],worker);await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1",null,{timeout:40000});const d=await page.evaluate(()=>({title:document.title,h1:[...document.querySelectorAll("main h1")].map(n=>n.innerText),mainCount:document.querySelectorAll("main").length,scroll:document.documentElement.scrollWidth,canonical:document.querySelector('link[rel="canonical"]')?.href,description:document.querySelector('meta[name="description"]')?.content,robots:document.querySelector('meta[name="robots"]')?.content,section:document.querySelector('[aria-labelledby="aransas-fulton-oysterfest"]')?.innerText}));Object.assign(row,{title:d.title,canonical:d.canonical,description:d.description,robots:d.robots,mainCount:d.mainCount,scroll:d.scroll});assert.equal(d.title,countyTitle+" | Texas Defined");assert.deepEqual(d.h1,["Aransas County"]);assert.equal(d.canonical,origins[0]+county);assert.equal(d.description,countyDescription);assert.equal(d.mainCount,1);assert.ok(d.scroll<=width+1);assert.ok(d.section?.includes("Fulton Volunteer Fire Department"));const links=page.locator('[aria-labelledby="aransas-fulton-oysterfest"] a[href="'+path+'"]');await links.first().waitFor({state:"visible",timeout:40000});const candidates=await links.evaluateAll(ns=>ns.map(n=>({text:n.innerText,tab:n.tabIndex})));const selected=selectReciprocal(candidates);await keyboard(page,links.nth(selected));await page.addScriptTag({content:axe.source});const ax=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}}));row.axeViolations=ax.violations.map(v=>v.id);row.axeIncomplete=ax.incomplete.map(v=>v.id);assert.deepEqual(row.axeViolations,[]);const screenshot=i+"-aransas-"+width+".png",png=await page.screenshot({path:out+"/"+screenshot});Object.assign(row,{pass:true,candidates,selected,keyboard:true,screenshot,screenshotSha256:digest(png)})}catch(e){row.error=String(e).slice(0,350);report.failures.push(row)}finally{report.reciprocals.push(row);await ctx.close();save()}}
 }
 report.closing=await proof();
}finally{await browser.close();save()}
assert.equal(report.failures.length,0);assert.equal(report.cases.length,6);assert.equal(report.reciprocals.length,6);
