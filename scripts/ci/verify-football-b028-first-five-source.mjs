import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isBatch028Assigned,batch028AssignmentView,batch028PreAssignmentView,B028_SLUGS} from './football-b028-source-state.mjs';
import {certifiedBatch027} from './football-b027-source-state.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
assert.ok(isBatch028Assigned(batch028AssignmentView(reg))&&certifiedBatch027(batch028PreAssignmentView(reg)),'Keep exact assigned roster and all 655 prior certifications');
const raw=read('src/data/high-school-football/program-editorial-b028-first-five.ts');
const profiles=JSON.parse(raw.slice(raw.indexOf('= {')+2,raw.indexOf('\n};')+2));
const e=read('src/data/high-school-football/batch028-first-five-county-edges.ts');
const edges=JSON.parse(e.slice(e.indexOf('= [')+2,e.indexOf(' as const;')));
const slugs=B028_SLUGS.slice(0,5);assert.deepEqual(Object.keys(profiles),slugs);assert.deepEqual(edges.map(x=>x.slug),slugs);
assert.deepEqual(edges.map(x=>x.county),['kaufman','johnson','tarrant','tarrant','tarrant']);assert.match(profiles.keene.overview[1],/withdrawal decision/);assert.ok(!profiles.keene.venue);assert.match(profiles['keller-fossil-ridge'].overview[1],/10–0/);const paragraphs=[],questions=[];const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
for(const slug of slugs){const p=profiles[slug];assert.equal(p.overview.length,5);assert.equal(p.faq.length,6);assert.ok(p.milestones.length>=3&&!p.photo&&!p.season);assert.ok(JSON.stringify(p).replace(/https?:\/\/[^"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460);paragraphs.push(...p.overview);questions.push(...p.faq.map(x=>x.question));assert.equal(watch.sources.filter(x=>x.slug===slug).length,1);assert.ok(read('docs/football-authority/schools/'+slug+'.md').includes('NOT production certified'));assert.ok(read('src/data/high-school-football/school-identities.ts').includes("slug: '"+slug+"'"));}
assert.equal(new Set(paragraphs).size,25);assert.equal(new Set(questions).size,30);
const server=read('src/data/high-school-football/football-program-profile.server.ts');assert.ok(server.includes('getBatch028FirstFiveEditorial(canonicalSlug)')&&server.includes('getBatch028FirstFiveEditorial(legacy.featured.slug)'));
assert.ok(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx').includes('BATCH028_FIRST_FIVE_COUNTY_EDGES.map'));
assert.ok(read('src/routes/$kind.$slug.lazy.tsx').includes('BATCH028_FIRST_FIVE_COUNTY_EDGES.filter'));
console.log('PASS five individually authored Batch028 source guides and county/source watch wiring; no graduation.');
