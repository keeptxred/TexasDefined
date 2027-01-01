/**
 * Real Chrome acceptance for the ordinary public fishing access directory.
 * Exercise a real form submit and both viewport sizes; no sitewide crawl.
 */
import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { parseFishingReceipt, observeFishingDocuments, verifyFishingDocuments } from "./fishing-worker-witness.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE_PATH || "/tmp/texasdefined-fishing-access-qa/node_modules/playwright-core");
const axePath=require.resolve("/tmp/texasdefined-fishing-access-qa/node_modules/axe-core/axe.min.js");
async function inspectA11y(page){
  await page.addScriptTag({path:axePath});
  return page.evaluate(async()=>{
    const result=await window.axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});
    return {violations:result.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:result.incomplete.map(v=>({id:v.id,count:v.nodes.length}))};
  });
}
async function measureFishingDocument(page,response){
  const body=await response.body();
  assert.ok(body.byteLength>0,"missing original decoded document bytes");
  const navigationSizes=await page.evaluate(()=>{
    const n=performance.getEntriesByType("navigation")[0];
    return n?{transferSize:n.transferSize,encodedBodySize:n.encodedBodySize,decodedBodySize:n.decodedBodySize,domContentLoaded:n.domContentLoadedEventEnd,load:n.loadEventEnd}:null;
  });
  assert.ok(navigationSizes,"missing same-navigation performance entry");
  return {htmlBytes:body.byteLength,navigationSizes,html:body.toString("utf8")};
}
async function assertIndexableDocument(page,response,url){
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),url);
  const robots=await page.locator('meta[name="robots"],meta[name="googlebot"]').evaluateAll(nodes=>nodes.map(x=>x.getAttribute("content")||"").join(" "));
  assert.doesNotMatch(robots+" "+(response.headers()["x-robots-tag"]||""),/noindex/i);
}
// One bounded lab sample on each already scheduled canonical reader navigation.
// Observers start before first paint, and are read before any trusted interaction.
function installFishingLabWitness(){
  if(!["/fishing","/fishing/access"].includes(location.pathname)||location.search)return;
  const types=["largest-contentful-paint","layout-shift"], supported=types.filter(t=>PerformanceObserver.supportedEntryTypes.includes(t));
  const lcp=[],shifts=[],observers=[];let trustedInputObserved=false;
  for(const kind of ["pointerdown","keydown","mousedown","touchstart"]){
    document.addEventListener(kind,e=>{if(e.isTrusted)trustedInputObserved=true;},{capture:true,passive:true});
  }
  const collect=(type,entries)=>{
    for(const e of entries){
      if(type==="largest-contentful-paint")lcp.push({startTime:e.startTime,size:e.size,tag:e.element?.tagName??null,resource:e.url?new URL(e.url,location.href).origin===location.origin?new URL(e.url,location.href).pathname:"external":null});
      else shifts.push({startTime:e.startTime,value:e.value,hadRecentInput:e.hadRecentInput});
    }
  };
  for(const type of supported){
    const observer=new PerformanceObserver(list=>collect(type,list.getEntries()));
    observer.observe({type,buffered:true});observers.push({type,observer});
  }
  window.__tdFishingLabWitness={snapshot(){
    for(const {type,observer} of observers)collect(type,observer.takeRecords());
    let max=0,sum=0,first=-Infinity,last=-Infinity;
    for(const e of shifts.filter(x=>!x.hadRecentInput).sort((a,b)=>a.startTime-b.startTime)){
      if(e.startTime-last>=1000||e.startTime-first>=5000){sum=0;first=e.startTime;}
      last=e.startTime;sum+=e.value;max=Math.max(sum,max);
    }
    const nav=performance.getEntriesByType("navigation")[0],latest=lcp.at(-1)??null;
    return {provenance:"single-synthetic-navigation-pre-trusted-input",navigationUrl:nav?.name??null,viewport:innerWidth,observedUntil:performance.now(),responseStart:nav?.responseStart??null,supported,lcp:latest?.startTime??null,lcpDetail:latest,lcpSamples:lcp.length,cls:max,layoutShiftSamples:shifts.length,trustedInputObserved,fieldCWV:false,inp:null};
  }};
}
function assertFishingLabEvidence(lab,canonical,width){
  assert.ok(lab,"missing baseline lab observation");
  assert.equal(lab.provenance,"single-synthetic-navigation-pre-trusted-input");
  assert.equal(lab.navigationUrl,canonical);assert.ok(Math.abs(lab.viewport-width)<=8);
  assert.deepEqual(lab.supported,["largest-contentful-paint","layout-shift"]);
  for(const value of [lab.observedUntil,lab.responseStart,lab.lcp,lab.cls])assert.ok(Number.isFinite(value),"non-finite lab metric");
  assert.ok(lab.responseStart>0&&lab.lcp>=lab.responseStart&&lab.observedUntil>=lab.lcp);
  assert.ok(lab.cls>=0&&Number.isSafeInteger(lab.layoutShiftSamples)&&lab.layoutShiftSamples>=0);
  assert.ok(Number.isSafeInteger(lab.lcpSamples)&&lab.lcpSamples>0&&lab.lcpDetail?.startTime===lab.lcp&&Number.isFinite(lab.lcpDetail?.size)&&lab.lcpDetail.size>0);
  if(lab.layoutShiftSamples===0)assert.equal(lab.cls,0);
  assert.equal(lab.trustedInputObserved,false,"lab capture must precede trusted input");
  assert.equal(lab.fieldCWV,false);assert.equal(lab.inp,null);
  return lab;
}
async function readFishingLab(page,canonical,width){
  return assertFishingLabEvidence(await page.evaluate(()=>window.__tdFishingLabWitness?.snapshot()??null),canonical,width);
}
// Compare actual canonical destinations, not their relative/absolute spelling.
function hubLinkWitness({html,expected,canonical,mountedBase}) {
  function hubCanonicalTarget(raw,base,path,canonical) {
    try{return new URL(raw,base).href===new URL(path,canonical).href;}catch{return false;}
  }
  const read=(doc,base)=>{
    const counts=Object.fromEntries(expected.map(path=>[path,0]));
    let primary=0;
    const observed=[];
    for(const anchor of doc.querySelectorAll("a[href]")){
      const raw=anchor.getAttribute("href"); let target;
      try{target=new URL(raw,base);}catch{continue;}
      for(const path of expected){
        if(!hubCanonicalTarget(raw,base,path,canonical))continue;
        counts[path]++;
        if(path==="/fishing/access"&&anchor.getAttribute("data-fishing-access-hub-entry")==="primary")primary++;
      }
      if(target.pathname.startsWith("/fishing")&&observed.length<100)observed.push({raw,target:target.origin+target.pathname+target.search+target.hash,text:(anchor.textContent||"").trim().slice(0,100)});
    }
    return {counts,primary,observed};
  };
  const original=new DOMParser().parseFromString(html,"text/html");
  const rawBase=original.querySelector("base[href]")?.getAttribute("href");
  const originalBase=rawBase?new URL(rawBase,canonical).href:canonical;
  return {original:read(original,originalBase),mounted:read(document,mountedBase||document.baseURI),
    scripts:[...document.querySelectorAll("script[src],link[rel=modulepreload][href]")].map(x=>x.getAttribute("src")||x.getAttribute("href")).filter(Boolean).slice(0,100),
    rootHydrated:document.documentElement.dataset.tdRootHydrated??null};
}

