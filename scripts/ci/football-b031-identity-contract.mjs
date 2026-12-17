import assert from 'node:assert/strict';
import {B031_SLUGS} from './football-b031-source-state.mjs';

export function assertBatch031Identities({ batch, literal, evidence, rows, lookup, loadRequired = false }) {
  if (batch.number === 31 && batch.state === 'ASSIGNED_BATCH_031') assert.deepEqual(batch.slugs, B031_SLUGS);
  else if (loadRequired) assert.fail('Batch031 identities must be verified against exact protected intake before any live report');
  assert.deepEqual(evidence.map(row => row.slug), B031_SLUGS, 'literal evidence manifest order');
  // Mirror current platform validator: a dynamic map or spread cannot stand in for these literals.
  const literals = [...literal.matchAll(/slug:\s*['"]([^'"]+)['"]/g)].map(match => match[1]);
  for (const p of evidence) {
    const count = literals.filter(slug => slug === p.slug).length;
    assert.equal(count, 1, p.slug+' exact literal mascot row (no missing/duplicate)');
    assert.equal(rows.filter(row => row?.slug === p.slug).length, 1, p.slug+' exact runtime mascot row (no missing/duplicate)');
    const row = lookup(p.slug);
    assert.ok(row, p.slug+' canonical identity lookup');
    for (const key of ['slug','mascot','sourceUrl','sourceLabel','verifiedAt']) assert.equal(row[key], p[key], p.slug+' '+key+' differs from independently reviewed evidence');
    if (loadRequired) assert.ok(['direct-official-marker','preserved-runtime'].includes(p.directSourceStatus), p.slug+' exact direct mascot source confirmation pending');
    const source = new URL(row.sourceUrl);
    assert.equal(source.protocol, 'https:', p.slug+' primary HTTPS evidence');
    assert.ok(!source.username && !source.password && source.hostname.includes('.'), p.slug+' no credentialed or invalid URL');
    assert.ok(row.mascot.length >= 4 && p.sourceMarker.length >= 4, p.slug+' specific mascot and source marker');
    for (const date of [row.verifiedAt,p.reviewedOn]) {
      assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
      assert.equal(new Date(date+'T00:00:00.000Z').toISOString().slice(0,10),date,p.slug+' real evidence date');
    }
    if (!p.preexisting) for (const key of ['colors','colorsSourceUrl','colorsSourceLabel','colorsVerifiedAt'])
      assert.ok(!(key in row), p.slug+' newly added mascot evidence cannot assert unreviewed colors');
  }
  return true;
}
