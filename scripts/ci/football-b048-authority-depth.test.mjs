import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BATCH048_SOURCE_ROSTER as roster,BATCH048_CAMPUS_COUNTY_EVIDENCE as county} from '../../src/data/high-school-football/batch048-prepared-evidence.ts';
import {BATCH048_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch048-authority-first-five.ts';

import {BATCH048_CAMPUS_IDENTITY_CANDIDATES as identities} from '../../src/data/high-school-football/batch048-campus-identity-candidates.ts';
import {BATCH048_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch048-authority-second-five.ts';
import {BATCH048_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch048-authority-third-five.ts';
import {BATCH048_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch048-authority-fourth-five.ts';
import {BATCH048_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch048-authority-fifth-five.ts';
const groups=[BATCH048_AUTHORITY_FIRST_FIVE, BATCH048_AUTHORITY_SECOND_FIVE, BATCH048_AUTHORITY_THIRD_FIVE, BATCH048_AUTHORITY_FOURTH_FIVE, BATCH048_AUTHORITY_FIFTH_FIVE];
const actual=Object.values(Object.assign({},...groups));
import {batch048PreAssignmentView} from './football-b048-intake.mjs';
const reg=batch048PreAssignmentView(JSON.parse(fs.readFileSync(new URL('../../docs/football-authority/REGISTRY.json',import.meta.url),'utf8')));
test('B048 exact 25 prior-unreviewed canonicals and physical campus county evidence',()=>{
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
test('B048 prepared slices retain exact depth, provenance and no guessed game claims',()=>{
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

test('B048 every reserved canonical has one exact official identity candidate',()=>{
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

test('B048 first five preserves private identity, aliases and divergent dated claims',()=>{
const rows=Object.fromEntries(actual.map(x=>[x.slug,x]));
assert.equal(identities.find(x=>x.slug==='st-joseph-victoria').campusId,'01322639');
assert.equal(rows['st-joseph-victoria'].verifiedFootballAssociation.name,'TAPPS');
assert.deepEqual([rows['st-joseph-victoria'].verifiedFootballAssociation.division,rows['st-joseph-victoria'].verifiedFootballAssociation.district,rows['st-joseph-victoria'].verifiedFootballAssociation.row,rows['st-joseph-victoria'].verifiedFootballAssociation.observedAt],[2,4,'St. Joseph High School-Victoria','2026-12-23']);
assert.match(rows.stamford.milestones.find(x=>x.date==='2026-11-06').body,/although its mapped location/);
assert.equal(rows.stanton.district,3);
assert.match(rows.stephenville.milestones.find(x=>x.date==='2026-12-19').body,/38–0 victory over Lindale/);
assert.equal(rows.stephenville.milestones.find(x=>x.date==='2026-12-19').sourceUrl,'https://www.uiltexas.org/football/state/results');
assert.ok(rows.stephenville.sources.includes('https://www.uiltexas.org/football/state-team-mp/stephenville-2026-2027-football'));
assert.equal(identities.find(x=>x.slug==='stephenville').identitySource,'https://sville.us/stephenville-isd-branding-guide');
assert.ok(!rows.stephenville.sources.some(x=>x.includes('staffordmsd.org')));
assert.equal(county.find(x=>x.slug==='stephenville').address,'2650 West Overhill Drive, Stephenville, TX 76401');
});

test('B048 second five protects school identity and official completed contest precedence',()=>{
const by=slug=>actual.find(x=>x.slug===slug);
assert.equal(identities.find(x=>x.slug==='stinnett-west-texas').campusId,'484158004751');
assert.match(county.find(x=>x.slug==='stockdale').note,/501 South 6th/);
assert.match(by('sterling-city').milestones.find(x=>x.date==='2026-11-20').body,/not that the Eagles/);
assert.match(by('strawn').milestones.find(x=>x.date==='2026-12-16').sourceUrl,/1A-D2_Box_Score/);
assert.match(by('strawn').milestones.find(x=>x.date==='2026-12-16').body,/46–38/);
assert.ok(!by('strawn').milestones.find(x=>x.date==='2026-12-16').body.includes('38–39'));
});

test('B048 third five preserves district-divisions and actual football event qualifiers',()=>{
const by=slug=>actual.find(x=>x.slug===slug);
assert.equal(by('sudan').division,2);assert.equal(by('sundown').division,1);
assert.equal(by('sunray').division,1);assert.equal(by('stratford').division,2);
assert.match(by('sulphur-springs').milestones.find(x=>x.date==='2026-08-14').title,/scrimmage/);
assert.match(by('sunnyvale').milestones.find(x=>x.date==='2026-11-13').body,/2026/);
});

test('B048 fourth five protects South Texas Taft, old-domain and host distinctions',()=>{
const by=slug=>actual.find(x=>x.slug===slug);
assert.equal(identities.find(x=>x.slug==='taft').campusId,'483312006148');
assert.equal(county.find(x=>x.slug==='taft').county,'san-patricio');
assert.ok(!by('tahoka').sources.some(x=>x.includes('tahokaisd.us')));
assert.match(by('sweetwater').milestones.find(x=>x.date==='2026-11-12').body,/home, but/);
assert.match(by('sweeny').milestones.find(x=>x.date==='2026-09-25').body,/not settled/);
assert.equal(county.find(x=>x.slug==='tatum').address,'600 Crystal Farms Road, Tatum, TX 75691');
});

test('Tahoka uses campus address, not district footer',()=>assert.equal(county.find(x=>x.slug==='tahoka').address,'1925 Avenue P, Tahoka, TX 79373'));

test('B048 exact final five no prior Taylor collision and no age/round leakage',()=>{
const by=slug=>actual.find(x=>x.slug===slug);
assert.equal(actual.length,25);
assert.equal(identities.find(x=>x.slug==='taylor').campusId,'484228004808');
assert.ok(!identities.some(x=>['alief-taylor','katy-taylor','northside-taft'].includes(x.slug)));
assert.equal(by('teague').classification,'3A'); assert.equal(by('tenaha').classification,'2A');
assert.match(by('temple').milestones.find(x=>x.date==='2026-10-30').body,/does not establish postseason qualification/);
assert.match(by('tenaha').milestones.find(x=>x.date==='2026-11-13').body,/San Augustine/);
assert.match(by('terrell').milestones.find(x=>x.date==='2026-11-12').body,/Dallas Samuel/);
});
