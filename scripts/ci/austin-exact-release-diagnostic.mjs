import { readFile, writeFile, mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const origin="https://texasdefined.com";
const records=[JSON.parse((await readFile("src/data/mount-bonnell-authority.ts","utf8")).split("export const mountBonnellAuthority: Destination = ")[1].trim().replace(/;$/,"")),...JSON.parse((await readFile("src/data/owner-reviewed-austin-authorities.ts","utf8")).split("export const ownerReviewedAustinDestinations: Destination[] = ")[1].trim().replace(/;$/,""))];
const report={exactRelease:"56b60b512e8742f08cef593bf2934df3c8ffe5c8",observedAt:new Date().toISOString(),sources:[],pages:[],links:[],assets:[]};
const headers={"user-agent":"TexasDefined-EditorialReview/1.0 (https://texasdefined.com/about)","cache-control":"no-cache"};
const get=(url,redirect="follow")=>fetch(url,{headers,redirect,signal:AbortSignal.timeout(25000)});
const save=async()=>{await mkdir("artifacts/austin-exact-release",{recursive:true});await writeFile("artifacts/austin-exact-release/report.json",JSON.stringify(report,null,2)+"\n");};
const registry=new Map();
for(const record of records){
 for(const s of record.authorityGuide.sources) {const v=registry.get(s.url)||[];v.push(record.slug);registry.set(s.url,v);}
 for(const f of [...record.visitorFaqs,...record.visitorFacts])if(f.sourceUrl){const v=registry.get(f.sourceUrl)||[];if(!v.includes(record.slug))v.push(record.slug);registry.set(f.sourceUrl,v);}
}
async function batch(values,fn){for(let i=0;i<values.length;i+=3)await Promise.all(values.slice(i,i+3).map(fn));}
if(process.argv.includes("--sources")){
 await batch([...registry],async ([url,slugs])=>{try{const response=await get(url);report.sources.push({url,slugs,status:response.status,finalUrl:response.url,contentType:response.headers.get("content-type")});await response.body?.cancel();}catch(e){report.sources.push({url,slugs,error:String(e)});}});
 await save(); console.log("AUSTIN_ALL_SOURCE_LINKS "+JSON.stringify(report.sources));
 // A 403, 429 or unavailable external source must be inspected; it does not
 // establish that the editorial reference is nonexistent. Preserve every row.
 if(report.sources.some(x=>x.status!==200))process.exitCode=1;
}else{
 const assets=JSON.parse(await readFile("public/images/editorial/optimized/austin-v1/provenance.json","utf8")).records.flatMap(r=>r.assets);
 const {createHash}=await import("node:crypto");
 for(const asset of assets){const url=origin+"/"+asset.path.replace(/^public\//,"");try{const response=await get(url,"manual");const bytes=Buffer.from(await response.arrayBuffer());report.assets.push({url,status:response.status,bytes:bytes.length,mime:response.headers.get("content-type"),digestMatches:createHash("sha256").update(bytes).digest("hex")===asset.sha256});}catch(e){report.assets.push({url,error:String(e)});}}
 const links=new Set();
 for(const record of records){
  const url=origin+"/destination/"+record.slug;
  try{
   const t=performance.now(),response=await get(url,"manual"),ttfb=Math.round(performance.now()-t),html=await response.text();
   const canonical=[...html.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]).find(t=>/\brel=["']canonical["']/i.test(t))||"";
   const h1s=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(x=>x[1].replace(/<[^>]+>/g,""));
   const robots=[...html.matchAll(/<meta\b[^>]*>/gi)].map(x=>x[0]).find(t=>/\bname=["']robots["']/i.test(t))||"";
   const hero=html.includes("/images/editorial/optimized/austin-v1/"+record.slug+"-hero-768.webp");
   const gallery=html.includes("/images/editorial/optimized/austin-v1/"+record.slug+"-gallery-480.webp");
   const srcs=record.authorityGuide.sources.filter(s=>html.replaceAll("&amp;","&").includes(s.url)).length;
   report.pages.push({url,status:response.status,ttfbMs:ttfb,htmlBytes:Buffer.byteLength(html),workerVersion:response.headers.get("x-texasdefined-worker-version"),canonical,h1s,robots,hero,gallery,sources:srcs,expectedSources:record.authorityGuide.sources.length});
   for(const refs of Object.values(record.bodyReferences))for(const ref of refs)if(ref.href.startsWith("/"))links.add(ref.href);
   for(const path of ["/city/austin","/county/travis","/explore/near/austin","/authors/a-hollis","/editorial-policy","/corrections-policy"])links.add(path);
  }catch(e){report.pages.push({url,error:String(e)});}
 }
 await batch([...links],async path=>{try{const response=await get(origin+path,"manual");report.links.push({path,status:response.status,location:response.headers.get("location"),robots:response.headers.get("x-robots-tag")});await response.body?.cancel();}catch(e){report.links.push({path,error:String(e)});}});
 await save();console.log("AUSTIN_EXACT_RELEASE "+JSON.stringify({pages:report.pages,assets:report.assets,links:report.links}));
 assert.equal(report.assets.length,16);
 assert.ok(report.assets.every(x=>x.status===200&&x.digestMatches&&x.mime?.includes("image/webp")),"exact deployed image content");
 assert.ok(report.pages.every(x=>x.status===200&&x.hero&&x.gallery&&x.h1s.length===1&&x.canonical.includes(x.url)&&!/noindex/i.test(x.robots)&&x.sources===x.expectedSources),"current exact responsive SSR and full source coverage");
 assert.ok(report.links.every(x=>x.status===200&&!/noindex/i.test(x.robots||"")),"contextual editorial target checks");
}
