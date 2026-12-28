import {batch027PreAssignmentView} from './football-b027-source-state.mjs';
import {isBatch026Assigned,isBatch026SourceImplemented,certifiedBatch026,batch026SourceView,batch026AssignmentView,batch026PreAssignmentView} from './football-b026-source-state.mjs';
import assert from 'node:assert/strict';
import {assertHistoricalEligibility} from './football-google-eligibility-policy.mjs';
import {readFileSync} from 'node:fs';
import {B025_SLUGS,isBatch025SourceImplemented,isBatch025Assigned,certifiedBatch025,batch025SourceView,batch025AssignmentView,batch025PreAssignmentView} from './football-b025-source-state.mjs';
import {certifiedBatch024} from './football-b024-source-state.mjs';
import {validateLedger} from '../data/check-football-authority-official-sources.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const rawCurrentReg=batch027PreAssignmentView(JSON.parse(read('docs/football-authority/REGISTRY.json')));
if(rawCurrentReg.batch.number===26)assert.ok(isBatch026Assigned(rawCurrentReg)||isBatch026SourceImplemented(rawCurrentReg)||certifiedBatch026(rawCurrentReg),'Reject malformed Batch026 state');
const currentReg=batch026SourceView(rawCurrentReg);
const rawReg=batch026PreAssignmentView(currentReg);
if(currentReg.batch.number===26){
 assert.ok(isBatch026Assigned(batch026AssignmentView(currentReg)),'Exact Batch026 assignment or source-only implementation; never infer certification');
 for(const mutate of [r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.schoolRecords.find(x=>x.batch===26).status='VERIFIED'},r=>{r.schoolRecords.find(x=>x.batch===26).actualProductionVerified=true},r=>{r.schoolRecords.find(x=>x.batch===26).technicalBrowserRun=1},r=>{r.counts.VERIFIED=606},r=>{r.completedBatches.find(x=>x.number===25).technicalAcceptance.artifactSha256='0'.repeat(64)}]){
  const bad=structuredClone(currentReg);mutate(bad);assert.ok(!isBatch026Assigned(batch026AssignmentView(bad))||!certifiedBatch025(batch026PreAssignmentView(bad)),'Reject malformed assignment or historical certificate');
 }
}
assert.ok(isBatch025SourceImplemented(rawReg)||certifiedBatch025(rawReg),'Exact source-only or independently signed certification');
if(certifiedBatch025(rawReg)){for(const mutate of [r=>{r.schoolRecords.find(x=>x.batch===25).status='IMPLEMENTED'},r=>{r.schoolRecords.find(x=>x.batch===25).actualProductionVerified=false},r=>{r.schoolRecords.find(x=>x.batch===25).technicalBrowserRun=1},r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.counts.VERIFIED=604},r=>{r.schoolRecords.find(x=>x.batch===25).schoolPhotoReuseRightsAccepted=true},r=>{r.batch.technicalAcceptance.independentZipSha256Matches=false},r=>{r.batch.technicalAcceptance.artifactSha256='0'.repeat(64)},r=>{r.batch.technicalAcceptance.googleSitemapEligible=15}]){const bad=structuredClone(rawReg);mutate(bad);assert.equal(certifiedBatch025(bad),false);assert.equal(batch025PreAssignmentView(bad),bad);}}
const reg=batch025SourceView(rawReg);
assert.ok(isBatch025SourceImplemented(reg),'Exact source-only state, no production graduation');
assert.ok(isBatch025Assigned(batch025AssignmentView(reg)),'Exact assigned roster preserved');
assert.ok(certifiedBatch024(batch025PreAssignmentView(reg)),'All 580 previous signed certificates retained');
for(const mutate of [r=>{r.schoolRecords.find(x=>x.batch===25).status='VERIFIED'},r=>{r.schoolRecords.find(x=>x.batch===25).actualProductionVerified=true},r=>{r.schoolRecords.find(x=>x.batch===25).technicalBrowserRun=1},r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.counts.IMPLEMENTED=24},r=>{r.schoolRecords.find(x=>x.batch===25).schoolPhotoReuseRightsAccepted=true}]){const bad=structuredClone(reg);mutate(bad);assert.equal(isBatch025SourceImplemented(bad),false);assert.equal(batch025PreAssignmentView(bad),bad);}
const groups=['first','second','third','fourth','fifth'];
const slugs=[],paragraphs=[],questions=[],titles=[],sourceEdges=[];
const identities=read('src/data/high-school-football/school-identities.ts');
const identitySlugs=[...identities.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);
assert.equal(new Set(identitySlugs).size,identitySlugs.length,'No duplicate school identities');
for(const group of groups){
  const module=read('src/data/high-school-football/program-editorial-b025-'+group+'-five.ts');
  const profiles=JSON.parse(module.slice(module.indexOf('= {')+2,module.indexOf('\n};')+2));
  const edge=read('src/data/high-school-football/batch025-'+group+'-five-county-edges.ts');
  const edges=JSON.parse(edge.slice(edge.indexOf('= [')+2,edge.indexOf(' as const;')));
  assert.equal(Object.keys(profiles).length,5);
  assert.equal(edges.length,5);
  for(const p of Object.values(profiles)){
    slugs.push(p.slug);
    paragraphs.push(...p.overview);
    questions.push(...p.faq.map(x=>x.question+' '+x.answer));
    titles.push(p.seo.title);
    assert.ok(p.intro&&p.theme?.accentHex&&p.seo.description&&p.schedule.sourceUrl.startsWith('https://'));
    assert.equal(p.overview.length,5);
    assert.ok(JSON.stringify(p).replace(/https?:\/\/[^\"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460,'Thin editorial '+p.slug);
    assert.ok(p.milestones.every(m=>m.sourceUrl.startsWith('https://')));
    assert.equal(p.faq.length,6);
    assert.ok(p.milestones.length>=3);
    assert.ok(!p.photo&&!p.season,'No unsupported current scores or photo claims');
    assert.equal(edges.filter(e=>e.slug===p.slug).length,1);
    assert.ok(identitySlugs.includes(p.slug));
    assert.ok(read('docs/football-authority/schools/'+p.slug+'.md').includes('NOT production certified'));
  }
  sourceEdges.push(...edges);
}
assert.deepEqual(slugs,B025_SLUGS);
assert.deepEqual(sourceEdges.map(x=>x.slug),B025_SLUGS);
assert.deepEqual(sourceEdges.map(x=>x.county),['harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','harris','grayson','hill','harris','cass']);
assert.equal(new Set(paragraphs).size,125,'All 125 overview paragraphs must be distinct');
assert.equal(new Set(questions).size,150,'All 150 FAQ pairs must be distinct');
assert.equal(new Set(titles).size,25,'All SEO titles must be distinct');
const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
validateLedger(watch,reg,'2026-12-10');
assert.equal(watch.safety.perRunSourceCap,25);
for(const slug of B025_SLUGS){
 const rows=watch.sources.filter(r=>r.slug===slug);
 assert.equal(rows.length,1,'Missing or duplicated source refresh '+slug);
 assert.ok(rows[0].reviewAfter<='2027-03-10','Review must be no later than quarter boundary '+slug);
}
const monitor=read('.github/workflows/check-football-authority-official-sources.yml');
assert.deepEqual([...monitor.matchAll(/^    - cron: '([^']+)'$/gm)].map(match=>match[1]),["43 11 * * 1","43 12 * * 2","13 12 * * 3","53 12 * * 4","23 12 * * 6"],'Preserve exact year-round Tuesday/Saturday refresh, bounded Monday/Wednesday/Thursday extensions; no duplicates');
const server=read('src/data/high-school-football/football-program-profile.server.ts');
const schoolRoute=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const countyRoute=read('src/routes/$kind.$slug.lazy.tsx');
for(const group of groups){const method='getBatch025'+group[0].toUpperCase()+group.slice(1)+'FiveEditorial';const edgeName='BATCH025_'+group.toUpperCase()+'_FIVE_COUNTY_EDGES';assert.ok(server.includes(method+'(canonicalSlug)')&&server.includes(method+'(legacy.featured.slug)'));assert.ok(schoolRoute.includes(edgeName+'.map')&&countyRoute.includes(edgeName+'.filter'));}
const google=JSON.parse(read('src/data/high-school-football/google-index-eligibility.generated.json'));
// Keep the original signed policy partition immutable; later promotions are allowed only for individually verified records.
assertHistoricalEligibility(rawReg,B025_SLUGS,["houston-math-sci-and-tech","houston-north-forest","houston-northside","houston-scarborough","houston-sterling","houston-washington","houston-westbury","houston-wheatley","houston-wisdom","houston-worthing","houston-yates"],google.teamIndexableSlugs);
const productionEvidence=read('scripts/ci/verify-football-b025-production.mjs');
assert.match(productionEvidence,/const report=\{batch:25,sourceCommit:/,'Chrome artifact must identify Batch025');
assert.match(productionEvidence,/assert\.equal\(report\.batch,25,/,'Runtime evidence must enforce Batch025 identity');
const runtimeEdgeFiles=productionEvidence.match(/const edgeFiles=\[([^\]]+)\];/);
assert.ok(runtimeEdgeFiles,'Production verifier must declare its exact county input files');
assert.deepEqual([...runtimeEdgeFiles[1].matchAll(/'([^']+)'/g)].map(m=>m[1]),groups.map(group=>'batch025-'+group+'-five-county-edges.ts'),'Production verifier must consume the same exact Batch025 county roster as the source contract');
console.log('PASS exact 25 Batch025 source guides, 125 independent overview paragraphs, 150 FAQs, 25 county edges and refresh coverage; 580 historical certifications retained; only exact signed evidence may certify 25 new rows.');
