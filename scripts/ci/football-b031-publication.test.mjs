import {test} from 'node:test';
import assert from 'node:assert/strict';
import { BATCH031_PUBLICATION as data } from '../../src/data/high-school-football/batch031-publication.ts';

test('Batch 031 public export matches the 25 reserved schools and has distinct sourced answers', () => {
  assert.deepEqual(Object.keys(data), ['lewisville-flower-mound','lewisville-hebron','lewisville-marcus','lewisville-the-colony','lexington','lh-legacy-ranch','liberty','liberty-christian-argyle','liberty-hill','lindale','linden-kildare','lindsay','lingleville','little-elm','little-river-academy','littlefield','livingston','llano','lockhart','lockney','lohn','lometa','lone-oak','longview','longview-pine-tree']);
  const paragraphs = Object.values(data).flatMap(row => row.body);
  assert.equal(new Set(paragraphs).size, paragraphs.length);
  for (const [slug, row] of Object.entries(data)) {
    assert.ok(row.body.length >= 3, slug);
    assert.ok(row.faq.length >= 2, slug);
    assert.ok(new Set(row.sources).size >= 3, slug);
    assert.ok(row.sources.every(url => new URL(url).protocol === 'https:'), slug);
    assert.ok(row.body.every(paragraph => paragraph.trim().length >= 50), slug);
  }
  assert.match(data.littlefield.body.join(' '), /1100 Waylon Jennings/);
  assert.doesNotMatch(data.littlefield.body.join(' '), /1230/);
  assert.match(data.livingston.body.join(' '), /new Lion Stadium at the high school/);
  assert.match(data['liberty-christian-argyle'].body.join(' '), /TAPPS/);
});
