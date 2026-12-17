import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {B028_SLUGS,isBatch028Assigned,isBatch028SourceImplemented,certifiedBatch028,batch028SourceView,isBatch029Assigned,batch029PreAssignmentView,batch028AssignmentView,batch028PreAssignmentView} from './football-b028-source-state.mjs';
import {certifiedBatch027} from './football-b027-source-state.mjs';
import {validateLedger} from '../data/check-football-authority-official-sources.mjs';

const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const current=JSON.parse(read('docs/football-authority/REGISTRY.json'));
if(current.batch.state==='VERIFIED_BATCH_028_COMPLETE'){
 assert.ok(certifiedBatch028(current),'No graduation without exact sealed audit certificate');
 const pins=JSON.parse(read('scripts/ci/football-b028-audit-pins.json'));
 const e=current.batch.technicalAcceptance;
 assert.deepEqual(pins,{sha256:e.artifactSha256,sourceSha:e.productionDeploymentGitSha,worker:e.closingWorkerVersion,chromeRun:e.chromeRunId,artifactId:e.chromeArtifactId,ledgerId:e.githubWorkerLedgerDeploymentId,deploymentRun:e.productionDeploymentRunId});
 for(const mutate of [
  r=>{r.batch.slugs.reverse()},r=>{r.counts.VERIFIED=679},r=>{r.batch.technicalAcceptance.independentPngDecodes=74},
  r=>{r.batch.technicalAcceptance.independentArtifactAuditArtifactSha256='0'.repeat(64)},
  r=>{r.batch.technicalAcceptance.googleSitemapEligible=18},r=>{r.batch.technicalAcceptance.closingWorkerVersion='other'},
  r=>{r.schoolRecords.find(x=>x.batch===28).technicalBrowserRun=1},r=>{r.schoolRecords.find(x=>x.batch===28).schoolPhotoReuseRightsAccepted=true},
  r=>{r.schoolRecords.find(x=>x.batch===28).manualAccessibilityAccepted=true},r=>{r.schoolRecords.find(x=>x.batch===28).editorialHumanSignoff=true},
  r=>{r.completedBatches.pop()}
 ]){const altered=structuredClone(current);mutate(altered);assert.equal(certifiedBatch028(altered),false,'Reject incomplete evidence or unauthorized acceptance');}
}
if(current.batch.number===29&&current.batch.state==='ASSIGNED_BATCH_029'){
 assert.ok(isBatch029Assigned(current)&&certifiedBatch028(batch029PreAssignmentView(current)),'Stable exact next assignment and intact B028 certificate');
 for (const mutate of [
   r=>{r.batch.slugs.reverse()},r=>{r.schoolRecords.find(x=>x.batch===29).actualProductionVerified=true},
   r=>{r.schoolRecords.find(x=>x.batch===29).implementationEvidence='unapproved.md'},
   r=>{r.schoolRecords.find(x=>x.batch===null).batch=30}
 ]){const bad=structuredClone(current);mutate(bad);assert.equal(isBatch029Assigned(bad),false);}
}
const reg=batch028SourceView(current);
const implemented=isBatch028SourceImplemented(reg);
assert.ok(implemented,'The exact 25 authored schools must be source-only, pending production proof');
assert.ok(isBatch028Assigned(batch028AssignmentView(reg)),'Source projection must restore exact 25 canonical assignment');
assert.ok(certifiedBatch027(batch028PreAssignmentView(reg)),'All 655 prior certificates must be preserved');

