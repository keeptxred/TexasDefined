import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deriveBryanCalendarScope,verifyBryanCalendarWitness} from './bryan-qa-calendar-scope.mjs';
import {bryanArchiveReadiness} from './audit-bryan-archive-readiness.mjs';
const worker='a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', origin='https://texasdefined.com';
const fixture=(id,date,status='scheduled',end=date)=>({id,title:'Bryan fixture '+id,startDate:date,endDate:end,status,officialEventUrl:'https://www.destinationbryan.com/events/'+id,guidePath:'/events?location=county%3Abrazos&start='+date+'&end='+end+'#calendar'});
const old=[fixture('a','2027-01-08'),fixture('b','2027-04-03')];
const extra=[fixture('c','2026-12-31','scheduled','2027-01-01'),fixture('d','2027-01-10'),fixture('e','2027-01-15','cancelled'),fixture('f','2027-01-17'),fixture('g','2027-01-10')];
const source='const records: TexasEventRecord[] = '+JSON.stringify(old,null,2)+';\nconst operatorRecords: TexasEventRecord[] = '+JSON.stringify(extra,null,2)+';';
const centralDate='2026-12-21',signed=deriveBryanCalendarScope(source,centralDate,{expanded:true});
const observed=events=>events.map(e=>({id:e.id,idCount:['EXPLICIT_CHANGE','CANCELLED_EXCLUDED'].includes(e.expectation)?0:1,titleCount:['EXPLICIT_CHANGE','CANCELLED_EXCLUDED'].includes(e.expectation)?0:1,officialCount:1,countyCount:1,visibleStatus:false,ticketOffers:0}));
const pass={authenticatedWorker:true,filteredCanonical:true,filteredNoIndexFollow:true,calendarSingleRegion:true};
const base=['/city/bryan','/county/brazos','/destination/downtown-bryan-historic-district'].flatMap(path=>['desktop','mobile','ssr'].map(mode=>({path,mode,checks:pass,workerVersion:worker,axe:{violations:[],incomplete:[]}})));
const rows=base.concat(signed.flatMap(g=>['mobile','desktop'].map(mode=>({path:g.path,mode,checks:pass,workerVersion:worker,axe:{violations:[],incomplete:[]},calendarMarkers:observed(g.events)}))));
const pin={sourceSha:'a'.repeat(40),deployRun:'123',deployAttempt:'1',ledgerId:'456',worker};
const report={centralDate,archiveProvenance:pin,publicOrigin:origin,closingWorker:{origin,worker,status:200},datedScope:signed,rows,failures:[]};

test('six committed date windows yield 21 exact signed cases, not the historical 13',()=>{
 assert.equal(signed.length,6);assert.equal(rows.length,21);
 assert.equal(deriveBryanCalendarScope(source,centralDate).length,2);
 assert.equal(bryanArchiveReadiness(report,worker,null,source,pin).ready,true);
 assert.throws(()=>bryanArchiveReadiness({...report,rows:rows.slice(1)},worker,null,source,pin));
 assert.throws(()=>bryanArchiveReadiness({...report,publicOrigin:'https://example.invalid'},worker,null,source,pin));
 assert.throws(()=>bryanArchiveReadiness({...report,closingWorker:{origin,worker:'moved',status:200}},worker,null,source,pin));
 assert.throws(()=>bryanArchiveReadiness(report,worker,null,source,{...pin,ledgerId:'999'}));
});
test('active vs cancelled from committed status, no hardcoded disappearance for old dates',()=>{
 const changed=signed.find(r=>r.events.some(e=>e.id==='e')), cancelled=changed.events[0];
 assert.equal(cancelled.expectation,'CANCELLED_EXCLUDED');
 assert.doesNotThrow(()=>verifyBryanCalendarWitness(changed.events,observed(changed.events)));
 assert.throws(()=>verifyBryanCalendarWitness(changed.events,[{id:'e',idCount:1,titleCount:1,officialCount:1,visibleStatus:false,ticketOffers:1}]));
 assert.throws(()=>verifyBryanCalendarWitness(changed.events,[{id:'e',idCount:1,titleCount:1,officialCount:1,visibleStatus:true,ticketOffers:0}]));
 const historic=deriveBryanCalendarScope(source,'2027-02-01',{expanded:true}).find(r=>r.events.some(e=>e.id==='a'));
 assert.equal(historic.events[0].expectation,'PAST_DIAGNOSTIC');
 const active=signed.find(r=>r.events.some(e=>e.id==='a'));
 const expected=observed(active.events);
 assert.throws(()=>verifyBryanCalendarWitness(active.events,[{...expected[0],idCount:2}]));
 assert.throws(()=>verifyBryanCalendarWitness(active.events,[{...expected[0],titleCount:0}]));
 assert.throws(()=>verifyBryanCalendarWitness(active.events,[{...expected[0],officialCount:0}]));
 assert.throws(()=>verifyBryanCalendarWitness(active.events,[{...expected[0],countyCount:0}]));
});
test('incomplete contrast requires adequate observed backdrop or explicit decorative review',()=>{
 const target=['h1'], r=structuredClone(report);
 r.rows[0].axe.incomplete=[{id:'color-contrast',targets:[target]}];
 assert.equal(bryanArchiveReadiness(r,worker,null,source,pin).ready,false);
 const measured={path:r.rows[0].path,mode:r.rows[0].mode,target,worker,evidence:'viewport contrast ledger',minimumRatio:5,result:'MEASURED',isLargeText:false,usedWorstVisibleBackdrop:true};
 assert.equal(bryanArchiveReadiness(r,worker,{entries:[measured]},source,pin).ready,true);
 assert.equal(bryanArchiveReadiness(r,worker,{entries:[{...measured,minimumRatio:4}]},source,pin).ready,false);
});
