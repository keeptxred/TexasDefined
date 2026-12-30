import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import offers from "../../../src/data/authority/experience-offers.json" with { type: "json" };
import operators from "../../../src/data/authority/independent-operators.json" with { type: "json" };

// At most 50 URLs / 4 concurrent probes * 12s timeout = 156s maximum network wait.
const MAX_SOURCES = 50;
const MAX_BYTES = 850_000;
// These directly approved Wix pages exceed the ordinary source budget because
// their server-rendered HTML includes large application scripts. Keep the
// exception URL-specific and enforce it during streaming, not after buffering.
const LARGE_SOURCE_URLS = new Set([
  "https://www.signorvineyards.com/",
  "https://www.signorvineyards.com/reservations",
]);
export function sourceByteLimit(url) {
  return LARGE_SOURCE_URLS.has(url) ? 4_000_000 : MAX_BYTES;
}
export async function readBoundedHtml(response, limit) {
  const declaredSize = Number(response.headers.get("content-length") ?? 0);
  if (declaredSize > limit) {
    await response.body?.cancel();
    throw new Error("Operator page exceeds byte cap");
  }
  if (!response.body) throw new Error("Missing operator response body");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const chunks = [];
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        throw new Error("Operator page exceeds byte cap");
      }
      chunks.push(decoder.decode(value, { stream: true }));
    }
    chunks.push(decoder.decode());
    return chunks.join("");
  } finally {
    reader.releaseLock();
  }
}
const TIMEOUT_MS = 12_000;

/** Dates refer to actual operator fact checks, never to the monitor's HTTP request. */
export function sourceIndex(offerRows, independentRows) {
  const indexed = new Map();
  for (const row of [...offerRows, ...independentRows]) {
    if (!row.sourceUrl?.startsWith("https://") || !/^\d{4}-\d{2}-\d{2}$/.test(row.checkedAt))
      throw new Error("Operator source lacks a direct HTTPS URL or checked date: " + (row.id ?? row.slug));
    const current = indexed.get(row.sourceUrl);
    if (!current || row.checkedAt < current.checkedAt)
      indexed.set(row.sourceUrl, { url: row.sourceUrl, checkedAt: row.checkedAt });
  }
  if (indexed.size > MAX_SOURCES) throw new Error("Operator-source monitor exceeds bounded scope: " + indexed.size);
  return [...indexed.values()].sort((a, b) => a.url.localeCompare(b.url));
}

/** Read the three already-approved attraction records directly; no duplicate fact dates. */
export function reviewedAttractionMonitorRows(sourceText) {
  const marker = "export const reviewedAttractionDestinations: Destination[] = ";
  const start = sourceText.indexOf(marker);
  if (start < 0) throw new Error("Reviewed attraction catalog export missing");
  const raw = sourceText.slice(start + marker.length).trim().replace(/;\s*$/, "");
  const records = JSON.parse(raw);
  const expected = [
    "san-antonio-japanese-tea-garden",
    "fort-worth-water-gardens",
    "houston-botanic-garden",
  ];
  if (!Array.isArray(records) || records.length !== expected.length ||
    expected.some((slug) => !records.some((item) => item.slug === slug))) {
    throw new Error("Reviewed attraction source-monitor inventory changed; review scope");
  }
  // Hours/tickets often live on the official visit page while the booking,
  // accessibility and age rules are on a separate official FAQ. Monitor both,
  // plus directly cited visitor-fact sources; never expand to unrelated hosts.
  return records.flatMap((item) => {
    const urls = new Set([
      item.officialUrl,
      ...(item.authorityGuide?.sources ?? []).map((row) => row.url),
      ...(item.visitorFaqs ?? []).map((row) => row.sourceUrl),
      ...(item.visitorFacts ?? []).map((row) => row.sourceUrl),
    ]);
    return [...urls].map((sourceUrl) => ({
      id: item.slug, sourceUrl, checkedAt: item.sourceCheckedAt,
    }));
  });
}

/** Operator-controlled sources for three independently published history guides.
 * Their checkedAt dates mean actual editorial fact review; a weekly HTTP probe
 * is only a change alert and must never increment these dates automatically.
 * A failed source remains a research flag rather than silently passing.
 */
