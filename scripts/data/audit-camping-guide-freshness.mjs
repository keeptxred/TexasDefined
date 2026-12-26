import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const directory = "src/data/camping";
const profileFiles = fs.readdirSync(directory).filter(name => /^discovery\.ts$|^profiles-wave\d+\.ts$/.test(name));
const petResearchFile = "pet-policies.ts";
const petPolicySource = fs.readFileSync(path.join(directory, petResearchFile), "utf8");
const normalize = value => value.replace(/&amp;/g, "&");
const refs = new Map();
const label = status => {
  if (status >= 200 && status < 300) return "healthy";
  if (status === 404 || status === 410) return "missing";
  if (status === 401 || status === 403) return "access-restricted";
  if (status === 408 || status === 425 || status === 429 || status >= 500) return "temporary-http-failure";
  return "unexpected-http-status";
};
const shouldRetry = status => [408, 425, 429, 500, 502, 503, 504].includes(status);

const campingFacts = /\bcamp(?:ing|ground|site)?s?\b|reserv|facilit|amenit|electric|hookup|shower|restroom|toilet|dump.station|water|generator|accessib|permit|clos(?:ure|ed)|fire|primitive|overnight|trailer|motorhome|rv\b/i;
// Do not hash raw HTML, menus, timestamps, analytics or site scripts. This
// fingerprint is a CHANGE SIGNAL only, never a license to restamp facts.
function relevantSourceDigest(raw, sourceUrl) {
  // This navigation item is rendered in a global TPWD vertical
  // mega-menu outside <nav>. Do not ignore matching prose in campsite facts
  // or any similarly named links on third-party domains.
  const document = sourceUrl && new URL(sourceUrl).hostname === 'tpwd.texas.gov'
    ? raw.replace(/<ul\s+class=["']menu vertical["']\s*>[\s\S]*?<\/ul>/gi, menu =>
        menu.replace(/<li>\s*<a\s+href=["']\/huntwild\/apps#hunting-apps["']\s*>\s*Landowner Permits &amp; Tools\s*<\/a>\s*<\/li>/gi, ' '))
    : raw;
  const cleaned = document.replace(/<(?:script|style|noscript|nav|header|footer|svg)\b[^>]*>[\s\S]*?<\/(?:script|style|noscript|nav|header|footer|svg)>/gi, ' ');
  const facts = [...cleaned.matchAll(/<(?:p|li|h[1-6]|td|dt|dd)\b[^>]*>([\s\S]*?)<\/(?:p|li|h[1-6]|td|dt|dd)>/gi)]
    .map(m => m[1].replace(/<[^>]*>/g,' ').replace(/&(?:nbsp|amp|quot|#39|#x27);/gi,' ')
      .replace(/\s+/g,' ').trim().toLowerCase())
    .filter(line => line.length >= 18 && line.length <= 600 && campingFacts.test(line));
  const unique = [...new Set(facts)].sort();
  if (unique.length < 2) return null;
  return createHash('sha256').update(unique.join('\n')).digest('hex');
}
const previousPath = process.env.CAMPING_PREVIOUS_SOURCE_REPORT;
let previous = new Map();
let previousReviewDates = [];
if (previousPath && fs.existsSync(previousPath)) {
  const saved = JSON.parse(fs.readFileSync(previousPath,'utf8'));
  if (saved.scope !== 'TexasDefined camping profile sources only' || !Array.isArray(saved.checked))
    throw Error('Previous camping audit artifact has an invalid source scope');
  // Keep the *approved* baseline pinned across repeated drift warnings:
  // a changed source does not become "verified" just because it stayed
  // changed for a week. Profile researchers explicitly advance dates after
  // checking facts, which authorizes baseline renewal.
  previous = new Map(saved.checked.filter(x => (x.baselineFingerprint || x.fingerprint) && x.url)
    .map(x => [x.url,x.baselineFingerprint || x.fingerprint]));
  previousReviewDates = Array.isArray(saved.reviewDates) ? saved.reviewDates : [];
}
const hasNewResearch = files => previousReviewDates.length > 0 && files.every(file => {
  const oldDates = previousReviewDates.filter(x => x.file === file).map(x => x.date);
  const freshDates = reviewDates.filter(x => x.file === file).map(x => x.date);
  return oldDates.length && freshDates.length && freshDates.every(date => date > oldDates.sort().at(-1));
});

// URL-granular, source-review-backed baseline approvals. File-wide timestamps
// cannot prove a specific official URL was checked when a file has many records.
const approvedSourceEvidence = JSON.parse(fs.readFileSync(
  "ops/editorial/camping-reviewed-source-fingerprints.json", "utf8"
));
assert.equal(approvedSourceEvidence.schemaVersion, 1);
assert.equal(approvedSourceEvidence.approvals.length, 11);
assert.equal(approvedSourceEvidence.proof.artifactId, 14581180742);
const reviewedSources = new Map();
for (const row of approvedSourceEvidence.approvals) {
  assert.ok(row.url.startsWith("https://") && /^[a-f0-9]{64}$/.test(row.sha256),
    "Invalid URL or normalized source digest in reviewed camping evidence");
  assert.ok(/^2026-11-19$/.test(row.reviewedAt) && [7415, 7416, 7417, 7418].includes(row.researchPr),
    "Camping source approval must cite its verified review date and protected research PR");
  assert.ok(!reviewedSources.has(row.url), "Duplicate approved official camping URL");
  reviewedSources.set(row.url, row);
}
// Retain historical approvals, but supersede ONLY the three independently
// reviewed URLs from the exact November 26 source-health artifact.
const followUp = approvedSourceEvidence.followUp;
assert.equal(followUp.reviewedAt, "2026-11-27");
assert.equal(followUp.researchIssue, 7874);
assert.equal(followUp.proof.runId, 45905533150);
assert.equal(followUp.proof.artifactId, 15156889737);
assert.equal(followUp.approvals.length, 3);
const followUpUrls = new Set([
  "https://tpwd.texas.gov/state-parks/lake-mineral-wells",
  "https://tpwd.texas.gov/state-parks/cedar-hill",
  "https://tpwd.texas.gov/state-parks/cooper-lake/alert",
]);
for (const row of followUp.approvals) {
  assert.ok(followUpUrls.delete(row.url) && reviewedSources.has(row.url)
    && /^[a-f0-9]{64}$/.test(row.sha256) && row.comparison?.length > 60,
    "Unreviewed or duplicated follow-up camping source");
  reviewedSources.set(row.url, {...row, reviewedAt: followUp.reviewedAt});
}
assert.equal(followUpUrls.size, 0);
// Independently rechecked exact December 24 artifact and current source bytes.
const december24 = approvedSourceEvidence.december24;
assert.equal(december24.reviewedAt, "2026-12-24");
assert.equal(december24.researchIssue, 8008);
assert.equal(december24.proof.runId, 51654470745);
assert.equal(december24.proof.artifactId, 17794874876);
assert.equal(december24.proof.sha256, "500fee33411225d1c7de263b5c2d0558743a9e5c60507fcf0775081c04f34501");
assert.equal(december24.approvals.length, 2);
const december24Urls = new Set(["https://tpwd.texas.gov/state-parks/lake-mineral-wells","https://tpwd.texas.gov/state-parks/cooper-lake/alert"]);
for (const row of december24.approvals) {
  assert.ok(december24Urls.delete(row.url) && reviewedSources.has(row.url)
    && /^[a-f0-9]{64}$/.test(row.sha256) && row.comparison?.length > 60,
    "Unreviewed or duplicated December 24 camping source");
  reviewedSources.set(row.url, {...row, reviewedAt: december24.reviewedAt});
}
assert.equal(december24Urls.size, 0);
const hasExactReviewedSource = (url, digest) =>
  Boolean(digest && reviewedSources.get(url)?.sha256 === digest &&
    reviewedSources.get(url).reviewedAt <= new Date().toISOString().slice(0, 10));

if (process.argv.includes("--self-test")) {
  for (const status of [200, 201, 206]) assert.equal(label(status), "healthy");
  for (const status of [404, 410]) assert.equal(label(status), "missing");
  for (const status of [401, 403]) assert.equal(label(status), "access-restricted");
  for (const status of [408, 429, 500, 503]) assert.equal(label(status), "temporary-http-failure");
  for (const status of [301, 302, 400, 451]) assert.equal(label(status), "unexpected-http-status");
  assert.equal(shouldRetry(429), true);
  assert.equal(shouldRetry(503), true);
  assert.equal(shouldRetry(404), false);
  const sample = "<main><p>Campground reservations require advance booking.</p><li>RV sites have electric hookups and showers.</li></main>";
  assert.equal(relevantSourceDigest(sample), relevantSourceDigest("<script>var updated=Date.now()</script>" + sample), "analytics timestamps do not change campground fingerprint");
  const park = "https://tpwd.texas.gov/state-parks/enchanted-rock/fees-facilities/campsites";
  const item = '<li><a href="/huntwild/apps#hunting-apps">Landowner Permits &amp; Tools</a></li>';
  const menu = '<ul class="menu vertical">' + item + '</ul>';
  for (const profile of [sample, sample.replace("advance booking", "overnight permits")]) {
    assert.equal(relevantSourceDigest(profile, park), relevantSourceDigest(menu + profile, park),
      "only the exact TPWD global navigation insertion preserves the campground fingerprint");
    assert.notEqual(relevantSourceDigest(profile, park), relevantSourceDigest(profile + "<p>Landowner permits tools apply to overnight campsites.</p>", park),
      "an equivalent phrase in the facts body must still change the fingerprint");
    assert.notEqual(relevantSourceDigest(profile, park), relevantSourceDigest(profile + "<ul class='campground-rules'>" + item + "</ul>", park),
      "a matching link outside the structural menu must still count");
    assert.notEqual(relevantSourceDigest(profile, "https://lcraparks.com/parks/park"),
      relevantSourceDigest(menu + profile, "https://lcraparks.com/parks/park"),
      "do not normalize unrelated authorities");
    assert.notEqual(relevantSourceDigest(profile, park),
      relevantSourceDigest(menu + profile.replace("electric hookups", "no electric hookups"), park),
      "genuinely changed campground facilities remain detectable");
  }
  assert.notEqual(relevantSourceDigest(sample), relevantSourceDigest(sample.replace("require advance booking", "are first come first served")), "reservation policy changes must be detected");
  assert.equal(relevantSourceDigest("<html><script>no campsites</script></html>"), null, "no evidence must not be treated as a verified fingerprint");
  const [reviewedUrl, reviewedWitness] = reviewedSources.entries().next().value;
  assert.equal(hasExactReviewedSource(reviewedUrl, reviewedWitness.sha256), true,
    "Only the explicitly researched digest can promote a camping source baseline");
  assert.equal(hasExactReviewedSource(reviewedUrl, "0".repeat(64)), false,
    "A newer changed official source must still fail closed");
  assert.equal(hasExactReviewedSource("https://example.com/no-research", reviewedWitness.sha256), false,
    "A digest cannot authorize a different official URL");
  for (const row of december24.approvals) {
    assert.equal(hasExactReviewedSource(row.url, row.sha256), true);
    assert.equal(hasExactReviewedSource(row.url, "0".repeat(64)), false);
    assert.equal(hasExactReviewedSource("https://example.com/no-research", row.sha256), false);
  }
  assert.equal(hasExactReviewedSource(december24.approvals[0].url, "3a7a4e030528eaa94a625c2bd72af1e0278d2bf771757ac82cfc4ce1cb8d1e3a"), false);
  const mineral = fs.readFileSync(path.join(directory, "profiles-wave7.ts"), "utf8");
  const cooper = fs.readFileSync(path.join(directory, "profiles-wave9.ts"), "utf8");
  assert.ok(mineral.includes("does not lift the primitive-area ground-fire rule"));
  assert.ok(cooper.includes("Doctors Creek (Dec. 13) permits only contained-fuel fires"));
  assert.ok(cooper.includes("the park remains open; reserve online or use the self-pay station"));
  assert.ok(cooper.includes("The Coyote Run scheduled hunt closure ended Dec. 21"));
  assert.ok(cooper.includes("10 p.m. Jan. 8 to 8 a.m. Jan. 11, 2027"));
  const editorialFixture = 'const EDITORIAL_UPDATED_AT = "2026-11-04";';
  assert.equal(/const EDITORIAL_UPDATED_AT = "(\d{4}-\d{2}-\d{2})";/.exec(editorialFixture)?.[1], "2026-11-04");
  assert.equal((Date.parse("2027-02-03T00:00:00Z")-Date.parse("2026-11-04T00:00:00Z"))/86400000 > 90, true,
    "overdue editorial reviews must be flagged without a synthetic new verification date");
  const bastropRoute = fs.readFileSync('src/routes/fishing.lakes.$slug.$section.tsx', 'utf8');
  assert.ok(bastropRoute.includes('data.pageData.slug === "lake-bastrop" && data.section === "camping" && <BastropTrailNotice />'),
    "verified advisory must only surface on the Lake Bastrop camping route");
  const cutoffMatch = bastropRoute.match(/const BASTROP_TRAIL_NOTICE_END = Date\.parse\("([^"]+)"\)/);
  assert.ok(cutoffMatch, "visitor note has a finite cutoff");
  const cutoff = Date.parse(cutoffMatch[1]);
  assert.equal(cutoff, Date.parse("2026-12-19T06:00:00Z"));
  assert.ok(bastropRoute.includes("(now: number) => now < BASTROP_TRAIL_NOTICE_END"));
  const isInWindow = now => now < cutoff;
  assert.equal(isInWindow(Date.parse("2026-12-19T05:59:59.999Z")), true);
  assert.equal(isInWindow(Date.parse("2026-12-19T06:00:00.000Z")), false);
  assert.equal(isInWindow(Date.parse("2026-12-20T06:00:00.000Z")), false);
  const component = bastropRoute.slice(bastropRoute.indexOf("function BastropTrailNotice()"), bastropRoute.indexOf("function FishingLakeSectionRoute()"));
  assert.match(component, /useState\(false\)/, "no stale advisory in cached SSR");
  assert.match(component, /window\.setTimeout\(sync/, "expiry is reevaluated on an open tab");
  assert.match(component, /if \(!visible\) return null/);
  assert.match(component, /some trails at Lake Bastrop South Shore Park may close December 18, 2026/);
  assert.match(component, /href=\{BASTROP_TRAIL_NOTICE_SOURCE\}/);
  assert.ok(bastropRoute.includes('const BASTROP_TRAIL_NOTICE_SOURCE = "https://lcraparks.com/parks/lake-bastrop-south-shore-park"'));
  assert.doesNotMatch(component, /open again|reopened|burn completed|campground closed/i);
  console.log("Camping source health classification self-test passed: source errors and separate editorial-review age clock.");
  process.exit(0);
}
const reviewDates = [];
for (const name of profileFiles) {
  const text = fs.readFileSync(path.join(directory, name), "utf8");
  for (const match of text.matchAll(/(?:url|reservationUrl):\s*"(https:\/\/[^"]+)"/g)) {
    const u = normalize(match[1]);
    if (/^(?:https:\/\/)(?:tpwd\.texas\.gov|www\.nps\.gov|www\.recreation\.gov|www\.fs\.usda\.gov|www\.swf-wc\.usace\.army\.mil|lcraparks\.com|www\.brackenridgepark\.com|sratx\.org|www\.gbra\.org|www\.lnra\.org)/.test(u)) refs.set(u, [...new Set([...(refs.get(u) || []), name])]);
  }
  for (const match of text.matchAll(/(?:VERIFIED_AT\s*=|verifiedAt:)\s*"(\d{4}-\d{2}-\d{2})"/g)) {
    reviewDates.push({ file: name, date: match[1] });
  }
}
// Include every newly researched official pet-policy source in the SAME
// bounded weekly check, rather than creating another scheduled workflow.
for (const match of petPolicySource.matchAll(/https:\/\/(?:tpwd\.texas\.gov|www\.nps\.gov|www\.recreation\.gov)\/[^"]+/g)) {
  const url = match[0];
  refs.set(url, [...new Set([...(refs.get(url) || []), petResearchFile])]);
}
const petResearchDate = petPolicySource.match(/CAMPING_PET_POLICY_RESEARCHED_AT = "(\d{4}-\d{2}-\d{2})"/)?.[1];
if (!petResearchDate) throw Error("Official pet-policy research date missing");
reviewDates.push({file: petResearchFile, date: petResearchDate});
if (refs.size < 20) throw Error("Unexpectedly small official-source set (" + refs.size + "); refuse a misleading audit");
if (reviewDates.length < 7) throw Error("Profile review dates missing; refuse a misleading audit");
const maxAgeDays = 120;
// The human-facing six-choice editorial comparison has a separate quarterly
// review clock. A scheduled audit must flag it when stale; it must NEVER
// advance the displayed date or treat a successful HTTP request as research.
const EDITORIAL_REVIEW_MAX_DAYS = 90;
const editorialRouteFile = "src/routes/best-places-to-go-camping-in-texas.tsx";
const editorialRoute = fs.readFileSync(editorialRouteFile, "utf8");
const editorialDateMatch = editorialRoute.match(/const EDITORIAL_UPDATED_AT = "(\d{4}-\d{2}-\d{2})";/);
if (!editorialDateMatch) throw Error("Camping editorial reviewed date missing; do not silently pass the refresh cycle");
const now = Date.now();
const ageDays = date => (now - Date.parse(date + "T00:00:00Z")) / 86400000;
const stale = [
  ...reviewDates.filter(x => ageDays(x.date) > maxAgeDays),
  ...(ageDays(editorialDateMatch[1]) > EDITORIAL_REVIEW_MAX_DAYS
    ? [{ file: editorialRouteFile, date: editorialDateMatch[1], category: "editorial-review-overdue" }]
    : []),
];
const report = { checkedAt: new Date().toISOString(), scope: "TexasDefined camping profile sources only",
  officialUrls: refs.size, reviewDates, stale, checked: [], failures: [], categories: {} };
console.log("Official camping source URLs:", refs.size, "dated profile batches:", reviewDates.length,
  "editorial review:", editorialDateMatch[1], "editorial review max age (days):", EDITORIAL_REVIEW_MAX_DAYS);
if (process.argv.includes("--offline")) {
  if (stale.length) console.warn("STALE PROFILE BATCHES:", JSON.stringify(stale));
  if (stale.length) process.exitCode = 2;
} else {
  const urls = [...refs.keys()];
  let next = 0;
  async function worker() {
    while (next < urls.length) {
      const url = urls[next++];
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        let response;
        let attempts = 0;
        for (let i = 0; i < 2; i++) {
          attempts++;
          response = await fetch(url, { signal: controller.signal, headers: { "user-agent": "TexasDefined Official Camping Source Health" }, redirect: "follow" });
          if (!shouldRetry(response.status) || i === 1) break;
          // One bounded retry for transient provider failures. Never infer a
          // campground was removed from a 403, 429 or 5xx response.
          await new Promise(resolve => setTimeout(resolve, 700));
        }
        const classification = label(response.status);
        const requested = new URL(url);
        const reached = new URL(response.url);
        const crossHost = requested.hostname !== reached.hostname;
        let category = classification === "healthy" && crossHost ? "redirected-source" : classification;
        let fingerprint = null;
        if (category === "healthy" && /(?:text\/html|application\/xhtml\+xml)/i.test(response.headers.get("content-type") || "")) {
          fingerprint = relevantSourceDigest((await response.text()).slice(0, 2_000_000), response.url);
          if (fingerprint && previous.has(url) && previous.get(url) !== fingerprint &&
              !hasNewResearch(refs.get(url)) && !hasExactReviewedSource(url, fingerprint))
            category = "source-content-changed";
        }
        // Only source-specific approval from a protected researched PR, an
        // actually newer complete profile review, or an absent first baseline
        // may advance it; changed current HTML alone never does.
        const baselineFingerprint = fingerprint &&
            (hasExactReviewedSource(url, fingerprint) || hasNewResearch(refs.get(url)) || !previous.has(url))
          ? fingerprint : previous.get(url) || fingerprint;
        const check = { url, status: response.status, category, attempts, finalUrl: response.url, files: refs.get(url), fingerprint, baselineFingerprint };
        report.checked.push(check);
        report.categories[category] = (report.categories[category] || 0) + 1;
        if (category !== "healthy") report.failures.push(check);
      } catch (error) {
        const check = { url, category: "unreachable", error: String(error), files: refs.get(url),
          fingerprint: null, baselineFingerprint: previous.get(url) || null };
        report.checked.push(check);
        report.categories.unreachable = (report.categories.unreachable || 0) + 1;
        report.failures.push(check);
      } finally { clearTimeout(timeout); }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  if (report.failures.length || stale.length) process.exitCode = 2;
}
const output = process.env.CAMPING_SOURCE_REPORT || ".artifacts/camping-authority-source-health.json";
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
console.log("Camping source audit:", JSON.stringify({ officialUrls: report.officialUrls,
  checked: report.checked.length, sourceHealthIssues: report.failures.length, classifications: report.categories, staleBatches: stale.length, report: output }));
