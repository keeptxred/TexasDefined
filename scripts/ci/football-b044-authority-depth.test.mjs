import {batch044PreAssignmentView} from './football-b044-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH044_SOURCE_ROSTER as roster,BATCH044_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch044-prepared-evidence.ts';
import {BATCH044_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch044-authority-first-five.ts';

import {BATCH044_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch044-campus-identity-candidates.ts';
import {BATCH044_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch044-authority-second-five.ts';
import {BATCH044_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch044-authority-third-five.ts';
import {BATCH044_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch044-authority-fourth-five.ts';
import {BATCH044_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch044-authority-fifth-five.ts';
const groups=[BATCH044_AUTHORITY_FIRST_FIVE, BATCH044_AUTHORITY_SECOND_FIVE, BATCH044_AUTHORITY_THIRD_FIVE, BATCH044_AUTHORITY_FOURTH_FIVE, BATCH044_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
const reg=batch044PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
test('B044 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.slice(0,county.length).map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces)).size,county.length);
 assert.ok(county.every(x=>x.source.startsWith('https://')&&x.county&&x.address));
 assert.deepEqual(county.slice(0,5).map(x=>x.nces),['481770011031','483852004287','483858004288','483870004302','482160007458']);
 assert.deepEqual([county[2].county,county[2].address],['bell','3689 FM 2484']);
 assert.match(county[2].source,/TABS2024021879/);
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
test('B044 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
 const ids=actual.map(x=>x.slug),words=[],q=[],a=[],w=[];
 assert.deepEqual(ids,roster.slice(0,groups.length*5).map(r=>r.slug));
 for (const x of actual) {
   const r=roster.find(s=>s.slug===x.slug);
   for(const f of ['association','classification','division','district','format']) assert.equal(x[f],r[f],x.slug);
   assert.equal(x.overview.length,5);
   assert.ok(x.overview.join(' ').split(/\s+/).length>=225,x.slug);
   assert.equal(x.faq.length,x.verifiedFootballAssociation?7:6);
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

test('B044 every reserved canonical has one exact official identity candidate',()=>{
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

test('B044 private football records do not inherit or overwrite UIL registry placement',()=>{const p=actual.find(x=>x.slug==='san-antonio-antonian');assert.equal(p.association,'NON_UIL_UNVERIFIED');assert.equal(p.verifiedFootballAssociation.name,'TAPPS');assert.equal(p.verifiedFootballAssociation.currentDivision,'Division I');assert.ok(p.sources.includes(p.verifiedFootballAssociation.source));assert.equal(actual.find(x=>x.slug==='san-angelo-texas-leadership').association,'UIL');});

test('B044 current dated UIL placement beats stale Churchill campus text and preserves exact private IDs',()=>{assert.equal(actual.find(x=>x.slug==='san-antonio-churchill').district,28);assert.deepEqual(county.slice(11,13).map(x=>x.nces),['A1503654','A0109455']);for(const slug of ['san-antonio-central-catholic','san-antonio-christian']){const p=actual.find(x=>x.slug===slug);assert.equal(p.association,'NON_UIL_UNVERIFIED');assert.equal(p.verifiedFootballAssociation.name,'TAPPS');assert.equal(p.verifiedFootballAssociation.currentDistrict,slug==='san-antonio-central-catholic'?'District 2':'District 3');assert.ok(p.sources.includes(p.verifiedFootballAssociation.source));}});

test('B044 Holy Cross TAPPS current official placement does not overwrite UIL registry',()=>{const p=actual.find(x=>x.slug==='san-antonio-holy-cross');assert.equal(p.association,'NON_UIL_UNVERIFIED');assert.equal(p.verifiedFootballAssociation.name,'TAPPS');assert.equal(p.verifiedFootballAssociation.currentDistrict,'District 3');assert.ok(p.sources.includes(p.verifiedFootballAssociation.source));assert.equal(county.find(x=>x.slug===p.slug).nces,'A2103726');});

test('B044 complete exact 25 with four additive TAPPS records and no guessed current football placements',()=>{assert.equal(actual.length,25);assert.equal(identities.length,25);assert.equal(county.length,25);assert.deepEqual(actual.map(x=>x.slug),roster.map(x=>x.slug));assert.deepEqual(actual.filter(x=>x.verifiedFootballAssociation?.name==='TAPPS').map(x=>x.slug),['san-antonio-antonian','san-antonio-central-catholic','san-antonio-christian','san-antonio-holy-cross']);assert.ok(actual.filter(x=>x.verifiedFootballAssociation).every(x=>x.verifiedFootballAssociation.currentSeason==='2026–27'&&x.verifiedFootballAssociation.alignmentSource.includes('academicYear=3')));});
