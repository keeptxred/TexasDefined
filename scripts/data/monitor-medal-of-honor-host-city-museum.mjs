import fs from "node:fs";
import {pathToFileURL} from "node:url";

export function activeWinterClosure(now=Date.now()) {
  return now >= Date.UTC(2026,11,18,6) && now < Date.UTC(2027,0,4,6);
}
export function normalizeMuseumSource(body) {
  return body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/g," ").replace(/&rsquo;|&apos;|&#0*39;|&#8217;/gi,"'").replace(/[’‘]/g,"'").replace(/\s+/g," ");
}
export const WINTER_CLOSURE_URL="https://www.nctc.edu/events-calendar/events/winter-break---college-closed.php";
export const WINTER_CLOSURE_CRITERIA=[
  {label:"Winter Break - College Closed event",pattern:/Winter Break\s*[-–]\s*College Closed/i},
  {label:"December 18 2026 through January 3 2027",pattern:/Dec(?:ember)?\s+18,?\s*(?:'26|2026)\s+to\s+Jan(?:uary)?\s+3,?\s*(?:'27|2027)/i},
  {label:"All campuses closed",pattern:/All campuses will be closed for Winter Break/i},
];
export const winterClosureMissing=body=>WINTER_CLOSURE_CRITERIA.filter(x=>!x.pattern.test(normalizeMuseumSource(body))).map(x=>x.label);
const sources = [
  { name: "NCTC museum", url: "https://www.nctc.edu/museum/", requirements: [
    { label: "Monday–Thursday regular hours", pattern: /Monday\s*[-–]\s*Thursday\s*:\s*8\s*:?\s*00\s*AM\s*to\s*5\s*:?\s*00\s*PM/i },
    { label: "Friday regular hours", pattern: /Friday\s*:\s*8\s*:?\s*00\s*AM\s*[-–to ]+\s*12\s*:?\s*00\s*PM/i },
    { label: "museum phone", pattern: /940\s*[-–]\s*668\s*[-–]\s*3330/ },
  ] },
  { name: "Host City Program museum", url: "https://medalofhonorhostcity.com/museum/", requirements: [
    { label: "Museum name", pattern: /Medal of Honor Host City Museum/i },
    { label: "Gainesville address", pattern: /1525\s*W(?:est)?\.?\s*California/i },
  ] },
  { name: "NCTC handbook", url: "https://www.nctc.edu/media/nctc/documents/pdf/Field%20Trip%20Handbook.pdf", requirements: [
    { label: "Field-trip handbook remains a PDF", pattern: /^%PDF-/ },
  ], pdf: true },
  ...(activeWinterClosure() ? [{name:"NCTC winter-break campus closure",url:WINTER_CLOSURE_URL,requirements:WINTER_CLOSURE_CRITERIA}] : []),
];
export async function monitorMuseum(){
const issues = [], results = [];
for (const source of sources) {
  try {
    const response = await fetch(source.url, { headers: { "User-Agent": "TexasDefined-MuseumSourceAudit/1.0 (+https://texasdefined.com/)" }, signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const body = source.pdf ? (await response.arrayBuffer()) : await response.text();
    const normalized = source.pdf ? Buffer.from(body).subarray(0, 12).toString() : normalizeMuseumSource(body);
    const missing = source.requirements.filter((criterion) => !criterion.pattern.test(normalized)).map((criterion) => criterion.label);
    results.push({ source: source.name, url: source.url, status: missing.length ? "review-needed" : "matched", missing });
    if (missing.length) issues.push(source.name + ": source has changed or check needs a revised parser: " + missing.join("; "));
  } catch (err) {
    results.push({ source: source.name, url: source.url, status: "unavailable", reason: String(err) });
    issues.push(source.name + ": unavailable; needs human follow-up if repeated (" + String(err) + ")");
  }
}
const report = { runAt: new Date().toISOString(), destination: "/destination/medal-of-honor-host-city-museum-gainesville", sources: results, issues, note: "No dates, prices or other copy are automatically restamped without an actual fact review." };
fs.mkdirSync("artifacts/museum-source-review", { recursive: true });
fs.writeFileSync("artifacts/museum-source-review/medal-of-honor-host-city-museum.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (issues.length) process.exitCode = 1;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await monitorMuseum();
