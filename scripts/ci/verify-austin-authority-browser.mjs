import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { parseGscSitemapXml, GSC_SITEMAP_SEEDS } from "./gsc-404-sitemap.mjs";
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH||"/tmp/texasdefined-wp-qa/node_modules/playwright-core");
const records=JSON.parse(readFileSync("src/data/owner-reviewed-austin-authorities.ts","utf8").split("export const ownerReviewedAustinDestinations: Destination[] = ")[1].trim().replace(/;$/,""));
const rights={
 "congress-avenue-bridge-bats":{hero:"https://creativecommons.org/licenses/by-sa/4.0/",label:"CC BY-SA 4.0 license",gallery:"https://creativecommons.org/licenses/by-sa/3.0/"},
 "texas-governors-mansion":{hero:"https://commons.wikimedia.org/wiki/File:Texas_Governors_Mansion_Highsmith.jpg#Licensing",label:"Public domain and reuse terms",gallery:"https://creativecommons.org/licenses/by/4.0/"},
 "historic-driskill-hotel":{hero:"https://creativecommons.org/licenses/by/4.0/",label:"CC BY 4.0 license",gallery:"https://creativecommons.org/licenses/by-sa/3.0/"}
};
const origin="https://texasdefined.com",out="artifacts/austin-authority-live",inbound=["/city/austin","/county/travis","/explore/near/austin"];
const upgradedLinks={
 "congress-avenue-bridge-bats":["/wildlife-species/texas-bats","/destination/austin-nature-and-science-center","/destination/mount-bonnell","/destination/historic-driskill-hotel"],
 "texas-governors-mansion":["/destination/texas-state-capitol","/destination/historic-driskill-hotel","/destination/lbj-presidential-library-austin"],
 "historic-driskill-hotel":["/destination/texas-state-capitol","/destination/texas-governors-mansion","/destination/lbj-presidential-library-austin","/destination/congress-avenue-bridge-bats"],
};
const visitorWitnesses={
 "congress-avenue-bridge-bats":[/south-bank lawn/i,/north shoreline/i,/boardwalk trailhead/i,/\$22–\$39/],
 "texas-governors-mansion":[/20 people/i,/wheelchair accessible/i,/512-305-8524/,/no visitor restrooms/i,/baby carriers/i],
 "historic-driskill-hotel":[/1970/,/604 Brazos Street/i,/512-439-1234/,/accessible public entry/i,/valet/i],
};

// Exact candidate variants from the independently verified owner-review run
// 46278192109; do not turn guessed aliases into public redirects.
const candidateAliases={
 "congress-avenue-bridge-bats":["congress-avenue-bridge","austin-bats","austin-bat-bridge","ann-w-richards-congress-avenue-bridge"],
 "texas-governors-mansion":["governors-mansion","governors-mansion-austin","texas-governor-mansion","austin-governors-mansion"],
 "historic-driskill-hotel":["driskill","driskill-hotel","driskill-hotel-austin","the-driskill"]
};
const routeFamilies=["destination","article","event","experience","hotel","hotels","stay"];
function competingPaths(slug){
 const canonical="/destination/"+slug;
 const paths=routeFamilies.flatMap(prefix=>[slug,...candidateAliases[slug]].map(value=>"/"+prefix+"/"+value)).filter(value=>value!==canonical);
 if(slug==="congress-avenue-bridge-bats")paths.push("/article/facts-about-the-mexican-free-tailed-bats-in-austin");
 return paths;
}

