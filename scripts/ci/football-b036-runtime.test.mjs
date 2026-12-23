import {historicalManifestBeforeB045} from './football-b045-historical-manifest-projection.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {B036_ASSIGNMENT} from './football-b036-intake.mjs';
import {B036_EXPECTED_TITLES,batch036ExpectedFromAuthored,assertBatch036SearchTitle} from './football-b036-title-control.mjs';
import {BATCH036_RUNTIME,BATCH036_COUNTY_EDGES,BATCH036_NBCA_ALIGNMENT} from '../../src/data/high-school-football/batch036-county-edges.ts';
import {getBatch036FootballEditorial} from '../../src/data/high-school-football/program-editorial-b036.ts';
import {getVerifiedFootballSchoolIdentity,VERIFIED_FOOTBALL_SCHOOL_IDENTITIES} from '../../src/data/high-school-football/school-identities.ts';
import {VERIFIED_PRIVATE_FOOTBALL_ALIGNMENTS} from '../../src/data/high-school-football/private-football-alignments.ts';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('exact 25 route and identity source contracts, both standard and featured loaders',()=>{
 assert.deepEqual(BATCH036_RUNTIME.map(x=>x.slug),B036_ASSIGNMENT.slugs);
 assert.deepEqual(BATCH036_COUNTY_EDGES.map(x=>x.slug),B036_ASSIGNMENT.slugs);
 const server=read('src/data/high-school-football/football-program-profile.server.ts');
 assert.match(server,/getBatch036FootballEditorial\(canonicalSlug\) \?\? getBatch035FootballEditorial/);
 assert.match(server,/getBatch036FootballEditorial\(legacy.featured.slug\) \?\? getBatch032Editorial/);
 assert.match(read('src/routes/$kind.$slug.lazy.tsx'),/BATCH036_COUNTY_EDGES\.filter\(\(edge\) => edge.county === entity.slug\)/);
 assert.match(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH036_COUNTY_EDGES\.map\(\(\{ slug, county \}\)/);
 for(const x of BATCH036_RUNTIME){
  const id=getVerifiedFootballSchoolIdentity(x.slug),g=getBatch036FootballEditorial(x.slug);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(y=>y.slug===x.slug).length,1);
  assert.deepEqual([id.mascot,id.sourceUrl,id.verifiedAt],[x.mascot,x.sourceUrl,x.verifiedAt]);
  assert.equal(g.schedule.sourceUrl,x.schedule);
  assert.equal(batch036ExpectedFromAuthored(g.seo.title),B036_EXPECTED_TITLES[x.slug]);
  assert.throws(()=>assertBatch036SearchTitle(B036_EXPECTED_TITLES[x.slug]+' altered',B036_EXPECTED_TITLES[x.slug]));
 }
 assert.deepEqual(Object.keys(B036_EXPECTED_TITLES),B036_ASSIGNMENT.slugs);
 assert.equal(new Set(Object.values(B036_EXPECTED_TITLES)).size,25);
});
test('primary TAPPS current placement and historic facts do not invent literal format',()=>{
 const x=VERIFIED_PRIVATE_FOOTBALL_ALIGNMENTS.filter(x=>x.slug==='new-braunfels-christian');assert.deepEqual(x,[BATCH036_NBCA_ALIGNMENT]);
 assert.equal(x[0].sourceKind,'official-association');assert.equal(x[0].footballType,undefined);
});
test('manifest pins exact 14/11 and holds Mesquite PTAA unchanged',()=>{
 const manifest=read('src/data/high-school-football/google-index-eligibility.generated.json');
 const b=Buffer.from(historicalManifestBeforeB045(manifest));assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),'23b64dbdc2787f597a9a8bf3d0a15354f66081a7');
 const ready=new Set(JSON.parse(manifest).teamIndexableSlugs);
 assert.deepEqual(B036_ASSIGNMENT.slugs.filter(s=>ready.has(s)),["mount-pleasant","mount-vernon","muenster","muleshoe","nacogdoches","navasota","nederland","needville","nevada-community","new-braunfels","new-caney","new-caney-porter","new-home","new-london-west-rusk"]);
 assert.equal(B036_ASSIGNMENT.slugs.filter(s=>!ready.has(s)).length,11);assert.equal(ready.has('mesquite-ptaa'),false);assert.equal(ready.has('new-braunfels-christian'),false);
});
