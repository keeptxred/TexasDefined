import fs from "node:fs";
import crypto from "node:crypto";

/**
 * Read-only, daily operator-and-publication monitor.
 * Does NOT infer that an opening announcement guarantees entry. Changes, access
 * inconsistencies and dated reviews are sent to a single GitHub editorial issue.
 * Never restamp sourceCheckedAt, change prices, or auto-publish unverified facts.
 */
const ROOT = "https://texasdefined.com";
const SLUG = "albert-bessie-kronkosky-state-natural-area";
const PATH = "/destination/" + SLUG;
const PRESS = "https://tpwd.texas.gov/newsmedia/releases/?req=20261118a";
const ALERT = "https://tpwd.texas.gov/state-parks/albert-bessie-kronkosky/park-alert";
const PARK = "https://tpwd.texas.gov/state-parks/albert-bessie-kronkosky";
const BOOKING = "https://texasstateparks.reserveamerica.com/camping/albert-and-bessie-kronkosky-abk-sna/r/campgroundDetails.do?contractCode=TX&parkId=1200051";
const sources = [
  ["TPWD_RELEASE", PRESS],
  ["TPWD_ALERT", ALERT],
  ["TPWD_PARK", PARK],
  ["BOOKING", BOOKING],
  ["TRAIL_MAP", "https://tpwd.texas.gov/publications/pwdpubs/media/park_maps/pwd_mp_p4505_0181b.pdf"],
  ["PUBLISHED_CLEAN", ROOT + PATH],
  ["PUBLISHED_NONCE", ROOT + PATH + "?kronkosky-source-check=" + Date.now()],
  ["PUBLIC_SITEMAP", ROOT + "/sitemap-explore.xml"],
];
const issues = [];
const seen = {};
const report = { checkedAt: new Date().toISOString(), sources: [], issues };
const add = (type, detail) => issues.push(type + " " + detail);
const normalize = html => html
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;|&#160;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/\s+/g, " ").trim();
// Compare the single operator notice, not page titles/breadcrumbs. TPWD's
// literal numeric CR entities are presentation whitespace, not changed facts.
function matchesReviewedAlert(html) {
  const main = [...html.matchAll(/<main\b[^>]*\bid\s*=\s*(['"])content\1[^>]*>([\s\S]*?)<\/main>/gi)];
  if (main.length !== 1) return false;
  const content = main[0][2];
  const blocks = [...content.matchAll(/<div\b[^>]*\bclass\s*=\s*(['"])([^'"]*)\1[^>]*>/gi)];
  const withClass = token => blocks.filter(x => x[2].split(/\s+/).includes(token));
  if (withClass("alert").length !== 1 || withClass("notice-message").length !== 1) return false;
  const block = withClass("notice-message")[0];
  const rest = content.slice(block.index + block[0].length);
  const close = rest.search(/<\/div\s*>/i);
  if (close < 0 || /<div\b/i.test(rest.slice(0, close))) return false;
  const notice = normalize(rest.slice(0, close).replace(/&#(?:13|10);|&#x(?:d|a);/gi, " ")).replace(/[–—]/g, "-");
  return notice === "Trail Closure Nov. 30, 2026 - The southern part of Pipe Creek Loop is closed for construction. If you are travelling to Madrone Trail, stay on the north side of the Pipe Creek Loop. Check back for updates.";
}
if (process.argv.includes("--self-test")) {
  const { default: assert } = await import("node:assert/strict");
  const fixture = '<title>Park Alert — TPWD</title><nav>Park Alert</nav><main id="content"><h1>Park Alert</h1><div class="alert"><div class="notice-blurb"></div><div class="notice-message"><h3>Trail Closure</h3>&#13;<p>Nov. 30, 2026 - The southern part of Pipe Creek Loop is closed for construction. If you are travelling to Madrone Trail, stay on the north side of the Pipe Creek Loop.</p>&#13;<hr />&#13;<p>Check back for updates.</p></div></div></main>';
  assert.equal(matchesReviewedAlert(fixture), true);
  assert.equal(matchesReviewedAlert(fixture.replaceAll("&#13;", "&#xD;")), true);
  assert.equal(matchesReviewedAlert(fixture.replace("2026 -", "2026 —")), true);
  const negatives = [
    fixture.replace("southern part", "northern part"),
    fixture.replace("Nov. 30, 2026", "Dec. 1, 2026"),
    fixture.replace("stay on the north side", "stay on the south side"),
    fixture.replace("closed for construction", "reopened"),
    fixture.replace("Check back for updates.", "Additional closure. Check back for updates."),
    fixture.replace("notice-message", "notice-message-missing"),
    fixture.replace("</main>", '<div class="notice-message extra"><h3>Second closure</h3></div></main>'),
    fixture.replace("</main>", '<div class="alert extra">Second closure</div></main>'),
    fixture.replace("&#13;", "&#9999;"),
    fixture.replace("The southern part", "The northern and southern part"),
    fixture.replace('id="content"', 'id="other"'),
    fixture.replace("Check back for updates.</p>", "Check back for updates.</p><div>New closure</div>"),
    fixture.replace("Check back for updates.</p>", "Check back for updates.</p><p>New closure</p>")
  ];
  for (const changed of negatives) assert.equal(matchesReviewedAlert(changed), false);
  console.log("Kronkosky reviewed notice: 3 positive and 13 fail-closed parser controls passed");
  process.exit(0);
}
async function load(name, url) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Accept: "text/html,application/xml;q=0.9", "User-Agent": "TexasDefined-OfficialSourceReview/1.0" },
        signal: AbortSignal.timeout(20000), redirect: "follow",
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      if (name === "TRAIL_MAP") {
        const bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.length < 500 || bytes.length > 9000000 || !bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) throw new Error("Invalid trail map PDF");
        const hash = crypto.createHash("sha256").update(bytes).digest("hex");
        report.sources.push({name, url, status: response.status, bytes: bytes.length, hash});
        if (hash !== "dd4812b27204215bf69aba70a6d26392a6d3d9e3acaa4fdb170db3775e67e09d") add("SOURCE_CHANGED", "TRAIL_MAP PDF changed since independently reviewed December 24 map");
        return;
      }
      const html = await response.text();
      if (html.length < 500 || html.length > 9000000) throw new Error("Implausible response length " + html.length);
      seen[name] = { html, text: normalize(html) };
      report.sources.push({ name, url, status: response.status, bytes: html.length,
        hash: crypto.createHash("sha256").update(html).digest("hex"),
        cfCache: response.headers.get("cf-cache-status") });
      return;
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, 700 * attempt));
    }
  }
  add("SOURCE_UNAVAILABLE", name + " " + String(lastError));
}
await Promise.all(sources.map(([name, url]) => load(name, url)));
const press = seen.TPWD_RELEASE?.text ?? "";
const alert = seen.TPWD_ALERT?.text ?? "";
const park = seen.TPWD_PARK?.text ?? "";
const booking = seen.BOOKING?.text ?? "";
const page = seen.PUBLISHED_CLEAN?.html ?? "";
const nonce = seen.PUBLISHED_NONCE?.html ?? "";
const sitemap = seen.PUBLIC_SITEMAP?.html ?? "";
if (press && !/Dec\.?\s*1\b/i.test(press)) add("SOURCE_CHANGED", "TPWD_RELEASE missing scheduled December 1");
if (press && !/Dec\.?\s*15\b/i.test(press)) add("SOURCE_CHANGED", "TPWD_RELEASE missing scheduled December 15");
if (press && !/37\s+reservable sites/i.test(press)) add("SOURCE_CHANGED", "TPWD_RELEASE overnight site count changed");
if (press && !/26\s+miles/i.test(press)) add("SOURCE_CHANGED", "TPWD_RELEASE missing 26-mile network");
if (alert && !matchesReviewedAlert(seen.TPWD_ALERT.html)) {
  add("SOURCE_CHANGED", "TPWD_ALERT differs from December 24 review of the active Pipe Creek Loop restriction");
}
if (park && !/Hours Open daily Gate hours:\s*7 a\.m\. to 10 p\.m\. Office hours:\s*8:30 a\.m\. to 4:30 p\.m\./i.test(park)) add("SOURCE_CHANGED", "TPWD_PARK operating hours changed");
if (booking && (!/Status:\s*Open year round/i.test(booking) || !/Daily Entrance/i.test(booking) || !/Booking Window/i.test(booking) || !/Cabin/i.test(booking) || !/Campsite Primitive/i.test(booking) || !/Campsite with Water/i.test(booking) || !/Screened Shelters/i.test(booking))) add("SOURCE_CHANGED", "Booking provider operating or inventory-category witness changed");
if (park && !/7754 State Highway 46/i.test(park)) add("SOURCE_CHANGED", "TPWD_PARK entrance address may have changed");
if (park && !/\$6\s+Daily/i.test(park)) add("SOURCE_CHANGED", "TPWD_PARK day-use fee may have changed");
for (const [label, html] of [["CLEAN", page], ["NONCE", nonce]]) {
  if (!html) continue;
  if (!html.includes("December 1, 2026") || !html.includes("December 15")) add("PUBLIC_STALE", label + " opening dates missing");
  if (!html.includes("ABK_SNA_Entrance_2026.jpg")) add("PUBLIC_STALE", label + " exact-location hero missing");
  if (!html.includes("Current trail restriction") || !html.includes("Pipe Creek Loop") || !html.includes("Madrone Trail")) add("PUBLIC_STALE", label + " current trail restriction missing");
  if (!html.includes("7754 State Highway 46")) add("PUBLIC_STALE", label + " corrected address missing");
  if (Date.now() >= Date.parse("2026-12-01T06:00:00Z") && html.includes("NOT YET OPEN:")) add("PUBLIC_STALE", label + " still claims pre-opening after Dec 1");
  if (Date.now() >= Date.parse("2026-12-15T06:00:00Z") && html.includes("DAY-USE DATE REACHED:")) add("PUBLIC_STALE", label + " remains in day-only phase after Dec 15");
  if (html.includes("no opening date has been announced") || html.includes("currently under development and not yet open for ordinary public visitation")) {
    add("PUBLIC_STALE", label + " still serves obsolete closed-park story");
  }
  if (/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(html)) add("PUBLIC_STALE", label + " robots noindex");
}
if (sitemap && !sitemap.includes("<loc>" + ROOT + PATH + "</loc>")) add("PUBLIC_STALE", "Explore sitemap missing canonical park URL");
const sourceFile = fs.readFileSync("src/data/kronkosky-state-natural-area-authority.ts", "utf8");
const checked = sourceFile.match(/const CHECKED = "(\d{4}-\d{2}-\d{2})"/)?.[1];
if (!checked) add("SOURCE_REVIEW", "Missing sourceCheckedAt anchor");
const current = Date.now();
const reviewed = checked ? Date.parse(checked + "T00:00:00Z") : 0;
if (reviewed && current - reviewed > 90 * 86400000) add("SOURCE_REVIEW", "Quarterly editorial verification due; last " + checked);
if (current >= Date.parse("2026-12-01T06:00:00Z") && reviewed < Date.parse("2026-12-01T00:00:00Z")) {
  add("SOURCE_REVIEW", "Dec 1 public-access checkpoint must be verified against actual TPWD operation (source last reviewed " + checked + ")");
}
if (current >= Date.parse("2026-12-15T06:00:00Z") && reviewed < Date.parse("2026-12-15T00:00:00Z")) {
  add("SOURCE_REVIEW", "Dec 15 overnight-operation checkpoint must be verified against current site and reservation inventory");
}
fs.mkdirSync(".artifacts", { recursive: true });
fs.writeFileSync(".artifacts/kronkosky-source-review.json", JSON.stringify(report, null, 2) + "\n");
if (issues.length) for (const issue of issues) console.log(issue);
else console.log("Kronkosky source, clean page, nonce page, sitemap and review checkpoints: PASS");
