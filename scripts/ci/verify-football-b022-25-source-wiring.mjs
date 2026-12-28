import {isBatch023Assigned,isBatch023SourceImplemented,certifiedBatch023,batch023PreAssignmentView} from './football-b023-source-state.mjs';
import assert from 'node:assert/strict';
import {assertHistoricalEligibility} from './football-google-eligibility-policy.mjs';
import {readFileSync} from 'node:fs';
import {B022_SLUGS,isBatch022Assigned,isBatch022SourceImplemented,batch022AssignmentView,batch022PreAssignmentView,certifiedBatch022} from './football-b022-source-state.mjs';
import {certifiedBatch021} from './football-b021-source-state.mjs';
import {certifiedBatch020} from './football-b020-source-state.mjs';
import {certifiedBatch019} from './football-b019-source-state.mjs';
import {certifiedBatch018} from './verified-football-b018-certificate.mjs';
import {certifiedBatch017} from './verified-football-b017-certificate.mjs';
import {certifiedBatch016} from './verified-football-b016-certificate.mjs';
import {validateLedger} from '../data/check-football-authority-official-sources.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const rawReg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
if(rawReg.batch.number===23)assert.ok(isBatch023Assigned(rawReg)||isBatch023SourceImplemented(rawReg)||certifiedBatch023(rawReg),'Exact next Batch023 assignment only; no premature promotion');
const reg=batch023PreAssignmentView(rawReg);
const graduated=certifiedBatch022(reg);
assert.ok(isBatch022SourceImplemented(reg)||graduated,'Exact 25 pending source proof or immutable signed certificate required');
assert.ok(isBatch022Assigned(batch022AssignmentView(reg)),'Exact assigned cohort remains stable');
assert.ok(certifiedBatch021(reg)&&certifiedBatch020(reg)&&certifiedBatch019(reg)&&certifiedBatch018(reg)&&certifiedBatch017(reg)&&certifiedBatch016(reg),'Historical signed certificates preserved');
for(const mutate of (graduated?[
 r=>{r.schoolRecords.find(x=>x.batch===22).status='IMPLEMENTED'},
 r=>{r.schoolRecords.find(x=>x.batch===22).actualProductionVerified=false},
 r=>{r.schoolRecords.find(x=>x.batch===22).technicalBrowserRun=1},
 r=>{r.batch.technicalAcceptance.schoolCasesPassed=74},
 r=>{r.batch.technicalAcceptance.closingWorkerVersion='wrong'},
 r=>{r.batch.technicalAcceptance.googleSitemapEligible=25},
 r=>{r.batch.technicalAcceptance.artifactSha256='wrong'},
 r=>{r.batch.technicalAcceptance.independentArtifactAuditRunId=1},
 r=>{r.batch.slugs[0]=r.batch.slugs[1]},
 r=>{r.counts.VERIFIED=529},
 r=>{r.schoolRecords.find(x=>x.batch===22).schoolPhotoReuseRightsAccepted=true}
]:[r=>{r.schoolRecords.find(x=>x.batch===22).status='VERIFIED'},r=>{r.schoolRecords.find(x=>x.batch===22).actualProductionVerified=true},r=>{r.schoolRecords.find(x=>x.batch===22).technicalBrowserRun=1},r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.counts.IMPLEMENTED=24},r=>{r.schoolRecords.find(x=>x.batch===22).schoolPhotoReuseRightsAccepted=true}])){const bad=structuredClone(reg);mutate(bad);assert.equal(isBatch022SourceImplemented(bad),false);assert.equal(certifiedBatch022(bad),false);assert.equal(batch022PreAssignmentView(bad),bad);}
const groups=['first','second','third','fourth','fifth'];
const slugs=[],paragraphs=[],questions=[],titles=[],sourceEdges=[];
const identities=read('src/data/high-school-football/school-identities.ts');
const identitySlugs=[...identities.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);
assert.equal(new Set(identitySlugs).size,identitySlugs.length,'No duplicate school identities');
for(const group of groups){
  const module=read('src/data/high-school-football/program-editorial-b022-'+group+'-five.ts');
  const profiles=JSON.parse(module.slice(module.indexOf('= {')+2,module.indexOf('\n};')+2));
  const edge=read('src/data/high-school-football/batch022-'+group+'-five-county-edges.ts');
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
assert.deepEqual(slugs,B022_SLUGS);
assert.deepEqual(sourceEdges.map(x=>x.slug),B022_SLUGS);
assert.equal(new Set(paragraphs).size,125,'All 125 overview paragraphs must be distinct');
assert.equal(new Set(questions).size,150,'All 150 FAQ pairs must be distinct');
assert.equal(new Set(titles).size,25,'All SEO titles must be distinct');
const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
validateLedger(watch,reg,'2026-12-03');
assert.equal(watch.safety.perRunSourceCap,25);
for(const slug of B022_SLUGS){
 const rows=watch.sources.filter(r=>r.slug===slug);
 assert.equal(rows.length,1,'Missing or duplicated source refresh '+slug);
 assert.ok(rows[0].reviewAfter<='2027-03-03','Review must be no later than quarter boundary '+slug);
}
const monitor=read('.github/workflows/check-football-authority-official-sources.yml');
assert.deepEqual([...monitor.matchAll(/^    - cron: '([^']+)'$/gm)].map(match=>match[1]),["43 11 * * 1","43 12 * * 2","13 12 * * 3","53 12 * * 4","23 12 * * 6"],'Preserve exact year-round Tuesday/Saturday refresh, bounded Monday/Wednesday/Thursday extensions; no duplicates');
const server=read('src/data/high-school-football/football-program-profile.server.ts');
const schoolRoute=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const countyRoute=read('src/routes/$kind.$slug.lazy.tsx');
for(const group of groups){const method='getBatch022'+group[0].toUpperCase()+group.slice(1)+'FiveEditorial';const edgeName='BATCH022_'+group.toUpperCase()+'_FIVE_COUNTY_EDGES';assert.ok(server.includes(method+'(canonicalSlug)')&&server.includes(method+'(legacy.featured.slug)'));assert.ok(schoolRoute.includes(edgeName+'.map')&&countyRoute.includes(edgeName+'.filter'));}
const google=JSON.parse(read('src/data/high-school-football/google-index-eligibility.generated.json'));
// Keep the original signed policy partition immutable; later promotions are allowed only for individually verified records.
assertHistoricalEligibility(rawReg,B022_SLUGS,["gordon","gorman","grace-academy-georgetown","granbury","grandview","grapeland","grapevine","gregory-portland","groom","gustine","hale-center"],google.teamIndexableSlugs);
const productionEvidence=read('scripts/ci/verify-football-b022-production.mjs');
assert.match(productionEvidence,/const report=\{batch:22,sourceCommit:/,'Chrome artifact must identify Batch022');
assert.match(productionEvidence,/assert\.equal\(report\.batch,22,/,'Runtime evidence must enforce Batch022 identity');
console.log('PASS exact 25 Batch022 source guides, 125 independent overview paragraphs, 150 FAQs, 25 county edges and refresh coverage; 505 historical certifications retained; only exact signed evidence may certify 25 new rows.');
