import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { normalizedSourceFingerprint, reconcile } from "./monitor-operator-sources.mjs";

export const MAX_WEEKLY_SOURCES = 24;
export function inventory(parks, evidence) {
  const byUrl = new Map();
  for (const park of parks) {
    const feature = evidence[park.slug];
    for (const [url, checkedAt] of [[park.officialUrl,park.reviewedAt], ...park.visitorFaqs.map(faq => [faq.sourceUrl,park.reviewedAt]), ...(feature ? [[feature.source,feature.checkedAt]] : [])]) {
      if (!/^https:\/\//.test(url) || !/^\d{4}-\d{2}-\d{2}$/.test(checkedAt)) throw Error("Invalid waterpark source: "+park.slug);
      const row = byUrl.get(url) ?? {url,checkedAt,slugs:[]};
      if (checkedAt < row.checkedAt) row.checkedAt=checkedAt;
      if (!row.slugs.includes(park.slug)) row.slugs.push(park.slug);
      byUrl.set(url,row);
    }
  }
  return [...byUrl.values()].sort((a,b)=>a.url.localeCompare(b.url));
}
export function rotation(rows, cursor) {
  if (!rows.length || !Number.isInteger(cursor) || cursor<0) throw Error("Invalid waterpark source rotation");
  const start=cursor%rows.length;
  const length=Math.min(MAX_WEEKLY_SOURCES,rows.length-start);
  return {selected:rows.slice(start,start+length),nextCursor:(start+length)%rows.length};
}
export async function boundedFingerprint(url) {
  const response=await fetch(url,{headers:{Accept:"text/html,application/xhtml+xml,application/pdf"},signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw Error("HTTP "+response.status);
  if (new URL(response.url).protocol!=="https:") throw Error("Unsecure redirect");
  const type=response.headers.get("content-type")??"";
  const pdf=/application\/pdf/i.test(type);
  if (!pdf&&!/text\/html|application\/xhtml\+xml/i.test(type)) throw Error("Unexpected response type");
  const max=pdf?4_000_000:850_000;
  if (Number(response.headers.get("content-length"))>max || !response.body) {await response.body?.cancel();throw Error("Source too large or missing body");}
  const reader=response.body.getReader();const chunks=[];let size=0;
  try {for (;;) {const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Error("Source too large");}chunks.push(value);}} finally {reader.releaseLock();}
  if (!size) throw Error("Empty source");
  const body=Buffer.concat(chunks);
  if (pdf) {if (body.subarray(0,5).toString()!=="%PDF-") throw Error("Invalid PDF"); return createHash("sha256").update(body).digest("hex");}
  return normalizedSourceFingerprint(body.toString("utf8"));
}

async function main() {
  const args=Object.fromEntries(process.argv.slice(2).map(arg=>{const i=arg.indexOf("=");return [arg.slice(2,i),arg.slice(i+1)];}));
  const {texasWaterParks}=await import("../../../src/data/texas-water-parks.ts");
  const {WATER_PARK_FEATURE_EVIDENCE}=await import("../../../src/data/texas-water-park-features.ts");
  if (!args.output) throw Error("--output required");
  const rows=inventory(texasWaterParks,WATER_PARK_FEATURE_EVIDENCE);
  const previous=await readFile(args.baseline??"","utf8").then(JSON.parse).catch(error=>{if(error.code==="ENOENT")return {version:1,cursor:0,sources:{}};throw error;});
  if(previous.version!==1)throw Error("Unsupported waterpark monitor state");
  const {selected,nextCursor}=rotation(rows,previous.cursor);
  const asOf=new Date().toISOString().slice(0,10);
  const state={version:1,cursor:nextCursor,sources:{},reviewDue:rows.filter(row=>Date.parse(asOf)-Date.parse(row.checkedAt)>=90*86400000)};
  for(const row of rows)if(previous.sources[row.url])state.sources[row.url]=previous.sources[row.url];
  for(let i=0;i<selected.length;i+=4) await Promise.all(selected.slice(i,i+4).map(async row=>{
    const last=state.sources[row.url];
    try {
      const digest=await boundedFingerprint(row.url);
      const {value,event}=reconcile(last,row,digest,asOf);
      state.sources[row.url]={...value,lastFailure:null};
      if(event==="SOURCE_CHANGED")console.log("SOURCE_CHANGED "+row.url+" (waterparks #5065: "+row.slugs.join(", ")+")");
    } catch(error) {
      state.sources[row.url]={...last,lastFailure:String(error).slice(0,145)};
    }
  }));
  for(const row of rows){
    const entry=state.sources[row.url];
    if(entry?.lastFailure)console.log("SOURCE_UNAVAILABLE "+row.url+" (waterparks #5065: "+row.slugs.join(", ")+": "+entry.lastFailure+")");
    if(entry?.pendingReviewSince)console.log("SOURCE_REVIEW "+row.url+" (waterparks #5065: changed since "+entry.pendingReviewSince+"; verify and correct "+row.slugs.join(", ")+")");

  }
  if(state.reviewDue.length)console.log("SOURCE_REVIEW waterparks #5065: "+state.reviewDue.length+" distinct sources due for 90-day editorial review; exact URLs, dates and venue IDs in waterpark-operator-sources.json reviewDue.");
  await writeFile(args.output,JSON.stringify(state,null,2)+"\n");
  console.log("Waterpark #5065: "+selected.length+" bounded current source requests of "+rows.length+"; fingerprint coverage "+Object.values(state.sources).filter(row=>row.fingerprint).length+"; no automatic factual review date or index promotion.");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(err=>{console.error(err);process.exitCode=1;});
