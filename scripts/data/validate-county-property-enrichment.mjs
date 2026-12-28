import fs from 'node:fs';

const snapshotPath = 'src/data/property/county-property-enrichment.generated.ts';
const snapshot = fs.readFileSync(snapshotPath, 'utf8');
const additionalSnapshot = fs.readFileSync('src/data/property/county-property-supplement.server.ts', 'utf8');
const allSnapshots = snapshot + '\n' + additionalSnapshot;
const localVerification = fs.readFileSync('src/data/property/county-property-local-verification.ts', 'utf8');
const dataset = fs.readFileSync('src/data/property/county-property-data.ts', 'utf8');
const schema = fs.readFileSync('src/data/property/county-property-schema.ts', 'utf8');
const sync = fs.readFileSync('scripts/data/sync-county-property-data.mjs', 'utf8');
const directoryRoute = fs.readFileSync('src/routes/property-tax.counties.tsx', 'utf8');
const refreshWorkflow = fs.readFileSync('.github/workflows/sync-county-property-data.yml', 'utf8');
const validateWorkflow = fs.readFileSync('.github/workflows/validate.yml', 'utf8');
const premergeRunner = fs.readFileSync('scripts/ci/run-premerge-validation.mjs', 'utf8');
const validationSuite = fs.readFileSync('scripts/ci/run-validation-suite.mjs', 'utf8');
const failures = [];

const countyTemplate = fs.readFileSync('src/components/property/CountyPropertyTaxTemplate.tsx', 'utf8');
for (const countySlug of ['lubbock', 'rockwall', 'taylor', 'throckmorton', 'van-zandt']) {
  if (!countyTemplate.includes("'" + countySlug + "'")) {
    failures.push('County tax office collection exception missing: ' + countySlug);
  }
}
for (const requiredText of [
  'assessorDoesNotCollectPropertyTaxes',
  'does not collect property taxes',
  'the actual collecting unit on your property-tax statement',
  'The appraisal district may collect some or all local property taxes',
]) {
  if (!countyTemplate.includes(requiredText)) {
    failures.push('County payment guidance must preserve verified non-collection disclaimer: ' + requiredText);
  }
}
if (countyTemplate.includes('The appraisal district does not collect the tax bill.')) {
  failures.push('False blanket statement that appraisal districts never collect property taxes');
}

const sourceCodec = fs.readFileSync('scripts/data/county-property-snapshot-codec.mjs', 'utf8');
if (!sourceCodec.includes('export function preserveSourcedCountyLinks(') ||
    !sourceCodec.includes('preserveSourcedCountyLinks(next[county.slug], enrichment)') ||
    !sync.includes('isAmbiguousCountyWithdrawal(merged[result.county.slug], result)') ||
    !sourceCodec.includes('export function isAmbiguousCountyWithdrawal(') ||
    !sourceCodec.includes('export function applyQuarantinedCountyRefresh(') ||
    !sourceCodec.includes("['propertySearchUrl','paymentUrl']") ||
    !sourceCodec.includes("sourceUrls: [...new Set(")) {
  failures.push('Official county contact refresh must preserve only source-proven, fresh same-office search/payment links.');
}

const officeLinkGate = fs.readFileSync('scripts/data/county-office-link-normalization.mjs', 'utf8');
for (const feature of [
  'export function normalizeVerifiedCountyOfficeUrl(',
  'userlockedout|accessdenied',
  "url.searchParams.delete('time')",
]) {
  if (!officeLinkGate.includes(feature)) failures.push('Official county office HTTPS link quarantine missing '+feature);
}
for (const feature of [
  "normalizeVerifiedCountyOfficeUrl(url.toString())",
  "normalizeVerifiedCountyOfficeUrl(resolved.toString())",
]) {
  if (!sync.includes(feature)) failures.push('County office importer bypasses verified HTTPS destination safety: '+feature);
}
if (!refreshWorkflow.includes('scripts/data/county-office-link-normalization.test.mjs')) {
  failures.push('County source workflow must execute office link safety unit tests before opening generated PRs');
}

if (!sourceCodec.includes('if (previouslyCurrent) return true;') ||
    !sourceCodec.includes('return !confirmedStale;')) {
  failures.push('Previously source-current county contacts must never be deleted solely on contradictory later source dates');
}
const SOURCE_MAX_AGE_DAYS = 730;
const LOCAL_VERIFICATION_MAX_AGE_DAYS = 400;

for (const feature of [
  'COUNTY_PROPERTY_ENRICHMENT',
  'sourceUpdatedAt: { appraisalDistrict: string; taxOffice: string };',
  'https://comptroller.texas.gov/taxes/property-tax/county-directory/',
  'appraisalDistrictUrl:',
  'taxOfficeUrl:',
]) {
  if (!snapshot.includes(feature)) failures.push(`County property snapshot missing ${feature}`);
}

