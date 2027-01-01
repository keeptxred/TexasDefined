import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { cityA11yScope, CITY_A11Y_PATHS, requireSignedCityDocument } from './city-a11y-postsign-scope.mjs';
import { parseReaderReceipt, SignedReaderWorkerMismatch } from './reader-postsign-worker.mjs';

const head='b'.repeat(40), prior='a'.repeat(40);
const paths=["scripts/ci/audit-city-authority-a11y-links.mjs",".github/workflows/audit-city-authority-a11y-links.yml","src/components/layout/Footer.tsx","src/components/monetization/CityPassCalloutContent.tsx","src/components/content/EntityDepthSections.tsx","src/data/city-authority-profiles.ts","src/data/city-authority-index.ts","src/data/city-metro-authority.ts","src/data/city-industry-paths.ts","src/data/city-social-images.ts","src/data/texas-places.ts","src/data/citypass.ts","public/city-experience-affiliate.js"];
const scopePath='scripts/ci/city-a11y-postsign-scope.mjs', testPath='scripts/ci/city-a11y-postsign.test.mjs';
const receiverPath='.github/workflows/audit-city-authority-a11y-links.yml', ordinaryPath='.github/workflows/deploy-production.yml';
const auditPath='scripts/ci/audit-city-authority-a11y-links.mjs';
const plan=(changedFiles,baseline=prior)=>({head,baseline,changedFiles});
test('preserves prior 13 exact trigger paths and no unrelated fan-out',()=>{
  assert.deepEqual(CITY_A11Y_PATHS,[...paths,scopePath,testPath]);
  for(const p of [...paths,scopePath,testPath]) assert.equal(cityA11yScope(plan([p]),head),true,p);
  const unrelated=['README.md','src/styles.css','src/data/fixtures/texas-before-united-states-how-texas-began.ts','scripts/ci/reader-seo-release-scope.mjs','scripts/ci/verify-reader-seo-production.mjs','scripts/ci/poinsett-reader-browser-proof.mjs','scripts/data/scoped-reader-seo.test.mjs',ordinaryPath,'src/components/layout/Footer.tsx.backup','src/routes/city.$slug.tsx','src/data/texas-places.tsx'];
  for(const p of unrelated)assert.equal(cityA11yScope(plan([p]),head),false,p);
  assert.equal(cityA11yScope(plan([]),head),false);
  assert.equal(cityA11yScope(plan(['README.md',paths[0]]),head),true);
  assert.equal(cityA11yScope(plan([paths[0]],null),head),true);
  assert.equal(cityA11yScope(plan([],null),head),false);
});
test('fails closed on malformed exact signed change plans',()=>{
  for(const x of [undefined,null,{},plan(['a','a']),plan(['/absolute']),plan(['x/../y']),plan(['a\\b']),plan(['a//b']),plan(['./a']),plan([null]),plan(['']),{...plan([]),head:prior},{...plan([]),baseline:'bad'},{...plan([]),changedFiles:'bad'}])
    assert.throws(()=>cityA11yScope(x,head));
  assert.throws(()=>cityA11yScope(plan([]),'invalid'));
});
test('requires exact signed city document with no extra HTTP requests',()=>{
  const worker='12345678-1234-1234-1234-123456789abc';
  const receipt={sourceSha:head,deployRun:'42',deployAttempt:'1',protectedDeployJobId:'20',workerVersion:worker,ledgerId:'12',verifiedAt:'2026-12-31T12:00:00Z'};
  const env={POSTSIGN_REQUIRED:'true',POSTSIGN_READER_RECEIPT:JSON.stringify(receipt),GITHUB_REPOSITORY:'keeptxred/TexasDefined',GITHUB_REF:'refs/heads/main',GITHUB_EVENT_NAME:'push',GITHUB_SHA:head,GITHUB_RUN_ID:'42',GITHUB_RUN_ATTEMPT:'1'};
  const actual=parseReaderReceipt(env), url='https://texasdefined.com/city/houston';
  assert.equal(requireSignedCityDocument(actual,url,url,{'x-texasdefined-worker-version':worker}),worker);
  assert.equal(requireSignedCityDocument(null,url,url,{}),null);
  for(const [requested,actualUrl,headers] of [[url,url,{}],[url,url,{'x-texasdefined-worker-version':'old'}],[url,'https://texasdefined.com/city/dallas',{'x-texasdefined-worker-version':worker}],[url,url+'?x=1',{'x-texasdefined-worker-version':worker}],['https://x.test/city/houston','https://x.test/city/houston',{'x-texasdefined-worker-version':worker}],[url,undefined,{}]])
    assert.throws(()=>requireSignedCityDocument(actual,requested,actualUrl,headers),SignedReaderWorkerMismatch);
  assert.throws(()=>parseReaderReceipt({...env,GITHUB_SHA:prior}));
  assert.throws(()=>parseReaderReceipt({...env,GITHUB_RUN_ATTEMPT:'2'}));
  assert.throws(()=>parseReaderReceipt({...env,POSTSIGN_READER_RECEIPT:''}));
  assert.throws(()=>parseReaderReceipt({...env,GITHUB_REF:'refs/heads/other'}));
});
test('workflow trigger/caller contracts preserve read-only exact ordinary ordering',()=>{
  const receiver=readFileSync(receiverPath,'utf8'), ordinary=readFileSync(ordinaryPath,'utf8'), audit=readFileSync(auditPath,'utf8');
  assert.equal(/^  push:/m.test(receiver),false);
  assert.equal(/^  workflow_run:/m.test(receiver),false);
  assert.equal(/^  schedule:/m.test(receiver),false);
  assert.ok(receiver.includes('  workflow_dispatch:')&&receiver.includes('  workflow_call:')&&receiver.includes('required: true'));
  const pr=receiver.split('  workflow_call:')[0];
  for(const p of [...paths,scopePath,testPath,ordinaryPath])assert.ok(pr.includes("      - '"+p+"'"),p);
  const split=receiver.indexOf('  research:');
  const syntax=receiver.slice(0,split), live=receiver.slice(split);
  assert.ok(syntax.includes("github.event_name == 'pull_request'")&&syntax.includes('node --check '+auditPath)&&syntax.includes('node --test '+testPath));
  assert.ok(!syntax.includes('reader-postsign-worker.mjs')&&!syntax.includes('npm install'));
  assert.ok(live.includes("github.event_name != 'pull_request'"));
  assert.ok(live.includes("POSTSIGN_REQUIRED: ${{ inputs.protected_source_sha != '' }}")&&live.includes("POST_SIGN_SOURCE_SHA: ${{ inputs.protected_source_sha }}"));
  assert.ok(live.includes("if: inputs.protected_source_sha == ''")&&live.includes("if: inputs.protected_source_sha != ''"));
  assert.equal((live.match(/wait-for-protected-production\.mjs/g)||[]).length,1);
  const ordered=['reader-postsign-worker.mjs --bind','wait-for-protected-production.mjs','npm install','run: node '+auditPath,'reader-postsign-worker.mjs --close','actions/upload-artifact@v4'];
  for(let i=1;i<ordered.length;i++)assert.ok(live.indexOf(ordered[i])>live.indexOf(ordered[i-1]),ordered[i]);
  assert.equal((ordinary.match(/uses: \.\/\.github\/workflows\/audit-city-authority-a11y-links\.yml/g)||[]).length,1);
  assert.ok(ordinary.includes('city_a11y: ${{ steps.city_a11y_postsign_scope.outputs.city_a11y }}'));
  assert.ok(ordinary.includes('id: city_a11y_postsign_scope\n        run: node '+scopePath));
  const caller=ordinary.slice(ordinary.indexOf('  verify-city-accessibility-postsign:'));
  for(const text of ['needs: deploy',"needs.deploy.result == 'success'","github.ref == 'refs/heads/main'","needs.deploy.outputs.city_a11y == 'true'","protected_source_sha: ${{ github.sha }}",'contents: read','actions: read','deployments: read','statuses: read'])assert.ok(caller.includes(text),text);
  assert.ok(!caller.includes('secrets:')&&!caller.includes(': write'));
  assert.ok(audit.includes('requireSignedCityDocument(signedReceipt,requestedUrl,response?.url(),response?await response.allHeaders():{})'));
  assert.ok(audit.includes('if(err instanceof SignedReaderWorkerMismatch) throw err;'));
  assert.equal((audit.match(/page\.goto\(/g)||[]).length,1);
  assert.equal((audit.match(/probe\.request\.get\(/g)||[]).length,1);
});
