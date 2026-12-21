import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH038_SOURCE_ROSTER as roster,BATCH038_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch038-prepared-evidence.ts';
import {BATCH038_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch038-authority-first-five.ts';

import {BATCH038_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch038-campus-identity-candidates.ts';
import {BATCH038_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch038-authority-second-five.ts';
import {BATCH038_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch038-authority-third-five.ts';
import {BATCH038_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch038-authority-fourth-five.ts';
import {BATCH038_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch038-authority-fifth-five.ts';
const groups=[BATCH038_AUTHORITY_FIRST_FIVE,BATCH038_AUTHORITY_SECOND_FIVE, BATCH038_AUTHORITY_THIRD_FIVE, BATCH038_AUTHORITY_FOURTH_FIVE, BATCH038_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
assert.equal(actual.length,25,'all five reserved slices are required');
const reg=batch038PreAssignmentView(batch039PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'))));
test('B038 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces)).size,25);
 const pick=s=>county.find(x=>x.slug===s);
 assert.deepEqual(['northwest-nelson','oakridge-arlington','oakwood','odessa','odessa-permian','olfen'].map(s=>pick(s).county),['denton','tarrant','leon','ector','ector','runnels']);
 assert.notEqual(pick('odessa').address,pick('odessa-permian').address);
 assert.match(pick('oakridge-arlington').source,/TABS2019011616/);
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
test('B038 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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
 const privateProfile=actual.find(x=>x.slug==='oakridge-arlington');
 assert.equal(privateProfile.association,'NON_UIL_UNVERIFIED');
 assert.equal(privateProfile.district,null);
 assert.deepEqual([privateProfile.nonUilAssociationEvidence.association,privateProfile.nonUilAssociationEvidence.class,privateProfile.nonUilAssociationEvidence.year],['SPC','3A','2026']);
 assert.ok(privateProfile.sources.includes(privateProfile.nonUilAssociationEvidence.championshipSource));
 const olfen=actual.find(x=>x.slug==='olfen').verifiedVarsityActivity;
 assert.deepEqual([olfen.season,olfen.verifiedDate,olfen.place,olfen.historicalSchoolSchedule,olfen.result],[2026,'2026-10-22','Trent','2024',null]);
 assert.ok(olfen.verifiedSource.startsWith('https://www.trentisd.org/'));
 assert.match(actual.find(x=>x.slug==='odessa').overview.join(' '),/1946.*did not belong to the Permian Panthers/);
});

test('B038 every reserved canonical has one exact official identity candidate',()=>{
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
