import {batch050PreAssignmentView} from './football-b050-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH050_SOURCE_ROSTER as roster,BATCH050_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch050-prepared-evidence.ts';

import {BATCH050_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch050-campus-identity-candidates.ts';
import {BATCH050_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch050-authority-first-five.ts';
import {BATCH050_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch050-authority-second-five.ts';
import {BATCH050_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch050-authority-third-five.ts';
import {BATCH050_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch050-authority-fourth-five.ts';
import {BATCH050_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch050-authority-fifth-five.ts';
const groups=[BATCH050_AUTHORITY_FIRST_FIVE, BATCH050_AUTHORITY_SECOND_FIVE, BATCH050_AUTHORITY_THIRD_FIVE, BATCH050_AUTHORITY_FOURTH_FIVE, BATCH050_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
const raw=JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8'));const reg=batch050PreAssignmentView(raw);
test('B050 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
 assert.equal(roster.length,25);
 assert.equal(new Set(roster.map(r=>r.slug)).size,25);
 assert.deepEqual(county.map(x=>x.slug),roster.slice(0,county.length).map(x=>x.slug));
 assert.equal(new Set(county.map(x=>x.nces??x.programId)).size,county.length);
 assert.ok(county.every(x=>x.source.startsWith('https://')&&(x.county&&x.address || x.evidenceHold && x.programId && x.county===null && x.address===null)));
 assert.equal(new Set(county.filter(x=>x.address).map(x=>x.address)).size,county.filter(x=>x.address).length);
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
test('B050 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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

test('B050 every reserved canonical has one exact official identity candidate',()=>{
 assert.deepEqual(identities.map(x=>x.slug),roster.slice(0,groups.length*5).map(x=>x.slug));
 assert.deepEqual(identities.map(x=>x.campusId),county.slice(0,groups.length*5).map(x=>x.nces));
 assert.equal(new Set(identities.map(x=>x.slug)).size,groups.length*5);
 assert.equal(new Set(identities.map(x=>x.campusId??x.programId)).size,groups.length*5);
 assert.equal(new Set(identities.map(x=>x.identitySource)).size,groups.length*5);
 assert.ok(identities.every(x=>new URL(x.identitySource).protocol==='https:'&&x.schoolName&&!('colors' in x)));
 assert.ok(identities.every(x=>x.mascotEvidence==='DIRECT_OFFICIAL_NAME'?Boolean(x.mascot):x.mascot===null&&Boolean(x.note)));
 assert.ok(identities.every(x=>x.mascot && x.mascotEvidence==='DIRECT_OFFICIAL_NAME' || x.mascot===null && actual.some(y=>y.slug===x.slug&&y.evidenceHold)));


 assert.ok(actual.every(x=>{const id=identities.find(y=>y.slug===x.slug); return id.mascot===null || x.name.endsWith(id.mascot);}));
});


test('B050 guards three Tyler identities and Valley physical GIS',()=>{assert.equal(new Set(identities.filter(x=>x.slug.startsWith('tyler')).map(x=>x.campusId)).size,3);assert.equal(county.find(x=>x.slug==='turkey-valley').county,'briscoe');assert.match(county.find(x=>x.slug==='turkey-valley').source,/census.gov/);});

test('B050 second five: active charter league, separate venues and evidence holds',()=>{
 const h=BATCH050_AUTHORITY_SECOND_FIVE['uplift-hampton-prep'], u=BATCH050_AUTHORITY_SECOND_FIVE.utopia;
 assert.equal(h.association,'UIL'); assert.equal(h.verifiedFootballAssociation.abbreviation,'TCSAAL'); assert.equal(h.evidenceHold,'STALE_PROTECTED_UIL_ASSOCIATION'); assert.equal(u.evidenceHold,'VARSITY_FOOTBALL_UNVERIFIED'); assert.equal(u.schedule.kind,'EVIDENCE_ONLY'); assert.ok(!u.verifiedFootballAssociation);
 assert.ok(BATCH050_AUTHORITY_SECOND_FIVE['universal-city-randolph'].milestones.some(m=>m.sourceUrl.includes('3AD1FB_Rvsd11-4')));
 assert.ok(BATCH050_AUTHORITY_SECOND_FIVE['valera-panther-creek'].milestones.some(m=>m.sourceUrl.includes('1AD2FB_Rvsd6-15')));
});

test('B050 third five pins geographic Valley Mills and holds Van Horn',()=>{const m=county.find(x=>x.slug==='valley-mills');assert.equal(m.county,'mclennan');assert.match(m.source,/-97\.453589/);assert.match(m.campusPointSource,/484376004977/);assert.equal(BATCH050_AUTHORITY_THIRD_FIVE['van-horn'].schedule.kind,'EVIDENCE_ONLY');});

test('B050 fourth source slice has five exact entries',()=>{assert.equal(Object.keys(BATCH050_AUTHORITY_FOURTH_FIVE).length,5);});

test('B050 fifth source slice has five exact entries',()=>{assert.equal(Object.keys(BATCH050_AUTHORITY_FIFTH_FIVE).length,5);});
