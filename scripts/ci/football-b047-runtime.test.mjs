import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getBatch047FootballEditorial as get } from '../../src/data/high-school-football/program-editorial-b047.ts';
import { BATCH047_RUNTIME, BATCH047_COUNTY_EDGES } from '../../src/data/high-school-football/batch047-county-edges.ts';
import { BATCH047_SOURCE_ROSTER } from '../../src/data/high-school-football/batch047-prepared-evidence.ts';
import { getVerifiedFootballSchoolIdentity, VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';
test('actual B047 loader retains all 25 sourced guides, snippets and reciprocal campus edges',()=>{
 assert.deepEqual(BATCH047_RUNTIME.map(r=>r.slug), BATCH047_SOURCE_ROSTER.map(r=>r.slug));
 assert.equal(new Set(BATCH047_RUNTIME.map(r=>r.nces)).size,25);
 const title=new Set(),description=new Set();
 for(const r of BATCH047_RUNTIME){
  const g=get(r.slug);assert.equal(g.slug,r.slug);
  assert.equal(g.schedule.sourceUrl,r.schedule);assert.equal(g.schedule.verifiedAt,'2026-12-17');
  assert.equal(g.overview.length,5);assert.equal(g.faq.length,6);assert.equal(g.milestones.length,3);
  assert.ok(g.seo.title.length<=68&&!g.seo.title.includes(' | Texas Defined'));
  assert.ok(g.seo.description.length<=160&&g.seo.description.endsWith('.'));
  title.add(g.seo.title);description.add(g.seo.description);
  assert.deepEqual(BATCH047_COUNTY_EDGES.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county]);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(e=>e.slug===r.slug).length,1);
  assert.equal(getVerifiedFootballSchoolIdentity(r.slug).mascot,r.mascot);
 }
 assert.equal(title.size,25);assert.equal(description.size,25);
 for(const slug of ['mesquite-ptaa','allen','midland-lee','mount-pleasant','weatherford',''])assert.equal(get(slug),undefined);
});
test('wire both route directions and preserve existing Garland, Grand Prairie and Spring evidence dates',()=>{
 const text=path=>fs.readFileSync(path,'utf8');
 assert.match(text('src/routes/$kind.$slug.lazy.tsx'),/BATCH047_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(text('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH047_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(text('src/data/high-school-football/football-program-profile.server.ts'),/getBatch047FootballEditorial\(canonicalSlug\)/);
 for(const slug of ['south-garland','south-grand-prairie','spring'])assert.notEqual(getVerifiedFootballSchoolIdentity(slug).verifiedAt,'2026-12-17');
});
test('one Southwest Legacy high-school campus and canonical, no B045 alias activation',()=>{
 const matches=BATCH047_RUNTIME.filter(r=>r.nces==='484095012867');
 assert.deepEqual(matches.map(r=>r.slug),['southwest-legacy']);
 assert.equal(matches[0].county,'bexar');assert.match(matches[0].address,/4495 Southwest Verano Parkway Building 100/);
 assert.equal(get('southwest-legacy').slug,'southwest-legacy');assert.equal(get('san-antonio-legacy'),undefined);
 assert.ok(!BATCH047_COUNTY_EDGES.some(r=>r.slug==='san-antonio-legacy'));
 assert.equal(getVerifiedFootballSchoolIdentity('san-antonio-legacy'),undefined);
 assert.match(get('southwest-legacy').overview.join(' '),/District 30/);
});
