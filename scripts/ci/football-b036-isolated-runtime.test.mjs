import test from 'node:test';
import assert from 'node:assert/strict';
import { BATCH036_SOURCE_ROSTER, BATCH036_CAMPUS_COUNTY_EVIDENCE } from '../../src/data/high-school-football/batch036-prepared-evidence.ts';
import { BATCH036_CAMPUS_IDENTITY_CANDIDATES } from '../../src/data/high-school-football/batch036-campus-identity-candidates.ts';
import { BATCH036_RUNTIME, BATCH036_COUNTY_EDGES, BATCH036_NBCA_ALIGNMENT } from '../../src/data/high-school-football/batch036-county-edges.ts';
import { getBatch036FootballEditorial } from '../../src/data/high-school-football/program-editorial-b036.ts';
import { BATCH036_AUTHORITY_FIRST_FIVE } from '../../src/data/high-school-football/batch036-authority-first-five.ts';
import { BATCH036_AUTHORITY_SECOND_FIVE } from '../../src/data/high-school-football/batch036-authority-second-five.ts';
import { BATCH036_AUTHORITY_THIRD_FIVE } from '../../src/data/high-school-football/batch036-authority-third-five.ts';
import { BATCH036_AUTHORITY_FOURTH_FIVE } from '../../src/data/high-school-football/batch036-authority-fourth-five.ts';
import { BATCH036_AUTHORITY_FIFTH_FIVE } from '../../src/data/high-school-football/batch036-authority-fifth-five.ts';
const groups=[BATCH036_AUTHORITY_FIRST_FIVE,BATCH036_AUTHORITY_SECOND_FIVE,BATCH036_AUTHORITY_THIRD_FIVE,BATCH036_AUTHORITY_FOURTH_FIVE,BATCH036_AUTHORITY_FIFTH_FIVE];
const slugs=["mount-pleasant","mount-vernon","muenster","muleshoe","mullin","munday","nacogdoches","natalia","navasota","nazareth","nederland","needville","nevada-community","new-boston","new-braunfels","new-braunfels-christian","new-braunfels-long-creek","new-caney","new-caney-porter","new-caney-west-fork","new-deal","new-home","new-london-west-rusk","new-waverly","newcastle"];
const hrefs = slug => `/texas-high-school-football-teams/${slug}`;
test('exact batch 036 reserved identities and county pairs use one physical campus per program',()=>{
 assert.deepEqual(BATCH036_RUNTIME.map(x=>x.slug),slugs);
 assert.deepEqual(BATCH036_SOURCE_ROSTER.map(x=>x.slug),slugs);
 assert.deepEqual(BATCH036_CAMPUS_COUNTY_EVIDENCE.map(x=>x.slug),slugs);
 assert.deepEqual(BATCH036_CAMPUS_IDENTITY_CANDIDATES.map(x=>x.slug),slugs);
 assert.deepEqual(BATCH036_COUNTY_EDGES.map(x=>x.slug),slugs);
 assert.equal(new Set(BATCH036_RUNTIME.map(x=>x.nces)).size,25);
 assert.equal(new Set(BATCH036_RUNTIME.map(x=>hrefs(x.slug))).size,25);
 const counties=Object.fromEntries(BATCH036_COUNTY_EDGES.map(({slug,county})=>[slug,county]));
 for(const row of BATCH036_RUNTIME){
   const c=BATCH036_CAMPUS_COUNTY_EVIDENCE.find(x=>x.slug===row.slug);
   const i=BATCH036_CAMPUS_IDENTITY_CANDIDATES.find(x=>x.slug===row.slug);
   assert.deepEqual([row.nces,row.county,row.countySource],[c.nces,c.county,c.source],row.slug);
   assert.deepEqual([i.campusId,i.mascot],[row.nces,row.mascot],row.slug);
   assert.equal(row.sourceUrl,row.slug==='mount-pleasant'?'https://www.mpisd.net/mphs/':i.identitySource,row.slug);
   assert.equal(row.verifiedAt,row.slug==='mount-pleasant'?'2026-09-19':'2026-12-17');
   assert.ok(new URL(row.countySource).protocol==='https:'&&!('venue' in row));
   assert.ok(new URL(row.sourceUrl).protocol==='https:');
   assert.match(row.county,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
   assert.deepEqual(BATCH036_COUNTY_EDGES.filter(x=>x.county===counties[row.slug]&&x.slug===row.slug).map(x=>[hrefs(x.slug),x.name]),[[hrefs(row.slug),row.name]]);
 }
 assert.equal(counties['new-braunfels-long-creek'],'guadalupe');
 assert.equal(counties['new-braunfels-christian'],'comal');
 assert.equal(counties['new-braunfels'],'comal');
});
for(let i=0;i<groups.length;i++)test(`B036 runtime authored source and depth group ${i+1}`,()=>{
 const actual=Object.values(groups[i]);assert.deepEqual(actual.map(x=>x.slug),slugs.slice(i*5,i*5+5));
 for(const x of actual){
   const row=BATCH036_RUNTIME.find(r=>r.slug===x.slug),g=getBatch036FootballEditorial(x.slug),r=BATCH036_SOURCE_ROSTER.find(r=>r.slug===x.slug);
   assert.equal(g.slug,row.slug);assert.equal(g.intro,x.overview[0]);assert.equal(row.name,x.name);
   assert.deepEqual(g.seo,x.seo);assert.deepEqual(g.overview,x.overview);assert.deepEqual(g.faq,x.faq);assert.deepEqual(g.milestones,x.milestones);
   assert.deepEqual([g.schedule.sourceUrl,row.schedule],[x.watch,x.watch]);
   assert.equal(x.schedule.sourceUrl,x.watch);
   for(const f of ['association','classification','division','district','format']) assert.equal(x[f],r[f],x.slug);
   assert.deepEqual([g.overview.length,g.faq.length,g.milestones.length],[5,6,3],x.slug);
   assert.ok(g.overview.join(' ').split(/\s+/).length>=225,x.slug);
   assert.ok(x.sources.every(s=>new URL(s).protocol==='https:')&&x.sources.includes(x.watch));
   assert.equal(new Set(x.milestones.map(m=>m.date)).size,3,x.slug);
   assert.ok(x.milestones.every(m=>/^\d{4}/.test(m.date)&&m.title&&x.sources.includes(m.sourceUrl)&&m.sourceLabel));
   assert.ok(g.seo.title.length<=65&&g.seo.description.length>=75&&g.seo.description.length<=160,x.slug);
   for(const f of ['season','photo','coach','venue'])assert.ok(!(f in g)&&!(f in x),x.slug);
 }
});
test('all 25 guides have distinct paragraphs, direct-question answers and watch sources',()=>{
 const a=groups.flatMap(Object.values);
 for(const arr of [a.flatMap(x=>x.overview),a.flatMap(x=>x.faq.map(y=>y.question)),a.flatMap(x=>x.faq.map(y=>y.answer)),a.map(x=>x.watch)])assert.equal(new Set(arr).size,arr.length);
 for(const slug of ['mesquite-ptaa','mount-enterprise','newton','northwest-nelson','pampa','constructor','__proto__',''])assert.equal(getBatch036FootballEditorial(slug),undefined);
});
test('NBCA current TAPPS claim is separate from historic honors, private registry and game results',()=>{
 const x= BATCH036_AUTHORITY_FOURTH_FIVE['new-braunfels-christian'];
 const g=getBatch036FootballEditorial(x.slug);
 assert.deepEqual([BATCH036_NBCA_ALIGNMENT.association,BATCH036_NBCA_ALIGNMENT.divisionLabel,BATCH036_NBCA_ALIGNMENT.districtLabel,BATCH036_NBCA_ALIGNMENT.seasonLabel,BATCH036_NBCA_ALIGNMENT.sourceKind,BATCH036_NBCA_ALIGNMENT.verifiedAt],['TAPPS','Division III','District 3','2026-27','official-association','2026-12-20']);
 assert.ok(!('footballType' in BATCH036_NBCA_ALIGNMENT));
 assert.equal(BATCH036_NBCA_ALIGNMENT.sourceUrl,'https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3');
 assert.match(g.overview.join(' '),/2025–26 football honors.*2026\/2027.*Football – Division III – District 3/);
 assert.match(g.overview.join(' '),/different activity for Football - 6 Man/);
 assert.ok(g.milestones.some(m=>m.sourceUrl===BATCH036_NBCA_ALIGNMENT.sourceUrl));
 assert.equal(g.schedule.label,'Check the academy athletics schedule');
 assert.deepEqual([x.association,x.classification,x.division,x.district,x.format],['NON_UIL_UNVERIFIED',null,null,null,null]);
 assert.ok(!('season' in g)&&!('venue' in g));
});
