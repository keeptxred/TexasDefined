import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isBatch025Assigned,isBatch025SourceImplemented,certifiedBatch025,batch025PreAssignmentView,B025_SLUGS} from './football-b025-source-state.mjs';
import {certifiedBatch024} from './football-b024-source-state.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
assert.ok((isBatch025Assigned(reg)||isBatch025SourceImplemented(reg)||certifiedBatch025(reg))&&certifiedBatch024(batch025PreAssignmentView(reg)),'Keep exact assigned roster and all 580 prior certifications');
const raw=read('src/data/high-school-football/program-editorial-b025-fifth-five.ts');
const profiles=JSON.parse(raw.slice(raw.indexOf('= {')+2,raw.indexOf('\n};')+2));
const e=read('src/data/high-school-football/batch025-fifth-five-county-edges.ts');
const edges=JSON.parse(e.slice(e.indexOf('= [')+2,e.indexOf(' as const;')));
const slugs=B025_SLUGS.slice(20,25);assert.deepEqual(Object.keys(profiles),slugs);assert.deepEqual(edges.map(x=>x.slug),slugs);
assert.deepEqual(edges.map(x=>x.county),['harris','grayson','hill','harris','cass']);const paragraphs=[],questions=[];const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
for(const slug of slugs){const p=profiles[slug];assert.equal(p.overview.length,5);assert.equal(p.faq.length,6);assert.ok(p.milestones.length>=3&&!p.photo&&!p.season);assert.ok(JSON.stringify(p).replace(/https?:\/\/[^"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460);paragraphs.push(...p.overview);questions.push(...p.faq.map(x=>x.question));assert.equal(watch.sources.filter(x=>x.slug===slug).length,1);assert.ok(read('docs/football-authority/schools/'+slug+'.md').includes('NOT production certified'));assert.ok(read('src/data/high-school-football/school-identities.ts').includes("slug: '"+slug+"'"));}
assert.equal(new Set(paragraphs).size,25);assert.equal(new Set(questions).size,30);
const server=read('src/data/high-school-football/football-program-profile.server.ts');assert.ok(server.includes('getBatch025FifthFiveEditorial(canonicalSlug)')&&server.includes('getBatch025FifthFiveEditorial(legacy.featured.slug)'));
assert.ok(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx').includes('BATCH025_FIFTH_FIVE_COUNTY_EDGES.map'));
assert.ok(read('src/routes/$kind.$slug.lazy.tsx').includes('BATCH025_FIFTH_FIVE_COUNTY_EDGES.filter'));
console.log('PASS five individually authored Batch025 source guides and county/source watch wiring; no graduation.');
