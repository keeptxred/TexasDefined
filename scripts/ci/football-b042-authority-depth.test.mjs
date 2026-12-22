import {batch042PreAssignmentView} from './football-b042-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH042_SOURCE_ROSTER as roster,BATCH042_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch042-prepared-evidence.ts';
import {BATCH042_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch042-authority-first-five.ts';

import {BATCH042_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch042-campus-identity-candidates.ts';
import {BATCH042_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch042-authority-second-five.ts';
import {BATCH042_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch042-authority-third-five.ts';
import {BATCH042_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch042-authority-fourth-five.ts';
import {BATCH042_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch042-authority-fifth-five.ts';
const groups=[BATCH042_AUTHORITY_FIRST_FIVE, BATCH042_AUTHORITY_SECOND_FIVE, BATCH042_AUTHORITY_THIRD_FIVE, BATCH042_AUTHORITY_FOURTH_FIVE, BATCH042_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
const reg=batch042PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
test('B042 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.slice(0,county.length).map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces)).size,county.length);
 assert.ok(county.every(x=>x.source.startsWith('https://')&&x.county&&x.address));
 assert.deepEqual(county.slice(0,5).map(x=>x.nces),['483696008005','483702004151','483702004124','483702004138','483702004148']);
 assert.equal(county[0].county,'navarro');
 assert.equal(county[3].address,'9449 CHURCH RD');
 assert.equal(new Set(county.map(x=>x.address)).size,county.length);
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
test('B042 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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

test('B042 every reserved canonical has one exact official identity candidate',()=>{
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

test('B042 separates four Lamar CISD campus points and placement',()=>{const four=county.slice(6,10);assert.deepEqual(four.map(x=>x.address),['4400 FM 723','8181 FM 762','7600 KOEBLEN RD','24945 EASTON RAMSEY WAY']);assert.ok(four.every(x=>x.county==='fort-bend'));assert.deepEqual(actual.slice(6,10).map(x=>[x.classification,x.division,x.district]),[['6A',null,23],['6A',null,23],['5A',1,11],['5A',2,11]]);});

test('B042 separates Rio names, current divisions and actual source scope',()=>{const four=county.slice(11,15);assert.deepEqual(four.map(x=>[x.slug,x.county]),[['rio-grande-city','starr'],['rio-grande-city-grulla','starr'],['rio-hondo','cameron'],['rio-vista','johnson']]);assert.deepEqual(actual.slice(11,15).map(x=>[x.classification,x.division,x.district]),[['5A',1,16],['4A',2,16],['3A',1,16],['3A',2,5]]);});

test('B042 final 25 exact physical county and campus identities; no candidate silently held or swapped',()=>{assert.equal(county.length,25);assert.equal(actual.length,25);assert.equal(identities.length,25);assert.equal(new Set(county.map(x=>x.nces)).size,25);assert.deepEqual(actual.map(x=>x.slug),roster.map(x=>x.slug));assert.ok(actual.every(x=>!x.publicationStatus?.hold));assert.equal(identities.find(x=>x.slug==='robstown').mascot,'Cotton Pickers');assert.equal(county.find(x=>x.slug==='rockport-fulton').county,'aransas');});
