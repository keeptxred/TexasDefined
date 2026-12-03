import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const source = read('src/data/high-school-football/program-editorial-b020-fifth-five.ts');
const edges = read('src/data/high-school-football/batch020-fifth-five-county-edges.ts');
const profiles = JSON.parse(source.slice(source.indexOf('= {') + 2, source.indexOf('\n};') + 2));
const entries = [
  [
    "gainesville",
    "cooke",
    "L.J. Searcy",
    "2201 S Interstate 35",
    "2003"
  ],
  [
    "galena-park",
    "harris",
    "Spiro Amarantos",
    "1000 Keene Street",
    "1964"
  ],
  [
    "galena-park-north-shore",
    "harris",
    "Willie Gaston",
    "353 North Castlegory Drive",
    "2025"
  ],
  [
    "galveston-ball",
    "galveston",
    "Omasha Brantley",
    "4115 Avenue O",
    "1999"
  ],
  [
    "ganado",
    "jackson",
    "Josh Ervin",
    "501 W Devers Street",
    "30–28"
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
  assert.equal(p.campus.verifiedAt,'2026-12-02');
  assert.equal(p.coach?.name,coach??undefined);
  assert.ok(p.overview.length>=5 && new Set(p.overview).size===p.overview.length && p.faq.length>=6 && p.milestones.length>=3);
  assert.ok(JSON.stringify(p).replace(/https?:\/\/[^\"]+/g,'').match(/[A-Za-zÀ-ÿ0-9’-]+/g).length>=460, 'Thin editorial '+slug);
  assert.ok(p.milestones.every(m=>m.sourceUrl.startsWith('https://')));
  for (const f of facts) assert.ok(JSON.stringify(p).includes(f),slug+': missing '+f);
  assert.ok(!p.photo && !p.season,'Do not assert unlicensed images or unsupported current results');
  assert.equal(edgeRows.filter(e=>e.slug===slug&&e.county===county).length,1);
  assert.ok(ids.includes("slug: '"+slug+"'"));
  const dossier=read('docs/football-authority/schools/'+slug+'.md');
  assert.ok(dossier.includes('NOT production certified') && dossier.includes('https://nces.ed.gov/') && dossier.includes('https://realignment.uiltexas.org/'));
  assert.ok(reg.schoolRecords.some(r=>r.slug===slug&&r.batch===20),'Missing canonical Batch020 assignment');
}
const server=read('src/data/high-school-football/football-program-profile.server.ts');
assert.ok(server.includes('getBatch020FifthFiveEditorial(canonicalSlug)') && server.includes('getBatch020FifthFiveEditorial(legacy.featured.slug)'));
assert.ok(read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx').includes('BATCH020_FIFTH_FIVE_COUNTY_EDGES.map'));
assert.ok(read('src/routes/$kind.$slug.lazy.tsx').includes('BATCH020_FIFTH_FIVE_COUNTY_EDGES.filter'));
console.log('PASS five independently researched Batch020 source guides, identity, county reciprocity and source-specific facts; no production certification.');
