#!/usr/bin/env node
// Narrow deterministic operator remediation. Unknown/date/venue/access drift stays queued, never guessed.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {allowedByRobots} from './audit-chamber-event-sources.mjs';
const FILE='src/data/events/bryan-first-friday-2027.server.ts';
const AGENT='TexasDefined-Events-Research/1.0 (+https://texasdefined.com/about)';
const limits={maxBytes:1000000,timeout:18000};
export const exactSources={
 'bryan-station-36-christmas-eve-dinner:2026-12-24':{name:'Christmas Eve Dinner',address:'120 S. Main St.',url:'https://www.lasalle-hotel.com/upcoming-events'},
 'bryan-nye-bar-crawl:2026-12-31':{name:'Tie-ing Up The Year: A Downtown Bryan Bar Crawl',address:'105 South Main Street',url:'https://www.eventbrite.com/e/tie-ing-up-the-year-a-downtown-bryan-bar-crawl-tickets-2006751216910'},
 'bryan-messina-hof-john-15-pruning:2027-01-10':{name:'John 15 Pruning Experience: Faith, Fellowship, & Reflection in the Vineyard',address:'4545 Old Reliance Road',url:'https://messinahof.com/events/john-15-pruning-experience/'},
 'bryan-messina-hof-john-15-pruning:2027-01-15':{name:'John 15 Pruning Experience: Faith, Fellowship, & Reflection in the Vineyard',address:'4545 Old Reliance Road',url:'https://messinahof.com/events/john-15-pruning-experience/var/ri-1.l-L1/'},
 'bryan-messina-hof-john-15-pruning:2027-01-17':{name:'John 15 Pruning Experience: Faith, Fellowship, & Reflection in the Vineyard',address:'4545 Old Reliance Road',url:'https://messinahof.com/events/john-15-pruning-experience/var/ri-2.l-L1/'},
 'bryan-kimbell-hometown-sessions-grider:2027-01-10':{name:'Hometown Sessions with Josh & Kristi Grider — The Kimbell',visibleName:'Hometown Sessions with Josh & Kristi Grider',address:'607 North Main Street',url:'https://www.thekimbell.com/calendar-1/hometown-sessions-with-josh-kristi-grider'}
};
const norm=s=>String(s??'').replace(/&amp;/gi,'&').replace(/&nbsp;|&#160;/gi,' ').replace(/\s+/g,' ').trim().toLowerCase();
const text=h=>String(h??'').replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]+>/g,' ');
const localDate=s=>{const m=String(s??'').match(/^(20\d\d)-(\d{1,2})-(\d{1,2})T(\d{1,2}):(\d\d)(?::\d\d)?(?:-0?6:?00|-0?5:?00)$/);if(!m)return null;return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0')+'T'+m[4].padStart(2,'0')+':'+m[5];};
const time24=s=>{const m=String(s).match(/^(\d{1,2}):(\d\d) (AM|PM)$/);return m?String(Number(m[1])%12+(m[3]==='PM'?12:0)).padStart(2,'0')+':'+m[2]:null;};
function extract(html){const out=[];const walk=v=>{if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object'){if(['Event','SocialEvent','MusicEvent'].includes(v['@type']))out.push(v);if(v['@graph'])walk(v['@graph']);}};for(const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){try{walk(JSON.parse(m[1]));}catch{}}return out;}
export function evaluate(row,html,source){
 const key=row.slug+':'+row.startDate, pin=exactSources[key];
 if(!pin||source!==pin.url)return {state:'review',reason:'source identity mismatch'};
 const events=extract(html), matches=events.filter(e=>norm(e.name)===norm(pin.name));
 if(matches.length!==1)return {state:'review',reason:'missing/duplicate exact event'};
 const e=matches[0], main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1], visible=norm(text(main));
 if(!main||!visible.includes(norm(pin.visibleName??pin.name)))return {state:'review',reason:'exact event title not visible in main'};
 const addr=norm(typeof e.location?.address==='string'?e.location.address:e.location?.address?.streetAddress);
 if(!addr.includes(norm(pin.address))||!visible.includes(norm(pin.address)))return {state:'review',reason:'venue not independently confirmed'};
 if(e.url&&e.url!==pin.url)return {state:'review',reason:'canonical event URL drift'};
 if(localDate(e.startDate)!==row.startDate+'T'+time24(row.startTime)||localDate(e.endDate)!==(row.endDate??row.startDate)+'T'+time24(row.endTime))return {state:'review',reason:'date/time drift: exact edition needs editorial confirmation'};
 if(e.eventStatus==='https://schema.org/EventCancelled'){
  if(events.length!==1)return {state:'review',reason:'multiple structured events prevent unique cancellation proof'};
  if(!main||!/\bthis event (?:has been|is) cancel(?:led|ed)\b/.test(norm(text(main))))return {state:'review',reason:'cancellation not visible'};
  return {state:'cancelled',reason:'exact structured EventCancelled and visible explicit cancellation in matching edition'};
 }
 if(row.status==='cancelled')return {state:'review',reason:'reinstatement requires editorial review'};
 if(e.eventStatus&&e.eventStatus!=='https://schema.org/EventScheduled')return {state:'review',reason:'non-scheduled status requires editorial review'};
 return {state:'unchanged'};
}
export function reconcile(source,observations,date){
 const match=source.match(/const operatorRecords: TexasEventRecord\[\] = (\[[\s\S]*?\]);/);
 if(!match)throw Error('missing operator record literal');
 const rows=JSON.parse(match[1]);let changed=0;
 const updated=rows.map(row=>{const outcome=observations[row.slug+':'+row.startDate];if(outcome?.state!=='cancelled'||row.status!=='scheduled')return row;changed++;return {...row,status:'cancelled',summary:row.summary+' The organizer explicitly cancelled this dated occurrence.',lastVerifiedAt:date,lastUpdatedAt:date};});
 return {changed,content:changed?source.replace(match[1],JSON.stringify(updated,null,2)):source};
}
async function bounded(response,max=limits.maxBytes){const reader=response.body?.getReader();if(!reader)throw Error('empty body');const decoder=new TextDecoder();let n=0,s='';try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>max)throw Error('size limit');s+=decoder.decode(value,{stream:true});}return s+decoder.decode();}finally{await reader.cancel().catch(()=>{});}}
async function main(){const source=readFileSync(FILE,'utf8'), rows=JSON.parse(source.match(/const operatorRecords: TexasEventRecord\[\] = (\[[\s\S]*?\]);/)[1]), observed={},robots=new Map();const date=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const get=url=>fetch(url,{redirect:'manual',signal:AbortSignal.timeout(limits.timeout),headers:{'User-Agent':AGENT,Accept:'text/html,text/plain'}});for(const row of rows){const key=row.slug+':'+row.startDate,pin=exactSources[key];if(!pin||(row.endDate??row.startDate)<date)continue;try{const u=new URL(pin.url);if(!robots.has(u.origin)){const r=await get(u.origin+'/robots.txt');if(!r.ok&&![404,410].includes(r.status))throw Error('robots unavailable');robots.set(u.origin,r.ok?await bounded(r,300000):'');}if(!allowedByRobots(robots.get(u.origin),u.pathname+u.search))throw Error('robots disallowed');const r=await get(pin.url);if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error('source unavailable');observed[key]={...evaluate(row,await bounded(r),pin.url),sourceUrl:pin.url};}catch(e){observed[key]={state:'review',reason:String(e.message).slice(0,150),sourceUrl:pin.url};}}const result=reconcile(source,observed,date);if(result.changed&&process.argv.includes('--write'))writeFileSync(FILE,result.content);console.log(JSON.stringify({checkedAt:date,changed:result.changed,observations:observed}));}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
