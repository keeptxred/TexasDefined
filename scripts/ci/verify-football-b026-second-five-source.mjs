import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isBatch026Assigned,batch026AssignmentView,batch026PreAssignmentView,B026_SLUGS} from './football-b026-source-state.mjs';
import {certifiedBatch025} from './football-b025-source-state.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
assert.ok(isBatch026Assigned(batch026AssignmentView(reg))&&certifiedBatch025(batch026PreAssignmentView(reg)),'Keep exact assigned roster and all 605 prior certifications');
const raw=read('src/data/high-school-football/program-editorial-b026-second-five.ts');
const profiles=JSON.parse(raw.slice(raw.indexOf('= {')+2,raw.indexOf('\n};')+2));
const e=read('src/data/high-school-football/batch026-second-five-county-edges.ts');
const edges=JSON.parse(e.slice(e.indexOf('= [')+2,e.indexOf(' as const;')));
const slugs=B026_SLUGS.slice(5,10);assert.deepEqual(Object.keys(profiles),slugs);assert.deepEqual(edges.map(x=>x.slug),slugs);
assert.deepEqual(edges.map(x=>x.county),['harris','angelina','walker','tarrant','williamson']);assert.ok(!profiles.huntington.coach,'Do not turn conflicting coaching evidence into a verified head-coach claim');assert.match(profiles.hutto.notice.body,/Creekside/);const paragraphs=[],questions=[];const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
for(const slug of slugs){const p=profiles[slug];assert.equal(p.overview.length,5);assert.equal(p.faq.length,6);assert.ok(p.milestones.length>=3&&!p.photo&&!p.season);assert.ok(JSON.stringify(p).replace(/https?:\/\/[^"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460);paragraphs.push(...p.overview);questions.push(...p.faq.map(x=>x.question));assert.equal(watch.sources.filter(x=>x.slug===slug).length,1);assert.ok(read('docs/football-authority/schools/'+slug+'.md').includes('NOT production certified'));assert.ok(read('src/data/high-school-football/school-identities.ts').includes("slug: '"+slug+"'"));}
assert.equal(new Set(paragraphs).size,25);assert.equal(new Set(questions).size,30);
const server=read('src/data/high-school-football/football-program-profile.server.ts');assert.ok(server.includes('getBatch026SecondFiveEditorial(canonicalSlug)')&&server.includes('getBatch026SecondFiveEditorial(legacy.featured.slug)'));
assert.ok(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx').includes('BATCH026_SECOND_FIVE_COUNTY_EDGES.map'));
assert.ok(read('src/routes/$kind.$slug.lazy.tsx').includes('BATCH026_SECOND_FIVE_COUNTY_EDGES.filter'));
console.log('PASS second five individually authored Batch026 source guides and county/source watch wiring; no graduation.');
