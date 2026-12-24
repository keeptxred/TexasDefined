import { test } from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BATCH050_DRAFT_RUNTIME as runtime,BATCH050_COUNTY_EDGES as edges} from '../../src/data/high-school-football/batch050-county-edges.ts';
import {getBatch050DraftFootballEditorial as get} from '../../src/data/high-school-football/program-editorial-b050.ts';
import {getVerifiedFootballSchoolIdentity,VERIFIED_FOOTBALL_SCHOOL_IDENTITIES} from '../../src/data/high-school-football/school-identities.ts';
import {BATCH050_SOURCE_ROSTER as roster} from '../../src/data/high-school-football/batch050-prepared-evidence.ts';
const read=p=>readFileSync(p,'utf8');
const excluded=["uplift-hampton-prep","utopia","van-horn"];
test('draft exact 22 reader paths use sourced editorial, existing identities and reciprocal campus links',()=>{
 assert.deepEqual(runtime.map(r=>r.slug),roster.filter(r=>!excluded.includes(r.slug)).map(r=>r.slug));
 assert.equal(runtime.length,22);assert.equal(new Set(runtime.map(r=>r.nces)).size,22);
 const watch=JSON.parse(read('docs/football-authority/preparation/BATCH050-DRAFT-SOURCE-WATCH.json'));
 assert.equal(watch.status,'DRAFT_NOT_ENROLLED');assert.deepEqual(watch.observations,runtime.map(r=>({slug:r.slug,url:r.schedule})));
 for(const r of runtime){const g=get(r.slug);assert.equal(g.slug,r.slug);assert.equal(g.schedule.sourceUrl,r.schedule);
 assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(v=>v.slug===r.slug).length,1);
 const id=getVerifiedFootballSchoolIdentity(r.slug);assert.deepEqual([id.mascot,id.sourceUrl,id.verifiedAt],[r.mascot,r.sourceUrl,r.verifiedAt]);
 assert.deepEqual(edges.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county]);}
 assert.match(read('src/data/high-school-football/football-program-profile.server.ts'),/getBatch050DraftFootballEditorial\(canonicalSlug\)/);
 assert.match(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH050_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(read('src/routes/$kind.$slug.lazy.tsx'),/BATCH050_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 for(const slug of excluded){assert.equal(get(slug),undefined);assert.ok(!edges.some(e=>e.slug===slug));assert.ok(!watch.observations.some(e=>e.slug===slug));}
});
test('draft neither assigns nor graduates the exact future cohort',()=>{
 const r=JSON.parse(read('docs/football-authority/REGISTRY.json'));assert.deepEqual(r.counts,{uil:1268,other:24,total:1292,VERIFIED:1099,IMPLEMENTED:0,NOT_REVIEWED:193});assert.equal(r.batch.number,45);
 for(const x of roster){const row=r.schoolRecords.find(s=>s.slug===x.slug);assert.equal(row.status,'NOT_REVIEWED');assert.equal(row.batch,null);}
});
