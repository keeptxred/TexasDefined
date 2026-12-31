import assert from "node:assert/strict";
export const HELD_READER_BROWSER_PROOF_FILE = "scripts/ci/held-history-reader-browser-proof.mjs";
export const HELD_READER_BROWSER_REGISTRATION = Object.freeze([
  "scripts/ci/held-history-reader-browser-proof.mjs",
  "scripts/ci/reader-seo-release-scope.mjs",
  "scripts/ci/verify-reader-seo-production.mjs",
  "scripts/ci/update-scan-policy.test.mjs"
]);
export const HELD_READER_BROWSER_COMBINED_REGISTRATION = Object.freeze([
  "scripts/ci/held-history-reader-browser-proof.mjs",
  "scripts/ci/reader-seo-release-scope.mjs",
  "scripts/ci/verify-reader-seo-production.mjs",
  "scripts/ci/update-scan-policy.test.mjs",
  "src/data/held-history-hero-evidence.ts",
  "src/data/queries.ts",
  "src/routes/article.$slug.tsx",
  "scripts/ci/verify-remote-evergreen-production.mjs",
  ".github/workflows/verify-remote-evergreen-production.yml",
  "scripts/ci/verify-held-history-hero-evidence.mjs",
  "scripts/ci/reader-postsign-contract.mjs"
]);
export const HELD_READER_KEYBOARD_REPAIR = Object.freeze([
  "scripts/ci/held-history-reader-browser-proof.mjs",
  "scripts/ci/update-scan-policy.test.mjs",
  "src/routes/__root.tsx"
]);
export const HELD_READER_KEYBOARD_CUMULATIVE = Object.freeze([...HELD_READER_BROWSER_COMBINED_REGISTRATION, "src/routes/__root.tsx"]);
export const HELD_READER_KEYBOARD_RECOVERY = Object.freeze([...HELD_READER_KEYBOARD_REPAIR,"scripts/ci/verify-prior-deploy-job-eligibility.mjs","scripts/ci/verify-prior-deploy-job-eligibility.test.mjs",".github/workflows/deploy-production.yml"]);
export const HELD_READER_KEYBOARD_RECOVERY_CUMULATIVE = Object.freeze([...HELD_READER_KEYBOARD_CUMULATIVE,"scripts/ci/verify-prior-deploy-job-eligibility.mjs","scripts/ci/verify-prior-deploy-job-eligibility.test.mjs",".github/workflows/deploy-production.yml"]);
export const HELD_READER_IMAGE_DELIVERY_REPAIR = Object.freeze([
  "scripts/ci/held-history-reader-browser-proof.mjs",
  "scripts/ci/update-scan-policy.test.mjs",
  "scripts/ci/verify-held-history-hero-evidence.mjs",
  "scripts/ci/verify-reader-seo-production.mjs",
  "src/data/held-history-hero-evidence.ts",
  "src/routes/article.$slug.tsx",
  "public/images/editorial/optimized/held-bowie-knife-640.webp",
  "public/images/editorial/optimized/held-bowie-knife-1200.webp",
  "public/images/editorial/optimized/held-audie-murphy-640.webp",
  "public/images/editorial/optimized/held-audie-murphy-1104.webp"
]);
export const HELD_READER_IMAGE_VARIANTS = Object.freeze({
  "/article/james-bowie-texas-alamo-life-legend": [
    {
      "path": "/images/editorial/optimized/held-bowie-knife-640.webp",
      "width": 640,
      "height": 918
    },
    {
      "path": "/images/editorial/optimized/held-bowie-knife-1200.webp",
      "width": 1200,
      "height": 1721
    }
  ],
  "/article/audie-murphy-texas-war-hero-actor": [
    {
      "path": "/images/editorial/optimized/held-audie-murphy-640.webp",
      "width": 640,
      "height": 928
    },
    {
      "path": "/images/editorial/optimized/held-audie-murphy-1104.webp",
      "width": 1104,
      "height": 1600
    }
  ]
});
export const HELD_READER_EXPECTED = Object.freeze({
  "/article/james-bowie-texas-alamo-life-legend": {
    "title": "James Bowie: Alamo Biography & Historical Evidence",
    "description": "Explore James Bowie’s life, land and slavery controversies, contested Alamo command and the two primary Travis letters that illuminate his final months.",
    "published": "2026-08-21T19:42:57.218423+00:00",
    "modified": "2026-12-30",
    "sourceUrls": [
      "https://www.tshaonline.org/handbook/entries/bowie-james",
      "https://www.thealamo.org/remember/james-bowie",
      "https://www.tsl.texas.gov/lobbyexhibits/homefortexashistory/artoftherevolution",
      "https://www.tsl.texas.gov/sites/default/files/public/tslac/exhibits/homefortexashistory/TravisltrFeb13_transcript.pdf",
      "https://www.tsl.texas.gov/treasures/republic/alamo/travis-full-text.html",
      "https://collections.briscoecenter.org/repositories/2/resources/2048"
    ],
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Bowie_knife%2C_blade_marked_G._Wostenholm_%26_Son%2C_Washington_Work%2C_I-XL%2C_the_real_IXL_knife%2C_The_Hunters_Companion_-_Lorenzo_de_Zavala_State_Archives_and_Library_Building_-_Austin%2C_Texas_-_DSC08363.jpg",
    "license": "https://creativecommons.org/publicdomain/zero/1.0/",
    "creator": "Daderot",
    "width": 1920,
    "height": 2754,
    "heading": "Read the evidence: two letters, eleven days apart",
    "related": "/article/william-barret-travis-alamo-commander"
  },
  "/article/audie-murphy-texas-war-hero-actor": {
    "title": "Audie Murphy: Texas WWII Hero, Soldier & Actor",
    "description": "Learn about Audie Murphy’s Texas childhood, Medal of Honor, conflicting birth-year and award accounts, film career and Greenville museum trail.",
    "published": "2026-08-21T19:44:35.340342+00:00",
    "modified": "2026-12-30",
    "sourceUrls": [
      "https://www.arlingtoncemetery.mil/Explore/Notable-Graves/Medal-of-Honor-Recipients/World-War-II-MoH-recipients/Audie-Murphy",
      "https://www.tshaonline.org/handbook/entries/murphy-audie-leon",
      "https://thc.texas.gov/blog/doris-dwight",
      "https://www.govinfo.gov/content/pkg/CREC-2024-01-11/html/CREC-2024-01-11-pt1-PgE26-4.htm",
      "https://cottonmuseum.com/visit/",
      "https://cottonmuseum.com/education/",
      "https://cottonmuseum.com/",
      "https://cottonmuseum.com/faq/"
    ],
    "sourcePage": "https://commons.wikimedia.org/wiki/File:Audie_Murphy.jpg",
    "license": "https://commons.wikimedia.org/wiki/File:Audie_Murphy.jpg#Licensing",
    "creator": "U.S. Army",
    "width": 1104,
    "height": 1600,
    "heading": "How to read three different accounts of Murphy’s service",
    "related": "/destination/audie-murphy-american-cotton-museum-greenville"
  }
});
export const HELD_READER_PATHS = Object.freeze(Object.keys(HELD_READER_EXPECTED));
export const isHeldReaderProof = path => Object.hasOwn(HELD_READER_EXPECTED,path);
const exactSet=(files,expected)=>files.length===expected.length&&new Set(files).size===files.length&&expected.every(p=>files.includes(p));
export function heldReaderScope(files){
  const registration=files.includes(HELD_READER_BROWSER_PROOF_FILE);
  if(registration&&!exactSet(files,HELD_READER_BROWSER_REGISTRATION)&&!exactSet(files,HELD_READER_BROWSER_COMBINED_REGISTRATION)&&!exactSet(files,HELD_READER_KEYBOARD_REPAIR)&&!exactSet(files,HELD_READER_KEYBOARD_CUMULATIVE)&&!exactSet(files,HELD_READER_KEYBOARD_RECOVERY)&&!exactSet(files,HELD_READER_KEYBOARD_RECOVERY_CUMULATIVE)&&!exactSet(files,HELD_READER_IMAGE_DELIVERY_REPAIR)) throw Error("Held-reader proof registration requires its exact four-path scope or the exact eleven-path metadata and contract combination or exact three-/twelve-path keyboard repair or exact ten-path rights-safe image delivery repair");
  return {registration,paths:registration||files.includes("src/data/held-history-hero-evidence.ts")?[...HELD_READER_PATHS]:[]};
}
export function heldReaderSpecs(path){
  assert.ok(isHeldReaderProof(path));return [1366,390].map(width=>({path,origin:"https://texasdefined.com",width}));
}
export function validateHeldReaderEvidence(path,d){
  const e=HELD_READER_EXPECTED[path];assert.ok(e);
  assert.ok(d.title.includes(e.title));assert.equal(d.description,e.description);
  assert.deepEqual(d.socialDescriptions,[e.description,e.description]);assert.deepEqual(d.socialTitles,[d.title,d.title]);
  assert.equal(d.ogWidth,String(e.width));assert.equal(d.ogHeight,String(e.height));
  assert.equal(d.main,1);assert.equal(d.h1,1);assert.equal(d.skipTarget,1);assert.equal(d.overflow,false);
  assert.equal(d.emptyMainControls,0);assert.equal(d.pageErrors.length,0);
  assert.ok(d.keyboardSkipFocused&&d.keyboardSkipReached,"Keyboard skip link must focus and reach the main reader");
  // The original image metadata stays exact; actual hero must be a pinned same-frame local size.
  const variants=HELD_READER_IMAGE_VARIANTS[path];
  assert.equal(d.heroAttrWidth,String(e.width));assert.equal(d.heroAttrHeight,String(e.height));assert.ok(d.heroAlt);
  const hero=new URL(d.heroCurrentSrc);
  assert.equal(hero.origin,"https://texasdefined.com");assert.equal(hero.search,"");assert.equal(hero.hash,"");
  const rendition=variants.find(x=>x.path===hero.pathname);assert.ok(rendition,"Exact local responsive hero required; a remote fallback is not a pass");
  assert.equal(d.heroSrcSet,variants.map(x=>`${x.path} ${x.width}w`).join(", "));
  assert.equal(d.heroSizes,"100vw");
  assert.ok(d.heroWidth>0&&d.heroHeight>0&&Math.abs(d.heroWidth/d.heroHeight-rendition.width/rendition.height)<.004,"Natural image must preserve full-frame aspect ratio");
  assert.equal(d.published,e.published);assert.equal(d.modified,e.modified);
  assert.ok(e.sourceUrls.every(u=>d.hrefs.includes(u)));assert.ok(d.hrefs.includes(e.sourcePage)&&d.hrefs.includes(e.license)&&d.hrefs.includes(e.related));
  assert.ok(d.headings.includes(e.heading));assert.ok(d.headings.includes("Sources and further reading"));
  assert.ok(["Article","WebPage","BreadcrumbList","ImageObject"].every(t=>d.schemaTypes.includes(t)));
  const image=d.image;assert.equal(image.width,e.width);assert.equal(image.height,e.height);assert.equal(image.license,e.license);assert.equal(image.acquireLicensePage,e.sourcePage);assert.equal(image.creator?.name,e.creator);
  assert.deepEqual(d.robots,["noindex, follow, max-image-preview:large","noindex, follow, max-image-preview:large"]);
}
