import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Aubrey district statistics use valid definition-list groups', () => {
  const source = readFileSync(new URL('./AubreySeasonAuthority.tsx', import.meta.url), 'utf8');
  const list = source.match(/<dl className="mt-7 grid[^"]*">([\s\S]*?)<\/dl>/)?.[1];
  assert.ok(list, 'district statistics definition list is present');
  const groups = [...list.matchAll(/<div\b[^>]*>([\s\S]*?)<\/div>/g)];
  assert.equal(groups.length, 3);
  assert.equal(list.replace(/<div\b[^>]*>[\s\S]*?<\/div>/g, '').trim(), '');
  for (const [, group] of groups) {
    assert.match(group.trim(), /^<dt\b[^>]*>[^<]+<\/dt>\s*<dd\b[^>]*>\s*<span\b[^>]*>[^<]+<\/span>\s*<p\b[^>]*>[^<]+<\/p>\s*<\/dd>$/);
  }
});
