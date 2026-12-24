import fs from 'node:fs/promises';
import path from 'node:path';
import { canonicalCountySlugs, parseOfficialCountyMap, renderCountyMap, MAP_PATH } from './county-appraisal-directory.mjs';
import { parseExistingCountySnapshot, preserveSourcedCountyLinks, isAmbiguousCountyWithdrawal, applyQuarantinedCountyRefresh } from './county-property-snapshot-codec.mjs';
import { normalizeVerifiedCountyOfficeUrl, retryPublicOfficeGetAfterHeadStatus } from './county-office-link-normalization.mjs';

const DIRECTORY_URL = 'https://comptroller.texas.gov/taxes/property-tax/county-directory/';
const OUTPUT = path.join(process.cwd(), 'src', 'data', 'property', 'county-property-enrichment.generated.ts');
const SUPPLEMENT_OUTPUT = path.join(process.cwd(), 'src', 'data', 'property', 'county-property-supplement.server.ts');
const USER_AGENT = 'TexasDefined county property verifier/1.0';
const CONCURRENCY = 8;
const AUDIT_ONLY = process.argv.includes('--audit-only');
const SOURCE_MAX_AGE_DAYS = 730;
const MIN_RETAINED_RATIO = 0.75;

const directoryHtml = await fetchText(DIRECTORY_URL);
const counties = parseCountyDirectory(directoryHtml);
if (counties.length !== 254) throw new Error(`Expected 254 Comptroller county pages; found ${counties.length}.`);
const countyCatalog = await fs.readFile('src/data/texas-places.ts', 'utf8');
const namesLiteral = /const COUNTY_NAMES\s*=\s*`([^`]*)`/.exec(countyCatalog)?.[1];
if (!namesLiteral) throw new Error('Cannot read canonical county names for office crosswalk');
const canonicalSlugs = new Set(namesLiteral.split('|').map(slugify));
const officialCountyMap = parseOfficialCountyMap(directoryHtml, canonicalCountySlugs(countyCatalog));
const directorySlugs = new Set(counties.map((county) => county.slug));
const unmatched = [...canonicalSlugs].filter((slug) => !directorySlugs.has(slug));
const unexpected = [...directorySlugs].filter((slug) => !canonicalSlugs.has(slug));
if (unmatched.length || unexpected.length || directorySlugs.size !== 254) {
  throw new Error(`Comptroller county directory crosswalk mismatch: missing [${unmatched.join(', ')}], unexpected [${unexpected.join(', ')}]`);
}


const requested = process.argv.find((arg) => arg.startsWith('--county='))?.split('=')[1]?.trim().toLowerCase();
const selected = requested ? counties.filter((county) => county.slug === requested) : counties;
if (requested && selected.length !== 1) throw new Error(`Unknown county slug: ${requested}`);

const results = [];
for (let index = 0; index < selected.length; index += CONCURRENCY) {
  const batch = selected.slice(index, index + CONCURRENCY);
  const batchResults = await Promise.all(batch.map(async (county) => {
    try {
      const html = await fetchText(county.url);
      const appraisal = parseOfficeSection(html, 'Appraisal District', 'Tax Assessor/Collector');
      const taxOffice = parseOfficeSection(html, 'Tax Assessor/Collector');
      const parsed = parseCountyPage(html, county.url);
      const enrichment = AUDIT_ONLY ? parsed : await secureOfficeLinks(parsed);
      return {
        county, fetched: true,
        enrichment,
        audit: {
          appraisalUrl: appraisal.websiteUrl ?? null,
          appraisalSourceUpdated: appraisal.lastUpdated ?? null,
          taxOfficeUrl: taxOffice.websiteUrl ?? null,
          taxOfficeSourceUpdated: taxOffice.lastUpdated ?? null,
          appraisalCurrent: isFreshSourceDate(appraisal.lastUpdated),
          taxOfficeCurrent: isFreshSourceDate(taxOffice.lastUpdated),
        },
      };
    } catch (error) {
      console.error(`Unable to sync ${county.slug}:`, error instanceof Error ? error.message : String(error));
      return { county, fetched: false, enrichment: null };
    }
  }));
  results.push(...batchResults);
}

if (AUDIT_ONLY) {
  // Audit is deliberately read-only. Stale/missing official contacts are
  // problems for the research queue, never fresh verified data to publish.
  const now = new Date().toISOString().slice(0, 10);
  const rows = results.map((result) => ({
    county: result.county.slug,
    comptrollerUrl: result.county.url,
    checkedAt: now,
    state: !result.fetched ? 'source-fetch-failed'
      : result.enrichment ? 'current-source-record'
      : 'missing-or-stale-contact',
    ...result.audit,
  }));
  const filename = '/tmp/county-government-links-audit';
  await fs.writeFile(`${filename}.json`, JSON.stringify({
    generatedAt: new Date().toISOString(),
    officialDirectory: DIRECTORY_URL,
    sourceRuleMaxAgeDays: SOURCE_MAX_AGE_DAYS,
    countyCount: rows.length,
    verifiedCurrent: rows.filter((r) => r.state === 'current-source-record').length,
    missingOrStale: rows.filter((r) => r.state === 'missing-or-stale-contact').length,
    unreachableOfficialSources: rows.filter((r) => r.state === 'source-fetch-failed').length,
    note: 'A current Comptroller directory listing does not independently verify downstream county office websites, personnel or hours.',
    rows,
  }, null, 2) + '\n');
  const cols = ['county', 'state', 'comptrollerUrl', 'appraisalUrl',
    'appraisalSourceUpdated', 'taxOfficeUrl', 'taxOfficeSourceUpdated', 'checkedAt'];
  const cell = (value) => String(value ?? '').replace(/[\t\r\n]+/g, ' ');
  await fs.writeFile(`${filename}.tsv`,
    cols.join('\t') + '\n' + rows.map((row) => cols.map((column) => cell(row[column])).join('\t')).join('\n') + '\n');
  console.log(`OFFICIAL SOURCE AUDIT: ${rows.length} counties, ${rows.filter((r) => r.state === 'current-source-record').length} current office records, ${rows.filter((r) => r.state === 'missing-or-stale-contact').length} missing/stale, ${rows.filter((r) => r.state === 'source-fetch-failed').length} unreachable. See ${filename}.json and .tsv; unresolved records require source review.`);
  if (rows.length !== 254 && !requested) process.exitCode = 1;
  // Do not write the generated property dataset in read-only audit mode.
} else {
let curated = {};
let supplement = {};
try { curated = parseExistingCountySnapshot(await fs.readFile(OUTPUT,'utf8')); }
catch(error) { if (error?.code !== 'ENOENT') throw error; }
try { supplement = parseExistingCountySnapshot(await fs.readFile(SUPPLEMENT_OUTPUT,'utf8'),'COUNTY_PROPERTY_SUPPLEMENT'); }
catch(error) { if (error?.code !== 'ENOENT') throw error; }
let merged = { ...supplement, ...curated };
const curatedSlugs = new Set(Object.keys(curated));
const previousCount = Object.keys(merged).length;

const ambiguousWithdrawals = results.filter(result =>
  isAmbiguousCountyWithdrawal(merged[result.county.slug], result));
const ambiguousSlugs = new Set(ambiguousWithdrawals.map(result => result.county.slug));
if (ambiguousWithdrawals.length) {
  // An official county page can be reachable and current while its outgoing
  // office HTTPS link times out or a field fails to parse. Never delete a
  // verified prior record or promote its verification date on that evidence.
  // Quarantine only the affected counties so unrelated verified updates can
  // still progress through the reviewable PR and protected publication gates.
  const warning = 'County office source review needed: '+
    ambiguousWithdrawals.map(result => result.county.slug).join(', ')+
    '. Prior records and their verification dates were preserved, not reverified.';
  console.warn('::warning title=County contacts quarantined::'+warning);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const detail = ambiguousWithdrawals.map(result =>
      '| '+result.county.slug+' | '+result.county.url+' | '+
      (result.audit?.appraisalSourceUpdated ?? 'unknown')+' | '+
      (result.audit?.taxOfficeSourceUpdated ?? 'unknown')+' |').join('\n');
    await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,
      '\n### Unresolved official county contacts (not advanced or removed)\n\n'+
      '| County | Official source | Appraisal source date | Tax source date |\n'+
      '| --- | --- | --- | --- |\n'+detail+'\n');
  }
}
merged = applyQuarantinedCountyRefresh(merged, results, ambiguousSlugs);

const ordered = Object.fromEntries(Object.entries(merged).sort(([a], [b]) => a.localeCompare(b)));
const nextCount = Object.keys(ordered).length;
if (!requested && previousCount >= 4 && nextCount < Math.floor(previousCount * MIN_RETAINED_RATIO)) {
  throw new Error(`Refusing statewide county-property refresh that would shrink verified coverage from ${previousCount} to ${nextCount}. This likely indicates an upstream markup/parser failure; investigate before accepting a large withdrawal.`);
}

const nextCurated = Object.fromEntries(Object.entries(ordered).filter(([slug]) => curatedSlugs.has(slug)));
const nextExtra = Object.fromEntries(Object.entries(ordered).filter(([slug]) => !curatedSlugs.has(slug)));
if (curatedSlugs.size && Object.keys(nextCurated).length < Math.floor(curatedSlugs.size * MIN_RETAINED_RATIO))
  throw new Error('Refusing to withdraw too many curated county contacts');
await fs.writeFile(OUTPUT, renderSnapshot(nextCurated));
await fs.writeFile(SUPPLEMENT_OUTPUT, renderSupplement(nextExtra));
await fs.writeFile(MAP_PATH, renderCountyMap(officialCountyMap));
const refreshed = results.filter((item) => item.enrichment).length;
const withdrawn = results.filter((item) => item.fetched && !item.enrichment).length;
console.log(`County property snapshot now contains ${nextCount} verified counties; refreshed ${refreshed}; withheld or withdrew ${withdrawn} because required office data was missing or stale.`);
} // End update-only branch; --audit-only never alters checked-in source data.

async function secureOfficeLinks(record) {
  if (!record) return null;
  const [appraisalUrl, taxUrl] = await Promise.all([
    secureOfficeUrl(record.appraisalDistrict.websiteUrl),
    secureOfficeUrl(record.taxOffice.websiteUrl),
  ]);
  if (!appraisalUrl || !taxUrl) return null;
  return {
    ...record,
    appraisalDistrict: { ...record.appraisalDistrict, websiteUrl: appraisalUrl },
    taxOffice: { ...record.taxOffice, websiteUrl: taxUrl },
    links: { ...record.links, appraisalDistrictUrl: appraisalUrl, taxOfficeUrl: taxUrl },
    sourceUrls: [record.sourceUrls[0], appraisalUrl, taxUrl],
  };
}

async function secureOfficeUrl(raw) {
  if (!raw) return null;
  let url;
  try {
    url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname
      || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0|::1)/i.test(url.hostname)) return null;
    if (url.protocol === 'https:') return normalizeVerifiedCountyOfficeUrl(url.toString());
    url.protocol = 'https:';
  } catch { return null; }
  // The directory sometimes advertises HTTP even when the office's secure
  // website works. Do not upgrade blindly or publish an insecure link.
  const options = {
    redirect: 'follow',
    signal: AbortSignal.timeout(8500),
    headers: { 'user-agent': USER_AGENT, accept: 'text/html' },
  };
  try {
    let response = await fetch(url.toString(), { ...options, method: 'HEAD' });
    if (retryPublicOfficeGetAfterHeadStatus(response.status)) {
      // HEAD-only 403 is common for otherwise public offices. A same-URL
      // bounded GET must still independently succeed, without a challenge.
      response = await fetch(url.toString(), { ...options, method: 'GET' });
      if (!response.ok || response.headers.get('cf-mitigated') === 'challenge') {
        console.warn('::notice title=County HTTPS GET rejected::Host '+url.hostname+
          ', GET status '+response.status+', challenge='+Boolean(response.headers.get('cf-mitigated')));
        return null;
      }
      // Reject successful HTTP responses which are actually authentication
      // gateways or account-lockout pages. A real office landing page should
      // be public HTML rather than a login or binary attachment.
      const mime = (response.headers.get('content-type') ?? '').toLowerCase();
      if (!mime.startsWith('text/html') && !mime.startsWith('application/xhtml+xml')) return null;
      const publicHtml = (await response.text()).slice(0, 128000);
      if (/<title[^>]*>[ ]*(?:log[ ]*in|sign[ ]*in|access[ ]*denied|unauthorized|forbidden|account[ ]*locked)/i.test(publicHtml) ||
          /<input[^>]+type=['"]password['"]/i.test(publicHtml)) return null;
    }
    if (!response.ok || response.headers.get('cf-mitigated') === 'challenge') {
      console.warn('::notice title=County HTTPS HEAD rejected::Host '+url.hostname+
        ', status '+response.status+', challenge='+Boolean(response.headers.get('cf-mitigated')));
      return null;
    }
    const resolved = new URL(response.url);
    return normalizeVerifiedCountyOfficeUrl(resolved.toString());
  } catch (error) {
    console.warn('::notice title=County HTTPS source check failed::Host '+url.hostname+
      ', error '+(error instanceof Error ? error.name : 'Unknown'));
    return null;
  }
}

function parseCountyDirectory(html) {
  const items = [];
  const seen = new Set();
  // The Comptroller sometimes uses relative hrefs (anderson.php) rather than
  // /county-directory/anderson.php. Resolve both forms to the exact official
  // directory path and require the three-digit county index in the link label.
  const pattern = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  const directoryPath = new URL(DIRECTORY_URL).pathname;
  for (const match of html.matchAll(pattern)) {
    const labelText = stripHtml(match[2]).trim();
    const indexed = /^(\d{3})\s+(.+)$/.exec(labelText);
    if (!indexed) continue;
    const label = indexed[2].trim();
    // Texas Comptroller's 064 entry names this county "Dimmitt" in its
    // directory even though the legal county name is Dimmit. Do not confuse
    // it with Dimmitt, the county seat of Castro County.
    const slug = slugify(label) === 'dimmitt' ? 'dimmit' : slugify(label);
    let url;
    try { url = new URL(match[1], DIRECTORY_URL); }
    catch { continue; }
    if (url.origin !== new URL(DIRECTORY_URL).origin
      || !url.pathname.startsWith(directoryPath)
      || !/\/[a-z0-9-]+\.php$/i.test(url.pathname)) continue;
    if (seen.has(slug)) continue;
    seen.add(slug);
    items.push({ slug, name: label, url: url.toString() });
  }
  return items.sort((a, b) => a.name.localeCompare(b.name));
}

function parseCountyPage(html, sourceUrl) {
  const appraisal = parseOfficeSection(html, 'Appraisal District', 'Tax Assessor/Collector');
  const taxOffice = parseOfficeSection(html, 'Tax Assessor/Collector');
  const sourceChecked = new Date().toISOString().slice(0, 10);

  if (!appraisal.websiteUrl || !taxOffice.websiteUrl) return null;
  if (!isFreshSourceDate(appraisal.lastUpdated) || !isFreshSourceDate(taxOffice.lastUpdated)) return null;

  const appraisalUpdated = appraisal.lastUpdated;
  const taxUpdated = taxOffice.lastUpdated;
  const { lastUpdated: _appraisalUpdated, ...appraisalContact } = appraisal;
  const { lastUpdated: _taxUpdated, ...taxOfficeContact } = taxOffice;
  return {
    appraisalDistrict: appraisalContact,
    taxOffice: taxOfficeContact,
    links: {
      appraisalDistrictUrl: appraisal.websiteUrl,
      taxOfficeUrl: taxOffice.websiteUrl,
    },
    sourceUpdatedAt: {
      appraisalDistrict: appraisalUpdated,
      taxOffice: taxUpdated,
    },
    lastVerifiedAt: sourceChecked,
    sourceUrls: [sourceUrl, appraisal.websiteUrl, taxOffice.websiteUrl],
  };
}

function parseOfficeSection(html, heading, nextHeading) {
  const start = new RegExp(`<h3[^>]*>\\s*${escapeRegExp(heading)}\\s*<\\/h3>`, 'i').exec(html);
  if (!start) return {};
  const remainder = html.slice(start.index + start[0].length);
  const end = nextHeading
    ? new RegExp(`<h3[^>]*>\\s*${escapeRegExp(nextHeading)}\\s*<\\/h3>`, 'i').exec(remainder)?.index
    : remainder.search(/<h2[^>]*>|<footer[^>]*>/i);
  const section = remainder.slice(0, end != null && end >= 0 ? end : undefined);
  const website = /Web(?:site| site):\s*(?:<[^>]+>\s*)*<a[^>]+href=["']([^"']+)["']/i.exec(section)?.[1]
    ?? /Web(?:site| site):\s*(?:<[^>]+>\s*)*([^<\r\n]+)/i.exec(section)?.[1];
  const emailHref = /href=["']mailto:([^"']+)["']/i.exec(section)?.[1];
  const emailText = /Email:\s*(?:<[^>]+>\s*)*([^<\r\n]+)/i.exec(section)?.[1];
  const phone = textAfterLabel(section, 'Phone');
  const lastUpdated = normalizeSourceDate(textAfterLabel(section, 'Last Updated'));
  const personLabel = heading === 'Appraisal District' ? 'Chief Appraiser' : 'Tax Assessor-Collector';
  const name = textAfterHeading(section, personLabel) ?? textAfterLabel(section, personLabel);
  const address = extractStreetAddress(section);
  return compact({
    name: cleanText(name),
    websiteUrl: normalizeExternalUrl(website),
    phone: cleanText(phone),
    address,
    email: cleanText(emailHref ? decodeEntities(emailHref) : emailText),
    lastUpdated,
  });
}

function isFreshSourceDate(value) {
  if (!value) return false;
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return false;
  const ageMs = Date.now() - timestamp;
  if (ageMs < 0) return false;
  return ageMs <= SOURCE_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
}

function normalizeSourceDate(value) {
  const cleaned = cleanText(value);
  if (!cleaned) return undefined;
  const date = new Date(cleaned);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

function textAfterLabel(section, label) {
  const match = new RegExp(`${escapeRegExp(label)}:\\s*(?:<[^>]+>\\s*)*([^<\\r\\n]+)`, 'i').exec(section);
  return match?.[1];
}

function textAfterHeading(section, label) {
  const match = new RegExp(`<h4[^>]*>\\s*${escapeRegExp(label)}:\\s*([\\s\\S]*?)<\\/h4>`, 'i').exec(section);
  return match?.[1];
}

function extractStreetAddress(section) {
  const marker = /<h4[^>]*>\s*Street Address\s*<\/h4>/i.exec(section);
  if (!marker) return undefined;
  const after = section.slice(marker.index + marker[0].length);
  const end = after.search(/<h4[^>]*>|<h3[^>]*>/i);
  return cleanText(stripHtml(after.slice(0, end >= 0 ? end : undefined)));
}

function renderTypescriptValue(value, depth = 0) {
  if (typeof value === 'string') {
    return "'" + value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r/g, '\\r').replace(/\n/g, '\\n') + "'";
  }
  if (Array.isArray(value)) return '[' + value.map(item => renderTypescriptValue(item, depth + 1)).join(', ') + ']';
  if (value && typeof value === 'object') {
    const properties = Object.entries(value);
    const indent = '  '.repeat(depth);
    if (!properties.length) return '{}';
    return '{\n' + properties.map(([name, item], index) =>
      indent + '  ' + name + ': ' + renderTypescriptValue(item, depth + 1) +
      (index === properties.length - 1 ? '' : ',')
    ).join('\n') + '\n' + indent + '}';
  }
  if (value === undefined) throw new Error('County snapshot cannot serialize an undefined field');
  return JSON.stringify(value);
}

function renderSnapshot(records) {
  const lines = [
    "import type { CountyOfficeContact, CountyPropertyLinks } from '@/data/property/county-property-schema';",
    '',
    'export type CountyPropertyEnrichment = {',
    '  appraisalDistrict: Partial<CountyOfficeContact>;',
    '  taxOffice: Partial<CountyOfficeContact>;',
    '  links: Partial<CountyPropertyLinks>;',
    '  sourceUpdatedAt: { appraisalDistrict: string; taxOffice: string };',
    '  lastVerifiedAt: string;',
    '  sourceUrls: string[];',
    '};',
    '',
    '/** Generated from the Texas Comptroller county property-tax directory. */',
    'export const COUNTY_PROPERTY_ENRICHMENT: Record<string, CountyPropertyEnrichment> = {',
  ];
  for (const [slug, record] of Object.entries(records)) {
    lines.push(`  ${slug}: ${renderTypescriptValue(record, 1)},`);
  }
  lines.push('};', '');
  return lines.join('\n');
}

function renderSupplement(records) {
  const lines = [
    "import type { CountyPropertyEnrichment } from './county-property-enrichment.generated';",
    '',
    '// Server-only verified county contacts; do not include in shared client bundles.',
    'export const COUNTY_PROPERTY_SUPPLEMENT: Record<string, CountyPropertyEnrichment> = {',
  ];
  for (const [slug, record] of Object.entries(records)) {
    lines.push(`  ${/^[a-z][a-z0-9_]*$/.test(slug) ? slug : JSON.stringify(slug)}: ${renderTypescriptValue(record, 1)},`);
  }
  lines.push('};', '');
  return lines.join('\n');
}

async function fetchText(url) {
  const response = await fetch(url, {
    redirect: 'follow',
    signal: AbortSignal.timeout(20000),
    headers: { accept: 'text/html', 'user-agent': USER_AGENT },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.text();
}

function normalizeExternalUrl(value) {
  const cleaned = cleanText(value);
  if (!cleaned) return undefined;
  const decoded = decodeEntities(cleaned);
  try {
    const url = new URL(/^https?:\/\//i.test(decoded) ? decoded : `https://${decoded.replace(/^\/+/, '')}`);
    return ['http:', 'https:'].includes(url.protocol) ? url.toString().replace(/\/$/, '') : undefined;
  } catch { return undefined; }
}

function compact(value) {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item != null && item !== ''));
}

function cleanText(value) {
  if (!value) return undefined;
  const cleaned = decodeEntities(stripHtml(String(value))).replace(/\s+/g, ' ').trim();
  return cleaned || undefined;
}
function stripHtml(value) { return value.replace(/<[^>]+>/g, ' '); }
function decodeEntities(value) { return value.replace(/&amp;/g, '&').replace(/&#0*39;|&apos;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' '); }
function slugify(value) { return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
function escapeRegExp(value) { return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
