import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH036_SOURCE_ROSTER as roster,BATCH036_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch036-prepared-evidence.ts';
import {BATCH036_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch036-authority-first-five.ts';

import {BATCH036_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch036-authority-second-five.ts';
import {BATCH036_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch036-authority-third-five.ts';
import {BATCH036_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch036-authority-fourth-five.ts';
import {BATCH036_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch036-authority-fifth-five.ts';
import {BATCH036_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch036-campus-identity-candidates.ts';
const groups=[BATCH036_AUTHORITY_FIRST_FIVE,BATCH036_AUTHORITY_SECOND_FIVE,BATCH036_AUTHORITY_THIRD_FIVE,BATCH036_AUTHORITY_FOURTH_FIVE,BATCH036_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
import {batch036PreAssignmentView} from './football-b036-intake.mjs';
import {batch037PreAssignmentView} from './football-b037-intake.mjs';
const active=batch037PreAssignmentView(batch038PreAssignmentView(batch039PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')))));
const reg=batch036PreAssignmentView(active);
if(active.batch.number===36)assert.notEqual(reg,active,'exact formal B036 assignment projects to immutable B035');
test('B036 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces)).size,25);
 const pick=s=>county.find(x=>x.slug===s);
 assert.deepEqual(['new-braunfels','new-braunfels-christian','new-braunfels-long-creek'].map(s=>pick(s).county),['comal','comal','guadalupe']);
 assert.equal(new Set(['new-caney','new-caney-porter','new-caney-west-fork'].map(s=>pick(s).address)).size,3);
 assert.match(pick('new-braunfels-christian').source,/TABS2024014862/);
 assert.ok(county.every(x=>x.county&&new URL(x.source).protocol==='https:'&&!('venue' in x)));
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
test('B036 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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
 const privatePrep=actual.find(x=>x.slug==='new-braunfels-christian');
 assert.equal(privatePrep.association,'NON_UIL_UNVERIFIED');
 assert.equal(privatePrep.district,null);
 assert.ok(privatePrep.sources.some(s=>s.includes('tapps.biz')));
 assert.deepEqual(['new-caney','new-caney-porter','new-caney-west-fork'].map(s=>actual.find(x=>x.slug===s).division),[1,2,2]);
 assert.match(actual.find(x=>x.slug==='muenster').overview.join(' '),/2A Division II title.*2A Division I District 6/);
 assert.match(actual.find(x=>x.slug==='mount-pleasant').overview.join(' '),/Titus County/);
 assert.match(actual.find(x=>x.slug==='mount-vernon').overview.join(' '),/Franklin County/);
});

test('B036 every reserved canonical has one exact official identity candidate',()=>{
 assert.deepEqual(identities.map(x=>x.slug),roster.map(x=>x.slug));
 assert.deepEqual(identities.map(x=>x.campusId),county.map(x=>x.nces));
 assert.equal(new Set(identities.map(x=>x.slug)).size,25);
 assert.equal(new Set(identities.map(x=>x.campusId)).size,25);
 assert.equal(new Set(identities.map(x=>x.identitySource)).size,25);
 assert.ok(identities.every(x=>new URL(x.identitySource).protocol==='https:'&&x.schoolName&&!('colors' in x)));
 assert.ok(identities.every(x=>x.mascotEvidence==='DIRECT_OFFICIAL_NAME'?Boolean(x.mascot):x.mascot===null&&Boolean(x.note)));
 assert.ok(identities.every(x=>x.mascot&&x.mascotEvidence==='DIRECT_OFFICIAL_NAME'));
 const newcastle=identities.find(x=>x.slug==='newcastle');
 assert.equal(newcastle.mascot,'Bobcats');
 assert.match(newcastle.identitySource,/newcastle_isd_parent_student_school_compact_2026-2027/);
 assert.match(newcastle.mascotProof,/Bobcat Strong/);
 assert.ok(actual.every(x=>{const id=identities.find(y=>y.slug===x.slug); return id.mascot===null || x.name.endsWith(id.mascot);}));
});
