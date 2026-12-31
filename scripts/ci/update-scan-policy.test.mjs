import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { baselineFromLedger, buildChangePlan, REPRESENTATIVE_PATHS, PAGE_BUDGET, TEXAS_CULTURE_AUTHORITY_PAGES } from './production-change-scope.mjs';
import { readerSeoDescriptionValid, READER_SEO_DESCRIPTIONS, READER_SEO_LANDMARKS, readerSeoPaths, readerSeoBrowserSpecs } from './reader-seo-release-scope.mjs';
import { HELD_READER_BROWSER_REGISTRATION, HELD_READER_BROWSER_COMBINED_REGISTRATION, HELD_READER_KEYBOARD_REPAIR, HELD_READER_KEYBOARD_CUMULATIVE, HELD_READER_KEYBOARD_RECOVERY, HELD_READER_KEYBOARD_RECOVERY_CUMULATIVE, HELD_READER_IMAGE_DELIVERY_REPAIR, HELD_READER_IMAGE_VARIANTS, HELD_READER_EXPECTED, HELD_READER_PATHS, validateHeldReaderEvidence } from './held-history-reader-browser-proof.mjs';
import { PROACTIVE_SCOPE_FILE, PROACTIVE_READER_GROUPS } from './reader-seo-proactive-scope.mjs';
import { ARTICLE_PROOF_FILE, ARTICLE_PROOF_REGISTRATION, ARTICLE_META, ARTICLE_SOURCE, ADSENSE_ARTICLE_PROOF, ADSENSE_ARTICLE_REGISTRATION, ADSENSE_FRONTIER_CUMULATIVE_REGISTRATION, ADSENSE_ARTICLE_FOOTER, validateArticleProof, BATTLESHIP_DIAGNOSTIC_FILE, BATTLESHIP_DIAGNOSTIC_REGISTRATION, BATTLESHIP_CUMULATIVE_REGISTRATION, ANGI_HYDRATION_REPAIR_FILES, ANGI_CUMULATIVE_REGISTRATION, BATTLESHIP_RELATED_REPAIR_FILES, BATTLESHIP_RELATED_CUMULATIVE_REGISTRATION } from './reader-article-metadata-scope.mjs';
import { verifyChangedPages, assertKatyFootballContents, assertLoneStarFootballContents, assertPortArthurFestivalGateFacts, assertCompleted2026EventFacts, galvestonFactsDate, galvestonEditorialDate } from './verify-changed-production-pages.mjs';
import { createProductionPageFetch } from './reuse-production-page.mjs';
await import('./angi-article-hydration.test.mjs');

const policy = JSON.parse(readFileSync('scripts/ci/update-scan-policy.json', 'utf8'));
const text = file => readFileSync(file, 'utf8');
const head = 'a'.repeat(40), baseline = 'b'.repeat(40);

test('blanket deployment subscriptions and duplicate validation cannot return', () => {
  for (const name of policy.manualFeatureWorkflows) {
    const source = text(`.github/workflows/${name}.yml`);
    assert.doesNotMatch(source, /^  workflow_run:/m, name);
    assert.match(source, /^  workflow_dispatch:/m, name);
  }
  assert.deepEqual(policy.scheduledFeatureWorkflows, ['verify-seasonal-production']);
  assert.ok(!policy.manualFeatureWorkflows.includes('verify-seasonal-production'),
    'Seasonal production must not require manual execution');
  const seasonal = text('.github/workflows/verify-seasonal-production.yml');
  assert.ok(seasonal.includes("    - cron: '37 14 * * 1'"), 'Bounded weekly schedule missing');
  assert.doesNotMatch(seasonal, /^  workflow_dispatch:/m,
    'Full seasonal audit must be schedule-only, never manual');
  assert.doesNotMatch(seasonal, /^  (push|pull_request|workflow_run):/m,
    'Full seasonal audit must not fan out after deployments');
  assert.ok(seasonal.includes('actions/workflows/deploy-production.yml/runs?branch=main&status=success&per_page=1'),
    'Weekly audit must select last successful protected production run');
  assert.ok(seasonal.includes('DEPLOY_SHA=$deploy_sha'), 'Audit must bind status to deployed SHA');
  assert.deepEqual(policy.postDeployVerificationWorkflows, ['texasdefined-publication-production-smoke']);
  for (const name of policy.postDeployVerificationWorkflows) {
    const source = text(`.github/workflows/${name}.yml`);
    assert.match(source, /^  workflow_dispatch:/m, name);
    assert.match(source, /^  workflow_run:/m, name);
    assert.match(source, /^    workflows:\s*$/m, name);
    assert.match(source, /^      - Deploy TexasDefined production\s*$/m, name);
    assert.match(source, /^    types: \[completed\]\s*$/m, name);
    assert.match(source, /^    branches: \[main\]\s*$/m, name);
    assert.doesNotMatch(source, /^  push:/m, name);
    // One exceptional daily source-vintage read is permitted only in the
    // existing publication smoke. It may never become a scheduled full-site
    // scan or interrupt post-deploy acceptance.
    if (name === 'texasdefined-publication-production-smoke') {
      assert.match(source, /^  schedule:\s*\n    - cron: '47 14 \* \* \*'$/m, name);
      assert.match(source, /group: texasdefined-publication-production-smoke-/, name);
      assert.match(source, /github.event_name == 'schedule' && 'daily' \|\| 'release'/, name);
      assert.equal((source.match(/if: github.event_name != 'schedule'/g) ?? []).length, 3,
        'Daily source acceptance must skip news, museum and affiliate audits');
      assert.match(source, /run: node scripts\/ci\/verify-texas-data-production\.mjs/, name);
      assert.doesNotMatch(source, /texas_data_scope/, name);
    } else {
      assert.doesNotMatch(source, /^  schedule:/m, name);
    }
  }
  for (const name of policy.manualDiagnosticWorkflows) {
    const source = text(`.github/workflows/${name}.yml`);
    assert.doesNotMatch(source, /^  (push|pull_request|workflow_run|schedule):/m, name);
    assert.match(source, /^  workflow_dispatch:/m, name);
  }
  assert.doesNotMatch(text('.github/workflows/validate.yml'), /^  push:/m);
  assert.doesNotMatch(text('.github/workflows/site-quality-watchdog.yml'), /^  (push|pull_request):/m);
  assert.match(text('.github/workflows/site-quality-watchdog.yml'), /^  schedule:/m);
  const deploy = text('.github/workflows/deploy-production.yml');
  assert.doesNotMatch(deploy, /node scripts\/ci\/verify-production-surfaces.mjs/);
  for (const group of ['sports','foliage','discovery','events','financial','advertiser']) assert.ok(deploy.includes(`steps.change_scope.outputs.${group}`));
  // Governed Discover images are not change-scoped: any deployment can break static assets.
  assert.equal((deploy.match(/PRODUCTION_HEALTH_DISCOVER_ASSETS: 'true'/g) || []).length, 2,
    'both Worker and canonical must independently verify every governed WebP on each release');
  for (const guard of ['verify-production-health.mjs','capture-active-worker-version.mjs','verified-worker-ledger.mjs record','verify-changed-production-pages.mjs']) assert.ok(deploy.includes(guard));
});


test('November imagery acceptance uses existing bounded postdeploy smoke without adding workflow subscriptions', () => {
  const smoke = text('.github/workflows/texasdefined-publication-production-smoke.yml');
  const temporal = text('.github/workflows/verify-event-temporal-production.yml');
  assert.match(smoke, /node scripts\/ci\/verify-november-imagery-production\.mjs/,
    'Only the already authorized post-deploy smoke should verify November event image coverage');
  assert.doesNotMatch(temporal, /^  workflow_run:/m,
    'Standalone temporal verifier must remain manual/scheduled, not subscribed to every deploy');
  assert.equal((smoke.match(/if: github.event_name != 'schedule'/g) ?? []).length, 3,
    'No additional publication smoke release-only steps may slip past the cost policy');
  const result = execFileSync(process.execPath, ['scripts/ci/verify-november-imagery-production.mjs', '--self-test'], {
    encoding: 'utf8', timeout: 10000
  });
  assert.match(result, /November imagery SSR acceptance fixture passed/);
});

test('turkey authority updates require a bounded production smoke on the actual turkey URL', () => {
  for (const changed of [
    'src/data/hunting/turkey-guide.ts',
    'src/data/hunting/turkey-season-calendar.json',
    'src/components/hunting/TurkeySeasonGuide.tsx',
  ]) {
    const plan = buildChangePlan({ baseline, head, changedFiles: [changed] });
    for (const route of [
      '/hunting',
      '/hunting/public-hunting',
      '/hunting/texas-deer-hunting',
      '/hunting/turkey-hunting',
    ]) assert.ok(plan.selectedPaths.includes(route), changed + ' missing production check for ' + route);
    assert.ok(plan.selectedPaths.length <= PAGE_BUDGET, 'unbounded hunting production crawl');
    assert.ok(plan.expectedHrefsByPage['/hunting'].includes('/hunting/turkey-hunting'), 'hub must link to turkey guide');
  }
});

test('new water park registry rows receive four bounded route-specific production checks', () => {
  const file = 'src/data/texas-water-parks.ts';
  const wrap = records => 'export const texasWaterParks: WaterParkGuide[] = ' + JSON.stringify(records)
    + ';\nexport const texasWaterParksBySlug';
  const old = [{ slug: 'existing-park', name: 'Existing', setting: 'Outdoor', kind: 'Destination park' }];
  const added = [
    { slug: 'new-indoor', setting: 'Indoor', kind: 'Community water park' },
    { slug: 'new-resort', setting: 'Outdoor', kind: 'Resort water park' },
    { slug: 'new-lagoon', setting: 'Outdoor', kind: 'Inflatable lake water park' },
    { slug: 'new-aqua', setting: 'Outdoor', kind: 'Inflatable lake water park' },
  ];
  const plan = buildChangePlan({ baseline, head, changedFiles: [file],
    sources: { [file]: { before: wrap(old), after: wrap([...old, ...added]) } },
  });
  const paths = added.map(park => '/explore/water-parks/' + park.slug);
  assert.deepEqual(plan.expectedHrefsByPage['/explore/water-parks'], paths);
  for (const path of ['/explore/water-parks', ...paths]) assert.ok(plan.selectedPaths.includes(path));
  assert.equal(plan.omittedCount, 0);
  assert.ok(plan.selectedPaths.length <= PAGE_BUDGET);
});

test('workflow-only changes select no public pages or feature crawls', () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['.github/workflows/validate.yml'] });
  assert.deepEqual(plan.selectedPaths, []);
  assert.ok(Object.values(plan.groups).every(v => v === false));
});

test('test-only discovery canonical paths never become live production URLs', () => {
  const fixturePath = 'src/data/discovery/__tests__/entity-registry.test.ts';
  const before = "const records = [{ canonicalPath: '/fixture/hill-country-holiday-festival', name: 'Original' }];";
  const after = before.replace("name: 'Original'", "name: 'Changed by a unit test'");
  const plan = buildChangePlan({
    baseline, head, changedFiles: [fixturePath],
    sources: { [fixturePath]: { before, after } },
  });
  assert.ok(!plan.selectedPaths.includes('/fixture/hill-country-holiday-festival'));
  assert.deepEqual(plan.selectedPaths, [],
    'Unit-test paths must not be sent to live Worker smoke checks');

  // A real data owner with the same canonicalPath syntax remains protected.
  const actualPath = 'src/data/discovery/verified-event-catalog.ts';
  const publishedRoute = '/event/verified-november-fixture-example';
  const actualBefore = "const records = [{ canonicalPath: '/event/verified-november-fixture-example', name: 'Old' }];";
  const actualAfter = actualBefore.replace("name: 'Old'", "name: 'Updated'");
  const checked = buildChangePlan({
    baseline, head, changedFiles: [fixturePath, actualPath],
    sources: {
      [fixturePath]: { before, after },
      [actualPath]: { before: actualBefore, after: actualAfter },
    },
  });
  assert.ok(checked.selectedPaths.includes(publishedRoute),
    'A changed real source record must still receive live verification');
  assert.ok(!checked.selectedPaths.includes('/fixture/hill-country-holiday-festival'));
});

test('one edited article selects that record, not its unchanged siblings', () => {
  const path = 'src/data/fixtures/lazy-core-articles.ts';
  const before = `const records = [{ slug: 'first-article', title: 'Old' }, { slug: 'second-article', title: 'Keep' }];`;
  const after = before.replace("title: 'Old'", "title: 'New'");
  const plan = buildChangePlan({ baseline, head, changedFiles: [path], sources: { [path]: { before, after } } });
  assert.deepEqual(plan.selectedPaths, ['/article/first-article']);
  assert.ok(Object.values(plan.groups).every(v => v === false));
});

test('Port Arthur festival gate hours and genuinely licensed CC0 city-context image cannot regress', () => {
  const valid = '<html><head><meta name="robots" content="index, follow"></head><body>'
    + 'February 5–7, 2027; Friday February 5, 6–11:30 p.m.; Saturday February 6, noon–11:30 p.m.; '
    + 'Sunday February 7, noon–7 p.m.; These are FESTIVAL GATE windows, not parade or concert start times. '
    + 'individual parade start times, road-closure maps and ticket prices; Ben J. Rogers Regional Visitors Center '
    + '<figure data-major-event-hero="true"><img data-major-event-enrichment-image="true" src="Aerial_view_of_Port_Arthur.jpg" alt="City view, not parade" />'
    + '<figcaption>Ente75 CC0 1.0</figcaption></figure></body></html>';
  assert.doesNotThrow(() => assertPortArthurFestivalGateFacts(valid, 'fixture'));
  assert.throws(() => assertPortArthurFestivalGateFacts(valid.replace('Friday February 5, 6–11:30 p.m.', '2027 times pending'), 'fixture'), /missing current gate-hour/);
  assert.throws(() => assertPortArthurFestivalGateFacts(valid.replace('index, follow', 'noindex, follow'), 'fixture'), /unexpectedly noindex/);
  assert.throws(() => assertPortArthurFestivalGateFacts(valid.replace('Ente75', 'other creator'), 'fixture'), /missing verified CC0 hero licensing/);
  assert.throws(() => assertPortArthurFestivalGateFacts(valid.replace('not parade or concert start times', 'parade starts at 6 p.m.'), 'fixture'), /missing current gate-hour/);
});

test('statewide Mardi Gras hub must be live, indexable by default, and link to real guides on the visitor URL', async () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/routes/events.mardi-gras.tsx'] });
  assert.deepEqual(plan.mardiGrasHubPages, ['/events/mardi-gras']);
  assert.ok(plan.selectedPaths.includes('/events/mardi-gras'));
  assert.equal(plan.selectedPaths.length, 1);
  const guides = [
    '/event/mardi-gras-galveston',
    '/event/mardi-gras-port-arthur',
    '/event/cowboy-mardi-gras-bandera',
    '/event/kemah-yachty-gras',
    '/event/oak-cliff-mardi-gras-parade',
  ];
  const html = (fresh = true) => '<html><head><title>Mardi Gras in Texas</title>'
    + '<link rel="canonical" href="https://texasdefined.com/events/mardi-gras"></head><body>'
    + (fresh ? '<h1>Mardi Gras in Texas</h1><p>2027 dates</p><p>Oak Cliff Mardi Gras Parade, February 7, 2027 at 1 p.m. confirmed by Dash for the Beads</p>'
        + guides.map(href => '<a href="' + href + '">Guide</a>').join('') : '<p>Stale listing 2027</p>')
    + '</body></html>';
  const requests = [];
  const good = await verifyChangedPages({ plan, head, fetchImpl: async url => {
    requests.push(url.href);
    return new Response(html());
  } });
  assert.equal(good.length, 1);
  assert.equal(good[0].passed, true, JSON.stringify(good));
  assert.ok(requests.includes('https://texasdefined.com/events/mardi-gras'), 'must verify exact visitor URL');
  const stale = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    new Response(html(url.searchParams.has('deploy_smoke'))) });
  assert.equal(stale[0].passed, false);
  assert.match(stale[0].error, /Mardi Gras hub ordinary visitor URL is missing Oak Cliff 2027 source fact/);
  const broken = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(false)) });
  assert.equal(broken[0].passed, false);
  assert.match(broken[0].error, /Expected changed internal link is missing from SSR anchors/);
  const deindexed = await verifyChangedPages({ plan, head, fetchImpl: async () =>
    new Response(html().replace('</head>', '<meta name="robots" content="noindex, follow"></head>')) });
  assert.equal(deindexed[0].passed, false);
  assert.match(deindexed[0].error, /Mardi Gras hub release is unexpectedly noindex/);
});

