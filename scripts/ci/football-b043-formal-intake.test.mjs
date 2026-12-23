import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {assignBatch043,batch043PreAssignmentView,batch043LiveEvidenceScope,B043_ROWS} from './football-b043-intake.mjs';
import {certifiedBatch042} from './football-b042-intake.mjs';
import {validateLedger,selectSourceCohort} from '../data/check-football-authority-official-sources.mjs';
const raw=JSON.parse(readFileSync('docs/football-authority/REGISTRY.json','utf8'));
const base=batch043PreAssignmentView(raw);
test('exact B043 intake reverses to protected B042, preserves all four holds and 1026/266',()=>{
 assert.ok(certifiedBatch042(base));const next=assignBatch043(base);
 assert.deepEqual(next.counts,base.counts);assert.equal(next.counts.VERIFIED,1026);assert.equal(next.counts.NOT_REVIEWED,266);assert.deepEqual(next.completedBatches,base.completedBatches);
 assert.deepEqual(next.schoolRecords.filter((x,i)=>x!==base.schoolRecords[i]).map(x=>[x.id,x.slug,x.url]),B043_ROWS);assert.deepEqual(batch043PreAssignmentView(next),base);assert.ok(batch043LiveEvidenceScope(next));
 for(const [slug,batch] of [['mesquite-ptaa',34],['pathway-academy',39],['pawnee',39],['priddy',41]]){const old=base.schoolRecords.find(x=>x.slug===slug);assert.equal(old.status,'NOT_REVIEWED');assert.equal(old.batch,batch);assert.deepEqual(next.schoolRecords.find(x=>x.slug===slug),old);}
});
test('exact B043 intake rejects forged order, changed counts, canonical URL, certification and previous holds',()=>{
 const next=assignBatch043(base);
 for(const mutate of [r=>r.batch.slugs.reverse(),r=>r.counts.VERIFIED++,r=>r.schoolRecords.find(x=>x.batch===43).url='/wrong',r=>r.schoolRecords.find(x=>x.batch===43).status='VERIFIED',r=>r.schoolRecords.find(x=>x.slug==='priddy').batch=null,r=>r.completedBatches[0].number=-1]){
 const bad=structuredClone(next);mutate(bad);assert.equal(batch043PreAssignmentView(bad),bad);assert.throws(()=>batch043LiveEvidenceScope(bad));}
});
test('exact 25 additional source-watch URLs; no duplicate or forged host, bounded 21-run rotation',()=>{
 const currentWatch=JSON.parse(readFileSync('docs/football-authority/official-source-watch.json','utf8'));const watch=raw.batch.number===44?{...currentWatch,sources:currentWatch.sources.slice(0,511),nextSourceIndex:currentWatch.nextSourceIndex%511}:currentWatch;assert.equal(validateLedger(watch,raw,'2026-12-22'),511);
 assert.deepEqual(watch.sources.slice(-25).map(x=>[x.slug,x.url]),[["rocksprings","https://rockspringsisd.net/calendarsschedules"],["rockwall","https://fan.hudl.com/usa/tx/rockwall/organization/6378/rockwall-high-school/team/16686/boys-varsity-football"],["rockwall-heath","https://rockwallathletics.rankone.com/Website/Sports/Schedule/9b0e9bc9-cefd-45ad-95b4-c345478e0774/3/0201468a-640e-4230-801c-e8fb300612ea"],["rogers","https://rogersisd.org/schedules"],["roma","https://rhs.romaisd.com/clubs-and-athletics"],["ropes","https://www.ropesisd.us/athletics/football"],["roscoe-collegiate","https://www.roscoe.esc14.net/page/risd.athletics"],["roscoe-highland","https://www.highland.esc14.net/o/hisd/page/athletics"],["rosebud-lott","https://www.rlisd.org/o/rlhs/page/hs-football"],["rosenberg-lamar-consolidated","https://www.golchsmustangs.com/sport/football/boys/?tab=schedule"],["rosenberg-terry","https://www.gothsrangers.com/sport/football/boys/"],["rotan","https://www.rotan.org/page/schedules"],["round-rock","https://www.roundrockdragons.com/sport/football/mens/?tab=schedule"],["round-rock-cedar-ridge","https://cedarridge.roundrockisd.org/athletics/"],["round-rock-mcneil","https://www.mcneilmavericks.org/schedule/games/varsity"],["round-rock-stony-pt","https://stonypoint.roundrockisd.org/athletics/"],["round-rock-westwood","https://www.westwoodwarriorsfb.com/schedule"],["royal","https://www.royal-isd.net/o/high-school/live-feed/"],["royse-city","https://www.rcisd.org/documents/district/departments/athletics/rchs-football/25712428"],["rule","https://www.rule.esc14.net/vnews/display.v/ART/6692b6c6f1886"],["runge","https://www.rungeisd.org/vnews/display.v/SEC/Athletics%20Department%7CFootball"],["rusk","https://www.ruskathletics.com/sport/football/boys/?tab=schedule"],["sabinal","https://www.sabinalisd.net/athletics"],["sabine-pass","https://www.sabinepass.net/live-feed"],["sadler-s-and-s-consolidated","https://www.sscisd.net/66988"]]);
 assert.ok(watch.sources.slice(-25).every(x=>x.contentFingerprint===null&&x.lastObservedAt===null&&x.reviewAfter==='2027-03-22'));
 const visited=new Set();const copy=structuredClone(watch);for(let i=0;i<21;i++){const group=selectSourceCohort(copy);assert.equal(group.length,25);group.forEach(x=>visited.add(x.slug));copy.nextSourceIndex=(copy.nextSourceIndex+group.length)%copy.sources.length;}assert.equal(visited.size,511);
 const bad=structuredClone(watch);bad.sources.push(bad.sources.at(-1));assert.throws(()=>validateLedger(bad,raw,'2026-12-22'));const badHost=structuredClone(watch);badHost.sources.at(-1).url='https://invalid.invalid/';assert.throws(()=>validateLedger(badHost,raw,'2026-12-22'));
});
