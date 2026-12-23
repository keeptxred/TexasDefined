import {test} from 'node:test';
import {batch045PreAssignmentView} from './football-b045-intake.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH045_SOURCE_ROSTER as roster,BATCH045_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch045-prepared-evidence.ts';
import {BATCH045_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch045-authority-first-five.ts';

import {BATCH045_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch045-campus-identity-candidates.ts';
import {BATCH045_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch045-authority-second-five.ts';
import {BATCH045_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch045-authority-third-five.ts';
import {BATCH045_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch045-authority-fourth-five.ts';
import {BATCH045_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch045-authority-fifth-five.ts';
const groups=[BATCH045_AUTHORITY_FIRST_FIVE, BATCH045_AUTHORITY_SECOND_FIVE, BATCH045_AUTHORITY_THIRD_FIVE, BATCH045_AUTHORITY_FOURTH_FIVE, BATCH045_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
const actualRegistry=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'));
const reg=batch045PreAssignmentView(actualRegistry);
test('B045 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.slice(0,county.length).map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces)).size,county.length);
 assert.ok(county.every(x=>x.source.startsWith('https://')&&x.county&&x.address));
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
test('B045 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
 const ids=actual.map(x=>x.slug),words=[],q=[],a=[],w=[];
 assert.deepEqual(ids,roster.slice(0,groups.length*5).filter(r=>!county.find(c=>c.slug===r.slug)?.evidenceHold).map(r=>r.slug));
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

test('B045 every reserved canonical has one exact official identity candidate',()=>{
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

test('B045 Southwest Legacy protection is unchanged while exact current UIL placement is proven',()=>{const l=actual.find(x=>x.slug==='san-antonio-legacy');assert.equal(l.association,'NON_UIL_UNVERIFIED');assert.deepEqual([l.verifiedFootballAssociation.name,l.verifiedFootballAssociation.classification,l.verifiedFootballAssociation.district],['UIL','6A',30]);assert.ok(l.sources.includes(l.verifiedFootballAssociation.source));assert.deepEqual(county.slice(0,2).map(x=>x.nces),['483294003645','484095012867']);assert.equal(actual[0].district,28);});

test('B045 current exact Southwest Legacy physical campus is not the shared federal district address',()=>{const l=county.find(x=>x.slug==='san-antonio-legacy');assert.match(l.address,/4495 SW Verano Pkwy/);assert.match(l.source,/TABS2025011304/);assert.doesNotMatch(l.address,/11914/);});

test('B045 verifies independent Southwest campus and exact Edgewood Memorial football division',()=>{assert.equal(actual.find(x=>x.slug==='san-antonio-memorial').division,2);const d=county.find(x=>x.slug==='san-antonio-southwest');assert.match(d.address,/11960 Dragon/);assert.notEqual(d.address,county.find(x=>x.slug==='san-antonio-legacy').address);assert.notEqual(d.nces,county.find(x=>x.slug==='san-antonio-legacy').nces);});

test('B045 current San Antonio YMLA varsity record and Gabriel campus are independently evidenced',()=>{const l=actual.find(x=>x.slug==='san-antonio-young-mens-leadership');assert.equal(l.district,15);assert.ok(l.milestones.some(m=>m.date==='2026-08-31'&&m.sourceUrl.endsWith('12971033')));assert.match(county.find(x=>x.slug===l.slug).address,/415 Gabriel/);});

test('B045 San Perlita stays parked despite alignment and a separately described flag activity',()=>{const l=county.find(x=>x.slug==='san-perlita');assert.equal(l.evidenceHold,'CURRENT_VARSITY_PARTICIPATION_UNVERIFIED');assert.ok(!actual.some(x=>x.slug===l.slug));assert.equal(roster.find(x=>x.slug===l.slug).district,16);assert.equal(identities.find(x=>x.slug===l.slug).mascot,'Trojans');});

test('B045 exact 25 accounted, only San Perlita held, two active six-man schools and current campus moves',()=>{assert.equal(roster.length,25);assert.equal(identities.length,25);assert.equal(county.length,25);assert.equal(actual.length,24);assert.deepEqual(county.filter(x=>x.evidenceHold).map(x=>x.slug),['san-perlita']);for(const slug of ['sanderson','santa-anna']){const x=actual.find(x=>x.slug===slug);assert.equal(x.format,'6-Man');assert.ok(x.milestones.some(m=>m.sourceUrl.includes(slug==='sanderson'?'high-school-football':'97004071')));}assert.match(county.find(x=>x.slug==='sanger').address,/3001 FM 455/);assert.match(county.find(x=>x.slug==='sanford-fritch').address,/538 Eagle/);});
