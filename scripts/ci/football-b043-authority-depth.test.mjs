import {batch043PreAssignmentView} from './football-b043-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH043_SOURCE_ROSTER as roster,BATCH043_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch043-prepared-evidence.ts';
import {BATCH043_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch043-authority-first-five.ts';

import {BATCH043_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch043-campus-identity-candidates.ts';
import {BATCH043_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch043-authority-second-five.ts';
import {BATCH043_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch043-authority-third-five.ts';
import {BATCH043_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch043-authority-fourth-five.ts';
import {BATCH043_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch043-authority-fifth-five.ts';
const groups=[BATCH043_AUTHORITY_FIRST_FIVE, BATCH043_AUTHORITY_SECOND_FIVE, BATCH043_AUTHORITY_THIRD_FIVE, BATCH043_AUTHORITY_FOURTH_FIVE, BATCH043_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
const raw=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'));
const reg=batch043PreAssignmentView(raw);
test('B043 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.slice(0,county.length).map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces)).size,county.length);
 assert.ok(county.every(x=>x.source.startsWith('https://')&&x.county&&x.address));
 assert.deepEqual(county.slice(0,5).map(x=>x.nces),['480000304219','483765004221','483765011000','483771004225','483774004228']);
 assert.deepEqual(county.slice(1,3).map(x=>[x.county,x.address]),[['rockwall','901 YELLOWJACKET LN'],['rockwall','801 LAURENCE DR']]);
 assert.equal(county[3].address,'210 ALVIN AILEY');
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
test('B043 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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

test('B043 every reserved canonical has one exact official identity candidate',()=>{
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

test('B043 Roscoe postal labels never collapse campuses or formats',()=>{assert.deepEqual(county.slice(6,8).map(x=>[x.slug,x.nces,x.address]),[['roscoe-collegiate','483786004238','1101 W 7TH ST'],['roscoe-highland','482319002353','6625 FM 608']]);assert.deepEqual(actual.slice(6,8).map(x=>x.format),['11-Man','6-Man']);});

test('B043 Round Rock district does not imply a shared county or identity',()=>{const rr=county.slice(12,15);assert.deepEqual(rr.map(x=>[x.slug,x.county,x.nces]),[['round-rock','williamson','483808004254'],['round-rock-cedar-ridge','williamson','483808011097'],['round-rock-mcneil','travis','483808006469']]);assert.notEqual(county[9].address,county[10].address);});

test('B043 county guard distinguishes Austin postal campuses and Royse City official reporting',()=>{assert.deepEqual(county.filter(x=>['round-rock-mcneil','round-rock-westwood','royse-city'].includes(x.slug)).map(x=>[x.slug,x.county]),[['round-rock-mcneil','travis'],['round-rock-westwood','williamson'],['royse-city','hunt']]);assert.match(county.find(x=>x.slug==='royse-city').countyCorroboration,/txdot/);});

test('B043 complete 25 physical campuses, strict distinct identities and no unreported hold',()=>{assert.equal(county.length,25);assert.equal(actual.length,25);assert.equal(identities.length,25);assert.deepEqual(actual.map(x=>x.slug),roster.map(x=>x.slug));assert.ok(actual.every(x=>!x.publicationStatus?.hold));assert.deepEqual(county.slice(20).map(x=>x.county),['karnes','cherokee','uvalde','jefferson','grayson']);assert.notEqual(identities.find(x=>x.slug==='runge').campusId,identities.find(x=>x.slug==='sabinal').campusId);});