test('Oak Cliff and statewide Mardi Gras source dates must agree on the unmodified production URLs', async () => {
  const file = 'src/data/major-event-expanded-authority-tranche52.server.ts';
  const before = 'const records = [{ slug: "oak-cliff-mardi-gras-parade", startDate: "2026-02-15", name: "Oak Cliff Mardi Gras Parade" }];';
  const after = 'const records = [{ slug: "oak-cliff-mardi-gras-parade", startDate: "2027-02-07", name: "Oak Cliff Mardi Gras Parade" }];';
  const plan = buildChangePlan({ baseline, head, changedFiles: [file], sources: { [file]: { before, after } } });
  assert.ok(plan.mardiGrasHubPages.includes('/events/mardi-gras'), 'correcting a guide date must verify the hub');
  assert.ok(plan.eventAuthorityPages.includes('/event/oak-cliff-mardi-gras-parade'), 'correcting a guide date must verify the Oak Cliff leaf');
  const guides = [
    '/event/mardi-gras-galveston', '/event/mardi-gras-port-arthur',
    '/event/cowboy-mardi-gras-bandera', '/event/kemah-yachty-gras',
    '/event/oak-cliff-mardi-gras-parade',
  ];
  const html = (url, fresh = true) => {
    const canonical = 'https://texasdefined.com' + url.pathname;
    const head = '<html><head><title>Texas Mardi Gras 2027</title><link rel="canonical" href="' + canonical + '"></head><body>';
    if (url.pathname === '/events/mardi-gras') {
      return head + '<h1>Mardi Gras in Texas</h1><p>'
        + (fresh ? 'Oak Cliff Mardi Gras Parade, February 7, 2027 at 1 p.m. confirmed by Dash for the Beads'
          : 'Oak Cliff Mardi Gras Parade date unannounced for 2027')
        + '</p>' + guides.map(href => '<a href="' + href + '">Guide</a>').join('') + '</body></html>';
    }
    return head + '<h1>Oak Cliff Mardi Gras Parade</h1><section>Planning your visit</section>'
      + '<section>Official event links</section><section data-event-discovery-tail="true">Explore</section>'
      + '<p>' + (fresh
        ? 'Sunday, February 7, 2027 at 1 p.m., confirmed by Dash for the Beads; Michael Barera photographed Davis Street in 2016'
        : 'Sunday, February 15, 2026 at 1 p.m.; 2027 not confirmed; Michael Barera photographed Davis Street in 2016')
      + '</p></body></html>';
  };
  const observed = [];
  const good = await verifyChangedPages({ plan, head, fetchImpl: async url => {
    observed.push(url.href);
    return new Response(html(url));
  } });
  assert.ok(good.every(result => result.passed), JSON.stringify(good));
  assert.ok(observed.includes('https://texasdefined.com/events/mardi-gras'));
  assert.ok(observed.includes('https://texasdefined.com/event/oak-cliff-mardi-gras-parade'));
  const stale = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    new Response(html(url, url.searchParams.has('deploy_smoke'))) });
  assert.ok(stale.some(result => !result.passed && /ordinary visitor URL is missing Oak Cliff 2027|ordinary visitor URL missing current date/.test(result.error)),
    'stale cached Oak Cliff date must fail even after release HTML updates: ' + JSON.stringify(stale));
});

test('Galveston Mardi Gras archival photo and 2027 source date must reach both visitor and release HTML', async () => {
  const file = 'src/data/major-event-expanded-authority-tranche25.server.ts';
  const before = 'const events = [{ slug: "mardi-gras-galveston", sourceCheckedAt: "2026-08-29" }];';
  const after = `const events = [{ slug: "mardi-gras-galveston", sourceCheckedAt: "${galvestonFactsDate}" }];`;
  const plan = buildChangePlan({ baseline, head, changedFiles: [file], sources: { [file]: { before, after } } });
  assert.ok(plan.eventAuthorityPages.includes('/event/mardi-gras-galveston'));
  const html = (fresh = true, noindex = false) =>
    '<html><head><title>Mardi Gras! Galveston</title>'
    + '<link rel="canonical" href="https://texasdefined.com/event/mardi-gras-galveston">'
    + (noindex ? '<meta name="robots" content="noindex, follow">' : '')
    + '</head><body><h1>Mardi Gras! Galveston</h1><section>Planning your visit</section>'
    + '<section>Official event links</section><section data-event-discovery-tail="true">Explore</section>'
    + (fresh ? `Last reviewed ${galvestonEditorialDate} Event facts last source-checked ${galvestonFactsDate} A Yee 2013 Mardi Gras`
      : 'Last reviewed 2026-09-02 Event facts last source-checked 2026-08-29')
    + '</body></html>';
  const ok = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html()) });
  assert.ok(ok.every(result => result.passed), JSON.stringify(ok));
  const staleVisitor = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    new Response(html(url.searchParams.has('deploy_smoke'))) });
  assert.ok(staleVisitor.every(result => !result.passed && /ordinary visitor URL missing verified current content/.test(result.error)));
  const notIndexable = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(true, true)) });
  assert.ok(notIndexable.every(result => !result.passed && /unexpectedly noindex/.test(result.error)));
});

test('a changed event authority record creates a bounded, cache-aware production acceptance', async () => {
  const file = 'src/data/major-event-expanded-authority-tranche54.server.ts';
  const old = `const records = [{ slug: "existing-festival", name: "Previous festival", planningSections: [] }, { slug: "unchanged-festival", name: "Keep", planningSections: [] }];`;
  const updated = `const records = [{ slug: "existing-festival", name: "Improved festival", planningSections: [] }, { slug: "unchanged-festival", name: "Keep", planningSections: [] }, { slug: "new-festival", name: "New verified", planningSections: [] }];`;
  const plan = buildChangePlan({ baseline, head, changedFiles: [file],
    sources: { [file]: { before: old, after: updated } } });
  assert.deepEqual(plan.selectedPaths, ['/event/existing-festival', '/event/new-festival']);
  assert.deepEqual(plan.eventAuthorityPages, plan.selectedPaths);
  assert.ok(plan.selectedPaths.length <= PAGE_BUDGET);
  const html = (url, current = true) => '<html><head><title>Texas festival</title><link rel="canonical" href="https://texasdefined.com'
    + url.pathname + '"></head><body>' + (current
      ? '<section>Planning your visit</section><section data-event-discovery-tail="true">More to do</section><section>Official event links</section>'
      : '<section>Stale generic article</section>') + '</body></html>';
  const requests = [];
  const good = await verifyChangedPages({ plan, head, fetchImpl: async url => {
    requests.push(url.href);
    return new Response(html(url));
  } });
  assert.ok(good.every(result => result.passed), JSON.stringify(good));
  assert.ok(requests.includes('https://texasdefined.com/event/new-festival'), 'must check actual visitor URL');

  const stale = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    new Response(html(url, url.searchParams.has('deploy_smoke'))) });
  assert.ok(stale.every(result => !result.passed && /ordinary visitor URL/.test(result.error)));
});

test('event authority production smoke remains within eight semantic canaries even with concurrent event batches', () => {
  const changed = 'src/data/major-event-authority.server.ts';
  const resolver = 'src/data/major-event-page.server.ts';
  const slugs = Array.from({ length: 12 }, (_, i) => 'festival-batch-' + i);
  const after = 'export const annualEvents = ' + JSON.stringify(slugs.map(slug => ({
    slug, name: slug, planningSections: ['Official event guide']
  }))) + ';';
  const plan = buildChangePlan({
    baseline, head, changedFiles: [changed, resolver],
    sources: { [changed]: { before: 'export const annualEvents = [];', after } }
  });
  assert.equal(plan.eventAuthorityPages.length, 8);
  assert.ok(plan.eventAuthorityPages.every(p => plan.selectedPaths.includes(p)));
  assert.ok(plan.eventAuthorityPages.every(p => p.startsWith('/event/') && /^[a-z0-9-]+$/.test(p.slice(7))));
  assert.ok(plan.selectedPaths.length <= PAGE_BUDGET);
  // Capped semantic checks do not discard changed routes from the generic
  // production HTTP/SEO sampling, where the page budget has capacity.
  assert.ok(plan.selectedPaths.filter(p => p.startsWith('/event/')).length > 8);
});

test('major event shared resolver uses two bounded production canaries', () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/data/major-event-page.server.ts'] });
  assert.deepEqual(plan.eventAuthorityPages, ['/event/texas-book-festival', '/event/zestfest']);
  assert.ok(plan.selectedPaths.length <= PAGE_BUDGET);
});

test('slug-keyed article link changes verify actual source pages and newly added SSR anchors', async () => {
  const path = 'src/data/article-internal-links.ts';
  const before = 'export const articleInternalLinks = { "texas-regions-explained": [{ href: "/texas-explained" }], "texas-trees-guide": [] };';
  const after = 'export const articleInternalLinks = { "texas-regions-explained": [{ href: "/texas-explained" }, { href: "/article/texas-gulf-coast-erosion-shoreline-retreat-guide" }], "texas-trees-guide": [] };';
  const plan = buildChangePlan({ baseline, head, changedFiles: [path], sources: { [path]: { before, after } } });
  assert.deepEqual(plan.selectedPaths, ['/article/texas-regions-explained']);
  assert.deepEqual(plan.expectedHrefsByPage['/article/texas-regions-explained'], ['/article/texas-gulf-coast-erosion-shoreline-retreat-guide']);
  const html = href => '<html><title>Regions</title><link rel="canonical" href="https://texasdefined.com/article/texas-regions-explained"><body>' + (href ? '<a href="/article/texas-gulf-coast-erosion-shoreline-retreat-guide">Erosion</a>' : '') + '</body></html>';
  const good = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(true)) });
  assert.equal(good[0].passed, true);
  const bad = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(false)) });
  assert.equal(bad[0].passed, false);
  assert.match(bad[0].error, /Expected changed internal link is missing/);
});

test('Moody Gardens proxied Commons hero emits exact verified rights on release and visitor HTML', async () => {
  const original = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Moody_Gardens_Pyramids_Galveston_Texas_2026.jpg?width=1600';
  const proxyUrl = 'https://texasdefined.com/media/remote?url=' + encodeURIComponent(original);
  const routeSource = text('src/routes/destination.$slug.tsx');
  const deliverySource = text('src/lib/editorial-image-delivery.ts');
  assert.ok(deliverySource.includes('const src = editorialImageSrc(image.src)'),
    'destinationQuery must prepare the image for same-origin delivery');
  assert.ok(routeSource.includes('destination.hero.src === editorialImageSrc("' + original + '")'),
    'rights must compare the delivered proxy URL, never the original Wikimedia source');
  assert.ok(routeSource.includes('destination.hero.credit === "Larry D. Moore · CC BY 4.0 · Wikimedia Commons"'),
    'do not assign photographer rights to unrelated imagery');

  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/data/destination-curation-moody-gardens.ts'] });
  assert.deepEqual(plan.selectedPaths, ['/destination/moody-gardens']);
  assert.deepEqual(plan.moodyGardensPages, ['/destination/moody-gardens']);
  const pageUrl = 'https://texasdefined.com/destination/moody-gardens';
  const image = {
    '@type': 'ImageObject',
    '@id': pageUrl + '#primaryimage',
    url: proxyUrl,
    contentUrl: proxyUrl,
    caption: 'The glass pyramids of Moody Gardens beside the water in Galveston',
    creditText: 'Larry D. Moore · CC BY 4.0 · Wikimedia Commons',
    creator: { '@type': 'Person', name: 'Larry D. Moore' },
    copyrightNotice: '© 2026 Larry D. Moore',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    acquireLicensePage: 'https://commons.wikimedia.org/wiki/File:Moody_Gardens_Pyramids_Galveston_Texas_2026.jpg',
  };
  const html = (imageNode = image) => '<html><head><title>Moody Gardens Galveston visitor guide</title>'
    + '<link rel="canonical" href="' + pageUrl + '"></head><body>'
    + 'Photograph: Larry D. Moore · CC BY 4.0'
    + '<script type="application/ld+json">' + JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [{ '@type': 'TouristAttraction', '@id': pageUrl + '#attraction', image: [imageNode] }],
    }) + '</script></body></html>';
  const visited = [];
  const passed = await verifyChangedPages({ plan, head, fetchImpl: async url => {
    visited.push(url.href);
    return new Response(html());
  } });
  assert.equal(passed.length, 1);
  assert.equal(passed[0].passed, true, JSON.stringify(passed));
  assert.ok(visited.includes(pageUrl), 'must verify the ordinary visitor URL');
  assert.ok(visited.some(url => url.includes('deploy_smoke=')), 'must also verify release HTML');
  const missingRights = await verifyChangedPages({ plan, head, fetchImpl: async () =>
    new Response(html({ ...image, creator: undefined, license: undefined })) });
  assert.equal(missingRights[0].passed, false, 'missing image license must fail');
  assert.match(missingRights[0].error, /Moody Gardens primary image metadata missing/);
  const staleCache = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    new Response(url.searchParams.has('deploy_smoke') ? html() : html({ ...image, copyrightNotice: undefined })) });
  assert.equal(staleCache[0].passed, false, 'stale canonical HTML cannot pass the release probe');
});

test('planner corrections retest previously missed editorial SSR links, not entire site', () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['scripts/ci/production-change-scope.mjs'] });
  assert.deepEqual(plan.selectedPaths, [
    ...TEXAS_CULTURE_AUTHORITY_PAGES,
    '/destination/battleship-texas', '/destination/fredericksburg', '/destination/magoffin-home',
    '/destination/moody-gardens', '/destination/davis-hill-state-park',
    '/texas-data', '/texas-data/texas-homeowners-premium-history',
    '/texas-data/texas-metro-payrolls-august-2026', '/texas-data/texas-metro-payrolls-june-2026',
    '/sports/friday-night-lights',
    '/article/texas-cultural-regions-explained', '/article/texas-regions-explained',
    '/destination/martin-creek-lake-state-park', '/destination/martin-creek-lake-state-park-rv-area', '/explore/road-trips',
    '/fishing/species/black-crappie', '/fishing/species/bluegill',
    '/fishing/species/freshwater-drum', '/fishing/species/white-crappie',
    '/texas-data/texas-population-and-migration-2025',
  ]);
  assert.deepEqual(plan.moodyGardensPages, ['/destination/moody-gardens']);
  assert.deepEqual(plan.davisHillPages, ['/destination/davis-hill-state-park']);
  assert.deepEqual(plan.downloadButtonPages, ['/texas-data/texas-population-and-migration-2025']);
  assert.deepEqual(plan.regionGuidePages, ['/article/texas-regions-explained']);
  assert.equal(plan.expectedHrefsByPage['/article/texas-regions-explained'][0], '/article/texas-gulf-coast-erosion-shoreline-retreat-guide');
  assert.equal(plan.expectedHrefsByPage['/article/texas-cultural-regions-explained'][0], '/article/texas-oil-boom-wichita-falls-west-texas-rigs');
});

