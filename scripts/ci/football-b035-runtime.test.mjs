import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { B035_ASSIGNMENT } from './football-b035-intake.mjs';
import { BATCH035_RUNTIME, BATCH035_COUNTY_EDGES } from '../../src/data/high-school-football/batch035-county-edges.ts';
import { getBatch035FootballEditorial } from '../../src/data/high-school-football/program-editorial-b035.ts';
import { VERIFIED_FOOTBALL_SCHOOL_IDENTITIES } from '../../src/data/high-school-football/school-identities.ts';
const read=path=>readFileSync(new URL('../../'+path,import.meta.url),'utf8');
test('exact 25 authored runtime profiles, canonical two-way county links and protected source records',()=>{
 assert.deepEqual(BATCH035_RUNTIME.map(x=>x.slug),B035_ASSIGNMENT.slugs);
 assert.deepEqual(BATCH035_COUNTY_EDGES.map(x=>x.slug),B035_ASSIGNMENT.slugs);
 assert.equal(new Set(BATCH035_RUNTIME.map(x=>x.nces)).size,25);
 const historic=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
 assert.match(read('src/data/high-school-football/football-program-profile.server.ts'),/getBatch035FootballEditorial\(canonicalSlug\)/);
 assert.match(read('src/routes/$kind.$slug.lazy.tsx'),/BATCH035_COUNTY_EDGES\.filter\(\(edge\) => edge.county === entity.slug\)/);
 assert.match(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),/BATCH035_COUNTY_EDGES\.map\(\(\{ slug, county \}\)/);
 for (const x of BATCH035_RUNTIME){
   const g=getBatch035FootballEditorial(x.slug), id=VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.filter(y=>y.slug===x.slug);
   assert.equal(id.length,1,x.slug);
   assert.equal(id[0].mascot,x.mascot,x.slug);
   assert.equal(id[0].sourceUrl,x.sourceUrl,x.slug);
   assert.equal(id[0].verifiedAt,x.verifiedAt,x.slug);
   assert.equal(g.schedule.sourceUrl,x.schedule,x.slug);
   assert.deepEqual([g.overview.length,g.faq.length,g.milestones.length],[5,6,3],x.slug);
   assert.ok(historic.test(x.county)&&x.countySource.startsWith('https://'),x.slug);
   assert.ok(g.seo.title.length<=70&&g.seo.description.length<=160,x.slug);
 }
 assert.equal(BATCH035_RUNTIME.find(x=>x.slug==='mineral-wells').county,'palo-pinto');
 for (const x of ['mesquite-ptaa','midland','mount-pleasant','constructor','__proto__'])assert.equal(getBatch035FootballEditorial(x),undefined);
});
test('existing canonical Midland Lee and Midlothian records are not replaced',()=>{
 for (const [slug, mascot, sourceUrl, verifiedAt] of [["midland-lee","Rebels","https://www.midlandisd.net/community/lee-legacy-renaming/renaming-process/timeline","2026-09-19"],["midlothian","Panthers","https://mhs.midlothianisd.org/our-school","2026-09-19"]]){
   const x=VERIFIED_FOOTBALL_SCHOOL_IDENTITIES.find(x=>x.slug===slug);assert.deepEqual([x.mascot,x.sourceUrl,x.verifiedAt],[mascot,sourceUrl,verifiedAt]);
 }
});
