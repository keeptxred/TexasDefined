import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
const publicOrigin="https://texasdefined.com",directOrigin="https://texasdefined-site.freddy-coppola.workers.dev",path="/destination/texas-broadcast-museum-kilgore";
const shaPattern=/^[a-f0-9]{40}$/,intPattern=/^[1-9]\d*$/,uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const binding="Complete TexasDefined production verification passed";
const clean=x=>String(x??"").replace(/\s+/g," ").trim();
const figures=[
  {
    "src": "/images/texas-broadcast-museum-editorial-illustration.webp",
    "alt": "Illustration of a vintage tabletop radio, television, microphone, studio camera and control console.",
    "width": 1280,
    "height": 853,
    "caption": "AI-generated editorial illustration of vintage broadcasting equipment; not a photograph of the Texas Broadcast Museum or its collection.",
    "credit": "Texas Defined · AI-generated editorial illustration"
  },
  {
    "src": "/images/texas-broadcast-museum-building-rendering.webp",
    "alt": "AI-generated architectural rendering of the Texas Broadcast Museum’s original building at 416 E Main Street in Kilgore.",
    "width": 1279,
    "height": 853,
    "caption": "AI-generated architectural approximation of the Texas Broadcast Museum’s original building at 416 E Main Street, based on reference imagery published in Radio World on December 13, 2024. Not a documentary photograph, current exterior verification, or a wayfinding image.",
    "credit": "Texas Defined · AI-generated architectural rendering",
    "referenceUrl": "https://www.radioworld.com/news-and-business/texas-broadcast-museum-launches-email-magazine",
    "referenceLabel": "2024 architectural reference: Radio World"
  }
];
const selectors=['figure[data-broadcast-editorial-illustration="true"]','figure[data-broadcast-building-rendering="true"]'];
const title="Texas Broadcast Museum Kilgore: Hours, Admission & Exhibits",description="Visit Kilgore’s Texas Broadcast Museum: Friday–Saturday hours, admission, vintage TV cameras, working studios and the 1949 DuMont Telecruiser.";
function parsePayload(d) { return typeof d.payload === "string" ? JSON.parse(d.payload) : d.payload; }
function verifyLedger(deploymentRows, status, run, expected) {
  assert.ok(shaPattern.test(expected.sha));
  assert.ok(intPattern.test(expected.run));
  assert.ok(intPattern.test(expected.attempt));
  assert.equal(run.name, "Deploy TexasDefined production");
  assert.equal(run.path?.split("@")[0], ".github/workflows/deploy-production.yml");
  assert.equal(run.head_branch, "main");
  assert.equal(run.head_sha, expected.sha);
  assert.equal(String(run.id), expected.run);
  assert.equal(String(run.run_attempt), expected.attempt);
  assert.equal(run.status, "completed");
  assert.equal(run.conclusion, "success");
  assert.ok(Array.isArray(deploymentRows) && deploymentRows.length < 100);
  const matches = deploymentRows.filter(d => {
    const payload = parsePayload(d);
    return String(payload?.source_run_id) === expected.run && String(payload?.source_run_attempt) === expected.attempt;
  });
  assert.equal(matches.length, 1, "missing or ambiguous signed deployment row");
  const d = matches[0], payload = parsePayload(d);
  assert.equal(d.environment, "texasdefined-verified-worker");
  assert.equal(d.task, "verified-worker-ledger");
  assert.equal(d.ref, expected.sha); assert.equal(d.sha, expected.sha);
  assert.equal(payload.commit_sha, expected.sha);
  assert.ok(uuid.test(payload.worker_version), "bad Worker id");
  assert.ok(Number.isSafeInteger(d.id) && d.id > 0);
  assert.ok(Number.isFinite(Date.parse(payload.verified_at)));
  assert.equal(status.state, "success"); assert.equal(status.environment, "texasdefined-verified-worker");
  assert.equal(status.description, binding); assert.equal(status.environment_url, directOrigin);
  return {worker:payload.worker_version, ledger:String(d.id), ...expected};
}

function verifyManualPin(expected, release, currentMainSha, env) {
  assert.equal(env.GITHUB_REF, "refs/heads/main");
  assert.equal(env.GITHUB_SHA, expected.sha, "manual source must match workflow main SHA");
  assert.equal(currentMainSha, expected.sha, "manual source no longer current main");
  assert.ok(uuid.test(env.MUSEUM_EXPECTED_WORKER ?? ""), "manual Worker pin required");
  assert.ok(intPattern.test(env.MUSEUM_EXPECTED_LEDGER ?? ""), "manual ledger pin required");
  assert.equal(release.worker, env.MUSEUM_EXPECTED_WORKER, "manual Worker pin mismatch");
  assert.equal(release.ledger, env.MUSEUM_EXPECTED_LEDGER, "manual ledger pin mismatch");
}

