import assert from "node:assert/strict";
import {readFileSync,readdirSync,lstatSync,realpathSync,mkdirSync,writeFileSync} from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {Miniflare,Response as MFResponse} from "miniflare";
import {fixtureEnv,outboundFixture} from "./fishing-hub-offline-fixtures.mjs";
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH);
const target=[{name:"desktop",viewport:{width:1366,height:900},mobile:false},{name:"mobile",viewport:{width:390,height:844},mobile:true}];
const dev=false;
const out=path.resolve("artifacts/fishing-hub-offline");
mkdirSync(out,{recursive:true});
const report={syntheticOnly:true,dev,source:process.env.FISHING_HUB_SOURCE,network:"loopback-only",preflight:false,cases:[]};
const fail=(why)=>{throw Error(why)};
const iface=readFileSync("/proc/net/dev","utf8").split("\n").slice(2).map(x=>x.split(":")[0].trim()).filter(Boolean);
assert.deepEqual(iface,["lo"],"Runtime requires isolated loopback-only namespace");
assert.equal(readFileSync("/proc/net/route","utf8").trim().split("\n").length,1,"IPv4 routes forbidden");
assert.ok(process.env.FISHING_HUB_SOURCE?.match(/^[0-9a-f]{40}$/));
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
 config:{type:"worker",name:"fishing-hub-offline",compatibilityDate:cfg.compatibility_date,compatibilityFlags:cfg.compatibility_flags,manifest,env:withAssets?env:{},...(withAssets?{assets}:{} )},
 dev:{rootPath:root,outboundService:{type:"fetcher",handler},unsafeRegisterWorker:false}
}]});
const hit=[];let probe;
try{
 probe=create({mainModule:"probe.mjs",modulesRoot:root,modules:{"probe.mjs":{type:"esm",contents:'export default {async fetch(){const a=await fetch("https://fishing-hub-fixture.invalid/control");const b=await fetch("https://fishing-hub-denied.invalid/forbidden");return new Response((await a.text())+"|"+b.status)}}'}}},request=>{
  const u=new URL(request.url);hit.push(u.origin+u.pathname);
  return new MFResponse(u.hostname==="fishing-hub-fixture.invalid"&&u.pathname==="/control"?"known":"denied",{status:u.hostname==="fishing-hub-fixture.invalid"&&u.pathname==="/control"?200:599});
 });
 const check=await probe.dispatchFetch("http://127.0.0.1/");
 assert.equal(await check.text(),"known|599");
 assert.deepEqual(hit,["https://fishing-hub-fixture.invalid/control","https://fishing-hub-denied.invalid/forbidden"]);
 report.preflight=true;
}finally{await probe?.dispose()}
// Record bounded snippets from the actual compiled local route/module assets.
const compiled=[];
for(const n of readdirSync(path.join(assetDir,"assets")).filter(n=>/^(?:main-|fishing-|FishingHub-|fishing-hub-route-module-).*\.js$/.test(n))){
 const code=readFileSync(path.join(assetDir,"assets",n),"utf8");
 const needles=["actual-route-module-cache-set","route-component-render","pending-render","hub-route-render","Loading Texas fishing guide","FishingHubRoutePage","FishingHub-"];
 const snippets=needles.flatMap(x=>{const i=code.indexOf(x);return i<0?[]:[{needle:x,offset:i,snippet:code.slice(Math.max(0,i-200),i+500)}]});
 if(snippets.length)compiled.push({file:n,bytes:Buffer.byteLength(code),snippets});
}
report.compiled=compiled;
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN,args:["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--disable-quic"]});
 for(const spec of target){
  const row={viewport:spec.name,serverFixtures:[],clientFixtures:[],denials:[],blockedResources:[],errors:[],console:[],documentCount:0};report.cases.push(row);
  let mf,context;
  const fixture=(url,method,where)=>{const f=outboundFixture(url,method);if(f){row[where].push(f.kind);return f} const u=new URL(url);row.denials.push({where,origin:u.origin,path:u.pathname,method});return null};
  try{
   mf=create({mainModule,modulesRoot:root,modules},request=>{const f=fixture(request.url,request.method,"serverFixtures");return new MFResponse(f?.body??"denied",{status:f?.status??599,headers:{"content-type":f?.type??"text/plain"}})},true);
   const origin=(await mf.ready).origin;assert.ok(origin.startsWith("http://127.0.0.1:"));
   context=await browser.newContext({viewport:spec.viewport,isMobile:spec.mobile,hasTouch:spec.mobile,serviceWorkers:"block"});
   await context.route("**/*",async route=>{
     const req=route.request(),u=new URL(req.url()),type=req.resourceType();
     if(u.origin===origin){
      if(spec.mobile&&req.method()==="GET"&&/^\/assets\/FishingHub-[A-Za-z0-9_-]+\.js$/.test(u.pathname)){row.delayedHubAssets=(row.delayedHubAssets??[]);row.delayedHubAssets.push(u.pathname);await new Promise(resolve=>setTimeout(resolve,600));}
      // Never submit application telemetry or commerce. Real reads/routes remain.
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
   await page.addInitScript(()=>{
     const records=[];window.__tdFishingOfflineDomTrace=records;
     const snapshot=()=>{const main=document.querySelector("main");const row={ms:Math.round(performance.now()),root:document.documentElement?.dataset.tdRootHydrated??null,h1:main?.querySelector("h1")?.textContent??null,pending:main?.querySelector("[role=status]")?.textContent??null};const old=records.at(-1);if(!old||old.root!==row.root||old.h1!==row.h1||old.pending!==row.pending){if(records.length<100)records.push(row);}};
     const obs=new MutationObserver(snapshot);obs.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:["data-td-root-hydrated"]});window.addEventListener("texasdefined:root-hydrated",snapshot);window.addEventListener("load",snapshot);window.setTimeout(()=>{snapshot();obs.disconnect()},30000);
   });
   page.on("pageerror",e=>row.errors.push({message:e.message,stack:e.stack?.slice(0,6000)}));
   page.on("console",m=>{if(m.type()==="error"&&row.console.length<30)row.console.push(m.text().slice(0,2000))});
   row.assets=[];page.on("response",r=>{const u=new URL(r.url());if(u.origin===origin&&(/\\.js$/.test(u.pathname)||u.pathname.startsWith("/_serverFn/")))row.assets.push({path:u.pathname,status:r.status(),type:r.request().resourceType()})});
   page.on("requestfailed",r=>{const u=new URL(r.url());if(u.origin===origin)row.assets.push({path:u.pathname,status:"failed",type:r.resourceType(),error:r.failure()?.errorText})});
   page.on("response",r=>{if(r.request().isNavigationRequest()&&r.frame()===page.mainFrame())row.documentCount++});
   const res=await page.goto(origin+"/fishing",{waitUntil:"commit",timeout:45000});assert.equal(res?.status(),200);
   await page.getByRole("heading",{name:"Fishing in Texas",exact:true}).waitFor({timeout:30000});
   await page.getByRole("heading",{name:"How we research Texas fishing",exact:true}).waitFor({timeout:45000});
   await page.waitForLoadState("load",{timeout:30000});
   const html=await res.text();
   const paths=["/fishing/access","/fishing/lakes","/fishing/plan","/fishing/regulations","/corrections-policy"];
   const witness=()=>page.evaluate(({html,paths})=>{const counts=doc=>Object.fromEntries(paths.map(p=>[p,[...doc.querySelectorAll("a[href]")].filter(a=>new URL(a.getAttribute("href"),location.origin).pathname===p&& !new URL(a.getAttribute("href"),location.origin).search&&!new URL(a.getAttribute("href"),location.origin).hash).length]));return {root:document.documentElement.dataset.tdRootHydrated,original:counts(new DOMParser().parseFromString(html,"text/html")),mounted:counts(document),pending:document.querySelector("main [role=status]")?.textContent??null,h1:document.querySelector("main h1")?.textContent??null,storeObserved:window.__tdFishingOfflineStoreObserved??false,routerTrace:window.__tdFishingOfflineRouterTrace??[],moduleTrace:window.__tdFishingOfflineModuleTrace??[],domTrace:window.__tdFishingOfflineDomTrace??[],resources:performance.getEntriesByType("resource").filter(e=>{const u=new URL(e.name);return u.origin===location.origin&&(u.pathname.endsWith(".js")||u.pathname.startsWith("/_serverFn/"))}).map(e=>({path:new URL(e.name).pathname,start:Math.round(e.startTime),end:Math.round(e.responseEnd),encoded:e.encodedBodySize})),scripts:[...document.scripts].map(s=>s.src?new URL(s.src).pathname:null).filter(Boolean),readyState:document.readyState};},{html,paths});
   row.initial=await witness();
   await page.waitForFunction(paths=>paths.every(p=>[...document.querySelectorAll("a[href]")].some(a=>new URL(a.getAttribute("href"),location.origin).pathname===p&&!new URL(a.getAttribute("href"),location.origin).search&&!new URL(a.getAttribute("href"),location.origin).hash)),paths,{timeout:4000}).catch(()=>{});
   row.afterFourSeconds=await witness();
   await page.waitForTimeout(15000);
   row.afterNineteenSeconds=await witness();
   await page.screenshot({path:path.join(out,spec.name+".png"),fullPage:false,animations:"disabled"});
   assert.ok(paths.every(p=>row.initial.original[p]>0),"actual SSR required links missing");
   assert.equal(row.documentCount,1);
   assert.equal(row.denials.length,0,"Unrecognized request; fixture result withheld");
   assert.ok(row.afterNineteenSeconds.routerTrace.length,"Actual client router trace unavailable");
   const moduleTrace=row.afterNineteenSeconds.moduleTrace,domTrace=row.afterNineteenSeconds.domTrace;
   const start=moduleTrace.find(x=>x.event==="preload-start"),evaluated=moduleTrace.find(x=>x.event==="hub-module-evaluated"),resolved=moduleTrace.find(x=>x.event==="preload-resolved");
   row.preloadCausality={start:start?.ms,moduleEvaluated:evaluated?.ms,resolved:resolved?.ms};
   const rootReady=domTrace.find(x=>x.root==="1");
   const postHydrationLoss=domTrace.filter(x=>x.root==="1"&&(!x.h1||x.pending));
   row.postHydrationLoss=postHydrationLoss;
   const goodTiming=start&&evaluated&&resolved&&start.ms<=resolved.ms&&evaluated.ms<=resolved.ms&&rootReady&&resolved.ms<=rootReady.ms;
   const delayObserved=spec.mobile?(row.delayedHubAssets?.length===1):!row.delayedHubAssets?.length;
   row.state=row.afterNineteenSeconds.root==="1"&&paths.every(p=>row.afterFourSeconds.mounted[p]>0&&row.afterNineteenSeconds.mounted[p]>0)&&!row.errors.length&&!postHydrationLoss.length&&goodTiming&&delayObserved?"passed":"hydration-failure";

  }catch(e){row.state="fixture-or-runtime-blocked";row.failure=String(e).slice(0,1500)}
  finally{await context?.close();await mf?.dispose()}
 }
}finally{await browser?.close();writeFileSync(path.join(out,dev?"development.json":"production.json"),JSON.stringify(report,null,2)+"\n");}
if(report.cases.length!==2||report.cases.some(x=>x.state==="fixture-or-runtime-blocked"))process.exitCode=1;
else if(report.cases.some(x=>x.state==="hydration-failure"))process.exitCode=42;
