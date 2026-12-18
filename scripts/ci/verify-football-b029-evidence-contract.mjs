import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {batch030PreAssignmentView} from './football-b030-intake.mjs';
import {readBatch029Identities} from './football-b029-identity-contract.mjs';
import {certifiedBatch028,isBatch029Assigned,batch029AssignmentView,certifiedBatch029} from './football-b028-source-state.mjs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const actual=batch030PreAssignmentView(JSON.parse(read('docs/football-authority/REGISTRY.json')));
const textIdentity=read('src/data/high-school-football/school-identities.ts');
const roster=actual.batch.slugs;
assert.equal(readBatch029Identities(textIdentity,roster).size,25);
const last=roster.at(-1), row=textIdentity.split('\n').find(l=>l.includes("slug: '"+last+"'"));
assert.ok(row);
for(const corrupt of [textIdentity.replace(row,''),textIdentity.replace(row,row+'\n'+row),textIdentity.replace(row,row.replace('Official','Unverified'))]){
 assert.throws(()=>readBatch029Identities(corrupt,roster),/identity|lamar-fulshear/,'reject missing, duplicate or unverified identity');
}
const graduated=certifiedBatch029(actual);
if(actual.batch.state==='VERIFIED_BATCH_029_COMPLETE'){
 assert.ok(graduated,'Graduation requires exact immutable original and audit evidence');
 const p=JSON.parse(read('scripts/ci/football-b029-audit-pins.json'));
 const e=actual.batch.technicalAcceptance;
 assert.equal(e.independentVerifiedSportsTeamIdentities,25);
 assert.equal(e.independentVerifiedSportsTeamViewportCases,75);
 assert.deepEqual(p,{sha256:e.artifactSha256,sourceSha:e.productionDeploymentGitSha,worker:e.closingWorkerVersion,chromeRun:e.chromeRunId,artifactId:e.chromeArtifactId,ledgerId:e.githubWorkerLedgerDeploymentId,deploymentRun:e.productionDeploymentRunId,deploymentAttempt:e.productionDeploymentRunAttempt});
 for(const mutate of [
  r=>{r.batch.slugs.reverse()},r=>{r.completedBatches.pop()},r=>{r.counts.VERIFIED=704},r=>{r.batch.technicalAcceptance.productionDeploymentRunAttempt=2},
  r=>{r.batch.technicalAcceptance.independentPngDecodes=74},r=>{r.batch.technicalAcceptance.independentVerifiedSportsTeamViewportCases=74},r=>{r.batch.technicalAcceptance.googleSitemapEligible=17},
  r=>{r.batch.technicalAcceptance.independentArtifactAuditArtifactSha256='0'.repeat(64)},
  r=>{r.schoolRecords.find(x=>x.batch===29).actualProductionVerified=false},
  r=>{r.schoolRecords.find(x=>x.batch===29).schoolPhotoReuseRightsAccepted=true},
  r=>{r.schoolRecords.find(x=>x.batch===29).editorialHumanSignoff=true},
  r=>{r.schoolRecords.find(x=>x.batch===29).manualAccessibilityAccepted=true}
 ]){const forged=structuredClone(actual);mutate(forged);assert.equal(certifiedBatch029(forged),false);}
}
const reg=batch029AssignmentView(actual);
assert.ok(isBatch029Assigned(reg)&&certifiedBatch028(reg));
assert.equal(reg.counts.VERIFIED,680);
assert.equal(reg.counts.IMPLEMENTED,0);
assert.equal(reg.counts.NOT_REVIEWED,612);
const flow=read('.github/workflows/verify-football-b029-production.yml');
for(const marker of ["workflow_run:","workflows: ['Deploy TexasDefined production']","types: [completed]","branches: [main]","conclusion == 'success'","head_repository.full_name == github.repository","actions: read","deployments: read","source_run_attempt","TRIGGER_DEPLOY_ATTEMPT","source_run_id","length == 1","Complete TexasDefined production verification passed","football-b029-25-school-live-chrome-evidence","if-no-files-found: error"])assert.ok(flow.includes(marker),marker);
assert.doesNotMatch(flow,/workflow_dispatch|pull_request:|deployments: write|contents: write/);
const chrome=read('scripts/ci/verify-football-b029-production.mjs');
for(const marker of ['openingOriginProof','closingOriginProof','workerVersion','eligibilityManifestGitBlob','NOT_REVIEWED','sitemap-bing-football.xml','screenshots.length,75','schoolChecks.length,75','countyChecks.length,25','googleDeliveryChecks.length,25','closingProof'])assert.ok(chrome.includes(marker),marker);
const paragraphs=[],questions=[],titles=[],rows=[];
for(const slice of ['first','second','third','fourth','fifth']){
 const raw=read('src/data/high-school-football/program-editorial-b029-'+slice+'-five.ts');
 const p=JSON.parse(raw.slice(raw.indexOf('= {')+2,raw.indexOf('\n};')+2));
 const text=read('src/data/high-school-football/batch029-'+slice+'-five-county-edges.ts');
 const edges=JSON.parse(text.slice(text.indexOf('= [')+2,text.indexOf(' as const;')));
 assert.deepEqual(Object.keys(p),edges.map(x=>x.slug));
 for(const v of Object.values(p)){
  rows.push(v.slug);paragraphs.push(...v.overview);questions.push(...v.faq.map(x=>x.question));titles.push(v.seo.title);
 }
}
assert.deepEqual(rows,reg.batch.slugs);
assert.equal(new Set(paragraphs).size,125);
assert.equal(new Set(questions).size,150);
assert.equal(new Set(titles).size,25);
const manifest=JSON.parse(read('src/data/high-school-football/google-index-eligibility.generated.json'));
const eligible=rows.filter(x=>manifest.teamIndexableSlugs.includes(x));
console.log(JSON.stringify({sourceOnly:!graduated,historicalVerified:680,exactGuides:25,googleEligibleDelivery:eligible.length,stagedDelivery:25-eligible.length,requiresRealProtectedChrome:true,graduated}));