test('scoped reader SEO keeps exact changed pages outside the existing generic smoke budget', () => {
  const baseline='a'.repeat(40),head='b'.repeat(40);
  const all=buildChangePlan({baseline,head,changedFiles:['scripts/ci/reader-seo-release-scope.mjs']});
  assert.equal(all.readerSeoPages.length,15);
  for(const [path,description] of Object.entries(READER_SEO_DESCRIPTIONS)){if(description!==null){assert.ok(readerSeoDescriptionValid(path,description));assert.ok(!readerSeoDescriptionValid(path,description+' wrong'));}}
  assert.ok(readerSeoDescriptionValid('/explore/near/dallas/things-to-do','Choose Dallas museums, skyline views and family attractions. Compare 30 researched places, free or paid outings, parks and nearby day trips.'));
  assert.ok(!readerSeoDescriptionValid('/explore/near/dallas/things-to-do','Choose Dallas museums, skyline views and family attractions. Compare 30 researched places, free or paid outings, parks and nearby.'));
  assert.ok(!readerSeoDescriptionValid('/texas-vs/california',undefined));
  assert.equal(new Set(all.readerSeoPages).size,15);
  assert.ok(!all.readerSeoPages.includes('/texas-vs/california')&&!all.readerSeoPages.includes('/texas-vs/florida'));
  const dallas=buildChangePlan({baseline,head,changedFiles:['src/data/metro-proximity-page-data.server.ts'],sources:{'src/data/metro-proximity-page-data.server.ts':{before:'',after:''}}});
  assert.deepEqual(dallas.readerSeoPages,['/explore/near/dallas/things-to-do']);
  const states=buildChangePlan({baseline,head,changedFiles:['src/routes/texas-vs.$state.tsx'],sources:{'src/routes/texas-vs.$state.tsx':{before:'',after:''}}});
  assert.deepEqual(states.readerSeoPages,['/texas-vs/oklahoma','/texas-vs/massachusetts','/texas-vs/new-york']);
  assert.equal(states.redirectChecks.filter(x=>x.path.startsWith('/texas-vs/')).length,2);
  const unrelated=buildChangePlan({baseline,head,changedFiles:['src/routes/sports.friday-night-lights.lazy.tsx'],sources:{'src/routes/sports.friday-night-lights.lazy.tsx':{before:'',after:''}}});
  assert.deepEqual(unrelated.readerSeoPages,[]);
  assert.ok(all.selectedPaths.length+all.redirectChecks.length<=PAGE_BUDGET);
});

test('Friday Night Lights exact lazy owner and factual registry change retain required production scope', () => {
  const route = '/sports/friday-night-lights';
  const registry = 'ops/editorial/five-authority-refresh-groups.json';
  const group = { id: 'football-postseason', path: route, maxReviewAgeDays: 7, lastFactReviewAt: '2026-12-19' };
  const other = { id: 'sports-current', path: '/sports', lastFactReviewAt: '2026-12-20' };
  const doc = (football, sports = other) => JSON.stringify({groups: [football, sports]});
  const files = ['src/routes/sports.friday-night-lights.lazy.tsx', registry, 'scripts/data/validate-sports-editorial-authority.mjs'];
  const actual = buildChangePlan({baseline, head, changedFiles: files, enforceCriticalCanaries: true,
    sources: {[registry]: {before: doc(group), after: doc({...group, lastFactReviewAt: '2026-12-27'})}}});
  assert.deepEqual(actual.fridayNightLightsPages, [route]);
  assert.deepEqual(actual.selectedPaths, ['/texas-data', '/texas-data/texas-homeowners-premium-history',
    '/texas-data/texas-metro-payrolls-august-2026', '/texas-data/texas-metro-payrolls-june-2026', route]);
  for (const path of ['src/routes/sports.friday-night-lights.tsx', 'src/routes/sports.friday-night-lights.lazy.tsx',
    'src/data/friday-night-lights-structured-data.functions.ts', 'src/data/friday-night-lights-structured-data.server.ts',
    'scripts/data/validate-sports-editorial-authority.mjs', 'scripts/ci/verify-five-authority-responsive.mjs']) {
    const plan = buildChangePlan({baseline, head, changedFiles: [path]});
    assert.deepEqual(plan.fridayNightLightsPages, [route], path);
    assert.ok(plan.selectedPaths.includes(route));
  }
  const registryOnly = buildChangePlan({baseline, head, changedFiles:[registry],
    sources:{[registry]:{before:doc(group),after:doc({...group,lastFactReviewAt:'2026-12-27'})}}});
  assert.deepEqual(registryOnly.fridayNightLightsPages,[route]);
  const unrelated = buildChangePlan({baseline, head, changedFiles:[registry],
    sources:{[registry]:{before:doc(group),after:doc(group,{...other,lastFactReviewAt:'2026-12-27'})}}});
  assert.deepEqual(unrelated.fridayNightLightsPages,[]);
  assert.deepEqual(unrelated.selectedPaths,[]);
  const missing = buildChangePlan({baseline,head,changedFiles:[registry]});
  assert.deepEqual(missing.fridayNightLightsPages,[route]);
  for (const path of ['src/routes/sports.lazy.tsx','scripts/ci/verify-msr-houston-browser.mjs',
    'src/routes/texas-high-school-football-teams_.$slug.lazy.tsx']) {
    assert.deepEqual(buildChangePlan({baseline,head,changedFiles:[path]}).fridayNightLightsPages,[], path);
  }
  assert.throws(()=>buildChangePlan({baseline,head,changedFiles:[registry],
    sources:{[registry]:{before:doc(group),after:doc({...group,maxReviewAgeDays:14})}}}), /Invalid Friday Night Lights registry owner/);
  const previous = buildChangePlan({baseline,head,changedFiles:['src/data/texas-data-center.server.ts']});
  const mixed = buildChangePlan({baseline,head,changedFiles:['src/data/texas-data-center.server.ts',files[0]]});
  assert.ok(previous.selectedPaths.every(path=>mixed.selectedPaths.includes(path)), 'retain existing data canaries');
  assert.equal(mixed.selectedPaths.length,previous.selectedPaths.length+1);
  assert.ok(mixed.selectedPaths.length+mixed.redirectChecks.length<=PAGE_BUDGET);
});

test('Martin Creek RV edits select exact canonical page for live smoke and cache purge', () => {
  for (const source of ['src/components/editorial/MartinCreekRvAuthority.tsx', 'src/data/rv-parks/curated-public-wave4.ts', 'scripts/ci/verify-martin-creek-rv-live.mjs']) {
    const plan = buildChangePlan({ baseline, head, changedFiles: [source] });
    assert.deepEqual([...plan.selectedPaths].sort(), ['/destination/martin-creek-lake-state-park', '/destination/martin-creek-lake-state-park-rv-area']);
    assert.deepEqual(plan.expectedHrefsByPage['/destination/martin-creek-lake-state-park'], ['/destination/martin-creek-lake-state-park-rv-area', '/fishing/access', '/fishing/regulations']);
    assert.deepEqual(plan.expectedHrefsByPage['/destination/martin-creek-lake-state-park-rv-area'], [
      '/destination/martin-creek-lake-state-park', '/explore/rv-parks', '/explore/state-parks', '/fishing/access',
    ]);
  }
});

test('Texas Data release checks are bounded and reject stale SSR values', async () => {
  const source = 'src/data/texas-data-center.server.ts';
  const plan = buildChangePlan({ baseline, head, changedFiles: [source] });
  const paths = [
    '/texas-data',
    '/texas-data/texas-homeowners-premium-history',
    '/texas-data/texas-metro-payrolls-august-2026',
    '/texas-data/texas-metro-payrolls-june-2026',
  ];
  assert.deepEqual(plan.selectedPaths, paths);
  assert.deepEqual(plan.texasDataPages, paths);
  assert.equal(plan.omittedCount, 0);
  assert.ok(plan.selectedPaths.length <= PAGE_BUDGET);
  const fresh = {
    '/texas-data': '<h1>Texas by the Numbers</h1> Texas at a glance Latest verified BLS nonfarm payroll jobs /texas-data/texas-metro-payrolls-latest $3,489 Search official data briefs /texas-data/texas-metro-payrolls-august-2026 Major Texas metro payrolls Texas Defined insurance research not an exhaustive list of every incorporated municipality',
    '/texas-data/texas-homeowners-premium-history': '2023 $2,795 2025 $3,489 October 20, 2026',
    '/texas-data/texas-metro-payrolls-august-2026': 'August 2026 4,357,000 3,495,300 metro_09302026.htm',
    '/texas-data/texas-metro-payrolls-june-2026': 'June 2026 4,363,300 metro_07292026.htm',
  };
  const serve = (record) => async url => new Response(
    '<html><head><title>Texas by the Numbers: Population, Housing, Jobs &amp; Counties</title><link rel="canonical" href="https://texasdefined.com'
      + url.pathname + '"></head><body>' + record[url.pathname] + '</body></html>',
  );
  const current = await verifyChangedPages({ plan, head, fetchImpl: serve(fresh) });
  assert.equal(current.length, 4);
  assert.ok(current.every(result => result.passed), JSON.stringify(current));

  const stalePremium = { ...fresh, '/texas-data/texas-homeowners-premium-history': '2023 $2,800 2025 $3,489 October 20, 2026' };
  const badPremium = await verifyChangedPages({ plan, head, fetchImpl: serve(stalePremium) });
  assert.equal(badPremium.find(result => result.path.endsWith('premium-history')).passed, false);

  const staleHeading = { ...fresh, '/texas-data': fresh['/texas-data'].replace('<h1>Texas by the Numbers</h1>', '<h1>Texas Data & Statistics</h1>') };
  const badHeading = await verifyChangedPages({ plan, head, fetchImpl: serve(staleHeading) });
  assert.equal(badHeading.find(result => result.path === '/texas-data').passed, false, 'old H1 must fail production canary');

  const staleHub = { ...fresh, '/texas-data': 'Texas at a glance 4,363,300 DFW nonfarm payrolls June 2026 preliminary $3,489' };
  const badHub = await verifyChangedPages({ plan, head, fetchImpl: serve(staleHub) });
  assert.equal(badHub.find(result => result.path === '/texas-data').passed, false);

  const badSource = { ...fresh, '/texas-data/texas-metro-payrolls-june-2026': 'June 2026 4,363,300 metro.t03.htm' };
  const badArchive = await verifyChangedPages({ plan, head, fetchImpl: serve(badSource) });
  assert.equal(badArchive.find(result => result.path.endsWith('june-2026')).passed, false);
});

test('every production release verifies Texas Data content even after original PR deployment is superseded', async () => {
  const unrelated = ['docs/football-authority/PROGRESS.md'];
  const ordinary = buildChangePlan({ baseline, head, changedFiles: unrelated });
  assert.deepEqual(ordinary.texasDataPages, []);
  const plan = buildChangePlan({ baseline, head, changedFiles: unrelated, enforceCriticalCanaries: true });
  const canaries = [
    '/texas-data',
    '/texas-data/texas-homeowners-premium-history',
    '/texas-data/texas-metro-payrolls-august-2026',
    '/texas-data/texas-metro-payrolls-june-2026',
  ];
  assert.deepEqual(plan.selectedPaths, canaries);
  assert.deepEqual(plan.texasDataPages, canaries);
  assert.equal(plan.omittedCount, 0);
  assert.ok(plan.selectedPaths.length <= PAGE_BUDGET);
  const content = {
    '/texas-data': '<h1>Texas by the Numbers</h1> Texas at a glance Latest verified BLS nonfarm payroll jobs /texas-data/texas-metro-payrolls-latest $3,489 Search official data briefs /texas-data/texas-metro-payrolls-august-2026 Major Texas metro payrolls Texas Defined insurance research not an exhaustive list of every incorporated municipality',
    '/texas-data/texas-homeowners-premium-history': '2023 $2,795 2025 $3,489 October 20, 2026',
    '/texas-data/texas-metro-payrolls-august-2026': 'August 2026 4,357,000 3,495,300 metro_09302026.htm',
    '/texas-data/texas-metro-payrolls-june-2026': 'June 2026 4,363,300 metro_07292026.htm',
  };
  const fetchImpl = async url => new Response(
    '<html><head><title>Texas by the Numbers: Population, Housing, Jobs &amp; Counties</title><link rel="canonical" href="https://texasdefined.com'
      + url.pathname + '"></head><body>' + content[url.pathname] + '</body></html>',
  );
  const verified = await verifyChangedPages({ plan, head, fetchImpl });
  assert.ok(verified.every(item => item.passed), JSON.stringify(verified));
  const stale = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    new Response('<html><head><title>Texas by the Numbers: Population, Housing, Jobs &amp; Counties</title><link rel="canonical" href="https://texasdefined.com'
      + url.pathname + '"></head><body>$2,800 4,363,300 June 2026</body></html>') });
  assert.ok(stale.every(item => !item.passed));
});

test('ordinary Texas Data URL must not serve stale HTML when query-string canary is fresh', async () => {
  const page = '/texas-data/texas-homeowners-premium-history';
  const plan = { head, selectedPaths: [page], texasDataPages: [page], redirectChecks: [] };
  const fresh = '2023 $2,795 2025 $3,489 October 20, 2026';
  const old = '2023 $2,800 2025 $3,489 October 20, 2026';
  const requests = [];
  const serve = (body, url) =>
    new Response('<html><head><title>Premiums</title><link rel="canonical" href="https://texasdefined.com'
      + url.pathname + '"></head><body>' + body + '</body></html>');
  const healthy = await verifyChangedPages({ plan, head, fetchImpl: async url => {
    requests.push(url.href);
    return serve(fresh, url);
  } });
  assert.equal(healthy[0].passed, true);
  assert.ok(requests.some(url => url.includes('deploy_smoke=')), 'release bust request required');
  assert.ok(requests.includes('https://texasdefined.com' + page), 'ordinary visitor request required');

  const stale = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    serve(url.searchParams.has('deploy_smoke') ? fresh : old, url) });
  assert.equal(stale[0].passed, false);
  assert.match(stale[0].error, /ordinary visitor URL still serves stale HTML/);

  const purgeWorkflow = text('.github/workflows/deploy-production.yml');
  for (const url of [
    'https://texasdefined.com/texas-data',
    'https://texasdefined.com/texas-data/texas-homeowners-premium-history',
    'https://texasdefined.com/texas-data/texas-metro-payrolls-august-2026',
    'https://texasdefined.com/texas-data/texas-metro-payrolls-june-2026',
  ]) assert.ok(purgeWorkflow.includes('            ' + url + '\n'), 'missing precise purge target: ' + url);
});

test('full production sitemap XML validation is explicitly opt-in and preserves fail-closed evidence', () => {
  const workflow = text('.github/workflows/deploy-production.yml');
  const step = workflow.split('      - name: Verify both production XML sitemaps on explicit request')[1]?.split('      - name: Preserve explicit production XML sitemap audit evidence')[0];
  assert.ok(step, 'missing single-publisher opt-in sitemap check');
  for (const required of [
    "github.event_name == 'push'",
    "steps.cloudflare.outcome == 'success'",
    "steps.live_base.outcome == 'success'",
    "contains(github.event.head_commit.message, '[verify-sitemaps]')",
    'set -o pipefail',
    'timeout 240s node scripts/ci/verify-sitemap-production-integrity.mjs',
    'tee .artifacts/production-sitemap-integrity.log',
  ]) assert.ok(step.includes(required), 'missing sitemap verification fail-closed guard: ' + required);
  assert.ok(workflow.includes("steps.sitemap_integrity.outcome != 'skipped'"), 'missing sitemap verification log artifact');
  assert.ok(workflow.includes('production-sitemap-integrity-${{ github.run_id }}'), 'missing isolated sitemap verification artifact');
});

