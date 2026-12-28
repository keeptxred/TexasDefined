#!/usr/bin/env node
// Safe official-source availability and change monitor for TexasDefined football.
// Verifies URL reachability and source content fingerprints only. NEVER deduces
// scores, standings, coaching changes, ticket availability or publishing rights.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXTRA_FOOTBALL_ASSOCIATION_SOURCES } from './football-authority-association-watch.mjs';

export const CONFIG_PATH = 'docs/football-authority/official-source-watch.json';
export const REPORT_PATH = process.env.FOOTBALL_SOURCE_REVIEW_REPORT || 'artifacts/football-source-watch/report.json';
const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const TAPPS_ALIGNMENT_ID = 'tapps-2026-27-football-alignment';
export const TAPPS_ALIGNMENT_URL = 'https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3';

// The generic HTML fetch sees a React shell, not the association's facts.
// Require the official visible Football activity 14 table after loading year 3.
// Do not infer team format, results, or changes from the digest.
export function canonicalTappsAlignment(snapshot) {
  assert.equal(snapshot.url, TAPPS_ALIGNMENT_URL, 'Exact TAPPS alignment page');
  assert.equal(snapshot.year.value, '3'); assert.equal(snapshot.year.label, '2026/2027');
  assert.equal(snapshot.activity.value, '14'); assert.equal(snapshot.activity.label, 'Football');
  assert.deepEqual(snapshot.filters, ['', ''], 'All divisions and districts must remain visible');
  assert.ok(snapshot.tables.length >= 2 && snapshot.tables.length <= 40, 'Official TAPPS alignment tables unavailable or incomplete');
  const seen = new Set();
  for (const table of snapshot.tables) {
    assert.match(table.heading, /^Football - Division (I|II|III|IV|V) - (District [1-9][0-9]*|Non-Aligned|Independent)$/);
    assert.ok(!seen.has(table.heading), 'Duplicate TAPPS alignment table');
    seen.add(table.heading);
    assert.ok(table.schools.length >= 1 && table.schools.length <= 40 && table.schools.every(name=>name.trim()===name && name.length>=3 && name.length<=180), 'Actual TAPPS school rows required');
    assert.equal(new Set(table.schools).size, table.schools.length, 'Duplicate TAPPS school row');
    assert.ok(table.schools.every(name=>!/^Football - Division/.test(name)), 'Header is not a school row');
  }
  return JSON.stringify({year:'2026/2027',activity:'Football',tables:snapshot.tables.map(t=>({heading:t.heading,schools:[...t.schools].sort()})).sort((a,b)=>a.heading<b.heading?-1:a.heading>b.heading?1:0)});
}

// Reuse the existing runner Chrome and pinned browser client only for the single
// association row in its normal rotation. No separate job/cron, credentials,
// CAPTCHA automation, retries or requests to unapproved origins.
export async function probeTappsAlignment(row, opts) {
  assert.equal(row.url, TAPPS_ALIGNMENT_URL);
  assert.ok(opts.allowed.has('tms.tapps.biz'));
  const modulePath=process.env.TAPPS_ALIGNMENT_BROWSER_MODULE;
  const executablePath=process.env.TAPPS_ALIGNMENT_CHROME_BIN;
  if (!modulePath || !executablePath) throw Error('TAPPS rendered check prerequisites unavailable; inspect official activity 14');
  const {chromium}=await import(modulePath);
  const browser=await chromium.launch({executablePath,headless:true,timeout:opts.timeoutMs});
  try {
    const context=await browser.newContext({serviceWorkers:'block',acceptDownloads:false});
    let requestCount=0;
    await context.route('**/*', async route=>{
      const req=route.request(), target=new URL(req.url());
      if (target.protocol!=='https:' || target.hostname!=='tms.tapps.biz' || target.port || target.username || target.password ||
          !['GET','HEAD'].includes(req.method()) || !['document','script','xhr','fetch','stylesheet'].includes(req.resourceType()) ||
          ++requestCount>60) return route.abort();
      // Do not follow an origin's redirect automatically. A redirect is an observation failure.
      try {
        const response=await route.fetch({maxRedirects:0,timeout:opts.timeoutMs,maxRetries:0});
        if ([301,302,303,307,308].includes(response.status())) return route.abort();
        return route.fulfill({response});
      } catch {return route.abort();}
    });
    const page=await context.newPage();
    page.setDefaultTimeout(opts.timeoutMs);
    const response=await page.goto(TAPPS_ALIGNMENT_URL,{waitUntil:'domcontentloaded',timeout:opts.timeoutMs});
    if (!response?.ok() || page.url()!==TAPPS_ALIGNMENT_URL) throw Error('TAPPS exact HTML navigation unavailable: '+(response?.status()??'no response'));
    const year=page.locator('select#academic-year');
    await year.waitFor({state:'visible'});
    const activity=page.locator('select').filter({has:page.locator('option[value="14"]')});
    await activity.locator('option[value="14"]').waitFor({state:'attached'});
    assert.equal(await year.inputValue(),'3');
    assert.equal(await activity.locator('option[value="14"]').textContent(),'Football');
    await activity.selectOption({value:'14'});
    await page.locator('table').filter({hasText:/Football - Division I - District/}).first().waitFor({state:'visible'});
    const snapshot=await page.evaluate(()=>{
      const select=[...document.querySelectorAll('select')];
      const current=s=>({value:s.value,label:s.selectedOptions[0]?.text});
      return {url:location.href,year:current(select[0]),activity:current(select[1]),filters:select.slice(2).map(s=>s.value),
        tables:[...document.querySelectorAll('table')].map(t=>({heading:t.rows[0]?.innerText.trim(),schools:[...t.rows].slice(1).map(r=>r.innerText.trim())}))};
    });
    const canonical=canonicalTappsAlignment(snapshot);
    const bytes=Buffer.byteLength(canonical);
    assert.ok(bytes>=80 && bytes<=opts.maxBytes,'TAPPS alignment payload outside existing size limit');
    return {fingerprint:createHash('sha256').update(canonical).digest('hex'),httpStatus:response.status(),finalUrl:page.url(),contentType:'text/html',bytes,year:snapshot.year.label,activity:snapshot.activity.value,tableCount:snapshot.tables.length,schoolCount:snapshot.tables.reduce((sum,table)=>sum+table.schools.length,0)};
  } finally {await browser.close();}
}