async function pinRelease() {
  const repo = process.env.GITHUB_REPOSITORY;
  assert.equal(repo, "keeptxred/TexasDefined");
  const expected = {sha:process.env.MUSEUM_DEPLOY_SHA,run:process.env.MUSEUM_DEPLOY_RUN,attempt:process.env.MUSEUM_DEPLOY_ATTEMPT};
  assert.ok(shaPattern.test(expected.sha));
  assert.ok(intPattern.test(expected.run));
  assert.ok(intPattern.test(expected.attempt));
  const token = process.env.GH_TOKEN;
  assert.ok(token, "missing Github read token");
  async function gh(endpoint) {
    const resp = await fetch("https://api.github.com/repos/" + repo + endpoint, {
      headers: {Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},
      signal:AbortSignal.timeout(15000),
    });
    assert.ok(resp.ok, "GitHub release read failed (" + resp.status + ")");
    return resp.json();
  }
  const q = new URLSearchParams({environment:"texasdefined-verified-worker",task:"verified-worker-ledger",sha:expected.sha,per_page:"100"});
  const [run, rows] = await Promise.all([gh("/actions/runs/"+expected.run),gh("/deployments?"+q)]);
  const matches = rows.filter(d => {
    const p=parsePayload(d);
    return String(p?.source_run_id)===expected.run && String(p?.source_run_attempt)===expected.attempt;
  });
  assert.equal(matches.length,1);
  assert.ok(Number.isSafeInteger(matches[0].id)&&matches[0].id>0);
  const statuses = await gh("/deployments/"+matches[0].id+"/statuses?per_page=1");
  assert.equal(statuses.length,1);
  const release = verifyLedger(rows,statuses[0],run,expected);
  if (process.env.GITHUB_EVENT_NAME === "workflow_dispatch") {
    const mainRef = await gh("/git/ref/heads/main");
    verifyManualPin(expected, release, mainRef.object?.sha, process.env);
  }
  return release;
}