test('Magoffin restoration and actual ImageObject license survive live SSR', async () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/data/magoffin-home-authority.ts'] });
  assert.deepEqual(plan.selectedPaths, ['/destination/magoffin-home']);
  assert.deepEqual(plan.magoffinHomePages, ['/destination/magoffin-home']);
  const verifierEdit = buildChangePlan({ baseline, head, changedFiles: ['scripts/ci/verify-changed-production-pages.mjs'] });
  assert.ok(verifierEdit.selectedPaths.includes('/destination/magoffin-home'),
    'updating the live Magoffin schema verifier must execute it against the actual public page');
  assert.deepEqual(verifierEdit.magoffinHomePages, ['/destination/magoffin-home']);

  const pageUrl = 'https://texasdefined.com/destination/magoffin-home';
  const authority = 'Historic home closed through 2027 · Magoffin Home visitor FAQ · 1117 Magoffin Avenue';
  const image = {
    '@type': 'ImageObject',
    '@id': pageUrl + '#primaryimage',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Magoffin_home_2009.jpg',
    caption: 'Magoffin Home State Historic Site in El Paso',
    creditText: 'Larry D. Moore · CC BY 4.0',
    creator: { '@type': 'Person', name: 'Larry D. Moore' },
    copyrightNotice: '© 2009 Larry D. Moore',
    license: 'https://creativecommons.org/licenses/by/4.0/',
    acquireLicensePage: 'https://commons.wikimedia.org/wiki/File:Magoffin_home_2009.jpg',
  };
  const graph = (imageNode = image, attractionId = pageUrl + '#attraction') => ({
    '@context': 'https://schema.org',
    '@graph': [{ '@type': 'TouristAttraction', '@id': attractionId, image: [imageNode] }],
  });
  const jsonLd = (schema) => '<script type="application/ld+json">' + JSON.stringify(schema) + '</script>';
  const html = (text) => '<html><head><title>Magoffin Home</title><link rel="canonical" href="' + pageUrl + '"></head><body>' + text + '</body></html>';
  const body = authority + ' Photography: Larry D. Moore · CC BY 4.0 ' + jsonLd(graph());
  const check = async (bodyText) => (await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(bodyText)) }))[0];
  const success = await check(body);
  assert.equal(success.passed, true, success.error);
  const visited = [];
  const visitorProof = await verifyChangedPages({ plan, head, fetchImpl: async (url) => {
    visited.push(url.href);
    return new Response(html(body));
  } });
  assert.equal(visitorProof[0].passed, true);
  assert.ok(visited.some((url) => url.includes('deploy_smoke=')), 'release URL is checked');
  assert.ok(visited.includes(pageUrl), 'ordinary canonical URL is checked');
  const staleVisitor = await verifyChangedPages({ plan, head, fetchImpl: async (url) =>
    new Response(html(url.searchParams.has('deploy_smoke') ? body : authority + ' Photography: Larry D. Moore · CC BY 4.0')) });
  assert.equal(staleVisitor[0].passed, false, 'canonical page without JSON-LD fails despite good release');
  assert.match(staleVisitor[0].error, /photograph rights missing from live structured data/);
  const stale = await check('Old generic Magoffin guide');
  assert.equal(stale.passed, false);
  assert.match(stale.error, /Magoffin Home current authority SSR missing/);
  const booking = await check(body + ' Tours and experiences near Magoffin Home State Historic Site');
  assert.equal(booking.passed, false);
  assert.match(booking.error, /generic tour booking component/);
  const rightsMissing = await check(authority);
  assert.equal(rightsMissing.passed, false);
  assert.match(rightsMissing.error, /photograph rights missing from live structured data/);
  const tokenOnly = await check(authority + ' acquireLicensePage copyrightNotice creator license Larry D. Moore CC BY 4.0');
  assert.equal(tokenOnly.passed, false, 'plain-text license tokens must not pass the structured-data verifier');
  const badLicense = await check(authority + ' Photography: Larry D. Moore · CC BY 4.0 '
    + jsonLd(graph({ ...image, license: 'https://creativecommons.org/licenses/by-sa/4.0/' })));
  assert.equal(badLicense.passed, false);
  assert.match(badLicense.error, /photograph rights missing from live structured data/);
  const unrelatedImage = await check(authority + ' Photography: Larry D. Moore · CC BY 4.0 '
    + jsonLd(graph(image, pageUrl + '#unrelated')));
  assert.equal(unrelatedImage.passed, false, 'rights on unrelated schema node must not pass');
  const wrongCreator = await check(authority + ' Photography: Larry D. Moore · CC BY 4.0 '
    + jsonLd(graph({ ...image, creator: { '@type': 'Person', name: 'Someone else' } })));
  assert.equal(wrongCreator.passed, false);
  const noVisibleCredit = await check(authority + jsonLd(graph()));
  assert.equal(noVisibleCredit.passed, false);
  assert.match(noVisibleCredit.error, /visible photographer\/license attribution/);
  const malformed = await check(authority + ' Photography: Larry D. Moore · CC BY 4.0 '
    + '<script type="application/ld+json">{not-valid-json}</script>');
  assert.equal(malformed.passed, false);
});
test('Katy stadium and ticket changes require both actual canonical and cache-busted SSR to be current', async () => {
  const path = '/texas-high-school-football-teams/katy';
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/components/sports/KatyStadiumGuide.tsx'] });
  assert.deepEqual(plan.selectedPaths, [path]);
  assert.deepEqual(plan.katyFootballPages, [path]);
  assert.ok(text('scripts/ci/purge-cloudflare-cache.mjs').includes('texas-high-school-football-teams/katy'), 'Katy canonical must be in existing governed cache invalidation');
  const good = '<html><title>Katy Tigers Football: Nine Texas State Titles &amp; Stadium Guide</title>'
    + '<link rel="canonical" href="https://texasdefined.com' + path + '">'
    + [
      'Where Katy football plays', 'Legacy Stadium', 'Jack F. Rhodes Memorial Stadium',
      '1830 Katyland Drive', '1733 Katyland Drive',
      'Katy ISD varsity football tickets',
      'https://www.vancoevents.com/us/eventlist/varsityfb',
      'https://katyabc.org/features/katy-football-record-book/',
      'clear-bag-regulation', 'County clarification', 'NCES Katy High School source',
      'id="football-current-season"', 'data-football-sponsor-interest="true"',
    ].join(' ') + '</html>';
  assert.doesNotThrow(() => assertKatyFootballContents(good));
  for (const missing of [
    'https://www.vancoevents.com/us/eventlist/varsityfb',
    'Jack F. Rhodes Memorial Stadium',
    'id="football-current-season"',
  ]) {
    assert.throws(() => assertKatyFootballContents(good.replace(missing, 'missing')), /missing production marker/);
  }
  assert.throws(() => assertKatyFootballContents(good.replace('Stadium Guide', '2026 Schedule')), /stale title/);
  assert.throws(() => assertKatyFootballContents(good + 'record_book_02.26.24.pdf'), /obsolete archival link/);
  const success = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(good) });
  assert.equal(success.length, 1);
  assert.equal(success[0].passed, true);
  const staleVisitor = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    new Response(url.searchParams.has('deploy_smoke') ? good : good.replace('Stadium Guide', '2026 Schedule')) });
  assert.equal(staleVisitor[0].passed, false);
  assert.match(staleVisitor[0].error, /ordinary visitor URL has stale title/);
});

test('Lone Star source changes verify exactly its live HTML and refuse a stale canonical cache copy', async () => {
  const path = '/texas-high-school-football-teams/frisco-lone-star';
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/data/high-school-football/program-editorial-frisco-lone-star.ts'] });
  assert.deepEqual(plan.selectedPaths, [path]);
  assert.deepEqual(plan.loneStarFootballPages, [path]);
  assert.ok(buildChangePlan({ baseline, head, changedFiles: ['scripts/ci/verify-changed-production-pages.mjs'] })
    .loneStarFootballPages.includes(path), 'verifier edits must select Lone Star public acceptance');
  assert.deepEqual(buildChangePlan({ baseline, head, changedFiles: ['.github/workflows/some-unrelated-workflow.yml'] })
    .loneStarFootballPages, [], 'unrelated workflows must not trigger football checks');

  const seo = 'Frisco Lone Star Rangers Football | History &amp; 2026 District 5';
  const pageUrl = 'https://texasdefined.com' + path;
  const good = '<html><head><title>' + seo + '</title><link rel="canonical" href="' + pageUrl + '"></head><body>'
    + [
      'Frisco Lone Star Rangers football represents Lone Star High School',
      'Official 2026 schedule &amp; game-day resources',
      '2026-Fball-Schedule-8-21.pdf',
      'https://www.friscoisd.org/o/lshs', 'Jeff Rayburn',
      '14 consecutive winning seasons',
      'id="football-current-season"', 'Program overview', 'The program story',
      'Source trail', '"@type":"SportsTeam"', '"@type":"FAQPage"',
    ].join(' ') + '</body></html>';

  assert.doesNotThrow(() => assertLoneStarFootballContents(good));
  const visited = [];
  const pass = await verifyChangedPages({ plan, head, fetchImpl: async url => {
    visited.push(url.href);
    return new Response(good);
  } });
  assert.equal(pass.length, 1);
  assert.equal(pass[0].passed, true);
  assert.ok(visited.some(url => url.includes('deploy_smoke=')), 'release URL is checked');
  assert.ok(visited.includes(pageUrl), 'ordinary canonical URL is checked');

  const staleVisitor = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    new Response(url.searchParams.has('deploy_smoke') ? good : good.replace('History &amp; 2026 District 5', '2026 Generic Guide')) });
  assert.equal(staleVisitor[0].passed, false);
  assert.match(staleVisitor[0].error, /ordinary visitor URL has stale or generic SEO title/);

  const missingSchedule = await verifyChangedPages({ plan, head, fetchImpl: async () =>
    new Response(good.replace('2026-Fball-Schedule-8-21.pdf', 'No current schedule')) });
  assert.equal(missingSchedule[0].passed, false);
  assert.match(missingSchedule[0].error, /missing deployed authority marker/);

  assert.throws(() => assertLoneStarFootballContents(good
    .replace('https://www.friscoisd.org/o/lshs', 'https://sf2.friscoisd.org/campus/high-school/lone-star/home')), /missing deployed authority marker/);
  assert.throws(() => assertLoneStarFootballContents(good.replace('</head>', '<meta name="robots" content="noindex"></head>')), /noindex/);
});

test('football template changes verify only two real team pages and their live game-night paths', async () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/routes/texas-high-school-football-teams_.$slug.lazy.tsx'] });
  assert.deepEqual(plan.selectedPaths, [
    '/texas-high-school-football-teams/aledo',
    '/texas-high-school-football-teams/southlake-carroll',
  ]);
  assert.deepEqual(plan.footballGameNightPages, plan.selectedPaths);
  const html = (url, valid) => '<html><title>Team guide</title>'
    + '<link rel="canonical" href="https://texasdefined.com' + url.pathname + '">'
    + '<h2>Game-night essentials</h2>'
    + '<a href="#football-current-season">2026 results and schedule</a>'
    + (valid ? 'Browse the TexasDefined shop' : '')
    + '<section id="football-current-season">Current season</section>'
    + '<section>Program overview</section></html>';
  const success = await verifyChangedPages({ plan, head, fetchImpl: async url => new Response(html(url, true)) });
  assert.equal(success.length, 2);
  assert.ok(success.every(record => record.passed));
  const fail = await verifyChangedPages({ plan, head, fetchImpl: async url => new Response(html(url, false)) });
  assert.ok(fail.every(record => !record.passed && /commerce link absent/.test(record.error)));
});

test('a shared fishing species change smoke-checks only four real family links', () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/data/fishing/species-guide-data.server.ts'] });
  assert.deepEqual(plan.selectedPaths, [
    '/fishing/species/black-crappie', '/fishing/species/bluegill',
    '/fishing/species/freshwater-drum', '/fishing/species/white-crappie',
  ]);
  assert.deepEqual(plan.expectedHrefsByPage['/fishing/species/bluegill'], ['/fishing/species/sunfish']);
  assert.deepEqual(plan.expectedHrefsByPage['/fishing/species/freshwater-drum'], ['/fishing/species/alligator-gar']);
  assert.equal(plan.candidateCount, 4);
  assert.equal(plan.omittedCount, 0);
});

test('two canonical state aliases are verified by bounded manual-redirect smoke', async () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/routes/texas-vs.$state.tsx'] });
  assert.deepEqual(plan.redirectChecks, [
    { path: '/texas-vs/california', target: '/article/texas-vs-california-differences' },
    { path: '/texas-vs/florida', target: '/article/texas-vs-florida-differences' },
  ]);
  assert.equal(plan.selectedPaths.length + plan.redirectChecks.length <= PAGE_BUDGET, true);
  const respond = async (url, options) => {
    assert.equal(options.redirect, 'manual');
    return new Response(null, { status: 301, headers: { location: '/article/texas-vs-' + url.pathname.split('/').pop() + '-differences' } });
  };
  const redirectOnlyPlan = { ...plan, selectedPaths: [] };
  const good = await verifyChangedPages({ plan: redirectOnlyPlan, head, fetchImpl: respond });
  assert.deepEqual(good.map(x => x.status), [301, 301]);
  assert.ok(good.every(x => x.passed));
  const bad = await verifyChangedPages({ plan: redirectOnlyPlan, head, fetchImpl: async () => new Response('OK', { status: 200 }) });
  assert.equal(bad.length, 2);
  assert.ok(bad.every(x => !x.passed && /Expected HTTP 301/.test(x.error)));
});

test('a legitimate final HTML 200 never substitutes for a canonical 301', async () => {
  const plan = { head, selectedPaths: [], redirectChecks: [{ path: '/texas-vs/california', target: '/article/texas-vs-california-differences' }] };
  const bad = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response('<html>canonical article</html>', { status: 200 }) });
  assert.equal(bad[0].passed, false);
});

test('McAllen edits verify only its canonical page and both visitor destinations', async () => {
  const path = 'src/routes/explore.near.$metro.$collection.lazy.tsx';
  const plan = buildChangePlan({ baseline, head, changedFiles: [path] });
  assert.deepEqual(plan.selectedPaths, ['/explore/near/mcallen/day-trips']);
  const expected = [
    '/destination/santa-ana-national-wildlife-refuge',
    '/destination/museum-of-south-texas-history-edinburg',
  ];
  assert.deepEqual(plan.expectedHrefsByPage['/explore/near/mcallen/day-trips'], expected);
  // The live guide owns this exact source slug; do not let the smoke plan
  // silently substitute a similarly named but different destination route.
  const routeSource = text('src/routes/explore.near.$metro.$collection.lazy.tsx');
  assert.match(routeSource, /slug:\s*"museum-of-south-texas-history-edinburg"/);
  assert.match(routeSource, /<Link to="\/destination\/\$slug" params=\{\{ slug: trip\.slug \}\}/);
  assert.doesNotMatch(routeSource, /slug:\s*"museum-south-texas-history-edinburg"/);
  const html = includeMuseum => '<html><title>Best Day Trips From McAllen, Texas</title>'
    + '<link rel="canonical" href="https://texasdefined.com/explore/near/mcallen/day-trips">'
    + '<a href="' + expected[0] + '">Santa Ana</a>'
    + (includeMuseum ? '<a href="' + expected[1] + '">Museum</a>' : '') + '</html>';
  const success = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(true)) });
  assert.equal(success[0].passed, true);
  const missing = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(false)) });
  assert.equal(missing[0].passed, false);
  assert.match(missing[0].error, /Expected changed internal link is missing/);
});

test('existing Texas Data brief CSV changes select one representative dynamic page only', async () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/data/texas-data-download.ts'] });
  assert.deepEqual(plan.selectedPaths, ['/texas-data/texas-population-and-migration-2025']);
  assert.deepEqual(plan.downloadButtonPages, ['/texas-data/texas-population-and-migration-2025']);
  const html = button => '<html><title>Population figures</title><link rel="canonical" href="https://texasdefined.com/texas-data/texas-population-and-migration-2025"><body>'
    + (button ? '<button type="button">Download CSV</button>' : '') + '</body></html>';
  const good = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(true)) });
  assert.equal(good[0].passed, true);
  const bad = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(false)) });
  assert.equal(bad[0].passed, false);
  assert.match(bad[0].error, /missing the server-rendered CSV download button/);
});

