import assert from 'node:assert/strict';
import {readFileSync,appendFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const sha=/^[0-9a-f]{40}$/;
export const FISHING_SCOPE=Object.freeze({
  "lakes": [
    "src/components/fishing/FishingLakesDirectory.tsx",
    "src/components/fishing/FishingLakeDecisionGuide.tsx",
    "src/routes/fishing.lakes.tsx",
    "src/lazy/fishing-compare.tsx",
    "src/data/fishing/lake-directory-advisories.json",
    "src/data/fishing/lake-directory-answers.ts",
    "src/data/fishing/fixtures.ts",
    "src/data/fishing/slugs.ts",
    "scripts/ci/verify-fishing-lakes-directory-browser.mjs",
    "scripts/ci/wait-for-fishing-access-protected-production.mjs",
    "scripts/ci/fishing-access-deployment-source.mjs",
    "scripts/ci/fishing-access-deployment-source.test.mjs",
    "scripts/ci/fishing-worker-witness.mjs",
    ".github/workflows/verify-fishing-lakes-directory-browser.yml",
    ".github/workflows/deploy-production.yml",
    "scripts/ci/fishing-postsign-scope.mjs"
  ],
  "access": [
    "src/data/fishing/curated-access-sites.json",
    "src/data/fishing/statewide-lake-network.ts",
    "src/data/fishing/reused-statewide-access.ts",
    "src/data/fishing/access-kind.ts",
    "src/data/fishing/curated-inventory.ts",
    "src/components/fishing/FishingAccessDirectory.tsx",
    "src/data/fishing/access-directory-data.server.ts",
    "src/routes/fishing.access.tsx",
    "src/routes/fishing.tsx",
    "src/components/fishing/FishingHub.tsx",
    "scripts/ci/verify-fishing-access-browser.mjs",
    "scripts/ci/wait-for-fishing-access-protected-production.mjs",
    "scripts/ci/fishing-access-deployment-source.mjs",
    "scripts/ci/fishing-access-deployment-source.test.mjs",
    "scripts/ci/fishing-worker-witness.mjs",
    ".github/workflows/verify-fishing-access-browser.yml",
    "scripts/ci/fishing-postsign-scope.mjs"
  ]
});
export function fishingPostsignScope(plan,head){
 assert.match(head,sha);assert.equal(plan?.head,head);
 assert.ok(plan.baseline===null||typeof plan.baseline==='string'&&sha.test(plan.baseline),'Missing or invalid signed baseline');
 assert.ok(Array.isArray(plan.changedFiles)&&plan.changedFiles.every(x=>typeof x==='string'&&x.length>0&&!x.startsWith('/')&&!x.includes('\\')&&!x.split('/').some(p=>p==='.'||p==='..'||p==='')),'Invalid production change paths');
 assert.equal(new Set(plan.changedFiles).size,plan.changedFiles.length);
 return Object.fromEntries(Object.entries(FISHING_SCOPE).map(([kind,paths])=>[kind,plan.changedFiles.some(path=>paths.includes(path))]));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=fishingPostsignScope(JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8')),process.env.GITHUB_SHA);
 assert.ok(process.env.GITHUB_OUTPUT);
 appendFileSync(process.env.GITHUB_OUTPUT,'lakes='+result.lakes+'\naccess='+result.access+'\n');
 console.log('Exact fishing post-signing scope '+JSON.stringify(result));
}