export const heritageDestinationMonitorRows = [
  { id: "san-augustine", sourceUrl: "https://www.cityofsanaugustinetx.gov/mainst", checkedAt: "2026-12-07" },
  { id: "san-augustine", sourceUrl: "https://downtowntx.org/san-augustine-texas/206-s-montgomery-st-san-augustine-tx-75972-1", checkedAt: "2026-12-07" },
  { id: "san-augustine", sourceUrl: "https://www.cityofsanaugustinetx.gov/community/page/historic-lewis-railroad-hotel", checkedAt: "2026-12-07" },
  { id: "suti-craft-distillery", sourceUrl: "https://www.sutiusa.com/", checkedAt: "2026-11-29" },
  { id: "suti-craft-distillery", sourceUrl: "https://www.traveltexas.com/articles/post/texas-distillery-tours/", checkedAt: "2026-11-29" },
  { id: "alvin-historical-museum", sourceUrl: "https://frobergsfarm.com/", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://alvinmuseum.org/", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://alvinmuseum.org/alvin-musuem/", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://alvinmuseum.org/tour-01_intro-to-museum/", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://alvinmuseum.org/slover-rogers-cottage/", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://alvinmuseum.org/tour-18_emigrants-at-nightfall-mural/", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://www.visitalvin.com/business/alvin-art-trail", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://www.alvin.gov/Facilities/Facility/Details/Historic-Depot-Centre-and-Tom-Blakeney-J-1", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://www.alvin.gov/Facilities/Facility/Details/National-Oak-Park-8", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://www.alvin.gov/Facilities/Facility/Details/Bob-Briscoe-Park-3", checkedAt: "2026-11-24" },
  { id: "alvin-historical-museum", sourceUrl: "https://www.alvin.gov/342/History-of-Alvin", checkedAt: "2026-11-24" },
  { id: "texas-state-capitol", sourceUrl: "https://tspb.texas.gov/plan/tours/tours.html", checkedAt: "2026-11-18" },
  { id: "texas-state-capitol", sourceUrl: "https://tspb.texas.gov/plan/access/access.html", checkedAt: "2026-11-18" },
  { id: "texas-state-capitol", sourceUrl: "https://tspb.texas.gov/plan/hours/hours.html", checkedAt: "2026-11-18" },
  { id: "lbj-presidential-library-austin", sourceUrl: "https://www.lbjlibrary.org/visit", checkedAt: "2026-11-18" },
  { id: "lbj-presidential-library-austin", sourceUrl: "https://www.lbjlibrary.org/exhibitions", checkedAt: "2026-11-18" },
  { id: "lbj-presidential-library-austin", sourceUrl: "https://lbjlibrary.org/visit/accessibility", checkedAt: "2026-11-18" },
  { id: "mission-san-jose-san-antonio", sourceUrl: "https://www.nps.gov/saan/planyourvisit/sanjose.htm", checkedAt: "2026-11-18" },
  { id: "mission-san-jose-san-antonio", sourceUrl: "https://www.nps.gov/saan/planyourvisit/guided-programs.htm", checkedAt: "2026-11-18" },
  { id: "mission-san-jose-san-antonio", sourceUrl: "https://www.nps.gov/saan/planyourvisit/hours.htm", checkedAt: "2026-11-18" },
  { id: "mission-san-jose-san-antonio", sourceUrl: "https://www.nps.gov/saan/planyourvisit/accessibility.htm", checkedAt: "2026-11-18" },
  { id: "texas-state-capitol", sourceUrl: "https://tspb.texas.gov/plan/parking/parking.html", checkedAt: "2026-11-18" },
  { id: "lbj-presidential-library-austin", sourceUrl: "https://www.lbjlibrary.org/refresh26", checkedAt: "2026-11-18" },
  { id: "mission-san-jose-san-antonio", sourceUrl: "https://www.nps.gov/saan/learn/management/superintendent-s-compendium.htm", checkedAt: "2026-11-18" },
  { id: "mission-san-jose-san-antonio", sourceUrl: "https://www.nps.gov/saan/planyourvisit/physical-mobility.htm", checkedAt: "2026-11-18" },
];

/** Longview is one spare request per ordinary weekly owner, never an extra
 * schedule, nor a reduction in the 49 previously enrolled sources. */
export const longviewSourceRows = [
  { id: "longview-museum-of-fine-arts", sourceUrl: "https://www.lmfa.org/visit/", checkedAt: "2026-12-30" },
  { id: "gregg-county-historical-museum-longview", sourceUrl: "https://gregghistorical.org/", checkedAt: "2026-12-30" },
  { id: "gregg-county-historical-museum-longview", sourceUrl: "https://gregghistorical.org/faqs", checkedAt: "2026-12-30" },
  { id: "gregg-county-historical-museum-longview", sourceUrl: "https://www.kltv.com/2026/12/16/gregg-county-historical-museum-closing-upgrades-new-exhibits/", checkedAt: "2026-12-30" },
];
export function longviewSourceRotation(baseSources, cursor = 0) {
  if (!Number.isSafeInteger(cursor) || cursor < 0) throw Error("Invalid Longview rotation cursor");
  if (baseSources.length > MAX_SOURCES || new Set(baseSources.map(s => s.url)).size !== baseSources.length)
    throw Error("Invalid existing operator scope");
  const already = new Set(baseSources.map(s => s.url));
  const extra = longviewSourceRows.filter(s => !already.has(s.sourceUrl));
  const slots = Math.min(MAX_SOURCES - baseSources.length, extra.length, 1);
  const selected = slots ? Array.from({length: slots}, (_, i) => extra[(cursor + i) % extra.length])
    .map(s => ({url:s.sourceUrl, checkedAt:s.checkedAt})) : [];
  return { selected, nextCursor: extra.length ? (cursor + slots) % extra.length : 0,
    capacityHeld: extra.length > 0 && slots === 0 };
}
export function longviewDatedReviewFlags(wave5, asOf, capacityHeld = false) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf) || !Number.isFinite(Date.parse(asOf)) ||
      new Date(asOf + "T00:00:00Z").toISOString().slice(0,10) !== asOf) throw Error("Invalid Longview audit date");
  const flags = [];
  const sourceDate = Date.parse("2026-12-30"), day = Date.parse(asOf);
  if (capacityHeld) flags.push("Longview source rotation capacity held; existing sources retain priority.");
  if (day - sourceDate >= 30 * 86_400_000) flags.push("Longview editorial fact review due; verify both source-backed visitor guides and update facts, not dates alone.");
  const planned = wave5.match(/export const GREGG_MUSEUM_PLANNED_RETURN = "(\d{4}-\d{2}-\d{2})";/);
  if (planned) {
    const returnDay = Date.parse(planned[1]);
    if (!Number.isFinite(returnDay)) throw Error("Invalid Gregg planned return date");
    if (returnDay - day <= 14 * 86_400_000) flags.push("Gregg museum planned reopening " + planned[1] + " requires direct operator review; no reopened claim without new evidence.");
  }
  return flags;
}

