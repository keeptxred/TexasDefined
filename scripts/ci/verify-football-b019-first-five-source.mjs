import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { certifiedBatch018 } from './verified-football-b018-certificate.mjs';

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const registry = JSON.parse(read('docs/football-authority/REGISTRY.json'));
const expected = [
  'fort-bend-marshall', 'fort-bend-ridge-point', 'fort-bend-travis',
  'fort-bend-willowridge', 'fort-hancock',
];
const ordered19 = [
  ...expected, 'fort-stockton', 'fort-worth-arlington-heights',
  'fort-worth-benbrook', 'fort-worth-boswell', 'fort-worth-carter-riverside',
  'fort-worth-chisholm-trail', 'fort-worth-diamond-hill-jarvis',
  'fort-worth-dunbar', 'fort-worth-eastern-hills', 'fort-worth-north-side',
  'fort-worth-paschal', 'fort-worth-polytechnic', 'fort-worth-south-hills',
  'fort-worth-southwest', 'fort-worth-trimble-tech',
  'fort-worth-western-hills', 'fort-worth-wyatt',
  'franklin', 'frankston', 'fredericksburg',
];

assert.equal(registry.schoolRecords.length, 1292, 'canonical inventory must not shrink');
assert.equal(registry.batch.number, 19, 'Batch019 active');
assert.deepEqual(registry.batch.slugs, ordered19, 'exact stable cohort; do not reseed inventory');
assert.ok(certifiedBatch018(registry), 'Batch018 75/25 real-Chrome evidence and first 430 certificates intact');
for (const state of ['VERIFIED', 'IMPLEMENTED', 'NOT_REVIEWED']) {
  assert.equal(registry.counts[state], registry.schoolRecords.filter(row => row.status === state).length,
    'all source statuses must match registry counts: ' + state);
}
assert.equal(registry.schoolRecords.filter(row => row.status === 'VERIFIED').length, 430,
  'cannot promote Batch019 from source-only changes');
assert.equal(registry.schoolRecords.filter(row => row.status === 'VERIFIED' && row.batch > 18).length, 0,
  'Batch019 has no valid signed production certificate');

const editorialRoot = read('src/data/high-school-football/program-editorial.ts');
const editorialFile = read('src/data/high-school-football/program-editorial-b019-first-five.ts');
const marker = 'export const BATCH019_FIRST_FIVE_EDITORIAL: Record<string, FootballProgramEditorial> = ';
assert.ok(editorialFile.includes(marker) && editorialFile.trimEnd().endsWith(';'),
  'first cohort must be one typed original module');
const editorial = JSON.parse(editorialFile.slice(editorialFile.indexOf(marker) + marker.length, -2));
assert.deepEqual(Object.keys(editorial), expected, 'each researched school has exactly one own entry');
assert.ok(editorialRoot.includes("import { BATCH019_FIRST_FIVE_EDITORIAL }") &&
          editorialRoot.includes('...BATCH019_FIRST_FIVE_EDITORIAL'),
  'new original school material must be in the canonical public profile');
const server = read('src/data/high-school-football/football-program-profile.server.ts');
assert.ok(server.includes('getFootballProgramEditorial(canonicalSlug)') &&
          server.includes('getFootballProgramEditorial(legacy.featured.slug)'),
  'public and fallback SSR must both resolve the canonical source');

const identity = read('src/data/high-school-football/school-identities.ts');
const identities = [...identity.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]);
assert.equal(new Set(identities).size, identities.length, 'identity slugs must remain unique');
const edgesFile = read('src/data/high-school-football/batch019-first-five-county-edges.ts');
const edgeStart = edgesFile.indexOf('= ');
const edges = JSON.parse(edgesFile.slice(edgeStart + 2, edgesFile.lastIndexOf(' as const;')));
assert.deepEqual(edges.map(edge => edge.slug), expected, 'one distinct physical-campus county edge per school');
assert.deepEqual(edges.map(edge => edge.county),
  ['fort-bend','fort-bend','fort-bend','fort-bend','hudspeth'],
  'Houston-postal Willowridge is Fort Bend, Fort Hancock is Hudspeth');
