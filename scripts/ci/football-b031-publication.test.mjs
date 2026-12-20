import {test} from 'node:test';
import assert from 'node:assert/strict';
import { BATCH031_CAMPUS_COUNTY_EVIDENCE as county } from '../../src/data/high-school-football/batch031-campus-county-evidence.ts';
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

test('exact roster has independent physical county evidence without implying event entrances', () => {
  assert.deepEqual(county.map(pin => pin.slug), Object.keys(data));
  assert.equal(new Set(county.map(pin => pin.slug)).size, 25);
  assert.equal(new Set(county.map(pin => pin.countySource)).size, 25);
  assert.ok(county.every(pin => new URL(pin.countySource).protocol === 'https:' && !('venue' in pin)));
  const byId = Object.fromEntries(county.map(pin => [pin.slug, pin]));
  assert.equal(byId['lewisville-hebron'].county, 'denton');
  assert.equal(byId['lindsay'].campusAddress, '625 Knight Drive (directory address)');
  assert.equal(byId['liberty-christian-argyle'].county, 'denton');
  assert.equal(byId['lh-legacy-ranch'].campusAddress, '1277 Legacy Ranch Drive');
  assert.equal(byId.lockhart.campusAddress, '906 Center Street');
  assert.match(data.lindsay.body.join(' '), /625 Knight Drive.*not a football gate/);
  assert.doesNotMatch(data.lindsay.body.join(' '), /628 Knight Drive/);
  assert.match(data['lh-legacy-ranch'].body.join(' '), /450 County Road 258[^.]*temporary (?:campus|high school)/);
  assert.match(data['lh-legacy-ranch'].body.join(' '), /permanent campus at 1277 Legacy Ranch Drive/);
  assert.match(data['longview-pine-tree'].body.join(' '), /3737 W Loop 281.*high school location on West Fairmont Street instead/);
  assert.doesNotMatch(byId['longview-pine-tree'].campusAddress, /3737/);
});
