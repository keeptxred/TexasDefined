import {historicalManifestBeforeB045} from './football-b045-historical-manifest-projection.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {B038_EXPECTED_TITLES,batch038ExpectedFromAuthored,assertBatch038SearchTitle} from './football-b038-title-control.mjs';
import {BATCH038_RUNTIME,BATCH038_COUNTY_EDGES as runtimeEdges,BATCH038_PRESERVED_IDENTITIES,BATCH038_NEW_VERIFIED_IDENTITY_CANDIDATES} from '../../src/data/high-school-football/batch038-runtime-prep.ts';
import {BATCH038_COUNTY_EDGES} from '../../src/data/high-school-football/batch038-county-edges.ts';
import {getBatch038FootballEditorial} from '../../src/data/high-school-football/program-editorial-b038.ts';
import {getVerifiedFootballSchoolIdentity,VERIFIED_FOOTBALL_SCHOOL_IDENTITIES} from '../../src/data/high-school-football/school-identities.ts';
import {VERIFIED_PRIVATE_FOOTBALL_ALIGNMENTS} from '../../src/data/high-school-football/private-football-alignments.ts';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const slugs=BATCH038_RUNTIME.map(x=>x.slug);
test('exact 25 route and identity source contracts, both standard and featured loaders',()=>{
 assert.deepEqual(BATCH038_COUNTY_EDGES,runtimeEdges);
 assert.deepEqual(BATCH038_COUNTY_EDGES.map(x=>x.slug),slugs);
 assert.equal(BATCH038_PRESERVED_IDENTITIES.length,3);
 assert.equal(BATCH038_NEW_VERIFIED_IDENTITY_CANDIDATES.length,22);
 const expectedBySlug=new Map([...BATCH038_PRESERVED_IDENTITIES,...BATCH038_NEW_VERIFIED_IDENTITY_CANDIDATES].map(x=>[x.slug,x]));
 const server=read('src/data/high-school-football/football-program-profile.server.ts');
 assert.match(server,/getBatch038FootballEditorial\(canonicalSlug\) \?\? getBatch037FootballEditorial/);
 assert.match(server,/getBatch038FootballEditorial\(legacy.featured.slug\) \?\? getBatch037FootballEditorial/);
 assert.match(read('src/routes/$kind.$slug.lazy.tsx'),/BATCH038_COUNTY_EDGES\.filter\(\(edge\) => edge.county === entity.slug\)/);
 assert.match(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH038_COUNTY_EDGES\.map\(\(\{ slug, county \}\)/);
 assert.doesNotMatch(read('src/data/high-school-football/batch038-county-edges.ts'),/\bimport\b/);
 for(const x of BATCH038_RUNTIME){
  const id=getVerifiedFootballSchoolIdentity(x.slug),g=getBatch038FootballEditorial(x.slug);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(y=>y.slug===x.slug).length,1);
  assert.deepEqual(id,expectedBySlug.get(x.slug));assert.equal(id.mascot,x.mascot);
  assert.equal(g.schedule.sourceUrl,x.schedule);
  assert.equal(batch038ExpectedFromAuthored(g.seo.title),B038_EXPECTED_TITLES[x.slug]);
  assert.throws(()=>assertBatch038SearchTitle(B038_EXPECTED_TITLES[x.slug]+' altered',B038_EXPECTED_TITLES[x.slug]));
 }
 assert.deepEqual(Object.keys(B038_EXPECTED_TITLES),slugs);
 assert.equal(new Set(Object.values(B038_EXPECTED_TITLES)).size,25);
});
test('Oakridge current association remains official SPC, staging, no invented UIL competition, Olfen historic schedule explicit',()=>{
 const x=VERIFIED_PRIVATE_FOOTBALL_ALIGNMENTS.find(x=>x.slug==='oakridge-arlington');
 assert.deepEqual([x.association,x.divisionLabel,x.sourceKind,x.sourceUrl,x.footballType],['SPC','3A','official-association','https://spcsports.org/standings.aspx?path=football',undefined]);
 const row=BATCH038_RUNTIME.find(x=>x.slug==='oakridge-arlington');assert.deepEqual([row.association,row.classification,row.division,row.district,row.format],['NON_UIL_UNVERIFIED',null,null,null,null]);
 assert.match(getBatch038FootballEditorial('olfen').schedule.label,/historical 2024 varsity schedule archive/);
 assert.ok(!('season' in getBatch038FootballEditorial('olfen'))&&!('venue' in getBatch038FootballEditorial('olfen')));
});
test('manifest pins exact 14/11 and older holds unchanged',()=>{
 const manifest=read('src/data/high-school-football/google-index-eligibility.generated.json');
 const b=Buffer.from(historicalManifestBeforeB045(manifest));assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),'23b64dbdc2787f597a9a8bf3d0a15354f66081a7');
 const ready=new Set(JSON.parse(manifest).teamIndexableSlugs);
 assert.deepEqual(slugs.filter(s=>ready.has(s)),["odem","odessa-compass-academy","odessa-permian","oglesby","olney","orange-grove","orange-little-cypress-mauriceville","orangefield","overton","ozona","paducah","palacios","palestine-westwood","palmer"]);
 assert.equal(slugs.filter(s=>!ready.has(s)).length,11);
 for(const x of ['mesquite-ptaa','new-braunfels-christian','oakridge-arlington','olfen'])assert.equal(ready.has(x),false);
});
