import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hostedIdentity } from "./audit-read-fish-guide-2-release.mjs";
const root="https://texasdefined.com", sha="b9727306b51e5dafe7f606f2d6109fb218ca03a0";
const gar="/fishing/species/alligator-gar", alan="/fishing/lakes/alan-henry-reservoir/regulations";
const report="https://tpwd.texas.gov/regulations/outdoor-annual/fishing/freshwater-fishing/gar-closure";
const rules="https://tpwd.texas.gov/fishboat/fish/action/fishregs2.php?water=0006";
const attr=(tag,key)=>tag.match(new RegExp("\\s"+key+"\\s*=\\s*(['\"])(.*?)\\1","i"))?.[2]?.replace(/&amp;/g,"&");
const tags=(body,name)=>[...body.matchAll(new RegExp("<"+name+"\\b[^>]*>","gi"))].map(m=>m[0]);
const plain=h=>h.replace(/<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]*>/gi," ").replace(/&nbsp;|&#160;/g," ").replace(/\s+/g," ").trim();
const garText="If you lawfully keep an alligator gar from Texas public waters, report the harvest to TPWD within 24 hours using the Texas Hunt & Fish app or online. Falcon International Reservoir is the exception to this reporting requirement.";
const bassText="TPWD lists a daily limit of five black bass total across species at Alan Henry Reservoir. Largemouth bass have no minimum length, but only two under 18 inches may be kept per day. Alabama, Guadalupe and spotted bass have no minimum length. Smallmouth bass, if present, have a 14-inch minimum.";
function check(path,h,headers,status,worker){
 assert.equal(status,200,path);assert.equal(headers.get("x-texasdefined-worker-version"),worker,path);
 assert.match(headers.get("content-type")??"",/text\/html/i,path);
 assert.deepEqual(tags(h,"link").filter(t=>attr(t,"rel")==="canonical").map(t=>attr(t,"href")),[root+path],path);
 const robots=tags(h,"meta").filter(t=>/^(robots|googlebot|bingbot)$/i.test(attr(t,"name")??"")).map(t=>attr(t,"content")??"");
 assert.doesNotMatch(robots.concat(headers.get("x-robots-tag")??"").join(","),/\b(?:noindex|none)\b/i,path);
 const main=[...h.matchAll(/<main\b[^>]*>([\s\S]*?)<\/main>/gi)];assert.equal(main.length,1,path);
 const b=main[0][1],visible=b.replace(/<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>/gi,"");
 assert.equal(tags(visible,"h1").length,1,path);
 const links=tags(visible,"a").map(t=>attr(t,"href"));
 const text=plain(visible);
 if(path===gar){
   const p=[...visible.matchAll(/<(?:p|li)\b[^>]*>([\s\S]*?)<\/(?:p|li)>/gi)].some(m=>plain(m[1]).replace(/&amp;/g,"&").includes(garText));
   assert(p&&links.includes(report),"alligator-gar lawful retention, 24h reporting, Falcon exception and official report link");
 }else{
   assert(text.includes(bassText)&&links.includes(rules),"Alan Henry five combined, largemouth two under 18, conditional smallmouth and actual lake rule link");
   assert.match(text,/consumption advice is separate/i);
   assert([...visible.matchAll(/<(?:h[2-6]|dt|strong|p|span)\b[^>]*>([\s\S]*?)<\/(?:h[2-6]|dt|strong|p|span)>/gi)].some(m=>/consumption advisory/i.test(plain(m[1]))),"distinct consumption advisory");
 }
}
if(process.argv[2]==="--self-test"){
 for(const path of [gar,alan]){
   const isGar=path===gar, source=isGar?report:rules, text=isGar?garText:bassText+" Check the linked TPWD rules before keeping fish; consumption advice is separate.";
   const html='<link rel="canonical" href="'+root+path+'"><main><h1>Guide</h1><p>'+text+'</p><a href="'+source+'">TPWD</a>'+(isGar?'':'<h2>Consumption advisory</h2>')+'</main>';
   const headers=new Headers({"content-type":"text/html","x-texasdefined-worker-version":"expected"});
   check(path,html,headers,200,"expected");
   assert.throws(()=>check(path,html.replace(source,"https://example.org/"),headers,200,"expected"));
   assert.throws(()=>check(path,html.replace(text,"<script>"+text+"</script>"),headers,200,"expected"));
   assert.throws(()=>check(path,html,headers,200,"old"));
   assert.throws(()=>check(path,html.replace(isGar?"Falcon International Reservoir":"only two under 18 inches","wrong value"),headers,200,"expected"));
 }
 console.log("2 positive + 8 negative offline rules fixtures passed");
}else{
 const receipt=JSON.parse(readFileSync(process.argv[2],"utf8"));
 assert.equal(receipt.sourceSha,sha,"exact #8309 protected source only");assert.equal(String(receipt.runId),"50413501544");
 const identity=await hostedIdentity(receipt,async path=>{
  const r=await fetch("https://api.github.com/repos/keeptxred/TexasDefined"+path,{signal:AbortSignal.timeout(12000),headers:{Accept:"application/vnd.github+json"}});
  assert.equal(r.status,200,path);return r.json();
 });
 for(const path of [gar,alan]){
  const r=await fetch(root+path,{redirect:"manual",signal:AbortSignal.timeout(25000),headers:{"Cache-Control":"no-cache, no-store"}});
  console.log("HTTP",path,r.status,JSON.stringify(Object.fromEntries(["x-texasdefined-worker-version","cf-cache-status","age","cache-control","content-type"].map(k=>[k,r.headers.get(k)]))));
  check(path,await r.text(),r.headers,r.status,identity.workerVersion);console.log("PASS",path);
 }
 console.log("PASS 2 exact live rules pages with native protected receipt",identity);
}
