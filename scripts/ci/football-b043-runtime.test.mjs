import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getBatch043FootballEditorial as get } from '../../src/data/high-school-football/program-editorial-b043.ts';
import { BATCH043_RUNTIME, BATCH043_COUNTY_EDGES } from '../../src/data/high-school-football/batch043-county-edges.ts';
import { BATCH043_SOURCE_ROSTER } from '../../src/data/high-school-football/batch043-prepared-evidence.ts';
import { getVerifiedFootballSchoolIdentity, VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';
test('actual B043 loader retains all 25 sourced guides, snippets and reciprocal campus edges',()=>{
 assert.deepEqual(BATCH043_RUNTIME.map(r=>r.slug), BATCH043_SOURCE_ROSTER.map(r=>r.slug));
 assert.equal(new Set(BATCH043_RUNTIME.map(r=>r.nces)).size,25);
 const title=new Set(),description=new Set();
 for(const r of BATCH043_RUNTIME){
  const g=get(r.slug);assert.equal(g.slug,r.slug);
  assert.equal(g.schedule.sourceUrl,r.schedule);assert.equal(g.schedule.verifiedAt,'2026-12-17');
  assert.equal(g.overview.length,5);assert.equal(g.faq.length,6);assert.equal(g.milestones.length,3);
  assert.ok(g.seo.title.length<=68&&!g.seo.title.includes(' | Texas Defined'));
  assert.ok(g.seo.description.length<=160&&g.seo.description.endsWith('.'));
  title.add(g.seo.title);description.add(g.seo.description);
  assert.deepEqual(BATCH043_COUNTY_EDGES.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county]);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(e=>e.slug===r.slug).length,1);
  assert.equal(getVerifiedFootballSchoolIdentity(r.slug).mascot,r.mascot);
 }
 assert.equal(title.size,25);assert.equal(description.size,25);
 for(const slug of ['mesquite-ptaa','allen','midland-lee','mount-pleasant','weatherford',''])assert.equal(get(slug),undefined);
});
test('wire both route directions and preserve existing Rockwall, Round Rock and Royse City evidence dates',()=>{
 const text=path=>fs.readFileSync(path,'utf8');
 assert.match(text('src/routes/$kind.$slug.lazy.tsx'),/BATCH043_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(text('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH043_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(text('src/data/high-school-football/football-program-profile.server.ts'),/getBatch043FootballEditorial\(canonicalSlug\)/);
 for(const slug of ['rockwall','rockwall-heath','round-rock','royse-city'])assert.notEqual(getVerifiedFootballSchoolIdentity(slug).verifiedAt,'2026-12-17');
});
test('Rockwall’s singular source is preserved, campus variants cannot be substituted',()=>{
 assert.equal(getVerifiedFootballSchoolIdentity('rockwall').mascot,'Yellowjacket');
 assert.match(get('rockwall').seo.title,/Yellowjackets/);
 const rows=new Map(BATCH043_RUNTIME.map(r=>[r.slug,r]));
 assert.equal(rows.get('rockwall').county,'rockwall');
 assert.equal(rows.get('rockwall-heath').county,'rockwall');
 assert.notEqual(rows.get('rockwall').nces,rows.get('rockwall-heath').nces);
 assert.equal(rows.get('round-rock-mcneil').county,'travis');
 assert.equal(rows.get('round-rock-westwood').county,'williamson');
 assert.equal(rows.get('royse-city').county,'hunt');
});
