import { appendFileSync, writeFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const summaryPath = process.env.GITHUB_STEP_SUMMARY;
const failures = [];
const results = [];

function appendSummary(text) {
  if (summaryPath) appendFileSync(summaryPath, text);
}

function runCheck({ classification, label, command, args = [], dependsOnBuild = false }, buildPassed) {
  if (dependsOnBuild && !buildPassed) {
    results.push({ status: 'SKIP', classification, label, durationSeconds: '0.0' });
    console.warn(`::warning title=${classification} skipped::${label} skipped because the production build failed.`);
    return false;
  }

  const started = Date.now();
  console.log(`::group::[${classification}] ${label}`);
  console.log(`$ ${command} ${args.join(' ')}`);
  const result = spawnSync(command, args, {
    cwd: process.cwd(),
    env: process.env,
    stdio: 'inherit',
    shell: false,
  });
  console.log('::endgroup::');

  const durationSeconds = ((Date.now() - started) / 1000).toFixed(1);
  const ok = !result.error && result.status === 0;
  results.push({ status: ok ? 'PASS' : 'FAIL', classification, label, durationSeconds });

  if (!ok) {
    const detail = result.error ? result.error.message : `exit code ${result.status ?? 'unknown'}`;
    const renderedCommand = `${command} ${args.join(' ')}`.trim();
    failures.push({ classification, label, command: renderedCommand, detail });
    console.error(`::error title=${classification} failure::${label} failed (${detail}). Command: ${renderedCommand}`);
  }

  return ok;
}


// This exact one-off draft can collect local diagnostic evidence but can never
// satisfy the protected merge gate. No other branch or push follows this path.
const localConchoDraftBranch='ops/flyover-concho-local-repro-20270101';
if(process.env.GITHUB_HEAD_REF===localConchoDraftBranch||process.env.GITHUB_REF_NAME===localConchoDraftBranch){
  const event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
  const {draftAllowed,diagnosticEnvironment}=await import('./diagnose-concho-local-unmount.mjs');
  if(!draftAllowed(process.env,event))throw Error('Local Concho reproduction is draft-only; never merge this branch');
  const env=diagnosticEnvironment(process.env);
  const unit=spawnSync('node',['--test','scripts/ci/diagnose-concho-local-unmount.test.mjs'],{env,stdio:'inherit',shell:false});
  let diagnosticStatus='not-run';
  if(!unit.error&&unit.status===0){
    // No live SSR or other ordinary checks for this explicitly non-promotable
    // diagnostic. No external interface or default route from compilation on.
    const args=['--signal=TERM','--kill-after=5s','240s','unshare','--user','--map-root-user','--net','bash','-c',"set -euo pipefail; ip link set lo up; export TD_LOCAL_NETNS=\"$(readlink /proc/self/ns/net)\"; source_root=\"$PWD\"; home_dir=\"$(mktemp -d /tmp/td-concho-draft-XXXXXX)\"; export HOME=\"$home_dir\"; export TMPDIR=\"$HOME\"; cleanup(){ rm -rf -- \"$home_dir\"; }; trap cleanup EXIT; mkdir \"$HOME/build\"; if git ls-files --stage | awk '$1==\"120000\"||$1==\"160000\"{found=1} END{exit !found}'; then echo \"Tracked symlink or gitlink prevents isolated checkout\"; exit 1; fi; git ls-files -z | tar --exclude=\".env\" --exclude=\".env.local\" --exclude=\".env.production\" --exclude=\".env.production.local\" --exclude=\".dev.vars\" --exclude=\".dev.vars.*\" --null -T - -cf - | tar -xf - -C \"$HOME/build\"; ln -s \"$source_root/node_modules\" \"$HOME/build/node_modules\"; cd \"$HOME/build\"; node scripts/ci/diagnose-concho-local-unmount.mjs --verify-isolation; npm run build; node scripts/ci/diagnose-concho-local-unmount.mjs"];
    const result=spawnSync('timeout',args,{env,stdio:'inherit',shell:false});
    diagnosticStatus=result.error?result.error.message:'exit '+result.status;
  }
  writeFileSync('premerge-validation-report.json',JSON.stringify({diagnosticOnly:true,passed:false,neverPromote:true,unitStatus:unit.status,diagnosticStatus},null,2));
  console.error('Draft-only local diagnostic completed or blocked; this branch cannot receive a required merge-gate pass. Review local diagnostic evidence only.');
  process.exit(1);
}

const prebuildChecks = [
  ['PROPERTY/CITY-TAX', 'Validate official city rate dataset, calculation, CSV and filter contracts', 'node', ['--experimental-strip-types', '--test', 'scripts/data/city-tax-rates.test.mjs']],
  ['CONTENT/HOME-GARDEN-HUB', 'Verify source review scope, irrigation example and exact licensed hub image', 'node', ['--experimental-strip-types', 'scripts/data/validate-home-garden-hub.mjs']],
  ['BRYAN/AUTHORITY', 'Verify Bryan city, county and organizer-confirmed events', 'node', ['--test', 'scripts/data/validate-bryan-authority.test.mjs']],
  ['SSR/DATES', 'Prevent browser timezone hydration mismatch for destination review dates', 'node', ['--test', 'scripts/ci/editorial-review-date.test.mjs']],
  ['AUSTIN/AUTHORITY', 'Validate Austin visitor facts, original editorial depth, image rights, sources and canonical contracts', 'node', ['scripts/ci/verify-austin-authority-batch.mjs']],
  ['AUSTIN/AUTHORITY', 'Validate Mount Bonnell visitor facts, geology, rights and canonical contracts', 'node', ['scripts/ci/verify-mount-bonnell.mjs']],
  ['AUSTIN/PERFORMANCE', 'Require exact approved Austin resolver parity and zero remote requests', 'node', ['scripts/data/validate-austin-reviewed-runtime.mjs']],
  ['AUSTIN/SOURCES', 'Preserve every official source outcome, including access restrictions', 'node', ['--test', 'scripts/ci/austin-source-watch.test.mjs']],
  ['HOTEL/AUTHORITY', 'Preserve separate Hotel Paso del Norte schema and editorial contract', 'node', ['scripts/data/validate-hotel-paso-del-norte-authority.mjs']],

  ['CONTENT/DAVIS-HILL', 'Verify fail-closed future-park status and recurring review contract', 'node', ['scripts/data/monitor-davis-hill-sources.mjs', '--self-test']],
  ['CONTENT/TEXAS-INDUSTRIES-LABOR', 'Validate dated source-backed Texas industry labor trend comparison and monthly drift gate', 'node', ['scripts/data/validate-texas-industries-job-market.mjs']],
  ['CONTENT/QUESTION-GUIDES', 'Verify researched Texas career and nature guides, site URLs and sourcing', 'node', ['scripts/data/validate-texas-question-guides.mjs']],
  ['SEO/CANONICAL/PARTNER', 'Keep partner inquiry query canonical and remove duplicate alias parameters without losing form attribution', 'node', ['scripts/data/validate-gsc-indexation-remediation.mjs']],
  ['SEO/DISTINCTNESS', 'Syntax-check bounded live 42-pair SSR validator', 'node', ['--check', 'scripts/ci/verify-42-page-pairs-production.mjs']],
  ['SEO/DISTINCTNESS', 'Verify all 42 sports and fishing page pairs keep distinct editorial content and canonicals', 'node', ['scripts/data/validate-page-pair-distinctness.mjs']],
  ['SEO/DISTINCTNESS', 'Prevent generic lake/source repetition across all nine fishing technique guides', 'node', ['--experimental-strip-types', '--test', 'scripts/data/validate-fishing-technique-selection.test.mjs']],
  ['FISHING/IMAGE-RIGHTS', 'Verify governed fishing image sources, exact local asset bytes and attribution', 'node', ['scripts/data/validate-fishing-image-library.mjs']],
  ['HOMEPAGE/FRESHNESS', 'Reject stale, unverified or duplicated homepage event picks', 'node', ['--experimental-strip-types', '--test', 'scripts/data/homepage-events.test.mjs']],
  ['HOMEPAGE/EDITORIAL', 'Keep published homepage editorial diversity and prevent repeated cards', 'node', ['--experimental-strip-types', '--test', 'scripts/data/homepage-editorial.test.mjs']],
  ['HOMEPAGE/READTIME', 'Keep lightweight homepage reading estimate in parity with full USS Lexington article', 'node', ['--experimental-strip-types', '--test', 'scripts/data/homepage-reading-time.test.mjs']],
  ['HOMEPAGE/DISCOVERY-READTIME', 'Verify all limited discovery card times from canonical article bodies', 'node', ['--experimental-strip-types', '--test', 'scripts/data/discovery-reading-time.test.mjs']],

  ['HOMEPAGE/LIVE', 'Fail on cached old HTML, wrong canonical or missing editorial link in mocked public responses', 'node', ['--test', 'scripts/ci/verify-homepage-fresh-production.test.mjs']],
  ['SSR/COUNTY-SOURCES', 'Bound optional county reads and protect recovery after source transport failures', 'node', ['--experimental-strip-types', '--test', 'scripts/ci/county-profile-source.test.mjs']],
  ['CI/WORKER-LEDGER', 'Require exact readback instead of duplicate verified Worker deployment writes', 'node', ['--test', 'scripts/ci/verified-worker-ledger.test.mjs']],
  ['CI/RELEASE-TRANSPORT', 'Keep fishing and playoff production probes strictly bounded under transient HTTP failures', 'node', ['--test', 'scripts/ci/fetch-live-html-with-retry.test.mjs']],
  ['HOMEPAGE/FIELD', 'Keep URL field, origin-only and lab performance evidence distinct', 'node', ['--test', 'scripts/ci/audit-homepage-vitals.test.mjs']],
  ['HOMEPAGE/SEO', 'Keep evergreen entry navigation, canonical schema and homepage event selection', 'node', ['scripts/data/validate-homepage-seo.mjs']],
  ['SEO/BING/RENDERED', 'Validate crawler-visible title budgets and image ALT semantics without sitewide requests', 'node', ['--test', 'scripts/seo/rendered-bing-seo.test.mjs']],
  ['SEO/BING/SHOP', 'Keep product title search snippets concise and preserve complete product names elsewhere', 'node', ['--experimental-strip-types', '--test', 'scripts/seo/shop-product-search-title.test.mjs']],
  ['SEO/BING/FOOTBALL', 'Keep Bing staged-school discovery separate from Google indexability', 'node', ['scripts/ci/validate-bing-football-sitemap-policy.mjs']],
  ['SEO/BING/FOOTBALL', 'Syntax-check bounded production Bing supplemental sitemap acceptance', 'node', ['--check', 'scripts/ci/verify-bing-football-sitemap-production.mjs']],
  ['SEO/BING/FOOTBALL', 'Verify exact staged football XML membership and held exceptions', 'node', ['--test', 'scripts/ci/football-b039-bing-membership.test.mjs']],
  ['VENUE/MSR/CHROME-SOURCE', 'Keep two real MSR responsive viewports, licensed photo and fail-closed bounded mobile transport retry', 'node', ['scripts/ci/verify-msr-houston-browser-source.mjs']],
  ['FOOTBALL/DIRECTORY', 'Validate UIL directory URLs, reciprocal links and canonical/indexing guards', 'python3', ['scripts/ci/validate_football_directory_navigation.py']],
  ['FOOTBALL/B017/FIFTH-FIVE', 'Verify fifth cohort sourced UIL/campus six-man and district facts', 'node', ['scripts/ci/verify-football-b017-fifth-five-source.mjs']],
  ['FOOTBALL/B017/FOURTH-FIVE', 'Verify five individual fourth-group campus guides and counties', 'node', ['scripts/ci/verify-football-b017-fourth-five-source.mjs']],
  ['FOOTBALL/B017/THIRD-FIVE', 'Verify third five distinct campus county and school source guides', 'node', ['scripts/ci/verify-football-b017-third-five-source.mjs']],
  ['FOOTBALL/B017/SECOND-FIVE', 'Verify five additional school-specific guides and exact source-only registry status', 'node', ['scripts/ci/verify-football-b017-second-five-source.mjs']],
  ['FOOTBALL/B018/CHROME-WORKFLOW', 'Require signed 25-school Batch018 production Chrome workflow invariants', 'node', ['scripts/ci/verify-football-b018-chrome-workflow-source.mjs']],
  ['FOOTBALL/B018/CHROME-SYNTAX', 'Syntax-check future signed Batch018 75-viewports and 25-county production acceptance', 'node', ['--check', 'scripts/ci/verify-football-b018-production.mjs']],
  ['FOOTBALL/B018/ALL-25-WIRING', 'Require 25 separately authored school guides and all five bidirectional campus county cohorts', 'node', ['scripts/ci/verify-football-b018-25-source-wiring.mjs']],
  ['FOOTBALL/B019/CHROME-WORKFLOW', 'Require signed 25-school Batch019 live Chrome workflow invariants', 'node', ['scripts/ci/verify-football-b019-chrome-workflow-source.mjs']],
  ['FOOTBALL/B019/CHROME-SYNTAX', 'Syntax-check Batch019 real Chrome acceptance', 'node', ['--check', 'scripts/ci/verify-football-b019-production.mjs']],
  ['FOOTBALL/B019/ALL-25-WIRING', 'Validate all 25 source guides, refresh coverage and historical certificates', 'node', ['scripts/ci/verify-football-b019-25-source-wiring.mjs']],
  ['FOOTBALL/B019/FIFTH-FIVE-SOURCE', 'Verify final five Batch019 school guides and reciprocal county links', 'node', ['scripts/ci/verify-football-b019-fifth-five-source.mjs']],
  ['FOOTBALL/B019/FOURTH-FIVE-SOURCE', 'Verify fourth five Batch019 school guides and reciprocal county links', 'node', ['scripts/ci/verify-football-b019-fourth-five-source.mjs']],
  ['FOOTBALL/B019/THIRD-FIVE-SOURCE', 'Verify third five Batch019 school guides and reciprocal county links', 'node', ['scripts/ci/verify-football-b019-third-five-source.mjs']],
  ['FOOTBALL/B019/SECOND-FIVE-SOURCE', 'Verify second five Batch019 independent school guides and reciprocal campus counties', 'node', ['scripts/ci/verify-football-b019-second-five-source.mjs']],
  ['FOOTBALL/B019/FIRST-FIVE-SOURCE', 'Verify first five Batch019 independent school guides and reciprocal campus counties', 'node', ['scripts/ci/verify-football-b019-first-five-source.mjs']],
  ['FOOTBALL/B018/FIFTH-FIVE-SOURCE', 'Validate five sourced Fort Bend fifth-cohort school guides and county links', 'node', ['scripts/ci/verify-football-b018-fifth-five-source.mjs']],
  ['FOOTBALL/B018/FOURTH-FIVE-SOURCE', 'Validate five sourced Forsan and Fort Bend UIL/TAPPS programs with reciprocal county links', 'node', ['scripts/ci/verify-football-b018-fourth-five-source.mjs']],
  ['FOOTBALL/B018/THIRD-FIVE-SOURCE', 'Verify source-backed Floresville through Forney SSR and reciprocal county links', 'node', ['scripts/ci/verify-football-b018-third-five-source.mjs']],
  ['FOOTBALL/B018/FARWELL-SOURCE', 'Verify official Farwell school and neutral-site playoff facts without registry promotion', 'node', ['scripts/ci/verify-football-b018-farwell-source.mjs']],
  ['FOOTBALL/B018/FABENS', 'Verify source-backed Fabens guide, SSR and reciprocal county links without production promotion', 'node', ['scripts/ci/verify-football-b018-fabens-source.mjs']],
  ['FOOTBALL/B017/FIRST-FIVE', 'Verify five distinct official-source Batch017 football guides and reciprocal county links without Chrome promotion', 'node', ['scripts/ci/verify-football-b017-first-five-source.mjs']],
  ['FOOTBALL/B015', 'Validate first three Batch015 school guides, canonical SSR and reciprocal county links without promotion', 'node', ['scripts/ci/verify-football-b015-first-three-source.mjs']],
  ['FOOTBALL/B015/SECOND-FIVE', 'Validate next five school guides, distinct campuses and verified reciprocal county links', 'node', ['scripts/ci/verify-football-b015-second-five-source.mjs']],
  ['FOOTBALL/B015/THIRD-FIVE', 'Validate third five school guides and exact SSR allowlist without premature certification', 'node', ['scripts/ci/verify-football-b015-third-five-source.mjs']],
  ['FOOTBALL/B015/CHROME', 'Syntax-check bounded 25-school signed production Chrome evidence verifier', 'node', ['--check', 'scripts/ci/verify-football-b015-production.mjs']],
  ['COMMERCE/CJ', 'Syntax-check bounded first-party CJ production verification', 'node', ['--check', 'scripts/ci/verify-cj-account-production.mjs']],
  ['COMMERCE/CJ', 'Verify account-specific CJ creatives, exact destinations, stable SIDs and expired relationship fallback', 'node', ['--test', 'scripts/data/cj-account-links.test.mjs']],
  ['COMMERCE/CJ/PRIVATE', 'Verify signed GitHub OIDC, bounded CJ commissions, correction deltas and exact source SID', 'node', ['--experimental-strip-types', '--test', 'src/lib/github-oidc-jwt.server.test.ts', 'src/lib/cj-account-reconciliation.test.ts']],
  ['COMMERCE/CJ/PRIVATE', 'Reject public CJ tokens, unprotected webhooks or incomplete provider snapshots', 'node', ['scripts/data/validate-cj-private-sync.mjs']],
  ['CONTENT/GOVERNANCE', 'Reject internal workflow language from public narratives', 'node', ['scripts/data/validate-reader-facing-copy.mjs']],
  ['SPORTS/TRAVEL', 'Verify pro-team home-game filtering, major updates and distinct weekend guides', 'node', ['--experimental-strip-types', '--test', 'src/data/pro-teams.test.mjs']],
  ['DATA/BLS', 'Validate fail-closed scheduled BLS table parser and release freshness rules', 'node', ['--test', 'scripts/data/refresh-texas-metro-payrolls.test.mjs']],
  ['DATA/CENSUS/COUNTIES', 'Verify complete Census Texas county release and annual rollover rules', 'node', ['--test', 'scripts/data/refresh-texas-county-growth.test.mjs']],
  ['DATA/CENSUS/COUNTIES', 'Verify all 254 county snapshot values, provenance and server-only distribution', 'node', ['scripts/data/validate-texas-county-growth.mjs']],
  ['DATA/TDI', 'Validate official TDI homeowners premium and coverage source parser and guarded publication', 'node', ['--test', 'scripts/data/refresh-tdi-homeowners-current.test.mjs']],
  ['CONTENT/VISITOR-FACTS', 'Scan curated visitor answers for malformed provenance, duplicate labels and expiration', 'node', ['scripts/data/validate-destination-visitor-fact-catalog.mjs']],
  ['CONTENT/VISITOR-FACTS', 'Verify source-dated practical visitor facts, conditional rendering and stale-claim suppression', 'node', ['--experimental-strip-types', '--test', 'src/data/destination-visitor-facts.test.ts']],
  ['CONTENT/VISITOR-FACTS', 'Verify operator source-monitor coverage for all three reviewed attraction guides', 'node', ['--test', 'scripts/data/authority/monitor-operator-sources.test.mjs']],
  ['HISTORY/THREE-AUTHORITY', 'Validate Capitol LBJ and San Jose source and canonical authority contracts', 'node', ['scripts/data/validate-three-heritage-destination-authority.mjs']],
  ['HISTORY/CAMINO-REAL', 'Verify factual accuracy, primary sources, indexability and SSR map for El Camino Real', 'node', ['--test', 'scripts/ci/camino-real-factcheck.test.mjs']],
  ['WATERPARK/AUTHORITY', 'Validate source-linked Texas water parks and statewide routing coverage', 'node', ['scripts/data/validate-water-parks-authority.mjs']],
  ['FOOTBALL/BROWSER', 'Syntax-check playoff mobile production acceptance', 'node', ['--check', 'scripts/ci/verify-football-playoffs-browser.mjs']],
  ['SEO/IMAGE-RIGHTS/PRODUCTION', 'Validate six-URL image licensing production contract and bounded smoke', 'node', ['--test', 'scripts/ci/gsc-image-rights-production.test.mjs']],
  ['SEO/IMAGE-RIGHTS/PRODUCTION', 'Verify bounded fourteen-image live audit contract', 'node', ['--test', 'scripts/seo/verify-gsc-image-rights-delivery.test.mjs']],
  ['CONTENT/IMAGES', 'Verify source-verified hero image rights, proxy identity and ImageObject bindings', 'node', ['--experimental-strip-types', '--test', 'src/data/image-rights.test.ts']],
  ['CONTENT/IMAGES', 'Syntax-check official state-park photo resolver', 'node', ['--check', 'scripts/data/sync-state-park-hero-assets.mjs']],
  ['COMMERCE/PRIVACY', 'Verify receipt Google Customer Reviews payload boundaries', 'node', ['--experimental-strip-types', '--test', 'scripts/data/google-customer-reviews.test.mjs']],
  ['FOOTBALL/SEO', 'Reject slug-specific football SEO title overrides of researched editorial copy', 'node', ['scripts/ci/validate-football-authored-seo.mjs']],
  ['FOOTBALL/AUBREY/SCORES', 'Validate two-source Aubrey final identity, ledger immutability and conflict safeguards', 'node', ['--test', 'scripts/ci/test-aubrey-verified-results.mjs']],
  ['FOOTBALL/REVENUE', 'Verify sourced game-night action layer, sponsor hold and approved fan affiliate', 'node', ['--test', 'scripts/data/validate-football-game-night.test.mjs', 'scripts/data/validate-football-fan-affiliate.test.mjs']],
  ['CONTENT/AUTHORITY', 'Verify source-backed Harmony Eagles Batch006 and historic Batch005 evidence', 'node', ['scripts/data/validate-football-batch006-harmony.mjs']],
  ['CI/DEPLOYMENT', 'Syntax-check Harmony desktop/mobile production verifier', 'node', ['--check', 'scripts/ci/verify-football-batch006-harmony-production.mjs']],
  ['NEWS/PUBLICATION', 'Reject stale and non-authority sources in guarded TexasDefined auto-news pipeline', 'node', ['--test', 'scripts/news/texasdefined-queue-freshness.test.mjs', 'scripts/news/texasdefined-institutional-evidence-hydration.test.mjs', 'scripts/news/texasdefined-authority-review.test.mjs', 'scripts/news/texasdefined-published-article-proof.test.mjs', 'scripts/news/texasdefined-live-destination-catalog.test.mjs']],
  ['CI/COST', 'Verify update scan scope, retired triggers and shared page fetches', 'node', ['--test', 'scripts/ci/update-scan-policy.test.mjs']],
  ['CI/COST', 'Scope Batch004 live GIS/Chrome audit to true Batch004 changes; fail closed', 'node', ['scripts/ci/should-run-football-b004.test.mjs']],
  ['CI/COST', 'Protect all six remaining local audit migrations and authority reporting', 'node', ['--test', 'scripts/ci/local-audit-migrations.test.mjs', 'scripts/ci/authority-master-issue.test.mjs']],
  ['CI/COST', 'Protect local-only full-site crawls and request budgets', 'node', ['--test', 'scripts/ci/local-audit-fetch.test.mjs']],
  ['SEO/EXPLORE/FREDERICKSBURG', 'Verify fail-closed canonical sitemap fallback and diagnostic codes', 'node', ['scripts/ci/verify-fredericksburg-sitemap-fallback-source.mjs']],
  ['SEO/LINKS', 'Distinguish HTTP errors from failed transport without relaxing strict link audit', 'node', ['--test', 'scripts/ci/internal-link-failure-diagnostics.test.mjs']],
  ['SEO/LINKS', 'Ensure every Texas-vs-state comparison receives regional peer links', 'node', ['--experimental-strip-types', '--test', 'scripts/data/texas-vs-related-states.test.mjs']],
  ['COMMERCE/CHECKOUT', 'Verify Texas Defined shipping terms and safe handoff correlation', 'node', ['--experimental-strip-types', '--test', 'scripts/data/validate-shop-checkout-shipping.test.mjs']],
  ['COMMERCE/VARIANTS', 'Keep apparel sizes descending and colors consistent without changing Printify IDs', 'node', ['--experimental-strip-types', '--test', 'scripts/ci/shop-variant-order.test.mjs']],
  ['DEPLOY/RECOVERY', 'Test Cloudflare Git-build API transient retries and fail-closed behavior', 'node', ['--test', 'scripts/ci/wait-for-cloudflare-git-build.test.mjs']],
  ['COMMERCE/SEO', 'Verify accurate Merchant delivery and variant photo signals', 'node', ['--experimental-strip-types', '--test', 'scripts/data/merchant-quality-signals.test.mjs']],
  ['COMMERCE/SEO', 'Ensure all published shop products appear in one canonical sitemap with pagination and resilient Merchant feed', 'node', ['scripts/data/validate-active-shop-sitemap.mjs']],
  ['SEO/CTR', 'Protect readable truncated meta descriptions', 'node', ['--experimental-strip-types','--test','src/lib/seo-snippet-trim.test.ts']],
  ['SEO/READER', 'Guard scoped complete search descriptions and one shared reader landmark', 'node', ['--experimental-strip-types', '--test', 'scripts/data/scoped-reader-seo.test.mjs']],
  ['SEO/HELD-HISTORY-PERFORMANCE', 'Verify exact held article enrichment parity and opaque title contrast', 'node', ['--experimental-strip-types', 'scripts/ci/verify-held-history-reader-performance.mjs']],
  ['SEO/CTR', 'Detect stale edition claims in finished major-event snippets', 'node', ['--test', 'scripts/ci/expired-event-snippet.test.mjs']],
  ['SEO/CTR', 'Guard expiration of year-specific event search snippets', 'node', ['--experimental-strip-types', '--test', 'src/data/event-snippet-lifecycle.test.ts']],
  ['SEO/SITEMAP', 'Reject escaped and literal route-template tokens in crawlable paths', 'node', ['--experimental-strip-types', '--test', 'src/lib/public-route-tokens.test.ts']],
  ['SEO/SITEMAP', 'Verify canonical editorial pages and public Network terms are governed by sitemap quality gates', 'node', ['scripts/data/validate-editorial-sitemap-parity.mjs']],
  ['CONTENT/AUTHORITY', 'Preserve San Augustine five-page source, indexability and historic photo contracts', 'node', ['--import', 'tsx', '--test', 'src/data/__tests__/san-augustine-authority.test.ts']],
  ['CONTENT/AUTHORITY', 'Validate true historic photo subjects and closed-original visit policies', 'node', ['scripts/data/validate-historic-sites.mjs']],
  ['SEO/SITEMAP', 'Syntax-check historic photo production verifier', 'node', ['--check', 'scripts/ci/verify-historic-photo-indexability-production.mjs']],
  ['FOOTBALL/AUTHORITY', 'Syntax-check Batch 005 live browser verifier', 'node', ['--check', 'scripts/ci/verify-football-batch-005-production.mjs']],
  ['DEPLOY/ASSETS', 'Test hashed JS and CSS continuity instrumentation', 'node', ['--test', 'scripts/ci/probe-asset-version-continuity.test.mjs']],
  ['RUNTIME/RECOVERY', 'Ensure one-shot stale lazy-module recovery before hydration', 'node', ['--experimental-strip-types', '--test', 'scripts/ci/stale-chunk-recovery.test.mjs']],
  ['DEPLOY/CHUNK-RETENTION', 'Protect bounded old hashed JS/CSS inclusion and cross-release integrity', 'node', ['--test', 'scripts/ci/retain-critical-hashed-assets.test.mjs']],
  ['PERF/RELATIONSHIP-PAYLOAD', 'Preserve destination and event card, ticket and schema parity without unused editorial or provider payloads', 'node', ['--import', 'tsx', '--test', 'src/data/__tests__/destination-relationship-payload.test.ts', 'src/data/__tests__/event-landing-payload.test.ts', 'src/data/__tests__/palestine-museum-network-policy.test.ts', 'src/data/__tests__/county-historic-site-payload.test.ts']],
  ['PERF/AUSTIN-RELATED-COLD-PATH', 'Require exact four-guide relationship projection and source-asset identity without eager statewide catalog', 'node', ['scripts/data/validate-austin-relationship-projection.mjs']],
  ['PERF/DESTINATION-PLANNER-LINKS', 'Project exact destination planner link cards on the server, preserve public parity', 'node', ['scripts/data/validate-destination-planner-payload.mjs']],
  ['PERF/ROUTE-SEARCH', 'Preserve search validation and defer newsletter schema until signup', 'node', ['--experimental-strip-types', '--test', 'src/lib/route-search-validation.test.ts']],
  ['PERF/PUBLIC-HTML-CACHE', 'Version-scoped anonymous document cache and fail-open safety', 'node', ['--experimental-strip-types', '--test', 'src/lib/scoped-public-html-cache.test.ts']],
  ['PROPERTY-TAX/AUTHORITY', 'Validate scoped 25-unit adopted local-rate cohort, source conflicts and calculator isolation', 'node', ['scripts/data/validate-tax-unit-authority-cohort.mjs']],
  ['PROPERTY-TAX/AUTHORITY', 'Detect local adopted-rate source drift without automated data substitution', 'python3', ['scripts/data/monitor-tax-unit-authority-cohort.py', '--self-test']],
  ['PROPERTY-TAX/AUTHORITY', 'Syntax-check bounded 25-unit canonical and Worker SSR acceptance', 'node', ['--check', 'scripts/ci/verify-tax-unit-authority-cohort-production.mjs']],
  ['PROPERTY-TAX/AUTHORITY', 'Render all 25 source-backed local authority sections and enforce conflict/staleness withholding', 'node', ['scripts/data/validate-tax-unit-authority-render.mjs']],
  ['SEO/ASSET-CACHE', 'Keep property-tax and football SSR HTML fresh across hashed asset deployments', 'node', ['--experimental-strip-types', '--test', 'src/lib/hashed-asset-document-cache-policy.test.ts']],
  ['DEPLOY/ASSETS', 'Prevent current and cross-release JS/CSS false-positive acceptance', 'node', ['--test', 'scripts/ci/verify-referenced-assets-production.test.mjs', 'scripts/ci/verify-active-worker-asset-bridge.test.mjs']],
  ['CI/DEPLOYMENT', 'Keep financial production page retries bounded and fail-closed', 'node', ['--test', 'scripts/ci/fetch-financial-production-html.test.mjs']],
  ['SEO/SITEMAP', 'Ensure swimming authority uses bundled server content and all canonical sitemap rules', 'node', ['scripts/data/validate-swimming-authority-ssr.mjs']],
  ['CONTENT/AUTHORITY', 'Prevent duplicate THC landmark images and lost indexable Holland Hotel page', 'node', ['scripts/data/validate-thc-landmark-authority-batch05.mjs']],
  ['SEO/SITEMAP', 'Syntax-check THC landmark production sitemap verifier', 'node', ['--check', 'scripts/ci/verify-thc-landmark-sitemap-production.mjs']],
  ['RAILROAD/AUTHORITY', 'Validate Texas State Railroad sources and reciprocal links', 'node', ['scripts/data/validate-texas-state-railroad-authority.mjs']],
  ['RAILROAD/BROWSER', 'Validate exact licensed responsive image delivery and reject unreviewed candidates', 'node', ['--test', 'scripts/ci/railroad-reviewed-delivery.test.mjs']],
  ['MUSEUM/AUTHORITY', 'Validate museum visitor research, references, new museum requirements and reciprocal links', 'node', ['scripts/data/validate-museum-authority.mjs']],
  ['VAN/AUTHORITY', 'Verify Van guide reciprocity, archival distinction and disclosed synthetic illustration provenance', 'node', ['scripts/data/verify-van-authority.mjs']],
  ['CONTENT/VERNON', 'Validate Vernon city authority, source attribution and reciprocal links', 'node', ['scripts/data/verify-vernon-authority.mjs']],
  ['CONTENT/RUSK-SYRUP', 'Protect Rusk County Syrup Capital, concluded 2026 festival, museum photo rights, sitemap and reciprocal links', 'node', ['scripts/data/validate-rusk-syrup-heritage.mjs']],
  ['SOFTBALL/PUBLISH', 'Reject thin or unapproved UIL softball team pages', 'npm', ['run', 'softball:authority:validate']],
  ['NETWORK/TERMS', 'Validate customer terms, content responsibility and recurring billing acceptance', 'node', ['scripts/data/validate-network-customer-terms.mjs']],
  ['NETWORK/RELEASE', 'Validate Network security and unpublished release guards', 'node', ['scripts/data/validate-network-release-guards.mjs']],
  ['NETWORK/MIGRATIONS', 'Validate applied Supabase Network migration history', 'node', ['scripts/data/validate-network-migration-parity.mjs']],
  ['NETWORK/ADMIN', 'Verify dedicated Network administrator key', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-admin-access.test.mjs']],
  ['NETWORK/EMAIL', 'Verify disabled Office 365 email templates', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-notification-templates.test.mjs']],
  ['NETWORK/EMAIL', 'Verify Graph claim preflight, uncertain sends and no automatic redelivery', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-notification-claim-plan.test.mjs']],
  ['NETWORK/EMAIL', 'Verify bounded default-off Graph dispatch worker and manual recovery decisions', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-notification-dispatch-worker.test.mjs']],
  ['NETWORK/EMAIL', 'Verify hard-disabled mailbox-scoped Graph HTTP transport and envelope safety', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-notification-graph-transport.test.mjs']],
  ['NETWORK/HOSTED-STAGING', 'Verify hosted staging read-only check refuses production and proves two-owner isolation', 'node', ['--test', 'scripts/data/network-hosted-stage-readonly.test.mjs']],
  ['NETWORK/OPERATIONS', 'Verify Network health inventory only executes aggregate SELECT statements', 'node', ['--test', 'scripts/data/network-operations-readonly.test.mjs']],
  ['NETWORK/PUBLIC-INDEX', 'Verify only editorially published profiles are searchable after directory launch', 'node', ['--test', 'scripts/data/network-public-indexing.test.mjs']],
  ['NETWORK/INTAKE', 'Test hard actual-byte cap for streamed application uploads', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-intake-limits.test.mjs']],
  ['NETWORK/INTAKE', 'Verify interrupted media cleanup preserves uncertain application evidence and prevents orphaned private media', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-intake-cleanup.test.mjs']],
  ['NETWORK/MEDIA', 'Test immutable approved public-image copies and safe same-byte replay', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-published-media.test.mjs']],
  ['NETWORK/MEDIA', 'Reject foreign, malicious and unbounded draft image references before signing', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-revision-media.test.mjs']],
  ['NETWORK/MEDIA', 'Verify draft DELETE no-op, cleanup postconditions and owner identity state hygiene', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-owner-draft-cleanup.test.mjs']],
  ['BILLING/SHARED', 'Validate unified TexasDefined customer and invoice architecture', 'node', ['scripts/data/validate-shared-billing.mjs']],
  ['NETWORK/BILLING', 'Verify case-insensitive but exact confirmed owner billing email and bindings', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-owner-email.test.mjs']],
  ['NETWORK/BILLING', 'Verify small actual-byte bound on Checkout and billing JSON', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-billing-json.test.mjs']],
  ['NETWORK/BILLING', 'Test Stripe webhook authentication and checkout launch gate', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-stripe-security.test.mjs']],
  ['NETWORK/BILLING', 'Reject foreign subscription rebinding and revoke only previously bound Plus price changes', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-stripe-entitlement-boundary.test.mjs']],
  ['NETWORK/BILLING', 'Require Stripe billing portal session to match owning customer, runtime mode and return host', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-stripe-portal-binding.test.mjs']],
  ['NETWORK/BILLING', 'Verify Stripe staging mode is isolated from live credentials, prices and website origin', 'node', ['--experimental-strip-types', '--test', 'scripts/data/network-stripe-isolated-mode.test.mjs']],
  ['CALCULATOR/PLATFORM', 'Validate calculator math and shared architecture', 'node', ['--experimental-strip-types', 'scripts/data/validate-calculator-platform.ts']],
  ['EVENT/MARKETPLACE/FOUNDATION', 'Verify reusable Group Events marketplace relationships, eligibility and data integrity', 'node', ['--experimental-strip-types', '--test', 'src/data/group-event-marketplace-foundation.test.ts']],
  ['EVENT/MARKETPLACE/MIGRATIONS', 'Guard additive Group Events schema, private RLS and controlled tags', 'node', ['--experimental-strip-types', 'scripts/data/validate-group-events-marketplace-foundation.mjs']],
  ['EVENT/MARKETPLACE/HOUSTON-BUILD2', 'Validate Houston Build 2 source review, deduplication and separate venue/activity capacity', 'node', ['--experimental-strip-types', '--test', 'src/data/group-events-houston-build2.test.ts']],
  ['EVENT/MARKETPLACE/HOUSTON-SEED', 'Verify source-controlled Houston experience seed matches typed evidence and has no fabricated prices or locations', 'node', ['--experimental-strip-types', 'scripts/data/validate-group-events-houston-build2-seed.mjs']],
  ['EVENT/CORPORATE', 'Validate corporate-event source directory, category guides, and SEO breadcrumbs', 'node', ['--experimental-strip-types', 'scripts/data/validate-corporate-events.mjs']],
  ['EVENT/CORPORATE/PAGINATION', 'Require scalable accessible venue result paging independent of shortlist', 'node', ['--experimental-strip-types', 'scripts/data/validate-corporate-event-pagination.mjs']],
  ['EVENT/CORPORATE/DEPLOY', 'Verify changed corporate marketplace production selection and GET-only SSR acceptance', 'node', ['scripts/ci/validate-corporate-event-production-smoke.mjs']],
  ['EVENT/CORPORATE/GEO', 'Protect source-verified and privacy-safe ZIP-radius prerequisites', 'node', ['--experimental-strip-types', 'scripts/data/validate-corporate-event-verified-proximity.mjs']],
  ['EVENT/CORPORATE/GEO-RESEARCH', 'Quarantine Census address-range interpolations pending actual venue premises verification', 'node', ['scripts/data/research-corporate-event-geocodes.test.mjs']],
  ['EVENT/CORPORATE/CENSUS-ZCTA', 'Reject unsupported and out-of-state ZIP representative points before research review', 'node', ['scripts/data/validate-corporate-event-census-zcta-review.mjs']],
  ['EVENT/CORPORATE/INTEGRATIONS', 'Enforce fail-closed quote/booking/payment adapter readiness', 'node', ['--experimental-strip-types', 'scripts/data/validate-corporate-event-integrations.mjs']],
  ['EVENT/CORPORATE/OFFERS', 'Enforce verified approved partner host, dated offer and sponsored disclosures', 'node', ['scripts/data/validate-corporate-event-offers.mjs']],
  ['EVENT/CORPORATE/OFFER-DATES', 'Require Texas-local active offer window', 'node', ['--experimental-strip-types', 'scripts/data/validate-corporate-event-offer-local-date.mjs']],
  ['EVENT/CORPORATE/OFFER-ATTRIBUTION', 'Protect aggregate approved partner offer click and no PII attribution', 'node', ['scripts/data/validate-corporate-offer-attribution.mjs']],
  ['EVENT/CORPORATE/BROWSER', 'Enforce GET-only real Chrome mobile/tablet/desktop acceptance contract', 'node', ['scripts/ci/validate-corporate-event-responsive-production.mjs']],
  ['EVENT/CORPORATE/CLIENT-PII', 'Test built-client privacy scanner with synthetic data', 'node', ['--test', 'scripts/ci/validate-corporate-client-privacy.test.mjs']],
  ['EVENT/CORPORATE/CONSENT', 'Require irreversible verified organizer consent withdrawal', 'node', ['scripts/data/validate-corporate-event-consent-withdrawal.mjs']],
  ['EVENT/CORPORATE/SOURCES', 'Maintain dated official-source re-review for all independent venues', 'node', ['scripts/data/validate-corporate-event-source-review.mjs']],
  ['EVENT/CORPORATE/OPERATOR-CONTACT', 'Restrict staff public venue inquiry links to original, sourced operator hosts', 'node', ['--experimental-strip-types', 'scripts/data/validate-corporate-event-operator-channels.mjs']],
  ['EVENT/CORPORATE/EVIDENCE-GAPS', 'Separate missing published capacity/price from genuine 45-person group fit', 'node', ['--experimental-strip-types', 'scripts/data/validate-corporate-event-evidence-gaps.mjs']],
  ['EVENT/CORPORATE/RECEIPTS', 'Prevent duplicate real provider settlement and booking evidence records', 'node', ['scripts/data/validate-corporate-event-evidence-dedup.mjs']],
  ['EVENT/CORPORATE/OUTCOMES', 'Protect evidence-only quote, booking, dispute, and revenue ledger', 'node', ['scripts/data/validate-corporate-event-outcomes.mjs']],
  ['EVENT/CORPORATE/AGREEMENTS', 'Require verified signed partner agreements for offers and private quote drafts', 'node', ['scripts/data/validate-corporate-event-partner-agreements.mjs']],
  ['EVENT/CORPORATE/SECURITY', 'Enforce atomic private planner and partner intake limits', 'node', ['scripts/data/validate-corporate-event-atomic-intake.mjs']],
  ['EVENT/CORPORATE/ACCESS-RUNTIME', 'Execute private staff handlers with invalid credentials and block database access', 'node', ['scripts/data/validate-corporate-event-access-runtime.mjs']],
  ['EVENT/CORPORATE/RESPONSE', 'Require real independently documented planner first-contact evidence before SLA changes', 'node', ['--experimental-strip-types', 'scripts/data/validate-corporate-event-response-sla.mjs']],
  ['EVENT/CORPORATE/CONTACT-RUNTIME', 'Require real protected first-contact mutation to reject invalid history and missing evidence', 'node', ['scripts/data/validate-corporate-event-contact-evidence-runtime.mjs']],
  ['EVENT/CORPORATE/PARTNER-OUTREACH', 'Require genuine private evidence for venue business outreach and follow-ups', 'node', ['scripts/data/validate-corporate-event-partner-outreach.mjs']],
  ['EVENT/CORPORATE/PARTNER-FOLLOWUPS', 'Suppress superseded due venue reminders after real new contact evidence', 'node', ['--experimental-strip-types', 'scripts/data/validate-corporate-event-partner-followups.mjs']],
  ['EVENT/CHRISTMAS', 'Validate source-qualified Christmas community calendar and affiliate disclosures', 'node', ['scripts/data/validate-christmas-community-2026.mjs']],
  ['EVENT/CHRISTMAS/EDGE-CACHE', 'Prevent stale dated Christmas calendar HTML after a protected Worker deployment', 'node', ['--test', 'scripts/ci/verify-christmas-canonical-cache.test.mjs']],
  ['EVENT/COUNTY-HOLIDAYS', 'Validate sourced county Christmas additions, exact annual dates, no fabricated recurrence', 'node', ['--test', 'scripts/events/validate-county-holiday-backfill.test.mjs']],
  ['EVENT/SSR-RESILIENCE', 'Bound transient browser HTTP 5xx retries without waiving content checks', 'node', ['--test', 'scripts/ci/event-navigation-retry.test.mjs']],
  ['EVENT/SEASON-ROLLOVER', 'Require exact Palestine ticket or pending-season reader evidence', 'node', ['--test', 'scripts/ci/event-polar-express-browser-contract.test.mjs']],
  ['EVENT/PROVIDER', 'Validate five source-qualified Choctaw games and exact ticket CTAs', 'node', ['--experimental-strip-types', 'scripts/data/validate-official-venue-ticketing.mjs']],
  ['EVENT/PROVIDER', 'Validate exact Bluebonnet 2027 airshow purchase URL and expiry', 'node', ['scripts/data/validate-official-airshow-ticketing.mjs']],
  ['EVENT/TICKETING', 'Verify cancelled and postponed organizer event guides suppress all ticket CTAs', 'node', ['scripts/data/validate-major-event-ticket-lifecycle.mjs']],
  ['EVENT/TICKETMASTER', 'Validate Ticketmaster ingestion and tracking', 'node', ['--test', 'scripts/events/ticketmaster-discovery.test.mjs']],
  ['EVENT/TICKETMASTER', 'Validate authority candidate queue and publishing safeguards', 'node', ['--test', 'scripts/events/build-ticketmaster-authority-candidates.test.mjs']],
  ['EVENT/TICKETMASTER', 'Validate bounded public ticket URL probes and rotating batches', 'node', ['--test', 'scripts/events/verify-ticketmaster-link-batch.test.mjs']],
  ['EVENT/TICKETING', 'Validate safe official editorial ticket seller batch probes', 'node', ['--test', 'scripts/events/verify-editorial-ticket-links.test.mjs']],
  ['EVENT/TICKETMASTER', 'Ensure bot refresh merge conflicts protect source recency and manual ticket verification', 'node', ['--test', 'scripts/events/reconcile-ticketing-refresh-conflicts.test.mjs']],
  ['EVENT/ANNUAL', 'Preserve only recent verified future official occurrences across temporary organizer parser failures', 'node', ['--test', 'scripts/events/retain-verified-official-events.test.mjs']],
  ['EVENT/ALL-PAGES', 'Reject untracked permanent event guides, missing source URLs and uncovered event routes', 'node', ['scripts/events/event-page-refresh-governance.mjs']],
  ['EVENT/REFRESH-CADENCE', 'Prove every event route has GitHub refresh ownership and safe date-sensitive source monitoring', 'node', ['--test', 'scripts/events/event-page-refresh-governance.test.mjs']],
  ['EVENT/CHAMBER-SOURCES', 'Validate all 254 county chamber discovery, O365-only policy, robot exclusions, and unverified leads', 'node', ['--test', 'scripts/events/audit-chamber-event-sources.test.mjs']],
  ['EVENT/TICKETMASTER', 'Validate Ticketmaster calendar integration', 'node', ['scripts/data/validate-ticketmaster-integration.mjs']],
  ['EVENT/TICKETING', 'Validate shared ticket architecture', 'node', ['scripts/data/validate-event-ticketing-architecture.mjs']],
  ['EVENT/TICKETING', 'Validate canonical official ticket fallback', 'node', ['scripts/data/validate-event-ticket-positive-path.mjs']],
  ['EVENT/TICKETING', 'Check statewide editorial tickets in 50-event cohorts', 'node', ['scripts/data/validate-statewide-editorial-ticket-cohorts.mjs']],
  ['CI/GOVERNANCE', 'Validate GitHub workflow YAML syntax', 'node', ['scripts/ci/validate-github-workflow-yaml.mjs']],
  ['CI/GOVERNANCE', 'Validate retired integration traces', 'node', ['scripts/ci/validate-retired-integration-traces.mjs']],
  ['CI/GOVERNANCE', 'Validate direct-main writer inventory', 'node', ['scripts/ci/validate-direct-main-writer-inventory.mjs']],
  ['CI/GOVERNANCE', 'Validate consolidated county certifiers', 'node', ['scripts/ci/validate-county-certifier-consolidation.mjs']],
  ['CI/GOVERNANCE', 'Validate automation main-write policy', 'node', ['scripts/ci/validate-automation-main-write-policy.mjs']],
  ['CI/GOVERNANCE', 'Protect ready exact football intake reservations in both automated finishers', 'node', ['--test', 'scripts/ci/editorial-football-release-fence.test.mjs']],
  ['FOOTBALL/HELD-DISPOSITIONS', 'Validate source status resolutions without promoting ordinary football certifications or erasing reserved history', 'node', ['--experimental-strip-types', '--test', 'scripts/ci/held-disposition-inventory.test.mjs']],
  ['CI/GOVERNANCE', 'Validate retired one-time certifications', 'node', ['scripts/ci/validate-retired-one-time-certifications.mjs']],
  ['CI/DEPLOYMENT', 'Validate provenance-scoped Discover build cache', 'node', ['scripts/data/validate-discover-build-cache.mjs']],
  ['CI/DEPLOYMENT', 'Validate production rollback safety', 'node', ['scripts/data/validate-production-deployment-safety.mjs']],
  ['CI/DEPLOYMENT', 'Reject unsafe prior-Worker asset handoff and allow only exact published Nov13 artifact', 'node', ['--test', 'scripts/ci/verify-prior-deploy-job-eligibility.test.mjs']],
  ['CI/DEPLOYMENT', 'Cover all ten culture authority pages in bounded deploy smoke', 'node', ['--test', 'scripts/ci/production-change-scope-culture.test.mjs', 'scripts/ci/verify-texas-culture-publication.test.mjs']],
  ['CI/DEPLOYMENT', 'Validate live verification contract', 'node', ['scripts/ci/validate-live-verification-contract.mjs']],
  ['CI/DEPLOYMENT', 'Validate post-deploy verifier safety', 'node', ['scripts/ci/validate-post-deploy-verifier-safety.mjs']],
  ['CI/DEPLOYMENT', 'Validate browser and destination post-deploy ordering', 'node', ['scripts/ci/validate-production-browser-deploy-order.mjs']],
  ['CONTENT/GOVERNANCE', 'Validate permanent SEO content quality governance', 'node', ['scripts/data/validate-content-quality-governance.mjs']],
  ['UX/LAYOUT', 'Validate sitewide dead-space safeguards', 'node', ['scripts/data/validate-layout-dead-space.mjs']],
  ['CONTENT/GOVERNANCE', 'Validate 250 Texas Stories source backlog', 'node', ['scripts/data/validate-250-texas-stories-backlog.mjs']],
  ['CONTENT/GOVERNANCE', 'Validate 250 Texas Stories Part 1 reconciliation', 'node', ['scripts/data/validate-250-texas-stories-part1-reconciliation.mjs']],
  ['CONTENT/GOVERNANCE', 'Validate 250 Texas Stories Part 2 reconciliation', 'node', ['scripts/data/validate-250-texas-stories-part2-reconciliation.mjs']],
  ['SEO/STATE-EVIDENCE', 'Validate Texas-vs state promotions', 'node', ['scripts/data/validate-texas-vs-state-promotions.mjs']],
  ['AI/FOUNDATION', 'Validate Texas AI intelligence foundation', 'node', ['scripts/data/validate-texas-defined-ai-readiness.mjs']],
  ['AI/RESEARCH', 'Validate Texas Defined AI official research', 'node', ['scripts/ai/validate-ai-official-research.mjs']],
  ['EVENT/FALL', 'Test automatically expiring fall festivals, seasonal classification and official-source picks', 'node', ['--experimental-strip-types', '--test', 'scripts/data/fall-festival-freshness.test.mjs']],
  ['EVENT/SEO', 'Validate Event SEO', 'node', ['scripts/data/validate-events-seo.mjs']],
  ['EVENT/SCHEMA', 'Audit Event schema enrichment', 'node', ['scripts/data/audit-event-schema-enrichment.mjs']],
  ['EVENT/SCHEMA', 'Syntax-check production Event structured-data verifier', 'node', ['--check', 'scripts/ci/verify-event-structured-data-production.mjs']],
  ['IMAGE/PROVENANCE', 'Validate RV image provenance', 'node', ['scripts/data/validate-rv-image-provenance.mjs']],
  ['IMAGE/PROVENANCE', 'Reject false photo credits on known AI-generated editorial heroes', 'node', ['scripts/data/validate-ai-editorial-image-provenance.mjs']],
  ['IMAGE/READINESS', 'Validate destination final image readiness', 'node', ['scripts/data/validate-destination-image-final-readiness.mjs']],
  ['ANALYTICS/GOVERNANCE', 'Validate shared React affiliate click telemetry', 'node', ['scripts/data/validate-shared-affiliate-tracker.mjs']],
  ['ANALYTICS/GOVERNANCE', 'Validate private partner referral reporting', 'node', ['scripts/data/validate-partner-referral-reporting.mjs']],
  ['ANALYTICS/GOVERNANCE', 'Validate unusual business experiment attribution', 'node', ['scripts/data/validate-unusual-business-analytics.mjs']],
  ['DATA/SUPABASE', 'Validate remote JSON row cache behavior', 'node', ['--experimental-strip-types', 'scripts/data/validate-remote-read-cache.mjs']],
  ['CODE/REGRESSION', 'Validate date formatting SSR regression', 'node', ['--experimental-strip-types', '--test', 'src/domain/utils/format.test.ts']],
  ['DATA/GEOGRAPHY', 'Validate canonical Texas geography taxonomy', 'node', ['--experimental-strip-types', '--test', 'src/data/__tests__/canonical-geography.test.ts']],
  ['DATA/GEOGRAPHY', 'Validate populated Texas geography knowledge graph', 'node', ['--experimental-strip-types', '--test', 'src/data/__tests__/geography-knowledge-graph.test.ts']],
  ['IMAGE/NETWORK', 'Validate remote image policy, resized upstream and pinned photo identity', 'node', ['--experimental-strip-types', '--test', 'src/lib/remote-image-fetch-policy.test.ts', 'src/lib/remote-image-upstream.test.ts', 'src/lib/pinned-remote-image-variants.test.ts']],
  ['IMAGE/NETWORK', 'Verify exact 1200px optimized Wikimedia photo binaries', 'node', ['scripts/ci/verify-pinned-wikimedia-assets.mjs']],
  ['IMAGE/DISCOVER', 'Verify governed Discover delivery regression tests', 'node', ['--test', 'scripts/ci/discover-production-asset-check.test.mjs']],
  ['PROPERTY/DATA', 'Validate priority county property overlays', 'node', ['scripts/data/validate-priority-county-property-overlays.mjs']],
  ['SEO/INDEXING', 'Validate Phase 10 housing index-suppression contract', 'node', ['scripts/data/validate-phase10-housing-indexing.mjs']],
  ['SEO/CTR', 'Test evidence-based production snippet classification', 'node', ['--test', 'scripts/ci/snippet-classification.test.mjs']],
  ['SEO/CTR', 'Test HTML snippet rich-result and breadcrumb evidence extraction', 'node', ['--test', 'scripts/ci/snippet-html-signals.test.mjs']],
  ['SEO/CTR', 'Validate GSC 28-day and 7-day snapshot comparison', 'node', ['--test', 'scripts/ci/gsc-snapshot-compare.test.mjs']],
  ['DATA/CITATION', 'Validate downloadable source-backed generic Texas Data briefs', 'node', ['--experimental-strip-types', '--test', 'src/data/texas-data-download.test.ts']],
  ['EDITORIAL/REGIONS', 'Keep Texas regions guide practical without internal publishing terminology', 'node', ['--test', 'scripts/data/texas-regions-reader-copy.test.mjs']],
  ['RELOCATION/GOVERNANCE', 'Validate Texas relocation operating system', 'node', ['scripts/data/validate-relocation-tools.mjs']],
  ['CONTENT/RESIDENT-SERVICES', 'Protect ten resident-service corrections and official source review', 'node', ['--test', 'scripts/data/authority/review-resident-service-sources.test.mjs']],
  ['CONTENT/AUTHORITY', 'Validate first-year acreage contributor and editorial provenance', 'node', ['scripts/data/validate-texas-first-year-acreage.mjs']],
  ['CONTENT/AUTHORITY', 'Validate Texas industries authority', 'node', ['scripts/data/validate-texas-industries-authority.mjs']],
  ['CONTENT/AUTHORITY', 'Validate Texas beaches and coast authority', 'node', ['scripts/data/validate-coastal-authority.mjs']],
  ['AGGREGATE/SITE-QUALITY', 'Run recurring site quality contract', 'node', ['scripts/data/run-site-quality-watch.mjs']],
  ['AGGREGATE/FULL', 'Run authoritative validation suite', 'node', ['scripts/ci/run-validation-suite.mjs', 'full', '--collect-all']],
  ['CONTENT/AUTHORITY', 'Validate mountain biking authority', 'node', ['scripts/data/validate-mountain-biking-authority.mjs']],
  ['CONTENT/AUTHORITY', 'Validate horseback riding authority', 'node', ['scripts/data/validate-horseback-riding-authority.mjs']],
  ['CONTENT/AUTHORITY', 'Validate OHV authority', 'node', ['scripts/data/validate-ohv-authority.mjs']],
  ['CONTENT/AUTHORITY', 'Validate paddling authority', 'node', ['scripts/data/validate-paddling-authority.mjs']],
  ['CONTENT/AUTHORITY', 'Validate stargazing authority', 'node', ['scripts/data/validate-stargazing-authority.mjs']],
  ['CONTENT/AUTHORITY', 'Validate hunting authority', 'node', ['scripts/data/validate-hunting-authority.mjs']],
  ['CONTENT/AUTHORITY', 'Validate national cemetery authority cluster', 'node', ['scripts/data/validate-national-cemetery-authority.mjs']],
  ['CONTENT/DEPTH', 'Validate AdSense-facing finance content depth', 'node', ['scripts/data/validate-adsense-content-depth.mjs']],
  ['CONTENT/DEPTH', 'Validate Texas Talent content depth', 'node', ['scripts/data/validate-texas-talent-content-depth.mjs']],
  ['CONTENT/DEPTH', 'Validate Texas Talent launch-depth gate', 'node', ['scripts/data/validate-texas-talent-launch-depth-gate.mjs']],
  ['CONTENT/DEPTH', 'Validate Texas Talent flagship depth wave', 'node', ['scripts/data/validate-texas-talent-flagship-depth.mjs']],
  ['CONTENT/DEPTH', 'Validate Texas Talent flagship depth wave 2', 'node', ['scripts/data/validate-texas-talent-flagship-depth-wave2.mjs']],
  ['CONTENT/DEPTH', 'Validate Texas Talent flagship depth wave 3', 'node', ['scripts/data/validate-texas-talent-flagship-depth-wave3.mjs']],
  ['CONTENT/DEPTH', 'Validate Texas Talent flagship depth wave 4', 'node', ['scripts/data/validate-texas-talent-flagship-depth-wave4.mjs']],
  ['CONTENT/DEPTH', 'Validate Texas Talent flagship depth wave 5', 'node', ['scripts/data/validate-texas-talent-flagship-depth-wave5.mjs']],
  ['CONTENT/DEPTH', 'Validate Texas Talent flagship depth wave 6', 'node', ['scripts/data/validate-texas-talent-flagship-depth-wave6.mjs']],
  ['CONTENT/DEPTH', 'Validate Texas Talent flagship depth wave 7', 'node', ['scripts/data/validate-texas-talent-flagship-depth-wave7.mjs']],
  ['SEO/METADATA', 'Validate Texas Talent launch metadata', 'node', ['scripts/data/validate-texas-talent-launch-metadata.mjs']],
  ['INTERNAL-LINKING', 'Validate Texas Talent reverse-link audit', 'node', ['scripts/data/validate-texas-talent-reverse-links.mjs']],
  ['INTERNAL-LINKING', 'Validate Texas Talent related network', 'node', ['scripts/data/validate-texas-talent-related-network.mjs']],
  ['CONTENT/GOVERNANCE', 'Validate Texas Talent public-style preview', 'node', ['scripts/data/validate-texas-talent-public-preview.mjs']],
  ['CONTENT/GOVERNANCE', 'Validate Texas Talent canonical ownership', 'node', ['scripts/data/validate-texas-talent-ownership.mjs']],
  ['AGGREGATE/PREDEPLOY', 'Validate production predeploy gates', 'node', ['scripts/ci/run-validation-suite.mjs', 'predeploy', '--collect-all']],
];

appendSummary('## Canonical pre-merge validation\n\n');
appendSummary('This is the same deterministic contract used by the protected Merge Gate. All independent checks run even after a failure so one run exposes the full failure set.\n\n');

for (const [classification, label, command, args] of prebuildChecks) {
  runCheck({ classification, label, command, args }, true);
}

const buildPassed = runCheck({
  classification: 'BUILD/PRODUCTION',
  label: 'Build production application',
  command: 'npm',
  args: ['run', 'build'],
}, true);

runCheck({
  classification: 'BUILD/GENERATED',
  label: 'Validate generated route tree is committed',
  command: 'git',
  args: ['diff', '--exit-code', '--', 'src/routeTree.gen.ts'],
  dependsOnBuild: true,
}, buildPassed);

runCheck({
  classification: 'RUNTIME/SSR',
  label: 'Smoke-test built Worker SSR locally',
  command: 'node',
  args: ['scripts/ci/verify-built-worker-ssr.mjs'],
  dependsOnBuild: true,
}, buildPassed);

runCheck({
  classification: 'EVENT/CORPORATE/CLIENT-PII',
  label: 'Reject server-only corporate group ledgers and private evidence from compiled public JS',
  command: 'node',
  args: ['scripts/ci/validate-corporate-client-privacy.mjs'],
  dependsOnBuild: true,
}, buildPassed);

runCheck({
  classification: 'PERFORMANCE/BUDGET',
  label: 'Validate client performance budget',
  command: 'npm',
  args: ['run', 'performance:validate'],
  dependsOnBuild: true,
}, buildPassed);

appendSummary('| Result | Class | Check | Duration |\n|---|---|---|---:|\n');
for (const result of results) {
  const icon = result.status === 'PASS' ? '✅ pass' : result.status === 'FAIL' ? '❌ FAIL' : '⏭️ skipped';
  appendSummary(`| ${icon} | ${result.classification} | ${result.label} | ${result.durationSeconds}s |\n`);
}

writeFileSync('premerge-validation-report.json', JSON.stringify({
  generatedAt: new Date().toISOString(),
  passed: failures.length === 0,
  summary: { total: results.length, passed: results.filter((result) => result.status === 'PASS').length, failed: failures.length, skipped: results.filter((result) => result.status === 'SKIP').length },
  failures,
  results,
}, null, 2));

if (failures.length > 0) {
  appendSummary(`\n### Pre-merge failures (${failures.length})\n`);
  for (const failure of failures) {
    appendSummary(`- \`${failure.classification}\` — ${failure.label}: \`${failure.command}\` (${failure.detail})\n`);
  }
  console.error(`Canonical pre-merge validation failed ${failures.length} top-level check(s).`);
  console.error('Fix the complete reported set, rerun this command, and do not declare the task complete until it passes on the reconciled branch head.');
  process.exit(1);
}

appendSummary(`\nAll ${results.length} canonical pre-merge checks passed.\n`);
console.log(`Canonical pre-merge validation passed (${results.length} checks).`);