for (const feature of [
  "import { COUNTY_PROPERTY_ENRICHMENT }",
  "import { COUNTY_PROPERTY_LOCAL_VERIFICATION }",
  'const enrichment = COUNTY_PROPERTY_ENRICHMENT[county.slug]',
  'const localVerification = COUNTY_PROPERTY_LOCAL_VERIFICATION[county.slug]',
  'enrichment ? enrichment.appraisalDistrict : {}',
  'enrichment ? enrichment.taxOffice : {}',
  'enrichment ? enrichment.links : {}',
  'localVerification?.appraisalDistrict',
  'localVerification?.taxOffice',
  'localVerification?.links',
  'localVerification?.lastVerifiedAt ?? enrichment?.lastVerifiedAt ?? null',
  '...(enrichment?.sourceUrls ?? [])',
  '...(localVerification?.sourceUrls ?? [])',
]) {
  if (!dataset.includes(feature)) failures.push(`County property dataset merge missing ${feature}`);
}

for (const feature of [
  'COUNTY_PROPERTY_LOCAL_VERIFICATION',
  'Hand-verified local property-tax records',
  'current local government sources independently confirm',
  "polk:",
  "mason:",
  "haskell:",
  "lastVerifiedAt: '2026-08-25'",
  'https://polkcad.org',
  'https://masoncad.org',
  'https://www.haskellcad.com',
]) {
  if (!localVerification.includes(feature)) failures.push(`County property local verification overlay missing ${feature}`);
}