/** Alert before the museum's published temporary exhibitions become stale,
 * even when its exhibition page hasn't changed since last week's fingerprint.
 * Remove/revise the dated dossier facts only after direct operator verification.
 */
export function heritageExhibitionDeadlineAlerts(museumSource, asOf) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(asOf)) throw new Error("Invalid audit date");
  const start = museumSource.indexOf('  "lbj-presidential-library-austin": {');
  const end = museumSource.indexOf('\n  "blanton-museum-of-art-austin":', start);
  if (start < 0 || end < 0) throw new Error("LBJ museum authority dossier not found");
  const lbj = museumSource.slice(start, end);
  const now = Date.parse(asOf + "T00:00:00Z");
  const exhibits = [
    { title: "Austin Past & Present", endDate: "2027-01-03" },
    { title: "The American Experiment", endDate: "2027-01-10" },
  ];
  return exhibits.filter(({ title, endDate }) => {
    const dateLabel = new Date(endDate + "T00:00:00Z").toLocaleDateString("en-US",
      { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
    const daysLeft = Math.ceil((Date.parse(endDate + "T00:00:00Z") - now) / 86_400_000);
    return lbj.includes(title) && lbj.includes(dateLabel) && daysLeft <= 21;
  }).map(({ title, endDate }) => ({
    sourceUrl: "https://www.lbjlibrary.org/exhibitions",
    title, endDate,
  }));
}

export function normalizedSourceFingerprint(html) {
  const text = html.replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/\s+/g, " ").trim();
  if (text.length < 180) throw new Error("Operator page has insufficient visible content");
  return createHash("sha256").update(text).digest("hex");
}

