import {batch041PreAssignmentView,batch041LiveEvidenceScope,batch041PendingView} from './football-b041-intake.mjs';
import {certifiedBatch040} from './football-b040-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH041_SOURCE_ROSTER as roster,BATCH041_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch041-prepared-evidence.ts';
import {BATCH041_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch041-authority-first-five.ts';

import {BATCH041_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch041-campus-identity-candidates.ts';
import {BATCH041_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch041-authority-second-five.ts';
import {BATCH041_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch041-authority-third-five.ts';
import {BATCH041_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch041-authority-fourth-five.ts';
import {BATCH041_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch041-authority-fifth-five.ts';
const groups=[BATCH041_AUTHORITY_FIRST_FIVE, BATCH041_AUTHORITY_SECOND_FIVE, BATCH041_AUTHORITY_THIRD_FIVE, BATCH041_AUTHORITY_FOURTH_FIVE, BATCH041_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
import {batch042PreAssignmentView} from './football-b042-intake.mjs';
const active=batch042PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
const reg=batch041PreAssignmentView(active);
assert.ok(batch041LiveEvidenceScope(batch041PendingView(active)));assert.ok(certifiedBatch040(reg));
test('B041 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces)).size,25);
 assert.ok(county.every(x=>x.source.startsWith('https://')&&x.county&&x.address));
 const pick=(slug)=>county.find(x=>x.slug===slug);
 assert.deepEqual([pick('prosper-richland').county,pick('prosper-richland').address],['collin','3450 PRAIRIE DR']);
 assert.match(pick('prosper-richland').source,/TABS2023015515/);
 assert.deepEqual(['psja-memorial','psja-north','psja-southwest'].map(x=>pick(x).address),['800 S ALAMO RD','500 E NOLANA LOOP','300 E JAVELINA DR']);
 assert.deepEqual(['quinlan-boles','quinlan-ford'].map(x=>pick(x).nces),['481074000540','483624004075']);
 assert.equal(new Set(county.map(x=>x.address)).size,25);
 for (const r of roster) {
   const found=reg.schoolRecords.filter(x=>x.slug===r.slug);
   assert.equal(found.length,1,r.slug);
   const [x]=found;
   assert.equal(x.status,'NOT_REVIEWED',r.slug);
   assert.equal(x.batch,null,r.slug);
   assert.equal(x.url,`https://texasdefined.com/texas-high-school-football-teams/${r.slug}`);
   for(const f of ['association','classification','division','district','format']) assert.equal(x[f],r[f],r.slug);
   assert.ok(!reg.batch.slugs.includes(r.slug)&&!reg.completedBatches.some(b=>b.slugs.includes(r.slug)),r.slug);
 }
});
test('B041 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
 const ids=actual.map(x=>x.slug),words=[],q=[],a=[],w=[];
 assert.deepEqual(ids,roster.slice(0,groups.length*5).map(r=>r.slug));
 for (const x of actual) {
   const r=roster.find(s=>s.slug===x.slug);
   for(const f of ['association','classification','division','district','format']) assert.equal(x[f],r[f],x.slug);
   assert.equal(x.overview.length,5);
   assert.ok(x.overview.join(' ').split(/\s+/).length>=225,x.slug);
   assert.equal(x.faq.length,6);
   assert.equal(x.milestones.length,3);
   assert.equal(new Set(x.milestones.map(m=>m.date)).size,3,x.slug);
   assert.ok(x.sources.every(s=>new URL(s).protocol==='https:'));
   assert.ok(x.milestones.every(m=>/^\d{4}/.test(m.date)&&m.title&&x.sources.includes(m.sourceUrl)&&m.sourceLabel));
   assert.ok(x.sources.includes(x.watch)&&x.schedule.sourceUrl===x.watch,x.slug);
   assert.ok(x.seo.title.length<=65&&x.seo.description.length>=75,x.slug);
   for(const f of ['coach','season','photo','venue']) assert.ok(!(f in x),x.slug);
   words.push(...x.overview); q.push(...x.faq.map(v=>v.question)); a.push(...x.faq.map(v=>v.answer));w.push(x.watch);
 }
 for(const arr of [words,q,a,w]) assert.equal(new Set(arr).size,arr.length);

});

test('B041 every reserved canonical has one exact official identity candidate',()=>{
 assert.deepEqual(identities.map(x=>x.slug),roster.slice(0,groups.length*5).map(x=>x.slug));
 assert.deepEqual(identities.map(x=>x.campusId),county.slice(0,groups.length*5).map(x=>x.nces));
 assert.equal(new Set(identities.map(x=>x.slug)).size,groups.length*5);
 assert.equal(new Set(identities.map(x=>x.campusId)).size,groups.length*5);
 assert.equal(new Set(identities.map(x=>x.identitySource)).size,groups.length*5);
 assert.ok(identities.every(x=>new URL(x.identitySource).protocol==='https:'&&x.schoolName&&!('colors' in x)));
 assert.ok(identities.every(x=>x.mascotEvidence==='DIRECT_OFFICIAL_NAME'?Boolean(x.mascot):x.mascot===null&&Boolean(x.note)));
 assert.ok(identities.every(x=>x.mascot&&x.mascotEvidence==='DIRECT_OFFICIAL_NAME'));


 assert.ok(actual.every(x=>{const id=identities.find(y=>y.slug===x.slug); return id.mascot===null || x.name.endsWith(id.mascot);}));
});

test('Priddy status is not promoted from old schedules or league assignment',()=>{const p=actual.find(x=>x.slug==='priddy');assert.equal(p.publicationStatus.hold,true);assert.equal(p.publicationStatus.historicalScheduleYear,2025);assert.equal(p.publicationStatus.verifiedCurrentVarsityActivity,null);assert.equal(p.publicationStatus.originalAlignmentOnly,true);assert.equal(p.publicationStatus.currentDistrictConfirmed,false);assert.ok(p.sources.includes('https://www.uiltexas.org/files/alignments/1AD2FB_Rvsd6-15.pdf'));assert.ok(p.sources.includes('https://zephyrisd.net/wp-content/uploads/2026/08/Copy-of-Zephyr-Football-Schedules-2026.pdf'));assert.ok(p.overview.some(x=>x.includes('June 15 revised UIL sheet lists only Blanket, Gustine, Mullin and Zephyr')));});

test('B041 four Prosper football programs remain unique, Richland county is not inferred from old point',()=>{const s=['prosper','prosper-richland','prosper-rock-hill','prosper-walnut-grove'];assert.deepEqual(s.map(k=>identities.find(x=>x.slug===k).mascot),['Eagles','Raiders','Blue Hawks','Wildcats']);assert.equal(new Set(s.map(k=>identities.find(x=>x.slug===k).campusId)).size,4);assert.deepEqual(s.map(k=>actual.find(x=>x.slug===k).classification),['6A','5A','6A','6A']);assert.equal(county.find(x=>x.slug==='prosper-richland').county,'collin');});

test('B041 PSJA Memorial, North, and Southwest identities remain separate',()=>{const s=['psja-memorial','psja-north','psja-southwest'];assert.deepEqual(s.map(k=>identities.find(x=>x.slug===k).mascot),['Wolverines','Raiders','Javelinas']);assert.equal(new Set(s.map(k=>identities.find(x=>x.slug===k).campusId)).size,3);assert.deepEqual(s.map(k=>actual.find(x=>x.slug===k).division),[1,null,2]);});

test('B041 all 25 exact records are accounted with only Priddy held',()=>{assert.equal(actual.length,25);assert.deepEqual(actual.map(x=>x.slug),roster.map(x=>x.slug));assert.deepEqual(actual.filter(x=>x.publicationStatus?.hold).map(x=>x.slug),['priddy']);assert.equal(identities.length,25);});
