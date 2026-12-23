import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getBatch044FootballEditorial as get } from '../../src/data/high-school-football/program-editorial-b044.ts';
import { BATCH044_RUNTIME, BATCH044_COUNTY_EDGES } from '../../src/data/high-school-football/batch044-county-edges.ts';
import { BATCH044_SOURCE_ROSTER, BATCH044_CAMPUS_COUNTY_EVIDENCE } from '../../src/data/high-school-football/batch044-prepared-evidence.ts';
import { getVerifiedFootballSchoolIdentity, VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';
test('actual B044 loader retains all 25 sourced guides, snippets and reciprocal campus edges',()=>{
 assert.deepEqual(BATCH044_RUNTIME.map(r=>r.slug), BATCH044_SOURCE_ROSTER.map(r=>r.slug));
 assert.equal(new Set(BATCH044_RUNTIME.map(r=>r.nces)).size,25);
 const title=new Set(),description=new Set();
 for(const r of BATCH044_RUNTIME){
  const g=get(r.slug);assert.equal(g.slug,r.slug);
  assert.equal(g.schedule.sourceUrl,r.schedule);assert.equal(g.schedule.verifiedAt,'2026-12-17');
  assert.equal(g.overview.length,5);assert.equal(g.faq.length,tapps(r.slug)?7:6);assert.equal(g.milestones.length,3);
  assert.ok(g.seo.title.length<=68&&!g.seo.title.includes(' | Texas Defined'));
  assert.ok(g.seo.description.length<=160&&g.seo.description.endsWith('.'));
  title.add(g.seo.title);description.add(g.seo.description);
  assert.deepEqual(BATCH044_COUNTY_EDGES.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county]);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(e=>e.slug===r.slug).length,1);
  assert.equal(getVerifiedFootballSchoolIdentity(r.slug).mascot,r.mascot);
 }
 assert.equal(title.size,25);assert.equal(description.size,25);
 for(const slug of ['mesquite-ptaa','allen','midland-lee','mount-pleasant','weatherford',''])assert.equal(get(slug),undefined);
});
test('wire both route directions and preserve existing Saginaw, Central and Johnson evidence dates',()=>{
 const text=path=>fs.readFileSync(path,'utf8');
 assert.match(text('src/routes/$kind.$slug.lazy.tsx'),/BATCH044_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(text('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH044_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(text('src/data/high-school-football/football-program-profile.server.ts'),/getBatch044FootballEditorial\(canonicalSlug\)/);
 for(const slug of ['saginaw','san-angelo-central','san-antonio-johnson'])assert.notEqual(getVerifiedFootballSchoolIdentity(slug).verifiedAt,'2026-12-17');
});
import { getBatch044TappsMembership as tapps, getBatch044OfficialTappsAlignment as alignment } from '../../src/data/high-school-football/program-editorial-b044.ts';
test('four private programs use official membership with direct season-scoped placement and no score or format inference',()=>{
 const priv=BATCH044_SOURCE_ROSTER.filter(r=>r.association==='NON_UIL_UNVERIFIED');
 assert.equal(priv.length,4);
 for(const r of priv){
  const m=tapps(r.slug); assert.equal(m.association,'TAPPS');const a=alignment(r.slug);assert.equal(m.currentDivision,a.divisionLabel);assert.equal(m.currentDistrict,a.districtLabel);assert.equal(a.sourceKind,'official-association');assert.equal(a.seasonLabel,'2026–27');assert.equal('footballType' in a,false);
  assert.equal(get(r.slug).season,undefined);
  assert.match(m.sourceUrl,/^https:\/\//);
  assert.equal(BATCH044_RUNTIME.find(x=>x.slug===r.slug).county,'bexar');
 }
 assert.equal(tapps('san-angelo-texas-leadership'),undefined);
 const server=fs.readFileSync('src/data/high-school-football/football-program-profile.server.ts','utf8');
 assert.match(server,/batch044Membership \? getBatch044FootballEditorial\(legacy.featured.slug\)/);
 assert.match(server,/getBatch044OfficialTappsAlignment\(legacy.featured.slug\) \?\? legacy.privateAlignment/);
 assert.match(fs.readFileSync('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx','utf8'),/batch044PrivateBexar \? 'Bexar County'/);
});

test('exact TMS football rows and asterisks are preserved without interpretation',()=>{
 assert.deepEqual(['san-antonio-antonian','san-antonio-central-catholic','san-antonio-christian','san-antonio-holy-cross'].map(slug=>{
  const r=alignment(slug);return [r.officialRowLabel,r.divisionLabel,r.districtLabel,r.seasonLabel];
 }),[['Antonian College Preparatory H.S.-San Antonio','Division I','District 2','2026–27'],['Central Catholic-San Antonio *','Division I','District 2','2026–27'],['San Antonio Christian School','Division II','District 3','2026–27'],['Holy Cross of San Antonio *','Division III','District 3','2026–27']]);
 assert.equal(alignment('san-angelo-texas-leadership'),undefined);
});

const EXPECTED_B044_COUNTY = Object.freeze({
  "saginaw": "tarrant",
  "saint-jo": "montague",
  "salado": "bell",
  "san-angelo-central": "tom-green",
  "san-angelo-grape-creek": "tom-green",
  "san-angelo-lake-view": "tom-green",
  "san-angelo-texas-leadership": "tom-green",
  "san-antonio-alamo-heights": "bexar",
  "san-antonio-antonian": "bexar",
  "san-antonio-brackenridge": "bexar",
  "san-antonio-burbank": "bexar",
  "san-antonio-central-catholic": "bexar",
  "san-antonio-christian": "bexar",
  "san-antonio-churchill": "bexar",
  "san-antonio-cole": "bexar",
  "san-antonio-e-central": "bexar",
  "san-antonio-edison": "bexar",
  "san-antonio-harlandale": "bexar",
  "san-antonio-highlands": "bexar",
  "san-antonio-holy-cross": "bexar",
  "san-antonio-houston": "bexar",
  "san-antonio-jefferson": "bexar",
  "san-antonio-johnson": "bexar",
  "san-antonio-kennedy": "bexar",
  "san-antonio-lanier": "bexar"
});
function assertB044CountyRoutes(campus, runtime, edges) {
 const expectedSlugs=Object.keys(EXPECTED_B044_COUNTY);
 for(const rows of [campus,runtime,edges]){
  assert.deepEqual(rows.map(r=>r.slug),expectedSlugs);
  for(const row of rows){
   assert.match(row.county,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
   assert.equal(row.county,EXPECTED_B044_COUNTY[row.slug]);
  }
 }
 const pathByTeam=Object.fromEntries(edges.map(({slug,county})=>[slug,'/county/'+county]));
 for(const [slug,county] of Object.entries(EXPECTED_B044_COUNTY))assert.equal(pathByTeam[slug],'/county/'+county);
 for(const county of new Set(Object.values(EXPECTED_B044_COUNTY))){
  assert.deepEqual(edges.filter(e=>e.county===county).map(e=>e.slug),
   expectedSlugs.filter(slug=>EXPECTED_B044_COUNTY[slug]===county));
 }
}
test('B044 canonical team/county links and reciprocal roster use exact lower-case county slugs',()=>{
 const rows=[BATCH044_CAMPUS_COUNTY_EVIDENCE,BATCH044_RUNTIME,BATCH044_COUNTY_EDGES];
 assertB044CountyRoutes(...rows);
 assert.equal(BATCH044_COUNTY_EDGES.filter(e=>e.county==='bexar').length,18);
 const i=BATCH044_RUNTIME.findIndex(e=>e.slug==='san-antonio-houston');
 assert.ok(i>=0);
 for(let k=0;k<3;k++){
  const mutated=rows.map(list=>list.map(row=>({...row})));
  mutated[k][i].county='Bexar';assert.throws(()=>assertB044CountyRoutes(...mutated));
 }
 for(const bad of [
  BATCH044_COUNTY_EDGES.filter(e=>e.slug!=='san-antonio-lanier'),
  BATCH044_COUNTY_EDGES.map(e=>e.slug==='san-antonio-houston'?{...e,county:'bell'}:e),
  [...BATCH044_COUNTY_EDGES,BATCH044_COUNTY_EDGES[i]]
 ])assert.throws(()=>assertB044CountyRoutes(rows[0],rows[1],bad));
});
