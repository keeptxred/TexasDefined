import assert from 'node:assert/strict';

const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:4173');
assert.equal(origin.protocol, 'http:');
assert.equal(origin.hostname, '127.0.0.1', 'credential-free built Worker loopback only');
assert.ok(!origin.username && !origin.password && origin.pathname === '/' && !origin.search && !origin.hash);
const publicOrigin = 'https://texasdefined.com';
const prefix = '/texas-high-school-football-teams/';
const old = prefix + 'san-antonio-legacy';
const canonical = prefix + 'southwest-legacy';

async function request(path, { method = 'GET', timeout = 180_000 } = {}) {
  const start = Date.now();
  console.log('START', method, path, 'timeout-ms=' + timeout);
  try {
    // Match the independently successful cold controls. Do not reuse the
    // redirect/HEAD socket for this Worker’s next route.
    const res = await fetch(new URL(path, origin), {
      method, redirect: 'manual', headers: { connection: 'close' },
      signal: AbortSignal.timeout(timeout),
    });
    const trace = (phase, detail) => console.log(phase, method, path, 'elapsed-ms=' + (Date.now() - start), detail);
    trace('HEADERS', res.status);
    const decoder = new TextDecoder();
    let html = '';
    let bytes = 0;
    if (res.body) {
      const reader = res.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!bytes) trace('FIRST CHUNK', value.byteLength);
        bytes += value.byteLength;
        html += decoder.decode(value, { stream: true });
      }
      html += decoder.decode();
    }
    if (method === 'HEAD') assert.equal(bytes, 0, 'HEAD must not return a body');
    trace('EOF', bytes);
    return { res, html };
  } catch (cause) {
    throw new Error(method + ' ' + path + ' failed after ' + (Date.now() - start) + 'ms', { cause });
  }
}
async function page(path) {
  const { res, html } = await request(path);
  assert.equal(res.status, 200, path);
  return html;
}
function canonicalLinks(html) {
  return [...html.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => {
    const rel = tag.match(/\brel=["']([^"']+)["']/i)?.[1];
    return rel === 'canonical' ? tag.match(/\bhref=["']([^"']+)["']/i)?.[1] : null;
  }).filter(Boolean);
}
function anchors(html) {
  return [...html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)].map((match) => match[1]);
}
for (const method of ['GET', 'HEAD']) {
  const { res } = await request(old, { method, timeout: 30_000 });
  assert.equal(res.status, 301, method);
  const location = res.headers.get('location');
  assert.ok(location, method + ' requires Location');
  const target = new URL(location, origin);
  assert.ok([origin.origin, publicOrigin].includes(target.origin));
  assert.equal(target.pathname + target.search + target.hash, canonical);
}
const official = await page(canonical);
assert.deepEqual(canonicalLinks(official), [publicOrigin + canonical]);
assert.match(official, /Southwest Legacy/);
console.log('PASS: alias GET/HEAD one-hop 301 to official 200 self-canonical');

// The statewide display is class-paginated. The public district directory
// renders all of this exact district's link targets without client filtering.
const dir = await page(prefix.slice(0, -1));
assert.ok(!anchors(dir).some((href) => new URL(href, origin).pathname === old), 'statewide directory must not link the old supplemental profile');
const district = await page('/texas-high-school-football-isds/southwest-isd');
assert.match(district, /Southwest ISD football programs/i);
const districtLinks = anchors(district).map((href) => new URL(href, origin).pathname);
assert.equal(districtLinks.filter((href) => href === canonical).length, 1, 'public Southwest ISD directory must link the official campus exactly once');
assert.ok(!districtLinks.includes(old), 'Southwest ISD directory must not link the alias');
console.log('PASS: published statewide and Southwest ISD directory link controls');

const google = await page('/sitemap.xml');
const bing = await page('/sitemap-bing-football.xml');
for (const body of [google, bing]) assert.ok(!body.includes(old), 'legacy alias must not be advertised');
assert.equal(google.split('<loc>' + publicOrigin + canonical + '</loc>').length, 2);
assert.ok(!bing.includes(canonical), 'already Google-eligible canonical is not Bing-only');
console.log('PASS: Google and Bing sitemap controls');
for (const slug of ['san-antonio-lee', 'san-antonio-southwest', 'san-antonio-antonian']) {
  const path = prefix + slug;
  assert.deepEqual(canonicalLinks(await page(path)), [publicOrigin + path], slug);
}
console.log('PASS: distinct Lee, Southwest (Dragons) and Antonian HTTP/self-canonical negatives');