function verifyWorker(headers, release) {
 assert.equal(headers["x-texasdefined-worker-version"],release.worker,"wrong, missing or superseded Worker");assert.doesNotMatch(headers["x-robots-tag"]??"",/\b(?:noindex|none|nofollow)\b/i);
}
function verifyRaw(html){
 assert.ok(html.length>1000);assert.ok(html.includes('href="'+publicOrigin+path+'"'));for(const f of figures){assert.ok(html.includes(f.src));assert.ok(html.includes(f.caption));assert.ok(html.includes(f.credit));if(f.referenceUrl)assert.ok(html.includes(f.referenceUrl));}
}
const sourceFiles=["RCA_Indian_Head_test_pattern.png","DuMont_Telecruiser_-_Early_TV_production_truck.jpg","News_Herald_building_IMG_5919.JPG","OriginalKBTVandWFAAstationsite.jpg","LCCN89714876.jpg","LCCN2003665156.jpg","Kilgore_May_2016_13_(Main_Street).jpg"];
const notices=["Public domain in the United States; originally published without a copyright notice.","Public domain in the United States; originally published without a copyright notice.","© 2012 Billy Hathorn","© Txstateends","Public domain in the United States; no current U.S. copyright claimed.","Public domain in the United States; no current U.S. copyright claimed.","© Michael Barera"];
const creators=["RCA","Grant Pulley and Hardware Co.","Billy Hathorn","Txstateends",null,null,"Michael Barera"];
const licenses=["https://creativecommons.org/publicdomain/mark/1.0/","https://commons.wikimedia.org/wiki/File:DuMont_Telecruiser_-_Early_TV_production_truck.jpg","https://creativecommons.org/licenses/by-sa/3.0/","https://creativecommons.org/licenses/by-sa/4.0/","https://creativecommons.org/publicdomain/mark/1.0/","https://creativecommons.org/publicdomain/mark/1.0/","https://creativecommons.org/licenses/by-sa/4.0/"];
function verifyRights(data){
 assert.equal(data.length,7);
 for(let i=0;i<7;i++){const group=data.filter(x=>x.acquireLicensePage?.includes(sourceFiles[i]));assert.equal(group.length,1);const g=group[0];assert.equal(g.copyrightNotice,notices[i]);assert.equal(g.creator?.name??null,creators[i]);assert.equal(g.license,licenses[i]);assert.ok(g.creditText&&g.contentUrl);}
 for(const f of figures)assert.ok(!JSON.stringify(data).includes(f.src));
}
function verifyMeta(m){
 assert.equal(m.title,title);assert.equal(m.description,description);assert.deepEqual(m.canonical,[publicOrigin+path]);assert.deepEqual(m.h1,["Texas Broadcast Museum"]);assert.equal(m.main,1);assert.match(m.robots,/\bindex\b/);assert.match(m.robots,/\bfollow\b/);assert.doesNotMatch(m.robots,/noindex|nofollow|none/i);
}
// Resolve image-overlay contrast via opaque background and actual computed color pixels.
function heroContrastAudit(fixture=null){
 const over=(f,b)=>[0,1,2].map(i=>f[i]*f[3]+b[i]*(1-f[3])).concat(1);
 const luminance=c=>[0.2126,0.7152,0.0722].reduce((s,w,i)=>s+w*(c[i]<=0.04045?c[i]/12.92:((c[i]+0.055)/1.055)**2.4),0);
 const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
 let bg,rows,solid;
 if(fixture){({bg,rows,solid}=fixture);}
 else{
  const panels=[...document.querySelectorAll('[data-broadcast-hero-contrast="solid"]')];if(panels.length!==1)return {count:0,solid:false,rows:[]};
  const panel=panels[0],canvas=document.createElement("canvas");canvas.width=1;canvas.height=1;const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const pixel=color=>{ctx.clearRect(0,0,1,1);ctx.fillStyle="transparent";ctx.fillStyle=color;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data].map(x=>x/255);};
  const css=getComputedStyle(panel);bg=pixel(css.backgroundColor);solid=css.backgroundImage==="none"&&Number(css.opacity)===1&&css.mixBlendMode==="normal";
  rows=[...panel.querySelectorAll("p,h1,a")].filter(x=>x.innerText?.trim()&&x.checkVisibility()).map(x=>({label:x.tagName,text:x.innerText.trim().slice(0,180),fg:pixel(getComputedStyle(x).color)}));
 }
 const back=[over(bg,[0,0,0,1]),over(bg,[1,1,1,1])];
 const checks=rows.map(x=>({...x,ratio:Math.min(...back.map(b=>ratio(over(x.fg,b),b)))}));
 return {solid:solid&&bg[3]===1,bg,count:checks.length,rows:checks};
}
function verifyHeroContrast(result){
 assert.equal(result.solid,true,"hero must use an opaque, nonblended background instead of variable imagery");
 assert.equal(result.count,5,"hero eyebrow, H1, summary, credit and credit link required");
 assert.deepEqual(result.rows.map(x=>x.label),["P","H1","P","P","A"]);
 assert.ok(result.rows.every(x=>Number.isFinite(x.ratio)&&x.ratio>=4.5),"hero text contrast below 4.5:1: "+JSON.stringify(result.rows));
}
function selfTest(){
 const contrastFixture={bg:[0,0,0,1],solid:true,rows:["P","H1","P","P","A"].map(label=>({label,fg:[1,1,1,1]}))};
 verifyHeroContrast(heroContrastAudit(contrastFixture));
 assert.throws(()=>verifyHeroContrast(heroContrastAudit({...contrastFixture,bg:[0,0,0,0.5]})),/opaque/);
 assert.throws(()=>verifyHeroContrast(heroContrastAudit({...contrastFixture,rows:contrastFixture.rows.map((x,i)=>i===3?{...x,fg:[0.3,0.3,0.3,1]}:x)})),/below 4.5/);
 assert.throws(()=>verifyHeroContrast(heroContrastAudit({...contrastFixture,rows:contrastFixture.rows.slice(1)})),/required/);
  const ex={sha:"a".repeat(40),run:"1",attempt:"2"};
  const run={name:"Deploy TexasDefined production",path:".github/workflows/deploy-production.yml",head_branch:"main",head_sha:ex.sha,id:1,run_attempt:2,status:"completed",conclusion:"success"};
  const d={id:5,sha:ex.sha,ref:ex.sha,task:"verified-worker-ledger",environment:"texasdefined-verified-worker",payload:{source_run_id:"1",source_run_attempt:"2",commit_sha:ex.sha,worker_version:"88a19f7c-076c-4e0b-943a-9a7170b8596e",verified_at:"2026-12-20T17:52:00Z"}};
  const status={state:"success",environment:"texasdefined-verified-worker",description:binding,environment_url:directOrigin};
  const rel=verifyLedger([d],status,run,ex);
  assert.equal(rel.ledger,"5");
  const manualEnv = {GITHUB_REF:"refs/heads/main",GITHUB_SHA:ex.sha,MUSEUM_EXPECTED_WORKER:rel.worker,MUSEUM_EXPECTED_LEDGER:rel.ledger};
  verifyManualPin(ex,rel,ex.sha,manualEnv);
  for (const bad of [
    {...manualEnv,GITHUB_REF:"refs/heads/other"},
    {...manualEnv,GITHUB_SHA:"b".repeat(40)},
    {...manualEnv,MUSEUM_EXPECTED_WORKER:""},
    {...manualEnv,MUSEUM_EXPECTED_LEDGER:""},
    {...manualEnv,MUSEUM_EXPECTED_WORKER:"88a19f7c-076c-4e0b-943a-9a7170b8596f"},
    {...manualEnv,MUSEUM_EXPECTED_LEDGER:"6"},
  ]) assert.throws(()=>verifyManualPin(ex,rel,ex.sha,bad));
  assert.throws(()=>verifyManualPin(ex,rel,"b".repeat(40),manualEnv));
  for(const bad of [{...run,head_sha:"b".repeat(40)},{...run,run_attempt:1},{...run,conclusion:"failure"},{...run,path:".github/workflows/other.yml"}]) assert.throws(()=>verifyLedger([d],status,bad,ex));
  assert.throws(()=>verifyLedger([d,d],status,run,ex));
  assert.throws(()=>verifyLedger([d],{...status,state:"failure"},run,ex));
  assert.throws(()=>verifyWorker({"x-texasdefined-worker-version":"a"},rel));
  assert.throws(()=>verifyWorker({"x-texasdefined-worker-version":rel.worker,"x-robots-tag":"noindex"},rel));

 const f=figures.map(x=>x.src+" "+x.caption+" "+x.credit+" "+(x.referenceUrl??"")).join(" ");
 const raw='<link href="'+publicOrigin+path+'">'+f+" ".repeat(1300);verifyRaw(raw);assert.throws(()=>verifyRaw(raw.replace(figures[1].caption,"wrong")));
 const m={title,description,canonical:[publicOrigin+path],h1:["Texas Broadcast Museum"],main:1,robots:"index,follow"};verifyMeta(m);assert.throws(()=>verifyMeta({...m,robots:"noindex,follow"}));assert.throws(()=>verifyMeta({...m,h1:[]}));
 const records=sourceFiles.map((filename,i)=>({acquireLicensePage:filename,copyrightNotice:notices[i],creator:creators[i]?{name:creators[i]}:undefined,license:licenses[i],creditText:"credit",contentUrl:"a"}));verifyRights(records);assert.throws(()=>verifyRights(records.slice(1)));assert.throws(()=>verifyRights(records.map((x,i)=>i===4?{...x,creator:{name:"invented"}}:x)));
 const w="108d75bc-0027-4038-b689-689e43e406ac";verifyWorker({"x-texasdefined-worker-version":w},{worker:w});assert.throws(()=>verifyWorker({"x-texasdefined-worker-version":"wrong"},{worker:w}));
 console.log("Museum exact raw, meta, rights and Worker negative controls pass");
}
selfTest();if(process.argv.includes("--self-test"))process.exit(0);
assert.equal(process.env.GITHUB_EVENT_NAME,"workflow_dispatch");
const report={release:null,opening:[],closing:[],cases:[],errors:[],fieldCWVClaimed:false,googleIndexingClaimed:false,fullWCAGClaimed:false};
const out="artifacts/museum-signed-production";await mkdir(out,{recursive:true});
const save=()=>writeFile(resolve(out,"report.json"),JSON.stringify(report,null,2)+"\n");
let browser;
try{
 report.release=await pinRelease();
 const raw=async phase=>{const result=[];for(const origin of [publicOrigin,directOrigin]){const r=await fetch(origin+path+"?td_museum_proof="+report.release.run+"-"+phase,{redirect:"error",signal:AbortSignal.timeout(25000),headers:{"Cache-Control":"no-cache","Pragma":"no-cache"}});assert.equal(r.status,200);verifyWorker(Object.fromEntries(r.headers),report.release);verifyRaw(await r.text());result.push({origin,worker:report.release.worker,status:r.status});}return result;};
 report.opening=await raw("opening");
 const require=createRequire(import.meta.url),prefix="/tmp/texasdefined-museum-qa";
 const {chromium}=require(prefix+"/node_modules/playwright-core");const axe=require(prefix+"/node_modules/axe-core");
 assert.ok(process.env.CHROME_BIN);browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
 for(const width of [390,1440]){
  const row={origin:publicOrigin,width};report.cases.push(row);const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce",serviceWorkers:"block",extraHTTPHeaders:{"Cache-Control":"no-cache","Pragma":"no-cache"}});
  try{
   const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.addInitScript(()=>{window.__museumLab={lcp:null,cls:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries()){const el=e.element;window.__museumLab.lcp={startTime:e.startTime,renderTime:e.renderTime,loadTime:e.loadTime,size:e.size,url:e.url||null,element:el?{tag:el.tagName,id:el.id||null,src:el.currentSrc||null,text:el.tagName==="IMG"?null:el.textContent?.trim().slice(0,100)}:null};}}).observe({type:"largest-contentful-paint",buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__museumLab.cls+=e.value;}).observe({type:"layout-shift",buffered:true});}catch{}});
   const url=publicOrigin+path+"?td_museum_proof="+report.release.run+"-"+width;const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:25000});assert.equal(response?.status(),200);assert.equal(page.url(),url);verifyWorker(await response.allHeaders(),report.release);verifyRaw(await response.text());
   const docHeaders=await response.allHeaders();row.responseTimingHeaders=Object.fromEntries(["cf-cache-status","age","server-timing","cache-control"].filter(k=>docHeaders[k]!==undefined).map(k=>[k,docHeaders[k]]));
   const main=page.locator("main");await main.locator("h1").waitFor({state:"visible",timeout:15000});
   row.meta=await page.evaluate(()=>({title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:[...document.querySelectorAll('link[rel=canonical]')].map(x=>x.href),h1:[...document.querySelectorAll('h1')].map(x=>x.textContent.trim()),main:document.querySelectorAll('main').length,robots:document.querySelector('meta[name=robots]')?.content}));verifyMeta(row.meta);
   const text=clean(await main.innerText());for(const x of ["$10 adults","$8 seniors","$5 ages 3–11","free under 3","under 12","416 E Main Street","500 E Main Street","903-985-8115","June 10, 1951","not confirmed"])assert.ok(text.includes(x),x);
   for(const x of ["/explore/region/piney-woods","/texas-science-technology-industry","/county/gregg","/destination/east-texas-oil-museum-kilgore","/destination/sixth-floor-museum-at-dealey-plaza"])assert.ok(await main.locator('a[href="'+x+'"]').count(),x);
   assert.equal(await page.locator('[aria-labelledby="museum-faq-texas-broadcast-museum-kilgore"] details').count(),11);assert.equal(await page.locator("[data-reviewed-body-heading]").count(),8);assert.equal(await page.locator("[data-reviewed-paragraph-references]").count(),13);
   row.figures=[];
   for(let i=0;i<2;i++){const spec=figures[i],f=page.locator(selectors[i]);assert.equal(await f.count(),1);assert.equal(await f.locator('xpath=ancestor::section[@aria-labelledby="destination-photo-archive"]').count(),0);const img=f.locator("img");assert.equal(await img.count(),1);await img.scrollIntoViewIfNeeded();await img.evaluate(x=>x.decode());const actual=await img.evaluate(x=>({src:x.getAttribute("src"),alt:x.alt,w:x.naturalWidth,h:x.naturalHeight,width:x.getAttribute("width"),height:x.getAttribute("height"),loading:x.loading,complete:x.complete}));assert.deepEqual(actual,{src:spec.src,alt:spec.alt,w:spec.width,h:spec.height,width:String(spec.width),height:String(spec.height),loading:"lazy",complete:true});assert.ok(await img.isVisible());const cap=f.locator("figcaption");assert.ok(await cap.isVisible());assert.equal(clean(await cap.innerText()),clean([spec.caption,spec.credit,spec.referenceLabel].filter(Boolean).join(" ")));assert.equal(await cap.locator("a").count(),spec.referenceUrl?1:0);if(spec.referenceUrl){const link=cap.locator("a");assert.equal(await link.getAttribute("href"),spec.referenceUrl);await page.keyboard.press("Tab");await link.focus();assert.ok(await link.evaluate(x=>x===document.activeElement&&x.tabIndex>=0));}row.figures.push(actual);}
   const arc=page.locator('section[aria-labelledby="destination-photo-archive"] img');assert.equal(await arc.count(),6);row.archive=[];for(const img of await arc.all()){await img.scrollIntoViewIfNeeded();await img.evaluate(x=>x.decode());const a=await img.evaluate(x=>({src:x.getAttribute("src"),alt:x.alt,w:x.naturalWidth,h:x.naturalHeight,complete:x.complete}));assert.ok(a.complete&&a.w>0&&a.h>0&&a.alt);row.archive.push(a);}
   const schema=await page.locator('script[type="application/ld+json"]').allTextContents();const rights=schema.flatMap(x=>{const j=JSON.parse(x);return j["@graph"]??[j]}).filter(x=>x["@type"]==="ImageObject"&&x["@id"]?.includes(path+"#"));verifyRights(rights);assert.ok(figures.every(f=>schema.every(s=>!s.includes(f.src))));row.archiveRights=rights;
   row.layout=await page.evaluate(()=>({width:innerWidth,root:document.documentElement.scrollWidth,body:document.body.scrollWidth}));assert.equal(row.layout.width,width);assert.ok(Math.max(row.layout.root,row.layout.body)<=width+1);
   row.heroContrast=await page.evaluate(heroContrastAudit);verifyHeroContrast(row.heroContrast);
   await page.addScriptTag({content:axe.source});const audit=await page.evaluate(async()=>{const a=await window.axe.run({include:["main"]},{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});return {violations:a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:a.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),passes:a.passes.length};});row.axe=audit;assert.ok(audit.passes>0);assert.deepEqual(audit.violations,[]);
   row.lab=await page.evaluate(()=>{const n=performance.getEntriesByType("navigation")[0],lcp=window.__museumLab.lcp,resources=performance.getEntriesByType("resource"),url=lcp?.url||lcp?.element?.src;const r=url?resources.find(x=>x.name===url):null;const resource=r?{name:r.name,startTime:r.startTime,requestStart:r.requestStart,responseStart:r.responseStart,responseEnd:r.responseEnd,duration:r.duration,transferSize:r.transferSize,encodedBodySize:r.encodedBodySize,deliveryType:r.deliveryType||null,serverTiming:r.serverTiming?.map(x=>({name:x.name,duration:x.duration}))??[]}:null;const ordered=n&&r&&lcp&&r.startTime>=n.responseStart&&r.responseEnd>=r.startTime&&lcp.startTime>=r.responseEnd;return {label:"single unthrottled lab sample; not field CWV",ttfbMs:n?.responseStart,domContentLoadedMs:n?.domContentLoadedEventEnd,loadMs:n?.loadEventEnd,lcpMs:lcp?.startTime??null,lcp,resource,phaseMs:ordered?{ttfb:n.responseStart,resourceLoadDelay:r.startTime-n.responseStart,resourceLoadDuration:r.responseEnd-r.startTime,elementRenderDelay:lcp.startTime-r.responseEnd}:null,phaseLimit:ordered?null:"No matching ordered resource timing; resource phase not inferred.",navigation:n?{requestStart:n.requestStart,responseStart:n.responseStart,responseEnd:n.responseEnd,connectStart:n.connectStart,connectEnd:n.connectEnd,transferSize:n.transferSize,encodedBodySize:n.encodedBodySize,deliveryType:n.deliveryType||null,serverTiming:n.serverTiming?.map(x=>({name:x.name,duration:x.duration}))??[]}:null,clsObserved:window.__museumLab.cls,figureResource:resources.filter(x=>x.name.includes("texas-broadcast-museum-")&&x.name.endsWith(".webp")).map(x=>({name:x.name,encodedBodySize:x.encodedBodySize,transferSize:x.transferSize}))};});row.runtimeErrors=errors;assert.deepEqual(errors,[]);await page.screenshot({path:resolve(out,"museum-"+width+".png"),fullPage:true});row.pass=true;
  }catch(e){row.pass=false;row.error=String(e.message).slice(0,2000);}finally{await context.close();}
 }
 report.closing=await raw("closing");assert.deepEqual(report.closing,report.opening);assert.equal(report.cases.filter(x=>x.pass).length,2,JSON.stringify(report.cases.filter(x=>!x.pass)));await save();
}catch(e){report.errors.push(String(e.message).slice(0,2000));await save();throw e;}finally{if(browser)await browser.close();}
