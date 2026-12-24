import {batch047PreAssignmentView} from './football-b047-intake.mjs';
import {certifiedBatch046} from './football-b046-intake.mjs';
import {batch046PreAssignmentView,B046_ROWS} from './football-b046-intake.mjs';
import {certifiedBatch045} from './football-b045-intake.mjs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {assignBatch044,batch044PreAssignmentView,batch044LiveEvidenceScope,batch044PendingView,B044_ROWS} from './football-b044-intake.mjs';
import {certifiedBatch043} from './football-b043-intake.mjs';
import {validateLedger,selectSourceCohort,TAPPS_ALIGNMENT_ID,TAPPS_ALIGNMENT_URL} from '../data/check-football-authority-official-sources.mjs';
const raw=batch044PendingView(JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8')));
const prior=batch044PreAssignmentView(raw);
test('exact B044 intake reverses the certified B043 checkpoint without moving count or earlier holds',()=>{
 assert.ok(batch044LiveEvidenceScope(raw));assert.ok(certifiedBatch043(prior));assert.deepEqual(assignBatch044(prior),raw);
 assert.deepEqual(raw.counts,prior.counts);assert.equal(raw.counts.VERIFIED,1051);assert.equal(raw.counts.NOT_REVIEWED,241);
 assert.deepEqual(raw.schoolRecords.filter(r=>r.batch===44).map(r=>[r.id,r.slug,r.url]),B044_ROWS);
 for(const r of raw.schoolRecords.filter(r=>r.batch===44))assert.equal(r.status,'NOT_REVIEWED');
 for(const slug of ['mesquite-ptaa','pathway-academy','pawnee','priddy'])assert.deepEqual(raw.schoolRecords.find(r=>r.slug===slug),prior.schoolRecords.find(r=>r.slug===slug));
 for(const mutate of [r=>r.counts.VERIFIED++,r=>r.schoolRecords.find(s=>s.batch===44).status='VERIFIED',r=>r.schoolRecords.find(s=>s.batch===44).batch=null,r=>r.schoolRecords.find(s=>s.slug==='priddy').batch=44,r=>r.batch.slugs.reverse()]){
  const bad=structuredClone(raw);mutate(bad);assert.equal(batch044PreAssignmentView(bad),bad);assert.throws(()=>batch044LiveEvidenceScope(bad));
 }
});
test('exact B044 school source rows and TAPPS marker join the bounded existing rotation',()=>{
 const full=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));
 const live=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));const actual=batch047PreAssignmentView(live);if(live.batch.number===47)assert.ok(certifiedBatch046(actual));
 const all=live===actual?full:{...full,sources:full.sources.slice(0,587),nextSourceIndex:full.nextSourceIndex%587};
 const successor=batch046PreAssignmentView(actual);
 if(actual.batch.number===46){
  assert.notEqual(successor,actual,'B046 historical projection requires exact pending registry');
  assert.ok(certifiedBatch045(successor),'B046 must preserve exact certified B045');
  assert.equal(validateLedger(all,actual,'2026-12-24'),587);
  assert.deepEqual(all.sources.slice(562).map(x=>x.slug),B046_ROWS.map(x=>x[1]));
 }
 const project=all.sources.length===562||(actual.batch.number===46&&successor!==actual&&all.sources.length===587);
 const w=project?{...all,sources:all.sources.slice(0,537),nextSourceIndex:all.nextSourceIndex%537}:all;assert.equal(validateLedger(w,raw,'2026-12-23'),537);
 assert.deepEqual(w.sources.slice(511,536).map(x=>[x.slug,x.url]),[["saginaw","https://www.saginawathletics.com/sport/football/boys/?tab=schedule"],["saint-jo","https://www.saintjoisd.net/85120_2"],["salado","https://www.saladoathletics.com/sport/football/boys/?tab=schedule"],["san-angelo-central","https://www.centralbobcats.org/sport/football/boys/"],["san-angelo-grape-creek","https://www.grapecreekisd.net/apps/pages/Football"],["san-angelo-lake-view","https://www.lakeviewchiefs.org/sport/football/boys/"],["san-angelo-texas-leadership","https://www.tlca-sanangelo.com/athletics/schedules-information"],["san-antonio-alamo-heights","https://cambridge.ahisd.net/o/ahisd/page/ahisdathletics"],["san-antonio-antonian","https://www.antonian.org/athletics"],["san-antonio-brackenridge","https://www.saisd.net/o/brackenridge/events"],["san-antonio-burbank","https://www.saisd.net/o/burbank/events"],["san-antonio-central-catholic","https://www.cchs-satx.org/apps/events/"],["san-antonio-christian","https://gosachristian.rankone.com/"],["san-antonio-churchill","https://churchill.neisd.net/Student-Life/Discover-Your-Talents/Athletics/index.html"],["san-antonio-cole","https://rgcole.fshisd.net/"],["san-antonio-e-central","https://echs.ecisd.net/about-us/calendar"],["san-antonio-edison","https://www.saisd.net/o/edison/page/athletic-schedule"],["san-antonio-harlandale","https://www.harlandale.net/o/hhs/events"],["san-antonio-highlands","https://schools.saisd.net/o/highlands"],["san-antonio-holy-cross","https://www.holycross-sa.org/vnews/display.v/SEC/Athletics%7CWelcome%20HC%20Fans%21"],["san-antonio-houston","https://www.saisd.net/o/samhouston/events"],["san-antonio-jefferson","https://www.saisd.net/o/jefferson/events"],["san-antonio-johnson","https://johnson.neisd.net/Student-Life/Discover-Your-Talents/Athletics/Football/"],["san-antonio-kennedy","https://www.eisd.net/o/jfk/live-feed"],["san-antonio-lanier","https://www.saisd.net/o/lanier/live-feed"]]);
 assert.ok(w.sources.slice(511,536).every(x=>x.contentFingerprint===null&&x.lastObservedAt===null&&x.reviewAfter==='2027-03-23'));
 assert.deepEqual(w.sources.at(-1),{slug:TAPPS_ALIGNMENT_ID,url:TAPPS_ALIGNMENT_URL,reviewAfter:'2026-12-23',contentFingerprint:null,lastObservedAt:null});
 const seen=new Set();const copy=structuredClone(w);for(let i=0;i<22;i++){const cohort=selectSourceCohort(copy);assert.equal(cohort.length,25);cohort.forEach(x=>seen.add(x.slug));copy.nextSourceIndex=(copy.nextSourceIndex+cohort.length)%copy.sources.length;}assert.equal(seen.size,537);
 for(const mutate of [w=>w.sources.push(w.sources.at(-1)),w=>w.sources.at(-1).url+='&activity=15',w=>w.sources[511].url=TAPPS_ALIGNMENT_URL]){
  const bad=structuredClone(w);mutate(bad);assert.throws(()=>validateLedger(bad,raw,'2026-12-23'));
 }
});
