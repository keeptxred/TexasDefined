import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_FOURTH_FIVE as pages} from '../../src/data/high-school-football/program-editorial-b033-fourth-five.ts';
import {BATCH033_FOURTH_FIVE_COUNTY_EDGES as edges} from '../../src/data/high-school-football/batch033-fourth-five-county-evidence.ts';
import {getVerifiedFootballSchoolIdentity as identity} from '../../src/data/high-school-football/school-identities.ts';
const read=p=>fs.readFileSync(p,'utf8'),reg=JSON.parse(read('docs/football-authority/REGISTRY.json')),ev=JSON.parse(read('docs/football-authority/preparation/BATCH033-FOURTH-FIVE-RUNTIME-EVIDENCE.json')),slugs=["marlin","marshall","mart","mason","matador-motley-county"];
test('exact scoped five guides with substantive depth, distinct official watches and identity',()=>{
 assert.deepEqual(Object.keys(pages),slugs); assert.deepEqual(ev.records.map(x=>x.slug),slugs);
 assert.equal(new Set(ev.records.map(x=>x.watch)).size,5);assert.equal(new Set(ev.records.map(x=>x.campusId)).size,5);
 for(const r of ev.records){const p=pages[r.slug],m=identity(r.slug);assert.equal(p.overview.length,5);assert.ok(p.overview.join(' ').split(/\s+/).length>=225);assert.equal(p.faq.length,6);assert.equal(p.milestones.length,3);assert.equal(new Set(p.milestones.map(x=>x.date)).size,3);assert.ok(p.milestones.every(x=>r.sources.includes(x.sourceUrl)));assert.equal(p.schedule.sourceUrl,r.watch);assert.equal(m.sourceUrl,r.identitySource);assert.ok(p.seo.title.includes(m.mascot));assert.ok(!('venue' in p));}
});
test('exact reciprocal campus links, source-bound policy and no status promotions',()=>{ const g=Buffer.from(read('src/data/high-school-football/google-index-eligibility.generated.json')); assert.equal(createHash('sha1').update('blob '+g.length+'\0').update(g).digest('hex'),ev.googleManifestBlob); assert.deepEqual(ev.records.map(x=>x.googleIndexable),slugs.map(x=>JSON.parse(g).teamIndexableSlugs.includes(x))); assert.deepEqual(edges.map(x=>x.county),ev.records.map(r=>r.county.replace(/ County$/,'').toLowerCase().replaceAll(' ','-'))); assert.ok(read('src/routes/$kind.$slug.lazy.tsx').includes('BATCH033_FOURTH_FIVE_COUNTY_EDGES.filter'));assert.ok(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx').includes('BATCH033_FOURTH_FIVE_COUNTY_EDGES.map'));assert.ok(read('src/data/high-school-football/football-program-profile.server.ts').includes('FOOTBALL_PROGRAM_EDITORIAL_B033_FOURTH_FIVE as Partial'));assert.equal(reg.counts.VERIFIED,780);assert.deepEqual(reg.batch.slugs.slice(15,20),slugs);assert.ok(reg.schoolRecords.filter(r=>slugs.includes(r.slug)).every(r=>r.status==='NOT_REVIEWED'&&r.batch===33));});
