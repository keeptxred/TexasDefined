import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkHomepageHtml, verifyHomepageProduction, extractLexingtonReadingMinutes, extractDiscoveryArticleCards, extractGenericArticleReadingMinutes, EXPECTED_LEXINGTON_READING_MINUTES, expectedHomepageHeading } from './verify-homepage-fresh-production.mjs';

const valid = [
  '<!doctype html><html><head>',
  '<link rel="canonical" href="https://texasdefined.com/">',
  '<meta name="robots" content="index, follow"></head><body><main>',
  `<h1>${expectedHomepageHeading().replaceAll('&', '&amp;')}</h1>`,
  '<section><h2>USS Lexington (CV-16): The Blue Ghost, World War II Aircraft Carrier and Corpus Christi Museum</h2>',
  '<a href="/article/uss-lexington-cv16-history-visitor-guide">Read the story</a>',
  `<p>About ${EXPECTED_LEXINGTON_READING_MINUTES} minutes</p></section>`,
  '<p>Share a correction or firsthand Texas tip →</p>',
  '<details><summary>Explore more outdoor, river, city and regional guides</summary></details>',
  '<p>CASI Terlingua International Chili Championship at Rancho CASI de los Chisos</p>',
  '</main></body></html>',
].join('');
const validArticle = [
  '<!doctype html><html><head><title>USS Lexington</title></head><body><main>',
  '<h1>USS Lexington (CV-16): The Blue Ghost, World War II Aircraft Carrier and Corpus Christi Museum</h1>',
  `<p>By Texas Defined History &amp; Heritage Desk · About ${EXPECTED_LEXINGTON_READING_MINUTES} minutes</p>`,
  '</main></body></html>',
].join('');

test('a fresh source-rendered homepage passes visible editorial and indexability markers', () => {
  assert.deepEqual(checkHomepageHtml(valid, 'text/html; charset=utf-8').failures, []);
});

test('thanksgiving 2026 live parity requires Happy Thanksgiving and rejects stale evergreen HTML', () => {
  const heading = (value) => valid.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, '<h1>' + value + '</h1>');
  const holiday = new Date('2026-11-26T18:00:00.000Z');
  const outside = new Date('2026-11-27T06:00:00.000Z');
  assert.equal(expectedHomepageHeading(holiday), 'Happy Thanksgiving');
  assert.equal(expectedHomepageHeading(new Date('2026-11-27T05:59:59.999Z')), 'Happy Thanksgiving');
  assert.equal(expectedHomepageHeading(new Date('2026-11-29T18:00:00.000Z')), 'The places, stories & life of Texas');
  assert.equal(expectedHomepageHeading(outside), 'The places, stories & life of Texas');
  assert.ok(!checkHomepageHtml(heading('Happy Thanksgiving'), 'text/html', holiday).failures.includes('expectedHomepageTitle'));
  assert.ok(checkHomepageHtml(heading('The places, stories &amp; life of Texas'), 'text/html', holiday).failures.includes('expectedHomepageTitle'));
  assert.ok(checkHomepageHtml(heading('Happy Thanksgiving'), 'text/html', outside).failures.includes('expectedHomepageTitle'));
  assert.ok(!checkHomepageHtml(heading('The places, stories &amp; life of Texas'), 'text/html', outside).failures.includes('expectedHomepageTitle'));
});

test('rejects cached previous layout, generic Terlingua copy, noindex and wrong canonical', () => {
  const previous = valid.replace('Share a correction or firsthand Texas tip →', 'Old homepage')
    .replace('Explore more outdoor, river, city and regional guides', 'Need a Texas answer, not another destination?')
    .replace('Rancho CASI de los Chisos', 'Major annual event in Terlingua')
    .replace('https://texasdefined.com/', 'https://example.com/')
    .replace('index, follow', 'noindex, follow');
  const errors = checkHomepageHtml(previous, 'text/html').failures;
  for (const expected of ['editorialContact', 'compactDisclosure', 'noDuplicateBand',
    'canonical', 'indexable', 'noUnfixedCasi']) assert.ok(errors.includes(expected), expected);
});

