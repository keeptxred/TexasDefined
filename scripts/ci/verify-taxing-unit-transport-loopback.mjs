// Execute ONLY against a Worker built with the explicit loopback environment below.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { setTimeout as pause } from 'node:timers/promises';
const mock = 'http://127.0.0.1:4186', worker = 'http://127.0.0.1:4185';
const key = 'sb_publishable_synthetic_tax_fixture_only';
for (const name of ['SUPABASE_URL','VITE_SUPABASE_URL']) assert.equal(process.env[name], mock);
for (const name of ['SUPABASE_PUBLISHABLE_KEY','VITE_SUPABASE_PUBLISHABLE_KEY']) assert.equal(process.env[name], key);
const official = 'https://comptroller.texas.gov/taxes/property-tax/rates/';
const label = 'Synthetic SSR Rate Fixture';
const nameFor = slug => label + (slug === 'ennis-isd' ? ' School' : ' Hospital');
const route = slug => '/property-tax/taxing-unit/' + slug;
let mode = 'required-body', methodSeen = new Set();
const server = createServer((req,res) => {
  const u = new URL(req.url, mock);
  if (req.method !== 'GET') { res.writeHead(405).end(); return; }
  const slug = u.searchParams.get('slug')?.slice(3);
  const locals = u.pathname.endsWith('/texas_tax_local_verified_rates');
  const rates = u.pathname.endsWith('/texas_property_tax_rates');
  if (!locals && !rates) { res.writeHead(404).end(); return; }
  const stage = locals ? 'supplement' : slug ? 'history' : 'peer';
  methodSeen.add(stage);
  const rows = !locals && slug && ['ennis-isd','yoakum-hospital-district'].includes(slug)
    ? [{id:'test-'+slug,year:2025,type:slug==='ennis-isd'?'school-district':'special-district',name:nameFor(slug),
        slug,county_slugs:['ellis'],total_rate:0.543210,maintenance_operations_rate:0.420000,debt_service_rate:0.123210,
        source_url:official,source_status:'reported-final',official_taxing_unit_ids:['12345678']}]
    : [];
  const reply = () => { if(!res.destroyed) res.end(JSON.stringify(rows)); };
  res.setHeader('content-type','application/json');
  if (mode === 'required-body' && stage === 'history' && slug === 'yoakum-hospital-district') {
    res.flushHeaders();
    const timer = setTimeout(reply, 12_000); res.on('close',()=>clearTimeout(timer)); return;
  }
  if (mode === 'optional-headers' && stage === 'peer') {
    const timer = setTimeout(reply, 12_000); res.on('close',()=>clearTimeout(timer)); return;
  }
  reply();
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(4186,'127.0.0.1',resolve)});
const child = spawn('./node_modules/.bin/wrangler',['dev','--config','dist/server/wrangler.json','--local','--ip','127.0.0.1','--port','4185','--inspector-port','0','--var','SUPABASE_URL:'+mock,'--var','SUPABASE_PUBLISHABLE_KEY:'+key],{env:process.env,stdio:'pipe',detached:true});
let output='';
for(const stream of [child.stdout,child.stderr]) stream.on('data', d=>{output=(output+d).slice(-7000)});
async function get(slug) {
  const before=Date.now();
  const response=await fetch(worker+route(slug),{signal:AbortSignal.timeout(20_000)});
  return {response, html:await response.text(), elapsed:Date.now()-before};
}
try {
  for(let i=0;!output.includes('Ready on')&&i<120;i++){if(child.exitCode!==null)throw new Error(output);await pause(500);}
  assert.ok(output.includes('Ready on'),'local Worker did not start');
  await get('fixture-unknown').then(x=>assert.equal(x.response.status,404));
  const failed=await get('yoakum-hospital-district');
  assert.ok([500,503].includes(failed.response.status), 'required data timeout must be raw HTTP 5xx');
  assert.match(failed.response.headers.get('cache-control')||'',/no-store/);
  assert.match(failed.html,/Property tax rates temporarily unavailable/);
  assert.ok(failed.html.includes(official));
  assert.ok(!failed.html.includes('0.543210'));
  assert.ok(failed.elapsed<10_000, 'required timeout must beat the stalled body');
  mode='optional-headers';
  const peer=await get('ennis-isd');
  assert.equal(peer.response.status,200);
  assert.ok(peer.html.includes('https://texasdefined.com'+route('ennis-isd')));
  assert.match(peer.html,/0\.54321/);
  assert.match(peer.html,/Nearby district rate comparisons are temporarily unavailable/);
  assert.ok(peer.elapsed<8_000, 'optional peer timeout must beat stalled headers');
  assert.ok(methodSeen.has('peer')&&methodSeen.has('supplement'));
  mode='healthy';
  const recovery=await get('yoakum-hospital-district');
  assert.equal(recovery.response.status,200,'failed cache must not poison later requests');
  assert.ok(recovery.html.includes('https://texasdefined.com'+route('yoakum-hospital-district')));
  assert.match(recovery.html,/0\.54321/);
  assert.ok(recovery.html.includes(official));
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE_PATH || '/tmp/texasdefined-wp-qa/node_modules/playwright-core');
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || '/usr/bin/google-chrome', args:['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.route('**/*', r => new URL(r.request().url()).origin === worker ? r.continue() : r.abort());
    assert.equal((await page.goto(worker+route('yoakum-hospital-district'), {waitUntil:'domcontentloaded'})).status(),200);
    assert.match(await page.locator('main').innerText(), /Synthetic SSR Rate Fixture Hospital/);
  } finally { await browser.close(); }
  console.log(JSON.stringify({required:failed.response.status,requiredMs:failed.elapsed,optional:peer.response.status,optionalMs:peer.elapsed,recovery:recovery.response.status}));
} finally {
  if(child.pid){try{process.kill(-child.pid,'SIGTERM')}catch{}}
  server.closeAllConnections(); server.close();
}
