import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getBatch042FootballEditorial as get } from '../../src/data/high-school-football/program-editorial-b042.ts';
import { BATCH042_RUNTIME, BATCH042_COUNTY_EDGES } from '../../src/data/high-school-football/batch042-county-edges.ts';
import { BATCH042_SOURCE_ROSTER } from '../../src/data/high-school-football/batch042-prepared-evidence.ts';
import { getVerifiedFootballSchoolIdentity, VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';
test('actual B042 loader retains all 25 sourced guides, snippets and reciprocal campus edges',()=>{
 assert.deepEqual(BATCH042_RUNTIME.map(r=>r.slug), BATCH042_SOURCE_ROSTER.map(r=>r.slug));
 assert.equal(new Set(BATCH042_RUNTIME.map(r=>r.nces)).size,25);
 const title=new Set(),description=new Set();
 for(const r of BATCH042_RUNTIME){
  const g=get(r.slug);assert.equal(g.slug,r.slug);
  assert.equal(g.schedule.sourceUrl,r.schedule);assert.equal(g.schedule.verifiedAt,'2026-12-17');
  assert.equal(g.overview.length,5);assert.equal(g.faq.length,6);assert.equal(g.milestones.length,3);
  assert.ok(g.seo.title.length<=68&&!g.seo.title.includes(' | Texas Defined'));
  assert.ok(g.seo.description.length<=160&&g.seo.description.endsWith('.'));
  title.add(g.seo.title);description.add(g.seo.description);
  assert.deepEqual(BATCH042_COUNTY_EDGES.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county]);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(e=>e.slug===r.slug).length,1);
  assert.equal(getVerifiedFootballSchoolIdentity(r.slug).mascot,r.mascot);
 }
 assert.equal(title.size,25);assert.equal(description.size,25);
 for(const slug of ['mesquite-ptaa','allen','midland-lee','mount-pleasant','weatherford',''])assert.equal(get(slug),undefined);
});
test('wire both route directions and preserve existing Richardson and Randle evidence dates',()=>{
 const text=path=>fs.readFileSync(path,'utf8');
 assert.match(text('src/routes/$kind.$slug.lazy.tsx'),/BATCH042_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(text('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH042_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(text('src/data/high-school-football/football-program-profile.server.ts'),/getBatch042FootballEditorial\(canonicalSlug\)/);
 for(const slug of ['richardson','richardson-berkner','richardson-lake-highlands','richardson-pearce','richmond-randle'])assert.notEqual(getVerifiedFootballSchoolIdentity(slug).verifiedAt,'2026-12-17');
});
test('Robinson official final is exact, separate from semifinal and no unsupported full season',()=>{
 const r=get('robinson');
 assert.ok(r.faq.some(x=>x.answer.includes('Brock defeated Robinson 41–0')));
 assert.ok(r.faq.some(x=>x.answer.includes('38–28')));
 assert.equal(r.milestones.find(x=>x.date==='2026-12-18').sourceUrl,'https://www.uiltexas.org/football/state/results');
 assert.doesNotMatch(JSON.stringify(r),/unscored|still displayed a blank/);
 assert.equal(r.season,undefined);
 assert.equal(BATCH042_RUNTIME.find(x=>x.slug==='rice').county,'navarro');
 assert.equal(BATCH042_RUNTIME.find(x=>x.slug==='richardson-lake-highlands').county,'dallas');
});