test('planner change preserves bounded prior regression surfaces including data CSV', () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['scripts/ci/production-change-scope.mjs'] });
  assert.ok(plan.selectedPaths.includes('/texas-data/texas-population-and-migration-2025'));
  assert.ok(plan.selectedPaths.length + plan.redirectChecks.length <= PAGE_BUDGET);
});

test('destination route article links never masquerade as destination pages in production smoke', () => {
  const routePath = 'src/routes/destination.$slug.tsx';
  const before = 'const view = <div>Original destination detail</div>;';
  const after = `const view = <div>Original destination detail<Link to="/article/\\$slug" params={{ slug: "chip-and-joanna-gaines-magnolia-waco" }}>Gaines</Link></div>;`;
  const plan = buildChangePlan({ baseline, head, changedFiles: [routePath],
    sources: { [routePath]: { before, after } } });
  assert.ok(plan.selectedPaths.includes('/destination/magoffin-home'), 'shared destination route still has real Magoffin live canary');
  assert.ok(!plan.selectedPaths.includes('/destination/chip-and-joanna-gaines-magnolia-waco'),
    'outbound article link slug cannot fabricate a nonexistent destination');
  const articlePath = 'src/data/fixtures/chip-and-joanna-gaines-magnolia-waco.ts';
  const article = 'export const chipJoannaGainesMagnoliaWacoArticle: Article = { slug: "chip-and-joanna-gaines-magnolia-waco", body: [] };';
  const combined = buildChangePlan({ baseline, head, changedFiles: [routePath, articlePath],
    sources: { [routePath]: { before, after }, [articlePath]: { before: '', after: article } } });
  assert.ok(combined.selectedPaths.includes('/article/chip-and-joanna-gaines-magnolia-waco'),
    'the published article route must still get a live production smoke check');
  assert.ok(!combined.selectedPaths.includes('/destination/chip-and-joanna-gaines-magnolia-waco'),
    'combining route and published fixture must not reintroduce the phantom destination');
});

test('standalone Article fixture smoke uses declared canonical slug instead of filename', () => {
  const path = 'src/data/fixtures/chip-joanna-gaines-magnolia-waco.ts';
  const after = 'export const magnoliaArticle: Article = { slug: "chip-and-joanna-gaines-magnolia-waco", title: "Magnolia", body: [] };';
  const plan = buildChangePlan({ baseline, head, changedFiles: [path], sources: { [path]: { before: '', after } } });
  assert.deepEqual(plan.selectedPaths, ['/article/chip-and-joanna-gaines-magnolia-waco']);
  assert.ok(!plan.selectedPaths.includes('/destination/chip-and-joanna-gaines-magnolia-waco'));
});

test('standalone article fixture edits select the owner, not generic homepage samples', async () => {
  const path = 'src/data/fixtures/texas-regions-explained.ts';
  const before = 'export const texasRegionsExplainedArticle: Article = { slug: "texas-regions-explained", body: [] };';
  const after = before.replace('body: []', 'body: [newParagraph]');
  const plan = buildChangePlan({ baseline, head, changedFiles: [path], sources: { [path]: { before, after } } });
  assert.deepEqual(plan.selectedPaths, ['/article/texas-regions-explained']);
  assert.deepEqual(plan.regionGuidePages, ['/article/texas-regions-explained']);
  const html = heading => '<html><title>Texas regions</title><link rel="canonical" href="https://texasdefined.com/article/texas-regions-explained"><body>'
    + (heading ? '<h2>How to use the seven regions when planning a trip</h2>' : '') + '</body></html>';
  const good = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(true)) });
  assert.equal(good[0].passed, true);
  const bad = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(false)) });
  assert.equal(bad[0].passed, false);
  assert.match(bad[0].error, /missing its reader-facing SSR heading/);
});

test('unchanged sibling registry keys are not independently crawled', () => {
  const path = 'src/data/remote-evergreen-internal-links.ts';
  const before = 'const groups = { "history-one": [{ href: "/texas-history" }], "history-two": [{ href: "/texas-history" }] };';
  const after = 'const groups = { "history-one": [{ href: "/texas-history" }], "history-two": [{ href: "/texas-history" }, { href: "/article/history-one" }] };';
  const plan = buildChangePlan({ baseline, head, changedFiles: [path], sources: { [path]: { before, after } } });
  assert.deepEqual(plan.selectedPaths, ['/article/history-two']);
  assert.deepEqual(plan.expectedHrefsByPage['/article/history-two'], ['/article/history-one']);
});

test('static routes normalize TanStack trailing underscores and scope relevant gates', () => {
  const path = 'src/routes/fishing_.structure.tsx';
  const plan = buildChangePlan({ baseline, head, changedFiles: [path], sources: { [path]: { after: `createFileRoute('/fishing_/structure')({});` } } });
  assert.deepEqual(plan.selectedPaths, ['/fishing/structure']);
  assert.equal(plan.groups.financial, false);
});

test('shared runtime changes and missing baseline select representative coverage', () => {
  for (const args of [{ baseline, changedFiles: ['src/routes/__root.tsx'] }, { baseline: null, changedFiles: [] }]) {
    const plan = buildChangePlan({ ...args, head });
    assert.deepEqual(new Set(plan.selectedPaths), new Set(REPRESENTATIVE_PATHS));
    // The horse-racing acceptance is deliberately change-scoped, not a generic
    // shared-release/sitewide crawl. Other representative groups retain prior behavior.
    const { horse_racing, ...regularGroups } = plan.groups;
    assert.equal(horse_racing, false);
    assert.ok(Object.values(regularGroups).every(Boolean));
  }
});

test('horse racing authority is verified only for a racing change, not an unrelated deployment', () => {
  const change = buildChangePlan({ baseline, head, changedFiles: ['src/data/horse-racing-authority.ts'] });
  assert.equal(change.groups.horse_racing, true);
  const unrelated = buildChangePlan({ baseline, head, changedFiles: ['src/routes/__root.tsx'] });
  assert.equal(unrelated.groups.horse_racing, false);
  const workflowOnly = buildChangePlan({ baseline, head, changedFiles: ['.github/workflows/verify-aubrey-football.yml'] });
  assert.equal(workflowOnly.groups.horse_racing, false);
});

test('deleted feature files still select their native gate and large updates disclose sampling', () => {
  const path = 'src/data/articles-large.ts';
  const after = 'const a = [' + Array.from({ length: 80 }, (_, i) => `{ slug: 'article-${i}', title: 'New' }`).join(',') + '];';
  const plan = buildChangePlan({ baseline, head, changedFiles: [path, 'src/data/event-removed.ts'], sources: { [path]: { after } } });
  assert.equal(plan.groups.events, true);
  assert.equal(plan.selectedPaths.length, PAGE_BUDGET);
  assert.equal(plan.candidateCount, 80);
  assert.equal(plan.omittedCount, 40);
  assert.match(plan.coverage, /sample/);
});

test('a shared successful page response satisfies multiple assertions but refresh remains possible', async () => {
  let calls = 0;
  const fetchPage = createProductionPageFetch(async () => { calls++; return new Response('one page', { status: 200 }); });
  for (let i = 0; i < 10; i++) assert.equal(await (await fetchPage(`https://texasdefined.com/page?verify=${i}`)).text(), 'one page');
  assert.equal(calls, 1);
  await fetchPage('https://texasdefined.com/page?verify=retry', {}, true);
  assert.equal(calls, 2);
});

test('failed responses and edge challenges cannot poison the response cache', async () => {
  let calls = 0;
  const fetchPage = createProductionPageFetch(async () => { calls++; return new Response('blocked', { status: calls === 1 ? 500 : 200, headers: calls === 2 ? { 'cf-mitigated': 'challenge' } : {} }); });
  for (let i = 0; i < 4; i++) await fetchPage('https://texasdefined.com/page');
  assert.equal(calls, 3);
});

test('dynamic Road Trips owner verifies the three casino discovery links without a sitewide crawl', async () => {
  const changedFiles = ['src/routes/explore.$category.lazy.tsx'];
  const plan = buildChangePlan({ baseline, head, changedFiles });
  const required = [
    '/explore/casinos',
    '/explore/casinos/near-houston',
    '/explore/casinos/near-dallas-fort-worth',
  ];
  assert.deepEqual(plan.selectedPaths, ['/explore/road-trips']);
  assert.deepEqual(plan.expectedHrefsByPage['/explore/road-trips'], required);
  assert.equal(plan.omittedCount, 0);

  const html = (hrefs) => '<html><title>Texas Road Trips</title>'
    + '<link rel="canonical" href="https://texasdefined.com/explore/road-trips">'
    + '<body><h1>Texas Road Trips</h1>'
    + hrefs.map(href => `<a href="${href}">Read guide</a>`).join('')
    + '</body></html>';
  const valid = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(required)) });
  assert.equal(valid[0].passed, true);
  const missing = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(html(required.slice(0, -1))) });
  assert.equal(missing[0].passed, false);

  const unrelated = buildChangePlan({ baseline, head, changedFiles: ['src/data/texas-birds.ts'] });
  assert.ok(!unrelated.selectedPaths.includes('/explore/road-trips'));
});

test('casino collection edits smoke exactly the existing guides and fail on a missing SSR guide link', async () => {
  const path = 'src/data/texas-casino-guides.ts';
  const currentGuides = text(path);
  const plan = buildChangePlan({ baseline, head, changedFiles: [path], sources: { [path]: { after: currentGuides } } });
  const guides = plan.expectedHrefsByPage['/explore/casinos'];
  assert.equal(guides.length, 9);
  assert.equal(new Set(guides).size, guides.length);
  assert.ok(guides.includes('/explore/casinos/ischoopa-travel-center'));
  assert.ok(guides.includes('/explore/casinos/texas-gaming-laws'));
  assert.deepEqual(plan.expectedHrefsByPage['/explore'], ['/explore/casinos']);
  assert.equal(plan.selectedPaths.length, 11);
  assert.equal(plan.omittedCount, 0);
  assert.ok(plan.selectedPaths.every(p => p === '/explore' || p === '/explore/casinos' || guides.includes(p)));

  const htmlFor = (url, dropLastGuide = false) => {
    const hrefs = url.pathname === '/explore'
      ? ['/explore/casinos']
      : url.pathname === '/explore/casinos'
        ? guides.slice(0, dropLastGuide ? -1 : undefined)
        : [];
    return '<html><title>Texas Defined guide</title><link rel="canonical" href="https://texasdefined.com'
      + url.pathname + '"><body><h1>Visitor guide</h1>'
      + hrefs.map(href => '<a href="' + href + '">Read</a>').join('') + '</body></html>';
  };
  const good = await verifyChangedPages({ plan, head, fetchImpl: async url => new Response(htmlFor(url)) });
  assert.ok(good.every(result => result.passed));
  const missing = await verifyChangedPages({ plan, head, fetchImpl: async url => new Response(htmlFor(url, true)) });
  assert.equal(missing.find(result => result.path === '/explore/casinos')?.passed, false);

  const unrelated = buildChangePlan({ baseline, head, changedFiles: ['src/data/texas-birds.ts'] });
  assert.ok(unrelated.selectedPaths.every(path => !path.startsWith('/explore/casinos')));
});

test('changed-page smoke verifies only selected pages and fails stale plans before HTTP', async () => {
  let calls = 0;
  const fetchImpl = async url => { calls++; return new Response(`<html><title>Page</title><link rel="canonical" href="https://texasdefined.com${url.pathname}"></html>`); };
  const plan = { head, selectedPaths: ['/article/changed'] };
  const results = await verifyChangedPages({ plan, head, fetchImpl });
  assert.deepEqual(results, [{ path: '/article/changed', passed: true, attempt: 1 }]);
  assert.equal(calls, 1);
  await assert.rejects(verifyChangedPages({ plan, head: baseline, fetchImpl }), /stale/);
  assert.equal(calls, 1);
});

test('bad canonical, missing HTML and failed status never pass; retries stay bounded', async () => {
  for (const response of [() => new Response('<html><title>Page</title></html>'), () => new Response('error', { status: 500 }), () => new Response('empty')]) {
    let calls = 0;
    const results = await verifyChangedPages({ plan: { head, selectedPaths: ['/example'] }, head, fetchImpl: async () => { calls++; return response(); } });
    assert.equal(results[0].passed, false);
    assert.equal(calls, 3);
  }
});


test('baseline lookup skips unverified releases and rejects invalid API evidence', async () => {
  const calls = [];
  const fetchImpl = async url => {
    calls.push(url);
    const value = url.includes('/1/statuses') ? [{ state: 'failure' }] : url.includes('/2/statuses') ? [{ state: 'success' }] : [{ id: 1, sha: head }, { id: 2, sha: baseline }];
    return Response.json(value);
  };
  assert.equal(await baselineFromLedger({ repo: 'owner/repo', token: 'fixture', fetchImpl }), baseline);
  assert.equal(calls.length, 3);
  await assert.rejects(baselineFromLedger({ repo: 'owner/repo', token: 'fixture', fetchImpl: async () => new Response('blocked', { status: 403 }) }), /lookup failed/);
  assert.equal(await baselineFromLedger({ repo: 'owner/repo', token: 'fixture', fetchImpl: async () => Response.json([]) }), null);
});


test('semantic query parameters remain separate pages in manual acceptance', async () => {
  let calls = 0;
  const fetchPage = createProductionPageFetch(async () => { calls++; return new Response('page'); });
  await fetchPage('https://texasdefined.com/fishing/plan?view=map&verify=1');
  await fetchPage('https://texasdefined.com/fishing/plan?view=list&verify=2');
  await fetchPage('https://texasdefined.com/fishing/plan?view=map&verify=3');
  assert.equal(calls, 2);
});

test('one duplicate Edinburg museum URL receives a bounded, exact permanent redirect check', async () => {
  const museum = { path: '/destination/museum-south-texas-history-edinburg', target: '/destination/museum-of-south-texas-history-edinburg' };
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/lib/legacy-editorial-redirects.ts'] });
  assert.deepEqual(plan.redirectChecks, [museum]);
  assert.ok(plan.selectedPaths.length + plan.redirectChecks.length <= PAGE_BUDGET);
  const onlyRedirect = { ...plan, selectedPaths: [] };
  const good = await verifyChangedPages({ plan: onlyRedirect, head, fetchImpl: async (_url, init) => {
    assert.equal(init.redirect, 'manual');
    return new Response(null, { status: 301, headers: { location: museum.target } });
  } });
  assert.deepEqual(good.map(row => [row.passed, row.status, row.redirectTo]), [[true, 301, museum.target]]);
  const bad = await verifyChangedPages({ plan: onlyRedirect, head, fetchImpl: async () => new Response(null, { status: 200 }) });
  assert.equal(bad[0].passed, false);
  assert.match(bad[0].error, /Expected HTTP 301/);
  const wrong = await verifyChangedPages({ plan: onlyRedirect, head, fetchImpl: async () => new Response(null, { status: 301, headers: { location: '/destination/unrelated' } }) });
  assert.equal(wrong[0].passed, false);
  assert.match(wrong[0].error, /Incorrect redirect target/);
});


test('closed Battleship authority edits validate the exact canonical SSR page and reject stale visitor guidance', async () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/data/historic-site-authority-full-catalog.ts'] });
  assert.deepEqual(plan.battleshipVisitorPages, ['/destination/battleship-texas']);
  assert.deepEqual(plan.selectedPaths, plan.battleshipVisitorPages);
  const fixture = (correct) => '<html><head><title>Battleship Texas</title><link rel="canonical" href="https://texasdefined.com/destination/battleship-texas"></head><body>'
    + (correct ? 'Three ways to explore while the ship is closed The ship is closed for ordinary boarding Not applicable' : 'Three ways to visit The focused visit Low to moderate')
    + '</body></html>';
  const good = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(fixture(true)) });
  assert.equal(good[0].passed, true);
  const bad = await verifyChangedPages({ plan, head, fetchImpl: async () => new Response(fixture(false)) });
  assert.equal(bad[0].passed, false);
  assert.match(bad[0].error, /generic visitor guidance/);
});

