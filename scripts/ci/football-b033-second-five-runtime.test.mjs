import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_FIRST_FIVE as first} from '../../src/data/high-school-football/program-editorial-b033-first-five.ts';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_SECOND_FIVE as pages} from '../../src/data/high-school-football/program-editorial-b033-second-five.ts';
import {BATCH033_SECOND_FIVE_COUNTY_EDGES as edges} from '../../src/data/high-school-football/batch033-second-five-county-evidence.ts';
import {getVerifiedFootballSchoolIdentity as identity} from '../../src/data/high-school-football/school-identities.ts';
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),ev=json('docs/football-authority/preparation/BATCH033-SECOND-FIVE-RUNTIME-EVIDENCE.json'),slugs=["manor-new-tech","mansfield","mansfield-lake-ridge","mansfield-legacy","mansfield-summit"];
test('exact ten active draft schools, five new substantive profiles with distinct varsity watches and sourced identities',()=>{
 assert.deepEqual(Object.keys(pages),slugs);assert.equal(Object.keys({...first,...pages}).length,10);
 assert.equal(new Set(Object.values({...first,...pages}).map(p=>p.schedule.sourceUrl)).size,10);
 assert.deepEqual(ev.records.map(x=>x.slug),slugs);
 for(const x of ev.records){const g=pages[x.slug];assert.equal(g.overview.length,5);assert.ok(g.overview.join(' ').split(/\s+/).length>=225);assert.equal(g.faq.length,6);assert.equal(g.milestones.length,3);assert.equal(new Set(g.milestones.map(m=>m.date)).size,3);assert.ok(g.milestones.every(m=>x.sources.includes(m.sourceUrl)));
 assert.equal(g.schedule.sourceUrl,x.watch);assert.equal(identity(x.slug).sourceUrl,x.identitySource);assert.ok(g.seo.title.includes(identity(x.slug).mascot));assert.ok(!('venue' in g));}
 assert.equal(new Set(ev.records.map(x=>x.campusId)).size,5);
});
test('reciprocal routes are scoped to exact federal counties and generated Google policy is untouched',()=>{
 assert.deepEqual(edges.map(x=>[x.slug,x.county]),slugs.map((s,i)=>[s,i===0?'travis':'tarrant']));
 const a=read('src/routes/$kind.$slug.lazy.tsx'),b=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),c=read('src/data/high-school-football/football-program-profile.server.ts');
 assert.match(a,/BATCH033_SECOND_FIVE_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(b,/BATCH033_SECOND_FIVE_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(c,/FOOTBALL_PROGRAM_EDITORIAL_B033_SECOND_FIVE as Partial<Record<string, FootballProgramEditorial>>\)\[canonicalSlug\]/);
 const g=Buffer.from(read('src/data/high-school-football/google-index-eligibility.generated.json'));assert.equal(createHash('sha1').update('blob '+g.length+'\0').update(g).digest('hex'),ev.googleManifestBlob);
 const ready=JSON.parse(g).teamIndexableSlugs;assert.deepEqual(ev.records.map(x=>x.googleIndexable),slugs.map(x=>ready.includes(x)));
 const reg=json('docs/football-authority/REGISTRY.json');assert.deepEqual(reg.batch.slugs.slice(5,10),slugs);assert.equal(reg.counts.VERIFIED,780);assert.ok(reg.schoolRecords.filter(x=>slugs.includes(x.slug)).every(x=>x.batch===33&&x.status==='NOT_REVIEWED'));
});
