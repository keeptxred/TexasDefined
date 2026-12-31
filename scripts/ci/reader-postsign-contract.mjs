// Offline structural witness for the exact former evergreen push coverage.
// The old path lists are independently pinned from the pre-migration workflow;
// do not infer this contract by reading the new selector's own list.
import assert from 'node:assert/strict';
import { PRIOR_PUSH_PATHS, readerPostsignScope } from './reader-postsign-scope.mjs';
const EXPECTED_PUSH = [
  ".github/workflows/verify-remote-evergreen-production.yml",
  "scripts/ci/validate-remote-evergreen-authority-sources.mjs",
  "scripts/ci/verify-remote-evergreen-production.mjs",
  "src/data/remote-evergreen-authority-sources.ts",
  "src/data/remote-evergreen-authority-sources.test.ts",
  "src/data/remote-evergreen-source-fallbacks.ts",
  "src/data/bowie-remote-editorial-correction.ts",
  "src/data/audie-murphy-remote-editorial-correction.ts",
  "src/data/remote-evergreen-internal-links.ts",
  "scripts/ci/verify-bowie-editorial-correction.mjs",
  "scripts/ci/verify-audie-editorial-correction.mjs",
  "src/data/fixtures/texas-gateway-index-readiness.ts",
  "public/sitemap-evergreen.xml",
  "src/data/articles-remote.ts",
  "src/data/queries.ts",
  "src/domain/utils/format.ts",
  "src/lib/editorial-image-delivery.ts",
  "src/lib/remote-image-fetch-policy.ts",
  "src/lib/remote-image-fetch-policy.test.ts",
  "src/server.ts",
  "src/routes/article.$slug.tsx",
  "src/routes/sitemap*.ts"
];
const EXPECTED_PR = [
  ".github/workflows/verify-remote-evergreen-production.yml",
  "scripts/ci/validate-remote-evergreen-authority-sources.mjs",
  "scripts/ci/verify-remote-evergreen-production.mjs",
  "src/data/remote-evergreen-authority-sources.ts",
  "src/data/remote-evergreen-authority-sources.test.ts",
  "src/data/remote-evergreen-source-fallbacks.ts",
  "src/data/articles-remote.ts",
  "src/data/bowie-remote-editorial-correction.ts",
  "src/data/audie-murphy-remote-editorial-correction.ts",
  "src/data/held-history-hero-evidence.ts",
  "scripts/ci/verify-held-history-hero-evidence.mjs",
  "src/data/remote-evergreen-internal-links.ts",
  "scripts/ci/verify-bowie-editorial-correction.mjs",
  "scripts/ci/verify-audie-editorial-correction.mjs",
  "scripts/ci/watch-bowie-audie-original-value-sources.mjs",
  "src/data/fixtures/texas-gateway-index-readiness.ts",
  "public/sitemap-evergreen.xml",
  "src/data/queries.ts",
  "src/domain/utils/format.ts",
  "src/lib/editorial-image-delivery.ts",
  "src/lib/remote-image-fetch-policy.ts",
  "src/lib/remote-image-fetch-policy.test.ts",
  "src/server.ts",
  "src/routes/article.$slug.tsx",
  "src/routes/authors.$author.tsx",
  "src/components/editorial/ArticleBody.tsx",
  "src/data/heritage-photo-license-links.ts",
  "scripts/ci/verify-blue-bell-history-authority.mjs",
  "src/routes/sitemap*.ts"
];
const HEAD='a'.repeat(40), BASE='b'.repeat(40);
function section(source,name){
 const lines=source.split('\n'), start=lines.findIndex(x=>x===`  ${name}:`);
 assert.ok(start>=0,`Missing exact section ${name}`);
 const end=lines.findIndex((x,i)=>i>start&&(/^\S/.test(x)||/^  [A-Za-z_-]+:/.test(x)));
 return lines.slice(start,end<0?undefined:end).join('\n');
}
function marker(source,expected,label){
 assert.equal(source.split('\n').filter(x=>x===expected).length,1,label);
}
function ordered(source,steps,label){
 const indices=steps.map(x=>source.indexOf(x));
 assert.ok(indices.every((x,i)=>x>=0&&(i===0||x>indices[i-1])),label);
}
function step(source,name){
 const lines=source.split('\n'),start=lines.findIndex(x=>x===`      - name: ${name}`);
 assert.ok(start>=0,`Missing exact step ${name}`);
 const end=lines.findIndex((x,i)=>i>start&&/^      - /.test(x));
 return lines.slice(start,end<0?undefined:end).join('\n');
}
const paths=source=>source.split('\n').map(x=>x.match(/^\s+- '([^']+)'$/)?.[1]).filter(Boolean);
export function assertEvergreenPostsignContract({receiver,ordinary,selector,priorPaths=PRIOR_PUSH_PATHS,selectScope=readerPostsignScope}){
 assert.deepEqual(priorPaths.evergreen,EXPECTED_PUSH,'Former evergreen main-push path inventory changed');
 const plan=changedFiles=>({head:HEAD,baseline:BASE,changedFiles});
 for(const original of EXPECTED_PUSH){
  const path=original.replace('*','-authority');
  assert.equal(selectScope(plan([path]),HEAD).evergreen,true,`Former push path lost signed coverage: ${path}`);
 }
 for(const path of ['docs/editorial.md','src/routes/sub/sitemap-foo.ts','src/routes/sitemap-foo.tsx','src/routes/sitemap/foo.ts','src/routes/articleXslug.tsx','src/routes/authors.$author.tsx','src/data/fixtures/texas-gateway-index-readiness-other.ts','public/sitemap-evergreen-other.xml','scripts/ci/watch-bowie-audie-original-value-sources.mjs']){
  assert.equal(selectScope(plan([path]),HEAD).evergreen,false,`Unrelated path gained signed coverage: ${path}`);
 }
 for(const path of ['scripts/ci/reader-postsign-scope.mjs','scripts/ci/reader-postsign-worker.mjs','scripts/ci/reader-postsign.test.mjs'])
  assert.equal(selectScope(plan([path]),HEAD).evergreen,true,'Shared exact signed scope lost: '+path);
 marker(selector," const result=readerPostsignScope(JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8')),process.env.GITHUB_SHA);",'Selector must read exact ordinary plan and triggering source');
 marker(selector,' assert.ok(process.env.GITHUB_OUTPUT);','Selector must require output channel');
 marker(selector," appendFileSync(process.env.GITHUB_OUTPUT,Object.entries(result).map(([k,v])=>k+'='+v+'\\n').join(''));",'Selector must publish exact computed scope outputs');
 // Preserve the prior PR coverage plus the exact two held rights/offline checks; cadence/manual entrypoint unchanged.
 const on=receiver.split(/^permissions:/m)[0].split('on:\n')[1]??'';
 assert.deepEqual([...on.matchAll(/^  ([A-Za-z_]+):/gm)].map(x=>x[1]),['schedule','pull_request','workflow_call','workflow_dispatch'],'Unexpected evergreen trigger or independent push fanout');
 assert.deepEqual(paths(section(receiver,'pull_request')),EXPECTED_PR,'Exact former evergreen plus two held rights/offline PR paths changed');
 assert.equal(section(receiver,'schedule').split('\n').filter(x=>/^\s+- cron:/.test(x)).join('\n'),"    - cron: '17 14 1 1,4,7,10 *'\n    - cron: '17 14 8 * *'",'Quarterly reader and monthly source-only cadences changed');
 assert.equal(section(receiver,'workflow_dispatch').trim(),'workflow_dispatch:','Manual entrypoint changed');
 const reusable=section(receiver,'workflow_call');
 for(const line of ["    inputs:","      protected_source_sha:","        type: string","        required: true"])marker(reusable,line,'Exact signed reusable input missing');
 assert.ok(!/^  push:/m.test(receiver),'Cannot retain a second independent push waiter');
 const preflight=section(receiver,'validate-cohort');
 marker(preflight,'        run: node scripts/ci/validate-remote-evergreen-authority-sources.mjs','Existing PR source check missing');
 marker(preflight,'        run: node scripts/ci/verify-blue-bell-history-authority.mjs','Existing PR Blue Bell check missing');
 marker(preflight,'        run: node scripts/ci/verify-held-history-hero-evidence.mjs','Exact held hero offline source check missing');
 assert.ok(!/--live|verify-remote-evergreen-production\.mjs/.test(preflight),'PR source job must not run production probes');
 marker(preflight,"    if: ${{ github.event_name != 'schedule' || github.event.schedule != '17 14 8 * *' }}",'Monthly source-only job must not run reader preflight');
 marker(preflight,'        run: node scripts/ci/watch-bowie-audie-original-value-sources.mjs --self-test','PR source-watch controls missing');
 marker(receiver,"  group: remote-evergreen-production-${{ github.ref }}${{ github.event_name == 'schedule' && github.event.schedule == '17 14 8 * *' && '-source-watch' || '' }}",'Monthly source-only work must not cancel signed reader verification');
 const monthly=section(receiver,'monthly-source-watch');
 marker(monthly,"    if: ${{ github.event_name == 'schedule' && github.event.schedule == '17 14 8 * *' }}",'Source watch must run only its monthly schedule');
 marker(monthly,'      - run: node scripts/ci/watch-bowie-audie-original-value-sources.mjs','Exact source-watch executable missing');
 assert.ok(!/verify-remote-evergreen-production|--live|wait-for-protected-production|reader-postsign-worker/.test(monthly),'Monthly source watch must never replay reader verification or production deployment');
 const live=section(receiver,'verify-production');
 marker(live,"    if: ${{ github.event_name != 'pull_request' }}",'Never live-check on PR');
 marker(live,'    needs: validate-cohort','PR/source acceptance dependency lost');
 marker(live,"      POSTSIGN_REQUIRED: ${{ inputs.protected_source_sha != '' }}",'Signed mode must be selected by exact caller input');
 assert.ok(!/^\s+ref:/m.test(live),'Reusable receiver must use exact caller checkout, never moving ref');
 const bind=step(live,'Bind exact signed ordinary Worker receipt');
 marker(bind,"        if: inputs.protected_source_sha != ''",'Signed Worker receipt binding must be called for exact input');
 marker(bind,'          POST_SIGN_SOURCE_SHA: ${{ inputs.protected_source_sha }}','Signed source input not forwarded to receipt');
 marker(bind,'        run: node scripts/ci/reader-postsign-worker.mjs --bind','Signed receipt binding command changed');
 const wait=step(live,"Wait for this commit's protected production deployment");
 marker(wait,"        if: inputs.protected_source_sha == ''",'Legacy waiter must remain manual/scheduled only');
 marker(wait,'          PRODUCTION_COMMIT_SHA: ${{ github.sha }}','Legacy waiter must bind exact triggering SHA');
 marker(wait,'        run: node scripts/ci/wait-for-protected-production.mjs','Manual/scheduled protected waiter missing');
 const close=step(live,'Confirm exact signed source still current');
 marker(close,"        if: inputs.protected_source_sha != ''",'Signed closure must run for exact caller input');
 marker(close,'        run: node scripts/ci/reader-postsign-worker.mjs --close','Signed closing receipt command changed');
 ordered(live,['reader-postsign-worker.mjs --bind','wait-for-protected-production.mjs','run: node scripts/ci/verify-remote-evergreen-production.mjs','run: node scripts/ci/verify-blue-bell-history-authority.mjs --live','reader-postsign-worker.mjs --close'],'Binding/wait must precede both original live checks and signed closing must follow');
 const deploy=section(ordinary,'deploy');
 marker(deploy,'      reader_evergreen: ${{ steps.reader_postsign_scope.outputs.evergreen }}','Exact ordinary deployment output lost');
 const scope=step(deploy,'Resolve exact river, castle and evergreen post-signing scope');
 assert.deepEqual(scope.split('\n').filter(Boolean),[
  '      - name: Resolve exact river, castle and evergreen post-signing scope',
  '        id: reader_postsign_scope',
  '        run: node scripts/ci/reader-postsign-scope.mjs',
 ],'Signed scope must run unconditionally from the exact ordinary plan');
 ordered(deploy,['id: change_scope','run: node scripts/ci/production-change-scope.mjs','id: reader_postsign_scope','name: Preserve production change plan'],'Signed scope must consume the same ordinary production change plan');
 const caller=section(ordinary,'verify-evergreen-postsign');
 marker(caller,'    needs: deploy','Reusable evergreen verification must follow deploy');
 marker(caller,"    if: ${{ needs.deploy.result == 'success' && github.ref == 'refs/heads/main' && needs.deploy.outputs.reader_evergreen == 'true' }}",'Only successful exact main plus prior path scope can invoke reusable verifier');
 marker(caller,'    uses: ./.github/workflows/verify-remote-evergreen-production.yml','Wrong reusable evergreen workflow');
 marker(caller,'      protected_source_sha: ${{ github.sha }}','Reusable source SHA must be same ordinary source');
 for(const permission of ['contents','actions','deployments','statuses'])marker(caller,`      ${permission}: read`,'Reusable verifier permissions must remain read-only');
 assert.ok(!/\bwrite\b/.test(caller),'Reusable evergreen caller must not have write permissions');
 return true;
}
