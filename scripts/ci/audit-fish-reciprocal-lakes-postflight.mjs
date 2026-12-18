import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {hostedIdentity} from "./audit-read-fish-guide-2-release.mjs";

const origin="https://texasdefined.com";
const expectedSha="f6ba67b952bc02b09ba247117210cb745dd9f5b5";
const expected=[
 ["/fishing/lakes/choke-canyon-reservoir","flathead-catfish","Flathead catfish identification","https://tpwd.texas.gov/publications/pwdpubs/lake_survey/pwd_rp_t3200_1269/index.phtml",/2023\s*[-–]\s*24 survey reported flathead catfish in low abundance; that survey is not a forecast\./i],
 ["/fishing/lakes/lake-palestine","spotted-bass","Spotted bass identification","https://tpwd.texas.gov/fishboat/fish/recreational/lakes/palestine/",/TPWD lists spotted bass separately from largemouth bass for Lake Palestine; this listing is not an abundance estimate\./i],
];
const attr=(tag,name)=>tag.match(new RegExp("\\s"+name+"\\s*=\\s*(['\"])(.*?)\\1","i"))?.[2];
const tags=(body,name)=>[...body.matchAll(new RegExp("<"+name+"\\b[^>]*>","gi"))].map(m=>m[0]);
const decode=t=>t.replace(/&(?:ndash|#8211|#x2013);/gi,"–").replace(/&(?:rsquo|#8217|#x2019);/gi,"’").replace(/&amp;/gi,"&");
const plain=t=>decode(t.replace(/<!--[\s\S]*?-->|<[^>]*>/g," ")).replace(/\s+/g," ").trim();
function check(row,body,headers,status,worker){
 const [path,slug,label,source,caveat]=row;
 assert.equal(status,200,path);
 assert.equal(headers.get("x-texasdefined-worker-version"),worker,path);
 assert.match(headers.get("content-type")??"",/text\/html/i,path);
 assert.deepEqual(tags(body,"link").filter(t=>attr(t,"rel")==="canonical").map(t=>attr(t,"href")),[origin+path],path);
 const robots=tags(body,"meta").filter(t=>/^(robots|googlebot|bingbot)$/i.test(attr(t,"name")??"")).map(t=>attr(t,"content")??"");
 assert.doesNotMatch(robots.concat(headers.get("x-robots-tag")??"").join(","),/\b(?:noindex|none)\b/i,path);
 const mains=[...body.matchAll(/<main\b[^>]*>([\s\S]*?)<\/main>/gi)];
 assert.equal(mains.length,1,path+" main");
 assert.equal(tags(mains[0][1],"h1").length,1,path+" main heading count");
 const sections=[...mains[0][1].matchAll(/(<section\b[^>]*>)([\s\S]*?)<\/section>/gi)].filter(s=>attr(s[1],"aria-label")==="Additional fish identification and records");
 assert.equal(sections.length,1,path+" named evidence section inside main");
 const evidence=sections[0][2];
 assert.match(plain(evidence),/Fish identification and source evidence/);
 const rows=[...evidence.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(m=>m[1]).filter(li=>tags(li,"a").some(t=>attr(t,"href")==="/fishing/species/"+slug));
 assert.equal(rows.length,1,path+" unique reciprocal row");
 const links=[...rows[0].matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/gi)].map(m=>[attr(m[1],"href"),plain(m[2])]);
 assert(links.some(([href,text])=>href==="/fishing/species/"+slug&&text===label),path+" reader link");
 assert(links.some(([href,text])=>href===source&&/TPWD source/i.test(text)),path+" official TPWD source beside guide link");
 assert.match(plain(rows[0]),caveat,path+" source caveat beside guide link");
}
if(process.argv[2]==="--self-test"){
 for(const row of expected){
  const [path,slug,label,source]=row;
  const c=slug==="flathead-catfish"?"TPWD&rsquo;s 2023&#8211;24 survey reported flathead catfish in low abundance; that survey is not a forecast.":"TPWD lists spotted bass separately from largemouth bass for Lake Palestine; this listing is not an abundance estimate.";
  const top='<link href="'+origin+path+'" rel="canonical"><main><h1>Lake</h1>';
  const section='<section aria-label="Additional fish identification and records"><h2>Fish identification and source evidence</h2><p>Historical evidence.</p><ul><li><a href="/fishing/species/'+slug+'">'+label+'</a><span>'+c+'</span><a href="'+source+'">TPWD source for '+label.toLowerCase()+'</a></li></ul></section>';
  const h=new Headers({"content-type":"text/html","x-texasdefined-worker-version":"match"});
  check(row,top+section+"</main>",h,200,"match");
  assert.throws(()=>check(row,top+"</main>"+section,h,200,"match"));
  assert.throws(()=>check(row,top+section.replace(source,"https://example.org/")+"</main>",h,200,"match"));
  assert.throws(()=>check(row,top+section.replace(c,"Current abundance is high.")+"</main>",h,200,"match"));
  assert.throws(()=>check(row,top+section+"</main>",h,200,"other"));
  h.set("x-robots-tag","noindex");
  assert.throws(()=>check(row,top+section+"</main>",h,200,"match"));
 }
 console.log("2 positive + 10 negative offline evidence fixtures passed");
}else{
 const receipt=JSON.parse(readFileSync(process.argv[2],"utf8"));
 assert.equal(receipt.sourceSha,expectedSha,"exact #8308 protected source only");
 const identity=await hostedIdentity(receipt,async suffix=>{
  const r=await fetch("https://api.github.com/repos/keeptxred/TexasDefined"+suffix,{signal:AbortSignal.timeout(12000),headers:{Accept:"application/vnd.github+json"}});
  assert.equal(r.status,200,suffix);return r.json();
 });
 for(const row of expected){
  const r=await fetch(origin+row[0],{redirect:"manual",signal:AbortSignal.timeout(25000),headers:{"Cache-Control":"no-cache, no-store"}});
  console.log("HTTP",row[0],r.status,JSON.stringify(Object.fromEntries(["x-texasdefined-worker-version","cf-cache-status","age","cache-control","content-type"].map(k=>[k,r.headers.get(k)]))));
  check(row,await r.text(),r.headers,r.status,identity.workerVersion);console.log("PASS",row[0]);
 }
 console.log("PASS 2 exact live lake pages with native protected receipt",identity);
}
