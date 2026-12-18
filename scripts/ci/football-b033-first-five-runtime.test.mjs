import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {FOOTBALL_PROGRAM_EDITORIAL_B033_FIRST_FIVE as pages} from '../../src/data/high-school-football/program-editorial-b033-first-five.ts';
import {BATCH033_FIRST_FIVE_COUNTY_EDGES as edges} from '../../src/data/high-school-football/batch033-first-five-county-evidence.ts';
import {getVerifiedFootballSchoolIdentity as identity} from '../../src/data/high-school-football/school-identities.ts';
const read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)), ev=json('docs/football-authority/preparation/BATCH033-FIRST-FIVE-RUNTIME-EVIDENCE.json');
const slugs=['magnolia','magnolia-west','malakoff','malakoff-cross-roads','manor'];
test('first five upgraded guides are exact, depth-counted, unique and official-source matched',()=>{
 assert.deepEqual(Object.keys(pages),slugs);assert.deepEqual(ev.records.map(x=>x.slug),slugs);
 const watch=new Set(),faqs=new Set(),paras=new Set();
 for(const r of ev.records){const p=pages[r.slug], m=identity(r.slug);assert.equal(p.overview.length,5);assert.ok(p.overview.join(' ').split(/\s+/).length>=225);assert.equal(p.faq.length,6);assert.equal(p.milestones.length,3);assert.equal(new Set(p.milestones.map(m=>m.date)).size,3);assert.ok(p.milestones.every(m=>/^\d{4}/.test(m.date)&&r.sources.includes(m.sourceUrl)));
 assert.equal(p.schedule.sourceUrl,r.watch);assert.equal(m.sourceUrl,r.identitySource);assert.ok(m.mascot&&p.seo.title.includes(m.mascot));assert.ok(!m.colors);assert.ok(!('venue' in p));
 assert.ok(r.primaryCountySource.includes(r.campusId)&&r.sources.every(s=>new URL(s).protocol==='https:'));
 assert.ok(!watch.has(r.watch));watch.add(r.watch);for(const a of p.faq){assert.ok(!faqs.has(a.question));faqs.add(a.question);}for(const a of p.overview){assert.ok(!paras.has(a));paras.add(a);}
 }assert.equal(new Set(ev.records.map(r=>r.campusId)).size,5);
});
test('exact reciprocal contact and unchanged generated indexing policy',()=>{
 assert.deepEqual(edges.map(x=>[x.slug,x.county]),slugs.map((s,i)=>[s,['montgomery','montgomery','henderson','henderson','travis'][i]]));
 const a=read('src/routes/$kind.$slug.lazy.tsx'),b=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'),c=read('src/data/high-school-football/football-program-profile.server.ts');
 assert.match(a,/BATCH033_FIRST_FIVE_COUNTY_EDGES\.filter\(\(edge\) => edge\.county === entity\.slug\)/);
 assert.match(b,/BATCH033_FIRST_FIVE_COUNTY_EDGES\.map\(\(\{ slug, county \}\) => \[slug, county\]\)/);
 assert.match(c,/FOOTBALL_PROGRAM_EDITORIAL_B033_FIRST_FIVE as Partial<Record<string, FootballProgramEditorial>>\)\[canonicalSlug\]/);
 const m=Buffer.from(read('src/data/high-school-football/google-index-eligibility.generated.json'));
 const blob=createHash('sha1').update('blob '+m.length+'\0').update(m).digest('hex');assert.equal(blob,ev.googleManifestBlob);
 const ready=JSON.parse(m).teamIndexableSlugs;
 assert.deepEqual(ev.records.map(x=>[x.slug,x.googleIndexable]),slugs.map(s=>[s,ready.includes(s)]));assert.equal(ready.includes('malakoff'),false);
});
