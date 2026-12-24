import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATCH050_RUNTIME as runtime,BATCH050_PRESERVED_IDENTITY_SLUGS as preserved} from '../../src/data/high-school-football/batch050-county-edges.ts';
import {BATCH050_SOURCE_ROSTER as roster,BATCH050_CAMPUS_COUNTY_EVIDENCE as campus} from '../../src/data/high-school-football/batch050-prepared-evidence.ts';
import {BATCH050_CAMPUS_IDENTITY_CANDIDATES as identity} from '../../src/data/high-school-football/batch050-campus-identity-candidates.ts';
import {BATCH050_HOLDS as holds,BATCH050_VAN_HORN_AUTHORITY as van} from '../../src/data/high-school-football/batch050-hold-evidence.ts';
import {getBatch050FootballEditorial as getEditorial} from '../../src/data/high-school-football/program-editorial-b050.ts';
import {BATCH050_AUTHORITY_FIRST_FIVE} from '../../src/data/high-school-football/batch050-authority-first-five.ts';
import {BATCH050_AUTHORITY_SECOND_FIVE} from '../../src/data/high-school-football/batch050-authority-second-five.ts';
import {BATCH050_AUTHORITY_THIRD_FIVE} from '../../src/data/high-school-football/batch050-authority-third-five.ts';
import {BATCH050_AUTHORITY_FOURTH_FIVE} from '../../src/data/high-school-football/batch050-authority-fourth-five.ts';
import {BATCH050_AUTHORITY_FIFTH_FIVE} from '../../src/data/high-school-football/batch050-authority-fifth-five.ts';
const authored={...BATCH050_AUTHORITY_FIRST_FIVE,...BATCH050_AUTHORITY_SECOND_FIVE,...BATCH050_AUTHORITY_THIRD_FIVE,...BATCH050_AUTHORITY_FOURTH_FIVE,...BATCH050_AUTHORITY_FIFTH_FIVE,'van-horn':van};
const RESERVED=["turkey-valley","tuscola-jim-ned","tyler","tyler-chapel-hill","tyler-legacy","universal-city-randolph","uplift-hampton-prep","utopia","uvalde","valera-panther-creek","valley-mills","valley-view","van","van-alstyne","van-horn","van-vleck","vanderbilt-industrial","vega","venus","veribest","vernon","vernon-northside","victoria-east","victoria-west","vidor"];
const READY=["turkey-valley","tuscola-jim-ned","tyler","tyler-chapel-hill","tyler-legacy","universal-city-randolph","uvalde","valera-panther-creek","valley-mills","valley-view","van","van-alstyne","van-horn","van-vleck","vanderbilt-industrial","vega","venus","veribest","vernon","vernon-northside","victoria-east","victoria-west","vidor"];
const PRESERVED=[{"slug":"tyler","mascot":"Lions","sourceUrl":"https://www.tylerisd.org/o/tylerhigh/page/aboutus-page/","verifiedAt":"2026-09-19"},{"slug":"tyler-legacy","mascot":"Red Raiders","sourceUrl":"https://www.tylerisd.org/o/legacy","verifiedAt":"2026-09-20"}];
function verifyRows(input){
 assert.deepEqual(input.map(x=>x.slug),READY);
 for(const k of ['slug','nces','countySource','schedule'])assert.equal(new Set(input.map(r=>r[k])).size,23);
 for(const row of input){
 const i=RESERVED.indexOf(row.slug),p=campus[i],id=identity[i],guide=authored[row.slug],r=roster[i],keep=PRESERVED.find(x=>x.slug===row.slug);
 assert.deepEqual([row.slug,row.county,row.nces,row.countySource],[p.slug,p.county,p.nces,p.source]);
 assert.equal(row.nces,id.campusId);assert.equal(row.name,guide.name);
 assert.equal(row.schedule,guide.watch);assert.ok(row.name.endsWith(' '+row.mascot));
 assert.deepEqual([guide.association,guide.classification,guide.division,guide.district,guide.format],[r.association,r.classification,r.division,r.district,r.format]);
 assert.ok(!guide.evidenceHold);
 if(keep){assert.deepEqual({slug:row.slug,mascot:row.mascot,sourceUrl:row.sourceUrl,verifiedAt:row.verifiedAt},keep);assert.equal(row.mascot,id.mascot);}
 else if(row.slug==='van-horn'){
 assert.deepEqual([row.mascot,row.sourceUrl,row.verifiedAt],['Eagles','https://www.ccaisd.net/athletic-handbook-2025-26','2026-12-20']);
 assert.ok(guide.sources.includes(row.sourceUrl));
 assert.ok(guide.sources.includes('https://www.uiltexas.org/files/alignments/FB2AD2_Rvsd10-19.pdf'));
 assert.equal(row.schedule,'https://www.fabensisd.net/departments/athletics/sports/football/schedule');
 }else assert.deepEqual([row.mascot,row.sourceUrl,row.verifiedAt],[id.mascot,id.identitySource,row.slug==='vernon'?'2026-12-24':'2026-12-17']);
 assert.ok(guide.sources.includes(row.schedule));
 if(row.slug==='vernon') { assert.equal(row.sourceUrl,'https://www.vernonisd.org/o/vhs/live_feeds/12904346'); assert.ok(guide.sources.includes(row.sourceUrl)); }
 for(const u of [row.schedule,row.sourceUrl,row.countySource])assert.equal(new URL(u).protocol,'https:');
 }
}
test('B050 exact 25 reserved routes, 23 ready candidates and two explicit held',()=>{
 assert.deepEqual(roster.map(r=>r.slug),RESERVED);assert.deepEqual(campus.map(r=>r.slug),RESERVED);assert.deepEqual(identity.map(r=>r.slug),RESERVED);assert.deepEqual(Object.keys(authored),RESERVED);
 assert.deepEqual(holds.map(x=>x.slug),['uplift-hampton-prep','utopia']);
 assert.deepEqual(READY,RESERVED.filter(x=>!holds.some(h=>h.slug===x)));
 assert.equal(new Set(campus.map(x=>x.nces)).size,25);
 assert.deepEqual(preserved,PRESERVED.map(x=>x.slug));verifyRows(runtime);
 for(const h of holds){assert.equal(getEditorial(h.slug),undefined);assert.ok(authored[h.slug].evidenceHold);}
 assert.equal(getEditorial('not-batch-050'),undefined);
 for(const row of runtime){
 const e=getEditorial(row.slug),g=authored[row.slug];
 assert.equal(e.slug,row.slug);assert.equal(e.intro,g.overview[0]);assert.deepEqual(e.overview,g.overview);assert.deepEqual(e.seo,g.seo);assert.deepEqual(e.faq,g.faq);assert.deepEqual(e.milestones,g.milestones);
 assert.ok(e.seo.title.length<=68&&/football/i.test(e.seo.title));
 assert.ok(e.seo.description.length>=100&&e.seo.description.length<=160);
 assert.ok(e.overview.length>=5&&e.overview.join(' ').split(/\s+/).length>=225);assert.equal(e.faq.length,6);assert.equal(e.milestones.length,3);
 assert.ok(e.milestones.every(m=>g.sources.includes(m.sourceUrl)));
 assert.equal(e.schedule.sourceUrl,row.schedule);assert.equal(e.schedule.verifiedAt,g.schedule.verifiedAt);
 }
 assert.equal(new Set(runtime.map(x=>getEditorial(x.slug).seo.title)).size,23);assert.equal(new Set(runtime.map(x=>getEditorial(x.slug).seo.description)).size,23);
});
test('B050 fails closed on held activation, missing or duplicate row, county/campus/watch drift and prior identity substitution',()=>{
 const mutation=(i,p)=>runtime.map((r,j)=>j===i?{...r,...p}:r);
 assert.throws(()=>verifyRows(runtime.slice(1)));assert.throws(()=>verifyRows([runtime[1],...runtime.slice(1)]));assert.throws(()=>verifyRows(mutation(0,{slug:'utopia'})));assert.throws(()=>verifyRows(mutation(0,{slug:'uplift-hampton-prep'})));assert.throws(()=>verifyRows(mutation(0,{county:'hall'})));assert.throws(()=>verifyRows(mutation(0,{nces:runtime[1].nces})));assert.throws(()=>verifyRows(mutation(0,{schedule:runtime[1].schedule})));
 const i=runtime.findIndex(x=>x.slug==='tyler');assert.throws(()=>verifyRows(mutation(i,{verifiedAt:'2026-12-17'})));
 const v=runtime.findIndex(x=>x.slug==='van-horn');assert.throws(()=>verifyRows(mutation(v,{sourceUrl:'https://www.ccaisd.net/'})));
 assert.equal(holds[0].currentAssociation,'TCSAAL');assert.equal(holds[0].oldDistrict,5);assert.equal(holds[1].currentAssociation,null);
});
