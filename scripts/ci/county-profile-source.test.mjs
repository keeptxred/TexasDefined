import assert from 'node:assert/strict';
import { readCountySource, retryableCountySource } from '../../src/data/county-profile-source.ts';

const url = 'https://example.test/county';
for (const phase of ['headers', 'body']) {
  let signal;
  const never = () => new Promise(() => {});
  const request = async (_url, options) => {
    signal = options.signal;
    if (phase === 'headers') return never();
    return { ok: true, text: never };
  };
  await assert.rejects(readCountySource(url, 'text/html', response => response.text(), 12, request), { name: 'TimeoutError' });
  assert.equal(signal.aborted, true, phase + ' request must be canceled');
}
await assert.rejects(readCountySource(url, 'text/html', response => response.text(), 100,
  async () => ({ ok: false, status: 503 })), /HTTP 503/);

let attempts = 0;
let now = 100;
const lookup = retryableCountySource('fixture', async () => {
  if (++attempts === 1) throw new Error('No county records returned');
  return new Map([['verified', 'example']]);
}, () => now);
const first = lookup();
assert.equal(lookup(), first, 'concurrent attempts must coalesce');
await assert.rejects(first, /No county records returned/);
now += 29_999;
assert.equal(lookup(), first, 'the same failure is reused until the retry window');
await assert.rejects(lookup(), /No county records returned/);
assert.equal(attempts, 1, 'an outage must not retry on every request');
now += 1;
const valid = await lookup();
assert.equal(valid.get('verified'), 'example');
assert.equal(valid.get('not-listed'), undefined, 'valid absence is not a source error');
assert.equal(await lookup(), valid);
assert.equal(attempts, 2);
console.log('County profile source deadlines, cancellation, and retry passed');