export function isDue(date, today) {
  if (!DATE.test(date) || !DATE.test(today)) throw Error('Invalid ISO date');
  const parsed = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString().slice(0,10) !== date)
    throw Error('Invalid calendar date: ' + date);
  return date <= today;
}

export function normalizeVisibleText(html) {
  return html.replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:nbsp|#160);/gi, ' ')
    .replace(/\s+/g, ' ').trim().slice(0, 180000);
}

export function validateLedger(data, registry, today) {
  assert.equal(data.schemaVersion, 1);
  assert.ok(Array.isArray(data.sources) && data.sources.length >= 10 && data.sources.length <= 1500);
  assert.ok(Number.isInteger(data.nextSourceIndex) && data.nextSourceIndex >= 0 && data.nextSourceIndex < sourceGroups(data).length,
    'Rotating football review cursor must reference a real source');
  assert.ok(Number.isInteger(data.safety.perRunSourceCap) && data.safety.perRunSourceCap >= 1 && data.safety.perRunSourceCap <= 25,
    'Never check more than 25 official sources in one scheduled run');
  assert.ok(data.sources.length <= data.safety.sourceCountCap);
  assert.ok(data.safety.perSourceTimeoutMs >= 1000 && data.safety.perSourceTimeoutMs <= 15000);
  assert.ok(data.safety.maxBodyBytes >= 50000 && data.safety.maxBodyBytes <= 2000000);
  const allowed = new Set(data.safety.approvedDomains);
  assert.ok(allowed.size >= 3 && [...allowed].every(h => /^[a-z0-9.-]+$/.test(h)));
  const names = new Set();
  const registryNames = new Set(registry.schoolRecords.map(s => s.slug));
  for (const row of data.sources) {
    assert.ok(typeof row.slug === 'string' && !names.has(row.slug), 'Unique source ID');
    names.add(row.slug);
    assert.ok(registryNames.has(row.slug) || row.slug === 'uil-2026-alignment' || row.slug === TAPPS_ALIGNMENT_ID || Object.hasOwn(EXTRA_FOOTBALL_ASSOCIATION_SOURCES,row.slug), 'Canonical researched school or exact association marker only');
    if (Object.hasOwn(EXTRA_FOOTBALL_ASSOCIATION_SOURCES,row.slug)) {
      const marker=EXTRA_FOOTBALL_ASSOCIATION_SOURCES[row.slug];
      assert.equal(row.url,marker.url,'Exact authorized governing source');
      if(row.slug==='uil-2026-alpha-alignment') assert.deepEqual(row.affectedSchoolSlugs,['utopia']);
      else assert.equal(row.watchScope,marker.scope,'Exact governing source ownership');
    }
    assert.ok(typeof row.url === 'string' && row.url.startsWith('https://'));
    const url = new URL(row.url);
    if (row.slug === TAPPS_ALIGNMENT_ID || url.hostname === 'tms.tapps.biz')
      assert.ok(row.slug === TAPPS_ALIGNMENT_ID && row.url === TAPPS_ALIGNMENT_URL, 'Exact unique TAPPS Football alignment source only');
    assert.ok(allowed.has(url.hostname) && !url.username && !url.password && !url.hash && !url.port, 'Explicitly authorized official host only');
    if(row.watchScope==='association-only-school-source-needed') assert.ok(registryNames.has(row.slug) && (url.hostname==='realignment.uiltexas.org' || url.hostname==='www.uiltexas.org'), 'School-source gap must use exact existing governing evidence, not fabricated URL');
    isDue(row.reviewAfter, today);
    assert.ok(row.contentFingerprint === null || /^[a-f0-9]{64}$/.test(row.contentFingerprint));
    assert.ok(row.lastObservedAt === null || DATE.test(row.lastObservedAt));
    assert.equal(row.contentFingerprint===null,row.lastObservedAt===null,'Fingerprint and observed-date evidence must be paired');
  }
  return names.size;
}

