import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH049_SOURCE_ROSTER as roster,BATCH049_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch049-prepared-evidence.ts';
import {BATCH049_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch049-authority-first-five.ts';

import {BATCH049_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch049-campus-identity-candidates.ts';
import {BATCH049_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch049-authority-second-five.ts';
import {BATCH049_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch049-authority-third-five.ts';
import {BATCH049_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch049-authority-fourth-five.ts';
import {BATCH049_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch049-authority-fifth-five.ts';
const groups=[BATCH049_AUTHORITY_FIRST_FIVE, BATCH049_AUTHORITY_SECOND_FIVE, BATCH049_AUTHORITY_THIRD_FIVE, BATCH049_AUTHORITY_FOURTH_FIVE, BATCH049_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
import {batch049PreAssignmentView} from './football-b049-intake.mjs';
const reg=batch049PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
test('B049 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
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
test('B049 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
 const ids=actual.map(x=>x.slug),words=[],q=[],a=[],w=[];
 assert.deepEqual(ids,roster.slice(0,groups.length*5).map(r=>r.slug));
 for (const x of actual) {
   const r=roster.find(s=>s.slug===x.slug);
   for(const f of ['association','classification','division','district','format']) assert.equal(x[f],r[f],x.slug);
   assert.equal(x.overview.length,5);
   assert.ok(x.overview.join(' ').split(/\s+/).length>=225,x.slug);
   assert.equal(x.faq.length,6);
   assert.equal(x.milestones.length,x.slug==='texas-wind-waco'?5:3);
   assert.equal(new Set(x.milestones.map(m=>m.date)).size,x.slug==='texas-wind-waco'?5:3,x.slug);
   assert.ok(x.sources.every(s=>new URL(s).protocol==='https:'));
   assert.ok(x.milestones.every(m=>/^\d{4}/.test(m.date)&&m.title&&x.sources.includes(m.sourceUrl)&&m.sourceLabel));
   assert.ok(x.sources.includes(x.watch)&&x.schedule.sourceUrl===x.watch,x.slug);
   assert.ok(x.seo.title.length<=65&&x.seo.description.length>=75,x.slug);
   for(const f of ['coach','season','photo','venue']) assert.ok(!(f in x),x.slug);
   words.push(...x.overview); q.push(...x.faq.map(v=>v.question)); a.push(...x.faq.map(v=>v.answer));w.push(x.watch);
 }
 for(const arr of [words,q,a,w]) assert.equal(new Set(arr).size,arr.length);

});

test('B049 every reserved canonical has one exact official identity candidate',()=>{
 assert.deepEqual(identities.map(x=>x.slug),roster.slice(0,groups.length*5).map(x=>x.slug));
 assert.deepEqual(identities.map(x=>x.campusId),county.slice(0,groups.length*5).map(x=>x.nces));
 assert.equal(new Set(identities.map(x=>x.slug)).size,groups.length*5);
 assert.equal(new Set(identities.map(x=>x.campusId??x.programId)).size,groups.length*5);
 assert.equal(new Set(identities.map(x=>x.identitySource)).size,groups.length*5);
 assert.ok(identities.every(x=>new URL(x.identitySource).protocol==='https:'&&x.schoolName&&!('colors' in x)));
 assert.ok(identities.every(x=>x.mascotEvidence==='DIRECT_OFFICIAL_NAME'?Boolean(x.mascot):x.mascot===null&&Boolean(x.note)));
 assert.ok(identities.every(x=>x.mascot&&x.mascotEvidence==='DIRECT_OFFICIAL_NAME'));


 assert.ok(actual.every(x=>{const id=identities.find(y=>y.slug===x.slug); return id.mascot===null || x.name.endsWith(id.mascot);}));
});

test('B049 Texarkana campuses, neutral home team, and non-campus Texas Wind remain distinct',()=>{
assert.equal(new Set(county.slice(0,3).map(x=>x.nces)).size,3);
assert.equal(county.find(x=>x.slug==='texarkana-liberty-eylau').address,'2905 Leopard Drive, Texarkana, TX 75501');
assert.match(actual.find(x=>x.slug==='texas-city').milestones.find(x=>x.date==='2026-11-20').body,/Pearland/);
assert.equal(county.find(x=>x.slug==='texas-city').nces,'484251004865');
const wind=county.find(x=>x.slug==='texas-wind-waco');
assert.equal(wind.county,null);assert.equal(wind.address,null);assert.equal(wind.nces,null);assert.ok(wind.evidenceHold);
const p=actual.find(x=>x.slug==='texas-wind-waco');assert.equal(p.verifiedFootballAssociation.name,'TAIAO');assert.equal(p.verifiedFootballAssociation.division,'Division 1');assert.equal(p.verifiedFootballAssociation.currentRegion,'North');assert.equal(p.verifiedFootballAssociation.currentDistrict,null);assert.ok(p.milestones.some(x=>x.date==='2026-11-14'&&x.body.includes('45–0')&&x.sourceUrl==='https://taiao.org/football/playoffs'));assert.ok(p.milestones.some(x=>x.date==='2026-11-20'&&x.body.includes('46–54')&&x.sourceUrl==='https://taiao.org/football/playoffs'));
});

test('B049 distinct rivalry levels, live field notices and physical Erath campus',()=>{const x=Object.fromEntries(actual.map(x=>[x.slug,x]));assert.equal(x.thorndale.classification,'2A');assert.equal(x.thrall.classification,'3A');assert.match(x['three-rivers'].milestones[0].body,/Furlow-Johanson Field/);assert.equal(county.find(c=>c.slug==='three-way-school').county,'erath');assert.match(x['three-way-school'].milestones[0].body,/54–8/);assert.match(x.throckmorton.milestones[0].body,/scrimmage/);});

test('TMI current SPC primary and schedule placeholders do not become outcomes',()=>{const x=Object.fromEntries(actual.map(x=>[x.slug,x]));assert.equal(x['tmi-episcopal'].verifiedFootballAssociation.name,'Southwest Preparatory Conference');assert.match(x['tmi-episcopal'].milestones[1].body,/cross-country/);assert.match(x['tom-bean'].milestones[0].body,/no completed score/);assert.equal(county.find(x=>x.slug==='tioga').address,'855 McKnight Road, Tioga, TX 76271');});

test('B049 Tomball pair and Trent/Trenton/Trinidad distinct football evidence',()=>{const x=Object.fromEntries(actual.map(x=>[x.slug,x]));assert.match(x.tomball.milestones[1].body,/47–26/);assert.match(x['tomball-memorial'].milestones[1].body,/Klein Memorial Stadium/);assert.match(x.trent.milestones[1].body,/junior-high win/);assert.match(x.trinidad.milestones[1].body,/varsity to follow middle school/);assert.equal(county.find(x=>x.slug==='trenton').county,'fannin');});

test('B049 final roster distinguishes Trinity sites and excludes Arlington ID leakage',()=>{const x=Object.fromEntries(actual.map(x=>[x.slug,x]));assert.equal(actual.length,25);assert.equal(county.find(x=>x.slug==='trinity-leadership-cedar-hill').nces,null);assert.ok(!identities.some(x=>x.campusId==='480140913171'));assert.equal(county.find(x=>x.slug==='trinity').county,'trinity');assert.match(x['trinity-leadership-cedar-hill'].milestones[1].body,/44–6/);assert.match(x.troy.milestones[1].body,/Senior Night/);assert.match(x.tulia.milestones[1].body,/no final score/);});
