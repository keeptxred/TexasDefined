import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Bounded, read-only monitor: official status weekly, quarterly manual editorial
// research when due. Never infer an opening, alter dates, or publish from a probe.
const root = "https://texasdefined.com";
const worker = "https://texasdefined-site.freddy-coppola.workers.dev";
const path = "/destination/davis-hill-state-park";
const roster = "https://tpwd.texas.gov/state-parks/park-information/future-parks";
const refuge = "https://www.fws.gov/locations/trinity-river-national-wildlife-refuge";
const guide = readFileSync("src/components/editorial/DavisHillAuthority.tsx", "utf8");
const reviewDate = guide.match(/<time dateTime="(\d{4}-\d{2}-\d{2})"/)?.[1];
const sourceUrls = [...new Set([...guide.matchAll(/https:\/\/(?:tpwd\.texas\.gov|tpwmagazine\.com|www\.fws\.gov)\/[^"\s]+/g)].map(m => m[0]))];
const strip = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&#13;|&nbsp;|&#160;/gi, " ").replace(/\s+/g, " ").trim();
function rosterIsFuture(html) {
  // Exact unlinked list entry under the future-site section, rather than any
  // mention anywhere (including a newly linked operator park page).
  const other = html.match(/(?:<h[1-6]\b[^>]*>\s*Other Sites\s*<\/h[1-6]>)([\s\S]*?)(?=<h[1-6]\b|<\/main>|$)/i)?.[1];
  return Boolean(other && /<li\b[^>]*>\s*Davis Hill State Natural Area\s*<\/li>/i.test(other));
}
function hasAnchor(html, href) {
  return [...html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)].some(m => m[1] === href || m[1] === root + href);
}
function pageIssues(html) {
  const issues = [];
  if (!/<link\b[^>]*rel=["']canonical["'][^>]*href=["']https:\/\/texasdefined\.com\/destination\/davis-hill-state-park["']/i.test(html)) issues.push("wrong canonical");
  if (!/<meta\b[^>]*name=["']robots["'][^>]*content=["']index,\s*follow/i.test(html)) issues.push("not index/follow");
  if (!html.includes("Public access: not open for ordinary visits") || !html.includes("not Davis Hill itself")) issues.push("access/image distinction absent");
  if (!html.includes('"publicAccess":false') || html.includes(root + path + "#attraction")) issues.push("incorrect Place schema");
  if (!hasAnchor(html, "/county/liberty") || !hasAnchor(html, "/article/texas-trinity-river-guide")) issues.push("missing local contextual links");
  if (!html.includes(refuge)) issues.push("missing official refuge alternative");
  return issues;
}
function due(date, now = Date.now()) {
  const elapsed = now - Date.parse(date + "T00:00:00Z");
  return !Number.isFinite(elapsed) || elapsed < 0 || elapsed >= 84 * 86400000;
}
if (process.argv.includes("--self-test")) {
  assert(rosterIsFuture("<h2>Other Sites</h2><ul><li>Davis Hill State Natural Area</li></ul>"));
  assert(!rosterIsFuture('<h2>Other Sites</h2><ul><li><a href="/state-parks/davis-hill">Davis Hill State Natural Area</a></li></ul>'));
  assert(!rosterIsFuture("<h2>Open parks</h2><li>Davis Hill State Natural Area</li>"));
  assert(!rosterIsFuture("<h2>Other Sites</h2><li>Something else</li><h2>Open Parks</h2><li>Davis Hill State Natural Area</li>"));
  assert(hasAnchor('<a href="/destination/davis-hill-state-park">Davis Hill</a>', path));
  assert(!hasAnchor('<script>"/destination/davis-hill-state-park"</script>', path));
  assert(!due("2026-12-03", Date.parse("2027-02-24")));
  assert(due("2026-12-03", Date.parse("2027-02-25")));
  assert(due("invalid"));
  assert(pageIssues("<html></html>").length >= 4);
  assert(sourceUrls.includes(roster) && sourceUrls.includes(refuge) && sourceUrls.length >= 9);
  console.log("Davis Hill source monitor self-test PASS");
  process.exit(0);
}
const report = { checkedAt: new Date().toISOString(), reviewDate, sources: [], issues: [] };
const add = (issue) => report.issues.push(issue);
async function load(url, check) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(25000), headers: { "User-Agent": "TexasDefined-OfficialSourceReview/1.0" } });
    const html = await res.text();
    report.sources.push({ url, finalUrl: res.url, status: res.status, sha256: createHash("sha256").update(html).digest("hex") });
    if (!res.ok || html.length < 500) throw Error("HTTP " + res.status + " or incomplete response");
    const problems = check?.(html) ?? [];
    for (const problem of problems) add(url + ": " + problem);
  } catch (error) { add(url + ": source unavailable or unverifiable: " + error.message); }
}
for (let i = 0; i < sourceUrls.length; i += 3) {
  await Promise.all(sourceUrls.slice(i, i + 3).map(url => load(url, html => {
    if (url === roster) return rosterIsFuture(html) ? [] : ["future-sites classification or unlinked status changed; investigate opening/access"];
    if (url === refuge) return /Trinity River National Wildlife Refuge/i.test(strip(html)) && /trails/i.test(strip(html)) ? [] : ["official refuge visitor information changed"];
    return /Davis Hill/i.test(strip(html)) ? [] : ["Davis Hill source marker missing; review original record"];
  })));
}
if (!process.argv.includes("--sources-only")) {
  await Promise.all([root, worker].map(origin => load(origin + path, pageIssues)));
  for (const inbound of ["/explore/state-parks", "/county/liberty", "/article/texas-trinity-river-guide"]) {
    await load(root + inbound, html => hasAnchor(html, path) ? [] : ["missing contextual inbound link"]);
  }
  await load(root + "/sitemap.xml", html => html.includes("<loc>" + root + path + "</loc>") ? [] : ["missing canonical sitemap entry"]);
}
if (due(reviewDate)) add("Quarterly substantive editorial review due (84-day lead time for weekly schedule); last reviewed " + reviewDate);
mkdirSync(".artifacts", { recursive: true });
writeFileSync(".artifacts/davis-hill-source-review.json", JSON.stringify(report, null, 2) + "\n");
for (const issue of report.issues) console.error("SOURCE_REVIEW " + issue);
console.log("Davis Hill source review: " + report.sources.length + " responses, " + report.issues.length + " issues; no content or dates changed.");
if (report.issues.length) process.exitCode = 1;
