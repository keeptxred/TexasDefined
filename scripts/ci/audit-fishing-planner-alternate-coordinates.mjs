/**
 * Bounded first-party review of the ten alternate official-source map points.
 * Drift is review-needed; no automated source dates or coordinates are changed.
 * Run: node scripts/ci/audit-fishing-planner-alternate-coordinates.mjs [--plan]
 */
import fs from "node:fs";
import path from "node:path";
import {gnisQueryForSummary,inspectGnisPoint} from "./fishing-gnis-coordinate-source.mjs";
import {usgsQueryForMonitoringPage,inspectUsgsMonitoringPoint} from "./fishing-usgs-coordinate-source.mjs";
import {wqpQueryForStationPage,inspectWqpPoint} from "./fishing-wqp-coordinate-source.mjs";

const file = "src/data/fishing/planner-official-coordinate-fallbacks.json";
const registry = JSON.parse(fs.readFileSync(file, "utf8"));
const records = Object.entries(registry);
const plan = process.argv.includes("--plan");
const smoke=process.argv.includes("--smoke");
const errors = [];
const checks = [];
const allowedSources = /^https:\/\/(?:waterdata\.usgs\.gov\/monitoring-location\/|www\.waterqualitydata\.us\/provider\/STORET\/TCEQMAIN\/|tpwd\.texas\.gov\/|edits\.nationalmap\.gov\/apps\/gaz-domestic\/public\/summary\/)/;
if (records.length !== 10) errors.push("Ten official fallback records expected; no silent deletion allowed");
for (const [slug, record] of records) {
  if (!/^[a-z0-9-]+$/.test(slug)
    || !record.sourceName || !record.sourceNeedle || !record.pointType
    || !allowedSources.test(record.sourceUrl)
    || !Number.isFinite(record.lat) || !Number.isFinite(record.lng)
    || record.lat < 25 || record.lat > 37 || record.lng < -107 || record.lng > -93
    || !/^20\d\d-\d\d-\d\d$/.test(record.reviewedAt)) {
    errors.push(slug + ": no valid reviewed primary-source record");
  }
}
const clean = (html) => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]*>/g, " ")
  .replace(/&(?:nbsp|amp|quot|#39);/gi, " ")
  .replace(/\s+/g, " ").trim();

async function fetchVerified(url, redirect = "follow"){
 let last;for(let attempt=1;attempt<=2;attempt++){
  try{const r=await fetch(url,{headers:{"User-Agent":"TexasDefinedFishingMapSources/1.0 (+https://texasdefined.com/fishing/plan)"},signal:AbortSignal.timeout(14000),redirect});
   if(!r.ok){const retryable=r.status===429||r.status>=500;await r.body?.cancel();const err=new Error("HTTP "+r.status);if(!retryable)throw Object.assign(err,{noRetry:true});throw err;}return r;
  }catch(err){last=err;if(attempt===2||err?.noRetry)break;await new Promise(resolve=>setTimeout(resolve,350));}
 }throw last;
}
async function review([slug,record]){
 const gnis=gnisQueryForSummary(record.sourceUrl);
 const usgs=usgsQueryForMonitoringPage(record.sourceUrl);
 const wqp=wqpQueryForStationPage(record.sourceUrl);
 const verificationUrl=gnis?.queryUrl||usgs?.queryUrl||wqp?.queryUrl||record.sourceUrl;
 try{
  if (record.sourceUrl.startsWith("https://www.waterqualitydata.us/") && !wqp) throw new Error("unapproved official WQP station URL");
  const response=await fetchVerified(verificationUrl, wqp ? "error" : "follow");
  if(gnis){
   const result=inspectGnisPoint(await response.json(),gnis.sourceId,record);
   checks.push({slug,url:record.sourceUrl,verificationUrl:gnis.queryUrl,status:response.status,...result});
   if(result.issue)errors.push(slug+": "+result.issue+"; inspect source before changing a lake pin");
   return;
  }
  if(usgs){
   const result=inspectUsgsMonitoringPoint(await response.json(),usgs.sourceId,record);
   checks.push({slug,url:record.sourceUrl,verificationUrl:usgs.queryUrl,status:response.status,...result});
   if(result.issue)errors.push(slug+": "+result.issue+"; inspect source before changing a lake pin");
   return;
  }
  if(wqp){
   const result=inspectWqpPoint(await response.json(),wqp.sourceId,record);
   checks.push({slug,url:record.sourceUrl,verificationUrl,status:response.status,...result});
   if(result.issue)errors.push(slug+": "+result.issue+"; inspect source before changing a lake pin");
   return;
  }
  const text=clean((await response.text()).slice(0,1_000_000)).toLowerCase();
  const nameMatched=text.includes(record.sourceNeedle.toLowerCase());
  const latMatched=text.includes(String(record.lat)),lngMatched=text.includes(String(record.lng));
  checks.push({slug,url:record.sourceUrl,status:response.status,nameMatched,latMatched,lngMatched});
  if(!nameMatched||!latMatched||!lngMatched)errors.push(slug+": official source name or published coordinate has drifted; inspect before changing a map pin");
 }catch(error){
  checks.push({slug,url:record.sourceUrl,verificationUrl,error:String(error?.message??error)});
  errors.push(slug+": primary-source fetch failed; preserve existing reviewed point until investigated");
 }
}

if (!plan && errors.length === 0) {
  const scoped=smoke?records.filter(([,r])=>Boolean(gnisQueryForSummary(r.sourceUrl)||usgsQueryForMonitoringPage(r.sourceUrl))):records;
  const concurrency = 3;
  for (let i = 0; i < scoped.length; i += concurrency) {
    await Promise.all(scoped.slice(i, i + concurrency).map(review));
  }
}

const report = {
  checkedAt: new Date().toISOString(),
  plan,
  smoke,
  records: records.length,
  checked: checks.length,
  errors,
  checks,
  policy: "Source drift or provider downtime does not authorize guessing reservoir positions, restamping verification dates or removing a source-backed lake pin.",
};
fs.mkdirSync(".artifacts", { recursive: true });
fs.writeFileSync(path.join(".artifacts", "fishing-planner-official-coordinate-review.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ checkedAt: report.checkedAt, plan, records: report.records, checked: report.checked, errors }, null, 2));
if (errors.length) process.exitCode = 1;