const groups=['first','second','third','fourth','fifth'];
const slugs=[],paragraphs=[],questions=[],titles=[],edges=[];
const schoolDir=read('src/data/high-school-football/school-identities.ts');
const server=read('src/data/high-school-football/football-program-profile.server.ts');
const schoolRoute=read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const countyRoute=read('src/routes/$kind.$slug.lazy.tsx');
const privateSrc=read('src/data/high-school-football/private-football-alignments.ts');
for(const group of groups){
  const module=read('src/data/high-school-football/program-editorial-b028-'+group+'-five.ts');
  const profiles=JSON.parse(module.slice(module.indexOf('= {')+2,module.indexOf('\n};')+2));
  const edge=read('src/data/high-school-football/batch028-'+group+'-five-county-edges.ts');
  const countyEdges=JSON.parse(edge.slice(edge.indexOf('= [')+2,edge.indexOf(' as const;')));
  assert.equal(Object.keys(profiles).length,5);
  assert.deepEqual(countyEdges.map(e=>e.slug),Object.keys(profiles));
  for(const p of Object.values(profiles)){
    slugs.push(p.slug);
    paragraphs.push(...p.overview);
    questions.push(...p.faq.map(f=>f.question));
    titles.push(p.seo.title);
    assert.equal(p.overview.length,5);
    assert.equal(p.faq.length,6);
    assert.ok(p.milestones.length>=3&&p.milestones.every(m=>m.sourceUrl.startsWith('https://')));
    assert.ok(p.schedule.sourceUrl.startsWith('https://')&&!p.photo&&!p.season);
    assert.ok(JSON.stringify(p).replace(/https?:\/\/[^"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460,'Thin source profile '+p.slug);
    assert.ok(schoolDir.includes("slug: '"+p.slug+"'"));
    assert.ok(read('docs/football-authority/schools/'+p.slug+'.md').includes('NOT production certified'));
  }
  const lookup='getBatch028'+group[0].toUpperCase()+group.slice(1)+'FiveEditorial';
  const edgeName='BATCH028_'+group.toUpperCase()+'_FIVE_COUNTY_EDGES';
  assert.ok(server.includes(lookup+'(canonicalSlug)')&&server.includes(lookup+'(legacy.featured.slug)'));
  assert.ok(schoolRoute.includes(edgeName+'.map')&&countyRoute.includes(edgeName+'.filter'));
  edges.push(...countyEdges);
}
assert.deepEqual(slugs,B028_SLUGS);
assert.deepEqual(edges.map(e=>e.slug),B028_SLUGS);
assert.deepEqual(edges.map(e=>e.county),['kaufman','johnson','tarrant','tarrant','tarrant','tarrant','kaufman','karnes','tarrant','navarro','winkler','kerr','gregg','bell','bell','bell','bell','bell','kleberg','harris','jasper','harris','harris','harris','harris']);
assert.equal(new Set(paragraphs).size,125);
assert.equal(new Set(questions).size,150);
assert.equal(new Set(titles).size,25);
assert.match(privateSrc,/slug: 'kinkaid',\s+association: 'SPC',\s+divisionLabel: '4A'/);
const kinkaid=reg.schoolRecords.find(r=>r.slug==='kinkaid');
assert.equal(kinkaid.id,'featured:kinkaid');assert.equal(kinkaid.association,'NON_UIL_UNVERIFIED');
assert.equal(kinkaid.classification,null);assert.equal(kinkaid.district,null);
const watch=JSON.parse(read('docs/football-authority/official-source-watch.json'));
validateLedger(watch,reg,'2026-12-17');
assert.equal(watch.safety.perRunSourceCap,25);
for(const slug of B028_SLUGS){
 const rows=watch.sources.filter(r=>r.slug===slug);
 assert.equal(rows.length,1,'Missing or duplicated source refresh '+slug);
 assert.ok(rows[0].reviewAfter<='2027-03-17','Review outside the first quarter '+slug);
}
const index=JSON.parse(read('src/data/high-school-football/google-index-eligibility.generated.json'));
const eligible=B028_SLUGS.filter(slug=>index.teamIndexableSlugs.includes(slug));
const staged=B028_SLUGS.filter(slug=>!index.teamIndexableSlugs.includes(slug));
assert.equal(eligible.length+staged.length,25);
console.log(JSON.stringify({state:certifiedBatch028(current)?'signed and independently audited':'source implemented only',eligible,staged,publicProductionCertified:certifiedBatch028(current)}));

for (const mutate of [r=>{r.batch.slugs.reverse()},r=>{r.schoolRecords.find(x=>x.batch===28).status='VERIFIED'},r=>{r.schoolRecords.find(x=>x.batch===28).actualProductionVerified=true},r=>{r.schoolRecords.find(x=>x.batch===28).manualAccessibilityAccepted=true},r=>{r.schoolRecords.find(x=>x.batch===28).schoolPhotoReuseRightsAccepted=true},r=>{r.schoolRecords.find(x=>x.batch===28).editorialHumanSignoff=true},r=>{r.schoolRecords.find(x=>x.batch===28).technicalBrowserRun=1},r=>{r.schoolRecords.find(x=>x.batch===28).implementationEvidence='wrong.md'},r=>{r.counts.IMPLEMENTED=24},r=>{r.schoolRecords.find(x=>x.batch===null).batch=28}]){
 const bad=structuredClone(reg);mutate(bad);assert.equal(isBatch028SourceImplemented(bad),false,'Reject malformed evidence or premature production claim');
}
