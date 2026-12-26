import { sourceEvidence } from "./refresh-texas-flag-sources.mjs";
import { readCiscoUntOcr, UNT_READER, UNT_ANCHORS } from "./cisco-unt-ocr-source.mjs";
import { mkdir,readFile,writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const state="ops/editorial/cisco-history-source-state.json", proposal="ops/editorial/cisco-history-refresh-proposal.md";
const watched=[
 {id:"marker",url:"https://atlas.thc.texas.gov/Details/5133001782",anchors:["708 Avenue D","5133001782","1967"],sections:"Where to find the historic landmark"},
 {id:"cisco-history",url:"https://www.tshaonline.org/handbook/entries/cisco-tx",anchors:["Red Gap","railroad","oil boom"],sections:"Why this railroad town mattered"},
 {id:"handbook",url:"https://www.tshaonline.org/handbook/entries/santa-claus-bank-robbery",anchors:["Cisco","Bedford","Carmichael"],sections:"Remember the people, not the spectacle"},
 {id:"prison-archive",url:"https://www.tsl.texas.gov/exhibits/prisons/inquiry/henry_helms_sep6_1929_1.html",anchors:["Henry Helms","Cisco","1929"],sections:"The aftermath belongs to legal history"},
 {id:"newspaper",url:UNT_READER,anchors:UNT_ANCHORS,fetchMode:"unt-iiif",sections:"How to work with the original archive"},
 {id:"district",url:"https://npgallery.nps.gov/AssetDetail/NRIS/84000334",anchors:["Cisco Historic District","84000334"],sections:"Where to find the historic landmark"},
 {id:"photo-rights",url:"https://commons.wikimedia.org/wiki/File:Downtown_Cisco_1.jpg",anchors:["Downtown Cisco 1.jpg","Renelibrary","CC BY-SA 4.0"],sections:"2015 streetscape, exact creator and license"},
 {id:"hilton-operator",url:"https://www.conradhiltoncenter.com/",anchors:["309 Conrad Hilton Blvd.","(254) 442-2537"],sections:"Conrad Hilton Center operator contact and visitor access"},
 {id:"hilton-chamber",url:"https://ciscochamberofcommerce.com/cisco-museums/",anchors:["Conrad Hilton Museum","309 Conrad Hilton","254-442-2537"],sections:"Conflicting published museum schedule; verify operator before change"},
 {id:"hilton-state",url:"https://atlas.thc.texas.gov/Details/4200000722",anchors:["Conrad Hilton Center and Museum","4200000722","Hours and Admission"],sections:"Conflicting published museum schedule; verify operator before change"}
];
function compare(previous,checks){assert.equal(new Set(checks.map(x=>x.id)).size,checks.length);return checks.filter(x=>previous.find(p=>p.id===x.id)?.hash!==x.hash);}
if(process.argv.includes("--self-test")){
 const body="<main>"+"Historic landmark and civic records. ".repeat(25)+"708 Avenue D 5133001782 1967</main>";
 const e=sourceEvidence(body,watched[0].anchors);assert.match(e.hash,/^[a-f0-9]{64}$/);assert.throws(()=>sourceEvidence(body.replace("1967","missing"),watched[0].anchors));assert.throws(()=>sourceEvidence("short",watched[0].anchors));
 const row={id:"marker",hash:e.hash};assert.equal(compare([row],[row]).length,0);assert.equal(compare([], [row]).length,1);assert.equal(compare([row],[{...row,hash:"changed"}]).length,1);assert.throws(()=>compare([], [row,row]));console.log("Cisco source monitor: seven controls passed");process.exit(0);
}
let old={schemaVersion:1,sources:[]};
try{old=JSON.parse(await readFile(state,"utf8"));}catch(e){if(e.code!=="ENOENT")throw e;}
assert.equal(old.schemaVersion,1);assert.ok(Array.isArray(old.sources));
const checks=[],failures=[];for(const item of watched){
 try{
  if(item.fetchMode==="unt-iiif"){
   const e=await readCiscoUntOcr();checks.push({id:item.id,url:item.url,hash:e.hash,sections:item.sections,archive:e});continue;
  }
  const r=await fetch(item.url,{headers:{"User-Agent":"TexasDefined-Source-Monitor/1.0 (+https://texasdefined.com/editorial-policy)"},signal:AbortSignal.timeout(25000)});
  if(!r.ok)throw Error("HTTP "+r.status);
  const e=sourceEvidence(await r.text(),item.anchors);checks.push({id:item.id,url:item.url,hash:e.hash,sections:item.sections});
 }catch(error){failures.push({id:item.id,url:item.url,error:String(error).slice(0,250)});}
}
const changes=compare(old.sources,checks);await mkdir("artifacts/cisco-source",{recursive:true});await writeFile("artifacts/cisco-source/report.json",JSON.stringify({checkedAt:new Date().toISOString(),checks,failures,changed:changes.map(x=>x.id)},null,2)+"\n");
if(failures.length)throw Error("Cisco source observation incomplete: "+failures.map(x=>x.id+" "+x.error).join("; "));
if(changes.length){
 await writeFile(state,JSON.stringify({schemaVersion:1,sources:checks.map(({id,url,hash})=>({id,url,hash}))},null,2)+"\n");
 await writeFile(proposal,["# Cisco historical authority source refresh","","Monitored contextual fingerprints changed or were initialized. A drift is not a factual change.","",...changes.map(x=>"- "+x.url+" — review "+x.sections),"","Research the complete original record, cross-check material changes against independent sources, correct affected copy and reciprocal links in a protected separate PR, and repeat native and signed browser acceptance. Do not restamp the article on a routine source check. Do not turn historical violence into an operational narrative. No automatic reader-content edits were made."].join("\n")+"\n");
}