/** Inspect the original document and the mounted document, without another navigation. */
function fishingMetadataWitness({html,canonical,reciprocal,itemPrefix,itemSelector}){
  const absolute=(raw)=>{try{return new URL(raw,canonical).href;}catch{return "";}};
  const read=(doc)=>{
    const head=doc.querySelector("head"),main=doc.querySelector("main");
    const text=(el)=>(el?.textContent??"").trim();
    const titles=[...(head?.querySelectorAll("title")??[])].map(text);
    const descriptions=[...(head?.querySelectorAll('meta[name="description"]')??[])].map(n=>n.getAttribute("content")??"");
    const canonicals=[...(head?.querySelectorAll('link[rel="canonical"]')??[])].map(n=>n.getAttribute("href")??"");
    const robots=[...(head?.querySelectorAll('meta[name="robots"],meta[name="googlebot"]')??[])].map(n=>({name:n.getAttribute("name"),content:n.getAttribute("content")??""}));
    const h1s=[...(main?.querySelectorAll("h1")??[])].map(text);
    const reciprocalLinks=[...(main?.querySelectorAll("a[href]")??[])].filter(n=>absolute(n.getAttribute("href"))===reciprocal).length;
    const visibleItems=[...(main?.querySelectorAll(itemSelector)??[])].map(n=>({url:absolute(n.getAttribute("href")),name:text(n)}));
    const nodes=[],schemaErrors=[];
    const collect=(value)=>{
      if(Array.isArray(value)){for(const item of value)collect(item);return;}
      if(!value||typeof value!=="object"){schemaErrors.push("Non-object JSON-LD root");return;}
      if(value["@type"])nodes.push(value);
      if(value["@graph"]!==undefined)collect(value["@graph"]);
    };
    for(const n of doc.querySelectorAll('script[type="application/ld+json"]')){
      try{collect(JSON.parse(n.textContent??""));}catch(error){schemaErrors.push(String(error));}
    }
    const types=(node)=>Array.isArray(node["@type"])?node["@type"]:[node["@type"]];
    const list=(kind)=>nodes.filter(n=>types(n).includes(kind));
    const collections=list("CollectionPage").map(n=>({url:n.url??"",description:n.description??""}));
    const itemLists=list("ItemList").map(n=>{
      const items=Array.isArray(n.itemListElement)?n.itemListElement:[];
      const urls=items.map(e=>absolute(e?.url));
      const valid=items.every((e,i)=>typeof e?.name==="string"&&e.name.trim()&&e.position===i+1&&typeof e.url==="string"&&urls[i].startsWith(itemPrefix)&&!new URL(urls[i]).search&&!new URL(urls[i]).hash);
      return {count:items.length,unique:new Set(urls).size,declared:n.numberOfItems??null,valid,items:items.map((entry,i)=>({url:urls[i],name:entry?.name?.trim()??""}))};
    });
    const breadcrumbs=list("BreadcrumbList").map(n=>{
      const items=Array.isArray(n.itemListElement)?n.itemListElement:[];
      return {count:items.length,last:items.length?absolute(items.at(-1).item?.["@id"]??items.at(-1).item):"",valid:items.every((e,i)=>e?.position===i+1&&typeof e.name==="string"&&e.name.trim())};
    });
    return {titles,descriptions,canonicals,robots,h1s,reciprocalLinks,visibleItems,types:nodes.flatMap(types),collections,itemLists,breadcrumbs,schemaErrors};
  };
  return {original:read(new DOMParser().parseFromString(html,"text/html")),mounted:read(document)};
}
function assertFishingMetadataEvidence(witness,expected){
  for(const [view,w] of Object.entries(witness)){
    assert.deepEqual(w.titles,[expected.title],view+": exact complete search title");
    assert.deepEqual(w.descriptions,[expected.description],view+": exact complete search description");
    assert.deepEqual(w.canonicals,[expected.canonical],view+": canonical");
    assert.deepEqual(w.h1s,[expected.h1],view+": one main H1");
    assert.equal(w.robots.length,2,view+": explicit robots and googlebot");
    for(const n of ["robots","googlebot"]){
      const values=w.robots.filter(r=>r.name===n);assert.equal(values.length,1,view+": duplicate/missing "+n);
      assert.match(values[0].content,/(^|,\s*)index(,|$)/i);
      assert.match(values[0].content,/(^|,\s*)follow(,|$)/i);
      assert.doesNotMatch(values[0].content,/noindex|nofollow/i);
    }
    assert.ok(w.reciprocalLinks>0,view+": missing reciprocal main-content link");
    assert.deepEqual(w.schemaErrors,[],view+": invalid JSON-LD");
    assert.deepEqual(w.collections,[{url:expected.canonical,description:expected.description}],view+": canonical CollectionPage/description parity");
    assert.equal(w.itemLists.length,1,view+": one ItemList");
    const list=w.itemLists[0];assert.ok(list.valid&&list.count>=expected.minItems&&list.unique===list.count&&(list.declared===null||list.declared===list.count),view+": invalid or duplicate canonical ItemList entries");
    if(expected.exactItems!==undefined)assert.equal(list.count,expected.exactItems,view+": ItemList/live card parity");
    assert.deepEqual(list.items,w.visibleItems,view+": ItemList must match the reader-visible canonical card identities, names and order");
    assert.deepEqual(w.breadcrumbs,[{count:expected.breadcrumbCount,last:expected.canonical,valid:true}],view+": Breadcrumb canonical parity");
  }
  assert.deepEqual(witness.original.itemLists[0].items,witness.mounted.itemLists[0].items,"SSR to mounted ItemList identities changed");
}

