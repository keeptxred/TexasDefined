import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readBryanEvergreenSignal,planBryanEvergreenRefresh,evergreenTargets,readBryanCommittedGuideDates} from './refresh-bryan-evergreen.mjs';
const url='https://www.destinationbryan.com/history/';
const paths=Object.keys(evergreenTargets);
const current={
 [paths[0]]:'"updatedAt": "2026-12-21"\n"title": "90-minute downtown introduction"\nThe 18-stop driving tour takes about an hour without extended stops',
 [paths[1]]:'updatedAt: "2026-12-21"\nThe published route estimates are roughly 90 minutes and one hour, respectively',
 [paths[2]]:'...(site.slug === "downtown-bryan-historic-district" ? {\n  sourceCheckedAt: "2026-12-16",\n  updatedAt: "2026-12-21",\nAllow about 90 minutes for the official 35-stop walk\n35 stops and a route estimate of about 90 minutes',
};
const text='Start The Self-Guided Walking Tour This tour takes approximately 1 hour 30 minutes to complete. Start The Driving Tour This tour takes approximately 1 hour to complete.';
const now=new Date('2026-12-21T13:50:00Z');
const mk=(value=text)=>({pages:[{path:'/history/',state:'ok',sourceUrl:url,checkedAt:'2026-12-21T13:41:00Z',fingerprint:'a'.repeat(64),evergreenHistory:readBryanEvergreenSignal(value,url)}]});
test('unchanged source produces a no-op; no dates change',()=>assert.deepEqual(planBryanEvergreenRefresh(mk(),current,{now}).changedFiles,{}));
test('confirmed both durations correct all three evergreen routes only',()=>{
 const r=planBryanEvergreenRefresh(mk(text.replace('1 hour 30 minutes','2 hours').replace('approximately 1 hour to complete','approximately 75 minutes to complete')),current,{now});
 assert.deepEqual(Object.keys(r.changedFiles),paths);
 assert.equal(r.evidence.changes.length,5);
 assert.match(r.changedFiles[paths[0]],/120-minute/);
 assert.match(r.changedFiles[paths[1]],/120 minutes and 75 minutes/);
 assert.match(r.changedFiles[paths[2]],/35 stops and a route estimate of about 120 minutes/);
 assert.deepEqual(planBryanEvergreenRefresh(mk(text.replace('1 hour 30 minutes','2 hours').replace('approximately 1 hour to complete','approximately 75 minutes to complete')),r.changedFiles,{now}).changedFiles,{});
});
test('reject mixed route labels, spoofed source, expired observation, and changed editorial slot',()=>{
 assert.throws(()=>readBryanEvergreenSignal(text.replace('Start The Driving Tour','Parking FAQ'),url));
 assert.throws(()=>readBryanEvergreenSignal(text+' '+text,url));
 assert.equal(readBryanEvergreenSignal(text,'https://example.invalid/history/'),null);
 assert.throws(()=>planBryanEvergreenRefresh(mk(),current,{now:new Date('2026-12-22T13:50:00Z')}));
 assert.throws(()=>planBryanEvergreenRefresh(mk(),{...current,[paths[2]]:current[paths[2]].replace('35 stops','unavailable')},{now}));
});

test('new source evidence updates only the guides substantively changed, using its Texas date',()=>{
 const payload=mk(text.replace('approximately 1 hour to complete','approximately 75 minutes to complete'));
 payload.pages[0].checkedAt='2027-01-01T02:05:00Z';
 const now=new Date('2027-01-01T02:11:00Z');
 const update=planBryanEvergreenRefresh(payload,current,{now});
 assert.deepEqual(Object.keys(update.changedFiles),paths.slice(0,2));
 assert.deepEqual(update.evidence.revisionDates.map(r=>[r.path,r.before,r.after]),paths.slice(0,2).map(path=>[path,'2026-12-21','2026-12-31']));
 assert.equal(update.evidence.evidenceDay,'2026-12-31');
 const next={...current,...update.changedFiles};
 assert.deepEqual(readBryanCommittedGuideDates(next,{now}),{'/city/bryan':'2026-12-31','/county/brazos':'2026-12-31','/destination/downtown-bryan-historic-district':'2026-12-21'});
 const repeat=planBryanEvergreenRefresh(payload,next,{now});
 assert.deepEqual(repeat.changedFiles,{});assert.deepEqual(repeat.evidence.revisionDates,[]);
 assert.match(next[paths[2]],/sourceCheckedAt: "2026-12-16"/);
 assert.throws(()=>readBryanCommittedGuideDates({...next,[paths[0]]:next[paths[0]].replace('2026-12-31','2027-01-01')},{now}),/outside/);
 assert.throws(()=>readBryanCommittedGuideDates({...next,[paths[1]]:next[paths[1]].replace('2026-12-31','2026-02-30')},{now}));
});
