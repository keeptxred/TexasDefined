import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

const bowie="james-bowie-texas-alamo-life-legend", audie="audie-murphy-texas-war-hero-actor";
const sourceModule=await import("data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(readFileSync(new URL("../../src/data/remote-evergreen-authority-sources.ts",import.meta.url),"utf8"))).toString("base64"));
const registry=sourceModule.remoteEvergreenAuthoritySources;
const sourceChecks={
  [bowie]:[
    [/Bowie/i,/1831/],
    [/James Bowie/i,/Alamo/i],
    [/401-1213/,/February 13, 1836/i,/McArdle/i],
    "69f7968250022dc236efd6ad5cdd1765725b50a903aac490af97634a69557685",
    [/Victory or Death/i,/Travis/i,/24th|Feb(?:ruary|y)?\.?\s*24/i],
    [/Bowie/i,/marriage/i,/estate/i],
  ],
  [audie]:[
    [/28 medals/i,/birth certificate/i,/seventeen|17/i],
    [/1924/,/33 awards/i,/Farmersville/i],
    [/1924/,/Audie Murphy/i],
    [/1925/,/Audie Murphy/i],
    [/Tuesday\s*[-–—]\s*Saturday/i,/10:00\s*a\.?m\.?\s*[-–—]\s*5:00\s*p\.?m\.?/i,/Adults\s*\$10/i,/Seniors, Veterans, College Students\s*[-–—]\s*\$8/i,/College Students\s*[-–—]\s*\$6/i,/Ages 12[-–—]18\s*[-–—]\s*\$6/i,/6[-–—]18 yrs\. old\s*[-–—]\s*\$3/i,/wheelchair/i,/groups of 10 or more/i,/600 I-30 East/i],
    [/at least 2 weeks in advance/i,/Research Library/i,/cannot leave the museum/i],
    [/Adults\s*[-–—]\s*\$10/i,/Senior\/Vet\/College Student\s*[-–—]\s*\$8/i,/College Students\s*[-–—]\s*\$6/i,/Ages 12[-–—]18\s*[-–—]\s*\$6/i,/6[-–—]18 yrs\. old\s*[-–—]\s*\$3/i],
    [/approximately 1 hour/i,/Adults\s*[-–—]\s*\$10/i,/College Students\s*[-–—]\s*\$6/i],
  ],
};
const normalize=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/&#8211;|&ndash;/gi,"–").replace(/&#8212;|&mdash;/gi,"—").replace(/&amp;/gi,"&").replace(/\s+/g," ").trim();
const digest=b=>createHash("sha256").update(b).digest("hex");
function classify({url,status,contentType,bytes,check}){
  if(status!==200) return {state:"SOURCE_UNREACHABLE",detail:"HTTP "+status};
  if(bytes.length>3_000_000||!bytes.length) return {state:"SOURCE_UNREACHABLE",detail:"empty or oversized response"};
  if(typeof check==="string"){
    if(!/application\/pdf/i.test(contentType)||!bytes.subarray(0,5).equals(Buffer.from("%PDF-")))return {state:"SOURCE_UNREACHABLE",detail:"not the expected PDF"};
    const actual=digest(bytes);
    return actual===check?{state:"REVIEW_MARKERS_PRESENT",sha256:actual}:{state:"SOURCE_CHANGED_REVIEW_REQUIRED",sha256:actual,detail:"transcript bytes changed; review document, not automatic claim change"};
  }
  if(!/text\/html/i.test(contentType))return {state:"SOURCE_UNREACHABLE",detail:"not HTML"};
  const body=normalize(bytes.toString("utf8"));
  if(body.length<300||/captcha|verify you are human|access denied/i.test(body.slice(0,500)))return {state:"SOURCE_UNREACHABLE",detail:"blocked or incomplete response"};
  const missing=check.filter(r=>!r.test(body)).map(r=>r.source);
  return missing.length?{state:"SOURCE_CHANGED_REVIEW_REQUIRED",missing,sha256:digest(bytes)}:{state:"REVIEW_MARKERS_PRESENT",sha256:digest(bytes)};
}
const expectedUrls={"james-bowie-texas-alamo-life-legend":["https://www.tshaonline.org/handbook/entries/bowie-james","https://www.thealamo.org/remember/james-bowie","https://www.tsl.texas.gov/lobbyexhibits/homefortexashistory/artoftherevolution","https://www.tsl.texas.gov/sites/default/files/public/tslac/exhibits/homefortexashistory/TravisltrFeb13_transcript.pdf","https://www.tsl.texas.gov/treasures/republic/alamo/travis-full-text.html","https://collections.briscoecenter.org/repositories/2/resources/2048"],"audie-murphy-texas-war-hero-actor":["https://www.arlingtoncemetery.mil/Explore/Notable-Graves/Medal-of-Honor-Recipients/World-War-II-MoH-recipients/Audie-Murphy","https://www.tshaonline.org/handbook/entries/murphy-audie-leon","https://thc.texas.gov/blog/doris-dwight","https://www.govinfo.gov/content/pkg/CREC-2024-01-11/html/CREC-2024-01-11-pt1-PgE26-4.htm","https://cottonmuseum.com/visit/","https://cottonmuseum.com/education/","https://cottonmuseum.com/","https://cottonmuseum.com/faq/"]};
const rows=Object.entries(sourceChecks).flatMap(([slug,checks])=>{
  assert.equal(registry[slug].length,checks.length,"Source watch must cover every exact source for "+slug);
  assert.deepEqual(registry[slug].map(row=>row.url),expectedUrls[slug],"Source URL order changed; review exact markers before updating watch");
  return registry[slug].map((row,i)=>({slug,url:row.url,check:checks[i]}));
});
assert.equal(rows.length,14);
assert.equal(new Set(rows.map(row=>row.url)).size,14);
assert.equal(rows.filter(row=>row.url.endsWith("/exhibits/homefortexashistory/TravisltrFeb13_transcript.pdf")).length,1);
assert.ok(!rows.some(row=>row.url.includes("/ref/workshops/")));
if(process.argv.includes("--self-test")){
  const uri={url:"https://example.org/example",status:200,contentType:"text/html",bytes:Buffer.from("<h1>Adults</h1><p>$10</p>"+"<p>Additional source content</p>".repeat(30)),check:[/Adults\s*\$10/]};
  assert.equal(classify(uri).state,"REVIEW_MARKERS_PRESENT");
  assert.equal(classify({...uri,status:406}).state,"SOURCE_UNREACHABLE");
  assert.equal(classify({...uri,bytes:Buffer.from("Access denied"+"n".repeat(500))}).state,"SOURCE_UNREACHABLE");
  assert.equal(classify({...uri,check:[/Adults\s*\$12/]}).state,"SOURCE_CHANGED_REVIEW_REQUIRED");
  const pdf=Buffer.from("%PDF-1.6 immutable document");
  assert.equal(classify({...uri,contentType:"application/pdf",bytes:pdf,check:digest(pdf)}).state,"REVIEW_MARKERS_PRESENT");
  assert.equal(classify({...uri,contentType:"application/pdf",bytes:pdf,check:"f".repeat(64)}).state,"SOURCE_CHANGED_REVIEW_REQUIRED");
  console.log("Exact 14 official source rows and six deterministic source-state controls passed; no remote requests.");
}else{
  let failed=0;
  for(const row of rows){
    try{
      const response=await fetch(row.url,{redirect:"manual",signal:AbortSignal.timeout(20_000),headers:{"user-agent":"TexasDefinedEditorialSourceWatch/1.0",accept:"text/html,application/pdf;q=0.9"}});
      // Do not follow an unknown redirect or unbounded payload. Escalate source URL drift for research.
      let bytes=Buffer.alloc(0);
      if(response.status===200){
        const reader=response.body?.getReader();
        const chunks=[];let size=0;
        if(reader){while(true){const next=await reader.read();if(next.done)break;size+=next.value.length;if(size>3_000_000){await reader.cancel();break;}chunks.push(next.value);}bytes=size>3_000_000?Buffer.alloc(0):Buffer.concat(chunks);}
      }
      const result=classify({url:row.url,status:response.status,contentType:response.headers.get("content-type")??"",bytes,check:row.check});
      console.log(JSON.stringify({slug:row.slug,url:row.url,...result}));
      if(result.state!=="REVIEW_MARKERS_PRESENT"){failed++; console.error("::warning title=Original-value source needs review::"+row.slug+" "+row.url+" "+result.state);}
    }catch(error){failed++; console.error("::warning title=Original-value source unavailable::"+row.slug+" "+row.url+" "+String(error));}
  }
  if(failed)throw Error(failed+" exact source checks need editorial research; no index, date or claim changes were made.");
  console.log("All 14 exact source review markers present; this is a drift check, not full factual certification.");
}