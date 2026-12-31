import assert from 'node:assert/strict';
import { FINANCIAL_PRIOR_PUSH_PATHS, financialPostsignScope } from './financial-postsign-scope.mjs';
// Independently pinned from exact former main-push and PR path lists at
// 8984449a. The priority PR source validator intentionally has one extra path.
const EXPECTED = [
  {
    "name": "housing",
    "path": ".github/workflows/verify-housing-index-surfaces.yml",
    "oldPaths": [
      ".github/workflows/verify-housing-index-surfaces.yml",
      "scripts/ci/verify-housing-index-surfaces.mjs",
      "scripts/data/validate-phase10-housing-indexing.mjs",
      "src/lib/public-routes.ts",
      "src/routes/sitemap*.ts",
      "src/routes/buying-a-home-in-texas*.tsx",
      "src/data/texas-homebuyer-journey*",
      "src/data/local-property-tax-calculators.ts",
      "src/data/local-property-tax-calculator-page*",
      "src/routes/property-tax-calculator*.tsx",
      "src/data/local-home-affordability*",
      "src/routes/texas-home-affordability-calculator*.tsx",
      "src/data/local-homeownership-cost*",
      "src/routes/texas-homeownership-cost-calculator*.tsx",
      "src/data/local-home-insurance*",
      "src/routes/texas-home-insurance-calculator*.tsx",
      "src/data/local-mortgage*",
      "src/routes/texas-mortgage-calculator*.tsx"
    ],
    "prPaths": [
      ".github/workflows/verify-housing-index-surfaces.yml",
      "scripts/ci/verify-housing-index-surfaces.mjs",
      "scripts/data/validate-phase10-housing-indexing.mjs",
      "src/lib/public-routes.ts",
      "src/routes/sitemap*.ts",
      "src/routes/buying-a-home-in-texas*.tsx",
      "src/data/texas-homebuyer-journey*",
      "src/data/local-property-tax-calculators.ts",
      "src/data/local-property-tax-calculator-page*",
      "src/routes/property-tax-calculator*.tsx",
      "src/data/local-home-affordability*",
      "src/routes/texas-home-affordability-calculator*.tsx",
      "src/data/local-homeownership-cost*",
      "src/routes/texas-homeownership-cost-calculator*.tsx",
      "src/data/local-home-insurance*",
      "src/routes/texas-home-insurance-calculator*.tsx",
      "src/data/local-mortgage*",
      "src/routes/texas-mortgage-calculator*.tsx"
    ]
  },
  {
    "name": "priority",
    "path": ".github/workflows/verify-priority-county-property-production.yml",
    "oldPaths": [
      ".github/workflows/verify-priority-county-property-production.yml",
      "scripts/ci/verify-priority-county-pages.mjs",
      "scripts/data/validate-priority-county-property-overlays.mjs",
      "src/data/property/county-property-data.ts",
      "src/data/property/county-property-enrichment.generated.ts",
      "src/data/property/county-property-local-verification.ts",
      "src/data/property/county-property-priority.test.ts",
      "src/data/property/county-property-schema.ts",
      "src/routes/property-tax.counties.tsx",
      "src/routes/property-tax.county.$county.tsx",
      "src/routes/sitemap*.ts"
    ],
    "prPaths": [
      ".github/workflows/verify-priority-county-property-production.yml",
      "scripts/ci/verify-priority-county-pages.mjs",
      "scripts/data/validate-county-property-enrichment.mjs",
      "scripts/data/validate-priority-county-property-overlays.mjs",
      "src/data/property/county-property-data.ts",
      "src/data/property/county-property-enrichment.generated.ts",
      "src/data/property/county-property-local-verification.ts",
      "src/data/property/county-property-priority.test.ts",
      "src/data/property/county-property-schema.ts",
      "src/routes/property-tax.counties.tsx",
      "src/routes/property-tax.county.$county.tsx",
      "src/routes/sitemap*.ts"
    ]
  },
  {
    "name": "mortgage",
    "path": ".github/workflows/verify-local-mortgage-production.yml",
    "oldPaths": [
      ".github/workflows/verify-local-mortgage-production.yml",
      "scripts/ci/verify-local-mortgage-pages.mjs",
      "scripts/data/validate-local-mortgage-seo.mjs",
      "src/components/calculators/LocalHomeAffordabilityPage.tsx",
      "src/components/calculators/LocalHomeInsurancePage.tsx",
      "src/components/calculators/LocalHomeownershipCostPage.tsx",
      "src/components/calculators/LocalMortgagePage.tsx",
      "src/components/calculators/OfficialMortgageCalculator.tsx",
      "src/data/local-home-affordability.ts",
      "src/data/local-mortgage.ts",
      "src/data/local-mortgage-page*.ts",
      "src/routes/texas-mortgage-calculator*.tsx",
      "src/routes/sitemap*.ts"
    ],
    "prPaths": [
      ".github/workflows/verify-local-mortgage-production.yml",
      "scripts/ci/verify-local-mortgage-pages.mjs",
      "scripts/data/validate-local-mortgage-seo.mjs",
      "src/components/calculators/LocalHomeAffordabilityPage.tsx",
      "src/components/calculators/LocalHomeInsurancePage.tsx",
      "src/components/calculators/LocalHomeownershipCostPage.tsx",
      "src/components/calculators/LocalMortgagePage.tsx",
      "src/components/calculators/OfficialMortgageCalculator.tsx",
      "src/data/local-home-affordability.ts",
      "src/data/local-mortgage.ts",
      "src/data/local-mortgage-page*.ts",
      "src/routes/texas-mortgage-calculator*.tsx",
      "src/routes/sitemap*.ts"
    ]
  },
  {
    "name": "insurance",
    "path": ".github/workflows/verify-local-home-insurance-production.yml",
    "oldPaths": [
      ".github/workflows/verify-local-home-insurance-production.yml",
      "scripts/ci/verify-local-home-insurance-pages.mjs",
      "scripts/data/validate-local-home-insurance-seo.mjs",
      "src/components/calculators/LocalHomeAffordabilityPage.tsx",
      "src/components/calculators/LocalHomeInsurancePage.tsx",
      "src/components/calculators/LocalHomeownershipCostPage.tsx",
      "src/data/local-home-affordability.ts",
      "src/data/local-home-insurance.ts",
      "src/data/local-home-insurance-page*.ts",
      "src/routes/texas-home-insurance-calculator*.tsx",
      "src/routes/sitemap*.ts"
    ],
    "prPaths": [
      ".github/workflows/verify-local-home-insurance-production.yml",
      "scripts/ci/verify-local-home-insurance-pages.mjs",
      "scripts/data/validate-local-home-insurance-seo.mjs",
      "src/components/calculators/LocalHomeAffordabilityPage.tsx",
      "src/components/calculators/LocalHomeInsurancePage.tsx",
      "src/components/calculators/LocalHomeownershipCostPage.tsx",
      "src/data/local-home-affordability.ts",
      "src/data/local-home-insurance.ts",
      "src/data/local-home-insurance-page*.ts",
      "src/routes/texas-home-insurance-calculator*.tsx",
      "src/routes/sitemap*.ts"
    ]
  }
];
const HEAD='a'.repeat(40), BASE='b'.repeat(40);
const plan=changedFiles=>({head:HEAD,baseline:BASE,changedFiles});
const marker=(source,expected,label)=>assert.equal(source.split('\n').filter(x=>x===expected).length,1,label);
function section(source,name){
  const lines=source.split('\n'),start=lines.findIndex(x=>x==='  '+name+':');
  assert.ok(start>=0,'Missing exact section '+name);
  const end=lines.findIndex((x,i)=>i>start&&(/^\S/.test(x)||/^  [A-Za-z_-]+:/.test(x)));
  return lines.slice(start,end<0?undefined:end).join('\n');
}
const pathList=s=>s.split('\n').map(x=>x.match(/^\s+- '([^']+)'$/)?.[1]).filter(Boolean);
function ordered(source,markers){
 let last=-1; for(const m of markers){const next=source.indexOf(m);assert.ok(next>last,'Missing/out-of-order '+m);last=next;}
}
export function assertFinancialPostsignContract({receivers,ordinary,selector,verifiers,priorPaths=FINANCIAL_PRIOR_PUSH_PATHS,selectScope=financialPostsignScope}){
 assert.deepEqual(priorPaths,Object.fromEntries(EXPECTED.map(x=>[x.name,x.oldPaths])),'Former push paths must be exact');
 const expectedFor=(p)=>Object.fromEntries(EXPECTED.map(x=>[x.name,x.oldPaths.some(y=>y.includes('*')?p.startsWith(y.split('*')[0])&&p.endsWith(y.split('*')[1])&&!p.slice(y.split('*')[0].length,p.length-y.split('*')[1].length).includes('/'):p===y)]));
 for(const item of EXPECTED)for(const pattern of item.oldPaths){
   const actual=pattern.replace('*','-scoped');
   assert.deepEqual(selectScope(plan([actual]),HEAD),expectedFor(actual),'Exact former path coverage '+actual);
 }
 for(const p of ['docs/financial.txt','src/routes/sitemap/a.ts','src/routes/sitemapX.tsx','src/data/local-mortgage-page/sub.ts','src/data/local-mortgage-extra.ts','.github/workflows/verify-other-financial.yml','scripts/data/validate-county-property-enrichment.mjs'])
   assert.deepEqual(selectScope(plan([p]),HEAD),expectedFor(p),'Unrelated/PR-only scope '+p);
 assert.deepEqual(selectScope(plan([]),HEAD),expectedFor(''));
 assert.throws(()=>selectScope(plan(['docs/x']),BASE));
 assert.throws(()=>selectScope(plan(['src/routes/../sitemap.xml.ts']),HEAD));
 assert.throws(()=>selectScope(plan(['docs/x','docs/x']),HEAD));
 const deployment=section(ordinary,'deploy');
 marker(deployment,'        run: node scripts/ci/financial-postsign-scope.mjs','Exact scope selector');
 ordered(deployment,['run: node scripts/ci/production-change-scope.mjs','id: financial_postsign_scope','name: Preserve production change plan']);
 for(const x of EXPECTED){
   const w=receivers[x.name],verify=verifiers[x.name],live=section(w,'verify-production');
   assert.deepEqual(pathList(section(w,'pull_request')),x.prPaths,'Existing PR path list altered '+x.name);
   assert.ok(!/^  push:/m.test(w)&&!/^  workflow_run:/m.test(w),'Independent push/fanout is not permitted');
   assert.equal(section(w,'workflow_dispatch').trim(),'workflow_dispatch:');
   const call=section(w,'workflow_call');
   for(const s of ['    inputs:','      protected_source_sha:','        type: string','        required: true'])marker(call,s,'Exact signed reusable input missing');
   const pre=w.slice(w.indexOf('jobs:'),w.indexOf('  verify-production:'));
   assert.ok(!/reader-postsign-worker|wait-for-protected-production|run: node scripts\/ci\/verify-/.test(pre),'PR source gate gained live work');
   marker(live,"    if: ${{ github.event_name != 'pull_request' }}",'No PR live');
   marker(live,"      POSTSIGN_REQUIRED: ${{ inputs.protected_source_sha != '' }}",'Signed mode selection');
   assert.ok(!/^\s+ref:/m.test(live),'No floating source checkout');
   marker(live,"        if: inputs.protected_source_sha == ''",'Manual waiter only');
   assert.equal(live.split('\n').filter(l=>l==="        if: inputs.protected_source_sha != ''").length,2);
   assert.equal(live.split('\n').filter(l=>l==='          POST_SIGN_SOURCE_SHA: ${{ inputs.protected_source_sha }}').length,2);
   marker(live,'          PRODUCTION_COMMIT_SHA: ${{ github.sha }}','Exact manual source');
   ordered(live,['reader-postsign-worker.mjs --bind','wait-for-protected-production.mjs','run: node scripts/ci/verify-','reader-postsign-worker.mjs --close']);
   assert.ok(verify.includes('parseReaderReceipt(process.env)')&&verify.includes('requireReaderWorker(signedReceipt,response.headers,response.url)')&&verify.includes('response.redirected||response.url!==url')&&verify.includes('if(error instanceof SignedReaderWorkerMismatch)throw error;'),'Signed response identity and fail-fast must hold');
   marker(deployment,'      financial_'+x.name+': ${{ steps.financial_postsign_scope.outputs.'+x.name+' }}','Output missing');
   const caller=section(ordinary,'verify-financial-'+x.name+'-postsign');
   marker(caller,'    needs: deploy','Must follow ordinary');
   marker(caller,"    if: ${{ needs.deploy.result == 'success' && github.ref == 'refs/heads/main' && needs.deploy.outputs.financial_"+x.name+" == 'true' }}",'Exact scope/ordinary success gate');
   marker(caller,'    uses: ./'+x.path,'Correct reusable receiver');
   marker(caller,'      protected_source_sha: ${{ github.sha }}','Exact triggering SHA');
   for(const permission of ['contents','actions','deployments','statuses'])marker(caller,'      '+permission+': read','Read-only scope');
   assert.ok(!/\bwrite\b/.test(caller),'Caller must be read-only');
 }
 assert.equal([...ordinary.matchAll(/^  verify-financial-[a-z]+-postsign:/gm)].length,4,'Exactly existing four moved live verifiers');
 for(const s of [" const result=financialPostsignScope(JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8')),process.env.GITHUB_SHA);"," assert.ok(process.env.GITHUB_OUTPUT);"," appendFileSync(process.env.GITHUB_OUTPUT,Object.entries(result).map(([k,v])=>k+'='+v+'\\n').join(''));"])marker(selector,s,'Exact ordinary plan/output provenance');
 return true;
}