await mkdir(out,{recursive:true});
const evidence={sourceSha:execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),workflowSha:process.env.GITHUB_SHA,checks:[],pages:[],duplicateRoutes:[],subjectLinks:[]};
async function get(path){return fetch(origin+path,{headers:{"user-agent":"TexasDefined-AuthorityReview/1.0","cache-control":"no-cache"},redirect:"manual",signal:AbortSignal.timeout(30000)});}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||"/usr/bin/google-chrome",args:["--no-sandbox","--disable-dev-shm-usage"]});
try{
 const queue=[...GSC_SITEMAP_SEEDS],seen=new Set(),counts=new Map();
 while(queue.length){const path=queue.shift();if(seen.has(path))continue;seen.add(path);assert.ok(seen.size<=30,"sitemap bound");const response=await get(path);assert.equal(response.status,200,path);const xml=await response.text();const parsed=parseGscSitemapXml(xml);queue.push(...parsed.children);if(parsed.kind==="urlset"){for(const m of xml.matchAll(/<loc\b[^>]*>\s*([^<]+?)\s*<\/loc>/gi)){const u=new URL(m[1].trim().replaceAll("&amp;","&"));if(u.origin===origin)counts.set(u.pathname,(counts.get(u.pathname)||0)+1);}}}
 for(const record of records){
  const path="/destination/"+record.slug,canonical=origin+path;assert.equal(counts.get(path),1,"exactly one canonical across advertised XML: "+path);
  const variants=competingPaths(record.slug);
  assert.equal(variants.length,record.slug==="congress-avenue-bridge-bats"?35:34,"exact preflight variant coverage");
  for(let offset=0;offset<variants.length;offset+=4){
   await Promise.all(variants.slice(offset,offset+4).map(async variant=>{
    assert.equal(counts.get(variant)||0,0,"competing path in sitemap: "+variant);
    const response=await get(variant);
    const location=response.headers.get("location");
    evidence.duplicateRoutes.push({path:variant,status:response.status,location,sitemapCount:counts.get(variant)||0});
    await response.body?.cancel();
    const retired=response.status===404||response.status===410;
    const consolidated=[301,308].includes(response.status)&&location&&new URL(location,origin).href===canonical;
    assert.ok(retired||consolidated,"competing route returned "+response.status+": "+variant+" -> "+location);
   }));
  }
  for(const suffix of ["?utm_source=authority-review","/"]){const response=await get(path+suffix);assert.equal(response.status,301,path+suffix);assert.equal(response.headers.get("location"),canonical);}
  const ssr=await get(path);assert.equal(ssr.status,200,path);assert.ok(!/noindex/i.test(ssr.headers.get("x-robots-tag")||""),path);
  const html=(await ssr.text()).replaceAll("&amp;","&");assert.ok(html.includes(canonical),path+" SSR canonical");
  for(const source of record.authorityGuide.sources)assert.ok(html.includes(source.url),path+" SSR citation "+source.url);
  for(const from of inbound){const res=await get(from);assert.equal(res.status,200,from);assert.ok((await res.text()).includes(path),"missing inbound "+from+" -> "+path);}
  for(const from of upgradedLinks[record.slug]){
   const response=await get(from);assert.equal(response.status,200,"subject link HTTP "+from);
   await response.body?.cancel();
   // Inspect a real public anchor, not an incidental path in serialized data.
   const targetContext=await browser.newContext({viewport:{width:1365,height:864}});
   try{
    await targetContext.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net|facebook\.com\/tr|\/api\/analytics|\/api\/track)/i,r=>r.abort());
    const targetPage=await targetContext.newPage();
    const navigation=await targetPage.goto(origin+from,{waitUntil:"domcontentloaded",timeout:45000});
    assert.equal(navigation?.status(),200,"subject page browser HTTP "+from);
    assert.equal(new URL(targetPage.url()).pathname,from,"subject target canonical path");
    await targetPage.locator('a[href="'+path+'"], a[href="'+canonical+'"]').first().waitFor({state:"visible",timeout:25000});
   }finally{await targetContext.close();}
   evidence.subjectLinks.push({from,to:path,status:response.status});
  }
  for(const width of [1365,390,320]){
   const context=await browser.newContext({viewport:{width,height:width===1365?864:844},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:1});
   try{
    await context.route(/(?:google-analytics|googletagmanager|connect\.facebook\.net|facebook\.com\/tr|\/api\/analytics|\/api\/track)/i,r=>r.abort());
    const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(String(e)));
    const response=await page.goto(canonical,{waitUntil:"domcontentloaded",timeout:45000});assert.equal(response?.status(),200);
    await page.locator("h1").waitFor({state:"visible",timeout:25000});
    const images=[record.hero,record.gallery[0].image];
    for(const image of images){await page.getByAltText(image.alt,{exact:true}).first().scrollIntoViewIfNeeded();await page.waitForFunction(alt=>[...document.images].some(i=>i.alt===alt&&i.complete&&i.naturalWidth>300&&i.naturalHeight>300),image.alt,{timeout:25000});}
    await page.waitForFunction(urls=>urls.every(u=>[...document.querySelectorAll("a[href]")].some(a=>a.href===u)),record.authorityGuide.sources.map(s=>s.url),{timeout:25000});
    await page.waitForFunction(urls=>urls.every(u=>[...document.querySelectorAll("a[href]")].some(a=>a.href===u)),inbound.map(p=>origin+p),{timeout:25000});
    const result=await page.evaluate(({alts,canonical,slug})=>{
     const nodes=[];for(const tag of document.querySelectorAll('script[type="application/ld+json"]')){try{const parsed=JSON.parse(tag.textContent);nodes.push(...(parsed["@graph"]||[parsed]));}catch{}}
     const item=nodes.find(n=>[n["@type"]].flat().includes("TouristAttraction")&&(n.url===canonical||n["@id"]===canonical+"#attraction"));
     const links=[...document.querySelectorAll("a[href]")].map(a=>a.href);
     const credit=document.querySelector("[data-attraction-photo-credit]");
     const creditLinks=[...credit?.querySelectorAll("a[href]")||[]].map(a=>({href:a.href,label:a.innerText.trim(),visible:a.getClientRects().length>0}));
     const creditBounds=credit?[...credit.querySelectorAll("a,span")].flatMap(a=>[...a.getClientRects()].map(r=>({left:r.left,right:r.right}))).every(r=>r.left>=-1&&r.right<=innerWidth+1):false;
     return {bodyText:document.querySelector("main")?.innerText||document.body.innerText,visitorFaqSections:document.querySelectorAll("#destination-visitor-faqs").length,duplicateVisitorFaqSections:document.querySelectorAll("#"+slug+"-traveler-questions").length,creditLinks,creditBounds,h1s:[...document.querySelectorAll("h1")].map(x=>x.textContent.trim()),canonical:document.querySelector('link[rel="canonical"]')?.href,robots:document.querySelector('meta[name="robots"]')?.content||"",title:document.title,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),links,attraction:item||null,images:alts.map(alt=>{const i=[...document.images].find(n=>n.alt===alt);return {alt,width:i?.naturalWidth,height:i?.naturalHeight};}),sourceSections:document.querySelectorAll("#destination-authority-sources, #"+slug+"-sources").length,legacySourceSections:document.querySelectorAll("#destination-research-sources").length};
    },{alts:images.map(i=>i.alt),canonical,slug:record.slug});
    await page.screenshot({path:out+"/"+record.slug+"-"+width+".png",fullPage:true});
    evidence.pages.push({slug:record.slug,width,...result,links:result.links.filter(l=>l.startsWith(origin)||l.includes("wikimedia.org")||l.includes("creativecommons.org")),errors});
    assert.equal(result.h1s.length,1);assert.equal(result.canonical,canonical);assert.ok(!/noindex/i.test(result.robots));assert.ok(result.overflow<=2,"overflow "+record.slug+" "+width);
    assert.ok(result.attraction?.name&&result.attraction?.geo?.latitude&&result.attraction?.geo?.longitude,"attraction schema");
    const expected=rights[record.slug];
    assert.equal(result.attraction.image?.[0]?.license,expected.hero,"exact hero license in schema");
    assert.ok(result.creditLinks.some(l=>l.href===expected.hero&&l.label===expected.label&&l.visible),"accurate visible hero license label and link");
    assert.ok(result.creditBounds,"hero credit must remain within viewport");
    assert.ok(result.links.includes(expected.gallery),"gallery license link");
    for(const img of result.images)assert.ok(img.width>300&&img.height>300,"image delivery "+img.alt);
    assert.ok(result.links.includes(record.gallery[0].sourceUrl),"gallery original file link");
    assert.ok(result.links.includes(result.attraction.image[0].acquireLicensePage),"hero original file link");
    assert.equal(result.legacySourceSections,0,"duplicate legacy source section");assert.equal(result.sourceSections,1,"one authoritative citation section");
    for(const target of inbound)assert.ok(result.links.includes(origin+target),"outbound "+target);
    for(const target of upgradedLinks[record.slug])assert.ok(result.links.includes(origin+target),"missing subject outbound "+target);
    for(const witness of visitorWitnesses[record.slug])assert.match(result.bodyText,witness,"missing rendered visitor answer "+record.slug);
    assert.equal(result.visitorFaqSections,1,"one sourced visitor FAQ section");
    assert.equal(result.duplicateVisitorFaqSections,0,"duplicate generic visitor question section");
    if(record.slug==="historic-driskill-hotel"){assert.ok([result.attraction["@type"]].flat().includes("Hotel"),"operating hotel schema");assert.equal(result.attraction.telephone,"+1-512-439-1234");}
    assert.equal(errors.length,0,errors.join("; "));
   }finally{await context.close();}
  }
  evidence.checks.push({path,sitemapCount:counts.get(path),canonical,reciprocalInbound:inbound});
 }
}finally{await browser.close();await writeFile(out+"/evidence.json",JSON.stringify(evidence,null,2)+"\n");}
console.log("Three Austin guides passed actual live canonical, all XML, images, source links, reciprocal links and three viewport tests");