// Observe the existing root hydration marker rather than accepting only streamed SSR.
// Mutation callbacks and the root event are observations, not a claim about every
// unobservable intermediate React operation. Retain counters beyond the sample cap.
function installHubHydrationWitness({expected,canonical}) {
  const report={rootSeen:false,afterRootSamples:0,lossCount:0,samples:[]};
  let previous="";
  function sample(){
    const root=document.documentElement?.dataset.tdRootHydrated==="1";
    const main=document.getElementById("main");
    const counts=Object.fromEntries(expected.map(path=>[path,0]));
    let primary=0;
    for(const anchor of document.querySelectorAll("a[href]")){
      let target;
      try{target=new URL(anchor.getAttribute("href"),document.baseURI).href;}catch{continue;}
      for(const path of expected){
        if(target!==new URL(path,canonical).href)continue;
        counts[path]++;
        if(path==="/fishing/access"&&anchor.getAttribute("data-fishing-access-hub-entry")==="primary")primary++;
      }
    }
    const h1=main?.querySelector("h1")?.textContent?.trim()??null;
    const pending=main?.querySelector('[role="status"]')?.textContent?.trim()??null;
    const row={root,h1,pending,counts,primary};
    const key=JSON.stringify(row);
    if(key===previous)return;
    previous=key;
    if(root){
      report.rootSeen=true;report.afterRootSamples++;
      if(h1!=="Fishing in Texas"||pending==="Loading Texas fishing guide…"||expected.some(path=>counts[path]===0)||primary===0)report.lossCount++;
    }
    if(report.samples.length<100)report.samples.push({ms:Math.round(performance.now()),...row});
  }
  const observer=new MutationObserver(sample);
  observer.observe(document,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["data-td-root-hydrated","href","data-fishing-access-hub-entry","role"]});
  window.addEventListener("texasdefined:root-hydrated",sample);
  window.__tdFishingHubHydrationWitness={
    report,
    finish(){sample();observer.disconnect();window.removeEventListener("texasdefined:root-hydrated",sample);return report;}
  };
  sample();
}
const origin = (process.env.PRODUCTION_ORIGIN || "https://texasdefined.com").replace(/\/$/, "");
const canonical = "https://texasdefined.com/fishing/access";
const output = "artifacts/fishing-access-browser";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || "/usr/bin/google-chrome",
  headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const results = [], failures = [];
