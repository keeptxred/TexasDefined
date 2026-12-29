import assert from "node:assert/strict";
import {readFileSync,readdirSync,lstatSync,realpathSync,mkdirSync,writeFileSync} from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {Miniflare,Response as MFResponse} from "miniflare";
import {fixtureEnv,outboundFixture} from "./frontier-offline-fixtures.mjs";
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH);
import {validateArticleProof} from "./reader-article-metadata-scope.mjs";
const target=[
 {slug:"texas-frontier-forts-road-trip",h1:"Texas Frontier Forts Road Trip: Four Army Posts That Explain the West"},
 {slug:"uss-texas-1895-original-battleship",h1:"The First USS Texas (1895–1911): Spanish–American War Battleship and San Marcos"},
].flatMap(spec=>[1366,390].map(width=>({...spec,width})));
const dev=process.argv.includes("--dev");
const out=path.resolve("artifacts/frontier-offline");
mkdirSync(out,{recursive:true});
const report={syntheticOnly:true,dev,source:process.env.FRONTIER_SOURCE,network:"loopback-only",preflight:false,cases:[]};
const fail=(why)=>{throw Error(why)};
const iface=readFileSync("/proc/net/dev","utf8").split("\n").slice(2).map(x=>x.split(":")[0].trim()).filter(Boolean);
assert.deepEqual(iface,["lo"],"Runtime requires isolated loopback-only namespace");
assert.equal(readFileSync("/proc/net/route","utf8").trim().split("\n").length,1,"IPv4 routes forbidden");
assert.ok(process.env.FRONTIER_SOURCE?.match(/^[0-9a-f]{40}$/));
for(const [k,v] of Object.entries(fixtureEnv))assert.equal(process.env[k],v,"Fixture env mismatch: "+k);
const lock=JSON.parse(readFileSync("package-lock.json","utf8"));
assert.equal(lock.packages["node_modules/miniflare"].version,"5.20260811.1-alpha");
assert.equal(lock.packages["node_modules/workerd"].version,"1.20260811.1");
const configPath=path.resolve("dist/server/wrangler.json"),root=path.dirname(configPath);
const cfg=JSON.parse(readFileSync(configPath,"utf8"));
const inside=(base,file)=>{const relative=path.relative(base,file);return relative&&!relative.startsWith(".."+path.sep)&&relative!==".."&&!path.isAbsolute(relative)};
const main=path.resolve(root,cfg.main),assetDir=path.resolve(root,cfg.assets?.directory??"");
assert.ok(inside(root,main),"Unexpected Worker main path");
assert.equal(realpathSync(main),main,"Worker main symlink prohibited");
assert.equal(realpathSync(assetDir),assetDir,"Assets symlink prohibited");
assert.equal(assetDir,path.resolve("dist/client"),"Exact built client directory required");
assert.equal(cfg.compatibility_date,"2026-08-14");assert.deepEqual(cfg.compatibility_flags,["nodejs_compat"]);
assert.ok(cfg.assets?.binding==="ASSETS"||cfg.assets?.binding===undefined,"Unknown asset binding");
assert.ok(cfg.assets?.html_handling===undefined||["auto-trailing-slash","drop-trailing-slash","force-trailing-slash","none"].includes(cfg.assets.html_handling));
assert.ok(cfg.assets?.not_found_handling===undefined||["single-page-application","404-page","none"].includes(cfg.assets.not_found_handling));
const modules={};
function walk(base){
 for(const n of readdirSync(base)){
   const f=path.join(base,n),stat=lstatSync(f); assert.ok(!stat.isSymbolicLink(),"Symlink prohibited in built server");
   if(stat.isDirectory()){walk(f);continue}
   const name=path.relative(root,f).split(path.sep).join("/");
   // Vite/Cloudflare emit local configuration and static resources beside the
   // Worker bundle. None is a Worker module. Never read .dev.vars: the only
   // runtime bindings are the explicitly constructed synthetic fixture env.
   if(f===configPath||name===".dev.vars"||name===".vite/manifest.json"||f.endsWith(".map"))continue;
   if(/^assets\/[^/]+\.(svg|webp|jpg|css)$/.test(name)||/^images\/discover\/[^/]+\.webp$/.test(name))continue;
   const ext=path.extname(f);const type={".js":"esm",".mjs":"esm",".cjs":"cjs",".wasm":"wasm",".json":"json",".txt":"text",".bin":"data"}[ext];
   if(!type)fail("Unknown server module path "+name+" (extension "+ext+")");
   modules[name]={type,contents:["wasm","data"].includes(type)?new Uint8Array(readFileSync(f)):readFileSync(f,"utf8")};
 }
}
walk(root);
const mainModule=path.relative(root,main).split(path.sep).join("/");
assert.equal(modules[mainModule]?.type,"esm");
const assets={directory:assetDir,hasUserWorker:true};
for(const [src,dst]of [["html_handling","htmlHandling"],["not_found_handling","notFoundHandling"],["run_worker_first","runWorkerFirst"]])if(cfg.assets[src]!==undefined)assets[dst]=cfg.assets[src];
const env={ASSETS:{type:"assets"},CF_VERSION_METADATA:{type:"version-metadata"}};
for(const [k,v]of Object.entries(fixtureEnv))env[k]={type:"text",value:v};
const create=(manifest,handler,withAssets=false)=>new Miniflare({cf:false,host:"127.0.0.1",port:0,telemetry:{enabled:false},workers:[{
 config:{type:"worker",name:"frontier-offline",compatibilityDate:cfg.compatibility_date,compatibilityFlags:cfg.compatibility_flags,manifest,env:withAssets?env:{},...(withAssets?{assets}:{} )},
 dev:{rootPath:root,outboundService:{type:"fetcher",handler},unsafeRegisterWorker:false}
}]});
const hit=[];let probe;
try{
 probe=create({mainModule:"probe.mjs",modulesRoot:root,modules:{"probe.mjs":{type:"esm",contents:'export default {async fetch(){const a=await fetch("https://frontier-fixture.invalid/control");const b=await fetch("https://frontier-denied.invalid/forbidden");return new Response((await a.text())+"|"+b.status)}}'}}},request=>{
  const u=new URL(request.url);hit.push(u.origin+u.pathname);
  return new MFResponse(u.hostname==="frontier-fixture.invalid"&&u.pathname==="/control"?"known":"denied",{status:u.hostname==="frontier-fixture.invalid"&&u.pathname==="/control"?200:599});
 });
 const check=await probe.dispatchFetch("http://127.0.0.1/");
 assert.equal(await check.text(),"known|599");
 assert.deepEqual(hit,["https://frontier-fixture.invalid/control","https://frontier-denied.invalid/forbidden"]);
 report.preflight=true;
}finally{await probe?.dispose()}
if(dev){
 const clientJs=[];
 const collect=(dir)=>{for(const f of readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,f.name);if(f.isDirectory())collect(p);else if(f.name.endsWith(".js"))clientJs.push(p)}};
 collect(assetDir);
 // React 19 forms the hydration diagnostic using a dynamically selected
 // HTML/text suffix; requiring one uninterrupted HTML literal is incorrect.
 const hydrationPrefix="Hydration failed because the server rendered ";
 const hydrationHelp="https://react.dev/link/hydration-mismatch";
 const hasDiagnostic=(source)=>source.includes(hydrationPrefix)&&source.includes(hydrationHelp);
 const lockedDev=readFileSync("node_modules/react-dom/cjs/react-dom-client.development.js","utf8");
 assert.ok(hasDiagnostic(lockedDev),"Locked React development hydration diagnostic absent");
 const witnesses=clientJs.filter(f=>hasDiagnostic(readFileSync(f,"utf8")));
 assert.ok(witnesses.length>0,"Actual dev React hydration diagnostic absent; do not claim dev reproduction");
 report.devHydrationWitnesses=witnesses.map(f=>path.relative(assetDir,f).split(path.sep).join("/"));
}
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--disable-quic"]});
 for(const spec of target){
  const row={slug:spec.slug,width:spec.width,serverFixtures:[],clientFixtures:[],denials:[],blockedResources:[],errors:[],console:[],documentCount:0};report.cases.push(row);
  let mf,context;
  const fixture=(url,method,where)=>{const f=outboundFixture(url,method);if(f){row[where].push(f.kind);return f} const u=new URL(url);row.denials.push({where,origin:u.origin,path:u.pathname,method});return null};
  try{
   mf=create({mainModule,modulesRoot:root,modules},request=>{const f=fixture(request.url,request.method,"serverFixtures");return new MFResponse(f?.body??"denied",{status:f?.status??599,headers:{"content-type":f?.type??"text/plain"}})},true);
   const origin=(await mf.ready).origin;assert.ok(origin.startsWith("http://127.0.0.1:"));
   context=await browser.newContext({viewport:{width:spec.width,height:900},serviceWorkers:"block"});
   await context.route("**/*",async route=>{
     const req=route.request(),u=new URL(req.url()),type=req.resourceType();
     if(u.origin===origin){
      // Never navigate away or submit telemetry/commerce. Local Worker reads only.
      if(type==="document"){if(req.method()==="GET"&&u.pathname==="/article/"+spec.slug&&!u.search&&!u.hash)return route.continue();row.denials.push({where:"local-navigation",origin:u.origin,path:u.pathname,method:req.method()});return route.abort();}
      if(req.method()==="GET"||req.method()==="HEAD"||u.pathname.startsWith("/_serverFn/"))return route.continue();
      if(/^\/api\/(analytics|track)(\/|$)/.test(u.pathname)){row.blockedResources.push(type);return route.abort();}
      row.denials.push({where:"local-client",origin:u.origin,path:u.pathname,method:req.method()});return route.abort();
     }
     if(u.origin===fixtureEnv.SUPABASE_URL){
      if(req.method()==="OPTIONS"){
       const allowed=outboundFixture(req.url(),"GET");
       const requested=req.headers()["access-control-request-headers"]?.split(",").map(x=>x.trim().toLowerCase())??[];
       if(allowed&&req.headers()["access-control-request-method"]==="GET"&&requested.every(x=>["apikey","authorization","accept","content-type","x-client-info","x-supabase-api-version"].includes(x)))return route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"GET","access-control-allow-headers":requested.join(",")}});
       row.denials.push({where:"client-preflight",origin:u.origin,path:u.pathname,method:req.method()});return route.abort();
      }
      const f=fixture(req.url(),req.method(),"clientFixtures");
      return f?route.fulfill({status:f.status,contentType:f.type,body:f.body,headers:{"access-control-allow-origin":"*"}}):route.abort();
     }
     if(["image","font","media","stylesheet"].includes(type)||/^(www\.googletagmanager\.com|www\.google-analytics\.com|connect\.facebook\.net)$/.test(u.hostname)){row.blockedResources.push(type);return route.abort();}
     row.denials.push({where:"client",origin:u.origin,path:u.pathname,method:req.method()});return route.abort();
   });
   const page=await context.newPage();
   page.on("pageerror",e=>row.errors.push({message:e.message,stack:e.stack?.slice(0,6000)}));
   page.on("console",m=>{if(m.type()==="error"&&/hydration|Minified React error #418|server rendered/i.test(m.text()))row.console.push(m.text().slice(0,9000))});
   page.on("response",r=>{if(r.request().isNavigationRequest()&&r.frame()===page.mainFrame())row.documentCount++});
   const res=await page.goto(origin+"/article/"+spec.slug,{waitUntil:"domcontentloaded",timeout:120000});assert.equal(res?.status(),200);
   const html=await res.text();assert.ok(/<article[\s>]/.test(html)&&/<h1[\s>]/.test(html),"Actual SSR article missing");
   await page.waitForFunction(slug=>document.documentElement.dataset.tdArticleHydratedPath==="/article/"+slug,spec.slug,{timeout:60000});
   row.actual=await page.evaluate(()=>({root:document.documentElement.dataset.tdRootHydrated,article:document.documentElement.dataset.tdArticleHydratedPath,h1:document.querySelector("main article h1")?.textContent??document.querySelector("main h1")?.textContent,main:document.querySelectorAll("main").length}));
   assert.equal(row.actual.root,"1");assert.equal(row.actual.main,1);assert.ok(row.actual.h1);if(spec.h1)assert.equal(row.actual.h1,spec.h1);
   // Compare the original SSR rail to the mounted rail without another GET.
   const expectedRelated = spec.slug === "texas-frontier-forts-road-trip"
     ? ["https://thc.texas.gov/state-historic-sites/fort-martin-scott/plan-your-visit-fort-martin-scott","https://thc.texas.gov/historic-sites/fort-martin-scott","https://thc.texas.gov/state-historic-sites/fort-lancaster/plan-your-visit-fort-lancaster","/destination/fort-davis-national-historic-site","/explore/historic-sites","/destination/fort-martin-scott","/destination/fort-griffin","/destination/fort-mckavett","/destination/fort-lancaster","/article/buffalo-soldiers-texas-frontier-guide","/article/texas-red-river-war-guide","/article/texas-military-museums-historic-sites-guide"]
     : ["/article/uss-lexington-cv16-history-visitor-guide","/article/battleship-texas-bb-35-history-restoration","/destination/battleship-texas","/article/republic-of-texas-navy-history","/article/texas-military-history-timeline","/article/texas-world-war-ii-historic-sites-guide","/texas-history","/article/texas-military-museums-historic-sites-guide"];
   row.relatedReading=await page.evaluate(html=>{
     const read=(doc)=>[...doc.querySelectorAll('aside[aria-label="Related reading"] > ul > li > a')].map(a=>({href:a.getAttribute("href"),text:a.textContent}));
     const rail=html.match(/<aside\b[^>]*aria-label="Related reading"[^>]*>[\s\S]*?<\/aside>/)?.[0];
     if(!rail)throw Error("Related reading missing from SSR document");
     return {ssr:read(new DOMParser().parseFromString(rail,"text/html")),mounted:read(document)};
   },html);
   row.metadata=await page.evaluate(()=>{const m=q=>[...document.querySelectorAll(q)].map(e=>e.content);return {title:document.title,descriptions:[m('meta[name="description"]'),m('meta[property="og:description"]'),m('meta[name="twitter:description"]')],titles:[m('meta[property="og:title"]'),m('meta[name="twitter:title"]')],main:document.querySelectorAll('main').length,overflow:document.documentElement.scrollWidth>innerWidth+1,published:m('meta[property="article:published_time"]')[0],hrefs:[...document.querySelectorAll('a[href]')].filter(e=>e.getClientRects().length>0).map(e=>e.getAttribute('href')),headings:[...document.querySelectorAll('main h2,main h3,main h4')].filter(e=>e.getClientRects().length>0).map(e=>e.innerText.trim()),footerHrefs:[...document.querySelectorAll('footer a[href]')].filter(e=>e.getClientRects().length>0).map(e=>e.getAttribute('href')),canonical:[...document.querySelectorAll('head link[rel="canonical"]')].map(e=>e.href),robots:m('meta[name="robots"]'),h1Count:document.querySelectorAll('h1').length,titleCount:document.querySelectorAll('head title').length};});
   assert.deepEqual(row.metadata.canonical,["https://texasdefined.com/article/"+spec.slug]);
   assert.equal(row.metadata.robots.length,1);assert.ok(!/noindex|nofollow/i.test(row.metadata.robots[0]));assert.equal(row.metadata.h1Count,1);assert.equal(row.metadata.titleCount,1);
   if(spec.slug==="texas-frontier-forts-road-trip"){assert.equal(row.metadata.title,"Texas Frontier Forts Road Trip: Four Historic Posts | Texas Defined");assert.equal(row.metadata.descriptions[0][0],"Visit Fort Martin Scott, Fort Griffin, Fort McKavett and Fort Lancaster to explore soldiers, settlers, ranchers and Native nations on the Texas frontier.");}
   row.screenshot=spec.slug+"-"+spec.width+".png";await page.screenshot({path:path.join(out,row.screenshot),animations:"disabled",fullPage:false,timeout:15000});
   assert.deepEqual(row.relatedReading.ssr.map(x=>x.href),expectedRelated,"Exact SSR related reading order");
   assert.deepEqual(row.relatedReading.mounted,row.relatedReading.ssr,"Related reading must survive hydration unchanged");
   assert.equal(row.documentCount,1);
   for(const k of ["graph","county-seats","county-census"])assert.ok(row.serverFixtures.includes(k),"Required real Worker fixture not observed: "+k);
   assert.equal(row.denials.length,0,"Unrecognized request; fixture result withheld");
   row.state=row.errors.length||row.console.length?"hydration-failure":"passed";
   if(row.state==="passed")validateArticleProof("/article/"+spec.slug,{...row.metadata,pageErrors:row.errors});
  }catch(e){row.state="fixture-or-runtime-blocked";row.failure=String(e).slice(0,1500)}
  finally{await context?.close();await mf?.dispose()}
 }
}finally{await browser?.close();writeFileSync(path.join(out,dev?"development.json":"production.json"),JSON.stringify(report,null,2)+"\n");}
if(report.cases.length!==4||report.cases.some(x=>x.state==="fixture-or-runtime-blocked"))process.exitCode=1;
else if(report.cases.some(x=>x.state==="hydration-failure"))process.exitCode=42;
