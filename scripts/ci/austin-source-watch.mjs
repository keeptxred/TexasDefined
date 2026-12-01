import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

// The source watch is a change detector, not a substitute for editorial review.
// Record every source even when a provider blocks CI. Never automatically
// advance sourceCheckedAt, infer closure from HTTP 403 or discard other results.
export function normalizeAustinSource(html) {
 const named={nbsp:" ",amp:"&",quot:'"',apos:"'",rsquo:"’",lsquo:"‘",rdquo:"”",ldquo:"“",ndash:"–",mdash:"—"};
 return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ")
  .replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi,(match,value)=>{
   if(value[0]!=="#")return named[value.toLowerCase()]??match;
   const code=value[1]?.toLowerCase()==="x"?parseInt(value.slice(2),16):Number(value.slice(1));
   return Number.isInteger(code)&&code>=0&&code<=0x10ffff?String.fromCodePoint(code):match;
  }).replace(/\s+/g," ");
}
export async function collectAustinSourceEvidence(records,witnesses,{fetchImpl=fetch,now=new Date()}={}) {
 const registry=new Map();
 function add(url,slug,patterns=[]){
  if(!url)return;
  if(!registry.has(url))registry.set(url,{url,slugs:new Set(),patterns:[]});
  const entry=registry.get(url);entry.slugs.add(slug);entry.patterns.push(...patterns);
 }
 for(const r of records){
  for(const s of r.authorityGuide.sources)add(s.url,r.slug);
  for(const s of [...(r.visitorFaqs||[]),...(r.visitorFacts||[])])add(s.sourceUrl,r.slug);
 }
 for(const witness of witnesses)add(witness.url,witness.slug,witness.patterns);
 const entries=[...registry.values()],results=[];
 for(let i=0;i<entries.length;i+=3)await Promise.all(entries.slice(i,i+3).map(async entry=>{
  const row={url:entry.url,slugs:[...entry.slugs],witnesses:entry.patterns.map(String),missingWitnesses:[]};
  try{
   const response=await fetchImpl(entry.url,{headers:{"user-agent":"TexasDefined-AuthorityReview/1.0 (https://texasdefined.com/about)","cache-control":"no-cache"},signal:AbortSignal.timeout(25000)});
   row.httpStatus=response.status;row.finalUrl=response.url||entry.url;
   if(response.status!==200){
    row.outcome=[401,403,429].includes(response.status)?"manual-review-access-restricted":[404,410].includes(response.status)?"missing-source":"source-unavailable";
    await response.body?.cancel();
   }else if(entry.patterns.length){
    const visible=normalizeAustinSource(await response.text());
    row.missingWitnesses=entry.patterns.filter(p=>!p.test(visible)).map(String);
    row.outcome=row.missingWitnesses.length?"claim-review-required":"witnesses-present";
   }else{
    await response.body?.cancel();row.outcome="reachable-not-fact-verified";
   }
  }catch(e){row.outcome="source-unavailable";row.error=String(e);}
  results.push(row);
 }));
 results.sort((a,b)=>a.url.localeCompare(b.url));
 const unresolved=results.filter(x=>!["witnesses-present","reachable-not-fact-verified"].includes(x.outcome));
 return {observedAt:now.toISOString(),sourceCount:results.length,results,unresolved,policy:"Reachability and witnesses are change detection only. Access-restricted sources require independent editorial verification; no source date changes."};
}
export async function persistAustinSourceEvidence(path,report){
 await mkdir(dirname(path),{recursive:true});await writeFile(path,JSON.stringify(report,null,2)+"\n");
 console.log("AUSTIN_SOURCE_WATCH "+JSON.stringify({sourceCount:report.sourceCount,unresolved:report.unresolved}));
}