const county = read('src/routes/$kind.$slug.lazy.tsx');
const school = read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
assert.ok(county.includes('BATCH019_FIRST_FIVE_COUNTY_EDGES.filter'),
  'physical county must link back to the same source-backed campus');
assert.ok(school.includes('BATCH019_FIRST_FIVE_COUNTY_EDGES.map'),
  'campus football profile must link to its independently sourced county');
const graphicSlugs = ['fort-bend-marshall','fort-bend-ridge-point','fort-bend-travis','fort-bend-willowridge'];
for (const slug of graphicSlugs)
  assert.ok(school.includes("'" + slug + "', // Batch019"), 'no original sourced results graphic: ' + slug);
const reused = new Set();
for (const [i, slug] of expected.entries()) {
  const entry = editorial[slug];
  const record = registry.schoolRecords.find(row => row.slug === slug);
  assert.equal(record?.batch, 19, 'batch status wrong for ' + slug);
  assert.equal(record?.status, 'IMPLEMENTED', 'first cohort has to be individually sourced: ' + slug);
  assert.equal(record?.actualProductionVerified, false, 'never claim production verification for ' + slug);
  assert.equal(record?.audit, 'docs/football-authority/schools/' + slug + '.md');
  assert.ok(entry.intro?.length > 250 && entry.seo?.title && entry.seo?.description,
    'school-specific copy and metadata missing: ' + slug);
  assert.ok(entry.overview?.length >= 5 && new Set(entry.overview).size === entry.overview.length,
    'five distinct useful body paragraphs required: ' + slug);
  assert.ok(entry.faq?.length >= 5 && entry.milestones?.length >= 5,
    'not enough individual FAQs and dated milestones: ' + slug);
  assert.ok(entry.development?.body?.length > 200,
    'missing school-specific historical research: ' + slug);
  assert.ok(entry.milestones.every(m => m.sourceUrl?.startsWith('https://') &&
    m.body?.length > 60 && m.title?.length > 10), 'unsourced milestone ' + slug);
  assert.ok(entry.coach?.sourceUrl?.startsWith('https://') &&
    entry.campus?.sourceUrl?.startsWith('https://'), 'current coaching or campus source missing: '+slug);
  assert.ok(!entry.photo && !entry.imageUrl && !entry.schoolLogo,
    'unlicensed school/player/venue photos are prohibited: ' + slug);
  const identityLine = identity.split('\n').find(line=>line.includes("slug: '" + slug + "'"));
  assert.ok(identityLine && /mascot: '[^']+'/.test(identityLine) &&
    /sourceUrl: 'https:\/\//.test(identityLine),
    'must preserve a first-party linked school mascot identity: ' + slug);
  const dossier = read('docs/football-authority/schools/' + slug + '.md');
  assert.ok(dossier.length > 3500 &&
    dossier.includes('NOT merged/deployed/production VERIFIED'),
    'individual evidence and QA blocker not retained: ' + slug);
  const signature = entry.intro.slice(0,80);
  assert.ok(!reused.has(signature), 'generic replicated content across school guides');
  reused.add(signature);
  if(i===3) assert.ok(dossier.includes('Fort Bend County') && dossier.includes('NCES'),
    'Houston mailing city must not change physical county');
  if(i===4) assert.ok(dossier.includes('1986') && dossier.includes('five') &&
    dossier.includes('50–36'), 'direct UIL 1986 victory overrides erroneous summary');
}
assert.ok(registry.batch.implementedOnBranch >= 5 && registry.batch.remainingToImplement <= 20,
  'do not lose completed school audit work');
console.log('PASS Batch019 first five unique researched guides, true county reciprocity, original results art, 430 historical production certificates, zero new premature VERIFIED');