test('Fredericksburg sitemap ownership validates a single canonical page and live sitemap membership', async () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['src/routes/sitemap-explore[.]xml.ts'] });
  assert.deepEqual(plan.fredericksburgSitemapPaths, ['/destination/fredericksburg']);
  assert.ok(plan.selectedPaths.includes('/destination/fredericksburg'));
  const detail = '<html><title>Fredericksburg</title><link rel="canonical" href="https://texasdefined.com/destination/fredericksburg"></html>';
  const checked = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    url.pathname === '/sitemap-explore.xml'
      ? new Response('<urlset><loc>https://texasdefined.com/destination/fredericksburg</loc><loc>https://texasdefined.com/destination/magoffin-home</loc></urlset>')
      : new Response(detail) });
  assert.ok(checked.some(r => r.path === '/sitemap-explore.xml' && r.passed));
  const broken = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    url.pathname === '/sitemap-explore.xml'
      ? new Response('<urlset><loc>https://texasdefined.com/destination/another-town</loc></urlset>')
      : new Response(detail) });
  assert.ok(broken.some(r => r.path === '/sitemap-explore.xml' && !r.passed && /Fredericksburg missing/.test(r.error)));
  const missingMagoffin = await verifyChangedPages({ plan, head, fetchImpl: async url =>
    url.pathname === '/sitemap-explore.xml'
      ? new Response('<urlset><loc>https://texasdefined.com/destination/fredericksburg</loc></urlset>')
      : new Response(detail) });
  assert.ok(missingMagoffin.some(r => r.path === '/sitemap-explore.xml' && !r.passed && /Magoffin Home missing/.test(r.error)));
});

test('four concluded 2026 events are checked on normal and release URLs, without broad event crawling', () => {
  const cases = [
    ['/event/state-fair-classic',
      ['The September 26, 2026 State Fair Classic is complete.', '2026 State Fair Classic: final score and date', 'Grambling State 14'],
      'The 2026 State Fair Classic is scheduled for Saturday'],
    ['/event/floresville-peanut-festival',
      ['The 2026 Floresville Peanut Festival concluded October 10.', 'The completed 2026 festival ran on four days', '2026 Grand Parade was October 10'],
      'Use Saturday for the Grand Parade and full downtown day'],
    ['/event/east-texas-state-fair',
      ['The East Texas State Fair 2026 edition concluded October 4 in Tyler.', '2026 East Texas State Fair: completed', 'Historical 2026 grounds and arena ticket rules'],
      'Use September 25-October 4 as the confirmed 2026 fair run'],
    ['/event/crossroads-of-texas-country-festival',
      ['The October 24, 2026 Crossroads of Texas GO TEXAN Country Festival has concluded',
        '2026 music archive: Jake Worthington', 'CBS Texas — October 25, 2026 post-event report'],
      'The main-stage headline show is scheduled to end at 7:30 p.m.'],
  ];
  for (const [path, required, forbidden] of cases) {
    const good = required.join(' | ');
    assert.doesNotThrow(() => assertCompleted2026EventFacts(path, good, 'release'), path);
    assert.throws(() => assertCompleted2026EventFacts(path, good + ' ' + forbidden, 'visitor'), /still advertises past edition as upcoming/, path);
    assert.throws(() => assertCompleted2026EventFacts(path, '', 'visitor'), /missing verified historical content/, path);
    if (path === '/event/crossroads-of-texas-country-festival') {
      assert.throws(
        () => assertCompleted2026EventFacts(path, '<meta name="robots" content="noindex, follow">' + good, 'visitor'),
        /unexpectedly noindex/,
        'Crossroads exact-location photo must not silently regress to noindex',
      );
    }
  }
  assert.doesNotThrow(() => assertCompleted2026EventFacts('/event/unrelated', '', 'release'));
  const plan = buildChangePlan({ baseline, head, changedFiles: ['scripts/ci/verify-changed-production-pages.mjs'] });
  for (const [path] of cases) assert.ok(plan.eventAuthorityPages.includes(path), 'Exact event canary missing: ' + path);
  assert.ok(plan.selectedPaths.length <= PAGE_BUDGET, 'Exact event canaries must obey production page budget');

});


