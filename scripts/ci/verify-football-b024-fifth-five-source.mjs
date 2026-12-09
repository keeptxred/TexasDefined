import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isBatch024Assigned,isBatch024SourceImplemented,certifiedBatch024,B024_SLUGS} from './football-b024-source-state.mjs';
import {certifiedBatch023} from './football-b023-source-state.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
assert.ok((isBatch024Assigned(reg)||isBatch024SourceImplemented(reg)||certifiedBatch024(reg))&&certifiedBatch023(reg),'Keep exact assigned roster and all 555 prior certifications');
const raw=read('src/data/high-school-football/program-editorial-b024-fifth-five.ts');
const profiles=JSON.parse(raw.slice(raw.indexOf('= {')+2,raw.indexOf('\n};')+2));
const e=read('src/data/high-school-football/batch024-fifth-five-county-edges.ts');
const edges=JSON.parse(e.slice(e.indexOf('= [')+2,e.indexOf(' as const;')));
const slugs=B024_SLUGS.slice(20,25);assert.deepEqual(Object.keys(profiles),slugs);assert.deepEqual(edges.map(x=>x.slug),slugs);
const paragraphs=[],questions=[];const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
for(const slug of slugs){const p=profiles[slug];assert.equal(p.overview.length,5);assert.equal(p.faq.length,6);assert.ok(p.milestones.length>=3&&!p.photo&&!p.season);assert.ok(JSON.stringify(p).replace(/https?:\/\/[^"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460);paragraphs.push(...p.overview);questions.push(...p.faq.map(x=>x.question));assert.equal(watch.sources.filter(x=>x.slug===slug).length,1);assert.ok(read('docs/football-authority/schools/'+slug+'.md').includes('NOT production certified'));assert.ok(read('src/data/high-school-football/school-identities.ts').includes("slug: '"+slug+"'"));}
assert.equal(new Set(paragraphs).size,25);assert.equal(new Set(questions).size,30);
const server=read('src/data/high-school-football/football-program-profile.server.ts');assert.ok(server.includes('getBatch024FifthFiveEditorial(canonicalSlug)')&&server.includes('getBatch024FifthFiveEditorial(legacy.featured.slug)'));
assert.ok(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx').includes('BATCH024_FIFTH_FIVE_COUNTY_EDGES.map'));
assert.ok(read('src/routes/$kind.$slug.lazy.tsx').includes('BATCH024_FIFTH_FIVE_COUNTY_EDGES.filter'));
for(const [slug,district,city] of [['houston-aldine','Aldine ISD','Houston'],['houston-austin','Houston ISD','Houston'],['houston-bellaire','Houston ISD','Bellaire']]){const line=server.split('\n').find(l=>l.includes("'"+slug+"': { officialSchoolName:"));assert.ok(line?.includes("districtName: '"+district+"'")&&line.includes("city: '"+city+"'")&&line.includes("countyName: 'Harris County'"));}
for(const [slug,district,city] of [["houston-benjamin-davis-sr","Aldine ISD","Houston"],["houston-chavez","Houston ISD","Houston"],["houston-clear-lake","Clear Creek ISD","Houston"],["houston-eisenhower","Aldine ISD","Houston"],["houston-furr","Houston ISD","Houston"]]){const line=server.split('\n').find(l=>l.includes("'"+slug+"': { officialSchoolName:"));assert.ok(line?.includes("districtName: '"+district+"'")&&line.includes("city: '"+city+"'")&&line.includes("countyName: 'Harris County'"));}
for(const [slug,district,city] of [["houston-heights","Houston ISD","Houston"],["houston-kashmere","Houston ISD","Houston"],["houston-lamar","Houston ISD","Houston"],["houston-macarthur","Aldine ISD","Houston"],["houston-madison","Houston ISD","Houston"]]){const line=server.split('\n').find(l=>l.includes("'"+slug+"': { officialSchoolName:"));assert.ok(line?.includes("districtName: '"+district+"'")&&line.includes("city: '"+city+"'")&&line.includes("countyName: 'Harris County'"));}
console.log('PASS five individually authored Batch024 source guides and county/source watch wiring; no graduation.');
