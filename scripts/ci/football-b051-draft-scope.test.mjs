import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BATCH051_RUNTIME, BATCH051_COUNTY_EDGES as serverEdges, BATCH051_NEW_VERIFIED_IDENTITY_CANDIDATES, getBatch051FootballEditorial as get } from '../../src/data/high-school-football/batch051-runtime-prep.ts';
import { BATCH051_COUNTY_EDGES } from '../../src/data/high-school-football/batch051-county-edges.ts';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('B051 actual reader entry integration preserves other cohorts',()=>{
 const loader=read('src/data/high-school-football/football-program-profile.server.ts');
 const team=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
 const county=read('src/routes/$kind.$slug.lazy.tsx');
 const ids=read('src/data/high-school-football/school-identities.ts');
 assert.ok(loader.includes('getBatch051FootballEditorial(legacy.featured.slug) ??'));
 assert.ok(loader.includes('getBatch051FootballEditorial(canonicalSlug) ??'));
 for(const k of ['040','041','042','043','044','045'])assert.ok(loader.includes('getBatch'+k+'FootballEditorial'));
 for(const k of ['040','041','042','043','044','045','051']){
 assert.ok(team.includes('BATCH'+k+'_COUNTY_EDGES.map(({ slug, county }) => [slug, county])'));
 assert.ok(county.includes('BATCH'+k+'_COUNTY_EDGES.filter((edge) => edge.county === entity.slug)'));
 }
 assert.deepEqual(BATCH051_COUNTY_EDGES,serverEdges);
 for(const row of BATCH051_NEW_VERIFIED_IDENTITY_CANDIDATES){
 const lines=ids.split('\n').filter(l=>l.includes('"slug":"'+row.slug+'"'));
 assert.equal(lines.length,1,row.slug);
 const record=JSON.parse(lines[0].trim().replace(/,$/,''));
 assert.deepEqual([record.mascot,record.sourceUrl,record.verifiedAt],[row.mascot,row.sourceUrl,row.verifiedAt]);
 }
 assert.equal(BATCH051_RUNTIME.length,25);
 assert.equal(get('weslaco-east').schedule.sourceUrl,'https://www.wisd.us/parentsstudents');
 assert.equal(get('weslaco-east').schedule.verifiedAt,'2026-12-24');
 assert.notEqual(get('weslaco-east').schedule.sourceUrl,get('weslaco').schedule.sourceUrl);
});
test('B051 exact watch proposal enrolled on formal pending branch',()=>{
 const proposal=JSON.parse(read('docs/football-authority/preparation/BATCH051-SOURCE-WATCH-PROPOSAL.json'));
 const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
 assert.equal(proposal.status,'FORMAL_PENDING_BRANCH');
 assert.deepEqual(proposal.sources,BATCH051_RUNTIME.map(x=>({slug:x.slug,url:x.schedule})));
 assert.equal(new Set(proposal.sources.map(x=>x.url)).size,25);
 for(const x of proposal.sources) assert.equal(watch.sources.filter(y=>x.slug===y.slug&&x.url===y.url).length,1);
});
