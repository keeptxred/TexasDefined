import {batch022PreAssignmentView,isBatch022Assigned,isBatch022SourceImplemented,certifiedBatch022} from './football-b022-source-state.mjs';
import assert from 'node:assert/strict';
import {assertHistoricalEligibility} from './football-google-eligibility-policy.mjs';
import {readFileSync} from 'node:fs';
import {B021_SLUGS,isBatch021Assigned,isBatch021SourceImplemented,batch021AssignmentView,batch021PreAssignmentView,certifiedBatch021} from './football-b021-source-state.mjs';
import {certifiedBatch020} from './football-b020-source-state.mjs';
import {certifiedBatch019} from './football-b019-source-state.mjs';
import {certifiedBatch018} from './verified-football-b018-certificate.mjs';
import {certifiedBatch017} from './verified-football-b017-certificate.mjs';
import {certifiedBatch016} from './verified-football-b016-certificate.mjs';
import {validateLedger} from '../data/check-football-authority-official-sources.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const rawReg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
if(rawReg.batch.number===22)assert.ok(isBatch022Assigned(rawReg)||isBatch022SourceImplemented(rawReg)||certifiedBatch022(rawReg),'Exact Batch022 assignment, source implementation or signed certification only');
const reg=batch022PreAssignmentView(rawReg);
const graduated=certifiedBatch021(reg);
assert.ok(isBatch021SourceImplemented(reg)||graduated,'Exact 25 pending source proof or signed complete certificate');
assert.ok(isBatch021Assigned(batch021AssignmentView(reg)),'Exact assigned cohort remains stable');
assert.ok(certifiedBatch020(reg)&&certifiedBatch019(reg)&&certifiedBatch018(reg)&&certifiedBatch017(reg)&&certifiedBatch016(reg),'Historical signed certificates preserved');
for (const mutate of (graduated?[
 r=>{r.schoolRecords.find(x=>x.batch===21).status='IMPLEMENTED'},
 r=>{r.schoolRecords.find(x=>x.batch===21).actualProductionVerified=false},
 r=>{r.schoolRecords.find(x=>x.batch===21).technicalBrowserRun=1},
 r=>{r.batch.technicalAcceptance.schoolCasesPassed=74},
 r=>{r.batch.technicalAcceptance.closingWorkerVersion='wrong'},
 r=>{r.batch.technicalAcceptance.googleSitemapEligible=25},
 r=>{r.batch.technicalAcceptance.artifactSha256='wrong'},
 r=>{r.batch.slugs[0]=r.batch.slugs[1]},
 r=>{r.counts.VERIFIED=504},
 r=>{r.schoolRecords.find(x=>x.batch===21).schoolPhotoReuseRightsAccepted=true}
]:[
 r=>{r.schoolRecords.find(x=>x.batch===21).status='VERIFIED'},
 r=>{r.schoolRecords.find(x=>x.batch===21).actualProductionVerified=true},
 r=>{r.schoolRecords.find(x=>x.batch===21).technicalBrowserRun=1},
 r=>{r.batch.slugs[0]=r.batch.slugs[1]},
 r=>{r.counts.IMPLEMENTED=24},
 r=>{r.schoolRecords.find(x=>x.batch===21).schoolPhotoReuseRightsAccepted=true}
])) {
 const invalid=structuredClone(reg);mutate(invalid);
 assert.equal(isBatch021SourceImplemented(invalid),false);
 assert.equal(certifiedBatch021(invalid),false);
 assert.equal(batch021PreAssignmentView(invalid),invalid);
}
const groups=['first','second','third','fourth','fifth'];
const slugs=[],paragraphs=[],questions=[],titles=[],sourceEdges=[];
const identities=read('src/data/high-school-football/school-identities.ts');
const identitySlugs=[...identities.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);
assert.equal(new Set(identitySlugs).size,identitySlugs.length,'No duplicate school identities');
for(const group of groups){
  const module=read('src/data/high-school-football/program-editorial-b021-'+group+'-five.ts');
  const profiles=JSON.parse(module.slice(module.indexOf('= {')+2,module.indexOf('\n};')+2));
  const edge=read('src/data/high-school-football/batch021-'+group+'-five-county-edges.ts');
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
    assert.equal(p.faq.length,6);
    assert.ok(p.milestones.length>=3);
    assert.ok(!p.photo&&!p.season,'No unsupported current scores or photo claims');
    assert.equal(edges.filter(e=>e.slug===p.slug).length,1);
    assert.ok(identitySlugs.includes(p.slug));
    assert.ok(read('docs/football-authority/schools/'+p.slug+'.md').includes('NOT production certified'));
  }
  sourceEdges.push(...edges);
}
assert.deepEqual(slugs,B021_SLUGS);
assert.deepEqual(sourceEdges.map(x=>x.slug),B021_SLUGS);
assert.equal(new Set(paragraphs).size,125,'All 125 overview paragraphs must be distinct');
assert.equal(new Set(questions).size,150,'All 150 FAQ pairs must be distinct');
assert.equal(new Set(titles).size,25,'All SEO titles must be distinct');
const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
validateLedger(watch,reg,'2026-12-03');
assert.equal(watch.safety.perRunSourceCap,25);
for(const slug of B021_SLUGS){
 const rows=watch.sources.filter(r=>r.slug===slug);
 assert.equal(rows.length,1,'Missing or duplicated source refresh '+slug);
 assert.ok(rows[0].reviewAfter<='2027-03-03','Review must be no later than quarter boundary '+slug);
}
const monitor=read('.github/workflows/check-football-authority-official-sources.yml');
assert.deepEqual([...monitor.matchAll(/^    - cron: '([^']+)'$/gm)].map(match=>match[1]),["43 11 * * 1","43 12 * * 2","13 12 * * 3","53 12 * * 4","23 12 * * 6"],'Preserve exact year-round Tuesday/Saturday refresh, bounded Monday/Wednesday/Thursday extensions; no duplicates');
const google=JSON.parse(read('src/data/high-school-football/google-index-eligibility.generated.json'));
// Keep the original signed policy partition immutable; later promotions are allowed only for individually verified records.
assertHistoricalEligibility(rawReg,B021_SLUGS,["garden-city","garland-lakeview-cent","garrison","georgetown","gholson","giddings","gladewater-union-grove","glen-rose","goliad"],google.teamIndexableSlugs);
console.log('PASS exact 25 Batch021 source guides, 125 independent overview paragraphs, 150 FAQs, 25 county edges and refresh coverage; 480 historical certifications retained; only exact signed evidence may certify 25 new rows.');
