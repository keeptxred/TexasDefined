import {batch041PreAssignmentView} from './football-b041-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {batch040PreAssignmentView,batch040LiveEvidenceScope,batch040PreGraduationView,certifiedBatch040} from './football-b040-intake.mjs';
import {certifiedBatch039} from './football-b039-intake.mjs';
import {BATCH040_SOURCE_ROSTER as roster,BATCH040_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch040-prepared-evidence.ts';
import {BATCH040_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch040-authority-first-five.ts';

import {BATCH040_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch040-campus-identity-candidates.ts';
import {BATCH040_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch040-authority-second-five.ts';
import {BATCH040_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch040-authority-third-five.ts';
import {BATCH040_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch040-authority-fourth-five.ts';
import {BATCH040_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch040-authority-fifth-five.ts';
const groups=[BATCH040_AUTHORITY_FIRST_FIVE, BATCH040_AUTHORITY_SECOND_FIVE, BATCH040_AUTHORITY_THIRD_FIVE, BATCH040_AUTHORITY_FOURTH_FIVE, BATCH040_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
const latest=batch041PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
assert.ok(certifiedBatch040(latest),'exact historical certified B040');
const active=batch040PreGraduationView(latest);assert.notEqual(active,latest);assert.equal(batch040LiveEvidenceScope(latest),false);
const reg=batch040PreAssignmentView(active);
test('B040 formal assignment reserves exactly the audited historical 25',()=>{
 assert.notEqual(reg,active);assert.ok(batch040LiveEvidenceScope(active));assert.ok(certifiedBatch039(reg));
 assert.deepEqual(active.schoolRecords.filter(r=>r.batch===40).map(r=>[r.slug,r.status]),roster.map(r=>[r.slug,'NOT_REVIEWED']));
 assert.deepEqual(active.counts,reg.counts);assert.deepEqual(active.completedBatches,reg.completedBatches);
});
test('B040 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces)).size,25);
 assert.ok(county.every(x=>x.source.startsWith('https://nces.ed.gov/')&&x.county&&x.address));
 const pick=(slug)=>county.find(x=>x.slug===slug);
 assert.equal(pick('pharr-san-juan-alamo').address,'805 W RIDGE RD');
 assert.equal(pick('poteet').county,'atascosa');
 assert.deepEqual(['pflugerville','pflugerville-connally','pflugerville-hendrickson','pflugerville-weiss'].map(x=>pick(x).county),['travis','travis','travis','travis']);
 assert.deepEqual(['plano','plano-east','plano-west'].map(x=>pick(x).county),['collin','collin','collin']);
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
test('B040 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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

test('B040 every reserved canonical has one exact official identity candidate',()=>{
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

test('three Plano campuses carry distinct mascots and school IDs',()=>{const schools=['plano','plano-east','plano-west'];assert.deepEqual(schools.map(s=>identities.find(x=>x.slug===s).mascot),['Wildcats','Panthers','Wolves']);assert.equal(new Set(schools.map(s=>identities.find(x=>x.slug===s).campusId)).size,3);});

test('B040 all 25 reservations have drafted authority profiles and distinct identity records',()=>{assert.equal(actual.length,25);assert.deepEqual(actual.map(x=>x.slug),roster.map(x=>x.slug));assert.equal(identities.length,25);});
