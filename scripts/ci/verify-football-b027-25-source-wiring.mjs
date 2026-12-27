import {isBatch028Assigned,isBatch028SourceImplemented,certifiedBatch028,batch028PreAssignmentView} from './football-b028-source-state.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {B027_SLUGS,B027_ORIGINAL_GOOGLE_ELIGIBLE,B027_ORIGINAL_GOOGLE_STAGED,isBatch027SourceImplemented,certifiedBatch027,batch027SourceView,isBatch027Assigned,batch027AssignmentView,batch027PreAssignmentView} from './football-b027-source-state.mjs';
import {certifiedBatch026} from './football-b026-source-state.mjs';
import {validateLedger} from '../data/check-football-authority-official-sources.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const currentReg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
if(currentReg.batch.number===28){
 assert.ok((isBatch028Assigned(currentReg)||isBatch028SourceImplemented(currentReg)||certifiedBatch028(currentReg)),'Exact canonical Batch028 assignment, source implementation or signed certification');
 for(const mutate of [r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.schoolRecords.find(x=>x.batch===28).status='INVALID_TEST_STATE'},r=>{const row=r.schoolRecords.find(x=>x.batch===28);row.actualProductionVerified=row.actualProductionVerified!==true},r=>{r.counts.VERIFIED=656},r=>{r.completedBatches.find(x=>x.number===27).technicalAcceptance.artifactSha256='0'.repeat(64)}]){
 const bad=structuredClone(currentReg);mutate(bad);assert.ok(!(isBatch028Assigned(bad)||isBatch028SourceImplemented(bad)||certifiedBatch028(bad))||!certifiedBatch027(batch028PreAssignmentView(bad)));
 }
}
const rawReg=batch028PreAssignmentView(currentReg);
assert.ok(isBatch027SourceImplemented(rawReg)||certifiedBatch027(rawReg),'Exact source-only state or independently audited signed certificate');
if(certifiedBatch027(rawReg)){
 for(const mutate of [r=>{r.schoolRecords.find(x=>x.batch===27).status='IMPLEMENTED'},r=>{r.schoolRecords.find(x=>x.batch===27).actualProductionVerified=false},r=>{r.schoolRecords.find(x=>x.batch===27).technicalBrowserRun=1},r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.counts.VERIFIED=654},r=>{r.schoolRecords.find(x=>x.batch===27).schoolPhotoReuseRightsAccepted=true},r=>{r.batch.technicalAcceptance.independentZipSha256Matches=false},r=>{r.batch.technicalAcceptance.artifactSha256='0'.repeat(64)},r=>{r.batch.technicalAcceptance.googleSitemapEligible=21},r=>{r.batch.technicalAcceptance.editorialSourceAuditPassed=false},r=>{r.completedBatches.find(x=>x.number===27).technicalAcceptance.independentPngDecodes=74}]){
  const bad=structuredClone(rawReg);mutate(bad);assert.equal(certifiedBatch027(bad),false);assert.equal(batch027PreAssignmentView(bad),bad);
 }
}
const reg=batch027SourceView(rawReg);
assert.ok(isBatch027SourceImplemented(reg),'Exact 25 source-only records required');
assert.ok(isBatch027Assigned(batch027AssignmentView(reg)),'Original canonical roster preserved');
assert.ok(certifiedBatch026(batch027PreAssignmentView(reg)),'Preserve all 630 historical certificates');
for(const mutate of [r=>{r.batch.slugs[0]=r.batch.slugs[1]},r=>{r.schoolRecords.find(x=>x.batch===27).actualProductionVerified=true},r=>{r.schoolRecords.find(x=>x.batch===27).technicalBrowserRun=1},r=>{r.schoolRecords.find(x=>x.batch===27).schoolPhotoReuseRightsAccepted=true},r=>{r.counts.IMPLEMENTED=24},r=>{r.schoolRecords.find(x=>x.batch===27).status='VERIFIED'},r=>{r.completedBatches.find(x=>x.number===26).technicalAcceptance.artifactSha256='0'.repeat(64)}]){
 const bad=structuredClone(reg);mutate(bad);assert.ok(!isBatch027SourceImplemented(bad)||!certifiedBatch026(batch027PreAssignmentView(bad)),'Reject false source state or corrupted historical evidence');
}
const groups=['first','second','third','fourth','fifth'];
const slugs=[],paragraphs=[],questions=[],titles=[],sourceEdges=[];
const identities=read('src/data/high-school-football/school-identities.ts');
const identitySlugs=[...identities.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);
assert.equal(new Set(identitySlugs).size,identitySlugs.length,'No duplicate school identities');
for(const group of groups){
  const module=read('src/data/high-school-football/program-editorial-b027-'+group+'-five.ts');
  const profiles=JSON.parse(module.slice(module.indexOf('= {')+2,module.indexOf('\n};')+2));
  const edge=read('src/data/high-school-football/batch027-'+group+'-five-county-edges.ts');
  const edges=JSON.parse(edge.slice(edge.indexOf('= [')+2,edge.indexOf(' as const;')));
  assert.equal(Object.keys(profiles).length,5);
  assert.equal(edges.length,5);
  for(const p of Object.values(profiles)){
    slugs.push(p.slug);
    paragraphs.push(...p.overview);
    questions.push(...p.faq.map(x=>x.question));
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
assert.deepEqual(slugs,B027_SLUGS);
assert.deepEqual(sourceEdges.map(x=>x.slug),B027_SLUGS);
assert.deepEqual(sourceEdges.map(x=>x.county),["jack","cherokee","williamson","jasper","kent","marion","harris","leon","shelby","blanco","hamilton","johnson","atascosa","kimble","karnes","fort-bend","harris","fort-bend","fort-bend","harris","harris","harris","fort-bend","harris","fort-bend"]);
assert.equal(new Set(paragraphs).size,125,'All 125 overview paragraphs must be distinct');
assert.equal(new Set(questions).size,150,'All 150 FAQ pairs must be distinct');
assert.equal(new Set(titles).size,25,'All SEO titles must be distinct');
const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
validateLedger(watch,reg,'2027-12-14');
assert.equal(watch.safety.perRunSourceCap,25);
for(const slug of B027_SLUGS){
 const rows=watch.sources.filter(r=>r.slug===slug);
 assert.equal(rows.length,1,'Missing or duplicated source refresh '+slug);
 assert.ok(rows[0].reviewAfter<='2027-03-15','Review must be no later than quarter boundary '+slug);
}
const monitor=read('.github/workflows/check-football-authority-official-sources.yml');
assert.deepEqual([...monitor.matchAll(/^    - cron: '([^']+)'$/gm)].map(match=>match[1]),["43 11 * * 1","43 12 * * 2","13 12 * * 3","53 12 * * 4","23 12 * * 6"],'Preserve exact year-round Tuesday/Saturday refresh, bounded Monday/Wednesday/Thursday extensions; no duplicates');
const server=read('src/data/high-school-football/football-program-profile.server.ts');
const schoolRoute=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const countyRoute=read('src/routes/$kind.$slug.lazy.tsx');
for(const group of groups){const method='getBatch027'+group[0].toUpperCase()+group.slice(1)+'FiveEditorial';const edgeName='BATCH027_'+group.toUpperCase()+'_FIVE_COUNTY_EDGES';assert.ok(server.includes(method+'(canonicalSlug)')&&server.includes(method+'(legacy.featured.slug)'));assert.ok(schoolRoute.includes(edgeName+'.map')&&countyRoute.includes(edgeName+'.filter'));}

const google=JSON.parse(read('src/data/high-school-football/google-index-eligibility.generated.json'));
assert.deepEqual(B027_SLUGS.filter(s=>google.teamIndexableSlugs.includes(s)),B027_ORIGINAL_GOOGLE_ELIGIBLE);
assert.deepEqual(B027_SLUGS.filter(s=>!google.teamIndexableSlugs.includes(s)),B027_ORIGINAL_GOOGLE_STAGED);
const browser=read('scripts/ci/verify-football-b027-production.mjs');
assert.match(browser,/const report=\{batch:27,sourceCommit:/);
assert.match(browser,/assert\.equal\(report\.batch,27,/);
console.log('PASS 25 individually authored Batch027 guides, 125 distinct paragraphs, 150 distinct FAQ questions, 25 county edges and source watches; all 630 historical certificates preserved; exact signed evidence required for graduation.');
