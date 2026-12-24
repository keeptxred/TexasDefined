import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BATCH048_RUNTIME,BATCH048_COUNTY_EDGES} from '../../src/data/high-school-football/batch048-county-edges.ts';
import {getBatch048FootballEditorial as get} from '../../src/data/high-school-football/program-editorial-b048.ts';
import {getVerifiedFootballSchoolIdentity} from '../../src/data/high-school-football/school-identities.ts';
const read=p=>readFileSync(p,'utf8'), reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
test('parallel draft leaves canonical registry unassigned, no source-watch promotion',()=>{
  const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
  const candidate=JSON.parse(read('docs/football-authority/preparation/BATCH048-PARALLEL-SOURCE-WATCH.json'));
  assert.deepEqual(candidate.sources,BATCH048_RUNTIME.map(r=>({slug:r.slug,url:r.schedule})));
  assert.equal(new Set(candidate.sources.map(x=>x.url)).size,25);
  assert.deepEqual(candidate.hosts,candidate.sources.map(x=>new URL(x.url).hostname));
  for(const r of BATCH048_RUNTIME){
    const row=reg.schoolRecords.filter(x=>x.slug===r.slug);
    assert.equal(row.length,1); assert.equal(row[0].status,'NOT_REVIEWED'); assert.equal(row[0].batch,null);
    assert.equal(watch.sources.some(x=>x.slug===r.slug),false,r.slug);
  }
});
test('actual candidate loader and reciprocal reader route bindings cover 25 exact campuses',()=>{
  assert.match(read('src/data/high-school-football/football-program-profile.server.ts'),/getBatch048FootballEditorial\(canonicalSlug\)/);
  assert.match(read('src/routes/$kind.$slug.lazy.tsx'),/BATCH048_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
  assert.match(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH048_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
  for(const r of BATCH048_RUNTIME){
    assert.equal(get(r.slug).schedule.sourceUrl,r.schedule);
    assert.equal(getVerifiedFootballSchoolIdentity(r.slug).mascot,r.mascot);
    assert.deepEqual(BATCH048_COUNTY_EDGES.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county]);
  }
  for(const slug of ['mesquite-ptaa','pathway-academy','pawnee','priddy','san-antonio-legacy','san-perlita','southwest-legacy','allen'])assert.equal(get(slug),undefined);
});
