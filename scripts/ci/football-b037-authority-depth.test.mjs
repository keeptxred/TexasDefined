import {batch039PreAssignmentView} from './football-b039-intake.mjs';
import {batch038PreAssignmentView} from './football-b038-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH037_SOURCE_ROSTER as roster,BATCH037_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch037-prepared-evidence.ts';
import {BATCH037_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch037-authority-first-five.ts';

import {BATCH037_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch037-campus-identity-candidates.ts';
import {BATCH037_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch037-authority-second-five.ts';
import {BATCH037_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch037-authority-third-five.ts';
import {BATCH037_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch037-authority-fourth-five.ts';
import {BATCH037_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch037-authority-fifth-five.ts';
const groups=[BATCH037_AUTHORITY_FIRST_FIVE,BATCH037_AUTHORITY_SECOND_FIVE,BATCH037_AUTHORITY_THIRD_FIVE,BATCH037_AUTHORITY_FOURTH_FIVE,BATCH037_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
import {batch037PreAssignmentView} from './football-b037-intake.mjs';
const active=batch038PreAssignmentView(batch039PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'))));
const reg=batch037PreAssignmentView(active);
if(active.batch.number===37)assert.notEqual(reg,active,'exact B037 formal intake projects to immutable B036');
test('B037 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces)).size,25);
 const pick=s=>county.find(x=>x.slug===s);
 assert.deepEqual(['northwest','northwest-eaton'].map(s=>pick(s).county),['denton','tarrant']);
 assert.equal(county.filter(x=>x.slug.startsWith('northside-')&&x.county==='bexar').length,12);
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
test('B037 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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
 assert.match(actual.find(x=>x.slug==='north-crowley').overview.join(' '),/6A District 11.*6A Division II/);
 assert.match(actual.find(x=>x.slug==='newton').overview.join(' '),/Wall as champion and Newton as runner-up/);
});

test('B037 every reserved canonical has one exact official identity candidate',()=>{
 assert.deepEqual(identities.map(x=>x.slug),roster.slice(0,groups.length*5).map(x=>x.slug));
 assert.deepEqual(identities.map(x=>x.campusId),county.slice(0,groups.length*5).map(x=>x.nces));
 assert.equal(new Set(identities.map(x=>x.slug)).size,groups.length*5);
 assert.equal(new Set(identities.map(x=>x.campusId)).size,groups.length*5);
 assert.equal(new Set(identities.map(x=>x.identitySource)).size,groups.length*5);
 assert.ok(identities.every(x=>new URL(x.identitySource).protocol==='https:'&&x.schoolName&&!('colors' in x)));
 assert.ok(identities.every(x=>x.mascotEvidence==='DIRECT_OFFICIAL_NAME'?Boolean(x.mascot):x.mascot===null&&Boolean(x.note)));
 assert.ok(identities.every(x=>x.mascot&&x.mascotEvidence==='DIRECT_OFFICIAL_NAME'));
 assert.equal(identities.length,25);
 assert.equal(actual.length,25);
 assert.ok(actual.every(x=>{const id=identities.find(y=>y.slug===x.slug); return id.mascot===null || x.name.endsWith(id.mascot);}));
});