test('checks fresh origins with bounded cache-busted requests and a persisted audit report', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'td-home-live-'));
  try {
    const requests = [];
    const result = await verifyHomepageProduction({
      origins: ['https://texasdefined.com', 'https://direct.example.com'],
      probe: 'test-commit', attempts: 1, reportPath: join(dir, 'report.json'),
      fetchImpl: async (url, opts) => {
        requests.push({ url: String(url), opts });
        return new Response(url.pathname.startsWith('/article/') ? validArticle : valid, {
          status: 200, headers: { 'Content-Type': 'text/html' },
        });
      },
    });
    assert.equal(result.state, 'verified');
    assert.equal(requests.length, 4);
    assert.equal(requests.filter(r => r.url.includes('_td_homepage_fresh=test-commit-1')).length, 2);
    assert.equal(requests.filter(r => r.url.includes('_td_lexington_fresh=test-commit-1')).length, 2);
    assert.ok(requests.every(r => r.opts.headers['Cache-Control'].includes('no-cache')));
    const entries = JSON.parse(readFileSync(join(dir, 'report.json'))).checks;
    assert.equal(entries.length, 2);
    assert.ok(entries.every(r => r.homepageLexingtonReadingMinutes === EXPECTED_LEXINGTON_READING_MINUTES));
    assert.ok(entries.every(r => r.article?.readingMinutes === EXPECTED_LEXINGTON_READING_MINUTES));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('never treats an old HTML snapshot or unavailable origin as a successful release', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'td-home-live-'));
  try {
    const reportPath = join(dir, 'report.json');
    await assert.rejects(() => verifyHomepageProduction({
      origins: ['https://texasdefined.com'], reportPath, attempts: 2,
      fetchImpl: async () => new Response('<html><h1>Old homepage</h1></html>', {
        status: 200, headers: { 'Content-Type': 'text/html' },
      }),
    }), /Live homepage parity failed/);
    const report = JSON.parse(readFileSync(reportPath));
    assert.equal(report.state, 'failed');
    assert.equal(report.checks.length, 2);
    assert.ok(report.checks.every(r => r.failures.includes('editorialContact')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('reading time extraction anchors to USS Lexington heading, not unrelated cards or JSON', () => {
  assert.equal(extractLexingtonReadingMinutes(valid), EXPECTED_LEXINGTON_READING_MINUTES);
  assert.equal(extractLexingtonReadingMinutes(validArticle), EXPECTED_LEXINGTON_READING_MINUTES);
  assert.equal(extractLexingtonReadingMinutes('<h2>Other story</h2><p>About 9 minutes</p>'), null);
  assert.ok(checkHomepageHtml(valid.replace(
    `About ${EXPECTED_LEXINGTON_READING_MINUTES} minutes`, 'About 18 minutes',
  )).failures.includes('lexingtonHomepageReadTime'));
});

test('rejects a mismatched USS Lexington article even when the homepage checks pass', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'td-lexington-live-'));
  try {
    const reportPath = join(dir, 'report.json');
    await assert.rejects(verifyHomepageProduction({
      origins: ['https://texasdefined.com'], attempts: 1, reportPath,
      fetchImpl: async (url) => new Response(
        url.pathname.startsWith('/article/')
          ? validArticle.replace(
            `About ${EXPECTED_LEXINGTON_READING_MINUTES} minutes`,
            'About 18 minutes',
          )
          : valid,
        { status: 200, headers: { 'Content-Type': 'text/html' } },
      ),
    }), /lexington-article-reading-time/);
    const report = JSON.parse(readFileSync(reportPath));
    assert.equal(report.state, 'failed');
    assert.equal(report.checks[0].article.readingMinutes, 18);
    assert.ok(report.checks[0].failures.includes('lexington-reading-time-disagreement'));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('never accepts an outdated 18-minute homepage even if its linked article is current', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'td-lexington-home-'));
  try {
    const requests = [];
    await assert.rejects(verifyHomepageProduction({
      origins: ['https://texasdefined.com'], attempts: 1,
      reportPath: join(dir, 'report.json'),
      fetchImpl: async url => {
        requests.push(String(url));
        return new Response(valid.replace(
          `About ${EXPECTED_LEXINGTON_READING_MINUTES} minutes`,
          'About 18 minutes',
        ), { status: 200, headers: { 'Content-Type': 'text/html' } });
      },
    }), /lexingtonHomepageReadTime/);
    assert.equal(requests.length, 1, 'skip the article fetch when homepage parity already fails');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('editorial homepage rotation can hide USS Lexington without failing live health', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'td-lexington-rotation-'));
  try {
    const rotated = valid.replace(
      'USS Lexington (CV-16): The Blue Ghost, World War II Aircraft Carrier and Corpus Christi Museum',
      'A different Texas history feature',
    );
    assert.equal(checkHomepageHtml(rotated).failures.length, 0);
    const requests = [];
    const result = await verifyHomepageProduction({
      origins: ['https://texasdefined.com'], attempts: 1,
      reportPath: join(dir, 'report.json'),
      fetchImpl: async url => {
        requests.push(String(url));
        return new Response(rotated, { status: 200, headers: { 'Content-Type': 'text/html' } });
      },
    });
    assert.equal(result.state, 'verified');
    assert.equal(result.checks[0].lexingtonFeatured, false);
    assert.equal(requests.length, 1, 'no article fetch for an unfeatured article');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('daily watchdog fails closed on homepage live and field-vitals check failures', () => {
  const workflow = readFileSync('.github/workflows/site-quality-watchdog.yml', 'utf8');
  const match = workflow.match(/      - name: Fail workflow when any quality check fails\n        if: ([^\n]+)\n        run: \|/);
  assert.ok(match, 'missing explicit final watchdog failure gate');
  for (const check of ['quality', 'homepage_live', 'homepage_vitals']) {
    assert.ok(match[1].includes(`steps.${check}.outcome == 'failure'`),
      `${check} failure must mark the job failed`);
  }
  const issuePosition = workflow.indexOf('      - name: Open or update watchdog issue');
  const gatePosition = workflow.indexOf('      - name: Fail workflow when any quality check fails');
  assert.ok(issuePosition !== -1 && gatePosition > issuePosition,
    'write the linked diagnostic issue before failing the job');
});


test('rotating discovery card times are discovered without an article whitelist', () => {
  const home = [
    '<article><a href="/article/texas-wine-country">Wine country</a><p>About 8 minutes</p></article>',
    '<article><a href="/article/scenic-drives-in-texas">Scenic</a><p>About 10 minutes</p></article>',
    '<article><a href="/article/fredericksburg-johnson-city-historic-road-trip">History</a><p>About 11 minutes</p></article>',
    '<article><a href="/article/texas-pecos-river-guide">Pecos</a><p>About 5 minutes</p></article>',
    '<article><a href="/article/missing-detail">Unverified</a><p>Read the guide</p></article>',
  ].join('');
  assert.deepEqual(extractDiscoveryArticleCards(home).map(a => [a.slug, a.readingMinutes]), [
    ['texas-wine-country', 8], ['scenic-drives-in-texas', 10],
    ['fredericksburg-johnson-city-historic-road-trip', 11],
    ['texas-pecos-river-guide', 5], ['missing-detail', null],
  ]);
  assert.equal(extractGenericArticleReadingMinutes(
    '<main><h1>Scenic Drives in Texas</h1><p>By Texas Defined · About 10 minutes</p></main>'
  ), 10);
});

test('live verifier fails on any homepage article-card/detail mismatch, not just Lexington', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'td-card-parity-'));
  try {
    const homepage = valid.replace('</main>', [
      '<article><a href="/article/texas-wine-country">Wine country</a><p>About 23 minutes</p></article>',
      '<article><a href="/article/scenic-drives-in-texas">Scenic drives</a><p>About 10 minutes</p></article>',
      '</main>',
    ].join(''));
    await assert.rejects(() => verifyHomepageProduction({
      origins: ['https://texasdefined.com'], attempts: 1,
      reportPath: join(dir, 'report.json'),
      fetchImpl: async (url) => new Response(
        url.pathname === '/article/texas-wine-country'
          ? '<html><h1>Wine country</h1><p>About 8 minutes</p></html>'
          : url.pathname === '/article/scenic-drives-in-texas'
            ? '<html><h1>Scenic Drives</h1><p>About 10 minutes</p></html>'
            : url.pathname.startsWith('/article/') ? validArticle : homepage,
        { status: 200, headers: { 'Content-Type': 'text/html' } }
      ),
    }), /article-card-reading-time-disagreement:texas-wine-country/);
    const report = JSON.parse(readFileSync(join(dir, 'report.json')));
    assert.equal(report.checks[0].discoveryCards.length, 2);
    assert.equal(report.checks[0].discoveryCards[0].displayedMinutes, 23);
    assert.equal(report.checks[0].discoveryCards[0].detailMinutes, 8);
    assert.deepEqual(report.checks[0].discoveryCards[1].failures, []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('detail freshness stays bounded without skipping, accepting timeout, or relaxing parity', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'td-card-concurrency-'));
  try {
    const slugs = Array.from({length:7}, (_,i) => `fixture-card-${i}`);
    const homepage = valid.replace('</main>', slugs.map(slug =>
      `<article><a href="/article/${slug}">Fixture article</a><p>About 8 minutes</p></article>`).join('')+'</main>');
    const origins = ['https://texasdefined.com','https://texasdefined-site.freddy-coppola.workers.dev'];
    let active=0, max=0, seen=[];
    const html = markup => new Response(markup,{headers:{'Content-Type':'text/html'}});
    const makeFetch = (fail) => async url => {
      if (url.pathname === '/') return html(homepage);
      if (url.pathname.includes('uss-lexington')) return html(validArticle);
      assert.ok(url.searchParams.has('_td_readtime_fresh'));
      const slug=url.pathname.split('/').at(-1);
      seen.push(url.origin+':'+slug);active++;max=Math.max(max,active);
      try {
        await new Promise(resolve=>setImmediate(resolve));
        if(max>3) throw Error('fixture rejects burst above 3');
        if(fail&&slug===slugs[3]) throw new DOMException('fixture detail timeout','TimeoutError');
        return html('<main><h1>Fixture</h1><p>About 8 minutes</p></main>');
      } finally {active--;}
    };
    const opt={origins,attempts:1,reportPath:join(dir,'report.json')};
    const result=await verifyHomepageProduction({...opt,fetchImpl:makeFetch(false)});
    assert.equal(max,3);assert.equal(seen.length,14);
    assert.deepEqual(result.checks.map(x=>x.discoveryCards.map(c=>c.slug)),[slugs,slugs]);
    max=0;seen=[];
    await assert.rejects(()=>verifyHomepageProduction({...opt,fetchImpl:makeFetch(true)}), /article-request-failed:fixture-card-3/);
    const report=JSON.parse(readFileSync(opt.reportPath,'utf8'));
    assert.equal(report.state,'failed');assert.equal(max,3);assert.equal(seen.length,14);
    assert.ok(report.checks.every(x=>x.discoveryCards[3].detailMinutes===null&&x.discoveryCards[3].status===null));
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
