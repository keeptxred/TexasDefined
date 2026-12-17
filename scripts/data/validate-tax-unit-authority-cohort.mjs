import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const { records, reviewedOn, recheckBy } = JSON.parse(readFileSync('src/data/property/tax-unit-authority-cohort.json','utf8'));
const intended = 'harris-county-mud-151 ricewood-mud harris-county-mud-457 cypress-fairbanks-isd harris-county-mud-528 galveston-county-fwsd-6-tiki carrollton-farmers-branch-isd tomball-isd beaumont-isd jarrell-isd galena-park-isd brazoria-county-mud-28 gladewater-isd westlake-mud-1 harris-county-mud-119 harris-county-mud-304 spring-isd collin-county-mud-cr412 harris-county-mud-109 harris-county-mud-130 harris-county-mud-460 harris-county-mud-504 iowa-park kendall-county-wcid-2a reid-road-mud-1'.split(' ');
assert.deepEqual(records.map(x=>x.slug),intended,'exact scoped cohort');
assert.equal(new Set(records.map(x=>x.insight)).size,25,'unique local analysis');
assert.equal(new Set(records.map(x=>x.verify)).size,25,'unique parcel guidance');
assert.ok(Date.parse(recheckBy)>Date.parse(reviewedOn));
for (const item of records) {
  const label = item.slug;
  assert.ok(item.identifier.length>=8 && item.county && item.type, label);
  assert.ok(item.insight.length>=140 && item.verify.length>=100, label);
  assert.ok(item.sources.length>=1 && [...item.sources,item.parcel].every(x=>x.label && new URL(x.url).protocol==='https:'),label);
  assert.ok(item.rows.length>=2,label);
  assert.deepEqual(item.rows.map(r=>r.year),[...new Set(item.rows.map(r=>r.year))].sort(),label);
  for (const row of item.rows) {
    assert.ok(row.totalRate>0 && row.totalRate<4 && Number.isFinite(row.totalRate),label);
    assert.ok(item.sources[row.source],label);
    assert.equal(row.operationsRate==null,row.debtRate==null,label);
    if (row.operationsRate!=null) {
      assert.ok(row.operationsRate>=0 && row.debtRate>=0 && (row.roadRate ?? 0)>=0,label);
      assert.ok(Math.abs(row.totalRate-row.operationsRate-row.debtRate-(row.roadRate??0))<1e-8,label);
    } else assert.equal(row.roadRate,null,label);
  }
  assert.ok([2025,2026].includes(item.rows.at(-1).year),label);
  if (item.rows.at(-1).year<2026) assert.ok(item.note,label+' missing current disclosure');
}
assert.equal(records.filter(x=>x.rows.at(-1).year===2026).length,23);
assert.deepEqual(records.filter(x=>x.rows.at(-1).year===2025).map(x=>x.slug),['harris-county-mud-457','kendall-county-wcid-2a']);
const get = slug => records.find(x=>x.slug===slug);
assert.equal(get('galveston-county-fwsd-6-tiki').rows[0].totalRate,.194);
assert.match(get('galveston-county-fwsd-6-tiki').note,/0.085476.*unresolved/);
assert.equal(get('harris-county-mud-460').rows.at(-1).roadRate,.17);
assert.equal(get('harris-county-mud-504').rows.at(-1).roadRate,.10);
assert.equal(get('harris-county-mud-109').rows[0].totalRate,.435);
assert.equal(get('kendall-county-wcid-2a').rows[0].year,2023);
for (const slug of ['beaumont-isd','brazoria-county-mud-28','collin-county-mud-cr412']) assert.equal(get(slug).rows.at(-1).operationsRate,null);
const loader=readFileSync('src/data/property/texas-tax-rates.functions.ts','utf8');
const route=readFileSync('src/routes/property-tax.taxing-unit.$unit.tsx','utf8');
const page=readFileSync('src/components/property/TaxUnitAuthorityCohort.tsx','utf8');
const lookup=readFileSync('src/data/property/tax-unit-authority-cohort.ts','utf8');
assert.match(loader,/await import\('@\/data\/property\/tax-unit-authority-cohort'\)/);
assert.doesNotMatch(route,/import .*tax-unit-authority-cohort/);
assert.match(route,/cohortEvidence\?\.sources\.map/);
assert.match(lookup,/item\.type === latest\.type && latest\.countySlugs\.includes\(item\.county\)/);
assert.match(page,/localConflict\(current, history\)/);
assert.match(page,/conflict != null \|\| olderThanState/);
assert.match(page,/value \/ 100 \* rate/);
assert.match(page,/not market values, parcel assessments or a complete bill/);
assert.match(page,/no-new-revenue or voter-approval/);
console.log('PASS: exact 25 display-only local authority dossiers; 23 adopted 2026, 2 dated prior-year only; source conflicts, component arithmetic and routing guards');
