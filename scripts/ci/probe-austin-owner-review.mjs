/** Read-only, independently researched owner-review probes. No catalog writes,
 * supplier material, new public routes, indexing request or production deployment. */
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync, spawnSync } from "node:child_process";
import { parseGscSitemapXml, GSC_SITEMAP_SEEDS } from "./gsc-404-sitemap.mjs";
const origin="https://texasdefined.com";
const candidates=[
 {slug:"congress-avenue-bridge-bats",aliases:["congress-avenue-bridge","austin-bats","austin-bat-bridge","ann-w-richards-congress-avenue-bridge"],photos:[
 {file:"Congress_Avenue_Bats.jpg",credit:"Jerry Stratton / https://hoboes.com/Mimsy",license:"https://creativecommons.org/licenses/by-sa/4.0/"},
 {file:"CongressAveBridge-Jun2010.JPG",credit:"LoneStarMike",license:"https://creativecommons.org/licenses/by-sa/3.0/"}]},
 {slug:"texas-governors-mansion",aliases:["governors-mansion","governors-mansion-austin","texas-governor-mansion","austin-governors-mansion"],photos:[
 {file:"Texas_Governors_Mansion_Highsmith.jpg",credit:"Carol M. Highsmith / Library of Congress",license:"https://commons.wikimedia.org/wiki/File:Texas_Governors_Mansion_Highsmith.jpg#Licensing"},
 {file:"Texas_governors_mansion.jpg",credit:"Larry D. Moore",license:"https://creativecommons.org/licenses/by/4.0/"}]},
 {slug:"historic-driskill-hotel",aliases:["driskill","driskill-hotel","driskill-hotel-austin","the-driskill"],photos:[
 {file:"Driskill_Hotel_(54986346667).jpg",credit:"ajay_suresh",license:"https://creativecommons.org/licenses/by/4.0/"},
 {file:"Driskill_Hotel_Exterior.jpg",credit:"Kenneth C. Zirkel",license:"https://creativecommons.org/licenses/by-sa/3.0/"}]}
];
const headers={"user-agent":"TexasDefined-EditorialReview/1.0 (owner-approved research; contact admin@texasdefined.com)","cache-control":"no-cache"};
const evidence={checkedAt:new Date().toISOString(),sourceSha:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),workflowSha:process.env.GITHUB_SHA||null,mainSha:null,control:null,sitemaps:[],candidates:[]};
async function request(url,extra={}){return fetch(url,{headers,redirect:"follow",signal:AbortSignal.timeout(30000),...extra});}
async function page(path){
 try{
  const res=await request(origin+path,{redirect:"manual"}),html=await res.text();
  return {path,status:res.status,location:res.headers.get("location"),canonical:html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1]||html.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["']/i)?.[1]||null,title:html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]||null,robots:res.headers.get("x-robots-tag")||html.match(/<meta\b[^>]*name=["']robots["'][^>]*content=["']([^"']+)["']/i)?.[1]||null};
 }catch(error){return {path,error:String(error)};}
}
async function photo(item){
 const filePage="https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(item.file).replace(/%3A/gi,":");
 const rendition="https://commons.wikimedia.org/wiki/Special:Redirect/file/"+encodeURIComponent(item.file)+"?width=1280";
 const result={...item,filePage,rendition};
 try{
  const resp=await request(filePage); result.sourceStatus=resp.status;
  if(resp.ok){const html=await resp.text();result.descriptionReadable=html.length>5000;}
 }catch(error){result.sourceError=String(error);}
 try{
  // The same site media delivery used on approved authority guides; verify actual
  // MIME and JPEG start bytes, never publish a candidate record.
  const url=origin+"/media/remote?url="+encodeURIComponent(rendition);
  const resp=await request(url);const bytes=new Uint8Array(await resp.arrayBuffer());
  result.delivery={status:resp.status,contentType:resp.headers.get("content-type"),bytes:bytes.length,jpeg:bytes[0]===255&&bytes[1]===216};
 }catch(error){result.delivery={error:String(error)};}
 return result;
}
try{
 evidence.control=await page("/destination/mount-bonnell");
 const patterns=[/congress.{0,25}bridge|austin.{0,20}bat|mexican.{0,10}free.{0,12}tailed.{0,15}bat|bat.{0,12}bridge/i,/governor.{0,15}mansion/i,/driskill/i];
 const mainDir="current-main";
 evidence.mainSha=execFileSync("git",["-C",mainDir,"rev-parse","HEAD"],{encoding:"utf8"}).trim();
 const queue=[...GSC_SITEMAP_SEEDS],seen=new Set();
 while(queue.length){
  const path=queue.shift();if(seen.has(path))continue;seen.add(path);
  if(seen.size>30)throw Error("Sitemap traversal exceeded reviewed bound");
  try{
   const res=await request(origin+path);if(!res.ok)throw Error("HTTP "+res.status);
   const xml=await res.text();const parsed=parseGscSitemapXml(xml);
   const matchingLocations=parsed.paths.filter(p=>patterns.some(re=>re.test(p.replace(/-/g," "))));
   evidence.sitemaps.push({path,status:res.status,kind:parsed.kind,count:parsed.paths.length,matchingLocations,children:parsed.children});
   queue.push(...parsed.children);
  }catch(error){evidence.sitemaps.push({path,error:String(error)});}
 }
 const prefixes=["destination","article","event","experience","hotel","hotels","stay"];
 for(const [i,c] of candidates.entries()){
  const row={slug:c.slug,routes:[],photos:[],repositoryMatches:[]};evidence.candidates.push(row);
  // Search current tracked repository source, not just the earlier draft branch.
  // Preserve file paths only; never export supplier or raw catalog content.
  const grep=spawnSync("git",["-C",mainDir,"grep","-ilE",patterns[i].source,"--","src","public","ops/editorial"],{encoding:"utf8",maxBuffer:4*1024*1024});
  if(grep.status!==0&&grep.status!==1)throw Error("Repository search failed: "+String(grep.stderr));
  row.repositoryMatches=(grep.stdout||"").split(/\r?\n/).filter(Boolean);
  const paths=prefixes.flatMap(prefix=>[c.slug,...c.aliases].map(slug=>"/"+prefix+"/"+slug));
  for(let n=0;n<paths.length;n+=4)row.routes.push(...await Promise.all(paths.slice(n,n+4).map(page)));
  for(const item of c.photos)row.photos.push(await photo(item));
 }
}finally{
 await mkdir("artifacts/austin-owner-review",{recursive:true});
 await writeFile("artifacts/austin-owner-review/evidence.json",JSON.stringify(evidence,null,2)+"\n");
 console.log(JSON.stringify(evidence,null,2));
}
if(evidence.control?.status!==200)throw new Error("Public-site control failed; route absence is not certified");
if(evidence.sitemaps.some(s=>s.status!==200)||evidence.candidates.some(c=>c.routes.some(r=>r.error||r.status>=500||r.status===429||r.status===401||r.status===403)))throw new Error("One or more route or sitemap probes were inconclusive; retain evidence and investigate");
if(evidence.candidates.some(c=>c.photos.some(p=>p.sourceStatus!==200||!p.descriptionReadable||p.delivery?.status!==200||!p.delivery?.jpeg||p.delivery?.bytes<20000)))throw new Error("One or more photo deliveries failed verification; retain candidate evidence");
