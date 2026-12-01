import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir,writeFile } from "node:fs/promises";
const require=createRequire(import.meta.url);
const {chromium}=require("/tmp/texasdefined-wp-qa/node_modules/playwright-core");
const origin="https://texasdefined.com",version="a5174600-fecc-476c-ab6a-9edd4f3a72ab",slugs=["mount-bonnell","congress-avenue-bridge-bats","texas-governors-mansion","historic-driskill-hotel"];
const report={version,observedAt:new Date().toISOString(),pages:[],links:[],failures:[]};
const out="artifacts/austin-main-links";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox","--disable-dev-shm-usage"]});
try{
 const context=await browser.newContext({viewport:{width:1365,height:864}});
 await context.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net|facebook\.com\/tr|\/api\/analytics|\/api\/track)/i,r=>r.abort());
 const page=await context.newPage();
 const targets=new Map();
 for(const slug of slugs){
  const url=origin+"/destination/"+slug;
  const response=await page.goto(url,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(response.status(),200);assert.equal(response.headers()["x-texasdefined-worker-version"],version,"exact production version");
  await page.locator("main h1").waitFor({state:"visible"});
  await page.locator(`#destination-authority-sources, #${slug}-sources`).first().waitFor({state:"attached",timeout:25000});
  // Wait for React streaming and the root hydration event; keep SSR-native links.
  await page.waitForFunction(()=>document.documentElement.dataset.tdRootHydrated==="1",null,{timeout:30000});
  const result=await page.evaluate(()=>{
   const links=[...document.querySelectorAll("main a[href]")].filter(a=>{try{return new URL(a.href).origin===location.origin;}catch{return false;}}).map(a=>({url:a.href,label:a.innerText.trim()||a.getAttribute("aria-label")||a.querySelector("img")?.alt||"",section:a.closest("section")?.querySelector("h2")?.textContent?.trim()||null}));
   const missingFragments=links.filter(a=>{const u=new URL(a.url);return u.pathname===location.pathname&&u.hash&&!document.getElementById(decodeURIComponent(u.hash.slice(1)));});
   return {links,missingFragments};
  });
  report.pages.push({slug,links:result.links,missingFragments:result.missingFragments});
  for(const f of result.missingFragments)report.failures.push({slug,reason:"missing on-page anchor",...f});
  for(const link of result.links){const u=new URL(link.url);u.hash="";if(u.href===url)continue;const v=targets.get(u.href)||[];v.push({slug,label:link.label,section:link.section});targets.set(u.href,v);}
 }
 const entries=[...targets];
 for(let i=0;i<entries.length;i+=3)await Promise.all(entries.slice(i,i+3).map(async ([url,from])=>{
  try{
   const response=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(30000),headers:{"user-agent":"TexasDefined-AuthorityReview/1.0","cache-control":"no-cache"}});
   const location=response.headers.get("location"),robots=response.headers.get("x-robots-tag");let html="",meta=null,canonical=null;
   if(response.status===200){html=await response.text();meta=[...html.matchAll(/<meta\b[^>]*>/gi)].map(x=>x[0]).find(x=>/\bname=["']robots["']/i.test(x))||null;canonical=[...html.matchAll(/<link\b[^>]*>/gi)].map(x=>x[0]).find(x=>/\brel=["']canonical["']/i.test(x))||null;}else await response.body?.cancel();
   const row={url,from,status:response.status,location,robots,meta,canonical};report.links.push(row);
   if(response.status!==200)report.failures.push({url,reason:"main-content link is not direct HTTP 200",status:response.status,location});
   else if(/noindex/i.test((robots||"")+" "+(meta||""))&&!new URL(url).search&& !new URL(url).pathname.includes("/trip-planner"))report.failures.push({url,reason:"editorial main-content target is noindex"});
  }catch(error){report.failures.push({url,error:String(error)});}
 }));
 for(const slug of slugs){const res=await fetch(origin+"/destination/"+slug,{method:"HEAD",signal:AbortSignal.timeout(20000)});assert.equal(res.headers.get("x-texasdefined-worker-version"),version,"mixed release");}
}finally{await browser.close();await writeFile(out+"/report.json",JSON.stringify(report,null,2)+"\n");}
console.log("AUSTIN_MAIN_LINKS "+JSON.stringify({pages:report.pages.map(p=>({slug:p.slug,links:p.links.length,missingFragments:p.missingFragments})),unique:report.links.length,failures:report.failures}));
assert.equal(report.pages.length,4);assert.equal(report.failures.length,0,"Review every main-content link finding");
