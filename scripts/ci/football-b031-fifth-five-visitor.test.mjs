import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BATCH031_FIFTH_FIVE_VISITOR_EVIDENCE as evidence} from '../../src/data/high-school-football/batch031-fifth-five-visitor-evidence.ts';

test('final five have distinct two-paragraph evidence and public answers', () => {
  assert.deepEqual(Object.keys(evidence), ['lohn','lometa','lone-oak','longview','longview-pine-tree']);
  const paragraphs = Object.values(evidence).flatMap(row => row.body);
  assert.equal(new Set(paragraphs).size, 10);
  for (const row of Object.values(evidence)) {
    assert.equal(row.faq.length, 1);
    assert.ok(row.sources.length >= 3);
    for (const source of row.sources) assert.equal(new URL(source).protocol, 'https:');
  }
  assert.match(evidence['longview-pine-tree'].faq[0][1], /3737 W Loop 281/);
  assert.match(evidence.longview.body[1], /2018 Conference 6A Division II/);
  assert.match(evidence['lone-oak'].body[1], /construction-era/);
  assert.match(evidence.lohn.body[1], /not the current varsity schedule/);
});