// Deterministic persistent rolling source selection: after a successful run,
// the protected fingerprint PR moves nextSourceIndex forward. No entire-site
// crawl, no Cloudflare Worker schedule and no unbounded background scanning.
export function sourceGroups(data) {
  const grouped=new Map();
  for(const row of data.sources) {
    if(!grouped.has(row.url)) grouped.set(row.url,{representative:row,rows:[]});
    grouped.get(row.url).rows.push(row);
  }
  return [...grouped.values()];
}
export function selectSourceCohort(data, groups=sourceGroups(data)) {
  const start = data.nextSourceIndex;
  const count = Math.min(data.safety.perRunSourceCap, groups.length);
  return Array.from({ length: count }, (_, offset) => groups[(start + offset) % groups.length].representative);
}

export async function probeSource(row, opts) {
  const { allowed, timeoutMs, maxBytes } = opts;
  if (row.slug === TAPPS_ALIGNMENT_ID) return probeTappsAlignment(row, opts);
  // Validate every hop BEFORE requesting it. redirect:'follow' would first
  // fetch an off-allowlist URL and only then reveal the final hostname.
  let nextUrl = new URL(row.url);
  let res;
  for (let hop = 0; hop <= 4; hop++) {
    if (nextUrl.protocol !== 'https:' || !allowed.has(nextUrl.hostname) ||
        nextUrl.username || nextUrl.password || nextUrl.hash || nextUrl.port)
      throw Error('Source redirected to an unauthorized official host or URL');
    res = await fetch(nextUrl, {
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'Accept': 'text/html,application/pdf;q=0.8', 'User-Agent': 'TexasDefinedOfficialSourceMonitor/1.0 (+https://texasdefined.com/)' },
    });
    if (![301,302,303,307,308].includes(res.status)) break;
    const location = res.headers.get('location');
    if (!location) throw Error('Official source redirect missing Location');
    if (hop === 4) throw Error('Official source exceeds four allowed redirects');
    const destination = new URL(location, nextUrl);
    await res.body?.cancel();
    nextUrl = destination;
  }
  const finalUrl = new URL(res.url || nextUrl.href);
  if (!allowed.has(finalUrl.hostname) || finalUrl.protocol !== 'https:')
    throw Error('Source unexpectedly served from outside an approved official domain');
  if (!res.ok) throw Error('Official source HTTP ' + res.status);
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!(contentType.includes('html') || contentType.includes('pdf') || contentType.includes('text/')))
    throw Error('Unrecognized official source content type: ' + contentType.slice(0,70));
  const reader = res.body?.getReader();
  if (!reader) throw Error('Source response body unavailable');
  const parts = []; let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) throw Error('Source exceeds limited monitoring size');
      parts.push(Buffer.from(value));
    }
  } finally { reader.releaseLock(); }
  const data = Buffer.concat(parts);
  if (data.length < 80) throw Error('Source body is too small to verify');
  const content = contentType.includes('pdf') ? data : Buffer.from(normalizeVisibleText(data.toString('utf8')));
  if (content.length < 80) throw Error('Visible source text is too short for stable fingerprint');
  return { fingerprint: createHash('sha256').update(content).digest('hex'),
    httpStatus: res.status, finalUrl: res.url, contentType: contentType.split(';')[0], bytes: data.length };
}

