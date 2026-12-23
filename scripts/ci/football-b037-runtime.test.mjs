import {historicalManifestBeforeB045} from './football-b045-historical-manifest-projection.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {B037_ASSIGNMENT} from './football-b037-intake.mjs';
import {B037_EXPECTED_TITLES,batch037ExpectedFromAuthored,assertBatch037SearchTitle} from './football-b037-title-control.mjs';
import {BATCH037_RUNTIME,BATCH037_COUNTY_EDGES,BATCH037_PRESERVED_IDENTITY_SLUGS} from '../../src/data/high-school-football/batch037-county-edges.ts';
import {getBatch037FootballEditorial} from '../../src/data/high-school-football/program-editorial-b037.ts';
import {BATCH036_RUNTIME} from '../../src/data/high-school-football/batch036-county-edges.ts';
import {getVerifiedFootballSchoolIdentity,VERIFIED_FOOTBALL_SCHOOL_IDENTITIES} from '../../src/data/high-school-football/school-identities.ts';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('exact 25 route and identity source contracts, both standard and featured loaders',()=>{
 assert.deepEqual(BATCH037_RUNTIME.map(x=>x.slug),B037_ASSIGNMENT.slugs);
 assert.deepEqual(BATCH037_COUNTY_EDGES.map(x=>x.slug),B037_ASSIGNMENT.slugs);
 assert.equal(BATCH037_PRESERVED_IDENTITY_SLUGS.length,6);
 const server=read('src/data/high-school-football/football-program-profile.server.ts');
 assert.match(server,/getBatch037FootballEditorial\(canonicalSlug\) \?\? getBatch036FootballEditorial/);
 assert.match(server,/getBatch037FootballEditorial\(legacy.featured.slug\) \?\? getBatch036FootballEditorial/);
 assert.match(read('src/routes/$kind.$slug.lazy.tsx'),/BATCH037_COUNTY_EDGES\.filter\(\(edge\) => edge.county === entity.slug\)/);
 assert.match(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH037_COUNTY_EDGES\.map\(\(\{ slug, county \}\)/);
 for(const x of BATCH037_RUNTIME){
  const id=getVerifiedFootballSchoolIdentity(x.slug),g=getBatch037FootballEditorial(x.slug);
  assert.equal(VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(y=>y.slug===x.slug).length,1);
  assert.deepEqual([id.mascot,id.sourceUrl,id.verifiedAt],[x.mascot,x.sourceUrl,x.verifiedAt]);
  assert.equal(g.schedule.sourceUrl,x.schedule);
  assert.equal(batch037ExpectedFromAuthored(g.seo.title),B037_EXPECTED_TITLES[x.slug]);
  assert.throws(()=>assertBatch037SearchTitle(B037_EXPECTED_TITLES[x.slug]+' altered',B037_EXPECTED_TITLES[x.slug]));
 }
 assert.deepEqual(Object.keys(B037_EXPECTED_TITLES),B037_ASSIGNMENT.slugs);
 assert.equal(new Set(Object.values(B037_EXPECTED_TITLES)).size,25);
});
test('B036 prior exact cohort and PTAA never shadowed by B037',()=>{
 for(const x of BATCH036_RUNTIME)assert.equal(getBatch037FootballEditorial(x.slug),undefined);
 assert.equal(getBatch037FootballEditorial('mesquite-ptaa'),undefined);
 for(const slug of ['constructor','__proto__','allen','northwest-nelson'])assert.equal(getBatch037FootballEditorial(slug),undefined);
});
test('manifest pins exact 18/7 and B034/B036 staging remains unchanged',()=>{
 const manifest=read('src/data/high-school-football/google-index-eligibility.generated.json');
 const b=Buffer.from(historicalManifestBeforeB045(manifest));assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),'23b64dbdc2787f597a9a8bf3d0a15354f66081a7');
 const ready=new Set(JSON.parse(manifest).teamIndexableSlugs);
 assert.deepEqual(B037_ASSIGNMENT.slugs.filter(s=>ready.has(s)),["nixon-smiley","nocona","normangee","north-crowley","north-garland","north-richland-hills-birdville","northside-brandeis","northside-brennan","northside-harlan","northside-holmes","northside-jay","northside-oconnor","northside-sotomayor","northside-stevens","northside-taft","northside-warren","northwest","northwest-eaton"]);
 assert.equal(B037_ASSIGNMENT.slugs.filter(s=>!ready.has(s)).length,7);assert.equal(ready.has('mesquite-ptaa'),false);assert.equal(ready.has('new-braunfels-christian'),false);
});
