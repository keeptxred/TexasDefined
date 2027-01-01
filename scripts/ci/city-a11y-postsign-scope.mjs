import assert from 'node:assert/strict';
import { readFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { requireReaderWorker, SignedReaderWorkerMismatch } from './reader-postsign-worker.mjs';
const sha=/^[0-9a-f]{40}$/;
// Exact prior path-filtered push list plus this selector and its own tests.
export const CITY_A11Y_PATHS=Object.freeze([
  "scripts/ci/audit-city-authority-a11y-links.mjs",
  ".github/workflows/audit-city-authority-a11y-links.yml",
  "src/components/layout/Footer.tsx",
  "src/components/monetization/CityPassCalloutContent.tsx",
  "src/components/content/EntityDepthSections.tsx",
  "src/data/city-authority-profiles.ts",
  "src/data/city-authority-index.ts",
  "src/data/city-metro-authority.ts",
  "src/data/city-industry-paths.ts",
  "src/data/city-social-images.ts",
  "src/data/texas-places.ts",
  "src/data/citypass.ts",
  "public/city-experience-affiliate.js",
  "scripts/ci/city-a11y-postsign-scope.mjs",
  "scripts/ci/city-a11y-postsign.test.mjs"
]);
export function cityA11yScope(plan,head){
  assert.match(head,sha);assert.equal(plan?.head,head);
  assert.ok(plan.baseline===null||typeof plan.baseline==='string'&&sha.test(plan.baseline),'Invalid signed baseline');
  assert.ok(Array.isArray(plan.changedFiles)&&plan.changedFiles.every(p=>typeof p==='string'&&p.length>0&&!p.startsWith('/')&&!p.includes('\\')&&!p.split('/').some(x=>x==='.'||x==='..'||x==='')),'Invalid production change paths');
  assert.equal(new Set(plan.changedFiles).size,plan.changedFiles.length);
  return plan.changedFiles.some(path=>CITY_A11Y_PATHS.includes(path));
}
export function requireSignedCityDocument(receipt,requestedUrl,responseUrl,headers){
  if(!receipt)return null;
  if(!/^https:\/\/texasdefined\.com\/city\/[a-z0-9-]+$/.test(requestedUrl)||responseUrl!==requestedUrl)throw new SignedReaderWorkerMismatch('Unexpected city document redirect or origin.');
  return requireReaderWorker(receipt,headers,responseUrl);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=cityA11yScope(JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8')),process.env.GITHUB_SHA);
  assert.ok(process.env.GITHUB_OUTPUT);
  appendFileSync(process.env.GITHUB_OUTPUT,'city_a11y='+String(result)+'\n');
  console.log('Exact signed city accessibility scope '+String(result));
}