export async function observeSourceCohort(ledger,today,probe=probeSource) {
  const groups=sourceGroups(ledger);
  const groupsByUrl=new Map(groups.map(group=>[group.representative.url,group.rows]));
  const selected = selectSourceCohort(ledger,groups);
  const startingIndex = ledger.nextSourceIndex;
  const summary = { checkedAt: today, sourceCount: ledger.sources.length,
    checkedSourceCount: selected.length, uniqueEndpointCount:groups.length,
    checkedSourceRowCount:selected.reduce((n,row)=>n+groupsByUrl.get(row.url).length,0),
    startingIndex, nextSourceIndex: null,
    baselineInitialized:[],
    sourceChanges:[], reviewDue:[], failures:[], unchanged:[], associationObservations:[], policy:
    'Hashes and HTTP availability are not verified score results, coaching changes or permission to reuse source text.' };
  const allowed = new Set(ledger.safety.approvedDomains);
  let dirty = false;
  // Serial bounded requests: no broad search or site-wide crawl.
  for (const representative of selected) {
    const rows=groupsByUrl.get(representative.url);
    for(const row of rows) {
      const missingSchoolSource=row.watchScope==='association-only-school-source-needed';
      if(isDue(row.reviewAfter,today)||missingSchoolSource) summary.reviewDue.push({slug:row.slug,reviewAfter:row.reviewAfter,url:row.url,
        ...(missingSchoolSource?{message:'Current school-specific official athletics or campus evidence still required; governing source only.'}:{})});
    }
    try {
      const observed = await probe(representative,{
        allowed, timeoutMs:ledger.safety.perSourceTimeoutMs, maxBytes:ledger.safety.maxBodyBytes
      });
      for(const row of rows) {
        if (row.slug === TAPPS_ALIGNMENT_ID) summary.associationObservations.push({slug:row.slug,url:row.url,httpStatus:observed.httpStatus,finalUrl:observed.finalUrl,fingerprint:observed.fingerprint,bytes:observed.bytes,year:observed.year,activity:observed.activity,tableCount:observed.tableCount,schoolCount:observed.schoolCount});
        if (!row.contentFingerprint) {
          row.contentFingerprint = observed.fingerprint;
          summary.baselineInitialized.push({slug:row.slug,url:row.url});
          dirty = true;
        } else if (row.contentFingerprint !== observed.fingerprint) {
          summary.sourceChanges.push({slug:row.slug,url:row.url,
            message:'Source document changed; editorial facts and dates need independent human/source review. Do not automatically copy scores.'});
          row.contentFingerprint = observed.fingerprint;
          dirty = true;
        } else summary.unchanged.push(row.slug);
        // A successful unchanged observation is not a factual editorial review,
        // but the technical last-observed date must not remain misleadingly stale.
        if(row.lastObservedAt!==today){row.lastObservedAt=today;dirty=true;}
      }
    } catch(error) {
      for(const row of rows) summary.failures.push({slug:row.slug,url:row.url,
        error:String(error?.message||error).slice(0,180)});
    }
  }
  const nextIndex = (startingIndex + selected.length) % groups.length;
  summary.nextSourceIndex = nextIndex;
  if (nextIndex !== startingIndex) {
    ledger.nextSourceIndex = nextIndex;
    dirty = true;
  }
  return {summary,dirty};
}

async function main() {
  const today = new Date().toISOString().slice(0,10);
  const ledger = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const registry = JSON.parse(await readFile('docs/football-authority/REGISTRY.json','utf8'));
  validateLedger(ledger,registry,today);
  if (process.argv.includes('--validate')) {
    console.log('Football official-source watch validation passed: ' + ledger.sources.length + ' bounded first-party/UIL URLs.');
    return;
  }
  if (!process.argv.includes('--probe')) throw Error('Pass --validate or --probe (explicit network opt-in)');
  const {summary,dirty}=await observeSourceCohort(ledger,today);
  if (dirty) await writeFile(CONFIG_PATH,JSON.stringify(ledger,null,2)+'\n');
  await mkdir(dirname(REPORT_PATH),{recursive:true});
  await writeFile(REPORT_PATH,JSON.stringify(summary,null,2)+'\n');
  console.log('Football official source freshness',JSON.stringify({
    sourceRows:summary.sourceCount, uniqueEndpoints:summary.uniqueEndpointCount, checkedEndpoints:summary.checkedSourceCount, checkedRows:summary.checkedSourceRowCount,
    nextCursor:summary.nextSourceIndex, initialized:summary.baselineInitialized.length,
    changes:summary.sourceChanges.length, due:summary.reviewDue.length,
    inaccessible:summary.failures.length, ledgerChanged:dirty }));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch(e => {console.error('Football official source monitor failed:',e);process.exitCode=1;});
}
