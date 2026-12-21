import assert from 'node:assert/strict';
const origin='https://texasdefined.com';
const dates=/^\d{4}-\d{2}-\d{2}$/;
const allowedStatus=new Set(['scheduled','canceled','cancelled','postponed','rescheduled']);
function readRecords(source,key,{required=false}={}){
 const anchor='const '+key+': TexasEventRecord[] = [';
 const i=source.indexOf(anchor);
 if(i<0){if(required)throw Error('Missing committed calendar '+key);return [];}
 const a=i+anchor.length-1,z=source.indexOf('\n];',a);
 if(z<0)throw Error('Missing exact committed records terminator: '+key);
 return JSON.parse(source.slice(a,z+2));
}
export function deriveBryanCalendarScope(source,centralDate,{expanded=false}={}){
 assert.match(centralDate,dates);
 const rows=readRecords(source,'records',{required:true}).concat(expanded?readRecords(source,'operatorRecords'):[]);
 const groups=new Map(),ids=new Set();
 for(const r of rows){
  assert.ok(typeof r.id==='string'&&r.id.length<130&&!ids.has(r.id),'duplicate/invalid event identity');ids.add(r.id);
  assert.ok(typeof r.title==='string'&&r.title.length>5&&r.title.length<200);
  assert.ok(allowedStatus.has(r.status??'scheduled'),'unrecognized asserted occurrence status');
  assert.match(r.startDate,dates);
  const end=r.endDate??r.startDate;
  assert.match(end,dates);
  assert.ok(r.startDate<=end);
  const u=new URL(r.guidePath,origin);
  assert.equal(u.origin,origin);
  assert.equal(u.pathname,'/events');assert.equal(u.hash,'#calendar');
  assert.deepEqual([...u.searchParams],[['location','county:brazos'],['start',r.startDate],['end',end]]);
  const official=new URL(r.officialEventUrl);
  assert.equal(official.protocol,'https:');assert.ok(!official.username&&!official.password);
  const path=u.pathname+u.search+u.hash;
  const group=groups.get(path)??{path,events:[]};
  group.events.push({id:r.id,title:r.title,official:r.officialEventUrl,expectation:['cancelled','canceled'].includes(r.status)?'CANCELLED_EXCLUDED':(r.status??'scheduled')!=='scheduled'?'EXPLICIT_CHANGE':centralDate>end?'PAST_DIAGNOSTIC':'ACTIVE',status:r.status??'scheduled'});
  groups.set(path,group);
 }
 assert.ok(groups.size>=2&&groups.size<=10,'scoped dated window count outside policy');
 return [...groups.values()];
}
export function verifyBryanCalendarWitness(expected,observed){
 assert.deepEqual(observed.map(x=>x.id),expected.map(x=>x.id),'exact case-specific event scope/order');
 for(const [i,r] of observed.entries()){
  const x=expected[i];
  assert.ok(Number.isInteger(r.idCount)&&r.idCount>=0&&r.idCount<=1,'duplicate exact event ID');
  assert.ok(Number.isInteger(r.titleCount)&&r.titleCount>=0&&r.titleCount<=1,'duplicate exact occurrence heading');
  if(x.expectation==='CANCELLED_EXCLUDED'){
   assert.equal(r.idCount,0,'cancelled occurrence must be excluded by current result projection');
   assert.equal(r.titleCount,0,'cancelled occurrence title remained in exact date results');
   continue;
  }
  if(x.expectation==='PAST_DIAGNOSTIC')continue;
  if(x.expectation==='ACTIVE')assert.equal(r.idCount,1,'missing active exact occurrence');
  if(r.idCount===1){
   assert.equal(r.titleCount,1,'exact occurrence title missing');
   assert.equal(r.officialCount,1,'exact source link missing or duplicated');
   assert.equal(r.countyCount,1,'canonical Brazos County cross-link missing or duplicated');
   if(x.expectation==='EXPLICIT_CHANGE'){
    assert.equal(r.ticketOffers,0,'changed outcome must not expose old ticket offer');
    assert.equal(r.visibleStatus,true,'changed outcome still claims event current');
   }
  }else assert.equal(r.titleCount,0,'same title remained under another occurrence');
 }
}