/** An unresolved content change remains open across subsequent unchanged checks. */
export function reconcile(previous, source, fingerprint, asOf) {
  if (!previous?.fingerprint) return {
    value: { fingerprint, firstObservedAt: asOf, lastObservedAt: asOf, pendingReviewSince: null },
    event: "BASELINE",
  };
  const changed = previous.fingerprint !== fingerprint;
  let pendingReviewSince = changed ? asOf : (previous.pendingReviewSince ?? null);
  if (!changed && pendingReviewSince && source.checkedAt > pendingReviewSince)
    pendingReviewSince = null;
  const value = {
    fingerprint,
    firstObservedAt: previous.firstObservedAt ?? asOf,
    lastObservedAt: asOf,
    pendingReviewSince,
  };
  return { value, event: changed ? "SOURCE_CHANGED" : pendingReviewSince ? "SOURCE_REVIEW" : "UNCHANGED" };
}

/** An unchanged webpage is not a quarterly editorial fact review. */
export function sutiQuarterlyReviewDue(sourceText, asOf) {
  const marker = "export const sutiCraftDistilleryAuthority: Destination = ";
  const start = sourceText.indexOf(marker);
  if (start < 0) throw Error("SuTi canonical source missing");
  const record = JSON.parse(sourceText.slice(start + marker.length).trim().replace(/;\s*$/, ""));
  const checked = Date.parse(record.sourceCheckedAt);
  const now = Date.parse(asOf);
  if (record.slug !== "suti-craft-distillery" || !Number.isFinite(checked) || !Number.isFinite(now) || checked > now)
    throw Error("SuTi source review date invalid");
  return (now - checked) / 86_400_000 >= 90;
}

export function sanAugustineQuarterlyReviewDue(sourceText, asOf) {
  const marker = "export const nacogdochesSanAugustineAuthorityDestinations: Destination[] = ";
  const start = sourceText.indexOf(marker);
  if (start < 0) throw Error("San Augustine authority source missing");
  const records = JSON.parse(sourceText.slice(start + marker.length).trim().replace(/;\s*$/, ""));
  const checked = Date.parse(records.find(record => record.slug === "san-augustine")?.sourceCheckedAt);
  const now = Date.parse(asOf);
  if (!Number.isFinite(checked) || !Number.isFinite(now) || checked > now)
    throw Error("San Augustine source review date invalid");
  return (now - checked) / 86_400_000 >= 90;
}

