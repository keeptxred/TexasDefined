import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getBatch045FootballEditorial as get } from '../../src/data/high-school-football/program-editorial-b045.ts';
import { BATCH045_RUNTIME, BATCH045_COUNTY_EDGES } from '../../src/data/high-school-football/batch045-county-edges.ts';
import { BATCH045_SOURCE_ROSTER } from '../../src/data/high-school-football/batch045-prepared-evidence.ts';
import { getVerifiedFootballSchoolIdentity, VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';
test('actual B045 loader retains all 23 sourced guides, snippets and reciprocal campus edges',()=>{
 assert.deepEqual(BATCH045_RUNTIME.map(r=>r.slug), BATCH045_SOURCE_ROSTER.filter(r=>!['san-antonio-legacy','san-perlita'].includes(r.slug)).map(r=>r.slug));
 assert.equal(new Set(BATCH045_RUNTIME.map(r=>r.nces)).size,23);
 const title=new Set(),description=new Set();
 for(const r of BATCH045_RUNTIME){
  const g=get(r.slug);assert.equal(g.slug,r.slug);
  assert.equal(g.schedule.sourceUrl,r.schedule);assert.equal(g.schedule.verifiedAt,'2026-12-17');
  assert.equal(g.overview.length,5);assert.equal(g.faq.length,6);assert.equal(g.milestones.length,3);
  assert.ok(g.seo.title.length<=68&&!g.seo.title.includes(' | Texas Defined'));
  assert.ok(g.seo.description.length<=160&&g.seo.description.endsWith('.'));
  title.add(g.seo.title);description.add(g.seo.description);
  assert.deepEqual(BATCH045_COUNTY_EDGES.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county]);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(e=>e.slug===r.slug).length,1);
  assert.equal(getVerifiedFootballSchoolIdentity(r.slug).mascot,r.mascot);
 }
 assert.equal(title.size,23);assert.equal(description.size,23);
 for(const slug of ['mesquite-ptaa','san-perlita','san-antonio-legacy','southwest-legacy','allen','midland-lee','mount-pleasant','weatherford',''])assert.equal(get(slug),undefined);
});
test('wire both route directions',()=>{
 const text=path=>fs.readFileSync(path,'utf8');
 assert.match(text('src/routes/$kind.$slug.lazy.tsx'),/BATCH045_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(text('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH045_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(text('src/data/high-school-football/football-program-profile.server.ts'),/getBatch045FootballEditorial\(canonicalSlug\)/);
});
test('two distinct held rows survive reservation without an alias redirect or a varsity inference',()=>{
 const roster=new Map(BATCH045_SOURCE_ROSTER.map(x=>[x.slug,x]));
 assert.equal(roster.size,25);
 for(const slug of ['san-antonio-legacy','san-perlita']){
  assert.equal(roster.get(slug).status,'NOT_REVIEWED');assert.equal(roster.get(slug).batch,null);
  assert.equal(get(slug),undefined);assert.ok(!BATCH045_COUNTY_EDGES.some(x=>x.slug===slug));
  assert.equal(getVerifiedFootballSchoolIdentity(slug),undefined);
 }
 assert.equal(get('southwest-legacy'),undefined);
 assert.equal(roster.get('san-perlita').district,16);
 assert.equal(BATCH045_RUNTIME.find(x=>x.slug==='san-antonio-southwest').mascot,'Dragons');
 assert.equal(BATCH045_RUNTIME.find(x=>x.slug==='san-antonio-lee').mascot,'Volunteers');
});
