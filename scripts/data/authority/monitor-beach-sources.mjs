import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {coastalPlaces} from '../../../src/data/coastal-places.ts';
import {inlandSwimmingBeaches} from '../../../src/data/inland-beach-authority.ts';

// Existing weekly destination authority owner; no AI, DB, paid service, or new workflow.
export const MAX_SOURCES=100, CONCURRENCY=8, MAX_BYTES=850_000, TIMEOUT_MS=10_000;
export const ISSUE_TITLE='Texas beach source refresh: no-paid editorial action queue';
const ISO=/^\d{4}-\d{2}-\d{2}$/;
const BODY_CAP=60_000;
const allowedUrl=url=>{ const u=new URL(url); if(u.protocol!=='https:' || u.username || u.password || u.port || !/^[a-z][a-z0-9.-]+\.(gov|mil|org|com)$/i.test(u.hostname)) throw Error('Unexpected curated HTTPS source');return u.href; };
export function beachRows(coast=coastalPlaces,inland=inlandSwimmingBeaches){
  const result=[...coast.map(x=>({page:'/destination/'+x.slug,checkedAt:x.sourceCheckedAt,urls:[x.sourceUrl],cadenceDays:30})),
    ...inland.map(x=>({page:'/explore/inland-beaches/'+x.slug,checkedAt:x.checkedAt,urls:[x.officialUrl,x.statusUrl].filter(Boolean),cadenceDays:30})),
    {page:'/destination/padre-balli-park-rv-area',checkedAt:'2026-12-28',urls:['https://www.nuecesbeachparks.com/padre-balli-park','https://www.corpuschristitx.gov/department-directory/parks-and-recreation/beaches/gulf-beaches/'],cadenceDays:30},
    {page:'/explore/landscapes/gulf-coast',checkedAt:'2026-12-30',urls:["https://tpwd.texas.gov/education/resources/texas-junior-naturalists/regions/gulf-coast","https://tpwd.texas.gov/fishing/sea-center-texas/flora-fauna-guide/texas-coastal-habitats-overview/","https://tpwd.texas.gov/state-parks/sea-rim/","https://tpwd.texas.gov/state-parks/sea-rim/map","https://tpwd.texas.gov/state-parks/galveston-island/","https://tpwd.texas.gov/state-parks/mustang-island/","https://www.nps.gov/pais/planyourvisit/basicinfo.htm","https://www.nps.gov/pais/planyourvisit/conditions.htm","https://www.nps.gov/pais/planyourvisit/fees.htm"],cadenceDays:30}];
  // Additional directly cited current-access policy sources, not map-photo downloads.
  const extra={
    '/destination/north-packery-beach':['https://www.corpuschristitx.gov/department-directory/parks-and-recreation/beaches/beach-parking-permits'],
    '/explore/inland-beaches/meadowmere-park-grapevine-lake-swimming-beach':['https://gograpevine.com/grapevine-activities/grapevinelake/boatramps/boat-ramp-status/'],
  };
  for(const r of result){r.urls=[...new Set([...r.urls,...(extra[r.page]||[])].map(allowedUrl))]; if(!ISO.test(r.checkedAt)||!r.urls.length)throw Error('Missing page/source editorial date: '+r.page);}
  if(new Set(result.map(x=>x.page)).size!==result.length)throw Error('Duplicate beach ownership');
  return result;
}
export function indexUrls(rows){const urls=[...new Set(rows.flatMap(x=>x.urls))].sort();if(urls.length>MAX_SOURCES)throw Error('Beach source budget exceeded: '+urls.length);return urls;}
export function fingerprint(url,html){
  // The federal status matrix uses icons for status; retain image attributes for
  // the exact Twin Bridges row, not irrelevant statewide date/banner changes.
  if(url==='https://corpslakes.erdc.dren.mil/visitors/status.cfm?state=TX'){
    const row=[...html.matchAll(/<tr\b[\s\S]*?<\/tr>/gi)].map(x=>x[0]).filter(x=>/TWIN BRIDGES DAY USE AREA/i.test(x));
    if(row.length!==1)throw Error('Exact Twin Bridges status row missing or ambiguous');
    html=row[0].replace(/<img\b[^>]*>/gi,tag=>' '+(tag.match(/\b(?:src|alt|title)=["'][^"']+["']/gi)||[]).join(' ')+' ');
  }
  const body=html.replace(/<!--[\s\S]*?-->/g,' ').replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ').trim();
  if(body.length<(url.includes('status.cfm?state=TX')?35:180))throw Error('Insufficient visible official content');
  return createHash('sha256').update(body).digest('hex');
}
export async function fetchSource(url,fetcher=fetch){
  const response=await fetcher(url,{headers:{Accept:'text/html,application/xhtml+xml'},redirect:'error',signal:AbortSignal.timeout(TIMEOUT_MS)});
  if(!response.ok || !/text\/html|application\/xhtml\+xml/i.test(response.headers.get('content-type')||''))throw Error('Unexpected HTTP source response '+response.status);
  if(!response.body)throw Error('Missing source body');
  if(Number(response.headers.get('content-length')||0)>MAX_BYTES){await response.body.cancel();throw Error('Source exceeds byte cap');}
  const reader=response.body.getReader(),decoder=new TextDecoder();let length=0,html='';
  try {for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>MAX_BYTES){await reader.cancel();throw Error('Source exceeds byte cap');}html+=decoder.decode(value,{stream:true});}html+=decoder.decode();}finally{reader.releaseLock();}
  return fingerprint(url,html);
}
export function reconcile(previous,digest,asOf){
  if(!previous?.fingerprint)return {fingerprint:digest,pendingSince:null,checked:asOf};
  return {fingerprint:digest,pendingSince:previous.fingerprint!==digest?asOf:previous.pendingSince||null,checked:asOf};
}
export function actionRows(rows,state,asOf){
  return rows.flatMap(r=>{if(r.checkedAt>asOf)throw Error('Future fact date: '+r.page);
    const overdue=(Date.parse(asOf)-Date.parse(r.checkedAt))/86400000>=r.cadenceDays;
    return r.urls.flatMap(url=>{const s=state[url];const reason=!s||s.error?'source unavailable':s.pendingSince&&s.pendingSince>=r.checkedAt?'changed source requires fact review':overdue?'dated editorial review due':null;
      return reason?[{page:r.page,url,reason,checkedAt:r.checkedAt,cadenceDays:r.cadenceDays}]:[];});
  });
}
export function issueBody(actions,asOf){
  const rows=actions.map(x=>'- '+x.page+' | '+x.url+' | '+x.reason+' | fact date '+x.checkedAt+' | review cadence: '+x.cadenceDays+' days');
  const body='## Scheduled beach editorial work\n\nAudit date: '+asOf+'\n\nEvery row is a precise canonical/source pair. Review actual access, hours, closures, parking, eligibility, and fees; amend only verified facts, preserve checked dates until actual review, keep staging and sitemap rules, then run native checks and verify signed live release. This queue uses the existing no-paid editorial operations lane; do not use paid AI, infer reopening from HTTP, or copy operator prose.\n\n'+rows.join('\n')+'\n';
  if(body.length>BODY_CAP)throw Error('Issue body exceeds bounded capacity');return body;
}
async function main(){
  const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split(/=(.*)/s).slice(0,2)));
  if(!args.baseline||!args.output||!args.issue)throw Error('Expected baseline, output and issue paths');
  const previous=await readFile(args.baseline,'utf8').then(JSON.parse).catch(e=>{if(e.code==='ENOENT')return {sources:{}};throw e;});
  if(previous.version&&previous.version!==1)throw Error('Unsupported source snapshot');
  const asOf=new Date().toISOString().slice(0,10), rows=beachRows(), urls=indexUrls(rows), state={};
  for(let i=0;i<urls.length;i+=CONCURRENCY)await Promise.all(urls.slice(i,i+CONCURRENCY).map(async url=>{
    const last=previous.sources?.[url];try{state[url]=reconcile(last,await fetchSource(url),asOf);}catch(e){state[url]={...(last||{}),error:String(e.message||e).slice(0,120)};}
  }));
  const actions=actionRows(rows,state,asOf);
  await writeFile(args.output,JSON.stringify({version:1,asOf,sources:state},null,2)+'\n');
  await writeFile(args.issue,actions.length?issueBody(actions,asOf):'');
  console.log('Beach source ownership: '+rows.length+' canonical pages, '+urls.length+' exact URLs, '+actions.length+' actionable pairs. HTTP comparison is not factual certification.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(e=>{console.error(e);process.exitCode=1;});
