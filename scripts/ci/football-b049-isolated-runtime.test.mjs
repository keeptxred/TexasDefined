import test from 'node:test';
import assert from 'node:assert/strict';
import { BATCH049_SOURCE_ROSTER, BATCH049_CAMPUS_COUNTY_EVIDENCE } from '../../src/data/high-school-football/batch049-prepared-evidence.ts';
import { BATCH049_CAMPUS_IDENTITY_CANDIDATES } from '../../src/data/high-school-football/batch049-campus-identity-candidates.ts';
import { BATCH049_CANDIDATES, BATCH049_RUNTIME, BATCH049_COUNTY_EDGES, BATCH049_HOLDS, BATCH049_TEXAS_WIND_ASSOCIATION, BATCH049_TMI_EXISTING_ALIGNMENT } from '../../src/data/high-school-football/batch049-county-edges.ts';
import { getBatch049PreparedFootballEditorial, getBatch049FootballEditorial } from '../../src/data/high-school-football/program-editorial-b049.ts';
import { BATCH049_AUTHORITY_FIRST_FIVE } from '../../src/data/high-school-football/batch049-authority-first-five.ts';
import { BATCH049_AUTHORITY_SECOND_FIVE } from '../../src/data/high-school-football/batch049-authority-second-five.ts';
import { BATCH049_AUTHORITY_THIRD_FIVE } from '../../src/data/high-school-football/batch049-authority-third-five.ts';
import { BATCH049_AUTHORITY_FOURTH_FIVE } from '../../src/data/high-school-football/batch049-authority-fourth-five.ts';
import { BATCH049_AUTHORITY_FIFTH_FIVE } from '../../src/data/high-school-football/batch049-authority-fifth-five.ts';
const groups=[BATCH049_AUTHORITY_FIRST_FIVE,BATCH049_AUTHORITY_SECOND_FIVE,BATCH049_AUTHORITY_THIRD_FIVE,BATCH049_AUTHORITY_FOURTH_FIVE,BATCH049_AUTHORITY_FIFTH_FIVE];
const slugs=["texarkana-liberty-eylau","texarkana-pleasant-grove","texarkana-texas","texas-city","texas-wind-waco","thorndale","thrall","three-rivers","three-way-school","throckmorton","timpson","tioga","tmi-episcopal","tolar","tom-bean","tomball","tomball-memorial","trent","trenton","trinidad","trinity","trinity-leadership-cedar-hill","troup","troy","tulia"];
const holds=['texas-wind-waco','trinity-leadership-cedar-hill'];
const regular=slugs.filter(x=>!holds.includes(x));
test('exact 25 roster and separate 23 ordinary-campus ready dispositions',()=>{
 assert.deepEqual(BATCH049_CANDIDATES.map(x=>x.slug),slugs);
 assert.deepEqual(BATCH049_SOURCE_ROSTER.map(x=>x.slug),slugs);
 assert.deepEqual(BATCH049_CAMPUS_COUNTY_EVIDENCE.map(x=>x.slug),slugs);
 assert.deepEqual(BATCH049_CAMPUS_IDENTITY_CANDIDATES.map(x=>x.slug),slugs);
 assert.deepEqual(BATCH049_HOLDS.map(x=>x.slug),holds);
 assert.deepEqual(BATCH049_RUNTIME.map(x=>x.slug),regular);
 assert.deepEqual(BATCH049_COUNTY_EDGES.map(x=>x.slug),regular);
 assert.equal(new Set(BATCH049_RUNTIME.map(x=>x.nces)).size,23);
 assert.equal(new Set(BATCH049_RUNTIME.map(x=>x.slug)).size,23);
 for(const row of BATCH049_CANDIDATES){
   const c=BATCH049_CAMPUS_COUNTY_EVIDENCE.find(x=>x.slug===row.slug),i=BATCH049_CAMPUS_IDENTITY_CANDIDATES.find(x=>x.slug===row.slug);
   assert.deepEqual([row.nces,row.county,row.countySource],[c.nces,c.county,c.source],row.slug);
   assert.deepEqual([i.campusId,i.mascot],[row.nces,row.mascot],row.slug);
   assert.equal(row.sourceUrl,row.slug==='texarkana-pleasant-grove'?'https://hs.pgisd.net/about-pghs-home':i.identitySource,row.slug);
   assert.equal(row.verifiedAt,row.slug==='texarkana-pleasant-grove'?'2026-09-19':row.slug==='texas-city'?'2026-12-24':'2026-12-17',row.slug);
   assert.equal(new URL(row.countySource).protocol,'https:');
   assert.equal(new URL(row.sourceUrl).protocol,'https:');
   if(row.disposition==='CAMPUS_READY'){
    assert.ok(row.nces&&row.county&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.county)&&!('venueAddress' in row));
    const edge=BATCH049_COUNTY_EDGES.filter(e=>e.slug===row.slug);
    assert.deepEqual(edge.map(e=>[e.county,e.name,`/texas-high-school-football-teams/${e.slug}`]),[[row.county,row.name,`/texas-high-school-football-teams/${row.slug}`]]);
   }
 }
 assert.equal(BATCH049_RUNTIME.find(x=>x.slug==='texas-city').nces,'484251004865');
 const texasCity=BATCH049_RUNTIME.find(x=>x.slug==='texas-city');
 assert.equal(texasCity.sourceUrl,'https://www.tcisd.org/live_feeds/13827451');
 assert.equal(texasCity.schedule,'https://tchs.tcisd.org/o/tchs/live-feed');
 assert.equal(BATCH049_AUTHORITY_FIRST_FIVE['texas-city'].milestones.find(x=>x.date==='2026-11-13').sourceUrl,'https://tchs.tcisd.org/o/tchs/live-feed?page_no=3');
 assert.ok(BATCH049_AUTHORITY_THIRD_FIVE['tmi-episcopal'].sources.includes('https://nces.ed.gov/surveys/pss/privateschoolsearch/school_detail.asp?ID=01327182'));
 assert.ok(!BATCH049_RUNTIME.some(x=>x.nces==='484251004862'||x.nces==='480140913171'));
});
for(let i=0;i<groups.length;i++)test(`B049 group ${i+1} exact prepared runtime and editorial depth`,()=>{
 const actual=Object.values(groups[i]);assert.deepEqual(actual.map(x=>x.slug),slugs.slice(i*5,i*5+5));
 for(const x of actual){
   const row=BATCH049_CANDIDATES.find(r=>r.slug===x.slug),g=getBatch049PreparedFootballEditorial(x.slug),r=BATCH049_SOURCE_ROSTER.find(r=>r.slug===x.slug);
   assert.equal(g.slug,row.slug);assert.equal(g.intro,x.overview[0]);assert.equal(row.name,x.name);
   assert.deepEqual(g.seo,x.seo);assert.deepEqual(g.overview,x.overview);assert.deepEqual(g.faq,x.faq);assert.deepEqual(g.milestones,x.milestones);
   assert.deepEqual([g.schedule.sourceUrl,row.schedule],[x.watch,x.watch]);assert.equal(x.schedule.sourceUrl,x.watch);
   for(const f of ['association','classification','division','district','format'])assert.equal(x[f],r[f],x.slug);
   assert.deepEqual([g.overview.length,g.faq.length,g.milestones.length],[5,6,x.slug==='texas-wind-waco'?5:3]);
   assert.ok(g.overview.join(' ').split(/\s+/).length>=225,x.slug);
   assert.ok(x.sources.every(s=>new URL(s).protocol==='https:')&&x.sources.includes(x.watch));
   assert.equal(new Set(x.milestones.map(m=>m.date)).size,x.slug==='texas-wind-waco'?5:3);
   assert.ok(x.milestones.every(m=>/^\d{4}/.test(m.date)&&m.title&&x.sources.includes(m.sourceUrl)&&m.sourceLabel));
   assert.ok(g.seo.title.length<=65&&g.seo.description.length>=75&&g.seo.description.length<=160,x.slug);
   for(const f of ['season','photo','coach','venue'])assert.ok(!(f in g)&&!(f in x),x.slug);
   if(holds.includes(x.slug))assert.equal(getBatch049FootballEditorial(x.slug),undefined);
   else assert.deepEqual(getBatch049FootballEditorial(x.slug),g);
 }
});
test('unique body, FAQ, metadata and schedule content; reject out-of-cohort names',()=>{
 const a=groups.flatMap(Object.values);
 for(const arr of [a.flatMap(x=>x.overview),a.flatMap(x=>x.faq.map(y=>y.question)),a.flatMap(x=>x.faq.map(y=>y.answer)),a.map(x=>x.watch),a.map(x=>x.seo.description)])assert.equal(new Set(arr).size,arr.length);
 for(const slug of ['mesquite-ptaa','mount-pleasant','texarkana','troy-texas','constructor','__proto__','']){
  assert.equal(getBatch049PreparedFootballEditorial(slug),undefined);
  assert.equal(getBatch049FootballEditorial(slug),undefined);
 }
});
test('Texas Wind non-campus program, current association and 2025 historical title remain separate',()=>{
 const h=BATCH049_HOLDS[0],g=getBatch049PreparedFootballEditorial(h.slug);
 assert.deepEqual([h.county,h.nces,h.programId,h.disposition],[null,null,'texas-wind-athletics','NON_CAMPUS_PROGRAM_HOLD']);
 assert.equal(h.venueAddress,'1100 East Lake Shore Drive, Waco, TX 76708');
 assert.match(g.overview.join(' '),/homeschool athletes, not a conventional high school/);
 assert.match(g.overview.join(' '),/2025 Division I varsity six-man champion/);
 assert.ok(g.milestones.some(x=>x.date==='2025'&&x.sourceUrl===BATCH049_TEXAS_WIND_ASSOCIATION.historic2025.sourceUrl));
 assert.deepEqual([BATCH049_TEXAS_WIND_ASSOCIATION.association,BATCH049_TEXAS_WIND_ASSOCIATION.format,BATCH049_TEXAS_WIND_ASSOCIATION.currentPrimaryDivision,BATCH049_TEXAS_WIND_ASSOCIATION.currentPrimaryDistrict],['TAIAO','6-Man','Division 1',null]);assert.equal(BATCH049_TEXAS_WIND_ASSOCIATION.currentPrimaryRegion,'North');assert.equal(BATCH049_TEXAS_WIND_ASSOCIATION.currentPlacementSource,'https://taiao.org/football/playoffs');
 assert.ok(!('season' in g)&&!('venue' in g));
 assert.equal(getBatch049FootballEditorial(h.slug),undefined);
});
test('Cedar Hill multi-site accountability identity does not mint a federal campus',()=>{
 const h=BATCH049_HOLDS[1],g=getBatch049PreparedFootballEditorial(h.slug);
 assert.deepEqual([h.county,h.nces,h.sharedTeaReportingId,h.disposition],['dallas',null,'226801003','SHARED_ACCOUNTABILITY_ID_HOLD']);
 assert.match(g.overview.join(' '),/Arlington and Cedar Hill.*226801003/);
 assert.match(g.overview.join(' '),/No distinct Cedar Hill-specific federal school ID/);
 assert.ok(g.milestones.some(x=>x.sourceUrl===h.sharedReportingSource));
 assert.equal(getBatch049FootballEditorial(h.slug),undefined);
});
test('TMI SPC 3A sourced alignment is preserved without assigning a UIL classification',()=>{
 const x=BATCH049_SOURCE_ROSTER.find(x=>x.slug==='tmi-episcopal'),g=getBatch049FootballEditorial(x.slug);
 assert.deepEqual(BATCH049_TMI_EXISTING_ALIGNMENT,{slug:'tmi-episcopal',association:'SPC',divisionLabel:'3A',seasonLabel:'2026',sourceUrl:'https://spcsports.org/standings.aspx?path=football',sourceLabel:'Southwest Preparatory Conference 2026 football standings',sourceKind:'official-association',verifiedAt:'2026-09-19'});
 assert.deepEqual([x.association,x.classification,x.division,x.district,x.format],['NON_UIL_UNVERIFIED',null,null,null,null]);
 assert.match(g.overview.join(' '),/2026 3A football standings/);
 assert.ok(g.milestones.some(m=>m.sourceUrl===BATCH049_TMI_EXISTING_ALIGNMENT.sourceUrl));
});
