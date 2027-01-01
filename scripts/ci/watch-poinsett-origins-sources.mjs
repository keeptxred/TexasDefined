import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
export const page="/article/texas-before-united-states-how-texas-began";
export const witnesses=[
 {url:"https://www.tshaonline.org/handbook/entries/poinsett-joel-roberts", markers:["In 1827","a million dollars","did not permit him to press this offer","did not get to present","$5 million"]},
 {url:"https://history.state.gov/departmenthistory/people/poinsett-joel-roberts",markers:["Joel Roberts Poinsett","October 17, 1829","January 3, 1830"]},
];
export const documentaryReference="https://tile.loc.gov/storage-services/public/gdcmassbookdig/worksofhenryclay03clay/worksofhenryclay03clay.pdf#page=36";
export function quarterlyDue(day){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||new Date(day).toISOString().slice(0,10)!==day)throw Error("Invalid date");
 const d=new Date(day);
 return [0,3,6,9].includes(d.getUTCMonth())&&d.getUTCDay()===5&&d.getUTCDate()<=7;
}
function visible(html){return html.replace(/<([a-z][a-z0-9]*)\b(?=[^>]*(?:\shidden(?=[\s=>])|aria-hidden\s*=\s*["\']true["\']|style\s*=\s*["\'][^"\']*(?:display\s*:\s*none|visibility\s*:\s*hidden)))[^>]*>[\s\S]*?<\/\1\s*>/gi," ").replace(/<!--[^]*?-->/g," ").replace(/<(script|style|template|noscript|nav|footer)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/\s+/g," ").trim();}
async function observe(row,fetcher){
 try{
  const res=await fetcher(row.url,{redirect:"manual",signal:AbortSignal.timeout(10000),headers:{Accept:"text/html"}});
  if(!res.ok||res.url!==row.url||!/text\/html/i.test(res.headers.get("content-type")??"")||!res.body)return {url:row.url,state:"unavailable"};
  const reader=res.body.getReader(),decoder=new TextDecoder();let bytes=0,html="";
  try{while(true){const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>850000)throw Error("bound");html+=decoder.decode(value,{stream:true});}html+=decoder.decode();}finally{await reader.cancel().catch(()=>{});}
  const body=visible(html), missing=row.markers.filter(x=>!body.toLowerCase().includes(x.toLowerCase()));
  if(body.length<160||/captcha|verify you are human|access denied/i.test(body.slice(0,250)))return {url:row.url,state:"unavailable"};
  return {url:row.url,state:missing.length?"witness-missing":"manual-claim-review-required",missing,digest:createHash("sha256").update(body).digest("hex")};
 }catch{return {url:row.url,state:"unavailable"};}
}
export async function review(day,fetcher=fetch){
 const due=quarterlyDue(day);
 const rows=due?await Promise.all(witnesses.map(r=>observe(r,fetcher))):[];
 return {version:1,page,day,due,requests:rows.length,rows,documentaryReference,factualReviewAdvanced:false,action:due?"Review exact source claims and Clay archival page 36; correct verified changes through the existing protected release. A witness is not an independent factual review.":"Quarterly source observation not due this week; existing 90-day owner assignment remains active, no date advancement."};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const output=process.argv[2];if(!output)throw Error("Missing exact evidence output");
 const r=await review(new Date().toISOString().slice(0,10));
 await writeFile(output,JSON.stringify(r,null,2)+"\n");
}
