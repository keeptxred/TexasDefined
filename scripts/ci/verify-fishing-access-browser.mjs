/**
 * Real Chrome acceptance for the ordinary public fishing access directory.
 * Exercise a real form submit and both viewport sizes; no sitewide crawl.
 */
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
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
    const source = [...card.querySelectorAll("a")].find(a => /TPWD source and conditions/.test(a.textContent ?? ""));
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
    const sourceDates=await page.locator("time[data-fishing-source-date]").evaluateAll(nodes=>nodes.map(x=>({day:x.getAttribute("datetime"),text:x.textContent})));
    assert.ok(sourceDates.length>0,"expected actual evidenced source dates on stocked directory");
    assert.ok(sourceDates.every(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.day)&&x.text===x.day&&new Date(x.day).toISOString().slice(0,10)===x.day&&x.day<=new Date().toISOString().slice(0,10)),"invalid visible source date");
    const ssrDates=[...measured.html.matchAll(/<time\b([^>]*)>(\d{4}-\d{2}-\d{2})<\/time>/gi)].filter(m=>/\bdata-fishing-source-date(?:=|\s|$)/i.test(m[1])).map(m=>({day:m[1].match(/\bdatetime="(\d{4}-\d{2}-\d{2})"/i)?.[1],text:m[2]}));
    assert.deepEqual(ssrDates,sourceDates,"source evidence dates must survive hydration unchanged");
    const accessAudit=await inspectA11y(page);
    const before = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth, viewport: window.innerWidth,
      count: document.querySelectorAll("article").length,
    }));
    assert.ok(before.width <= before.viewport + 8, name + ": horizontal page overflow");
    assert.ok(before.count >= 300, name + ": unexpectedly small source-backed access directory");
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
    results.push({ viewport: name, documentWitness, renderedFacilities: before.count, htmlBytes:measured.htmlBytes,navigationSizes:measured.navigationSizes,sourceDateCount:sourceDates.length,a11y:accessAudit,canonical, browserFilters: true, earlySelectionPreserved: true, sourceLinks: true, noOverflow: true, errors: jsErrors });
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
    const a11y=await inspectA11y(page);
    const witness=verifyFishingDocuments(docs,origin,receipt,["/fishing"]);
    hubReaders.push({viewport:name,htmlBytes:measured.htmlBytes,navigationSizes:measured.navigationSizes,links:expected,a11y,errors,witness});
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
await browser.close();
const report = { checkedAt: new Date().toISOString(), origin, canonical, receipt, documentObservations, results, hubReaders, hubAttempts, nativeNoJavaScript, nativeDocumentWitness, failures, conditions: "Ordinary public URL; observed apex document responses are Worker-bound, no separate closing request or direct-origin claim; real desktop/mobile Chrome; retained streamed select, source-labeled access rows, four filters, detail isolation and native form submission without JavaScript" };
await writeFile(output + "/report.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report));
assert.deepEqual(failures, [], "Fishing access real-browser acceptance failed");