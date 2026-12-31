import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// No automated legal/eligibility edits. Expected phrases are change signals,
// not proof that surrounding requirements have not changed.
export const reviewed = '2026-12-17';
export const manifest = [
  { routes: ['/track-texas-drivers-license'], url: 'https://www.dps.texas.gov/section/driver-license/wheres-my-driver-license-or-id-card', markers: [/two to three|2.*3 weeks/i] },
  { routes: ['/track-texas-drivers-license'], url: 'https://www.dps.texas.gov/section/driver-license/contact-us', markers: [/four to five working days/i, /Customer Service/i] },
  { routes: ['/track-texas-drivers-license'], url: 'https://www.texas.gov/government-information/service/driver-license-eligibility-and-reinstatement', markers: [/eligibility/i, /reinstatement fees/i] },
  { routes: ['/texas-by-texas-txt'], url: 'https://www.texas.gov/help-support/frequently-asked-question/i-dont-have-texas-dl-or-id-can-i-still-create-txt-account', markers: [/18/, /TxDMV/i] },
  { routes: ['/texas-by-texas-txt'], url: 'https://www.texas.gov/help-support/frequently-asked-question/what-information-do-i-need-create-txt-account', markers: [/audit/i, /social security/i] },
  { routes: ['/texas-drivers-license'], url: 'https://www.dps.texas.gov/section/driver-license/faq/online-application-and-virtual-issuance-customer-faqs', markers: [/TexasDLDirect/i, /coming soon/i, /79 years/i, /CDL replacement transactions/i] },
  { routes: ['/texas-drivers-license'], url: 'https://www.dps.texas.gov/news/dps-launches-virtual-driver-license-appointments', markers: [/Jan\. 10, 2027/i, /paperless/i, /REAL ID/i] },
  { routes: ['/texas-drivers-license'], url: 'https://www.dps.texas.gov/section/driver-license/oavi', markers: [/coming soon/i, /REAL ID/i, /Replacements Only/i] },
  { routes: ['/texas-drivers-license'], url: 'https://www.dps.texas.gov/section/driver-license/renew-your-texas-dl-cdl-motorcycle-license-or-id', markers: [/renew/i, /audit/i] },
  { routes: ['/texas-dmv'], url: 'https://www.txdmv.gov/regional-service-centers', markers: [/bonded title/i] },
  { routes: ['/texas-dmv', '/texas-vehicle-registration', '/texas-toll-tags'], url: 'https://www.txdmv.gov/motorists/buying-or-selling-a-vehicle', markers: [/30 days/i, /vehicle transfer notification/i] },
  { routes: ['/texas-vehicle-registration','/texas-vehicle-registration-renewal','/texas-vehicle-registration-fees-taxes'], url: 'https://www.txdmv.gov/motorists/register-your-vehicle', markers: [/Bexar/i, /90 days/i, /50\.75/, /7\.50/] },
  { routes: ['/texas-vehicle-registration','/texas-vehicle-registration-renewal'], url: 'https://www.txdmv.gov/tax-assessor-collectors/photo-id-requirements', markers: [/January 1, 2027/i, /in person, by mail, and online/i, /Non-titled vehicles/i] },
  { routes: ['/texas-vehicle-registration','/texas-vehicle-registration-renewal'], url: 'https://www.dps.texas.gov/section/vehicle-inspection/faq/bexar-county-emission-inspections', markers: [/Nov(?:ember)? 1\s*(?:st)?\s*,? 2026/i] },
  { routes: ['/texas-vehicle-registration-renewal','/replace-texas-registration-receipt'], url: 'https://www.txdmv.gov/motorists/track', markers: [/31 days/i] },
  { routes: ['/texas-vehicle-registration-fees-taxes'], url: 'https://comptroller.texas.gov/taxes/motor-vehicle/private-party-spv.php', markers: [/80 percent|80%/i, /30 calendar days/i] },
  { routes: ['/texas-vehicle-registration-fees-taxes'], url: 'https://www.txdmv.gov/sites/default/files/body-files/FeeChart_1C.pdf', pdf: true },
  { routes: ['/replace-texas-registration-receipt'], url: 'https://www.txdmv.gov/sites/default/files/form_files/VTR-275.pdf', pdf: true },
  { routes: ['/replace-texas-registration-receipt'], url: 'https://www.txdmv.gov/sites/default/files/form_files/VTR-60.pdf', pdf: true },
  { routes: ['/texas-toll-tags'], url: 'https://www.txdot.gov/discover/toll-roads-managed-lanes/paying-tolls/how-tags-work.html', markers: [/HCTRA/i, /EZ TAG/i] },
  { routes: ['/find-my-utilities'], url: 'https://gis.puc.texas.gov/', interactive: true },
  { routes: ['/find-my-utilities'], url: 'https://opuc.texas.gov/consumer-advice-on-electric-bills-rate-plans/', markers: [/Power to Choose/i] },
  { routes: ['/find-my-utilities'], url: 'https://www.puc.texas.gov/WaterSearch/SearchAddress/Find', interactive: true },
];
const DAY = 86_400_000;
export function reviewDue(now = new Date()) {
  return (now.valueOf() - Date.parse(reviewed)) / DAY >= 31;
}
export function classify(entry, { status, body, contentType }) {
  if (status !== 200) return { result: 'unverified-http', detail: String(status) };
  if (entry.pdf) return contentType.includes('application/pdf') && body.startsWith('%PDF-')
    ? { result: 'reachable-only', detail: 'PDF reachable; contents require human review' }
    : { result: 'source-changed', detail: 'Expected form or fee chart PDF' };
  if (entry.interactive) return /text\/html/i.test(contentType) && body.length > 100
    ? { result: 'reachable-only', detail: 'Interactive map or address form reachable; verify loaded application manually' }
    : { result: 'source-changed', detail: 'Expected interactive HTML tool' };
  const normalized = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|#160);/g,' ').replace(/\s+/g,' ');
  const missing = entry.markers.filter((re) => !re.test(normalized)).map(String);
  return missing.length ? { result: 'source-changed', detail: 'Missing expected marker: ' + missing.join(', ') } : { result: 'markers-present', detail: 'Presence only; not verified against all claims' };
}
export async function checkEntry(entry, fetcher = fetch) {
  try {
    const response = await fetcher(entry.url, { signal: AbortSignal.timeout(15_000), redirect: 'follow', headers: { 'User-Agent': 'TexasDefined editorial source review contact https://texasdefined.com' } });
    const type = response.headers.get('content-type') || '';
    const data = await response.text();
    return { url: entry.url, routes: entry.routes, ...classify(entry, { status: response.status, body: data, contentType: type }) };
  } catch (err) {
    return { url: entry.url, routes: entry.routes, result: 'unverified-transport', detail: String(err) };
  }
}
export async function run() {
  const outcomes = [];
  for (let i = 0; i < manifest.length; i += 4) {
    outcomes.push(...await Promise.all(manifest.slice(i, i + 4).map((entry) => checkEntry(entry))));
  }
  const now = new Date();
  const alerts = outcomes.filter(({result}) => result !== 'markers-present' && result !== 'reachable-only');
  const report = { reviewed, checkedAt: now.toISOString(), reviewDue: reviewDue(now), alerts, outcomes };
  const dir = '.artifacts';
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'resident-service-review.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (report.reviewDue || alerts.length) process.exitCode = 1;
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) await run();