const sourceWitnesses=JSON.parse(await readFile(new URL("./fishing-access-source-witnesses.json",import.meta.url),"utf8"));
const exactAlternateRows=Object.entries(sourceWitnesses).flatMap(([lake,rows])=>Object.entries(rows).filter(([,w])=>w.readerUrl||w.url).map(([name,w])=>({lake,name,url:w.readerUrl||w.url,sourceCheckedAt:w.sourceCheckedAt})));
const receipt=parseFishingReceipt(process.env),documentObservations=[];let nativeDocumentWitness=null;
const cases = [
  { name: "desktop", viewport: { width: 1366, height: 900 }, mobile: false },
  { name: "mobile", viewport: { width: 390, height: 844 }, mobile: true },
];
async function listed(page, site, type) {
  // A document-level heading may attach while streamed SSR is being replaced
  // during hydration. Wait for and snapshot the actual card atomically.
  const handle = await page.waitForFunction(({ site }) => {
    const normalize = value => (value ?? "").trim().replace(/\s+/g, " ");
    const cards = [...document.querySelectorAll("article")].filter(card =>
      [...card.querySelectorAll("h2")].some(h => normalize(h.textContent) === site));
    if (cards.length !== 1) return false;
    const card = cards[0];
    const source = [...card.querySelectorAll("a")].find(a => /Source and conditions/.test(a.textContent ?? ""));
    const kind = normalize(card.querySelector("p.eyebrow")?.textContent).toLowerCase();
    if (!source || !kind) return false;
    return { count: cards.length, kind, source: source.getAttribute("href") };
  }, { site }, { timeout: 30000, polling: 250 });
  const { count, kind, source } = await handle.jsonValue();
  await handle.dispose();
  assert.equal(count, 1, site + " must appear exactly once");
  assert.equal(kind, type, site + " type mismatch");
  assert.match(source ?? "", /^https:\/\/tpwd\.texas\.gov\/fishboat\/fish\/recreational\/lakes\/[a-z_]+\/access(?:2)?\.phtml$/);
}
async function assertSettledResponsiveLayout(page, expectedWidth, label) {
  // A streamed 200 can expose headings before <meta name="viewport"> and
  // the hashed CSS are applied. Never measure a temporarily desktop-sized
  // mobile layout or accept an unstyled document as production QA.
  try {
    await page.waitForFunction(({ expected }) => {
      const meta = document.querySelector('meta[name="viewport"]')?.getAttribute("content") || "";
      const css = [...document.querySelectorAll('link[rel="stylesheet"]')];
      return /width\s*=\s*device-width/i.test(meta)
        && css.length > 0 && css.every(link => Boolean(link.sheet))
        && window.innerWidth >= expected - 8 && window.innerWidth <= expected + 8
        && document.documentElement.scrollWidth <= window.innerWidth + 8;
    }, { expected: expectedWidth }, { timeout: 30000, polling: 250 });
  } catch (error) {
    const state = await page.evaluate(() => ({
      readyState: document.readyState,
      viewportMeta: document.querySelector('meta[name="viewport"]')?.getAttribute("content"),
      width: window.innerWidth, documentWidth: document.documentElement.scrollWidth,
      stylesheets: [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => ({ href: l.href, loaded: Boolean(l.sheet) })),
    }));
    throw new Error(label + ": responsive viewport, styles and layout not ready: " + JSON.stringify(state) + "; " + String(error));
  }
}

