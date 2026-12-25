import {validateLedger} from '../data/check-football-authority-official-sources.mjs';
import {validatePostFinalHeldWatchEnrollment} from './held-disposition-inventory.mjs';
import {batch048PendingView,batch048LiveEvidenceScope,batch048PreAssignmentView,assignBatch048} from './football-b048-intake.mjs';
import {certifiedBatch047} from './football-b047-intake.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BATCH048_RUNTIME,BATCH048_COUNTY_EDGES} from '../../src/data/high-school-football/batch048-county-edges.ts';
import {getBatch048FootballEditorial as get} from '../../src/data/high-school-football/program-editorial-b048.ts';
import {getVerifiedFootballSchoolIdentity} from '../../src/data/high-school-football/school-identities.ts';
const read=p=>readFileSync(p,'utf8'), reg=batch048PendingView(JSON.parse(read('docs/football-authority/REGISTRY.json')));
test('exact formal intake enrolls 25 pending rows without changing certification',()=>{
  const full=JSON.parse(read('docs/football-authority/official-source-watch.json'));if(full.sources.length===751){const raw=JSON.parse(read('docs/football-authority/REGISTRY.json'));assert.equal(validatePostFinalHeldWatchEnrollment(full,raw),751);assert.equal(validateLedger(full,raw,'2026-12-25'),751);}const watch=[661,686,711,736,748,751].includes(full.sources.length)?{...full,sources:full.sources.slice(0,636),nextSourceIndex:full.nextSourceIndex%636}:full;
  const candidate=JSON.parse(read('docs/football-authority/preparation/BATCH048-PARALLEL-SOURCE-WATCH.json'));
  assert.deepEqual(candidate.sources,BATCH048_RUNTIME.map(r=>({slug:r.slug,url:r.schedule})));
  assert.equal(new Set(candidate.sources.map(x=>x.url)).size,25);
  assert.deepEqual(candidate.hosts,candidate.sources.map(x=>new URL(x.url).hostname));
  assert.ok(batch048LiveEvidenceScope(reg));const prior=batch048PreAssignmentView(reg);assert.ok(certifiedBatch047(prior));assert.deepEqual(assignBatch048(prior),reg);assert.deepEqual(prior.counts,reg.counts);assert.equal(watch.sources.length,636);
  for(const r of BATCH048_RUNTIME){
    const row=reg.schoolRecords.filter(x=>x.slug===r.slug);
    assert.equal(row.length,1); assert.equal(row[0].status,'NOT_REVIEWED'); assert.equal(row[0].batch,48);
    assert.equal(watch.sources.filter(x=>x.slug===r.slug&&x.url===r.schedule).length,1,r.slug);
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

test('prior certificates and holds unchanged; modified pending records rejected',()=>{const prior=batch048PreAssignmentView(reg);assert.equal(reg.schoolRecords.filter((r,i)=>JSON.stringify(r)!==JSON.stringify(prior.schoolRecords[i])).length,25);for(const slug of ['mesquite-ptaa','pathway-academy','pawnee','priddy','san-antonio-legacy','san-perlita'])assert.deepEqual(reg.schoolRecords.find(r=>r.slug===slug),prior.schoolRecords.find(r=>r.slug===slug));for(const mutate of [r=>r.counts.VERIFIED++,r=>r.batch.slugs.reverse(),r=>r.schoolRecords.find(x=>x.batch===48).status='VERIFIED',r=>r.schoolRecords.find(x=>x.slug==='priddy').batch=48]){const bad=structuredClone(reg);mutate(bad);assert.equal(batch048PreAssignmentView(bad),bad);assert.throws(()=>batch048LiveEvidenceScope(bad));}});
