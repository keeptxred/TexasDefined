import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATCH037_RUNTIME as runtime,BATCH037_PRESERVED_IDENTITY_SLUGS as preserved} from '../../src/data/high-school-football/batch037-county-edges.ts';
import {BATCH037_SOURCE_ROSTER as roster,BATCH037_CAMPUS_COUNTY_EVIDENCE as campus} from '../../src/data/high-school-football/batch037-prepared-evidence.ts';
import {BATCH037_CAMPUS_IDENTITY_CANDIDATES as candidates} from '../../src/data/high-school-football/batch037-campus-identity-candidates.ts';
import {getBatch037FootballEditorial as getEditorial} from '../../src/data/high-school-football/program-editorial-b037.ts';
import {BATCH037_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch037-authority-first-five.ts';
import {BATCH037_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch037-authority-second-five.ts';
import {BATCH037_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch037-authority-third-five.ts';
import {BATCH037_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch037-authority-fourth-five.ts';
import {BATCH037_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch037-authority-fifth-five.ts';
const authored={...BATCH037_AUTHORITY_FIRST_FIVE,...BATCH037_AUTHORITY_SECOND_FIVE,...BATCH037_AUTHORITY_THIRD_FIVE,...BATCH037_AUTHORITY_FOURTH_FIVE,...BATCH037_AUTHORITY_FIFTH_FIVE};
const EXPECTED=["newton","nixon-smiley","nocona","normangee","north-crowley","north-dallas","north-forney","north-garland","north-mesquite","north-richland-hills-birdville","north-richland-hills-richland","northside-brandeis","northside-brennan","northside-clark","northside-harlan","northside-holmes","northside-jay","northside-marshall","northside-oconnor","northside-sotomayor","northside-stevens","northside-taft","northside-warren","northwest","northwest-eaton"];
const PRESERVED=[{"slug":"north-crowley","mascot":"Panthers","sourceUrl":"https://www.crowleyisdtx.org/coachharris","verifiedAt":"2026-09-20"},{"slug":"north-forney","mascot":"Falcons","sourceUrl":"https://www.forneyisd.net/departments/athletics/high-school-athletics","verifiedAt":"2026-09-19"},{"slug":"north-garland","mascot":"Raiders","sourceUrl":"https://garlandisd.net/media/18378/download?inline=","verifiedAt":"2026-09-20"},{"slug":"north-mesquite","mascot":"Stallions","sourceUrl":"https://northmesquitehighschool.mesquiteisd.org/who-we-are","verifiedAt":"2026-09-19"},{"slug":"northwest","mascot":"Texans","sourceUrl":"https://nhs.nisdtx.org/our-school/about-us","verifiedAt":"2026-09-19"},{"slug":"northwest-eaton","mascot":"Eagles","sourceUrl":"https://ehs.nisdtx.org/our-school/about-us","verifiedAt":"2026-09-19"}];
function checkEdges(rows){
 assert.deepEqual(rows.map(x=>x.slug),EXPECTED);
 assert.equal(new Set(rows.map(x=>x.nces)).size,25);
 assert.equal(new Set(rows.map(x=>x.countySource)).size,25);
 assert.equal(new Set(rows.map(x=>x.schedule)).size,25);
 for(const [i,row] of rows.entries()){
  const guide=authored[row.slug],id=candidates[i],point=campus[i],r=roster[i];
  assert.deepEqual([row.slug,row.county,row.nces,row.countySource],[point.slug,point.county,point.nces,point.source]);
  assert.equal(row.nces,id.campusId);
  assert.equal(row.mascot,id.mascot);
  assert.equal(row.name,guide.name);
  assert.ok(row.name.endsWith(' '+row.mascot));
  assert.equal(row.schedule,guide.watch);
  assert.ok(guide.sources.includes(id.identitySource));
  assert.ok(guide.sources.includes(row.schedule));
  assert.deepEqual([guide.association,guide.classification,guide.division,guide.district,guide.format],[r.association,r.classification,r.division,r.district,r.format]);
  const keep=PRESERVED.find(x=>x.slug===row.slug);
  if(keep) assert.deepEqual({slug:row.slug,mascot:row.mascot,sourceUrl:row.sourceUrl,verifiedAt:row.verifiedAt},keep);
  else assert.deepEqual([row.sourceUrl,row.verifiedAt],[id.identitySource,'2026-12-17']);
  for(const url of [row.sourceUrl,row.schedule,row.countySource])assert.equal(new URL(url).protocol,'https:');
 }
}
test('exact 25 B037 runtime guides, campus and identity pins; six prior identities preserved',()=>{
 assert.deepEqual(roster.map(r=>r.slug),EXPECTED);
 assert.deepEqual(candidates.map(r=>r.slug),EXPECTED);
 assert.deepEqual(campus.map(r=>r.slug),EXPECTED);
 assert.deepEqual(Object.keys(authored),EXPECTED);
 assert.deepEqual(preserved,PRESERVED.map(r=>r.slug));
 checkEdges(runtime);
 assert.equal(getEditorial('not-batch-037'),undefined);
 for(const row of runtime){
  const e=getEditorial(row.slug),g=authored[row.slug];
  assert.equal(e.slug,row.slug);
  assert.equal(e.intro,g.overview[0]);assert.deepEqual(e.overview,g.overview);
  assert.deepEqual(e.seo,g.seo);assert.deepEqual(e.faq,g.faq);assert.deepEqual(e.milestones,g.milestones);
  assert.ok(e.seo.title.length<=68&&new Set([e.seo.title]).size===1);
  assert.ok(e.seo.description.length>=100&&e.seo.description.length<=160);
  assert.ok(e.overview.length>=5&&e.overview.join(' ').split(/\s+/).length>=225);
  assert.equal(e.faq.length,6);assert.equal(e.milestones.length,3);
  assert.ok(e.milestones.every(m=>g.sources.includes(m.sourceUrl)));
  assert.equal(e.schedule.sourceUrl,row.schedule);
  assert.equal(e.schedule.verifiedAt,'2026-12-17');
 }
 assert.equal(new Set(runtime.map(r=>getEditorial(r.slug).seo.title)).size,25);
 assert.equal(new Set(runtime.map(r=>getEditorial(r.slug).seo.description)).size,25);
});
test('runtime boundary rejects missing, duplicate and wrong campus or watch, stale existing identity substitution',()=>{
 const mutation=(i,patch)=>runtime.map((r,j)=>j===i?{...r,...patch}:r);
 assert.throws(()=>checkEdges(runtime.slice(1)));
 assert.throws(()=>checkEdges([runtime[1],...runtime.slice(1)]));
 assert.throws(()=>checkEdges(mutation(0,{county:'bexar'})));
 assert.throws(()=>checkEdges(mutation(0,{countySource:runtime[1].countySource})));
 assert.throws(()=>checkEdges(mutation(0,{schedule:runtime[1].schedule})));
 const i=runtime.findIndex(r=>r.slug==='north-forney');
 assert.throws(()=>checkEdges(mutation(i,{sourceUrl:candidates[i].identitySource,verifiedAt:'2026-12-17'})));
});
