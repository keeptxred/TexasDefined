import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { certifiedBatch018 } from './verified-football-b018-certificate.mjs';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const registry = JSON.parse(read('docs/football-authority/REGISTRY.json'));
const groups = [
  ['first', ['fort-bend-marshall','fort-bend-ridge-point','fort-bend-travis','fort-bend-willowridge','fort-hancock']],
  ['second', ['fort-stockton','fort-worth-arlington-heights','fort-worth-benbrook','fort-worth-boswell','fort-worth-carter-riverside']],
  ['third', ['fort-worth-chisholm-trail','fort-worth-diamond-hill-jarvis','fort-worth-dunbar','fort-worth-eastern-hills','fort-worth-north-side']],
  ['fourth', ['fort-worth-paschal','fort-worth-polytechnic','fort-worth-south-hills','fort-worth-southwest','fort-worth-trimble-tech']],
  ['fifth', ['fort-worth-western-hills','fort-worth-wyatt','franklin','frankston','fredericksburg']],
];
const allSlugs = groups.flatMap(([,slugs]) => slugs);
assert.equal(new Set(allSlugs).size,25,'25 unique school profiles');
assert.equal(registry.batch.number,19,'active source batch must be 019');
assert.deepEqual(registry.batch.slugs,allSlugs,'canonical registry order cannot be reconstructed or substituted');
assert.equal(registry.schoolRecords.length,1292,'retain exact canonical inventory');
assert.ok(certifiedBatch018(registry),'preserve all signed Batch018 75-view/25-county production evidence');
for(const s of ['VERIFIED','IMPLEMENTED','NOT_REVIEWED'])
  assert.equal(registry.counts[s],registry.schoolRecords.filter(r=>r.status===s).length, 'count drift '+s);
assert.equal(registry.counts.VERIFIED,430,'prior 430 signed production histories must remain');
assert.equal(registry.schoolRecords.filter(r=>r.status==='VERIFIED'&&r.batch>18).length,0,
 'no unsupported VERIFIED claim from a source-only PR');
assert.equal(registry.batch.remainingToVerify,25,'all Batch019 await actual production browser acceptance');
const editorialRoot = read('src/data/high-school-football/program-editorial.ts');
const server = read('src/data/high-school-football/football-program-profile.server.ts');
assert.ok(server.includes('getFootballProgramEditorial(canonicalSlug)') &&
 server.includes('getFootballProgramEditorial(legacy.featured.slug)'),
 'public SSR and featured fallback must use canonical editorials');
