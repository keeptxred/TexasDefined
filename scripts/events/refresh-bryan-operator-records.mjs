#!/usr/bin/env node
// Narrow deterministic operator remediation. Unknown/date/venue/access drift stays queued, never guessed.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {allowedByRobots} from './audit-chamber-event-sources.mjs';
const FILE='src/data/events/bryan-first-friday-2027.server.ts';
const AGENT='TexasDefined-Events-Research/1.0 (+https://texasdefined.com/about)';
const limits={maxBytes:1000000,timeout:18000};
export const exactSources={
 'bryan-owl-trivia:2026-12-22':{"name":"Trivia Night at The Owl","address":"315 South Main Street","url":"https://www.theowlbcs.com/","editionUrl":"https://www.destinationbryan.com/events/trivia-night-at-the-owl-2/"},
 'bryan-owl-trivia:2026-12-29':{"name":"Trivia Night at The Owl","address":"315 South Main Street","url":"https://www.theowlbcs.com/","editionUrl":"https://www.destinationbryan.com/events/trivia-night-at-the-owl-2/"},
 'bryan-owl-trivia:2027-01-05':{"name":"Trivia Night at The Owl","address":"315 South Main Street","url":"https://www.theowlbcs.com/","editionUrl":"https://www.destinationbryan.com/events/trivia-night-at-the-owl-2/"},
 'bryan-owl-trivia:2027-01-12':{"name":"Trivia Night at The Owl","address":"315 South Main Street","url":"https://www.theowlbcs.com/","editionUrl":"https://www.destinationbryan.com/events/trivia-night-at-the-owl-2/"},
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
// EventON emits no <main>, a one-element Place array, and slashless repeat URLs.
// Recognize only these pinned Messina Hof editions; never auto-cancel via this adapter.
function evaluateMessina(row,html,e,pin,events){
 const review=reason=>({state:'review',reason});
 if(events.length!==1||e.eventStatus!=='https://schema.org/EventScheduled'||row.status!=='scheduled')return review('Messina Hof exact status needs editorial review');
 const repeat={'2027-01-10':'0','2027-01-15':'1','2027-01-17':'2'}[row.startDate];
 if(!repeat||e['@id']!=='event_44862_'+repeat)return review('Messina Hof exact event identity drift');
 if(typeof e.url!=='string'||e.url.replace(/\/$/,'')!==pin.url.replace(/\/$/,''))return review('canonical event URL drift');
 const loc=e.location;
 if(!Array.isArray(loc)||loc.length!==1||loc[0]['@type']!=='Place'||norm(loc[0].name)!=='messina hof estate winery'||norm(loc[0].address?.streetAddress)!==norm(pin.address+', Bryan, TX 77808'))return review('venue not independently confirmed');
 if(localDate(e.startDate)!==row.startDate+'T'+time24(row.startTime)||localDate(e.endDate)!==row.startDate+'T'+time24(row.endTime))return review('date/time drift: exact edition needs editorial confirmation');
 // All three visible markers must be unique, in the EventON title/header and immediately adjacent open description, never the page body or metadata.
 const visibleHtml=html.replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
 const sections=[...visibleHtml.matchAll(/<p class=["']desc_trig_outter["'][^>]*>([\s\S]*?)<\/p>\s*<div class=["']event_description evcal_eventcard open["'] style=["']display:block["']>([\s\S]*?)<p class=["']evo_location_address evodfxi evogap10["']>([^<]*)<a\b/gi)];
 if(sections.length!==1)return review('Messina Hof visible EventON card missing or ambiguous');
 const [,header,body,address]=sections[0];
 const titles=[...header.matchAll(/<span class=["']evoet_title evcal_desc2 evcal_event_title["'] itemprop=["']name["']>([^<]*)<\/span>/gi)];
 const times=[...body.matchAll(/<span class=["']evo_eventcard_time_t["']>([^<]*)<\/span>/gi)];
 const expected='January '+Number(row.startDate.slice(-2))+', 2027 '+row.startTime+' – '+row.endTime;
 if(titles.length!==1||norm(titles[0][1])!==norm(pin.name)||times.length!==1||norm(times[0][1].replace(/&#8211;|&ndash;/g,'–'))!==norm(expected)||norm(address)!==norm(pin.address+', Bryan, TX 77808'))return review('Messina Hof visible title/date/time/address mismatch');
 // No cancellation/reinstatement is inferred from EventON: even visible cancellation language is an exception.
 if(/\b(cancelled|canceled|postponed|rescheduled)\b/i.test(text(header+body)))return review('Messina Hof visible status needs editorial review');
 return {state:'unchanged'};
}
// The Owl publishes a standing schedule; Destination Bryan lists individual dates.
// Both must agree. A missing date or changed access/venue/time is queued, not cancelled or rolled over.
export function evaluateOwl(row,operatorHtml,editionHtml,source,editionSource){
 const pin=exactSources[row.slug+':'+row.startDate];
 const review=reason=>({state:'review',reason});
 if(!pin||row.slug!=='bryan-owl-trivia'||source!==pin.url||editionSource!==pin.editionUrl||row.status!=='scheduled')return review('Owl exact source/status mismatch');
 if(row.startTime!=='8:00 PM'||row.endTime!=='10:00 PM'||row.endDate)return review('Owl committed time drift');
 const clean=h=>String(h??'').replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
 const a=clean(operatorHtml),b=clean(editionHtml);
 if([...a.matchAll(/<div class="highlight-text">\s*<div class="highlight-list-script">Trivia Night<\/div>\s*<div class="highlights-overline-lg">Every Tuesday 8-10 PM<\/div>\s*<\/div>/gi)].length!==1||!norm(text(a)).includes(norm(pin.address+', Bryan, Texas 77803')))return review('Owl standing operator schedule or venue drift');
 const title=[...b.matchAll(/<h1\b[^>]*>\s*Trivia Night at The Owl\s*<\/h1>/gi)];
 const heading=[...b.matchAll(/<[^>]+class="detail__subheading"[^>]*>\s*Tuesday, ([A-Za-z]+) (\d{1,2}), (20\d{2})\s*<br\s*\/?>([\s\S]*?)<\/(?:div|p|h2)>/gi)];
 const list=[...b.matchAll(/<h2 class="detail__dates-heading" id="recurringDates">Upcoming Dates<\/h2>([\s\S]*?)<ul[^>]*>([\s\S]*?)<\/ul>/gi)];
 if(title.length!==1||heading.length!==1||list.length!==1||!/8:00 PM\s*[–—-]\s*10:00 PM/i.test(text(heading[0][4]))||!norm(text(b)).includes('315 s main st. bryan, texas 77803')||!/<li>\s*<b>Admission<\/b>:\s*Free\s*<\/li>/i.test(b))return review('Owl dated source title/time/venue/access drift');
 const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const month=months.indexOf(heading[0][1]),day=Number(heading[0][2]),year=Number(heading[0][3]),anchor=new Date(Date.UTC(year,month,day));
 if(month<0||anchor.getUTCDay()!==2||anchor.getUTCDate()!==day||anchor.getUTCMonth()!==month)return review('Owl invalid dated anchor');
 const expected=new Date(row.startDate+'T00:00:00Z'),delta=(expected-anchor)/86400000;
 if(!Number.isInteger(delta)||delta<0||delta>31||expected.getUTCDay()!==2)return review('Owl dated edition outside explicit listing');
 const label='Tuesday, '+months[expected.getUTCMonth()]+' '+expected.getUTCDate();
 const dates=[...list[0][2].matchAll(/<li>\s*([^<]+?)\s*<\/li>/gi)].map(m=>m[1].trim());
 if(dates.filter(d=>d===label).length!==1||/\b(?:this event (?:has been|is) cancel(?:led|ed)|postponed|rescheduled)\b/i.test(text(b)))return review('Owl explicit date/status requires editorial review');
 return {state:'unchanged'};
}
export function evaluate(row,html,source){
 const key=row.slug+':'+row.startDate, pin=exactSources[key];
 if(pin?.editionUrl)return {state:'review',reason:'dual source required'};
 if(!pin||source!==pin.url)return {state:'review',reason:'source identity mismatch'};
 const events=extract(html), matches=events.filter(e=>norm(e.name)===norm(pin.name));
 if(matches.length!==1)return {state:'review',reason:'missing/duplicate exact event'};
 if(key.startsWith('bryan-messina-hof-john-15-pruning:'))return evaluateMessina(row,html,matches[0],pin,events);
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
async function main(){const source=readFileSync(FILE,'utf8'), rows=JSON.parse(source.match(/const operatorRecords: TexasEventRecord\[\] = (\[[\s\S]*?\]);/)[1]), observed={},robots=new Map();const date=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());const get=url=>fetch(url,{redirect:'manual',signal:AbortSignal.timeout(limits.timeout),headers:{'User-Agent':AGENT,Accept:'text/html,text/plain'}});for(const row of rows){const key=row.slug+':'+row.startDate,pin=exactSources[key];if(!pin||(row.endDate??row.startDate)<date)continue;try{const u=new URL(pin.url);if(!robots.has(u.origin)){const r=await get(u.origin+'/robots.txt');if(!r.ok&&![404,410].includes(r.status))throw Error('robots unavailable');robots.set(u.origin,r.ok?await bounded(r,300000):'');}if(!allowedByRobots(robots.get(u.origin),u.pathname+u.search))throw Error('robots disallowed');const r=await get(pin.url);if(!r.ok||!r.headers.get('content-type')?.includes('text/html'))throw Error('source unavailable');const html=await bounded(r);let outcome;if(pin.editionUrl){const v=new URL(pin.editionUrl);if(!robots.has(v.origin)){const rr=await get(v.origin+'/robots.txt');if(!rr.ok&&![404,410].includes(rr.status))throw Error('edition robots unavailable');robots.set(v.origin,rr.ok?await bounded(rr,300000):'');}if(!allowedByRobots(robots.get(v.origin),v.pathname+v.search))throw Error('edition robots disallowed');const er=await get(pin.editionUrl);if(!er.ok||!er.headers.get('content-type')?.includes('text/html'))throw Error('edition source unavailable');outcome=evaluateOwl(row,html,await bounded(er),pin.url,pin.editionUrl);}else outcome=evaluate(row,html,pin.url);observed[key]={...outcome,sourceUrl:pin.url,...(pin.editionUrl?{editionUrl:pin.editionUrl}:{})};}catch(e){observed[key]={state:'review',reason:String(e.message).slice(0,150),sourceUrl:pin.url};}}const result=reconcile(source,observed,date);if(result.changed&&process.argv.includes('--write'))writeFileSync(FILE,result.content);console.log(JSON.stringify({checkedAt:date,changed:result.changed,observations:observed}));}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