for (const { name, viewport, mobile } of cases) {
  const context = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile });
  await context.route(/googletagmanager|google-analytics|facebook\.com\/tr|\/api\/track/i, route => route.abort());
  const page = await context.newPage();
  const documents=observeFishingDocuments(page,origin,receipt);documentObservations.push({name,documents});
  await page.addInitScript(installFishingLabWitness);
  await page.addInitScript(() => {
    // Simulate a visitor choosing a pier in the real SSR form, before React
    // can replace the control. Seed only the first visit of this viewport.
    if (location.pathname !== "/fishing/access" || location.search || sessionStorage.getItem("td-fishing-access-early-choice")) return;
    const chooseFromSsr = () => {
      const kind = document.querySelector("#fishing-access-filter-kind");
      if (!kind || !Array.from(kind.options).some(option => option.value === "pier")) return;
      sessionStorage.setItem("td-fishing-access-early-choice", "1");
      const beforeHydration = document.documentElement.dataset.tdRootHydrated !== "1";
      kind.value = "pier";
      kind.dispatchEvent(new Event("input", { bubbles: true }));
      kind.dispatchEvent(new Event("change", { bubbles: true }));
      window.__tdFishingAccessEarlyChoice = { beforeHydration, value: kind.value };
      window.__tdFishingAccessSsrSelect = kind;
      observer.disconnect();
    };
    const observer = new MutationObserver(chooseFromSsr);
    observer.observe(document, { childList: true, subtree: true });
    chooseFromSsr();
  });
  const jsErrors = [];
  page.on("pageerror", e => jsErrors.push(String(e)));
  try {
    const resp = await page.goto(origin + "/fishing/access", { waitUntil: "commit", timeout: 45000 });
    assert.equal(resp?.status(), 200, "ordinary public directory HTTP status");
    await page.getByRole("heading", { name: "Texas Fishing Access", exact: true }).waitFor({ timeout: 25000 });
    // Require the real populated directory before browser assertions; HTTP
    // commit alone is insufficient for streamed SSR.
    await page.waitForFunction(() => document.querySelectorAll("article").length >= 300,
      null, { timeout: 45000 });
    await page.locator('form[data-fishing-access-hydrated="true"]').waitFor({ timeout: 30000 });
    await page.waitForLoadState("load", { timeout: 30000 });
    assert.deepEqual(await page.evaluate(() => window.__tdFishingAccessEarlyChoice), { beforeHydration: true, value: "pier" },
      name + ": the regression must select pier from the streamed form before hydration");
    assert.equal(await page.getByLabel("Access type", { exact: true }).evaluate(
      control => control === window.__tdFishingAccessSsrSelect), true,
      name + ": hydration replaced the streamed access-type select");
    assert.equal(await page.getByLabel("Access type", { exact: true }).inputValue(), "pier",
      name + ": hydration discarded the visitor's early access-type choice");
    await assertSettledResponsiveLayout(page, viewport.width, name + " initial");
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), canonical);
    assert.doesNotMatch((await page.locator('meta[name="robots"]').evaluateAll(nodes => nodes.map(node => node.getAttribute("content") || "").join(" "))), /noindex/i, name + ": unexpected directory noindex");
    for (const [site, kind] of [
      ["Arkansas Bend", "boat ramp"],
      ["Bachman Lake public bank-fishing shoreline", "shore"],
      ["Paddle Point Park", "kayak launch"],
      ["Bear Creek Park", "boat ramp"],
      ["Tailrace public fishing pier", "pier"],
    ]) await listed(page, site, kind);
    const measured=await measureFishingDocument(page,resp);
    await assertIndexableDocument(page,resp,canonical);
    const alternatePrimaryLinks=await page.evaluate(rows=>rows.map(({lake,name,url,sourceCheckedAt})=>{
      const cards=[...document.querySelectorAll("article")].filter(a=>a.querySelector("h2")?.textContent?.trim()===name&&[...a.querySelectorAll("a[href]")].some(l=>l.getAttribute("href")==="/fishing/lakes/"+lake));
      return {lake,name,url,sourceCheckedAt,actual:cards.length===1?[...cards[0].querySelectorAll("a[href]")].find(a=>/Source and conditions/.test(a.textContent??""))?.getAttribute("href"):null,count:cards.length,date:cards[0]?.querySelector("time[data-fishing-source-date]")?.getAttribute("datetime")??null,datedClosure:!!cards[0]&&/December 29, 2026/.test(cards[0].innerText)&&/closed due to low lake level/i.test(cards[0].innerText)};
    }),exactAlternateRows);
    assert.ok(alternatePrimaryLinks.length>0);
    for(const row of alternatePrimaryLinks){assert.equal(row.count,1,name+": exact facility row missing or duplicated: "+row.name);assert.equal(row.actual,row.url,name+": wrong reviewed official source: "+row.name);if(row.sourceCheckedAt){assert.equal(row.date,row.sourceCheckedAt,name+": wrong reviewed closure source date: "+row.name);assert.ok(row.datedClosure,name+": missing visible dated low-water closure: "+row.name);}}
    const sourceDates=await page.locator("time[data-fishing-source-date]").evaluateAll(nodes=>nodes.map(x=>({day:x.getAttribute("datetime"),text:x.textContent})));
    assert.ok(sourceDates.length>0,"expected actual evidenced source dates on stocked directory");
    assert.ok(sourceDates.every(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.day)&&x.text===x.day&&new Date(x.day).toISOString().slice(0,10)===x.day&&x.day<=new Date().toISOString().slice(0,10)),"invalid visible source date");
    const ssrDates=[...measured.html.matchAll(/<time\b([^>]*)>(\d{4}-\d{2}-\d{2})<\/time>/gi)].filter(m=>/\bdata-fishing-source-date(?:=|\s|$)/i.test(m[1])).map(m=>({day:m[1].match(/\bdatetime="(\d{4}-\d{2}-\d{2})"/i)?.[1],text:m[2]}));
    assert.deepEqual(ssrDates,sourceDates,"source evidence dates must survive hydration unchanged");
    const labPerformance=await readFishingLab(page,canonical,viewport.width);
    const accessAudit=await inspectA11y(page);
    const before = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth, viewport: window.innerWidth,
      count: document.querySelectorAll("main article h2 a[href]").length,
    }));
    assert.ok(before.width <= before.viewport + 8, name + ": horizontal page overflow");
    assert.ok(before.count >= 300, name + ": unexpectedly small source-backed access directory");
    assert.equal(sourceDates.length,before.count,name+": every visible access facility must retain its evidenced source date");
    const metadata=await page.evaluate(fishingMetadataWitness,{html:measured.html,canonical,reciprocal:origin+"/fishing",itemPrefix:canonical+"/",itemSelector:"article h2 a[href]"});
    assertFishingMetadataEvidence(metadata,{canonical,title:"Texas Fishing Access — Ramps, Marinas, Shore & Kayak Launches",description:"Find Texas fishing access by lake: boat ramps, marinas, shore sites, piers and kayak launches, with source dates and official condition links.",h1:"Texas Fishing Access",minItems:300,exactItems:before.count,breadcrumbCount:3});
    await page.screenshot({ path: output + "/" + name + "-directory.png", fullPage: false, animations: "disabled" });

    const tests = [
      { type: "boat-ramp", present: ["Arkansas Bend", "Bear Creek Park"], absent: ["Paddle Point Park", "Bachman Lake public bank-fishing shoreline", "Tailrace public fishing pier"] },
      { type: "shore", present: ["Bachman Lake public bank-fishing shoreline"], absent: ["Arkansas Bend", "Bear Creek Park"] },
      { type: "pier", present: ["Tailrace public fishing pier"], absent: ["Arkansas Bend", "Bear Creek Park"] },
      { type: "kayak-launch", present: ["Paddle Point Park"], absent: ["Arkansas Bend", "Bachman Lake public bank-fishing shoreline"] },
    ];
    for (const t of tests) {
      // Clear commits a fresh streamed document. The early-choice regression
      // above covers interaction before hydration; this loop checks all four
      // filters and reset behavior on each settled form.
      await page.locator('form[data-fishing-access-hydrated="true"]').waitFor({ timeout: 30000 });
      const select = page.getByLabel("Access type", { exact: true });
      await select.selectOption(t.type);
      assert.equal(await select.inputValue(), t.type, name + ": wrong selected kind before submit");
      await Promise.all([
        page.waitForURL(url => url.pathname === "/fishing/access" && url.searchParams.get("kind") === t.type,
          { waitUntil: "commit", timeout: 30000 }),
        page.getByRole("button", { name: "Apply filters" }).click(),
      ]);
      for (const site of t.present) await listed(page, site, t.type === "boat-ramp" ? "boat ramp" : t.type === "kayak-launch" ? "kayak launch" : t.type === "pier" ? "pier" : "shore");
      await assertSettledResponsiveLayout(page, viewport.width, name + "/" + t.type);
      for (const site of t.absent) assert.equal(await page.getByRole("heading", { name: site, exact: true }).count(), 0, t.type + " filter leaked " + site);
      assert.ok((await page.evaluate(() => document.documentElement.scrollWidth)) <= viewport.width + 8, name + "/" + t.type + ": overflow");
      await Promise.all([
        page.waitForURL(origin + "/fishing/access", { waitUntil: "commit", timeout: 30000 }),
        page.getByRole("link", { name: "Clear", exact: true }).click(),
      ]);
    }
    if (!mobile) {
      const detail = origin + "/fishing/access/lake-lavon-clear-lake-park";
      const response = await page.goto(detail, { waitUntil: "domcontentloaded", timeout: 45000 });
      assert.equal(response?.status(), 200, "access detail HTTP status");
      await page.getByRole("heading", { name: "Clear Lake Park", exact: true, level: 1 }).waitFor();
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), canonical + "/lake-lavon-clear-lake-park",
        "access detail must own its canonical");
      assert.equal(await page.getByLabel("Access type", { exact: true }).count(), 0,
        "the directory form must not mount for its access detail child");
    }
    assert.deepEqual(jsErrors, [], name + ": uncaught JavaScript exceptions");
    const documentWitness=verifyFishingDocuments(documents,origin,receipt,["/fishing/access",...(!mobile?["/fishing/access/lake-lavon-clear-lake-park"]:[])]);
    results.push({ viewport: name, documentWitness, renderedFacilities: before.count, htmlBytes:measured.htmlBytes,navigationSizes:measured.navigationSizes,sourceDateCount:sourceDates.length,alternatePrimaryLinks,metadata,labPerformance,a11y:accessAudit,canonical, browserFilters: true, earlySelectionPreserved: true, sourceLinks: true, noOverflow: true, errors: jsErrors });
    if(accessAudit.violations.length) failures.push(name+" access WCAG A/AA automated violations: "+JSON.stringify(accessAudit.violations));
  } catch (error) {
    failures.push(name + ": " + String(error) + "; errors=" + jsErrors.join(";"));
    try { await page.screenshot({ path: output + "/" + name + "-failure.png", fullPage: false }); } catch {}
  } finally {
    await context.close();
  }
}
let nativeNoJavaScript = false;
const plainContext = await browser.newContext({
  viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, javaScriptEnabled: false,
});
const plain = await plainContext.newPage();
const plainDocuments=observeFishingDocuments(plain,origin,receipt);documentObservations.push({name:"native-no-JavaScript",documents:plainDocuments});
try {
  const response = await plain.goto(origin + "/fishing/access", { waitUntil: "domcontentloaded", timeout: 45000 });
  assert.equal(response?.status(), 200, "native directory HTTP status");
  const select = plain.getByLabel("Access type", { exact: true });
  await select.selectOption("pier");
  await Promise.all([
    plain.waitForURL(url => url.pathname === "/fishing/access" && url.searchParams.get("kind") === "pier",
      { waitUntil: "domcontentloaded", timeout: 30000 }),
    plain.getByRole("button", { name: "Apply filters" }).click(),
  ]);
  await plain.getByRole("heading", { name: "Tailrace public fishing pier", exact: true }).waitFor();
  assert.equal(await plain.getByRole("heading", { name: "Arkansas Bend", exact: true }).count(), 0);
  await Promise.all([
    plain.waitForURL(origin + "/fishing/access", { waitUntil: "domcontentloaded", timeout: 30000 }),
    plain.getByRole("link", { name: "Clear", exact: true }).click(),
  ]);
  assert.equal(await plain.getByLabel("Access type", { exact: true }).inputValue(), "");
  await plain.getByRole("heading", { name: "Arkansas Bend", exact: true }).waitFor();
  nativeDocumentWitness=verifyFishingDocuments(plainDocuments,origin,receipt,["/fishing/access"]);
  assert.ok(plainDocuments.some(x=>x.status===200&&x.path==="/fishing/access"&&new URLSearchParams(x.query).get("kind")==="pier"),"Native filtered document witness");
  assert.equal(nativeDocumentWitness.closingObservedDocument.query,"","Native clear document witness");
  nativeNoJavaScript = true;
} catch (error) {
  failures.push("native no-JavaScript form: " + String(error));
} finally {
  await plainContext.close();
}
const hubReaders=[],hubAttempts=[];
const hubExpected=["/fishing/access","/fishing/lakes","/fishing/plan","/fishing/regulations","/corrections-policy"];
for(const {name,viewport,mobile} of cases){
  const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile});
  await context.route(/googletagmanager|google-analytics|facebook\.com\/tr|\/api\/track/i,route=>route.abort());
  const page=await context.newPage(), docs=observeFishingDocuments(page,origin,receipt),errors=[];
  documentObservations.push({name:"hub-"+name,documents:docs});
  await page.addInitScript(installFishingLabWitness);
  await page.addInitScript(installHubHydrationWitness,{expected:hubExpected,canonical:origin+"/fishing"});
  page.on("pageerror",e=>errors.push(String(e)));
  try{
    const response=await page.goto(origin+"/fishing",{waitUntil:"commit",timeout:45000});
    assert.equal(response?.status(),200);
    await page.getByRole("heading",{name:"Fishing in Texas",exact:true}).waitFor({timeout:30000});
    await page.getByRole("heading",{name:"How we research Texas fishing",exact:true}).waitFor({timeout:45000});
    await page.waitForLoadState("load",{timeout:30000});
    await assertSettledResponsiveLayout(page,viewport.width,"hub "+name);
    await assertIndexableDocument(page,response,"https://texasdefined.com/fishing");
    const measured=await measureFishingDocument(page,response);
    const expected=hubExpected;
    await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1",{},{timeout:30000});
    // Allow existing streamed hydration to settle; no extra navigation/request.
    // The witness still requires exactly the canonical URL (no query, hash or alias).
    await page.waitForFunction(({expected,canonical})=>expected.every(path=>[...document.querySelectorAll("a[href]")].some(a=>a.href===new URL(path,canonical).href)),{expected,canonical:origin+"/fishing"},{timeout:4000}).catch(()=>{});
    const links=await page.evaluate(hubLinkWitness,{html:measured.html,expected,canonical:origin+"/fishing"});
    const attempt={viewport:name,htmlBytes:measured.htmlBytes,navigationSizes:measured.navigationSizes,linkWitness:links};hubAttempts.push(attempt);
    assert.equal(links.rootHydrated,"1","missing actual root hydration marker");
    for(const path of expected){
      assert.ok(links.mounted.counts[path]>0,"missing mounted hub link "+path);
      assert.ok(links.original.counts[path]>0,"missing SSR hub link "+path);
    }
    assert.ok(links.mounted.primary>0&&links.original.primary>0,"missing current primary canonical access navigation witness");
    for(const needle of ["How we research Texas fishing","Texas Parks and Wildlife Department","a measured chance of catching fish","Confirm conditions with the site operator"]){
      assert.ok(measured.html.includes(needle)||measured.html.includes(needle.replaceAll("'","&#x27;")),"missing SSR source/visitor guidance "+needle);
      assert.ok((await page.locator("body").innerText()).includes(needle),"missing visible source/visitor guidance "+needle);
    }
    const metadata=await page.evaluate(fishingMetadataWitness,{html:measured.html,canonical:origin+"/fishing",reciprocal:origin+"/fishing/access",itemPrefix:origin+"/fishing/lakes/",itemSelector:'section[aria-labelledby="featured-lakes"] article h3 a[href]'});
    assertFishingMetadataEvidence(metadata,{canonical:origin+"/fishing",title:"Texas Fishing Guide | Lakes & Species | Texas Defined",description:"Explore Texas fishing lake by lake, with sourced lake facts, target species, seasonal patterns, access facilities, regulations and trip planning.",h1:"Fishing in Texas",minItems:6,exactItems:6,breadcrumbCount:2});
    const labPerformance=await readFishingLab(page,origin+"/fishing",viewport.width);
    const a11y=await inspectA11y(page);
    const witness=verifyFishingDocuments(docs,origin,receipt,["/fishing"]);
    hubReaders.push({viewport:name,htmlBytes:measured.htmlBytes,navigationSizes:measured.navigationSizes,links:expected,metadata,labPerformance,a11y,errors,witness});
    if(a11y.violations.length||errors.length)failures.push("hub "+name+" WCAG/browser defects "+JSON.stringify({a11y,errors}));
    await page.screenshot({path:output+"/hub-"+name+".png",fullPage:false,animations:"disabled"});
    attempt.hydrationTrace=await page.evaluate(()=>window.__tdFishingHubHydrationWitness.finish());
    assert.equal(attempt.hydrationTrace.rootSeen,true,"actual root event/marker missing");
    assert.ok(attempt.hydrationTrace.afterRootSamples>0,"no observed hydrated DOM state");
    assert.equal(attempt.hydrationTrace.lossCount,0,"post-root hub content or canonical link loss");
  }catch(error){
    failures.push("hub "+name+": "+String(error));
    try{
      const hydrationTrace=await page.evaluate(()=>window.__tdFishingHubHydrationWitness?.finish());
      let attempt=hubAttempts.find(a=>a.viewport===name);if(!attempt){attempt={viewport:name};hubAttempts.push(attempt);}
      attempt.hydrationTrace=hydrationTrace;
    }catch{}
    try{await page.screenshot({path:output+"/hub-"+name+"-failure.png",fullPage:false,animations:"disabled"});}catch{}
  }
  finally{await context.close();}
}