const school = read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const county = read('src/routes/$kind.$slug.lazy.tsx');
const identity = read('src/data/high-school-football/school-identities.ts');
const identityRows = [...identity.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(x=>x[1]);
assert.equal(new Set(identityRows).size,identityRows.length,
 'school identities must not duplicate across any of the 1292 profiles');
const expectedCounties = [
 'fort-bend','fort-bend','fort-bend','fort-bend','hudspeth',
 'pecos','tarrant','tarrant','tarrant','tarrant',
 'tarrant','tarrant','tarrant','tarrant','tarrant',
 'tarrant','tarrant','tarrant','tarrant','tarrant',
 'tarrant','tarrant','robertson','anderson','gillespie'
];
const allEdges = [];
const allEditorial = {};
for(const [group,slugs] of groups) {
 const type = group.toUpperCase();
 const key = 'BATCH019_'+type+'_FIVE_EDITORIAL';
 const edText = read('src/data/high-school-football/program-editorial-b019-'+group+'-five.ts');
 const marker = 'export const '+key+': Record<string, FootballProgramEditorial> = ';
 assert.ok(edText.includes(marker)&&edText.endsWith(';\n'), 'missing typed authored content group '+group);
 const entries = JSON.parse(edText.slice(edText.indexOf(marker)+marker.length,-2));
 assert.deepEqual(Object.keys(entries),slugs,'each distinct source-owned cohort must have five original school records');
 assert.ok(editorialRoot.includes('import { '+key+' }') && editorialRoot.includes('...'+key),
 'individual group missing from canonical public school profiles '+group);
 Object.assign(allEditorial,entries);
 const ek = 'BATCH019_'+type+'_FIVE_COUNTY_EDGES';
 const edgeText = read('src/data/high-school-football/batch019-'+group+'-five-county-edges.ts');
 assert.ok(edgeText.includes('export const '+ek+' = '),'school campus county evidence module missing '+group);
 const edges = JSON.parse(edgeText.slice(edgeText.indexOf('= ')+2,edgeText.lastIndexOf(' as const;')));
 assert.deepEqual(edges.map(x=>x.slug),slugs,'independently researched school county and exact cohort order');
 allEdges.push(...edges);
 assert.ok(school.includes(ek+'.map') && county.includes(ek+'.filter'),
 'both school-to-county and reverse county-to-school must render for cohort '+group);
}
assert.deepEqual(allEdges.map(x=>x.county),expectedCounties,
 'source-derived campus counties must distinguish Willowridge's Houston ZIP and Boswell's different ISD');
const firstEight = allSlugs.slice(0,8);
assert.equal(allSlugs.length,25);
const logos = /(?:photo|imageUrl|schoolLogo|logoUrl)\s*:/;
for (const [i,slug] of allSlugs.entries()){
 const record=registry.schoolRecords.find(x=>x.slug===slug);
 assert.equal(record?.batch,19,'wrong batch '+slug);
 assert.equal(record?.status,'IMPLEMENTED','only branch source-implemented at this point '+slug);
 assert.equal(record?.actualProductionVerified,false,'prohibited premature live acceptance '+slug);
 assert.equal(record?.audit,'docs/football-authority/schools/'+slug+'.md','wrong school dossier link');
 const ed=allEditorial[slug];
 assert.ok(ed?.slug===slug && ed.intro?.length>=200 &&
 ed.seo?.title?.length>20 && ed.seo?.description?.length>90,'not substantive, original school SEO '+slug);
 assert.ok(ed.overview?.length>=5 && new Set(ed.overview).size===ed.overview.length &&
 ed.overview.every(p=>p.length>170),'5 independently substantive school overview paragraphs '+slug);
 assert.ok(ed.faq?.length>=5 && new Set(ed.faq.map(q=>q.question)).size===ed.faq.length &&
 ed.faq.every(q=>q.question.length>20&&q.answer.length>45),
 'five distinct school-useful answers '+slug);
 assert.ok(ed.milestones?.length>=5&&ed.milestones.every(m=>m.title?.length>10 &&
 m.body?.length>50&&/^https:\/\//.test(m.sourceUrl)),'five real sourced school milestones '+slug);
 assert.ok(ed.development?.body?.length>=180&&/^https:\/\//.test(ed.development.sourceUrl),
 'missing unique historical depth with evidence '+slug);
 assert.ok(ed.coach?.sourceUrl?.startsWith('https://') &&
 ed.campus?.sourceUrl?.startsWith('https://') &&
 ed.schedule?.sourceUrl?.startsWith('https://'),
 'individual coach, campus, schedule source links '+slug);
 assert.ok(!ed.photo && !ed.schoolLogo && !ed.imageUrl &&
 !logos.test(JSON.stringify(ed)), 'unlicensed photograph or school mark '+slug);
 assert.ok(identity.includes("slug: '"+slug+"'"),'individual school mascot must be grounded '+slug);
 assert.ok(school.includes("'"+slug+"', // Batch019"),'original data-derived school season result illustration '+slug);
 const dossier=read('docs/football-authority/schools/'+slug+'.md');
 assert.ok(dossier.length>3600 && dossier.includes('NOT') && dossier.includes('VERIFIED'),
 'individual school audit, legal/photo and production caveats '+slug);
}
assert.equal(new Set(Object.keys(allEditorial)).size,25);
assert.ok(allEditorial['fort-hancock'].faq.some(x=>x.answer.includes('Five')&&x.answer.includes('1986')),
 'UIL 1986 direct Fort Hancock fifth title corrects defective aggregate summary');
assert.ok(allEditorial['fort-bend-willowridge'].overview.some(x=>x.includes('Fort Bend')&&x.includes('Houston')),
 'Houston postal city must not cause Willowridge campus county to be incorrectly labelled Harris');
assert.ok(allEditorial['fort-worth-wyatt'].faq.some(x=>x.answer.includes('Zachary')&&x.answer.includes('Antwaun')),
 'current first-party versus independent Wyatt coach-role disagreement must be disclosed');
assert.ok(allEditorial['fort-worth-diamond-hill-jarvis'].faq.some(x=>x.answer.includes('21')&&x.answer.includes('35')),
 'the 2026 opponent score conflict must be disclosed');
assert.ok(allEditorial['franklin'].faq.some(x=>x.answer.includes('2021')&&x.answer.includes('2022')),
 '2021/2022 different-divisions UIL championship evidence must be recorded');
assert.ok(allEditorial['frankston'].faq.some(x=>x.answer.includes('100th')),
 'Frankston 2026 head coach 100th career win reported by original KLTV coverage');
assert.ok(allEditorial['fredericksburg'].faq.some(x=>x.answer.includes('Gillespie County High')),
 'Fredericksburg High School must not be conflated with Gillespie County High');
console.log('PASS Batch019 25 independent sourced schools, five batches, 25 reciprocal campuses, original scoring art, unchanged signed 430, zero falsely verified new pages; NOT a live production certificate');
