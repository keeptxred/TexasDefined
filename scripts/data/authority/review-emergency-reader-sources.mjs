import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
export const route="/find-my-emergency-services";
export const refs=[
 ["https://www.911.gov/calling-911/",["street address","phone number","emergency"]],
 ["https://www.hhs.texas.gov/services/mental-health-substance-use/mental-health-crisis-services/988-suicide-crisis-lifeline",["call or text 988","crisis"]],
 ["https://poisonhelp.hrsa.gov/what-you-can-do",["1-800-222-1222","not breathing","911"]],
 ["https://www.hhs.texas.gov/services/safety/2-1-1-disaster-assistance",["2-1-1","life-threatening","9-1-1"]],
 ["https://www.csec.texas.gov/s/9-1-1-program?language=en_US&tabset-44a12=1",["regional planning commissions","contact the 9-1-1 authority"]],
 ["https://www.tdem.texas.gov/preparedness/preparedness-resources",["preparedness tips","evacuation routes","contact 211"]]
];
function visible(t){return t.replace(/<!--[^]*?-->/g," ").replace(/<([a-z][a-z0-9]*)\b(?=[^>]*(?:\shidden(?=[\s=>])|aria-hidden\s*=\s*["']true["']|style\s*=\s*["'][^"']*(?:display\s*:\s*none|visibility\s*:\s*hidden)))[^>]*>[\s\S]*?<\/\1\s*>/gi," ").replace(/<(script|style|template|noscript|nav|footer)\b[^>]*>[\s\S]*?<\/\1>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/[‑–—]/g,"-").replace(/\s+/g," ").trim().toLowerCase();}
export async function observe([url,marks],fetcher=fetch){
 try{const r=await fetcher(url,{redirect:"manual",signal:AbortSignal.timeout(10000),headers:{Accept:"text/html"}});
 if(!r.ok||r.url!==url||!/text\/html/i.test(r.headers.get("content-type")??"")||!r.body||+r.headers.get("content-length")>850000)return{url,state:"unavailable"};
 const reader=r.body.getReader(),decoder=new TextDecoder();let bytes=0,html="";
 try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>850000)throw Error("cap");html+=decoder.decode(value,{stream:true});}html+=decoder.decode();}finally{await reader.cancel().catch(()=>{});}
 const body=visible(html);if(body.length<100||/captcha|verify you are human|access denied/i.test(body.slice(0,250)))return{url,state:"unavailable"};
 return {url,state:marks.every(x=>body.includes(x))?"manual-claim-review-required":"witness-missing"};
 }catch{return {url,state:"unavailable"};}
}
export async function review(day,fetcher=fetch){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||new Date(day).toISOString().slice(0,10)!==day)throw Error("Invalid date");
 const due=new Date(day).getUTCDay()===2;const rows=due?await Promise.all(refs.map(r=>observe(r,fetcher))):[];
 return{version:1,route,day,due,requests:rows.length,rows,factualReviewAdvanced:false,reviewDue:Date.parse(day)-Date.parse('2027-01-01')>=31*86400000};
}
export function contracts(read=readFileSync){
 const s=read("src/components/relocation/RelocationServiceFinder.tsx","utf8"),seg=s.split("{kind === 'emergency' ? <section")[1]?.split("{savedAddresses.length")[0]??"";
 for(const mark of ["tel:911","tel:988","sms:988","tel:18002221222","tel:211","not live emergency routing","not establish emergency-service coverage","does not identify a responding agency","actual incident address","do not wait for symptoms","not a substitute for 911","published non-emergency contact","/find-my-county","/find-my-utilities"])if(!seg.includes(mark))throw Error("Reader marker missing "+mark);
 for(const [url] of refs)if(!seg.includes(url.replace("&","&amp;")))throw Error("Exact source missing "+url);
 const fallback=read("src/components/relocation/LazyRelocationServiceFinder.tsx","utf8"),page=read("src/routes/find-my-emergency-services.tsx","utf8");
 if(!fallback.includes('kind === "emergency"')||!fallback.includes('href="tel:911"')||!fallback.includes("Do not wait for this tool.")||!page.includes("robots:'noindex, follow'"))throw Error("Hold or emergency fallback invariant");
 if(!s.includes("Find non-emergency community services"))throw Error("Misleading referral heading");
 if(seg.includes("encodeURIComponent")||seg.includes("fetch(")||!s.includes("TexasDefined does not place the address in the link or URL."))throw Error("Privacy invariant");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 contracts();const r=await review(new Date().toISOString().slice(0,10));mkdirSync(".artifacts",{recursive:true});writeFileSync(".artifacts/emergency-reader-source-review.json",JSON.stringify(r,null,2)+"\n");
 if(r.due&&(r.reviewDue||r.rows.some(x=>x.state!=="manual-claim-review-required")))process.exitCode=1;
}