const fortParkerReaders=[];
const fortParkerPaths=["/fishing/lakes/fort-parker-state-park-lake","/destination/fort-parker-state-park"];
for(const {name,viewport,mobile} of cases){
  const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile});
  await context.route(/googletagmanager|google-analytics|facebook\.com\/tr|\/api\/track/i,route=>route.abort());
  const page=await context.newPage(),docs=observeFishingDocuments(page,origin,receipt),errors=[];
  documentObservations.push({name:"fort-parker-"+name,documents:docs});
  page.on("pageerror",e=>errors.push(String(e)));
  try{
    const checks=[];
    for(const path of fortParkerPaths){
      const response=await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:45000});
      assert.equal(response?.status(),200);
      await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1",{},{timeout:30000});
      await page.waitForFunction(()=>/December 29, 2026/.test(document.querySelector("main")?.innerText??""),{},{timeout:30000});
      const visible=await page.locator("main").innerText();
      for(const re of [/December 29, 2026/,/Navasota/i,/kayak/i,/canoe/i,/closed/i,/low lake level/i,/both fishing piers/i]){
        assert.match(visible,re,path+": missing current visitor safety notice");
      }
      const source=await page.locator('main a[href]').evaluateAll(links=>links.some(a=>{try{const u=new URL(a.href);return u.origin==="https://tpwd.texas.gov"&&u.pathname.replace(/\/$/,"")==="/state-parks/fort-parker/alert";}catch{return false;}}));
      assert.equal(source,true,path+": missing direct primary alert link");
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),"https://texasdefined.com"+path);
      await assertSettledResponsiveLayout(page,viewport.width,"Fort Parker "+name);
      await page.screenshot({path:output+"/fort-parker-"+name+"-"+(path.startsWith("/fishing")?"lake":"park")+".png",fullPage:false,animations:"disabled"});
      checks.push({path,source:true,datedLowWaterClosure:true,piersClosed:true});
    }
    assert.deepEqual(errors,[]);
    const witness=verifyFishingDocuments(docs,origin,receipt,fortParkerPaths);
    fortParkerReaders.push({viewport:name,checks,documentWitness:witness,errors});
  }catch(error){failures.push("Fort Parker "+name+": "+String(error));}
  finally{await context.close();}
}
await browser.close();
const report = { checkedAt: new Date().toISOString(), origin, canonical, receipt, documentObservations, results, hubReaders, hubAttempts, fortParkerReaders, nativeNoJavaScript, nativeDocumentWitness, failures, conditions: "Ordinary public URL; observed apex document responses are Worker-bound, no separate closing request or direct-origin claim; real desktop/mobile Chrome; retained streamed select, source-labeled access rows, four filters, detail isolation and native form submission without JavaScript" };
await writeFile(output + "/report.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report));
assert.deepEqual(failures, [], "Fishing access real-browser acceptance failed");