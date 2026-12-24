import {batch047PreAssignmentView} from './football-b047-intake.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH047_SOURCE_ROSTER as roster,BATCH047_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch047-prepared-evidence.ts';
import {BATCH047_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch047-authority-first-five.ts';

import {BATCH047_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch047-campus-identity-candidates.ts';
import {BATCH047_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch047-authority-second-five.ts';
import {BATCH047_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch047-authority-third-five.ts';
import {BATCH047_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch047-authority-fourth-five.ts';
import {BATCH047_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch047-authority-fifth-five.ts';
const groups=[BATCH047_AUTHORITY_FIRST_FIVE, BATCH047_AUTHORITY_SECOND_FIVE, BATCH047_AUTHORITY_THIRD_FIVE, BATCH047_AUTHORITY_FOURTH_FIVE, BATCH047_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
const reg=batch047PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
test('B047 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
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
test('B047 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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

test('B047 every reserved canonical has one exact official identity candidate',()=>{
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

test('B047 first five separates campuses, schedule levels and held alias',()=>{
assert.equal(county.find(x=>x.slug==='skidmore-tynan').address,'213 West Walton, Skidmore, TX 78389');
assert.equal(roster.find(x=>x.slug==='southwest-legacy').district,30);
assert.ok(!roster.some(x=>x.slug==='san-antonio-legacy'));
assert.equal(actual.find(x=>x.slug==='silverton').format,'6-Man');
assert.equal(identities.find(x=>x.slug==='simms-bowie').schoolName,'James Bowie High School');
assert.ok(actual.find(x=>x.slug==='sinton').milestones.some(x=>x.date==='2026-11-12'));
});

test('B047 second five preserves distinct school, competition and event scopes',()=>{
const by = slug=>actual.find(x=>x.slug===slug);
assert.equal(by('smithville').classification,'3A');
assert.match(by('smyer').milestones.find(x=>x.date==='2026-10-30').body,/at Seagraves/);
assert.match(county.find(x=>x.slug==='snook').address,/Somerville/);
assert.ok(!by('snook').name.includes('Somerville'));
assert.match(by('slaton').milestones.find(x=>x.date==='2026-11-05').body,/junior varsity/);
assert.match(by('snyder').milestones.find(x=>x.date==='2026-09-26').body,/without publishing a score/);
});

test('B047 third five makes historical mascots and shareable venues exact',()=>{
const by=slug=>actual.find(x=>x.slug===slug);
assert.equal(county.find(x=>x.slug==='somerset').county,'bexar');
assert.equal(identities.find(x=>x.slug==='south-garland').mascot,'Titans');
assert.match(by('south-garland').milestones.find(x=>x.date==='2021').body,/Colonels to Titans/);
assert.match(by('south-grand-prairie').milestones.find(x=>x.date==='2026-11-06').body,/away date/);
assert.match(by('somerville').milestones.find(x=>x.date==='2026-10-30').body,/independently identifies Somerville/);
});

test('B047 fourth five protects canonical Titans and dated activity specificity',()=>{
const by=slug=>actual.find(x=>x.slug===slug);
const v=by('southwest-legacy'); assert.deepEqual([v.name,v.association,v.classification,v.district],['Southwest Legacy Titans','UIL','6A',30]);
assert.equal(identities.find(x=>x.slug===v.slug).campusId,'484095012867');
assert.ok(!actual.some(x=>x.slug==='san-antonio-legacy'||x.name.includes('Wolverines')));
assert.ok(by('southland').milestones.every(x=>x.sourceUrl.includes('southlandisd.net')||x.sourceUrl.includes('uiltexas.org')));
assert.match(by('south-san-antonio').milestones.find(x=>x.date==='2026-10-22').body,/freshman rather than varsity/);
assert.match(by('spearman').milestones.find(x=>x.date==='2026-12-04').body,/visitors/);
assert.match(by('splendora').milestones.find(x=>x.date==='2026-08-20').body,/scrimmage/);
});

test('B047 final exact 25 independently sourced campuses, six-man scopes and nonduplicating alias',()=>{
assert.equal(actual.length,25);
const spring=actual.filter(p=>['spring','spring-dekaney','spring-westfield'].includes(p.slug));
assert.deepEqual(spring.map(p=>p.name),['Spring Lions','Dekaney Wildcats','Westfield Mustangs']);
assert.equal(new Set(county.filter(c=>spring.some(p=>p.slug===c.slug)).map(c=>c.nces)).size,3);
assert.ok(spring.every(p=>p.classification==='6A'&&p.district===14));
assert.equal(actual.find(p=>p.slug==='springtown').classification,'4A');
assert.equal(actual.find(p=>p.slug==='spur').division,1);
assert.equal(actual.find(p=>p.slug==='southland').division,2);
assert.equal(actual.filter(p=>p.name==='Southwest Legacy Titans').length,1);
assert.ok(!actual.some(p=>p.slug==='san-antonio-legacy'));
});

test('B047 exact Sonora campus, Somerville primary fixture proof and Spearman durable post citations',()=>{
 const by=slug=>actual.find(x=>x.slug===slug);
 const c=county.find(x=>x.slug==='sonora'), son=by('sonora');
 assert.equal(c.address,'1717 Tayloe Avenue, Sonora, TX 76950');assert.equal(c.county,'sutton');assert.equal(c.nces,'484080004629');
 assert.equal(c.addressSource,'https://shs.sonoraisd.net/');assert.ok(son.sources.includes(c.addressSource)&&son.sources.includes('https://nationalblueribbonschools.ed.gov/assets/reports/2022/all_2022_national_blue_ribbon_schools.pdf#page=27'));assert.ok(!son.overview.join(' ').includes('807 South Concho'));
 const som=by('somerville');assert.ok(som.sources.includes('https://www.uiltexas.org/football/state-team-mp/bremond-2026-2027-football'));assert.ok(!som.sources.includes('https://www.texashighschoolfootballhistory.com/archive/Schedulespdf/Somerville.pdf#page=1'));
 assert.ok(som.milestones.some(m=>m.date==='2026-09-25'&&m.sourceUrl==='https://www.uiltexas.org/football/state-team-mp/bremond-2026-2027-football'));assert.ok(!som.milestones.some(m=>m.date==='2026-10-09'));
 assert.ok(!som.overview.join(' ').includes('district live-feed announcement identifies'));
 const sp=by('spearman');assert.ok(sp.sources.includes('https://www.spearmanisd.net/live_feeds/13990534')&&sp.sources.includes('https://www.spearmanisd.net/live_feeds/13994365'));assert.ok(sp.milestones.some(m=>m.date==='2026-12-04'&&m.sourceUrl==='https://www.spearmanisd.net/live_feeds/13990534'));
 assert.equal(identities.find(x=>x.slug==='spearman').identitySource,'https://www.spearmanisd.net/live_feeds/13990534');assert.ok(!sp.sources.includes('https://www.spearmanisd.net/live-feed?page_no=1'));
});
