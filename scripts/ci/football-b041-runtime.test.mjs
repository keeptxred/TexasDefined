import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getBatch041FootballEditorial as get } from '../../src/data/high-school-football/program-editorial-b041.ts';
import { BATCH041_RUNTIME, BATCH041_COUNTY_EDGES } from '../../src/data/high-school-football/batch041-county-edges.ts';
import { BATCH041_SOURCE_ROSTER } from '../../src/data/high-school-football/batch041-prepared-evidence.ts';
import { getVerifiedFootballSchoolIdentity, VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';
test('actual B041 loader retains all 24 sourced guides, snippets and reciprocal campus edges',()=>{
 assert.deepEqual(BATCH041_RUNTIME.map(r=>r.slug), BATCH041_SOURCE_ROSTER.filter(r=>r.slug!=='priddy').map(r=>r.slug));
 assert.equal(new Set(BATCH041_RUNTIME.map(r=>r.nces)).size,24);
 assert.ok(BATCH041_COUNTY_EDGES.every(r=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.county)));
 assert.equal(BATCH041_COUNTY_EDGES.find(r=>r.slug==='premont').county,'jim-wells');
 const title=new Set(),description=new Set();
 for(const r of BATCH041_RUNTIME){
  const g=get(r.slug);assert.equal(g.slug,r.slug);
  assert.equal(g.schedule.sourceUrl,r.schedule);assert.equal(g.schedule.verifiedAt,'2026-12-17');
  assert.equal(g.overview.length,5);assert.equal(g.faq.length,6);assert.equal(g.milestones.length,3);
  assert.ok(g.seo.title.length<=68&&!g.seo.title.includes(' | Texas Defined'));
  assert.ok(g.seo.description.length<=160&&g.seo.description.endsWith('.'));
  title.add(g.seo.title);description.add(g.seo.description);
  assert.deepEqual(BATCH041_COUNTY_EDGES.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county.replaceAll(' ', '-')]);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(e=>e.slug===r.slug).length,1);
  assert.equal(getVerifiedFootballSchoolIdentity(r.slug).mascot,r.mascot);
 }
 assert.equal(title.size,24);assert.equal(description.size,24);
 for(const slug of ['mesquite-ptaa','priddy','allen','midland-lee','mount-pleasant','weatherford',''])assert.equal(get(slug),undefined);
});
test('wire both route directions and preserve existing Prosper and Red Oak evidence dates',()=>{
 const text=path=>fs.readFileSync(path,'utf8');
 assert.match(text('src/routes/$kind.$slug.lazy.tsx'),/BATCH041_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(text('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH041_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(text('src/data/high-school-football/football-program-profile.server.ts'),/getBatch041FootballEditorial\(canonicalSlug\)/);
 for(const slug of ['princeton','prosper','prosper-rock-hill','prosper-walnut-grove','red-oak'])assert.notEqual(getVerifiedFootballSchoolIdentity(slug).verifiedAt,'2026-12-17');
});
test('Priddy never activates, Prosper Richland is current Collin campus, Red Oak historical mascot remains intact',()=>{
 assert.equal(get('priddy'),undefined);
 assert.ok(!BATCH041_COUNTY_EDGES.some(e=>e.slug==='priddy'));
 assert.equal(getVerifiedFootballSchoolIdentity('priddy'),undefined);
 const richland=BATCH041_RUNTIME.find(r=>r.slug==='prosper-richland');
 assert.equal(richland.county,'collin');
 assert.equal(richland.address,'3450 PRAIRIE DR');
 assert.match(richland.source,/^https:\/\/www\.tdlr\.texas\.gov\//);
 assert.equal(getVerifiedFootballSchoolIdentity('red-oak').mascot,'Hawk');
 assert.match(get('red-oak').seo.title,/Red Oak Hawks/);
});
