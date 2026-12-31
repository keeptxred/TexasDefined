import assert from 'node:assert/strict';
import { readFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const sha=/^[0-9a-f]{40}$/;
export const PRIOR_PUSH_PATHS=Object.freeze({
  "river": [
    "src/data/river-authority-relations.ts",
    "src/data/fixtures/texas-river-authority-remaining.ts",
    "src/data/fixtures/texas-river-authority-extensions.ts",
    "src/data/fixtures/texas-river-recreation-guides.ts",
    "src/components/content/TexasRiversAuthorityHub.tsx",
    "src/components/content/CountyGuideSections.tsx",
    "src/components/editorial/TexasRiverValleysLandscapePage.tsx",
    "src/components/fishing/FishingHub.tsx",
    "src/routes/article.$slug.tsx",
    "src/routes/destination.$slug.tsx",
    "src/data/fixtures/texas-explained-river-profiles-remaining.ts",
    "src/data/fixtures/texas-explained-river-profiles-remaining-stubs.ts",
    "scripts/ci/verify-live-river-authority.mjs",
    ".github/workflows/verify-live-river-authority.yml"
  ],
  "newmans": [
    "scripts/ci/verify-newmans-castle-browser.mjs",
    ".github/workflows/verify-newmans-castle-browser.yml",
    "src/data/fixtures/newmans-castle-bellville-texas.ts",
    "src/data/fixtures/lazy-newest-evergreen.ts",
    "public/images/newmans-castle-bellville-2013-1600.webp",
    "src/routes/article.$slug.tsx",
    "src/data/image-rights.ts",
    "src/styles.css"
  ],
  "evergreen": [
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
  ]
});
const shared=Object.freeze(["scripts/ci/reader-postsign-scope.mjs","scripts/ci/reader-postsign-worker.mjs","scripts/ci/reader-postsign.test.mjs"]);
export function readerPostsignScope(plan,head){
 assert.match(head,sha);assert.equal(plan?.head,head);
 assert.ok(plan.baseline===null||typeof plan.baseline==='string'&&sha.test(plan.baseline),'Invalid signed baseline');
 assert.ok(Array.isArray(plan.changedFiles)&&plan.changedFiles.every(p=>typeof p==='string'&&p.length>0&&!p.startsWith('/')&&!p.includes('\\')&&!p.split('/').some(x=>x==='.'||x==='..'||x==='')),'Invalid production change paths');
 assert.equal(new Set(plan.changedFiles).size,plan.changedFiles.length);
 const matches=(path,pattern)=>pattern==='src/routes/sitemap*.ts'?/^src\/routes\/sitemap[^/]*\.ts$/.test(path):path===pattern;
 return Object.fromEntries(Object.entries(PRIOR_PUSH_PATHS).map(([kind,paths])=>[kind,plan.changedFiles.some(p=>[...paths,...shared].some(x=>matches(p,x)))]));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const result=readerPostsignScope(JSON.parse(readFileSync('.artifacts/production-change-plan.json','utf8')),process.env.GITHUB_SHA);
 assert.ok(process.env.GITHUB_OUTPUT);
 appendFileSync(process.env.GITHUB_OUTPUT,Object.entries(result).map(([k,v])=>k+'='+v+'\n').join(''));
 console.log('Exact signed reader scope '+JSON.stringify(result));
}
