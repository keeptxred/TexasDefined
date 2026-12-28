import assert from 'node:assert/strict';
import {assertHistoricalEligibility} from './football-google-eligibility-policy.mjs';
import {batch020PreAssignmentView,isBatch020Assigned,isBatch020SourceImplemented,certifiedBatch020} from './football-b020-source-state.mjs';
import {readFileSync} from 'node:fs';
import {B019_SLUGS,isBatch019SourceImplemented,batch019HistoricalView,certifiedBatch019} from './football-b019-source-state.mjs';
import {certifiedBatch018} from './verified-football-b018-certificate.mjs';
import {certifiedBatch017} from './verified-football-b017-certificate.mjs';
import {certifiedBatch016} from './verified-football-b016-certificate.mjs';
import {validateLedger} from '../data/check-football-authority-official-sources.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const rawReg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
if(rawReg.batch.number===20)assert.ok(isBatch020Assigned(rawReg)||isBatch020SourceImplemented(rawReg)||certifiedBatch020(rawReg),'Exact next canonical assignment or source-only implementation');
const reg=batch020PreAssignmentView(rawReg);
const graduated=certifiedBatch019(reg);
assert.ok(isBatch019SourceImplemented(reg)||graduated,'Require exact source state or immutable signed Batch019 certification');
assert.ok(certifiedBatch018(reg)&&certifiedBatch017(reg)&&certifiedBatch016(reg),'Preserve exact previous signed certificates');
for(const mutate of (graduated?[
  r=>{r.schoolRecords.find(x=>x.batch===19).status='IMPLEMENTED'},
  r=>{r.schoolRecords.find(x=>x.batch===19).actualProductionVerified=false},
  r=>{r.schoolRecords.find(x=>x.batch===19).technicalBrowserRun=1},
  r=>{r.batch.technicalAcceptance.schoolCasesPassed=74},
  r=>{r.batch.technicalAcceptance.closingWorkerVersion='wrong'},
  r=>{r.batch.technicalAcceptance.googleSitemapEligible=25},
  r=>{r.batch.technicalAcceptance.artifactSha256='wrong'},
  r=>{r.batch.slugs[0]=r.batch.slugs[1]},
  r=>{r.counts.VERIFIED=454},
  r=>{r.schoolRecords.find(x=>x.batch===19).schoolPhotoReuseRightsAccepted=true}
]:[
  r=>{r.schoolRecords.find(x=>x.batch===19).status='VERIFIED'},
  r=>{r.schoolRecords.find(x=>x.batch===19).actualProductionVerified=true},
  r=>{r.schoolRecords.find(x=>x.batch===19).technicalBrowserRun=1},
  r=>{r.batch.slugs[0]=r.batch.slugs[1]},
  r=>{r.counts.IMPLEMENTED=24},
  r=>{r.schoolRecords.find(x=>x.batch===19).schoolPhotoReuseRightsAccepted=true}
])) {
  const invalid=structuredClone(reg);mutate(invalid);
  assert.equal(isBatch019SourceImplemented(invalid),false,'Invalid source state must fail');
  assert.equal(certifiedBatch019(invalid),false,'Invalid certification must fail');
  assert.equal(batch019HistoricalView(invalid),invalid,'Invalid state must never be hidden from historical certificate');
}
const historical=batch019HistoricalView(reg);
assert.equal(historical.schoolRecords.filter(x=>x.status==='VERIFIED').length,430);
assert.equal(historical.schoolRecords.filter(x=>x.status==='NOT_REVIEWED').length,862);
assert.equal(reg.schoolRecords.filter(x=>x.status==='IMPLEMENTED').length,graduated?0:25);
assert.equal(reg.schoolRecords.filter(x=>x.status==='VERIFIED').length,graduated?455:430);
const groups=['first','second','third','fourth','fifth'];
const slugs=[],paragraphs=[],questions=[],titles=[],sourceEdges=[];
const identities=read('src/data/high-school-football/school-identities.ts');
const identitySlugs=[...identities.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);
assert.equal(new Set(identitySlugs).size,identitySlugs.length,'No duplicate school identities');
for(const group of groups){
  const module=read('src/data/high-school-football/program-editorial-b019-'+group+'-five.ts');
  const profiles=JSON.parse(module.slice(module.indexOf('= {')+2,module.indexOf('\n};')+2));
  const edge=read('src/data/high-school-football/batch019-'+group+'-five-county-edges.ts');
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
assert.deepEqual(slugs,B019_SLUGS);
assert.deepEqual(sourceEdges.map(x=>x.slug),B019_SLUGS);
assert.equal(new Set(paragraphs).size,125,'All 125 overview paragraphs must be distinct');
assert.equal(new Set(questions).size,150,'All 150 FAQ pairs must be distinct');
assert.equal(new Set(titles).size,25,'All SEO titles must be distinct');
const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
validateLedger(watch,reg,'2026-12-02');
assert.equal(watch.safety.perRunSourceCap,25);
for(const slug of B019_SLUGS){
 const rows=watch.sources.filter(r=>r.slug===slug);
 assert.equal(rows.length,1,'Missing or duplicated source refresh '+slug);
 assert.ok(rows[0].reviewAfter<='2027-03-02','Review must be no later than quarter boundary '+slug);
}
const monitor=read('.github/workflows/check-football-authority-official-sources.yml');
assert.deepEqual([...monitor.matchAll(/^    - cron: '([^']+)'$/gm)].map(match=>match[1]),["43 11 * * 1","43 12 * * 2","13 12 * * 3","53 12 * * 4","23 12 * * 6"],'Preserve exact year-round Tuesday/Saturday refresh, bounded Monday/Wednesday/Thursday extensions; no duplicates');
const google=JSON.parse(read('src/data/high-school-football/google-index-eligibility.generated.json'));
// Keep the original signed policy partition immutable; later promotions are allowed only for individually verified records.
assertHistoricalEligibility(rawReg,B019_SLUGS,['fort-hancock','fort-worth-north-side','fort-worth-western-hills','frankston','fredericksburg'],google.teamIndexableSlugs);
console.log('PASS exact 25 Batch019 source guides, 125 independent overview paragraphs, 150 FAQs, 25 county edges and refresh coverage; 430 historical certifications retained; only exact signed evidence permits 25 new certifications.');
