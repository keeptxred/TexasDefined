import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const read = p => readFile(new URL('../../' + p, import.meta.url), 'utf8');
const [server, fn, route, api, cache] = await Promise.all([
  'src/data/property/texas-tax-rates.server.ts',
  'src/data/property/texas-tax-rates.functions.ts',
  'src/routes/property-tax.taxing-unit.$unit.tsx',
  'src/routes/api.property-tax-rates.ts',
  'src/data/property/published-tax-cache.server.ts',
].map(read));
test('route opts in to one shared abort deadline across required rate reads; API unchanged', () => {
  const body = server.slice(server.indexOf('export async function getTaxingUnitRateHistoryServer'), server.indexOf('export async function getTaxRateDatasetCountServer'));
  assert.match(body, /AbortSignal\.timeout\(timeoutMs\)/);
  assert.match(body, /query = query\.abortSignal\(signal\)/);
  assert.match(body, /localQuery = localQuery\.abortSignal\(signal\)/);
  assert.match(body, /if \(error\) throw error/);
  assert.match(body, /if \(localError\) throw localError/);
  assert.match(fn, /getTaxingUnitRateHistoryServer\(data.slug, data.type, 5_000\)/);
  assert.doesNotMatch(api, /5_000|bounded-page|peerUnavailable/);
  assert.match(cache, /if \(entries.get\(key\) === entry\) entries.delete\(key\)/);
});
test('essential failure stays an error, separate from true not found and optional peers', () => {
  assert.match(fn, /setResponseStatus\(503\)/);
  assert.match(fn, /'cache-control': 'no-store'/);
  assert.match(fn, /1_500\)\.catch\(\(\) => \{\s+peerUnavailable = true/);
  assert.match(route, /if \(!history.length\) throw notFound\(\)/);
  assert.match(route, /comptroller\.texas\.gov\/taxes\/property-tax\/rates/);
});
