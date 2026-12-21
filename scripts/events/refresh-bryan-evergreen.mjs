import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
const SOURCE='https://www.destinationbryan.com/history/';
export const evergreenTargets={
 'src/data/bryan-city-authority-profile.ts':'https://texasdefined.com/city/bryan',
 'src/data/fixtures/brazos-county-bryan-college-station-aggieland-rivers.ts':'https://texasdefined.com/county/brazos',
 'src/data/thc-historic-landmarks-authority-batch01.ts':'https://texasdefined.com/destination/downtown-bryan-historic-district',
};
export function bryanTexasDate(value){
  const instant=value instanceof Date?value:new Date(value);
  assert.ok(Number.isFinite(instant.valueOf()),'invalid source observation time');
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(instant).map(p=>[p.type,p.value]));
  return parts.year+'-'+parts.month+'-'+parts.day;
}
const formatDay='[0-9]{4}-[0-9]{2}-[0-9]{2}';
const scopedDates=[
 new RegExp('"updatedAt": "('+formatDay+')"','g'),
 new RegExp('updatedAt: "('+formatDay+')"','g'),
 new RegExp('(\\.\\.\\.\\(site\\.slug === "downtown-bryan-historic-district" \\? \\{\\s*sourceCheckedAt: "2026-12-16",\\s*updatedAt: ")('+formatDay+')(")','g'),
];
const daySlot=(content,i)=>{
 const exact=[...String(content).matchAll(scopedDates[i])];
 assert.equal(exact.length,1,'no unique committed Bryan revision-date field');
 const day=exact[0][i===2?2:1];
 assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(day)&&new Date(day+'T00:00:00.000Z').toISOString().slice(0,10)===day,'nonexistent authored revision date');
 return {match:exact[0][0],day};
};
export function readBryanCommittedGuideDates(files,{now=new Date()}={}){
 const today=bryanTexasDate(now);
 return Object.fromEntries(Object.keys(evergreenTargets).map((path,i)=>{
  const {day}=daySlot(files[path],i);
  assert.ok(day>='2026-12-21'&&day<=today,'authored Bryan revision date is outside historical/today interval');
  return [new URL(evergreenTargets[path]).pathname,day];
 }));
}
const duration='(?:(\\d{1,2})\\s+hours?(?:\\s+(\\d{1,2})\\s+minutes?)?|(\\d{1,3})\\s+minutes?)';
export function readBryanEvergreenSignal(clean,exactUrl){
  if(exactUrl!==SOURCE)return null;
  const value=String(clean).replace(/[\u00a0\s]+/g,' ').trim();
  const read=(heading,min,max)=>{
    const found=[...value.matchAll(new RegExp(heading+' This tour takes approximately '+duration+' to complete','gi'))];
    if(found.length!==1)throw Error('Unrecognized or duplicate official history route duration: '+heading);
    const [,h,m,only]=found[0], minutes=only?Number(only):60*Number(h)+Number(m??0);
    assert.ok(minutes>=min&&minutes<=max&&Number(m??0)<60,'Plausibility bounds');
    return minutes;
  };
  return {version:1,sourceUrl:SOURCE,walkMinutes:read('Start The Self-Guided Walking Tour',20,300),driveMinutes:read('Start The Driving Tour',20,360)};
}
export function planBryanEvergreenRefresh(report,files,{now=new Date()}={}){
  const row=report.pages?.find(r=>r.path==='/history/');
  assert.ok(row?.state==='ok'&&row.sourceUrl===SOURCE&&/^[a-f0-9]{64}$/.test(row.fingerprint),'Missing current official watch evidence');
  const checked=Date.parse(row.checkedAt), skew=now.valueOf()-checked;
  assert.ok(Number.isFinite(checked)&&skew>=0&&skew<3600000,'Stale/mismatched official evidence');
  const v=row.evergreenHistory;
  assert.ok(v?.version===1&&v.sourceUrl===SOURCE&&Number.isInteger(v.walkMinutes)&&v.walkMinutes>=20&&v.walkMinutes<=300&&Number.isInteger(v.driveMinutes)&&v.driveMinutes>=20&&v.driveMinutes<=360,'Malformed corroborated source signal');
  const [city,county,district]=Object.keys(evergreenTargets);
  const result={...files};
  const changes=[];
  const replace=(path,re,to,kind)=>{
    const found=[...result[path].matchAll(re)];
    assert.equal(found.length,1,path+' changed authority slot: '+kind);
    const next=typeof to==='function'?to(found[0]):to;
    if(next!==found[0][0]){result[path]=result[path].replace(re,next);changes.push({path,canonical:evergreenTargets[path],kind,before:found[0][0],after:next});}
  };
  replace(city,/"title": "\d{1,3}-minute downtown introduction"/g,'"title": "'+v.walkMinutes+'-minute downtown introduction"','walk-time');
  replace(city,/The 18-stop driving tour takes about (?:an hour|\d{1,3} minutes) without extended stops/g,()=> 'The 18-stop driving tour takes about '+(v.driveMinutes===60?'an hour':v.driveMinutes+' minutes')+' without extended stops','drive-time');
  replace(county,/The published route estimates are roughly \d{1,3} minutes and (?:one hour|\d{1,3} minutes), respectively/g,()=> 'The published route estimates are roughly '+v.walkMinutes+' minutes and '+(v.driveMinutes===60?'one hour':v.driveMinutes+' minutes')+', respectively','walk-and-drive-times');
  replace(district,/Allow about \d{1,3} minutes for the official 35-stop walk/g,'Allow about '+v.walkMinutes+' minutes for the official 35-stop walk','walk-time-main');
  replace(district,/35 stops and a route estimate of about \d{1,3} minutes/g,'35 stops and a route estimate of about '+v.walkMinutes+' minutes','walk-time-answer');
  const evidenceDay=bryanTexasDate(new Date(checked));
  const currentDates=readBryanCommittedGuideDates(files,{now});
  const revisionDates=[];
  for(const [i,path] of Object.keys(evergreenTargets).entries()){
   if(result[path]===files[path])continue;
   const slot=daySlot(result[path],i), canonical=evergreenTargets[path];
   assert.equal(slot.day,currentDates[new URL(canonical).pathname]);
   assert.ok(evidenceDay>=slot.day,'refuse to backdate substantive page revision');
   if(evidenceDay!==slot.day){
    result[path]=result[path].replace(slot.match,slot.match.replace(slot.day,evidenceDay));
    revisionDates.push({path,canonical,before:slot.day,after:evidenceDay});
   }
  }
  return {changedFiles:Object.fromEntries(Object.keys(evergreenTargets).filter(p=>files[p]!==result[p]).map(p=>[p,result[p]])),evidence:{sourceUrl:SOURCE,fingerprint:row.fingerprint,checkedAt:row.checkedAt,evidenceDay,observations:v,changes,revisionDates}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const report=JSON.parse(fs.readFileSync('.artifacts/destination-bryan-watch.json','utf8'));
  const files=Object.fromEntries(Object.keys(evergreenTargets).map(p=>[p,fs.readFileSync(p,'utf8')]));
  const plan=planBryanEvergreenRefresh(report,files);
  fs.writeFileSync('.artifacts/bryan-evergreen-plan.json',JSON.stringify(plan.evidence,null,2)+'\n');
  if(process.argv.includes('--apply-verified'))for(const [p,value] of Object.entries(plan.changedFiles))fs.writeFileSync(p,value,'utf8');
  console.log('Eligible substantive Bryan evergreen corrections: '+plan.evidence.changes.length);
}
