#!/usr/bin/env node
// Quarterly original city source changes, never a whole-file or index writer.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export const FILE='src/data/frisco-mckinney-city-authority-profiles.ts';
export const SOURCES=Object.freeze({
 'frisco-schools':'https://www.friscotexas.gov/870/New-Resident-Guide',
 'frisco-transit':'https://www.friscotexas.gov/1078/Transit',
 'frisco-parks':'https://www.friscotexas.gov/522/Parks-Trails',
 'frisco-downtown':'https://www.friscotexas.gov/1599/Downtown-Redevelopment',
 'frisco-gis':'https://www.friscotexas.gov/168/GIS',
 'mckinney-transit':'https://www.mckinneytexas.org/1944/Transit-Services',
 'mckinney-parks':'https://www.mckinneytexas.org/612/Parks-Trails',
 'mckinney-walking':'https://www.mckinneytexas.org/357/Walking-Tours',
 'mckinney-preservation':'https://www.mckinneytexas.org/350/Historic-Preservation-Resources',
 'mckinney-gis':'https://www.mckinneytexas.org/158/GIS-Maps-Data-Sets',
 'mckinney-services':'https://www.mckinneytexas.org/3570/Public-Works'
});
const words=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
export function clean(s){return String(s).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<!--[\s\S]*?-->/g,' ').replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|#160|#xa0|ensp|emsp|thinsp);/gi,' ').replace(/&(?:amp|#38);/gi,'&').replace(/&(?:ndash|#8211);/gi,'–').replace(/&(?:mdash|#8212);/gi,'—').replace(/&(?:rsquo|#8217);/gi,'’').replace(/&(?:apos|#39);/gi,"'").replace(/&#(\d{1,5});/g,(_,n)=>String.fromCodePoint(+n)).replace(/&#x([0-9a-f]{1,5});/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/\s+/g,' ').trim()}
const exactly=(items,label)=>{assert.equal(items.length,1,'Missing/ambiguous '+label);return items[0]};
const once=(s,re,label)=>exactly([...s.matchAll(re)],label);
function between(s,a,b,label){const start=once(s,a,label+' start');const tail=s.slice(start.index+start[0].length);const end=once(tail,b,label+' end');return tail.slice(0,end.index)}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sorted=a=>[...a].sort((x,y)=>x<y?-1:x>y?1:0);
const list=a=>a.length===2?a.join(' and '):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const allowedName=/^[A-Z][A-Za-z.'’-]*(?: [A-Z][A-Za-z.'’-]*){0,3}$/;
function verifySchoolNames(names,n){assert.ok(n>=2&&n<=10&&names.length===n&&new Set(names).size===n);assert.ok(names.every(x=>allowedName.test(x)));return sorted(names)}
function parseSchools(html,text){
 const count=once(text,/\b(Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|[2-9]|10) school districts serve residents in Frisco\s*:/gi,'district count')[1].toLowerCase();
 const n=Number.isNaN(Number(count))?words.indexOf(count):Number(count);
 const body=between(text,/\b(?:Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|[2-9]|10) school districts serve residents in Frisco\s*:/gi,/\bFrisco is also home to the Frisco Campus\b/gi,'district list');
 const links=[...html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/gi)].map(m=>clean(m[1])).filter(t=>/ Independent School District$/.test(t)&&body.includes(t)).map(t=>t.replace(/ Independent School District$/,''));
 return {names:verifySchoolNames(links,n),count:n};
}
function parseFountain(text){
 const m=once(text,/\bwater fountains at our parks are turned off on ([A-Z][a-z]+) (\d{1,2}) and they remain off until ([A-Z][a-z]+)\b/gi,'seasonal drinking water');
 const first=months.find(x=>x.toLowerCase()===m[1].toLowerCase()),last=months.find(x=>x.toLowerCase()===m[3].toLowerCase()),day=Number(m[2]);assert.ok(first&&last&&day>=1&&day<=new Date(2028,months.indexOf(first)+1,0).getDate()&&first!==last);return {start:first+' '+day,end:last};
}
function parseMckTransit(text){
 assert.ok(/\bCollin County Transit \(CCT\) contracts with DART to provide a subsidized, on-demand share ride service\b/i.test(text),'McKinney transit program identity');
 const m=once(text,/\bRiders must be over the age of (\d{1,2}) and meet eligibility in at least one of the following categories:\s*Senior\s*\((\d{2})\+\)\s*Individual with a disability\s*Low income\b/gi,'eligibility categories');
 const minimum=Number(m[1]),senior=Number(m[2]);assert.ok(minimum>=16&&minimum<=25&&senior>=55&&senior<=75);return {minimum,senior}
}
const clock='(\\d{1,2}(?::[0-5]\\d)?\\s*[ap]\\.\\s*m\\.)';
function hour(v){const t=v.toLowerCase().replace(/\s+/g,' ').trim();const m=t.match(/^(\d{1,2})(?::([0-5]\d))?\s*([ap])\.\s*m\.$/);assert.ok(m&&Number(m[1])>=1&&Number(m[1])<=12);return Number(m[1])+(m[2]?':'+m[2]:'')+' '+m[3]+'.m.'}
function parseMckParks(text){
 const m=once(text,new RegExp('Park Hours\\s*:\\s*'+clock+'\\s+(?:and|to|[–-])\\s*'+clock+'(?:\\s*\\*){0,2}\\s*Erwin Park Hours\\s*:\\s*'+clock+'\\s*(?:and|to|[–-])\\s*'+clock,'gi'),'park and Erwin hours');
 const res={open:hour(m[1]),close:hour(m[2]),erwinOpen:hour(m[3]),erwinClose:hour(m[4])};
 for(const [a,b] of [[res.open,res.close],[res.erwinOpen,res.erwinClose]]){assert.match(a,/a\.m\.$/);assert.match(b,/p\.m\.$/)}return res;
}
const witness={
 'frisco-transit':[/\bRail District Boxcar\b/i,/\bGoZone On-Demand service\b/i,/\bDemand Response\s*[-–]\s*Paratransit\b/i],
 'frisco-downtown':[/\bConstruction is now complete\b/i,/\b4th Street Plaza\b/i,/\bParking Garage\b/i],
 'frisco-gis':[/\bGIS\b/i,/\bMap Portal\b/i],
 'mckinney-walking':[/\bResidential Historic Walking Tour\b/i,/\bHistoric Building Walking Tour\b/i,/\bDowntown Historic Walking Tour\b/i],
 'mckinney-preservation':[/\bCertificate of Appropriateness\b/i,/\bResearching Historic Properties\b/i],
 'mckinney-gis':[/\bGIS Maps\b/i,/\bData Sets\b/i],
 'mckinney-services':[/\bUtility Billing\b/i,/\bstart services for water, sewer, and trash\b/i]
};
const titles={
 'frisco-schools':/Resident Guide/i,'frisco-transit':/^Transit$/i,'frisco-parks':/Parks\s*&\s*Trails/i,'frisco-downtown':/Downtown Rail District Redevelopment/i,'frisco-gis':/\bGIS\b/i,
 'mckinney-transit':/^Transit Services$/i,'mckinney-parks':/Parks\s*&\s*Trails/i,'mckinney-walking':/Walking Tours/i,'mckinney-preservation':/Historic Preservation Resources/i,'mckinney-gis':/GIS Maps.*Data Sets/i,'mckinney-services':/Public Works/i
};
export function parseSource(key,html,url=SOURCES[key]){
 assert.ok(Object.hasOwn(SOURCES,key)&&url===SOURCES[key],'Exact official source required');
 assert.ok(typeof html==='string'&&html.length<=2_000_000,'Source size bound');
 const headings=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
 if(key==='mckinney-walking'&&headings.length===0){
  // This exact city page genuinely has no h1. Bind its document head title
  // and substantive introduction, never a generic title-only fallback.
  const head=exactly([...html.matchAll(/<head\b[^>]*>([\s\S]*?)<\/head>/gi)],'document head')[1];
  const title=exactly([...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)],'walking tour title')[1];
  assert.equal(clean(title),'Walking Tours | McKinney, TX - Official Website');
  assert.ok(/\bPut on Your Walking Shoes and Step Back Into History\b/i.test(clean(html)),'Walking tour primary introduction');
 }else assert.match(clean(exactly(headings,'primary heading '+key)[1]),titles[key]);
 const text=clean(html);
 switch(key){
  case 'frisco-schools':return parseSchools(html,text);
  case 'frisco-parks':return parseFountain(text);
  case 'mckinney-transit':return parseMckTransit(text);
  case 'mckinney-parks':return parseMckParks(text);
  default:for(const x of witness[key])assert.ok(x.test(text),'Missing primary witness '+key+' '+x.source.slice(0,100));return {witness:true};
 }
}
const replaceOne=(s,b,a,label)=>{assert.equal(s.split(b).length,2,'Exact current '+label+' preimage');return s.replace(b,a)};
function blocks(content){
 const marker='export const mckinneyCityAuthorityProfile: CityAuthorityProfile = ';
 const i=content.indexOf(marker);assert.ok(i>0&&content.lastIndexOf(marker)===i);return [content.slice(0,i),content.slice(i)];
}
const parseNames=s=>s.replace(/,?\s+and\s+/,', ').split(', ').map(x=>x.trim()).filter(Boolean);
function schoolClaimSlots(fr){
 const intro=once(fr,/two county tax jurisdictions, (two|three|four|five|six|seven|eight|nine|ten) school districts/g,'school intro count');
 const summary=once(fr,/Frisco lists (two|three|four|five|six|seven|eight|nine|ten) school districts\./g,'school system count');
 const faq=once(fr,/The city lists ([^".]+) ISDs\. Confirm the address and campus assignment directly with the applicable district\./g,'school FAQ');
 const count=words.indexOf(intro[1]);const names=verifySchoolNames(parseNames(faq[1]),count);assert.equal(intro[1],summary[1]);return {intro,summary,faq,count,names};
}
export function readFriscoSchoolClaims(content){const [fr]=blocks(content);const {count,names}=schoolClaimSlots(fr);return {count,names}}

export function planRefresh(content,observed){
 assert.deepEqual(sorted(Object.keys(observed)),sorted(Object.keys(SOURCES)),'All quarterly source records required; no partial writes');
 for(const k of Object.keys(witness))assert.deepEqual(observed[k],{witness:true});
 let [fr,mc]=blocks(content),changes=[];
 const school=observed['frisco-schools'], names=verifySchoolNames(school.names,school.count),n=school.count;
 const {intro,summary,faq,names:oldNames}=schoolClaimSlots(fr);
 if(!same(oldNames,names)){
  fr=replaceOne(fr,intro[0],'two county tax jurisdictions, '+words[n]+' school districts','school intro');
  fr=replaceOne(fr,summary[0],'Frisco lists '+words[n]+' school districts.','school system');
  fr=replaceOne(fr,faq[0],'The city lists '+list(names)+' ISDs. Confirm the address and campus assignment directly with the applicable district.','school FAQ');
  changes.push('frisco-school-roster');
 }
 const fountain=observed['frisco-parks'];assert.ok(typeof fountain.start==='string'&&months.includes(fountain.end));assert.match(fountain.start,new RegExp('^(?:'+months.join('|')+') (?:[1-9]|[12]\\d|3[01])$'));
 const parkOld='The city manages park and trail facilities with distinct hours and rules; seasonal drinking-water availability and closures can affect a long walk. Use the current park listing and bring water rather than relying on an old photograph.';
 const parkSlot=once(fr,/The city manages park and trail facilities with distinct hours and rules; seasonal drinking-water availability and closures can affect a long walk\. (?:The city normally switches off park water fountains from [A-Z][a-z]+ \d{1,2} until [A-Z][a-z]+\. )?Use the current park listing and bring water rather than relying on an old photograph\./g,'Frisco parks');
 const parkNew=parkOld.replace('Use the current park listing','The city normally switches off park water fountains from '+fountain.start+' until '+fountain.end+'. Use the current park listing');
 if(parkSlot[0]!==parkNew){fr=replaceOne(fr,parkSlot[0],parkNew,'Frisco parks');changes.push('frisco-fountain-season')}
 const tr=observed['mckinney-transit'];assert.ok(Number.isInteger(tr.minimum)&&tr.minimum>=16&&tr.minimum<=25&&Number.isInteger(tr.senior)&&tr.senior>=55&&tr.senior<=75);
 const transitSentence='The municipal program page requires riders to be over '+tr.minimum+' and meet at least one eligibility category: age '+tr.senior+' or older, disability or low income.';
 const tFaq=once(mc,/The city participates in Collin County Transit, an on-demand shared service with eligibility requirements\. (?:The municipal program page requires riders to be over \d{1,2} and meet at least one eligibility category: age \d{2} or older, disability or low income\. )?Travel coverage, fares and wheelchair-accessible vehicles depend on program rules and availability\./g,'McKinney transit FAQ');
 const tSys=once(mc,/Collin County Transit uses shared rides for eligible residents, not a general fixed-route rail promise\. (?:The municipal program page requires riders to be over \d{1,2} and meet at least one eligibility category: age \d{2} or older, disability or low income\. )?Test the actual trip to work, school and services by planned weekday\/time and include tolls and parking in the budget\./g,'McKinney transit system');
 const t1='The city participates in Collin County Transit, an on-demand shared service with eligibility requirements. '+transitSentence+' Travel coverage, fares and wheelchair-accessible vehicles depend on program rules and availability.';
 const t2='Collin County Transit uses shared rides for eligible residents, not a general fixed-route rail promise. '+transitSentence+' Test the actual trip to work, school and services by planned weekday/time and include tolls and parking in the budget.';
 const olds=[tFaq[0].match(/over (\d+) and.*?age (\d+) or older/),tSys[0].match(/over (\d+) and.*?age (\d+) or older/)];assert.deepEqual(olds[0]?.slice(1),olds[1]?.slice(1),'Existing transit copy drift');
 if(tFaq[0]!==t1||tSys[0]!==t2){mc=replaceOne(mc,tFaq[0],t1,'McKinney transit FAQ');mc=replaceOne(mc,tSys[0],t2,'McKinney transit system');changes.push('mckinney-transit-eligibility')}
 const h=observed['mckinney-parks'];for(const k of ['open','close','erwinOpen','erwinClose'])assert.equal(hour(h[k]),h[k]);
 assert.match(h.open,/a\.m\.$/);assert.match(h.erwinOpen,/a\.m\.$/);assert.match(h.close,/p\.m\.$/);assert.match(h.erwinClose,/p\.m\.$/);
 const pSlot=once(mc,/Check current information for park-specific facilities and access\.(?: The city lists general hours of \d{1,2}(?::\d{2})? a\.m\.–\d{1,2}(?::\d{2})? p\.m\., with Erwin Park \d{1,2}(?::\d{2})? a\.m\.–\d{1,2}(?::\d{2})? p\.m\.; confirm the exact park before visiting\.)?/g,'McKinney parks featured');
 const pNew='Check current information for park-specific facilities and access. The city lists general hours of '+h.open+'–'+h.close+', with Erwin Park '+h.erwinOpen+'–'+h.erwinClose+'; confirm the exact park before visiting.';
 if(pSlot[0]!==pNew){mc=replaceOne(mc,pSlot[0],pNew,'McKinney parks featured');changes.push('mckinney-park-hours')}
 // These source identities are explicit current official witnesses above.
 // Add useful reader directions once, without any promise of current
 // service coverage, access, pricing, or a private operator.
 const frMob='Test the same weekday window from the candidate address to your actual destination, using route options and tolls separately. Frisco describes transit and pilot services; check current service coverage instead of assuming DART rail or unlimited first-mile transit.';
 const frMobNext='Test the same weekday window from the candidate address to your actual destination, using route options and tolls separately. The city describes the downtown Rail District Boxcar pilot and central-area DCTA GoZone service; check current service coverage and eligibility instead of assuming DART rail or unlimited first-mile transit.';
 if(fr.includes(frMob)){fr=replaceOne(fr,frMob,frMobNext,'Frisco mobility source');changes.push('frisco-mobility-detail')}else assert.equal(fr.split(frMobNext).length,2,'Frisco mobility copy drift');
 const mcWalk='City-produced routes distinguish commercial streets and residential history.';
 const mcWalkNext='City-produced routes distinguish residential architecture, historic buildings and downtown history; use the separate municipal walking-tour maps to plan your route.';
 if(mc.includes(mcWalk)){mc=replaceOne(mc,mcWalk,mcWalkNext,'McKinney walking resources');changes.push('mckinney-walking-detail')}else assert.equal(mc.split(mcWalkNext).length,2,'McKinney walking copy drift');
 const mcUtility='Verify a district and assigned campus from the address and confirm utilities with the providers serving that particular location. A city mailing name cannot guarantee a school or utility company.';
 const mcUtilityNext='Verify a district and assigned campus from the address and confirm utilities with the providers serving that particular location. The municipal Public Works directory identifies Utility Billing for starting water, sewer and trash services; a city mailing name cannot guarantee a school or utility company.';
 const utilityLink='"label": "Utility lookup",\n          "href": "/find-my-utilities"\n        }\n      ]';
 const utilityLinkNext='"label": "Utility lookup",\n          "href": "/find-my-utilities"\n        },\n        {\n          "label": "McKinney Public Works contacts",\n          "href": "https://www.mckinneytexas.org/3570/Public-Works"\n        }\n      ]';
 if(mc.includes(mcUtility)){mc=replaceOne(mc,mcUtility,mcUtilityNext,'McKinney municipal utility scope');mc=replaceOne(mc,utilityLink,utilityLinkNext,'McKinney official utility source link');changes.push('mckinney-utility-source')}else {assert.equal(mc.split(mcUtilityNext).length,2,'McKinney utility copy drift');assert.equal(mc.split(utilityLinkNext).length,2,'McKinney utility source link drift')}
 return {content:fr+mc,changes};
}
export function quarterlyProjection(content){
 const [fr,mc]=blocks(content),frPrefix='export const friscoCityAuthorityProfile: CityAuthorityProfile = ',mcPrefix='export const mckinneyCityAuthorityProfile: CityAuthorityProfile = ';
 assert.equal(fr.split(frPrefix).length,2);assert.ok(mc.startsWith(mcPrefix));
 const a=JSON.parse(fr.split(frPrefix)[1].trim().replace(/;$/,'')),b=JSON.parse(mc.slice(mcPrefix.length).trim().replace(/;$/,''));
 const by=(rows,k,v)=>exactly(rows.filter(x=>x[k]===v),'quarterly projection '+v);
 return {
  friscoSchoolIntro:a.editorial.intro[1],
  friscoSchoolFaq:by(a.editorial.faqs,'question','Which school district serves a Frisco address?'),
  friscoSchoolSystem:by(a.systems,'title','School district and utilities'),
  friscoMobility:by(a.systems,'title','Commute and mobility'),
  friscoParks:by(a.systems,'title','Parks and public facilities'),
  mckinneyTransitFaq:by(b.editorial.faqs,'question','Does McKinney have public transit?'),
  mckinneyTransit:by(b.systems,'title','Transit and commute'),
  mckinneyUtility:by(b.systems,'title','School and utility decisions'),
  mckinneyWalking:by(b.featured,'title','Historic walking tours'),
  mckinneyParks:by(b.featured,'title','Municipal parks and trails')
 };
}
// Each exact original is read at most once; any incomplete set blocks all planning/writes.
export async function observeOfficialSources(fetcher=fetch){
 const observed={},receipts=[],failures=[];
 for(const [key,url] of Object.entries(SOURCES)){
  let stage='transport',status;
  try{
   const r=await fetcher(url,{headers:{Accept:'text/html','User-Agent':'TexasDefined source verification; editorial use only'},redirect:'error',signal:AbortSignal.timeout(25000)});
   stage='http-status';status=r.status;assert.equal(status,200,'Official HTTP 200 required');
   stage='source-identity';assert.equal(r.url,url,'Exact original URL required');
   stage='content-type';assert.match(r.headers.get('content-type')||'',/^text\/html\b/i,'Official HTML required');
   stage='body-read';const html=await r.text();
   stage='body-size';assert.ok(html.length>1000&&html.length<2_000_000,'Official HTML size bounds');
   stage='semantic-contract';observed[key]=parseSource(key,html,url);
   receipts.push({key,url,sha256:createHash('sha256').update(html).digest('hex'),facts:observed[key]});
  }catch(error){
   const f={key,stage};if(stage==='http-status'&&Number.isInteger(status)&&status>=100&&status<=599)f.status=status;
   // Never emit arbitrary transport messages, redirect locations, headers or HTML.
   if(stage==='transport'&&['AbortError','TimeoutError','TypeError'].includes(error?.name))f.kind=error.name;
   failures.push(f);
  }
 }
 return {observed,receipts,failures};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.includes('--scope-changed')){
  const args=process.argv.slice(2);assert.equal(args.length,2);assert.equal(args[0],'--scope-changed');
  const base=readFileSync(args[1],'utf8'),current=readFileSync(FILE,'utf8');
  console.log(same(quarterlyProjection(base),quarterlyProjection(current))?'unchanged':'changed');process.exit(0);
 }
 const {observed,receipts,failures}=await observeOfficialSources();
 if(failures.length){console.log(JSON.stringify({checkedAt:new Date().toISOString(),receipts,failures,changes:[],noWrite:true}));throw new Error('Quarterly original source gate failed: '+failures.map(f=>f.key+':'+f.stage+(f.status!==undefined?' HTTP '+f.status:'')).join('; '));}
 const plan=planRefresh(readFileSync(FILE,'utf8'),observed);
 console.log(JSON.stringify({checkedAt:new Date().toISOString(),receipts,changes:plan.changes}));
 if(process.argv.includes('--require-current'))assert.deepEqual(plan.changes,[],'Official quarterly facts drifted; candidate must be corrected before release');
 if(plan.changes.length&&process.argv.includes('--apply-verified'))writeFileSync(FILE,plan.content,'utf8');
}
