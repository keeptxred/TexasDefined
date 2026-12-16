import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isBatch027Assigned,batch027AssignmentView,batch027PreAssignmentView,B027_SLUGS} from './football-b027-source-state.mjs';
import {certifiedBatch026} from './football-b026-source-state.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
assert.ok(isBatch027Assigned(batch027AssignmentView(reg))&&certifiedBatch026(batch027PreAssignmentView(reg)),'Keep exact assigned roster and all 630 prior certifications');
const raw=read('src/data/high-school-football/program-editorial-b027-fifth-five.ts');
const profiles=JSON.parse(raw.slice(raw.indexOf('= {')+2,raw.indexOf('\n};')+2));
const e=read('src/data/high-school-football/batch027-fifth-five-county-edges.ts');
const edges=JSON.parse(e.slice(e.indexOf('= [')+2,e.indexOf(' as const;')));
const slugs=B027_SLUGS.slice(20,25);assert.deepEqual(Object.keys(profiles),slugs);assert.deepEqual(edges.map(x=>x.slug),slugs);
assert.deepEqual(edges.map(x=>x.county),['harris','harris','fort-bend','harris','fort-bend']);assert.match(profiles['katy-paetow'].overview[1],/27–24/);assert.match(profiles['katy-tompkins'].overview[1],/75-game/);const paragraphs=[],questions=[];const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
for(const slug of slugs){const p=profiles[slug];assert.equal(p.overview.length,5);assert.equal(p.faq.length,6);assert.ok(p.milestones.length>=3&&!p.photo&&!p.season);assert.ok(JSON.stringify(p).replace(/https?:\/\/[^"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460);paragraphs.push(...p.overview);questions.push(...p.faq.map(x=>x.question));assert.equal(watch.sources.filter(x=>x.slug===slug).length,1);assert.ok(read('docs/football-authority/schools/'+slug+'.md').includes('NOT production certified'));assert.ok(read('src/data/high-school-football/school-identities.ts').includes("slug: '"+slug+"'"));}
assert.equal(new Set(paragraphs).size,25);assert.equal(new Set(questions).size,30);
const server=read('src/data/high-school-football/football-program-profile.server.ts');assert.ok(server.includes('getBatch027FifthFiveEditorial(canonicalSlug)')&&server.includes('getBatch027FifthFiveEditorial(legacy.featured.slug)'));
assert.ok(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx').includes('BATCH027_FIFTH_FIVE_COUNTY_EDGES.map'));
assert.ok(read('src/routes/$kind.$slug.lazy.tsx').includes('BATCH027_FIFTH_FIVE_COUNTY_EDGES.filter'));
console.log('PASS five individually authored Batch027 source guides and county/source watch wiring; no graduation.');