test('MSR Houston browser verifier changes trigger its real production acceptance', () => {
  const changed = ['scripts/ci/verify-msr-houston-browser.mjs'];
  const plan = buildChangePlan({ baseline, head, changedFiles: changed });
  assert.equal(plan.groups.sports, true,
    'A verifier-only MSR fix must not skip the protected post-deploy sports/MSR Chrome checks');
  const plannerEdit = buildChangePlan({ baseline, head, changedFiles: ['scripts/ci/production-change-scope.mjs'] });
  assert.equal(plannerEdit.groups.sports, true,
    'The release activating this policy must itself rerun the fixed MSR Chrome gate');

  const unrelated = buildChangePlan({ baseline, head, changedFiles: ['src/data/fishing/access-kind.ts'] });
  assert.equal(unrelated.groups.sports, false,
    'Do not trigger unrelated sports QA on fishing-only source edits');
  const workflow = text('.github/workflows/deploy-production.yml');
  assert.match(workflow, /id: live_msr_browser/);
  assert.match(workflow, /steps\.change_scope\.outputs\.sports == 'true'/,
    'Sports scope must control actual MSR production browser execution');
  const msrBrowser = text('scripts/ci/verify-msr-houston-browser.mjs');
  assert.match(msrBrowser, /page\.waitForFunction\(/, 'MSR Chrome must await actual layout readiness');
  assert.ok(msrBrowser.includes('meta[name="viewport"]'), 'MSR mobile gate must verify viewport metadata');
  assert.ok(msrBrowser.includes('css.every(link => Boolean(link.sheet))'),
    'MSR mobile gate must await stylesheet loading after streamed HTTP response');
  assert.ok(msrBrowser.includes('document.documentElement.scrollWidth <= window.innerWidth + 8'),
    'MSR mobile gate must reject actual horizontal page overflow');
  assert.ok(msrBrowser.includes('assert.ok(facts.width <= facts.viewport + 8'),
    'Never remove the independent final overflow assertion');

});

test('protected Worker release rejects stale main before costly work and again before publish', () => {
  const workflow = text('.github/workflows/deploy-production.yml');
  const early = workflow.indexOf('name: Refuse obsolete source before expensive validation');
  const prebuild = workflow.indexOf('name: Refuse obsolete source before production build');
  const finalGuard = workflow.indexOf('name: Refuse superseded Worker revision');
  const install = workflow.indexOf('name: Install dependencies');
  const build = workflow.indexOf('name: Build production bundle');
  const postbuild = workflow.indexOf('name: Refuse superseded source immediately after build');
  const retain = workflow.indexOf('name: Retain bounded old hashed client assets');
  const deploy = workflow.indexOf('name: Deploy TexasDefined Worker');
  assert.ok(early > 0 && early < install, 'Stale source must be rejected before costly npm/build preparation');
  assert.ok(prebuild > install && prebuild < build, 'A newer main merged during validation must prevent obsolete production build');
  assert.ok(postbuild > build && postbuild < retain, 'New postbuild source check must reject obsolete source before old-hash retention and CDN probes');
  assert.ok(finalGuard > retain && finalGuard < deploy, 'Preserve exact latest-main guard immediately before Worker replacement');
  assert.equal((workflow.match(/git ls-remote --exit-code origin refs\/heads\/main/g) ?? []).length, 4,
    'All four ordered freshness gates must verify the actual remote main SHA');
  assert.match(workflow, /group: texasdefined-production[\s\S]*?cancel-in-progress: false/,
    'Do not cancel in-flight Worker replacement or rollback verification to win races');
  assert.match(workflow, /name: Verify current and previous release JS\/CSS on both public origins/,
    'Do not bypass hashed asset continuity checks');
});


test('Alvin authority release checks all three canonical pages, normal visitor copy and exact editorial sitemap rows', async () => {
  const plan = buildChangePlan({ baseline, head, changedFiles: ['scripts/data/verify-alvin-brazoria-authority.mjs'] });
  const paths = ['/city/alvin', '/county/brazoria', '/destination/alvin-historical-museum'];
  assert.deepEqual(plan.alvinAuthorityPages, paths);
  for (const path of paths) assert.ok(plan.selectedPaths.includes(path));
  const origin = 'https://texasdefined.com';
  const contents = {
    '/city/alvin': 'Loren Mozley Maury Maverick Bridge 30,115 July 1, 2025 <a href="/destination/alvin-historical-museum">Museum</a>',
    '/county/brazoria': 'Loren Mozley Guide updated 419,080 Official appraisal district contact details Official tax office contact details <a href="/city/alvin">Alvin</a>',
    '/destination/alvin-historical-museum': 'Loren Mozley Emigrants at Nightfall 2026 $5 12 and under <a href="https://bcsummerpassport.org/sites/">Passport</a><a href="/city/alvin">Alvin</a><a href="/county/brazoria">County</a>',
  };
  const alvinDescription = 'Explore Alvin, Texas: the 1910 railroad depot, historical museum, Nolan Ryan exhibit, Froberg’s Farm, downtown murals and Bob Briscoe Park.';
  const clippedDescription = 'Alvin is a Brazoria County railroad town that began as Morgan, honoring railroad worker Alvin Morgan. After another Texas town was found to use that name,…';
  const alvinMeta = [
    ['name', 'description'],
    ['property', 'og:description'],
    ['name', 'twitter:description'],
  ].map(([attr, key]) => '<meta '+attr+'="'+key+'" content="'+alvinDescription+'">');
  const responseFor = (url, stale = false, staleDate = false, mutateMeta = (tags) => tags) => {
    if (url.pathname === '/sitemap.xml' || url.pathname === '/sitemap-explore.xml') {
      const rows = url.pathname === '/sitemap.xml' ? paths.slice(0,2) : paths.slice(2);
      return new Response('<urlset>' + rows.map(path => '<url><loc>'+origin+path+'</loc><lastmod>'+(staleDate ? '2026-08-04' : '2026-11-24')+'</lastmod></url>').join('') + '</urlset>');
    }
    const body = stale && url.pathname === paths[2] && !url.searchParams.has('deploy_smoke') ? 'Explain the difference between the main historic museum' : contents[url.pathname] + ' 25635261034 26147334682 5822129305 DeGolyer Library No known copyright restrictions';
    const meta = url.pathname === paths[0] ? mutateMeta([...alvinMeta], url).join('') : '';
    return new Response('<html><head><title>Alvin authority</title><link rel="canonical" href="'+origin+url.pathname+'">'+meta+'</head><body>'+body+'</body></html>');
  };
  const good = await verifyChangedPages({ plan, head, fetchImpl: async url => responseFor(url) });
  assert.equal(good.length, 5);
  assert.ok(good.every(row => row.passed), JSON.stringify(good));
  // Each delivery mode must reject the exact old clipped copy, missing tag or
  // duplicate tag independently for all three search/social snippets.
  for (const [index, key] of ['description', 'og:description', 'twitter:description'].entries()) {
    for (const cacheBusted of [true, false]) {
      for (const kind of ['clipped', 'missing', 'duplicate']) {
        const bad = await verifyChangedPages({ plan, head, fetchImpl: async url => responseFor(url, false, false, (tags, target) => {
          if (target.searchParams.has('deploy_smoke') !== cacheBusted) return tags;
          if (kind === 'clipped') tags[index] = tags[index].replace(alvinDescription, clippedDescription);
          else if (kind === 'missing') tags.splice(index, 1);
          else tags.push(tags[index]);
          return tags;
        }) });
        const failure = bad.find(row => row.path === paths[0] && !row.passed);
        assert.ok(failure, JSON.stringify({ key, cacheBusted, kind, bad }));
        assert.ok(failure.error.includes(cacheBusted ? 'cache-busted' : 'ordinary visitor URL'), failure.error);
        assert.ok(failure.error.endsWith('missing, duplicate or clipped '+key), failure.error);
      }
    }
  }
  const stale = await verifyChangedPages({ plan, head, fetchImpl: async url => responseFor(url, true) });
  assert.ok(stale.some(row => row.path === paths[2] && !row.passed && /ordinary visitor URL/.test(row.error)));
  const stalePrice = await verifyChangedPages({ plan, head, fetchImpl: async url => {
    const response = responseFor(url);
    if (url.pathname !== paths[2]) return response;
    return new Response((await response.text()).replace('$5', 'price unknown'));
  } });
  assert.ok(stalePrice.some(row => row.path === paths[2] && !row.passed && /missing \$5/.test(row.error)));
  const oldSitemap = await verifyChangedPages({ plan, head, fetchImpl: async url => responseFor(url, false, true) });
  assert.ok(oldSitemap.some(row => row.path === '/sitemap.xml' && !row.passed));
  assert.ok(oldSitemap.some(row => row.path === '/sitemap-explore.xml' && !row.passed));
});


test('unrelated football-only deploys cannot multiply expensive fishing and Austin live scans', async () => {
  const { shouldRunRepeatedContentAcceptance } = await import('./scope-repeated-content-acceptance.mjs');
  const plan = { head, baseline, shared: false, changedFiles: ['docs/football-authority/PROGRESS.md', 'src/data/high-school-football/program-editorial-b026.ts'] };
  assert.equal(shouldRunRepeatedContentAcceptance(plan, head, 'workflow_run'), false);
  for (const event of ['schedule', 'workflow_dispatch', 'pull_request']) assert.equal(shouldRunRepeatedContentAcceptance(plan, head, event), true);
  for (const uncertain of [null, { ...plan, baseline: null }, { ...plan, shared: true }, { ...plan, head: baseline }, { ...plan, changedFiles: [] }]) {
    assert.equal(shouldRunRepeatedContentAcceptance(uncertain, head, 'workflow_run'), true);
  }
  for (const changed of ['src/routes/$kind.$slug.lazy.tsx', 'src/server-entry.ts', 'package-lock.json', 'src/data/events/texas-event-calendar.server.ts', 'src/data/fishing/fish-species.ts', 'scripts/ci/audit-austin-four-guide-vitals.mjs', 'public/images/example.webp', 'scripts/ci/scope-repeated-content-acceptance.mjs']) {
    assert.equal(shouldRunRepeatedContentAcceptance({ ...plan, changedFiles: [...plan.changedFiles, changed] }, head, 'workflow_run'), true, changed);
  }
  for (const name of ['austin-four-guide-vitals', 'fishing-thirteen-production']) {
    const source = text('.github/workflows/' + name + '.yml');
    assert.match(source, /workflow_dispatch:/);
    assert.match(source, /schedule:/);
    assert.match(source, /workflow_run:/);
    assert.ok(source.includes('production-change-plan-${{ github.event.workflow_run.id }}'));
    assert.ok(source.includes('run-id: ${{ github.event.workflow_run.id }}'));
    assert.ok(source.includes('steps.acceptance_scope.outputs.run'));
    assert.ok(source.includes('scope-repeated-content-acceptance.mjs'));
  }
});


test('proactive civic reader SEO selects exact owners and bounded same-ordinary desktop/mobile cases', () => {
  const group=PROACTIVE_READER_GROUPS['civic-and-vehicle'];
  const paths=Object.keys(group.descriptions), owners=Object.keys(group.owners);
  const legacyVerifier='scripts/ci/verify-reader-seo-production.mjs';
  const legacyScope='scripts/ci/reader-seo-release-scope.mjs';
  const initial=[...owners,PROACTIVE_SCOPE_FILE,legacyVerifier,legacyScope];
  assert.equal(paths.length,12);
  assert.deepEqual(readerSeoPaths(initial),paths);
  assert.deepEqual(readerSeoPaths([...initial].reverse()),paths);
  assert.deepEqual(readerSeoPaths([...owners,PROACTIVE_SCOPE_FILE]),paths);
  const specs=readerSeoBrowserSpecs(paths);
  assert.equal(specs.length,17);
  assert.deepEqual(specs.filter(x=>x.width===390).map(x=>x.path),['/track-texas-drivers-license','/track-texas-drivers-license',...group.landmarks]);
  assert.equal(new Set(specs.map(x=>x.path+'|'+x.origin+'|'+x.width)).size,17);
  for(const [owner,expected] of Object.entries(group.owners)){
    assert.deepEqual(readerSeoPaths([owner]),expected);
  }
  for(const [path,description] of Object.entries(group.descriptions)){
    if(description===null){
      assert.ok(READER_SEO_LANDMARKS.includes(path));
      assert.ok(readerSeoDescriptionValid(path,'An unchanged description.'));
    } else {
      assert.ok(description.length<=160 && readerSeoDescriptionValid(path,description));
      assert.ok(!readerSeoDescriptionValid(path,description+' wrong'));
    }
    for(const missing of [undefined,null,'',' ']) assert.ok(!readerSeoDescriptionValid(path,missing));
  }
  assert.deepEqual(readerSeoPaths(['src/routes/unrelated.tsx']),[]);
  assert.deepEqual(readerSeoPaths([legacyVerifier]),Object.keys(READER_SEO_DESCRIPTIONS));
  assert.deepEqual(readerSeoPaths([legacyScope]),Object.keys(READER_SEO_DESCRIPTIONS));
  assert.equal(readerSeoBrowserSpecs(Object.keys(READER_SEO_DESCRIPTIONS)).length,18);
  assert.throws(()=>readerSeoPaths([PROACTIVE_SCOPE_FILE]),/complete group/);
  assert.throws(()=>readerSeoPaths([PROACTIVE_SCOPE_FILE,owners[0]]),/complete group/);
  assert.throws(()=>readerSeoPaths(initial.filter(x=>x!==owners[0])),/complete group/);
  assert.throws(()=>readerSeoPaths([...initial,'src/routes/corporate-events.tsx']),/legacy reader owners/);
  assert.throws(()=>readerSeoPaths([legacyVerifier,owners[0]]),/budget/);
  assert.throws(()=>readerSeoBrowserSpecs([...paths,...paths]),/budget/);
  assert.throws(()=>readerSeoBrowserSpecs(['/unknown']),/not registered/);
  assert.ok(!paths.includes('/texas-vs/california')&&!paths.includes('/texas-vs/florida'));
  const plan=buildChangePlan({baseline,head,changedFiles:initial,sources:Object.fromEntries(owners.map(path=>[path,{before:'',after:text(path)}]))});
  assert.deepEqual(plan.readerSeoPages,paths);
  assert.ok(plan.selectedPaths.length+plan.redirectChecks.length<=PAGE_BUDGET);
});

test('exact isolated article reader registration has 12 paths and 18 bounded cases',()=>{
  const paths=Object.keys(ARTICLE_META);
  assert.equal(paths.length,12);assert.deepEqual(readerSeoPaths(ARTICLE_PROOF_REGISTRATION),paths);
  assert.deepEqual(readerSeoPaths([...ARTICLE_PROOF_REGISTRATION].reverse()),paths);
  for(const p of ARTICLE_PROOF_REGISTRATION.filter(x=>x!==ARTICLE_PROOF_FILE))assert.throws(()=>readerSeoPaths(ARTICLE_PROOF_REGISTRATION.filter(x=>x!==p)),/isolated four-path/);
  assert.throws(()=>readerSeoPaths([...ARTICLE_PROOF_REGISTRATION,'src/routes/corporate-events.tsx']),/isolated four-path/);
  assert.deepEqual(readerSeoPaths(['src/routes/article.$slug.tsx','src/lib/seo.ts']),[]);
  assert.deepEqual(readerSeoPaths(['scripts/ci/verify-reader-seo-production.mjs']),Object.keys(READER_SEO_DESCRIPTIONS));
  for(const [path,row] of Object.entries(ARTICLE_SOURCE))assert.deepEqual(readerSeoPaths([row.owner]),[path]);
  const cases=readerSeoBrowserSpecs(paths);assert.equal(cases.length,18);assert.equal(new Set(cases.map(x=>x.path+'|'+x.origin+'|'+x.width)).size,18);
  assert.equal(cases.filter(x=>x.width===390).length,6);
  assert.equal(cases.filter(x=>x.origin.includes('workers.dev')).length,2);
  assert.ok(!paths.includes('/article/newmans-castle-bellville-texas'));
  for(const [p,row] of Object.entries(ARTICLE_META)){assert.ok(readerSeoDescriptionValid(p,row.description));assert.ok(!readerSeoDescriptionValid(p,row.description+' wrong'));}
});
test('article reader receipt denies metadata, missing source, date, landmarks and overflow errors',()=>{
  for(const [p,e] of Object.entries(ARTICLE_META)){
    const source=ARTICLE_SOURCE[p];
    const d={title:e.title,descriptions:[[e.description],[e.description],[e.description]],titles:[[e.title],[e.title]],main:1,overflow:false,pageErrors:[],published:source?.published,hrefs:source?.sourceUrls??[]};
    assert.doesNotThrow(()=>validateArticleProof(p,d));
    for(const bad of [{title:'wrong'},{descriptions:[]},{titles:[]},{main:2},{overflow:true},{pageErrors:['failure']}])assert.throws(()=>validateArticleProof(p,{...d,...bad}));
    if(source){assert.throws(()=>validateArticleProof(p,{...d,published:'2026-12-28'}));assert.throws(()=>validateArticleProof(p,{...d,hrefs:[]}));}
  }
});

test('Battleship hydration failure diagnostics retain lifecycle and errors without suppressing strict reader acceptance',()=>{
  const source=readFileSync('scripts/ci/verify-reader-seo-production.mjs','utf8');
  const diagnostic=readFileSync('scripts/ci/battleship-hydration-diagnostic.mjs','utf8');
  const raw=diagnostic.replace(/^export /,'');assert.ok(raw.startsWith('function installBattleshipHydrationTrace()'));
  const listeners={},document={documentElement:{dataset:{}},readyState:'complete'},window={addEventListener:(n,f)=>listeners[n]=f};
  let callback,options,clock=0;
  class MutationObserver{constructor(f){callback=f;}observe(_,o){options=o;}}
  new Function('document','window','MutationObserver','performance',raw+'\ninstallBattleshipHydrationTrace();')(document,window,MutationObserver,{now:()=>++clock});
  assert.deepEqual(options.attributeFilter,['data-td-root-hydrated','data-td-battleship-article-hydrated','data-td-article-hydrated-path','id','class','style','src','href','hidden']);
  const target={nodeType:1,tagName:'DIV',id:'main',className:'',closest:()=>true},added={nodeType:1,tagName:'SECTION',id:'td-stay-nearby',className:'stay'};
  document.documentElement.dataset.tdRootHydrated='1';listeners['texasdefined:root-hydrated']();
  callback([{type:'childList',target,addedNodes:[added],removedNodes:[]}]);
  const before=window.__tdBattleshipHydrationTrace.events.at(-1);assert.equal(before.kind,'main-childlist');assert.equal(before.root,true);assert.equal(before.article,false);assert.equal(before.added[0].id,'td-stay-nearby');
  listeners.error({message:'React418 fixture',error:{stack:'synthetic stack'}});
  document.documentElement.dataset.tdBattleshipArticleHydrated='1';listeners['texasdefined:battleship-article-hydrated']();
  for(let i=0;i<150;i++)callback([{type:'childList',target,addedNodes:[added],removedNodes:[]}]);
  const trace=window.__tdBattleshipHydrationTrace;
  assert.equal(trace.events.length,120);assert.equal(trace.errors.length,1);assert.equal(trace.errors[0].message,'React418 fixture');assert.equal(trace.errors[0].article,false);
  assert.deepEqual(trace.milestones.map(x=>[x.kind,x.article]),[['root-event',false],['article-event',true]]);
  assert.ok(source.includes('assert.equal(rec.pageErrors.length,0)'));
  assert.ok(source.includes('rec.pass=false;report.failures.push'));
  assert.ok(source.includes("if(spec.path==='/article/battleship-texas-bb-35-history-restoration')await page.addInitScript(installBattleshipHydrationTrace)"));
});

test('unsigned article registration retains all 18 cases while exact isolated Battleship diagnostic selects only one',async()=>{
  const verified='e335d822478e5e6fe9df3322668e10c40e6c70c7',failed='5afa00981348dae095a912ade411a0fb54235c6c',head='a'.repeat(40);
  // Exact recorded first successful verified ledger; failed production has no accepted ledger.
  const baseline=await baselineFromLedger({repo:'keeptxred/TexasDefined',token:'synthetic-test-only',fetchImpl:async url=>({ok:true,json:async()=>url.includes('/statuses?')?[{state:'success'}]:[{id:8901788805,sha:verified}]})});
  assert.equal(baseline,verified);
  const p=buildChangePlan({baseline,head,changedFiles:BATTLESHIP_CUMULATIVE_REGISTRATION});
  assert.deepEqual(p.readerSeoPages,Object.keys(ARTICLE_META));assert.equal(readerSeoBrowserSpecs(p.readerSeoPages).length,18);
  const later=buildChangePlan({baseline:failed,head,changedFiles:BATTLESHIP_DIAGNOSTIC_REGISTRATION});
  assert.deepEqual(later.readerSeoPages,['/article/battleship-texas-bb-35-history-restoration']);assert.equal(readerSeoBrowserSpecs(later.readerSeoPages).length,1);
  assert.deepEqual(readerSeoPaths([...BATTLESHIP_CUMULATIVE_REGISTRATION].reverse()),p.readerSeoPages);
  assert.deepEqual(readerSeoPaths([...BATTLESHIP_DIAGNOSTIC_REGISTRATION].reverse()),later.readerSeoPages);
  for(const files of [BATTLESHIP_CUMULATIVE_REGISTRATION,BATTLESHIP_DIAGNOSTIC_REGISTRATION]){
    assert.throws(()=>readerSeoPaths([...files,'src/routes/corporate-events.tsx']),/exact cumulative/);
    assert.throws(()=>readerSeoPaths([...files,files[0]]),/exact cumulative/);
  }
  assert.throws(()=>readerSeoPaths([BATTLESHIP_DIAGNOSTIC_FILE]),/exact cumulative/);
  assert.deepEqual(readerSeoPaths(['scripts/ci/verify-reader-seo-production.mjs','scripts/ci/update-scan-policy.test.mjs']),Object.keys(READER_SEO_DESCRIPTIONS));
});

test('unsigned Angi hydration repair retains original 18 article cases with exact nine-file registration',()=>{
  assert.equal(ANGI_HYDRATION_REPAIR_FILES.length,4);
  assert.equal(ANGI_CUMULATIVE_REGISTRATION.length,9);
  assert.equal(new Set(ANGI_CUMULATIVE_REGISTRATION).size,9);
  const articleRoute='src/routes/article.$slug.tsx';
  const after=text(articleRoute);
  const before=after.replace(/  \/\/ The root shell can commit before this lazy article\.[\s\S]*?\}, \[article\.slug\]\);\n/,'');
  assert.notEqual(before,after);
  const plan=buildChangePlan({baseline,head,changedFiles:ANGI_CUMULATIVE_REGISTRATION,sources:{[articleRoute]:{before,after}}});
  assert.deepEqual(plan.readerSeoPages,Object.keys(ARTICLE_META));
  assert.equal(readerSeoBrowserSpecs(plan.readerSeoPages).length,18);
  assert.deepEqual(readerSeoPaths([...ANGI_CUMULATIVE_REGISTRATION].reverse()),plan.readerSeoPages);
  for(const f of ANGI_HYDRATION_REPAIR_FILES)assert.throws(()=>readerSeoPaths(ANGI_CUMULATIVE_REGISTRATION.filter(x=>x!==f)),/exact cumulative/);
  for(const f of BATTLESHIP_CUMULATIVE_REGISTRATION.filter(x=>x!==BATTLESHIP_DIAGNOSTIC_FILE&&x!==ARTICLE_PROOF_FILE))assert.throws(()=>readerSeoPaths(ANGI_CUMULATIVE_REGISTRATION.filter(x=>x!==f)),/exact cumulative/);
  for(const extra of ['src/routes/corporate-events.tsx',ANGI_CUMULATIVE_REGISTRATION[0]])assert.throws(()=>readerSeoPaths([...ANGI_CUMULATIVE_REGISTRATION,extra]),/exact cumulative/);
  assert.deepEqual(readerSeoPaths(BATTLESHIP_CUMULATIVE_REGISTRATION),plan.readerSeoPages);
  assert.deepEqual(readerSeoPaths(BATTLESHIP_DIAGNOSTIC_REGISTRATION),['/article/battleship-texas-bb-35-history-restoration']);
});

test('Battleship diagnostic drains queued records at event boundaries and retains only structural evidence',()=>{
  const raw=readFileSync('scripts/ci/battleship-hydration-diagnostic.mjs','utf8').replace(/^export /,'');
  const listeners={},body={nodeType:1,tagName:'BODY',id:'',className:'',closest:()=>null};
  const main={nodeType:1,tagName:'MAIN',id:'main',className:'',parentElement:body,closest:()=>main,childNodes:[]};
  const target={nodeType:1,tagName:'DIV',id:'article',className:'',parentElement:main,closest:()=>main};
  const txt={nodeType:3,nodeName:'#text',parentElement:target,nodeValue:'not retained'};
  const html={nodeType:1,tagName:'HTML',dataset:{},id:''};
  const document={documentElement:html,readyState:'complete',getElementById:()=>main},window={addEventListener:(n,f)=>listeners[n]=f};
  let callback,options,clock=0,queue=[];
  class MutationObserver{constructor(f){callback=f;}observe(_,o){options=o;}takeRecords(){const q=queue;queue=[];return q;}}
  new Function('document','window','MutationObserver','performance',raw+'\ninstallBattleshipHydrationTrace();')(document,window,MutationObserver,{now:()=>++clock});
  assert.equal(options.characterData,true);assert.ok(options.attributeFilter.includes('data-td-article-hydrated-path'));
  queue=[{type:'childList',target:body,addedNodes:[{nodeType:1,tagName:'SCRIPT',id:'new-script'}],removedNodes:[]}];
  html.dataset.tdRootHydrated='1';listeners['texasdefined:root-hydrated']();
  const t=window.__tdBattleshipHydrationTrace;
  assert.equal(t.events[0].kind,'document-childlist');assert.equal(t.events[0].observedAt,'root-event');assert.equal(t.events[1].kind,'root-event');assert.deepEqual(t.events[1].snapshot.mainChildren,[]);
  queue=[{type:'attributes',target,attributeName:'style'},{type:'characterData',target:txt}];
  listeners.error({message:'React418 fixture',error:{stack:'synthetic'}});
  assert.equal(t.events[2].kind,'main-attribute');assert.equal(t.events[3].kind,'main-characterdata');assert.equal(t.events[3].observedAt,'error-event');assert.equal(t.events[4].kind,'error');
  assert.ok(!JSON.stringify(t).includes('not retained'));assert.equal(t.errors[0].article,false);assert.equal(t.milestones.length,1);
  html.dataset.tdBattleshipArticleHydrated='1';listeners['texasdefined:battleship-article-hydrated']();assert.equal(t.milestones[1].kind,'article-event');
  for(let i=0;i<150;i++)callback([{type:'childList',target,addedNodes:[target],removedNodes:[]}]);
  assert.equal(t.events.length,120);assert.equal(t.errors.length,1);assert.equal(t.milestones.length,2);
});


