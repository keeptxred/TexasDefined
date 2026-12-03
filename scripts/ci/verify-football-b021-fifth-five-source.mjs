import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const source = read('src/data/high-school-football/program-editorial-b021-fifth-five.ts');
const edges = read('src/data/high-school-football/batch021-fifth-five-county-edges.ts');
const profiles = JSON.parse(source.slice(source.indexOf('= {') + 2, source.indexOf('\n};') + 2));
const entries = [
  [
    "glen-rose",
    "somervell",
    null,
    "901 Stadium Drive, Glen Rose, TX 76043",
    "2022"
  ],
  [
    "godley",
    "johnson",
    "Danny Dudgeon",
    "9501 N. Highway 171, Godley, TX 76044",
    "2022"
  ],
  [
    "goldthwaite",
    "mills",
    null,
    "1509 Hannah Valley Road, Goldthwaite, TX 76844",
    "1985"
  ],
  [
    "goliad",
    "goliad",
    null,
    "749 Tiger Drive, Goliad, TX 77963",
    "2024"
  ],
  [
    "gonzales",
    "gonzales",
    "Lyndon Hamilton",
    "1801 North Sarah Dewitt Drive, Gonzales, TX 78629",
    "2011"
  ]
];
assert.equal(Object.keys(profiles).length, 5);
const edgeRows=JSON.parse(edges.slice(edges.indexOf('= [')+2,edges.indexOf(' as const;')));
const reg=JSON.parse(read('docs/football-authority/REGISTRY.json'));
const ids=read('src/data/high-school-football/school-identities.ts');
for (const [slug,county,coach,address,...facts] of entries) {
  const p=profiles[slug];
  assert.equal(p.slug,slug);
  assert.ok(p.campus.address.includes(address));
  assert.equal(p.campus.verifiedAt,'2026-12-03');
  assert.equal(p.coach?.name,coach??undefined);
  assert.ok(p.overview.length>=5 && new Set(p.overview).size===p.overview.length && p.faq.length>=6 && p.milestones.length>=3);
  assert.ok(JSON.stringify(p).replace(/https?:\/\/[^\"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460, 'Thin editorial '+slug);
  assert.ok(p.milestones.every(m=>m.sourceUrl.startsWith('https://')));
  for (const f of facts) assert.ok(JSON.stringify(p).includes(f),slug+': missing '+f);
  assert.ok(!p.photo && !p.season,'Do not assert unlicensed images or unsupported current results');
  assert.equal(edgeRows.filter(e=>e.slug===slug&&e.county===county).length,1);
  assert.ok(ids.includes("slug: '"+slug+"'"));
  const dossier=read('docs/football-authority/schools/'+slug+'.md');
  assert.ok(dossier.includes('NOT production certified') && (dossier.includes('https://nces.ed.gov/') || dossier.includes('https://www.garlandisdschools.net/rhs/about/school-spirit-history')) && (slug==='geneva-boerne'?dossier.includes('https://tapps.biz/')&&dossier.includes('No UIL classification'):dossier.includes('https://realignment.uiltexas.org/')));
  assert.ok(reg.schoolRecords.some(r=>r.slug===slug&&r.batch===21),'Missing canonical Batch021 assignment');
}
const server=read('src/data/high-school-football/football-program-profile.server.ts');
assert.ok(server.includes('getBatch021FifthFiveEditorial(canonicalSlug)') && server.includes('getBatch021FifthFiveEditorial(legacy.featured.slug)'));
assert.ok(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx').includes('BATCH021_FIFTH_FIVE_COUNTY_EDGES.map'));
assert.ok(read('src/routes/$kind.$slug.lazy.tsx').includes('BATCH021_FIFTH_FIVE_COUNTY_EDGES.filter'));
console.log('PASS five independently researched Batch021 source guides, identity, county reciprocity and source-specific facts; no production certification.');
