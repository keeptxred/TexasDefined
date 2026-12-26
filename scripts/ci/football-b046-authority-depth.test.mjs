import {batch046PreAssignmentView} from './football-b046-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH046_SOURCE_ROSTER as roster,BATCH046_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch046-prepared-evidence.ts';
import {BATCH046_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch046-authority-first-five.ts';

import {BATCH046_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch046-campus-identity-candidates.ts';
import {BATCH046_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch046-authority-second-five.ts';
import {BATCH046_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch046-authority-third-five.ts';
import {BATCH046_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch046-authority-fourth-five.ts';
import {BATCH046_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch046-authority-fifth-five.ts';
const groups=[BATCH046_AUTHORITY_FIRST_FIVE, BATCH046_AUTHORITY_SECOND_FIVE, BATCH046_AUTHORITY_THIRD_FIVE, BATCH046_AUTHORITY_FOURTH_FIVE, BATCH046_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
const reg=batch046PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
test('B046 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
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
test('B046 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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

test('B046 every reserved canonical has one exact official identity candidate',()=>{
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

test('B046 current academy and Cameron campuses are distinct and use exact football divisions',()=>{assert.equal(county[0].nces,'483930007019');assert.match(county[0].address,/1055 W Santa Gertrudis/);assert.deepEqual(actual.slice(1,3).map(x=>[x.classification,x.division,x.district]),[['2A',2,16],['3A',2,16]]);assert.deepEqual(county.slice(1,3).map(x=>x.county),['cameron','cameron']);});

test('B046 Schertz public and private campuses are distinct and school-wide TAPPS class is not football class',()=>{const p=actual.find(x=>x.slug==='schertz-john-paul-ii');assert.equal(p.association,'NON_UIL_UNVERIFIED');assert.equal(p.verifiedFootballAssociation.name,'TAPPS');assert.equal(p.verifiedFootballAssociation.currentDivision,'Division V');assert.equal(p.verifiedFootballAssociation.currentDistrict,null);assert.equal(county.find(x=>x.slug===p.slug).county,'comal');assert.equal(county.find(x=>x.slug==='schertz-clemens').county,'guadalupe');assert.ok(p.milestones.some(m=>m.date==='2026-09-25'));});

test('B046 Texas Seymour game is official and Seguin Matadors are the Guadalupe campus',()=>{const s=actual.find(x=>x.slug==='seymour');assert.ok(s.milestones.some(m=>m.date==='2026-10-16'&&m.sourceUrl.includes('uiltexas.org/football/state-team-mp')));assert.match(county.find(x=>x.slug===s.slug).address,/500 Stadium/);assert.equal(county.find(x=>x.slug==='seguin').county,'guadalupe');assert.ok(actual.find(x=>x.slug==='seguin').name.endsWith('Matadors'));});

test('B046 Shamrock enrollment band never replaces current football placement and King playoff division is not a district value',()=>{const s=actual.find(x=>x.slug==='shamrock');assert.deepEqual([s.classification,s.division,s.district],['2A',2,5]);assert.ok(s.milestones.some(m=>m.sourceUrl.includes('26-28_Rank')));const k=actual.find(x=>x.slug==='sheldon-king');assert.deepEqual([k.classification,k.division,k.district],['6A',null,17]);assert.ok(k.overview.some(p=>p.includes('defeated North Crowley 41–24')));});

test('B046 complete exact 25 with positive current varsity at both last six-man schools',()=>{assert.equal(actual.length,25);assert.equal(identities.length,25);assert.equal(county.length,25);assert.deepEqual(actual.map(x=>x.slug),roster.map(x=>x.slug));for(const slug of ['sidney','sierra-blanca']){const x=actual.find(x=>x.slug===slug);assert.equal(x.format,'6-Man');assert.ok(x.milestones.some(m=>m.sourceUrl.includes(slug==='sidney'?'sidney.esc14.net/upload':'sierrablancaisd.net/administration/calendaraa')));}assert.deepEqual(actual.filter(x=>x.verifiedFootballAssociation?.name==='TAPPS').map(x=>x.slug),['schertz-john-paul-ii']);});

test('B046 Santa Maria facility, Seymour mascot, and TAPPS exact current placement use distinct official evidence',()=>{
 const s=actual.find(x=>x.slug==='santa-maria'), c=county.find(x=>x.slug===s.slug);
 assert.equal(c.address,'11224 Military Hwy, Santa Maria, TX 78592');
 assert.equal(c.county,'cameron'); assert.equal(c.nces,'483933021157');
 assert.equal(c.source,'https://resources.finalsite.net/images/v1738691726/smisdnet/nvkgco4digmv1wbconx1/TAPRReport2023-2024HighSchool_1.pdf'); assert.equal(c.addressSource,'https://www.tdlr.texas.gov/TABS/Search/Print/TABS2022013719');
 assert.ok(s.sources.includes(c.source)&&s.sources.includes(c.addressSource)&&s.sources.includes('https://smhs.smisd.net/visit'));
 assert.ok(s.overview.join(' ').includes('not a guaranteed public entrance'));
 assert.ok(s.faq.some(x=>x.answer.includes('11224 Military Highway')));
 assert.ok(!JSON.stringify(s.sources).includes('stisd.net/our-families/transportation'));
 const se=actual.find(x=>x.slug==='seymour'), id=identities.find(x=>x.slug===se.slug);
 assert.equal(id.mascot,'Panthers'); assert.equal(id.identitySource,'https://www.seymour-isd.net/');
 assert.ok(se.sources.includes(id.identitySource)&&!se.sources.includes('https://fan.hudl.com/usa/tx/munday/organization/18333/munday'));
 assert.ok(se.milestones.some(m=>m.sourceUrl==='https://www.uiltexas.org/football/state-team-mp/windthorst-2026-2027-football'));
 const j=actual.find(x=>x.slug==='schertz-john-paul-ii');
 assert.equal(j.verifiedFootballAssociation.officialRow,'John Paul II Catholic High School-Schertz');
 assert.equal(j.verifiedFootballAssociation.currentDivision,'Division V');
 assert.equal(j.verifiedFootballAssociation.currentAlignment,'Non-Aligned');
 assert.equal(j.verifiedFootballAssociation.currentDistrict,null);
 assert.equal(j.verifiedFootballAssociation.alignmentVerifiedAt,'2026-12-23');
 assert.equal(j.classification,null);assert.equal(j.division,null);assert.equal(j.district,null);assert.equal(j.format,null);
});
