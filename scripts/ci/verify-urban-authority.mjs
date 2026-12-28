import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {isIP} from "node:net";
import {parseGscSitemapXml,GSC_SITEMAP_SEEDS} from "./gsc-404-sitemap.mjs";
const read=p=>readFileSync(p,"utf8");
const records=JSON.parse(read("src/data/owner-reviewed-urban-authorities.ts").split("export const ownerReviewedUrbanDestinations: Destination[] = ")[1].trim().replace(/;$/,""));
const manifest=JSON.parse(read("ops/editorial/urban-authority-image-sources.json"));
const ledger=JSON.parse(read("ops/editorial/discovery-duplicate-review-ledger.json"));
const mode=process.argv[2]||"static";
const publishedSlugs=new Set((process.env.URBAN_PREFLIGHT_PUBLISHED_SLUGS||"").split(",").filter(Boolean));
const isPublished=r=>mode==="live"||mode==="preflight-published"||publishedSlugs.has(r.slug);
const origin="https://texasdefined.com";
const aliases={
 "san-antonio-historic-market-square":["historic-market-square","san-antonio-historic-market-square","san-antonio-market-square","market-square-san-antonio","el-mercado","el-mercado-san-antonio"],
 "dallas-arts-district":["dallas-arts-district","arts-district-dallas","dallas-downtown-arts-district"],
 "houston-market-square-park":["houston-market-square-park","market-square-park-houston","market-square-park","houston-market-square"],
 "south-congress-avenue-austin":["south-congress-avenue-austin","south-congress-avenue","south-congress","soco","soco-austin","austin-south-congress"],
 "log-cabin-village-fort-worth":["log-cabin-village-fort-worth","log-cabin-village","fort-worth-log-cabin-village","log-cabin-village-living-history-museum"],
 "el-paso-scenic-drive":["el-paso-scenic-drive","scenic-drive-el-paso","scenic-drive","scenic-drive-overlook","murchison-park","el-paso-scenic-drive-overlook"]
};
const families=["/destination/","/article/","/articles/","/explore/","/attraction/","/historic-site/","/guide/","/"];
const evidence={mode,checkedAt:new Date().toISOString(),sourceSha:process.env.GITHUB_SHA,failures:[],routes:[],sitemaps:[],sources:[],photos:[],browser:[],backlinks:[]};
const safe=async(label,fn)=>{try{await fn()}catch(e){const code=e?.cause?.code??e?.code;const detail=typeof code==="string"&&/^[A-Z0-9_]{1,64}$/.test(code)?e.message+" ["+code+"]":e.message;evidence.failures.push(label+": "+detail);console.error(label,detail)}};
const output="artifacts/urban-authority";
mkdirSync(output,{recursive:true});
assert.deepEqual(records.map(r=>r.slug),Object.keys(aliases));
for(const r of records){
 const path="/destination/"+r.slug, m=manifest.find(x=>x.slug===r.slug);
 assert.equal(ledger.reviews.find(x=>x.canonicalPath===path)?.decision,"new-canonical");
 assert.ok(r.body.length>=11&&r.body.join(" ").split(/\s+/).length>=800,path+" original text");
 assert.ok(r.visitorFaqs.length>=8&&r.authorityGuide.sources.length>=10&&r.authorityGuide.itineraries.length===3,path+" visitor depth");
 assert.ok(Object.keys(r.bodyReferences).length>=8,path+" contextual citations");
 for(const refs of Object.values(r.bodyReferences))for(const ref of refs)assert.ok(r.authorityGuide.sources.some(s=>s.url===ref.href),ref.href);
 // The already-reviewed Downtown Houston+ archive is a contextual reading
 // link beside the changing food kiosk history, not an extra factual claim.
 if(r.slug==="houston-market-square-park"){
  assert.ok(r.body[6].includes("The food kiosk and café have changed over time."));
  assert.deepEqual(r.bodyReferences["6"].map(x=>x.href),[
   "https://downtownhouston.org/go/petite-lucie",
   "https://downtownhouston.org/do/petite-lucie-grand-opening",
   "https://downtownhouston.org/about/news",
  ]);
  assert.ok(r.authorityGuide.sources.some(x=>x.url==="https://downtownhouston.org/about/news"&&x.scope==="2026 restaurant reporting and neighborhood news"));
 }
 assert.equal(r.hero.src,m.photos[0].url); assert.equal(r.gallery[0].sourceUrl,m.photos[1].source);
 assert.ok(read("src/data/image-rights.ts").includes(m.photos[0].file)); assert.ok(read("src/lib/reviewed-attraction-gallery-rights.ts").includes(m.photos[1].source));
 assert.ok(read("src/routes/destination.$slug.tsx").includes("data-urban-metro-return-link"),"SSR metro return link");
 const pattern=read("src/routes/destination.$slug.tsx").match(/const imageRights = (\/[^\n]+\/)\.test\(destination\.hero\.src\)/);
 assert.ok(pattern&&new RegExp(pattern[1].slice(1,-1)).test(r.hero.src),path+" hero rights resolver");
 for(const f of ["src/data/city-authority-profiles.ts","src/data/county-visitor-places.ts","src/lib/reviewed-attraction-canonical-redirect.ts","src/lib/hashed-asset-document-cache-policy.ts","scripts/ci/purge-cloudflare-cache.mjs"]) assert.ok(read(f).includes(path),f+" "+path);
 for(const f of ["src/components/explore/MetroProximityHubPage.tsx","src/data/destination-editorial-links.ts","src/data/destination-curated-pairings.ts"]) assert.ok(read(f).includes('"'+r.slug+'"'),f+" "+path);
 for(const f of ["src/data/destination-query-runtime.ts","src/routes/sitemap-explore[.]xml.ts"]) assert.ok(read(f).includes("ownerReviewedUrbanDestinations"),f);
}
console.log("Six static authority records passed.");
const get=async(url,redirect="follow")=>fetch(url,{redirect,headers:{"user-agent":"TexasDefined Editorial SourceReview/1.0 (https://texasdefined.com/editorial-policy)","cache-control":"no-cache"},signal:AbortSignal.timeout(25000)});
// Diagnostics only: one existing request, untouched response/status contract,
// no retry, no extra provider reads. Record timing and public delivery headers
// even when the transport throws before a Response exists.
// Derive bounded transport stages from the actual failed attempt. Do not log
// raw error causes, IPs or headers beyond the existing public allowlist.
function urbanTransportPins(error) {
 const seen=new Set(), pending=[error], attempts=[];
 for(let inspected=0;inspected<16&&pending.length;inspected++){
  const x=pending.shift();
  if(!x||typeof x!=="object"||seen.has(x))continue;
  seen.add(x);
  if(x.cause)pending.push(x.cause);
  if(Array.isArray(x.errors))pending.push(...x.errors.slice(0,8));
  const code=typeof x.code==="string"&&/^[A-Z0-9_]{1,64}$/.test(x.code)?x.code:null;
  const family=typeof x.address==="string"?isIP(x.address):0;
  const stage=typeof x.syscall==="string"&&["connect","getaddrinfo","read","write"].includes(x.syscall)?x.syscall:null;
  if(code||family||stage)attempts.push({code,family:family||null,stage});
 }
 return attempts;
}
async function recordUrbanRequest(request,row,key,url,redirect="follow",clock=()=>performance.now()){
 const started=clock();
 const observation={requestedUrl:url,redirectMode:redirect,elapsedMs:null,outcome:null,status:null,finalUrl:null,headers:{}};
 row[key]=observation;
 try{
  const response=await request(url,redirect);
  observation.outcome="http";
  observation.status=response.status;
  observation.finalUrl=response.url||null;
  for(const name of ["x-texasdefined-worker-version","cf-ray","cf-cache-status","retry-after","age","cache-control","content-type"]){
   const value=response.headers.get(name);
   if(value!==null)observation.headers[name]=value;
  }
  return response;
 }catch(error){
  observation.outcome="transport-error";
  observation.transportAttempts=urbanTransportPins(error);
  const code=error?.cause?.code??error?.code;
  observation.code=typeof code==="string"&&/^[A-Z0-9_]{1,64}$/.test(code)?code:null;
  throw error;
 }finally{observation.elapsedMs=Math.max(0,Math.round(clock()-started));}
}
async function testUrbanRequestDiagnostics(){
 let calls=0,clock=0;
 const now=()=>clock+=7;
 for(const status of [200,404,503,403]){
  const row={},response=new Response("unused",{status,headers:{"x-texasdefined-worker-version":"test-worker","cf-ray":"test-ray","cache-control":"no-store","retry-after":"10","x-private-test":"not-recorded"}});
  const returned=await recordUrbanRequest(async(url,redirect)=>{calls++;assert.equal(url,"https://example.com/exact");assert.equal(redirect,"manual");return response;},row,"request","https://example.com/exact","manual",now);
  assert.equal(returned,response);assert.equal(response.bodyUsed,false);
  assert.equal(row.request.outcome,"http");assert.equal(row.request.status,status);assert.equal(row.request.elapsedMs,7);
  assert.deepEqual(row.request.headers,{"x-texasdefined-worker-version":"test-worker","cf-ray":"test-ray","retry-after":"10","cache-control":"no-store","content-type":"text/plain;charset=UTF-8"});
 }
 const refusal=Object.assign(new TypeError("fetch failed"),{cause:Object.assign(new Error("connect refused"),{code:"ECONNREFUSED"})}),row={};
 await assert.rejects(recordUrbanRequest(async()=>{calls++;throw refusal},row,"request","https://example.com/exact","follow",now),error=>error===refusal);
 assert.equal(row.request.outcome,"transport-error");assert.equal(row.request.status,null);assert.equal(row.request.finalUrl,null);assert.equal(row.request.code,"ECONNREFUSED");assert.equal(row.request.elapsedMs,7);

 const nested={cause:{code:"ETIMEDOUT",errors:[
  {code:"ECONNREFUSED",address:"192.0.2.16",syscall:"connect",path:"secret"},
  {code:"ENETUNREACH",address:"2001:db8::2",syscall:"connect"},
  {code:"ERR_TLS_CERT_ALTNAME_INVALID",message:"request secret headers"},
  {code:"EAI_AGAIN",hostname:"private.example",syscall:"getaddrinfo"},
 ]}};
 const pins=urbanTransportPins(nested);
 assert.deepEqual(pins,[{code:"ETIMEDOUT",family:null,stage:null},{code:"ECONNREFUSED",family:4,stage:"connect"},{code:"ENETUNREACH",family:6,stage:"connect"},{code:"ERR_TLS_CERT_ALTNAME_INVALID",family:null,stage:null},{code:"EAI_AGAIN",family:null,stage:"getaddrinfo"}]);
 assert.doesNotMatch(JSON.stringify(pins),/192\.0\.2|2001:|secret|private/);
 assert.equal(calls,5,"one request per fixture; never retry or replace a failure");
}
await testUrbanRequestDiagnostics();console.log("Urban request diagnostics fixture pass (no network requests).");
// Keep route checks exhaustive, but reduce simultaneous public navigation load.
// All original route and terminal assertions run once; a failed request remains a failure.
async function runUrbanRouteChecks(tasks, check) {
 let cursor=0;
 await Promise.all(Array.from({length:Math.min(3,tasks.length)},async()=>{
  while(cursor<tasks.length) await check(tasks[cursor++]);
 }));
}
async function testUrbanRouteConcurrency() {
 const tasks=Array.from({length:41},(_,i)=>i), seen=[], finished=[];
 let active=0, peak=0;
 await runUrbanRouteChecks(tasks,async (task)=>{
  seen.push(task); active++; peak=Math.max(peak,active);
  await Promise.resolve();
  finished.push(task); active--;
 });
 assert.equal(peak,3);
 assert.equal(active,0);
 assert.deepEqual(seen,tasks);
 assert.deepEqual(finished,tasks);
 let emptyCalls=0;await runUrbanRouteChecks([],()=>emptyCalls++);
 assert.equal(emptyCalls,0);
 let singleton=0;await runUrbanRouteChecks([1],()=>singleton++);
 assert.equal(singleton,1);
 await assert.rejects(runUrbanRouteChecks([1],()=>{throw Error("route failure")}),/route failure/);
}
await testUrbanRouteConcurrency();console.log("Urban bounded route fixture passed; all cases retained and failures propagate.");
// A production acceptance cannot combine two Worker releases, even when each
// separate route assertion appears correct. Opening and closing probes are
// bounded and use the same public origin; route errors are never replaced.
const urbanWorkerId=value=>typeof value==="string"&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
function assertUrbanWorkerEvidence(proof,routeRows){
 const opening=proof.opening,closing=proof.closing;
 assert.equal(opening?.status,200,"Opening origin did not return HTTP 200");
 assert.equal(closing?.status,200,"Closing origin did not return HTTP 200");
 const worker=opening?.headers?.["x-texasdefined-worker-version"];
 assert.ok(urbanWorkerId(worker),"Opening origin has no valid Worker version");
 assert.equal(closing?.headers?.["x-texasdefined-worker-version"],worker,"Worker rotated during Urban acceptance");
 for(const row of routeRows) for(const key of ["request","terminalRequest"]){
  const obs=row[key];if(!obs)continue;
  assert.equal(obs.outcome,"http",row.path+" "+key+" did not return an HTTP response");
  assert.equal(obs.headers?.["x-texasdefined-worker-version"],worker,row.path+" "+key+" Worker drift/missing");
 }
 return worker;
}
async function urbanOriginProof(row,key){
 const response=await recordUrbanRequest(get,row,key,origin+"/","manual");
 await response.body?.cancel();
 assert.equal(response.status,200,key+" origin HTTP");
 assert.ok(urbanWorkerId(row[key]?.headers?.["x-texasdefined-worker-version"]),key+" invalid or absent Worker");
}
function testUrbanWorkerEvidence(){
 const a="2465e42a-1831-4d6c-84f6-cfcff41f13e3",b="96a5181b-90ce-46a2-8f23-e32c40f541d0";
 const h=v=>({"x-texasdefined-worker-version":v}), p=(open,close)=>({opening:{status:200,headers:h(open)},closing:{status:200,headers:h(close)}});
 const row=v=>({path:"/destination/arts-district-dallas",request:{status:404,outcome:"http",headers:h(v)},terminalRequest:{status:404,outcome:"http",headers:h(v)}});
 assert.equal(assertUrbanWorkerEvidence(p(a,a),[row(a)]),a);
 assert.throws(()=>assertUrbanWorkerEvidence(p(a,b),[row(a)]),/rotated/);
 assert.throws(()=>assertUrbanWorkerEvidence(p(a,a),[row(b)]),/drift/);
 const mismatch=row(a);mismatch.terminalRequest.headers=h(b);
 assert.throws(()=>assertUrbanWorkerEvidence(p(a,a),[mismatch]),/drift/);
 assert.throws(()=>assertUrbanWorkerEvidence(p(a,a),[row(null)]),/missing/);
 assert.throws(()=>assertUrbanWorkerEvidence(p("invalid","invalid"),[]),/valid Worker/);
 assert.throws(()=>assertUrbanWorkerEvidence(p(a,a),[{path:"/destination/arts-district-dallas",request:{status:null,outcome:"transport-error",headers:{}}}]),/did not return an HTTP response/);
 const closed=p(a,a);closed.closing.status=503;
 assert.throws(()=>assertUrbanWorkerEvidence(closed,[row(a)]),/Closing origin/);
}
testUrbanWorkerEvidence();console.log("Urban stable Worker evidence fixture passed.");
function assertUrbanPublicHeader(headers,label){
 const expected=evidence.workerProof?.opening?.headers?.["x-texasdefined-worker-version"];
 const seen=typeof headers.get==="function"?headers.get("x-texasdefined-worker-version"):headers["x-texasdefined-worker-version"];
 if(seen!==undefined&&seen!==null)assert.equal(seen,expected,label+" Worker drift");
}
async function allSitemaps(){
 const robots=await get(origin+"/robots.txt");assert.equal(robots.status,200);assertUrbanPublicHeader(robots.headers,"robots");const text=await robots.text();
 const pending=new Set([...GSC_SITEMAP_SEEDS,...[...text.matchAll(/^sitemap:\s*(https:\/\/texasdefined\.com\/[^\s]+\.xml)\s*$/gim)].map(x=>new URL(x[1]).pathname)]),seen=new Set(),counts=new Map();
 while(pending.size){const path=pending.values().next().value;pending.delete(path);if(seen.has(path))continue;seen.add(path);const response=await get(origin+path);assert.equal(response.status,200,path);assertUrbanPublicHeader(response.headers,path);const xml=await response.text();if(/<rss\b/i.test(xml)&&!/<(?:sitemapindex|urlset)\b/i.test(xml)){evidence.sitemaps.push({path,kind:"rss-feed-not-sitemap",count:0});continue;}let result;try{result=parseGscSitemapXml(xml)}catch(e){throw Error(path+": "+e.message)}evidence.sitemaps.push({path,kind:result.kind,count:result.paths.length});for(const p of result.paths)counts.set(p,(counts.get(p)||0)+1);for(const c of result.children)if(!seen.has(c))pending.add(c);}
 return counts;
}
if(mode!=="static"){
 evidence.workerProof={};
 await safe("opening origin Worker",()=>urbanOriginProof(evidence.workerProof,"opening"));
 if(evidence.failures.length===0){
 let listed;await safe("all XML documents",async()=>{listed=await allSitemaps()});
 if(listed){const tasks=[];for(const r of records){const canonical="/destination/"+r.slug;for(const v of aliases[r.slug].flatMap(s=>families.map(f=>f+s))){const published=isPublished(r);const expected=published&&v===canonical;await safe("sitemap "+v,async()=>{assert.equal(listed.get(v)||0,expected?1:0,v)});tasks.push({v,expected,canonical,published});}}
  await runUrbanRouteChecks(tasks,async ({v,expected,canonical,published})=>{await safe("route "+v,async()=>{const row={path:v,expected,published,canonical,status:null,location:null};evidence.routes.push(row);let res=await recordUrbanRequest(get,row,"request",origin+v,"manual");row.status=res.status;row.location=res.headers.get("location");await res.body?.cancel();if(expected){assert.equal(res.status,200,v);return;}if([404,410].includes(res.status))return;assert.equal(res.status,301,v+" must be missing or a verified legacy redirect");assert.ok(/^\/(?:attraction|historic-site)\//.test(v)||(published&&v==="/explore/"+canonical.split("/").at(-1)),"unexpected redirect family "+v);const target=origin+"/destination/"+v.split("/").at(-1);assert.equal(new URL(row.location,origin).href,target,"unexpected legacy redirect target");row.final=target;row.expectedTerminalStatuses=published&&target===origin+canonical?[200]:[404,410];const final=await recordUrbanRequest(get,row,"terminalRequest",target,"manual");row.finalStatus=final.status;await final.body?.cancel();assert.ok(published&&target===origin+canonical?final.status===200:[404,410].includes(final.status),"unexpected terminal response "+final.status+" "+target);});});
 }
 for(const m of manifest)for(const p of m.photos)await safe("exact photo "+p.file,async()=>{
  const response=await get(p.url);assert.equal(response.status,200);assert.match(response.headers.get("content-type")||"",/^image\//);const bytes=Buffer.from(await response.arrayBuffer());assert.ok(bytes.length>10000&&bytes.length<8_000_000);const hash=createHash("sha256").update(bytes).digest("hex");evidence.photos.push({slug:m.slug,file:p.file,source:p.source,license:p.license,creator:p.creator,bytes:bytes.length,sha256:hash,finalUrl:response.url});
 });
 for(const r of records)for(const source of r.authorityGuide.sources)await safe("source "+source.url,async()=>{const row={slug:r.slug,url:source.url,status:null,finalUrl:null};evidence.sources.push(row);const response=await recordUrbanRequest(get,row,"request",source.url);row.status=response.status;row.finalUrl=response.url;await response.body?.cancel();assert.notEqual(response.status,404,"Official source removed");assert.notEqual(response.status,410,"Official source removed");});
 for(const r of records){if(mode==="live")await safe("quarterly editorial due "+r.slug,async()=>{const age=(Date.now()-Date.parse(r.sourceCheckedAt))/86400000;assert.ok(age<=90,"Official sources require independent editorial reassessment; do not restamp automatically.");});}
 if(mode==="live"){
  const {createRequire}=await import("node:module");const require=createRequire(import.meta.url);const {chromium}=require("/tmp/texasdefined-wp-qa/node_modules/playwright-core");
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox"]});
  try{for(const r of records){
   const canonical=origin+"/destination/"+r.slug;const m=manifest.find(x=>x.slug===r.slug);
   const city=r.nearestTown.toLowerCase().replaceAll(" ","-");
   await safe("SSR metro "+r.slug,async()=>{const response=await get(canonical);assert.equal(response.status,200);assertUrbanPublicHeader(response.headers,canonical);const html=await response.text();assert.ok(/<a\b[^>]*data-urban-metro-return-link[^>]*>/i.test(html),"missing stable SSR metro link");});
   for(const width of [1365,390,320])await safe("browser "+r.slug+" "+width,async()=>{
    const page=await browser.newPage({viewport:{width,height:900}});try{
     const response=await page.goto(canonical,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(response.status(),200);assertUrbanPublicHeader(response.headers(),canonical);
     await page.locator("h1").first().waitFor();assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"),canonical);assert.ok(!/noindex/i.test(await page.locator('meta[name="robots"]').first().getAttribute("content").catch(()=>null)||""));assert.ok(!/noindex/i.test(response.headers()["x-robots-tag"]||""));
     const h1=await page.locator("h1").count();assert.equal(h1,1);
     
     const main=page.locator("main").first();await main.getByText(r.authorityGuide.itineraries[0].steps[0],{exact:true}).first().waitFor({state:"visible",timeout:30000});const text=await main.innerText();assert.ok(text.includes(r.visitorFacts[0].label));
     // Verify the editorial content itself on production, not just the shell or first fact card.
     const normalize=value=>value.normalize("NFKC").replace(/\s+/g," ").trim();
     const visible=normalize(text);
     for(const [index,paragraph] of r.body.entries())assert.ok(visible.includes(normalize(paragraph)),r.slug+" missing or stale body paragraph "+(index+1));
     for(const itinerary of r.authorityGuide.itineraries)for(const step of itinerary.steps)assert.ok(visible.includes(normalize(step)),r.slug+" missing or stale itinerary step: "+step);
     const sourceLinks=await main.locator("a[href]").evaluateAll(nodes=>nodes.map(node=>node.href));
     for(const source of r.authorityGuide.sources)assert.ok(sourceLinks.includes(new URL(source.url).href),r.slug+" missing visible source "+source.url);
     const links=await main.locator("a[href]").evaluateAll(a=>a.map(x=>x.getAttribute("href")));
     assert.equal(await main.locator("a[data-urban-metro-return-link]").getAttribute("href"),"/explore/near/"+city);
     for(const path of ["/city/"+city,"/county/"+r.county.toLowerCase().replaceAll(" ","-"),"/explore/near/"+city])assert.ok(links.includes(path)||links.includes(origin+path),path);
     assert.ok(links.includes(m.photos[0].license),m.photos[0].license);assert.ok(links.includes(m.photos[1].license),m.photos[1].license);
     for(const alt of [r.hero.alt,r.gallery[0].image.alt]){const img=page.getByAltText(alt,{exact:true}).first();await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());assert.ok(await img.evaluate(el=>el.naturalWidth)>200,alt);}
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(overflow,false);
     assert.ok(await page.locator('script[type="application/ld+json"]').count()>0);
     evidence.browser.push({slug:r.slug,width,status:response.status(),title:await page.title(),h1,overflow,editorialParagraphs:r.body.length,itinerarySteps:r.authorityGuide.itineraries.reduce((sum,i)=>sum+i.steps.length,0),sourceLinks:r.authorityGuide.sources.length});
     await page.screenshot({path:output+"/"+r.slug+"-"+width+".png",fullPage:true});
    }finally{await page.close()}
   });
   for(const path of ["/city/"+city,"/county/"+r.county.toLowerCase().replaceAll(" ","-"),"/explore/near/"+city])await safe("backlink "+path,async()=>{const page=await browser.newPage();try{const res=await page.goto(origin+path,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(res.status(),200);assertUrbanPublicHeader(res.headers(),path);assert.ok(await page.locator('main a[href="/destination/'+r.slug+'"]').count()>0,path);evidence.backlinks.push({slug:r.slug,path,status:res.status()})}finally{await page.close()}});
  }}finally{await browser.close()}
 }
 }
 await safe("closing origin Worker",()=>urbanOriginProof(evidence.workerProof,"closing"));
 await safe("stable origin and route Workers",async()=>{evidence.workerProof.workerVersion=assertUrbanWorkerEvidence(evidence.workerProof,evidence.routes)});
}
mkdirSync(output,{recursive:true});writeFileSync(output+"/evidence.json",JSON.stringify(evidence,null,2));
assert.deepEqual(evidence.failures,[]);console.log(mode+" acceptance passed",evidence.routes.length,evidence.photos.length,evidence.browser.length);