async function fetchFingerprint(url) {
  const response = await fetch(url, {
    headers: { Accept: "text/html,application/xhtml+xml" },
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error("HTTP " + response.status);
  if (!/text\/html|application\/xhtml\+xml/i.test(response.headers.get("content-type") ?? ""))
    throw new Error("Unexpected response content type");
  const html = await readBoundedHtml(response, sourceByteLimit(url));
  return normalizedSourceFingerprint(html);
}

async function main() {
  const args = Object.fromEntries(process.argv.slice(2)
    .filter((a) => a.startsWith("--") && a.includes("="))
    .map((a) => { const idx = a.indexOf("="); return [a.slice(2, idx), a.slice(idx + 1)]; }));
  if (!args.output) throw new Error("--output=PATH is required");
  const previous = await readFile(args.baseline ?? "", "utf8").then(JSON.parse).catch((e) => {
    if (e.code === "ENOENT") return { sources: {} };
    throw e;
  });
  if (previous.version && previous.version !== 1)
    throw new Error("Unsupported operator source monitor baseline version");
  const asOf = new Date().toISOString().slice(0, 10);
  const reviewed = await readFile(new URL("../../../src/data/reviewed-attraction-authorities.ts", import.meta.url), "utf8");
  const baseSources = sourceIndex(offers, [...operators, ...reviewedAttractionMonitorRows(reviewed), ...heritageDestinationMonitorRows]);
  const rotation = longviewSourceRotation(baseSources, previous.longviewCursor ?? 0);
  const sources = [...baseSources, ...rotation.selected];
  const longviewURLs = new Set(longviewSourceRows.map(s => s.sourceUrl));
  const longviewExtra = new Set(rotation.selected.map(s => s.url));
  // Preserve unattempted Longview fingerprints across the four-week rotation.
  const state = { version: 1, asOf, attempted: sources.map(source => source.url),
    longviewCursor: rotation.nextCursor,
    sources: Object.fromEntries(Object.entries(previous.sources ?? {}).filter(([url]) => longviewURLs.has(url))) };
  let alerts = 0;
  for (let i = 0; i < sources.length; i += 4) {
    const chunk = sources.slice(i, i + 4);
    const outcomes = await Promise.all(chunk.map(async (source) => {
      const last = previous.sources?.[source.url] ?? null;
      try {
        const digest = await fetchFingerprint(source.url);
        return { source, ...reconcile(last, source, digest, asOf) };
      } catch (error) {
        return { source, value: last, event: "SOURCE_UNAVAILABLE",
          reason: String(error instanceof Error ? error.message : error).slice(0, 140) };
      }
    }));
    for (const item of outcomes) {
      const longview = longviewURLs.has(item.source.url);
      if (longview && item.event === "SOURCE_UNAVAILABLE")
        state.sources[item.source.url] = {...(item.value ?? {}), lastFailure: item.reason};
      else if (item.value) state.sources[item.source.url] = item.value;
      if (["SOURCE_CHANGED", "SOURCE_REVIEW", "SOURCE_UNAVAILABLE"].includes(item.event)) alerts += 1;
      // Exact additional Longview requests belong to the no-paid guide queue.
      // Legacy owners retain their unchanged logs if a URL is ever shared.
      console.log((longviewExtra.has(item.source.url) ? "LONGVIEW_" : "") + item.event + " " + item.source.url +
        (item.reason ? " (" + item.reason + ")" : "") +
        (item.value?.pendingReviewSince ? " pending since " + item.value.pendingReviewSince : ""));
    }
  }
  const suti = await readFile(new URL("../../../src/data/suti-craft-distillery-authority.ts", import.meta.url), "utf8");
  if (sutiQuarterlyReviewDue(suti, asOf)) {
    alerts += 1;
    console.log("SOURCE_REVIEW https://www.sutiusa.com/ (suti-craft-distillery: quarterly editorial review due; recheck visitor hours, tour policies and production claims)");
  }
  const sanAugustine = await readFile(new URL("../../../src/data/nacogdoches-san-augustine-authority-destinations.ts", import.meta.url), "utf8");
  if (sanAugustineQuarterlyReviewDue(sanAugustine, asOf)) {
    alerts += 1;
    console.log("SOURCE_REVIEW https://www.cityofsanaugustinetx.gov/mainst (san-augustine: quarterly editorial review due; recheck downtown access, historic interpretation, sources and photo credits)");
  }
  // Date-triggered refresh is necessary when an event ends without any HTML change.
  const museum = await readFile(new URL("../../../src/data/museum-authority-network.ts", import.meta.url), "utf8");
  for (const item of heritageExhibitionDeadlineAlerts(museum, asOf)) {
    alerts += 1;
    console.log("SOURCE_REVIEW " + item.sourceUrl + " (LBJ exhibition " +
      item.title + " closes " + item.endDate + "; research and update dated museum guide)");
  }
  const longviewWave = await readFile(new URL("../../../src/data/museum-expansion-statewide-wave5.ts", import.meta.url), "utf8");
  for (const flag of longviewDatedReviewFlags(longviewWave, asOf, rotation.capacityHeld)) {
    alerts += 1;
    console.log("LONGVIEW_SOURCE_REVIEW " + flag);
  }
  for (const row of longviewSourceRows) {
    const evidence = state.sources[row.sourceUrl];
    if (evidence?.lastFailure || evidence?.pendingReviewSince)
      console.log("LONGVIEW_SOURCE_REVIEW " + row.sourceUrl + " — " + (evidence.lastFailure ?? "pending since " + evidence.pendingReviewSince));
  }
  console.log("LONGVIEW_ROTATION " + rotation.selected.length + " of " + longviewSourceRows.length + " sources this week; " + sources.length + "/" + MAX_SOURCES + " existing weekly capacity; next cursor " + rotation.nextCursor);
  await writeFile(args.output, JSON.stringify(state, null, 2) + "\n");
  console.log("Operator source monitor: " + sources.length + " distinct source URLs, " + alerts +
    " review flags. HTTP fingerprints are change signals, never proof of factual accuracy.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((err) => { console.error(err); process.exitCode = 1; });