test('exact cumulative eleven-path Battleship related reading repair keeps all 18 cases and standalone fixture remains scoped',()=>{
  const files=BATTLESHIP_RELATED_CUMULATIVE_REGISTRATION;
  assert.equal(files.length,11);assert.equal(new Set(files).size,11);
  const expected=Object.keys(ARTICLE_META);
  assert.deepEqual(readerSeoPaths(files),expected);
  assert.deepEqual(readerSeoPaths([...files].reverse()),expected);
  assert.equal(readerSeoBrowserSpecs(expected).length,18);
  assert.deepEqual(readerSeoPaths(ANGI_CUMULATIVE_REGISTRATION),expected);
  for(const x of BATTLESHIP_RELATED_REPAIR_FILES)assert.throws(()=>readerSeoPaths(files.filter(f=>f!==x)),/exact cumulative/);
  for(const x of ['src/routes/corporate-events.tsx',files[0]])assert.throws(()=>readerSeoPaths([...files,x]),/exact cumulative/);
  assert.deepEqual(readerSeoPaths(BATTLESHIP_RELATED_REPAIR_FILES),['/article/battleship-texas-bb-35-history-restoration']);
  assert.deepEqual(readerSeoPaths([BATTLESHIP_RELATED_REPAIR_FILES[0]]),['/article/battleship-texas-bb-35-history-restoration']);
  assert.deepEqual(readerSeoPaths([BATTLESHIP_RELATED_REPAIR_FILES[1]]),[]);
});

test('eleven article AdSense content refresh is an exact separate 18-case registration, not a broad replay',()=>{
  const paths=Object.keys(ADSENSE_ARTICLE_PROOF);
  assert.equal(paths.length,11);assert.equal(ADSENSE_ARTICLE_REGISTRATION.length,19);
  assert.deepEqual(readerSeoPaths(ADSENSE_ARTICLE_REGISTRATION),paths);
  assert.deepEqual(readerSeoPaths([...ADSENSE_ARTICLE_REGISTRATION].reverse()),paths);
  const cases=readerSeoBrowserSpecs(paths);assert.equal(cases.length,18);
  assert.equal(cases.filter(c=>c.width===390).length,11);
  assert.equal(cases.filter(c=>c.width===1366).length,7);
  assert.ok(cases.every(c=>c.origin==='https://texasdefined.com'));
  const combined=ADSENSE_FRONTIER_CUMULATIVE_REGISTRATION;
  assert.equal(combined.length,20);
  assert.deepEqual(readerSeoPaths(combined),paths);
  assert.deepEqual(readerSeoPaths([...combined].reverse()),paths);
  assert.deepEqual(readerSeoBrowserSpecs(readerSeoPaths(combined)),cases);
  for(const f of ADSENSE_ARTICLE_REGISTRATION.filter(x=>x!==ARTICLE_PROOF_FILE))assert.throws(()=>readerSeoPaths(combined.filter(x=>x!==f)),/isolated four-path/);
  for(const f of ['src/routes/corporate-events.tsx','scripts/ci/production-change-scope.mjs',combined[0]])assert.throws(()=>readerSeoPaths([...combined,f]),/isolated four-path/);
  assert.deepEqual(readerSeoPaths([combined.at(-1)]),[]);
  for(const f of ADSENSE_ARTICLE_REGISTRATION.filter(x=>x!==ARTICLE_PROOF_FILE))assert.throws(()=>readerSeoPaths(ADSENSE_ARTICLE_REGISTRATION.filter(x=>x!==f)),/isolated four-path/);
  assert.throws(()=>readerSeoPaths([...ADSENSE_ARTICLE_REGISTRATION,'src/routes/corporate-events.tsx']),/isolated four-path/);
  for(const [p,row] of Object.entries(ADSENSE_ARTICLE_PROOF)){
    assert.deepEqual(readerSeoPaths([row.owner]),[p]);
    const d={title:'Original title',descriptions:[['Original description'],['Original description'],['Original description']],titles:[['Original title'],['Original title']],main:1,overflow:false,pageErrors:[],published:row.published,hrefs:row.sourceUrls,headings:[row.heading],footerHrefs:ADSENSE_ARTICLE_FOOTER};
    assert.doesNotThrow(()=>validateArticleProof(p,d));
    for(const bad of [{headings:[]},{footerHrefs:[]},{hrefs:[]},{published:'2026-12-28'},{main:0},{overflow:true},{pageErrors:['React error']},{descriptions:[['a'],['b'],['c']]},{titles:[['wrong'],['Original title']]}])assert.throws(()=>validateArticleProof(p,{...d,...bad}));
  }
});

test('held reader browser scope is an isolated four-case registration and expects noindex',()=>{
  for(const files of [HELD_READER_BROWSER_REGISTRATION,HELD_READER_BROWSER_COMBINED_REGISTRATION,HELD_READER_KEYBOARD_REPAIR,HELD_READER_KEYBOARD_CUMULATIVE,HELD_READER_KEYBOARD_RECOVERY,HELD_READER_KEYBOARD_RECOVERY_CUMULATIVE,HELD_READER_IMAGE_DELIVERY_REPAIR]){
    assert.deepEqual(readerSeoPaths(files),HELD_READER_PATHS);
    assert.deepEqual(readerSeoPaths([...files].reverse()),HELD_READER_PATHS);
    assert.throws(()=>readerSeoPaths([...files,'src/routes/corporate-events.tsx']),/exact four-path/);
    assert.throws(()=>readerSeoPaths([...files,files[0]]),/exact four-path/);
    for(const f of files.slice(1)){if(files===HELD_READER_KEYBOARD_CUMULATIVE&&f==="src/routes/__root.tsx")continue;assert.throws(()=>readerSeoPaths(files.filter(x=>x!==f)),/exact four-path/);}
  }
  // Exact cumulative production diff from the last signed Worker, not a self-referential manifest-only test.
  const deployedFiles=[".github/workflows/verify-remote-evergreen-production.yml","scripts/ci/held-history-reader-browser-proof.mjs","scripts/ci/reader-postsign-contract.mjs","scripts/ci/reader-seo-release-scope.mjs","scripts/ci/update-scan-policy.test.mjs","scripts/ci/verify-held-history-hero-evidence.mjs","scripts/ci/verify-reader-seo-production.mjs","scripts/ci/verify-remote-evergreen-production.mjs","src/data/held-history-hero-evidence.ts","src/data/queries.ts","src/routes/article.$slug.tsx"];
  assert.deepEqual([...HELD_READER_BROWSER_COMBINED_REGISTRATION].sort(),[...deployedFiles].sort());
  const cumulativePlan=buildChangePlan({baseline:'02bc3fa89e9ef05e5a85267a2ed38e875b1a51b0',head:'837e5f20e53abaa9e3d2a24c26cb1165a212084f',changedFiles:deployedFiles});
  assert.deepEqual(cumulativePlan.readerSeoPages,HELD_READER_PATHS);
  assert.throws(()=>buildChangePlan({changedFiles:deployedFiles.filter(x=>x!=='scripts/ci/reader-postsign-contract.mjs')}),/exact eleven-path/);
  const cumulativeKeyboard=[...deployedFiles,"src/routes/__root.tsx"];
  assert.deepEqual([...HELD_READER_KEYBOARD_CUMULATIVE].sort(),[...cumulativeKeyboard].sort());
  assert.deepEqual(buildChangePlan({baseline:'02bc3fa89e9ef05e5a85267a2ed38e875b1a51b0',head:'2a044d5eb42e9deae9c732f885e7a2d5c06c35f2',changedFiles:cumulativeKeyboard}).readerSeoPages,HELD_READER_PATHS);
  assert.deepEqual(buildChangePlan({changedFiles:HELD_READER_KEYBOARD_REPAIR}).readerSeoPages,HELD_READER_PATHS);
  const recoveryExtra=["scripts/ci/verify-prior-deploy-job-eligibility.mjs","scripts/ci/verify-prior-deploy-job-eligibility.test.mjs",".github/workflows/deploy-production.yml"];
  for(const [files,expected] of [[HELD_READER_KEYBOARD_RECOVERY,[...HELD_READER_KEYBOARD_REPAIR,...recoveryExtra]],[HELD_READER_KEYBOARD_RECOVERY_CUMULATIVE,[...cumulativeKeyboard,...recoveryExtra]]]){assert.deepEqual([...files].sort(),[...expected].sort());assert.deepEqual(buildChangePlan({changedFiles:files}).readerSeoPages,HELD_READER_PATHS);}
  assert.deepEqual(buildChangePlan({changedFiles:HELD_READER_IMAGE_DELIVERY_REPAIR}).readerSeoPages,HELD_READER_PATHS);
  const cases=readerSeoBrowserSpecs(HELD_READER_PATHS);assert.equal(cases.length,4);
  assert.equal(cases.filter(c=>c.width===1366).length,2);assert.equal(cases.filter(c=>c.width===390).length,2);
  assert.deepEqual(readerSeoPaths(['src/routes/article.$slug.tsx']),[]);
  assert.deepEqual(readerSeoPaths(['src/data/held-history-hero-evidence.ts']),HELD_READER_PATHS);
  for(const [path,e] of Object.entries(HELD_READER_EXPECTED)){
    const d={title:e.title+' | Texas Defined',description:e.description,socialDescriptions:[e.description,e.description],socialTitles:[e.title+' | Texas Defined',e.title+' | Texas Defined'],ogWidth:String(e.width),ogHeight:String(e.height),main:1,h1:1,skipTarget:1,overflow:false,emptyMainControls:0,pageErrors:[],keyboardSkipFocused:true,keyboardSkipReached:true,heroWidth:HELD_READER_IMAGE_VARIANTS[path][0].width,heroHeight:HELD_READER_IMAGE_VARIANTS[path][0].height,heroAttrWidth:String(e.width),heroAttrHeight:String(e.height),heroCurrentSrc:'https://texasdefined.com'+HELD_READER_IMAGE_VARIANTS[path][0].path,heroSrcSet:HELD_READER_IMAGE_VARIANTS[path].map(x=>`${x.path} ${x.width}w`).join(', '),heroSizes:'100vw',heroAlt:'Reviewed source image',published:e.published,modified:e.modified,hrefs:[...e.sourceUrls,e.sourcePage,e.license,e.related],headings:[e.heading,'Sources and further reading'],schemaTypes:['Article','WebPage','BreadcrumbList','ImageObject'],image:{width:e.width,height:e.height,license:e.license,acquireLicensePage:e.sourcePage,creator:{name:e.creator}},robots:['noindex, follow, max-image-preview:large','noindex, follow, max-image-preview:large']};
    assert.doesNotThrow(()=>validateHeldReaderEvidence(path,d));
    for(const variant of HELD_READER_IMAGE_VARIANTS[path])assert.doesNotThrow(()=>validateHeldReaderEvidence(path,{...d,heroCurrentSrc:'https://texasdefined.com'+variant.path,heroWidth:variant.width,heroHeight:variant.height}));
    for(const bad of [{robots:['index, follow']},{keyboardSkipFocused:false},{keyboardSkipReached:false},{overflow:true},{heroHeight:900},{heroCurrentSrc:'https://texasdefined.com/media/remote?url=legacy'},{heroCurrentSrc:'https://example.com'+HELD_READER_IMAGE_VARIANTS[path][0].path},{heroSrcSet:'wrong'},{heroAttrWidth:'1600'},{hrefs:[]},{modified:'2026-12-31'},{image:{...d.image,license:'wrong'}},{schemaTypes:[]},{pageErrors:['React error']},{emptyMainControls:1},{socialDescriptions:['wrong','wrong']}])assert.throws(()=>validateHeldReaderEvidence(path,{...d,...bad}));
  }
});

test('native offline skip-to-content keyboard regression (desktop and mobile)', {skip:process.env.GITHUB_ACTIONS!=='true'||process.env.GITHUB_WORKFLOW!=='Merge Gate',timeout:150000},async()=>{
  const {spawn}=await import('node:child_process');
  const {createServer}=await import('node:http');
  const {once}=await import('node:events');
  const {existsSync}=await import('node:fs');
  const {join}=await import('node:path');
  const main=text('src/routes/__root.tsx').match(/<main id="main" tabIndex=\{-1\} className="min-h-screen flex-1">/g);
  assert.equal(main?.length,1,'Root must expose one focusable main without adding a sequential tab stop');
  const header=text('src/components/layout/Header.tsx');
  assert.match(header,/<a href="#main"[^>]*>[\s\S]*?brand\.copy\.skipToContent/);
  const fixture=createServer((req,res)=>{
    assert.equal(req.method,'GET');
    const valid=req.url==='/corrected', negative=req.url==='/negative';
    if(!valid&&!negative){res.writeHead(404);res.end();return;}
    const markup=main[0].replace(' tabIndex={-1}',valid?' tabindex="-1"':'');
    res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});
    res.end('<!doctype html><html><head><title>Offline keyboard fixture</title></head><body><a href="#main">Skip to content</a><nav><a href="#nav">Navigation</a></nav>'+markup+'<h1>Reader</h1><a href="#reader">Reader link</a></main></body></html>');
  });
  fixture.listen(0,'127.0.0.1');await once(fixture,'listening');
  const port=fixture.address().port;
  const executable=process.env.CHROMEWEBDRIVER&&existsSync(join(process.env.CHROMEWEBDRIVER,'chromedriver'))?join(process.env.CHROMEWEBDRIVER,'chromedriver'):execFileSync('which',['chromedriver'],{encoding:'utf8'}).trim();
  const chrome=execFileSync('which',['google-chrome'],{encoding:'utf8'}).trim();
  // Discover a loopback-only free driver port. No remote browser, network or real website.
  const allocator=createServer();allocator.listen(0,'127.0.0.1');await once(allocator,'listening');const driverPort=allocator.address().port;await new Promise(r=>allocator.close(r));
  const driver=spawn(executable,['--port='+driverPort,'--allowed-ips=127.0.0.1'],{stdio:'ignore'});
  const base='http://127.0.0.1:'+driverPort;
  async function command(path,method='GET',body){
    // Chromium creation is comparatively expensive on loaded hosted runners. Bound only
    // the initial session handshake separately; all keyboard and assertion calls retain 10s.
    const timeoutMs=path==='/session'&&method==='POST'?35000:10000;
    let response;
    try{response=await fetch(base+path,{method,headers:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(timeoutMs)});}
    catch(error){throw new Error(`Offline ChromeDriver ${method} ${path} failed within ${timeoutMs}ms (${error?.name??'Error'}: ${error?.message??'unknown'}; cause ${error?.cause?.code??'none'})`,{cause:error});}
    const payload=await response.json();assert.ok(response.ok&&!payload.value?.error,JSON.stringify(payload));return payload.value;
  }
  try{
    let ready=false;
    for(let i=0;i<50;i++){try{if((await command('/status')).ready){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,100));}
    assert.ok(ready,'ChromeDriver did not become ready');
    for(const width of [1366,390]){
      const session=await command('/session','POST',{capabilities:{alwaysMatch:{browserName:'chrome','goog:chromeOptions':{binary:chrome,args:['--headless=new','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-extensions','--disable-sync','--no-first-run','--no-default-browser-check']}}}});
      const prefix='/session/'+session.sessionId;
      try{
        await command(prefix+'/window/rect','POST',{width:Math.max(width,500),height:960});
        await command(prefix+'/goog/cdp/execute','POST',{cmd:'Emulation.setDeviceMetricsOverride',params:{width,height:900,deviceScaleFactor:1,mobile:false}});
        for(const valid of [false,true]){
          await command(prefix+'/url','POST',{url:'http://127.0.0.1:'+port+(valid?'/corrected':'/negative')});
          const evaluate=script=>command(prefix+'/execute/sync','POST',{script,args:[]});
          assert.equal(await evaluate('return innerWidth'),width);
          const key=async value=>{await command(prefix+'/actions','POST',{actions:[{type:'key',id:'keyboard',actions:[{type:'keyDown',value},{type:'keyUp',value}]}]});};
          await key('\uE004');assert.equal(await evaluate("return document.activeElement.getAttribute('href')"),'#main');
          await key('\uE007');
          assert.equal(await evaluate('return location.hash'),'#main');
          assert.equal(await evaluate("return document.activeElement.id==='main'"),valid);
          if(valid){await key('\uE004');assert.equal(await evaluate("return document.activeElement.getAttribute('href')"),'#reader');}
          console.log('OFFLINE_NATIVE_SKIP',JSON.stringify({width,corrected:valid,expectedFocusMatched:true}));
        }
      }finally{await command(prefix,'DELETE');}
    }
  }finally{driver.kill();await new Promise(resolve=>fixture.close(resolve));}
});
