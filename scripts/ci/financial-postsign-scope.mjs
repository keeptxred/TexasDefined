import assert from 'node:assert/strict';
import { readFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const sha=/^[a-f0-9]{40}$/;
export const FINANCIAL_PRIOR_PUSH_PATHS=Object.freeze({
  "housing": [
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
  "priority": [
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
  "mortgage": [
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
  "insurance": [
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
});
function matches(path,pattern){
  if(!pattern.includes('*'))return path===pattern;
  // Each exact former filter has only a single-segment star; never cross '/'.
  const escaped=pattern.split('*').map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('[^/]*');
  return new RegExp('^'+escaped+'$').test(path);
}
export function financialPostsignScope(plan,head){
 assert.match(head,sha);assert.equal(plan?.head,head);
 assert.ok(plan.baseline===null||typeof plan.baseline==='string'&&sha.test(plan.baseline),'Invalid signed baseline');
 assert.ok(Array.isArray(plan.changedFiles)&&plan.changedFiles.every(p=>typeof p==='string'&&p.length>0&&!p.startsWith('/')&&!p.includes('\\')&&!p.split('/').some(x=>x==='.'||x==='..'||x==='')),'Invalid production change paths');
 assert.equal(new Set(plan.changedFiles).size,plan.changedFiles.length);
 return Object.fromEntries(Object.entries(FINANCIAL_PRIOR_PUSH_PATHS).map(([kind,paths])=>[kind,plan.changedFiles.some(p=>paths.some(x=>matches(p,x)))]));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=financialPostsignScope(JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8')),process.env.GITHUB_SHA);
 assert.ok(process.env.GITHUB_OUTPUT);
 appendFileSync(process.env.GITHUB_OUTPUT,Object.entries(result).map(([k,v])=>k+'='+v+'\n').join(''));
 console.log('Exact signed financial reader scope '+JSON.stringify(result));
}
