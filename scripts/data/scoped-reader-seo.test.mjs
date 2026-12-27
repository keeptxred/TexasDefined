import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanMetaDescription } from '../../src/lib/seo-snippet-trim.ts';
import { TEXAS_VS_STATES, texasVsCanonicalPath } from '../../src/data/texas-vs-states-index.ts';

const read = path => readFileSync(path, 'utf8');
const cases = [
  [
    "corporate events",
    "src/routes/corporate-events.tsx",
    "description: 'Find source-backed Texas corporate event venues in Houston, DFW, Austin, San Antonio, Bryan–College Station and more. Compare group size and budget.'",
    "Find source-backed Texas corporate event venues in Houston, DFW, Austin, San Antonio, Bryan–College Station and more. Compare group size and budget."
  ],
  [
    "Old West",
    "src/routes/texas-old-west.tsx",
    "const description = \"Explore Texas ranching, cattle trails, frontier forts, Buffalo Soldiers, Native history, longhorns, rodeo and dance halls beyond the cowboy myth.\";",
    "Explore Texas ranching, cattle trails, frontier forts, Buffalo Soldiers, Native history, longhorns, rodeo and dance halls beyond the cowboy myth."
  ],
  [
    "Texas flag",
    "src/routes/texas-flag.tsx",
    "description: \"Compare the 1836 Burnet flag and the 1839 Lone Star flag, with primary records, design meaning, adoption history and Texas display rules.\",",
    "Compare the 1836 Burnet flag and the 1839 Lone Star flag, with primary records, design meaning, adoption history and Texas display rules."
  ],
  [
    "Lubbock music",
    "src/routes/lubbock-music-history.tsx",
    "description: \"Trace Lubbock's music history through local radio, Buddy Holly, the Crickets and the wider West Texas network that shaped early rock and roll.\",",
    "Trace Lubbock's music history through local radio, Buddy Holly, the Crickets and the wider West Texas network that shaped early rock and roll."
  ],
  [
    "Editorial Policy",
    "src/routes/editorial-policy.tsx",
    "const searchDescription = \"Texas Defined's editorial policy explains bylines, sourcing, verification, corrections, independence, automated tools and the limits of editorial guidance.\";",
    "Texas Defined's editorial policy explains bylines, sourcing, verification, corrections, independence, automated tools and the limits of editorial guidance."
  ],
  [
    "Sourcing Methodology",
    "src/routes/sourcing-methodology.tsx",
    "const searchDescription = \"How Texas Defined evaluates official, primary, archival and secondary sources, records verification dates and separates documented facts from analysis.\";",
    "How Texas Defined evaluates official, primary, archival and secondary sources, records verification dates and separates documented facts from analysis."
  ],
  [
    "Citation Guide",
    "src/routes/citation-guide.tsx",
    "const searchDescription = 'Learn how to cite Texas Defined guides and datasets using canonical URLs, source precedence, dates and machine-readable reference resources.';",
    "Learn how to cite Texas Defined guides and datasets using canonical URLs, source precedence, dates and machine-readable reference resources."
  ],
  [
    "Texas vs hub",
    "src/routes/texas-vs-every-state.tsx",
    "const description = \"Compare Texas with all 49 other U.S. states across living costs, housing, taxes, jobs, climate, geography and everyday life in one consistent guide.\";",
    "Compare Texas with all 49 other U.S. states across living costs, housing, taxes, jobs, climate, geography and everyday life in one consistent guide."
  ],
  [
    "Painted Churches how-to-read",
    "src/routes/explore.painted-churches.how-to-read.tsx",
    "const description = \"Learn to read Texas Painted Churches on a visit: architecture, visual illusion, decorative techniques, symbols, immigrant context and preservation.\";",
    "Learn to read Texas Painted Churches on a visit: architecture, visual illusion, decorative techniques, symbols, immigrant context and preservation."
  ]
];
function complete(description) {
  assert.equal(cleanMetaDescription(description), description, 'Description must survive the real metadata budget unchanged');
  assert.match(description, /[.!?]$/);
}
test('nine exact source descriptions preserve complete search wording', () => {
  for (const [label,path,marker,description] of cases) {
    const source = read(path);
    assert.ok(source.includes(marker), label + ': missing exact reader-scoped snippet');
    complete(description);
    if (marker.startsWith('const searchDescription')) {
      assert.ok(source.includes('description: searchDescription'), label + ': search-only description must be consumed by metadata');
      assert.ok(source.includes('const description = '), label + ': original reader-facing copy must remain separate');
    }
  }
});
test('47 canonical state comparisons fit both source templates without clipping; the two legacy aliases remain separate', () => {
  const source = read('src/routes/texas-vs.$state.tsx');
  const match = /const description = priorityMoveIntent\s*\? `([^\n]+)`\s*:\s*`([^\n]+)`;/.exec(source);
  assert.ok(match, 'Both comparison search descriptions must remain present');
  assert.equal(match[1], "Moving from ${loaderData.name} to Texas? Compare housing, taxes, jobs, climate, transportation and everyday costs using official sources and planning tools.");
  assert.equal(match[2], "Compare Texas and ${loaderData.name} on taxes, housing, jobs, living costs, climate, transportation and everyday life using official state-specific data.");
  const priority = new Set(['California', 'New York', 'Illinois', 'Florida', 'Colorado']);
  const rendered = TEXAS_VS_STATES.filter(name => texasVsCanonicalPath(name).startsWith('/texas-vs/'));
  assert.equal(rendered.length, 47);
  assert.equal(texasVsCanonicalPath('California'), '/article/texas-vs-california-differences');
  assert.equal(texasVsCanonicalPath('Florida'), '/article/texas-vs-florida-differences');
  for (const name of rendered) {
    const template = priority.has(name) ? match[1] : match[2];
    const description = template.replace('${loaderData.name}', name);
    complete(description);
    assert.ok(description.includes(name) && description.includes('taxes'), name + ': state context lost');
  }
});
test('five proven reader wrappers do not duplicate the single shared root main landmark', () => {
  const root = read('src/routes/__root.tsx');
  assert.equal((root.match(/<main\b[^>]*\bid="main"/g) ?? []).length, 1);
  for (const path of [
    'src/routes/corporate-events.lazy.tsx',
    'src/routes/texas-symbols.lazy.tsx',
    'src/routes/texas-vs.$state.tsx',
    'src/routes/things-unique-to-texas_.methodology.tsx',
    'src/routes/explore.painted-churches.how-to-read.tsx',
  ]) {
    const source = read(path);
    assert.ok(!/<\/?main\b/i.test(source), path + ': inner main landmark reintroduced');
    assert.ok(!/\bid=["']main["']/i.test(source), path + ': duplicate skip-link target');
  }
  const corporate = read('src/routes/corporate-events.lazy.tsx');
  assert.ok(corporate.includes('<div data-corporate-hydrated='));
  const browser = read('scripts/ci/verify-corporate-events-browser.mjs');
  assert.ok(browser.includes('main#main [data-corporate-hydrated="true"]'));
  assert.ok(browser.includes("page.locator('main').count()"));
  assert.ok(browser.includes("page.locator('[id=\"main\"]').count()"));
  assert.ok(browser.includes("head meta[name=\"description\"]"));
});
test('negative snippet budget control remains fail-closed', () => {
  assert.throws(() => complete('A deliberately overlong sentence '.repeat(10) + '.'));
  assert.throws(() => complete('An incomplete thought'));
});