const localVerificationDates = [...localVerification.matchAll(/lastVerifiedAt:\s*['"](\d{4}-\d{2}-\d{2})['"]/g)].map((match) => match[1]);
if (localVerificationDates.length < 3) failures.push('Local verification overlay must retain verification dates for Polk, Mason, and Haskell.');
for (const value of localVerificationDates) {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) failures.push(`Local verification overlay contains invalid verification date: ${value}`);
  else {
    const ageMs = Date.now() - timestamp;
    if (ageMs < 0) failures.push(`Local verification overlay contains future verification date: ${value}`);
    else if (ageMs > LOCAL_VERIFICATION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000) failures.push(`Local verification overlay contains stale verification older than ${LOCAL_VERIFICATION_MAX_AGE_DAYS} days: ${value}`);
  }
}

for (const slug of ['polk', 'mason', 'haskell']) {
  const record = new RegExp(`\\b${slug}:\\s*\\{([\\s\\S]*?)(?=\\n  [a-z0-9-]+:\\s*\\{|\\n};)`).exec(localVerification)?.[1] ?? '';
  const urls = [...record.matchAll(/https:\/\/[^'"\s,]+/g)].map((match) => match[0].replace(/[}\]]+$/, ''));
  const distinctLocalSources = new Set(urls.filter((url) => !url.includes('comptroller.texas.gov')));
  if (distinctLocalSources.size < 2) failures.push(`${slug}: local verification must retain at least two distinct non-Comptroller property-tax sources.`);
}

for (const feature of [
  'COUNTY_PROPERTY_VERIFICATION_MAX_AGE_DAYS',
  'hasFreshCountyPropertyVerification',
  'new Set([',
  'localPropertySources.size >= 2',
]) {
  if (!schema.includes(feature)) failures.push(`County property index gate missing ${feature}`);
}

for (const feature of [
  "const DIRECTORY_URL = 'https://comptroller.texas.gov/taxes/property-tax/county-directory/'",
  'if (counties.length !== 254)',
  'SOURCE_MAX_AGE_DAYS = 730',
  'MIN_RETAINED_RATIO = 0.75',
  'const previousCount = Object.keys(merged).length',
  'nextCount < Math.floor(previousCount * MIN_RETAINED_RATIO)',
  'Refusing statewide county-property refresh that would shrink verified coverage',
  'parseCountyPage',
  'const ambiguousSlugs = new Set(ambiguousWithdrawals.map(result => result.county.slug))',
  'Prior records and their verification dates were preserved, not reverified.',
  'appraisal.websiteUrl',
  'taxOffice.websiteUrl',
  'isFreshSourceDate(appraisal.lastUpdated)',
  'isFreshSourceDate(taxOffice.lastUpdated)',
  'sourceUpdatedAt:',
  'appraisalDistrict: appraisalUpdated',
  'taxOffice: taxUpdated',
  'applyQuarantinedCountyRefresh(merged, results, ambiguousSlugs)',
  'lastVerifiedAt: sourceChecked',
  'sourceUrls: [sourceUrl, appraisal.websiteUrl, taxOffice.websiteUrl]',
]) {
  if (!sync.includes(feature)) failures.push(`County property sync safety contract missing ${feature}`);
}

for (const feature of [
  'const verifiedPropertyCounties = COUNTY_PROPERTY_RECORDS.filter(isCountyPropertyIndexReady)',
  'const verifiedPropertySlugs = new Set(verifiedPropertyCounties.map((county) => county.slug))',
  'numberOfItems: verifiedPropertyCounties.length',
  'itemListElement: verifiedPropertyCounties.map',
  'verifiedPropertySlugs.has(county.slug)',
  '? <Link to="/property-tax/county/$county"',
  ': <Link to="/county/$slug"',
  'to="/county/$slug"',
  'Verified county property-tax guides',
  'Counties without a local property-tax guide link to the main county guide',
]) {
  if (!directoryRoute.includes(feature)) failures.push(`County property directory crawl-demand protection missing ${feature}`);
}
if (directoryRoute.includes('numberOfItems: TEXAS_COUNTIES.length')) failures.push('County property directory must not advertise all 254 placeholder property-tax pages in ItemList schema.');
if (directoryRoute.includes('itemListElement: TEXAS_COUNTIES.map')) failures.push('County property directory must not emit URL-bearing schema for all 254 placeholder property-tax pages.');
if (directoryRoute.includes('{TEXAS_COUNTIES.map((county) => <Link to="/property-tax/county/$county"')) failures.push('County property directory must not unconditionally link every Texas county to a property-tax placeholder.');

for (const feature of [
  'workflow_dispatch:',
  'schedule:',
  "cron: '37 11 * * 1'",
  'permissions:',
  'contents: write',
  'pull-requests: write',
  'concurrency:',
  'group: texasdefined-county-property-sync',
  'cancel-in-progress: false',
  'node scripts/data/sync-county-property-data.mjs',
  'node --test scripts/data/county-property-snapshot-codec.test.mjs',
  'node scripts/data/validate-county-property-enrichment.mjs',
  'node scripts/data/validate-generated-page-quality.mjs',
  'node scripts/data/validate-entity-template-quality.mjs',
  'node scripts/data/validate-indexation-quality.mjs',
  'node scripts/data/validate-crawl-demand.mjs',
  'node scripts/data/validate-freshness-signals.mjs',
  'node scripts/data/validate-sitemap-routes.mjs',
  '.github/workflows/sync-county-property-data.yml',
  'GH_TOKEN: ${{ github.token }}',
  'base_sha="$(git rev-parse main)"',
  'gh api -X POST "repos/${GITHUB_REPOSITORY}/git/refs"',
  '-f ref="refs/heads/$branch" -f sha="$base_sha" >/dev/null',
  'git checkout -b "$branch"',
  'gh pr create',
  "--base main",
]) {
  if (!refreshWorkflow.includes(feature)) failures.push(`County property refresh workflow missing safety feature ${feature}`);
}
if (/git\s+push\s+origin\s+main(?:\s|$)/m.test(refreshWorkflow)) failures.push('County property refresh workflow must never push generated source changes directly to main.');
if (/gh\s+pr\s+merge/m.test(refreshWorkflow)) failures.push('County property refresh workflow must not auto-merge externally refreshed data.');

// The trusted finisher may auto-merge only source-scoped, non-destructive
// official county contacts after complete canonical protected validation.
const countyFinisher = fs.readFileSync('.github/workflows/finish-county-property-refresh.yml', 'utf8');
for (const feature of [
  'workflow_run:',
  'workflows: [Refresh county property data]',
  "paths: ['.github/workflows/finish-county-property-refresh.yml']",
  'head_repository.full_name',
  'branch="automation/county-property-refresh-$run_id"',
  "'github-actions[bot]'",
  'git diff --name-only',
  'git rebase origin/main',
  'Automated refresh cannot delete source-backed county contacts',
  "['propertySearchUrl','paymentUrl']",
  'node --test scripts/data/county-property-snapshot-codec.test.mjs',
  'node scripts/data/validate-county-property-enrichment.mjs',
  'dispatch-validate-branch.sh "$branch" validate.yml',
  'dispatch-validate-branch.sh "$branch" merge-gate.yml',
  'git merge-base --is-ancestor origin/main',
  'git show "$trusted_main:scripts/ci/generated-ordinary-release-fence.mjs"',
  'gh pr merge "$url" --repo "$REPOSITORY" --disable-auto',
  'gh pr merge "$url" --repo "$REPOSITORY" --merge --match-head-commit "$validated_sha"',
  'Protected county merge not complete; no queued auto-merge',
  'node scripts/ci/handoff-county-protected-production.mjs --produce',
]) {
  if (!countyFinisher.includes(feature)) failures.push('County finisher missing protected zero-loss feature '+feature);
}
if (!/defer_if_ordinary_reserved\s*\n\s*gh pr merge "\$url" --repo "\$REPOSITORY" --merge --match-head-commit "\$validated_sha"\s*\n\s*\[\[ "\$\(gh api "repos\/\$REPOSITORY\/pulls\/\$number" --jq '\.merged'\)" == true \]\]/.test(countyFinisher) ||
    /^\s*gh pr merge[^\n]*\s--auto(?:\s|$)/m.test(countyFinisher)) {
  failures.push('County finisher must recheck the ordinary release fence immediately before the exact-head direct merge, prove merged state, and never queue auto-merge.');
}
if (!refreshWorkflow.includes("'.github/workflows/finish-county-property-refresh.yml'")) {
  failures.push('County finisher changes must trigger a fresh official source-run');
}

const legacyStandaloneProtection = validateWorkflow.includes('Validate county property enrichment') && validateWorkflow.includes('node scripts/data/validate-county-property-enrichment.mjs');
const centralizedProtection = validateWorkflow.includes('node scripts/ci/run-premerge-validation.mjs')
  && premergeRunner.includes("'scripts/ci/run-validation-suite.mjs', 'full'")
  && validationSuite.includes("'county-property-enrichment'")
  && validationSuite.includes("'scripts/data/validate-county-property-enrichment.mjs'");
if (!legacyStandaloneProtection && !centralizedProtection) {
  failures.push('Main validation must permanently run county property enrichment protection either as its legacy named step or through the canonical pre-merge validation contract.');
}

if (/lastVerifiedAt:\s*['"]?\s*['"]?\s*,/.test(snapshot)) failures.push('Snapshot contains an empty verification date.');
if (/websiteUrl:\s*['"]http:\/\//.test(snapshot)) failures.push('Snapshot contains an insecure office website URL.');

const recordMatches = [...allSnapshots.matchAll(/^  (?:(?:["']([a-z0-9-]+)["'])|([a-z0-9-]+)):\s*\{/gm)];
const recordSlugs = recordMatches.map((match) => match[1] || match[2]).filter(Boolean);
if (recordSlugs.length === 0) failures.push('Snapshot must contain at least one verified county record.');
if (recordSlugs.length > 254) failures.push(`Snapshot contains ${recordSlugs.length} county records; maximum is 254.`);
if (new Set(recordSlugs).size !== recordSlugs.length) failures.push('Snapshot contains duplicate top-level county slugs.');

const comptrollerPages = [...allSnapshots.matchAll(/https:\/\/comptroller\.texas\.gov\/taxes\/property-tax\/county-directory\/([a-z0-9-]+)\.php/g)].map((match) => match[1]);
const uniqueComptrollerPages = new Set(comptrollerPages);
if (uniqueComptrollerPages.size < recordSlugs.length) failures.push('Every snapshot county must retain its own county-specific Comptroller source URL.');

const verificationDates = [...allSnapshots.matchAll(/lastVerifiedAt:\s*['"](\d{4}-\d{2}-\d{2})['"]/g)].map((match) => match[1]);
if (verificationDates.length < recordSlugs.length) failures.push('Every snapshot county must have a verification date.');
for (const value of verificationDates) {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) failures.push(`Snapshot contains invalid verification date: ${value}`);
  else if (timestamp > Date.now() + 24 * 60 * 60 * 1000) failures.push(`Snapshot contains a future verification date: ${value}`);
}

const upstreamFreshness = [...allSnapshots.matchAll(/sourceUpdatedAt:\s*\{\s*appraisalDistrict:\s*['"](\d{4}-\d{2}-\d{2})['"],\s*taxOffice:\s*['"](\d{4}-\d{2}-\d{2})['"]\s*\}/g)];
if (upstreamFreshness.length < recordSlugs.length) failures.push('Every snapshot county must persist both upstream office update dates.');
for (const match of upstreamFreshness) {
  for (const value of [match[1], match[2]]) {
    const timestamp = Date.parse(value);
    if (Number.isNaN(timestamp)) {
      failures.push(`Snapshot contains invalid upstream office update date: ${value}`);
      continue;
    }
    const ageMs = Date.now() - timestamp;
    if (ageMs < 0) failures.push(`Snapshot contains a future upstream office update date: ${value}`);
    else if (ageMs > SOURCE_MAX_AGE_DAYS * 24 * 60 * 60 * 1000) failures.push(`Snapshot contains stale upstream office data older than ${SOURCE_MAX_AGE_DAYS} days: ${value}`);
  }
}

if (failures.length) {
  console.error('County property enrichment validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`County property enrichment validation passed: ${recordSlugs.length} generated county records remain upstream-freshness-gated; current local verification overlays are independently freshness/source-count protected; catastrophic-shrink, stale-source withdrawal, crawl-demand filtering, indexability gating, CI protection and reviewable refresh PR behavior remain intact.`);
