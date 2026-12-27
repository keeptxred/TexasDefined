#!/usr/bin/env node
/** Real Chrome desktop/mobile verification of all five authority hubs plus
 * their current original sports story. No local machine required.
 * Run only from owner-approved issue comment or scheduled GitHub action.
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, writeFile, readFile } from "node:fs/promises";

const origin="https://texasdefined.com";
const cases=[
  {path:"/hunting",heading:/Hunting Texas/i,marker:"Which public-land access route fits the hunt?",
    anchor:"#hunting-permit-choice",minimumSources:2,hasTable:true},
  {path:"/dogs",heading:/Texas dog life/i,marker:"Pick the outing before you pack for the dog",
    anchor:"#dog-source-decisions",minimumSources:4,hasTable:true,imageAlt:"Editorial illustration of a small long-haired Chihuahua"},
  {path:"/sports",heading:/Texas sports/i,marker:"Find the authoritative schedule, then plan the trip",
    anchor:"#sports-choose-official",minimumSources:4,hasTable:true},
  {path:"/sports/friday-night-lights",heading:/Friday Night Lights/i,marker:"Why the playoff path changes by classification",
    anchor:"#fnl-bracket-comparison",minimumSources:2,hasTable:true,imageAlt:"Editorial illustration of Texas high school football players"},
  {path:"/texas-tailgating-guide",heading:/Tailgating in Texas/i,marker:"Three trips, three very different packing decisions",
    anchor:"#tailgate-worked-examples",minimumSources:10,hasTable:true},
  {path:"/article/texas-sports-weekend-calendar-guide",heading:/Texas Sports Weekends: The Calendar Check Before You Buy Tickets/,
    marker:"What this article verifies",minimumSources:5,hasTable:false},
];
const viewports=[{name:"mobile-320",width:320,height:720,isMobile:true},
  {name:"desktop-1440",width:1440,height:900,isMobile:false}];
const fnlOnly=process.argv.includes("--friday-night-lights-only");
const fnlPath="/sports/friday-night-lights";
const fnlOrigins=[origin,"https://texasdefined-site.freddy-coppola.workers.dev"];
const fnlSources=["https://www.uiltexas.org/football","https://www.uiltexas.org/football/playoff-brackets",
  "https://www.uiltexas.org/football/state","https://www.uiltexas.org/football/state/football-state-championships-spectator-information"];
function fnlReviewLabel(day){
  if(typeof day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(day))throw Error("Invalid FNL source review date");
  const d=new Date(day+"T00:00:00Z");
  if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==day)throw Error("Invalid FNL source review date");
  return new Intl.DateTimeFormat("en-US",{timeZone:"UTC",month:"long",day:"numeric",year:"numeric"}).format(d);
}
function fnlFactMarkers(day){return [
  "The 2026 UIL postseason is complete: the official championship schedule now reports results for all 12 divisions",
  "November 12–14, November 19–21, November 26–28, December 3–5 and December 10–12",
  "2A Division II to play December 9",
  "the two larger-enrollment schools enter Division I, and the other two Division II",
  "6A Division I on December 19 at AT&T Stadium",
  "leaving meant buying another ticket to return",
  "on the event day, by credit card",
  "clear-bag policy",
  "check the next edition's own admission, parking and bag rules before committing.",
  "reviewed "+fnlReviewLabel(day)+"."
];}
function fnlEvidence(text,hrefs,day){return {facts:fnlFactMarkers(day).filter(marker=>!text.includes(marker)),sources:fnlSources.filter(url=>!hrefs.includes(url))};}
const activeCases=fnlOnly?cases.filter(c=>c.path===fnlPath):cases;
const activeOrigins=fnlOnly?fnlOrigins:[origin];
if(process.argv.includes("--self-test")){
  assert.equal(cases.length,6);
  assert.deepEqual(viewports.map(v=>v.width),[320,1440]);
  assert.equal(new Set(cases.map(c=>c.path)).size,6);
  assert.ok(cases.every(c=>c.heading&&c.marker&&c.minimumSources>0));
  assert.equal(activeCases.length,fnlOnly?1:6);
  assert.equal(activeOrigins.length,fnlOnly?2:1);
  assert.equal(fnlOrigins.length*viewports.length,4);
  const day="2026-12-27",facts=fnlFactMarkers(day),complete=facts.join(" ");
  assert.deepEqual(fnlEvidence(complete,fnlSources,day),{facts:[],sources:[]});
  for(const fact of facts)assert.deepEqual(fnlEvidence(complete.replace(fact,""),fnlSources,day).facts,[fact]);
  for(const source of fnlSources)assert.deepEqual(fnlEvidence(complete,fnlSources.filter(x=>x!==source),day).sources,[source]);
  assert.throws(()=>fnlReviewLabel("2026-02-30"));
  assert.equal(fnlEvidence(complete,fnlSources,"2026-12-28").facts.length,1);
  console.log("PASS all five hubs + exact four-case FNL Chrome contract and source/date negatives");
  process.exit(0);
}
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||
  "/tmp/texasdefined-five-hub-qa/node_modules/playwright-core");
const base=fnlOnly?"artifacts/friday-night-lights-responsive":"artifacts/five-hub-responsive";
let reviewDay=null,expectedWorker=null;
if(fnlOnly){
  expectedWorker=process.env.EXPECTED_DEPLOYED_WORKER_VERSION||"";
  if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(expectedWorker))throw Error("FNL expected deployed Worker is required");
  if(!/^[a-f0-9]{40}$/i.test(process.env.GITHUB_SHA||""))throw Error("FNL exact deployment source SHA is required");
  const registry=JSON.parse(await readFile("ops/editorial/five-authority-refresh-groups.json","utf8"));
  const groups=registry.groups.filter(g=>g.id==="football-postseason"&&g.path===fnlPath);
  if(groups.length!==1||groups[0].maxReviewAgeDays!==7)throw Error("FNL missing strict source registry owner");
  reviewDay=groups[0].lastFactReviewAt;fnlReviewLabel(reviewDay);
}
await mkdir(base,{recursive:true});
const report={runAt:new Date().toISOString(),sha:process.env.GITHUB_SHA||"",checks:[],
  failures:[],versions:[],urls:[],...(fnlOnly?{scope:"fnl-only",expectedWorker,reviewDay}:{})};
const browser=await chromium.launch({
  executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",headless:true,
  args:["--no-sandbox","--disable-dev-shm-usage"]
});
async function fnlBoundaryProof(phase){
  const proof=[];
  for(const activeOrigin of fnlOrigins){
    const context=await browser.newContext();
    try{
      const response=await context.request.get(activeOrigin+fnlPath+"?__td_fnl_boundary="+
        encodeURIComponent(process.env.GITHUB_RUN_ID+"-"+phase),{timeout:15000,maxRedirects:0,headers:{"cache-control":"no-cache"}});
      const worker=response.headers()["x-texasdefined-worker-version"]||null;
      const cache=response.headers()["cf-cache-status"]||"",age=response.headers()["age"];
      const pass=response.status()===200&&worker===expectedWorker&&new URL(response.url()).origin===activeOrigin&&
        !["HIT","STALE","UPDATING"].includes(cache.toUpperCase())&&(!age||Number(age)===0);
      proof.push({origin:activeOrigin,status:response.status(),worker,cache,age:age||null,pass});
      if(!pass)report.failures.push({label:"FNL "+phase+" exact fresh Worker",origin:activeOrigin});
    }catch(e){proof.push({origin:activeOrigin,pass:false});report.failures.push({label:"FNL "+phase+" boundary",origin:activeOrigin,evidence:String(e).slice(0,350)});}
    finally{await context.close();}
  }
  return proof;
}
try{
  if(fnlOnly)report.openingOriginProof=await fnlBoundaryProof("opening");
  for(const activeOrigin of activeOrigins) for(const spec of activeCases) for(const viewport of viewports){
    const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},
      isMobile:viewport.isMobile,hasTouch:viewport.isMobile,deviceScaleFactor:1});
    await context.route(/googletagmanager|google-analytics|doubleclick\.net|facebook\.com\/tr|\/api\/analytics|\/api\/track/i,r=>r.abort());
    const page=await context.newPage();
    const errors=[];page.on("pageerror",e=>errors.push(e.message.slice(0,250)));
    const rec={path:spec.path,viewport:viewport.name,width:viewport.width,checks:[],screenshot:null,workerVersion:null,...(fnlOnly?{origin:activeOrigin}:{})};
    const verify=(label,pass,evidence="")=>{
      rec.checks.push({label,pass:Boolean(pass),evidence:String(evidence).slice(0,200)});
      if(!pass)report.failures.push({path:spec.path,viewport:viewport.name,label,evidence:String(evidence).slice(0,300)});
    };
    try{
      const url=activeOrigin+spec.path+"?__td_browser_authority="+encodeURIComponent(
        (process.env.GITHUB_RUN_ID||"manual")+"-"+viewport.name+"-"+spec.path.replace(/\W+/g,"-"));
      const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:45000});
      rec.workerVersion=response?.headers()["x-texasdefined-worker-version"]??null;
      report.versions.push(rec.workerVersion);
      report.urls.push(response?.url());
      verify("HTTP 200",response?.status()===200,response?.status());
      if(fnlOnly){
        verify("exact response origin",new URL(response?.url()||origin).origin===activeOrigin,response?.url());
        verify("exact deployed Worker",rec.workerVersion===expectedWorker,rec.workerVersion);
        const cache=response?.headers()["cf-cache-status"]||"",age=response?.headers()["age"];
        verify("fresh document",!["HIT","STALE","UPDATING"].includes(cache.toUpperCase())&&(!age||Number(age)===0),cache+" age="+(age||"none"));
      }
      // The shared header's mobile toggle is disabled during SSR and becomes
      // enabled only after React hydrates. Don't certify an SSR-only pre-hydration
      // snapshot that is about to be replaced by a route Suspense boundary.
      await page.waitForFunction(()=>{
        const toggle=document.querySelector('button[aria-controls="mobile-main-menu"]');
        return toggle instanceof HTMLButtonElement && !toggle.disabled;
      },null,{timeout:25000});
      await page.locator("main h1").first().waitFor({state:"visible",timeout:25000});
      // A streamed/suspense-rendered category H1 may become visible before its
      // source-backed route sections hydrate, particularly on a 320px phone.
      // Wait for the real authority section to attach before checking content,
      // rather than measuring an incomplete intermediate DOM snapshot. Still
      // fail closed if it never appears on the live page.
      if(spec.anchor) await page.locator(spec.anchor).waitFor({state:"attached",timeout:25000});
      verify("one main landmark",await page.locator("main").count()===1);
      verify("one H1",await page.locator("h1").count()===1);
      const h1=await page.locator("main h1").first().innerText();
      verify("specific heading",spec.heading.test(h1),h1);
      const visible=await page.locator("main").innerText();
      verify("source-backed editorial module visible",visible.includes(spec.marker),spec.marker);
      if(fnlOnly){
        const hrefs=await page.locator('main a[href]').evaluateAll(els=>els.map(el=>el.getAttribute("href")));
        const missing=fnlEvidence(visible,hrefs,reviewDay);
        verify("exact completed-season and dated source facts",missing.facts.length===0,JSON.stringify(missing.facts));
        verify("all four official UIL source links",missing.sources.length===0,JSON.stringify(missing.sources));
        verify("sports breadcrumb reciprocal context",hrefs.includes("/sports"));
        verify("exact descriptive metadata",await page.title()==="Texas High School Football: Friday Night Lights, Traditions & Game-Day Guide"&&
          await page.locator('meta[name="description"]').getAttribute("content")==="Explore Texas high school football traditions, six-man and 11-man games, homecoming, playoffs, stadiums and practical game-day planning.");
      }
      if(spec.anchor)verify("specific section anchored",await page.locator(spec.anchor).count()===1,spec.anchor);
      const canonical=await page.locator('link[rel="canonical"]').getAttribute("href");
      verify("canonical exact",canonical===origin+spec.path,canonical);
      const robots=await page.locator('meta[name="robots"]').getAttribute("content").catch(()=>null);
      verify("indexable",!/\bnoindex\b/i.test(robots||""),robots??"not set");
      const outside=await page.locator('main a[href^="https://"]').count();
      verify("primary-source links accessible",outside>=spec.minimumSources,outside);
      await page.waitForLoadState("load",{timeout:25000}).catch(()=>{});
      if(spec.path==="/sports"){
        const inventory=await page.locator("main table").evaluateAll(elements=>elements.map((el,index)=>({
          index,caption:el.querySelector("caption")?.textContent?.trim()||"",
          columns:el.querySelectorAll('th[scope="col"]').length,
          section:el.closest("section")?.getAttribute("aria-labelledby")||"",
          excerpt:el.outerHTML.slice(0,250),
        })));
        console.log("SPORTS_TABLE_INVENTORY "+JSON.stringify({viewport:viewport.name,tables:inventory}));
      }
      if(spec.hasTable){
        const tableSelector=spec.path==="/sports"
          ? 'section[aria-labelledby="sports-choose-official"] table'
          : "main table";
        const tables=page.locator(tableSelector),count=await tables.count();
        verify("meaningful comparison table",count>0,count);
        if(count>0){
          const table=tables.first();
          // Capture all structural checks in one DOM evaluation. Live hydration can
          // replace the table between separate locator counts, causing false
          // column-scope failures even when the same table has three scoped th.
          const tableEvidence=await table.evaluate(el=>{
            let p=el.parentElement,scrollable=false;
            while(p&&p.tagName!=="BODY"){
              if(["auto","scroll"].includes(getComputedStyle(p).overflowX)){scrollable=true;break;}
              p=p.parentElement;
            }
            return {
              caption:el.querySelectorAll("caption").length,
              columnScopes:el.querySelectorAll('th[scope="col"]').length,
              tableWidth:el.scrollWidth,
              pageWidth:document.documentElement.clientWidth,
              scrollable,
              html:el.outerHTML.slice(0,800),
            };
          });
          verify("table caption",tableEvidence.caption>0,JSON.stringify(tableEvidence));
          verify("column scopes",tableEvidence.columnScopes>=2,JSON.stringify(tableEvidence));
          verify("wide tables independently scroll on mobile",
            !viewport.isMobile||tableEvidence.tableWidth<=tableEvidence.pageWidth+3||
            tableEvidence.scrollable,JSON.stringify(tableEvidence));
        }
      }
      if(spec.imageAlt){
        const img=page.locator('main img[alt^="'+spec.imageAlt+'"]').first();
        verify("subject-correct labeled illustration",await img.count()===1,spec.imageAlt);
        if(await img.count()){
          // A React.lazy dog route may briefly re-enter its Suspense fallback
          // after the server-rendered image decodes. Require the *same actual
          // decoded DOM image* to survive 600ms across real browser frames,
          // then capture dimensions atomically; a missing/broken image still
          // times out and fails closed. Avoid a second, racy locator snapshot.
          const stableImage=await page.waitForFunction(expectedAlt=>{
            const el=[...document.querySelectorAll("main img")]
              .find(candidate=>candidate.alt.startsWith(expectedAlt));
            if(!el||!el.complete||el.naturalWidth<201||el.naturalHeight<101){
              window.__tdFiveHubImageStable=null;
              if(el)el.scrollIntoView({block:"center",behavior:"instant"});
              return false;
            }
            const last=window.__tdFiveHubImageStable;
            if(!last||last.element!==el){
              window.__tdFiveHubImageStable={element:el,since:performance.now()};
              return false;
            }
            if(performance.now()-last.since<600)return false;
            return {complete:el.complete,naturalWidth:el.naturalWidth,
              naturalHeight:el.naturalHeight,width:el.getBoundingClientRect().width};
          },spec.imageAlt,{polling:100,timeout:25000});
          const evidence=await stableImage.jsonValue();
          verify("real image decodes",evidence.complete&&evidence.naturalWidth>200&&evidence.naturalHeight>100,
            JSON.stringify(evidence));
          verify("illustration fits viewport",evidence.width<=viewport.width+3,JSON.stringify(evidence));
        }
      }
      const dimensions=await page.evaluate(()=>({
        documentWidth:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth,
        body:document.body.scrollWidth,
      }));
      verify("no horizontal page overflow",dimensions.documentWidth<=dimensions.viewport+3,
        JSON.stringify(dimensions));
      verify("no uncaught runtime JS errors",errors.length===0,errors.join(" | "));
      rec.screenshot=base+"/"+spec.path.replace(/^\/|\/$/g,"").replaceAll("/","-")+
        "-"+(fnlOnly?(activeOrigin===origin?"apex-":"worker-"):"")+viewport.name+".png";
      await page.screenshot({path:rec.screenshot,animations:"disabled",fullPage:false});
    }catch(e){
      report.failures.push({path:spec.path,viewport:viewport.name,label:"Chrome execution",evidence:String(e).slice(0,350)});
    }finally{
      report.checks.push(rec);
      await context.close();
    }
  }
  if(fnlOnly)report.closingOriginProof=await fnlBoundaryProof("closing");
}finally{await browser.close();}
const versions=[...new Set(report.versions.filter(Boolean))];
if(report.versions.some(v=>!v)||versions.length!==1)
  report.failures.push({label:"single immutable Worker version across all Chrome cases",
    evidence:JSON.stringify(report.versions)});
if(fnlOnly){
  const expectedPairs=new Set(fnlOrigins.flatMap(o=>viewports.map(v=>o+"|"+v.width)));
  const pairs=new Set(report.checks.map(c=>c.origin+"|"+c.width));
  if(![report.openingOriginProof,report.closingOriginProof].every(rows=>rows?.length===2&&rows.every(r=>r.pass)&&new Set(rows.map(r=>r.origin)).size===2)||
     report.checks.length!==4||report.versions.length!==4||versions[0]!==expectedWorker||
     pairs.size!==4||[...expectedPairs].some(x=>!pairs.has(x))||
     report.checks.some(c=>c.path!==fnlPath||!c.screenshot||c.checks.length<10||c.checks.some(check=>!check.pass)))
    report.failures.push({label:"strict four-case FNL exact source/Worker/screenshots contract"});
}
await writeFile(base+"/report.json",JSON.stringify(report,null,2)+"\n");
console.log("FIVE_HUB_CHROME_SUMMARY "+JSON.stringify({cases:report.checks.length,
  assertions:report.checks.reduce((n,x)=>n+x.checks.length,0),failures:report.failures,
  workerVersion:versions.length===1?versions[0]:null}));
if(report.failures.length)process.exitCode=1;
