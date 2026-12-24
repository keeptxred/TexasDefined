import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getBatch046FootballEditorial as get } from '../../src/data/high-school-football/program-editorial-b046.ts';
import { BATCH046_RUNTIME, BATCH046_COUNTY_EDGES } from '../../src/data/high-school-football/batch046-county-edges.ts';
import { BATCH046_SOURCE_ROSTER } from '../../src/data/high-school-football/batch046-prepared-evidence.ts';
import { getVerifiedFootballSchoolIdentity, VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';
test('actual B046 loader retains all 25 sourced guides, snippets and reciprocal campus edges',()=>{
 assert.deepEqual(BATCH046_RUNTIME.map(r=>r.slug), BATCH046_SOURCE_ROSTER.map(r=>r.slug));
 assert.equal(new Set(BATCH046_RUNTIME.map(r=>r.nces)).size,25);
 const title=new Set(),description=new Set();
 for(const r of BATCH046_RUNTIME){
  const g=get(r.slug);assert.equal(g.slug,r.slug);
  assert.equal(g.schedule.sourceUrl,r.schedule);assert.equal(g.schedule.verifiedAt,'2026-12-17');
  assert.equal(g.overview.length,5);assert.equal(g.faq.length,6);assert.equal(g.milestones.length,3);
  assert.ok(g.seo.title.length<=68&&!g.seo.title.includes(' | Texas Defined'));
  assert.ok(g.seo.description.length<=160&&g.seo.description.endsWith('.'));
  title.add(g.seo.title);description.add(g.seo.description);
  assert.deepEqual(BATCH046_COUNTY_EDGES.filter(e=>e.slug===r.slug).map(e=>e.county),[r.county]);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(e=>e.slug===r.slug).length,1);
  assert.equal(getVerifiedFootballSchoolIdentity(r.slug).mascot,r.mascot);
 }
 assert.equal(title.size,25);assert.equal(description.size,25);
 for(const slug of ['mesquite-ptaa','allen','midland-lee','mount-pleasant','weatherford',''])assert.equal(get(slug),undefined);
});
test('wire both route directions and preserve existing Shamrock, Sheldon King and Sherman evidence dates',()=>{
 const text=path=>fs.readFileSync(path,'utf8');
 assert.match(text('src/routes/$kind.$slug.lazy.tsx'),/BATCH046_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(text('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH046_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(text('src/data/high-school-football/football-program-profile.server.ts'),/getBatch046FootballEditorial\(canonicalSlug\)/);
 for(const slug of ['shamrock','sheldon-king','sherman'])assert.notEqual(getVerifiedFootballSchoolIdentity(slug).verifiedAt,'2026-12-17');
});
test('stale pairing statements are superseded by two exact official finals without fabricating seasons',()=>{
 for(const [slug,date,score,semi] of [['sheldon-king','2026-12-18','41–24','30–27'],['shiner','2026-12-17','28–24','35–13']]){
  const r=get(slug);assert.equal(r.season,undefined);assert.ok(r.faq.some(x=>x.answer.includes(score)));assert.ok(r.overview.some(x=>x.includes(semi)));
  assert.equal(r.milestones.find(x=>x.date===date).sourceUrl,'https://www.uiltexas.org/football/state/results');
  assert.doesNotMatch(JSON.stringify(r),/scheduled evidence, not a completed result|no final result in the cited team sheet|named matchup only/);
 }
});

import { getBatch046OfficialPrivateAlignment as alignment } from '../../src/data/high-school-football/program-editorial-b046.ts';
test('official TAPPS Football placement is Schertz Division V Non-Aligned, not Plano or 6-Man',()=>{
 const a=alignment('schertz-john-paul-ii');assert.equal(a.officialRow,'John Paul II Catholic High School-Schertz');assert.equal(a.divisionLabel,'Division V · Non-Aligned');assert.equal(a.seasonLabel,'2026–27');assert.equal('districtLabel' in a,false);assert.equal('footballType' in a,false);
 assert.equal(alignment('plano-john-paul-ii'),undefined);assert.equal(alignment('schertz-clemens'),undefined);
 assert.equal(get('schertz-john-paul-ii').season,undefined);
 assert.doesNotMatch(JSON.stringify(get('schertz-john-paul-ii')),/remain unclaimed/);
 assert.ok(get('schertz-john-paul-ii').faq.some(x=>x.answer.includes('Non-Aligned')));
 assert.equal(BATCH046_RUNTIME.find(x=>x.slug==='schertz-john-paul-ii').county,'comal');
 const server=fs.readFileSync('src/data/high-school-football/football-program-profile.server.ts','utf8');
 assert.match(server,/b046Private \? getBatch046FootballEditorial\(legacy.featured.slug\)/);
});

import { stripTypeScriptTypes } from 'node:module';
import { getFootballProgramEditorial as getPrior } from '../../src/data/high-school-football/program-editorial.ts';
test('Shamrock B046 retains original season and resolves all four independently reviewed finals',async()=>{
 const prior=getPrior('shamrock'), selected=get('shamrock');
 assert.equal(prior.season.games.length,9);assert.deepEqual(selected.season,prior.season);
 for(const k of ['coach','campus','venue','theme'])assert.deepEqual(selected[k],prior[k]);
 assert.equal(selected.overview.length,5);assert.equal(selected.seo.title,'Shamrock Fighting Irish Football: Schedule & UIL Guide');
 const ledger=JSON.parse(fs.readFileSync('src/data/high-school-football/football-manually-verified-finals-2026.snapshot.json','utf8'));
 const source=fs.readFileSync('src/data/high-school-football/football-manually-verified-final-overlay.ts','utf8')
  .replace("import snapshot from './football-manually-verified-finals-2026.snapshot.json';",'const snapshot='+JSON.stringify(ledger)+';')
  .replace("import type { FootballProgramEditorial } from './program-editorial';",'');
 const {applyManuallyVerifiedFootballFinals}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64'));
 const actual=applyManuallyVerifiedFootballFinals(selected,'shamrock');
 assert.equal(actual.season.games.length,9);
 const expected={'Wellington':'L 6–56','Clarendon':'L 32–58','Quanah':'L 36–54','Wheeler':'L 6–52'};
 for(const [opponent,result] of Object.entries(expected))assert.equal(actual.season.games.find(g=>g.opponent===opponent)?.result,result);
 for(const g of prior.season.games.filter(g=>g.result))assert.equal(actual.season.games.find(x=>x.opponent===g.opponent)?.result,g.result);
 assert.equal(actual.season.record,'1–8 in 9 individually verified listed finals (partial season snapshot; 0–4 among listed district finals)');assert.ok(actual.season.recordLabel.includes('NOT full-season standings'));
 assert.throws(()=>applyManuallyVerifiedFootballFinals({...selected,season:undefined},'shamrock'),/missing an authored 2026 season/);
 const conflicted=structuredClone(selected);conflicted.season.games.find(x=>x.opponent==='Wheeler').result='W 52–6';
 assert.throws(()=>applyManuallyVerifiedFootballFinals(conflicted,'shamrock'),/conflicts with previously published final/);
 for(const row of BATCH046_RUNTIME.filter(row=>row.slug!=='shamrock'))assert.equal(get(row.slug).season,undefined);
});
