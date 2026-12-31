import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const outputPath = path.resolve("src/data/camping/official-alerts.generated.ts");
const day = new Date().toISOString().slice(0, 10);
const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const monthNumber = name => monthNames.findIndex(month => month.slice(0,3).toLowerCase() === name.slice(0,3).toLowerCase());
const isoDate = (year, month, day) => year + "-" + String(month+1).padStart(2,"0") + "-" + String(day).padStart(2,"0");
function brazosRaceAnchor(text) {
  const event = /The Brazos Bend 100 Trail Race will take place in the park\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.\s*(\d{1,2})\s+and\s+(\d{1,2}),\s*(20\d{2})/i.exec(text);
  if (!event) return null;
  const month = monthNumber(event[1]), first = Number(event[2]), last = Number(event[3]), year = Number(event[4]);
  if (month < 0 || first < 1 || last !== first + 1 || last > 31) return null;
  const eventDate = isoDate(year, month, first);
  const passes = /Day entrance will be first-come,\s*first-served on\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.\s*(\d{1,2}),\s*(20\d{2})[\s\S]{0,90}?Day use passes will not be reservable/i.exec(text);
  if (!passes || monthNumber(passes[1]) !== month || Number(passes[2]) !== first || Number(passes[3]) !== year) return null;
  return { month, first, last, year, date: eventDate };
}
function brazosWaterNotice(text) {
  // The agency gives a start time, not a restoration date. Do not invent one.
  if (!/Scheduled Water Outage/i.test(text)
      || !/Dec\. 2, 2026 - Water will be shut off/i.test(text)
      || !/beginning at 9 a\.m\. on Dec\. 3/i.test(text)
      || !/All camping loops, including campsites and restrooms/i.test(text)
      || !/Water and restrooms will still be available at headquarters/i.test(text)) return "";
  return " TPWD also lists a maintenance water outage beginning December 3 affecting all campground loops and some day-use restrooms, with no restoration time posted. Confirm current water availability directly with the park.";
}
function datedSourceAnchor(text, park) {
  if (park === "brazos-bend-state-park") return brazosRaceAnchor(text);
  const section = "Trail Closures";
  const part = text.split(section)[1] ?? "";
  const date = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.\s*(\d{1,2}),\s*(20\d{2})\b/i.exec(part.slice(0, 140));
  return date ? { month:monthNumber(date[1]), year:Number(date[3]) } : null;
}
function parseTPWDClosures(text, park) {
  const anchor = datedSourceAnchor(text, park);
  const section = text.split("The park will be closed on the following dates:")[1]
    ?.split("Only permitted hunters will be allowed")[0] ?? "";
  if (!anchor || !section || !/Only permitted hunters will be allowed on these dates/i.test(text)) return null;
  const syntax = park === "enchanted-rock-state-natural-area"
    ? /12:30 p\.m\.\s+on\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.\s*(\d{1,2})\s+to\s+2 p\.m\.\s+on\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.\s*(\d{1,2})/gi
    : /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.\s*(\d{1,2})\s+to\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.\s*(\d{1,2})/gi;
  const found = [...section.matchAll(syntax)];
  // Parse EVERY closing interval; don't quietly publish a partial schedule.
  const markerCount = park === "enchanted-rock-state-natural-area"
    ? (section.match(/12:30 p\.m\.\s+on/gi) ?? []).length
    : (section.match(/\bto\b/gi) ?? []).length;
  // Every closure contributes exactly TWO dated endpoints. Checking only
  // "to" tokens missed an unrecognized "Nov. 17 through Nov. 19" interval
  // beside a valid later range and falsely accepted a partial schedule.
  const dateEndpoints = [...section.matchAll(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\.\s*\d{1,2}\b/gi)].length;
  if (found.length < 1 || found.length > 12 || markerCount !== found.length ||
      dateEndpoints !== found.length * 2 ||
      /\b(?:cancelled|canceled|reopened|no longer closed)\b/i.test(section)) return null;
  const result = [];
  let previousMonth = anchor.month, year = anchor.year, previousISO = null;
  if (park === "brazos-bend-state-park") {
    // TPWD's hunt closure dates omit their year. Anchor them to the
    // separately dated race announcement, never to the server clock.
    const firstMonth = monthNumber(found[0][1]), firstDay = Number(found[0][2]);
    if (firstMonth < 0) return null;
    const delta = (Date.parse(isoDate(anchor.year, firstMonth, firstDay) + "T00:00:00Z") - Date.parse(anchor.date + "T00:00:00Z")) / 86400000;
    year = anchor.year + (delta < -183 ? 1 : delta > 183 ? -1 : 0);
    if (Math.abs((Date.parse(isoDate(year, firstMonth, firstDay) + "T00:00:00Z") - Date.parse(anchor.date + "T00:00:00Z")) / 86400000) > 183) return null;
    previousMonth = firstMonth;
  }
  for (const match of found) {
    const startMonth = monthNumber(match[1]), startDay = Number(match[2]);
    const endMonth = monthNumber(match[3]), endDay = Number(match[4]);
    if ([startMonth,endMonth].some(x=>x<0) || startDay < 1 || endDay < 1) return null;
    // A previous-year list stays expired even when the calendar advances:
    // source-stamped year controls assignment, never today's local year.
    const advanceMonths = (startMonth - previousMonth + 12) % 12;
    if (advanceMonths > 6) return null;
    if (startMonth < previousMonth) year++;
    const endYear = year + (endMonth < startMonth ? 1 : 0);
    const startISO = isoDate(year,startMonth,startDay), endISO = isoDate(endYear,endMonth,endDay);
    const span = (Date.parse(endISO+"T00:00:00Z")-Date.parse(startISO+"T00:00:00Z"))/86400000;
    if (!Number.isInteger(span) || span < 0 || span > 20 || (previousISO && startISO <= previousISO)) return null;
    const label = year !== endYear
      ? monthNames[startMonth] + " " + startDay + ", " + year + "–" + monthNames[endMonth] + " " + endDay + ", " + endYear
      : startMonth === endMonth
        ? monthNames[startMonth] + " " + startDay + "–" + endDay + ", " + year
        : monthNames[startMonth] + " " + startDay + "–" + monthNames[endMonth] + " " + endDay + ", " + year;
    result.push({start:startISO,end:endISO,label});
    previousISO = startISO;
    previousMonth = startMonth;
  }
  return result;
}
// Exact source-year and unit boundaries. January labels in the alert alone
// omit the year: all three independent dated operator event notices are required.
const SOMERVILLE_SLUG = "lake-somerville-state-park";
const SOMERVILLE_DELIMITER = "\n=== SOMERVILLE DATED OPERATOR RECORD ===\n";
function verifiedSomervilleWindows(text) {
  // TPWD emits literal numeric CR/LF entities in its formatted closure list.
  // Normalize only presentation whitespace in this source-specific contract.
  const blocks = text.split(SOMERVILLE_DELIMITER).map(block =>
    block.replace(/&#(?:13|10);|&#x(?:d|a);/gi, " ").replace(/\s+/g, " ").trim());
  if (blocks.length !== 4 || /\b(?:cancelled|canceled|reopened|no longer closed)\b/i.test(blocks.slice(1).join(" "))) return false;
  const [alert, birch, trail, nails] = blocks;
  const section = /Unit Closures\s+([\s\S]*?)Only permitted hunters will be allowed on these dates\./i.exec(alert)?.[1];
  if (!section || !/^The Birch Creek Unit will be closed on the following dates:\s+(?:4 p\.m\. on Dec\. 1 to noon on Dec\. 4\s+)?4 p\.m\. on Jan\. 5 to noon on Jan\. 8\s+The Nails Creek Unit will be closed on the following dates:\s+4 p\.m\. on Jan\. 12 to 5 p\.m\. on Jan\. 15\s+The Trailway will be closed on the following dates:\s+(?:4 p\.m\. on Dec\. 4 to 5 p\.m\. on Dec\. 6\s+)?4 p\.m\. on Jan\. 8 to 5 p\.m\. on Jan\. 10\s*$/i.test(section)) return false;
  return /Birch Creek CLOSED for Hunt/i.test(birch)
    && /4:00p Tue, January 0?5, 2027 to 12:00p Fri, January 0?8, 2027/i.test(birch)
    && /Birch Creek Unit will be CLOSED to all visitors and campers/i.test(birch)
    && /Only permitted hunters will be allowed on site/i.test(birch)
    && /Lake Somerville Trailway CLOSED for Youth Hunt/i.test(trail)
    && /Sat, January 0?9, 2027 to Sun, January 10, 2027/i.test(trail)
    && /Trailway will be CLOSED to all visitors/i.test(trail)
    && /Nails Creek to the first bridge \(~2 miles\) and Birch Creek to Wolf Pond \(~3 miles\)/i.test(trail)
    && /Only permitted hunters will be allowed on the trailway/i.test(trail)
    && /Nails Creek CLOSED for Hunt/i.test(nails)
    && /4:00p Tue, January 12, 2027 to 12:00p Fri, January 15, 2027/i.test(nails)
    && /Nails Creek Unit will be CLOSED to all visitors and campers/i.test(nails)
    && /Only permitted hunters will be allowed on site/i.test(nails)
    && /\(979\) 289-2392/.test(nails);
}
const MARTIN_DIES_SLUG = "martin-dies-jr-state-park";
// A dated, specific closure signal only; never infer opening of other areas,
// current park-wide availability, or the status of a separate fire restriction.
function verifiedMartinDiesClosure(text) {
  const normalized = text.replace(/&#(?:13|10);|&#x(?:d|a);/gi, " ").replace(/\s+/g, " ");
  const dated = normalized.match(/\b(?:Dec\.|December)\s+10,\s*2026\b[\s\S]{0,1900}/i)?.[0];
  if (!dated || /\b(?:cancelled|canceled|reopened|no longer closed|closure lifted)\b/i.test(dated)) return false;
  return /\b(?:Dec\.|December)\s+16\b(?:,?\s*2026\b|(?!,?\s*20\d{2}\b))/i.test(dated)
    && /Gun Slough bridge/i.test(dated)
    && /Hen House Ridge/i.test(dated)
    && /\b(?:closed|closure)\b/i.test(dated)
    && /\b100\s*(?:and|&|\/)\s*200\b/i.test(dated)
    && /\bcamping loops?\b/i.test(dated)
    && /\bboat ramp\b/i.test(dated)
    && /\b(?:swim zone|swim area|swimming area)\b/i.test(dated);
}
const sources = [
  {
    destinationSlug: "goose-island-state-park", parkName: "Goose Island State Park",
    sourceUrl: "https://tpwd.texas.gov/state-parks/goose-island/alert",
    required: [/Construction Alerts/i, /Expect intermittent closures for sites 1\s*-\s*24 and intermittent water disruptions/i, /Water Conservation Alert/i, /Please use water sparingly/i, /Bring your own water/i],
    notice: "TPWD warns of intermittent campsite closures (sites 1–24) and water disruptions during construction, and asks visitors to conserve water or bring their own. Check the official alerts before booking.",
  },
  {
    destinationSlug: "enchanted-rock-state-natural-area", parkName: "Enchanted Rock State Natural Area",
    sourceUrl: "https://tpwd.texas.gov/state-parks/enchanted-rock/alert",
    required: [/Park Closures/i, /backcountry trails may have intermittent closures/i],
    notice: (text, asOf = day) => {
      const remaining = (parseTPWDClosures(text,"enchanted-rock-state-natural-area") || []).filter(w => w.end >= asOf).map(w => w.label);
      return remaining.length ? "TPWD lists scheduled park closures for " + remaining.join("; ") + ". Backcountry trails may close intermittently." : "Previously listed closure windows have elapsed. Check TPWD for the latest access and backcountry-trail restrictions.";
    },
  },
  {
    destinationSlug: "big-bend-national-park", parkName: "Big Bend National Park",
    sourceUrl: "https://www.nps.gov/bibe/planyourvisit/conditions.htm",
    required: [/Black Gap Road is c\s*los/i, /2025 flash flooding events/i],
    notice: "NPS reports that Black Gap Road remains closed because of damage from 2025 flash flooding. Check official alerts and road conditions before travel; omission of other roads from this advisory does not establish that they are open.",
  },
  {
    destinationSlug: "brazos-bend-state-park", parkName: "Brazos Bend State Park",
    sourceUrl: "https://tpwd.texas.gov/state-parks/brazos-bend/alert",
    required: [/Special Event/i, /Brazos Bend 100 Trail Race/i, /Day entrance will be first-come,\s*first-served/i, /Day use passes will not be reservable/i, /Park Closures/i, /Only permitted hunters will be allowed on these dates/i],
    notice: (text, asOf = day) => {
      const futureClosures = (parseTPWDClosures(text,"brazos-bend-state-park") || []).filter(window => window.end >= asOf);
      const race = brazosRaceAnchor(text);
      const closureNotice = futureClosures.length
        ? "TPWD lists park closures " + futureClosures.map(w => w.label).join(" and ") + "; only permitted hunters may enter during these closures."
        : "Previously listed closure windows have elapsed; check the latest TPWD park alerts before making plans.";
      const raceNotice = race && isoDate(race.year, race.month, race.last) >= asOf
        ? " The " + monthNames[race.month] + " " + race.first + "–" + race.last + ", " + race.year + " Brazos Bend 100 Trail Race may limit parking, and day-use passes will not be reservable on " + monthNames[race.month] + " " + race.first + "."
        : "";
      return closureNotice + raceNotice + brazosWaterNotice(text) + " Check current alerts before visiting.";
    },
  },
  {
    destinationSlug: "palo-pinto-mountains-state-park", parkName: "Palo Pinto Mountains State Park",
    sourceUrl: "https://tpwd.texas.gov/state-parks/palo-pinto-mountains/park-alert",
    required: [/Reservations Recommended/i, /We often reach capacity/i, /recommend reservations for both camping and day use/i],
    notice: "TPWD recommends reserving both camping and day-use admission in advance because the park often reaches capacity. Check availability for your visit date.",
  },
  {
    destinationSlug: SOMERVILLE_SLUG, parkName: "Lake Somerville State Park & Trailway",
    sourceUrl: "https://tpwd.texas.gov/state-parks/lake-somerville/alert",
    required: [/Lake Somerville State Park & Trailway/i, /Unit Closures/i, /Only permitted hunters will be allowed on these dates/i],
    supplemental: ["https://tpwd.texas.gov/calendar/lake-somerville-birch-creek/birch-creek-closed-for-hunt-1", "https://tpwd.texas.gov/calendar/lake-somerville-state-park-nails-creek-unit/lake-somerville-trailway-closed-for-youth-hunt-1", "https://tpwd.texas.gov/calendar/lake-somerville-state-park-nails-creek-unit/nails-creek-closed-for-hunt"],
    notice: "TPWD lists separate Birch Creek, Nails Creek and Trailway wildlife-management hunt closures. Confirm the exact unit, dated window, Trailway exceptions and reopening with the official park before traveling.",
  },
  {
    destinationSlug: MARTIN_DIES_SLUG, parkName: "Martin Dies, Jr. State Park",
    sourceUrl: "https://tpwd.texas.gov/state-parks/martin-dies-jr/alert",
    required: [/Martin Dies/i, /Park Alerts?/i],
    notice: "TPWD's December 10, 2026 advisory describes closures beyond the Gun Slough bridge on Hen House Ridge effective December 16, including camping loops 100 and 200. Check the current official advisory and confirm your booked campsite and fire restrictions before traveling; no reopening is assumed.",
  },
];
// The entire current NPS road-closure list must match, not merely selected
// substrings: otherwise additions or removals could silently preserve a
// stale, misleading complete closure list.
function verifiedBigBendRoadSet(text) {
  const segment = /The following (?:weather-related )?road closures are in effect until f\w* notice:\s*([\s\S]*?)To view weather forecasts/i.exec(text)?.[1];
  if (!segment) return false;
  const expected = [
    /Black Gap Road is c\s*losed until further notice due to unsafe conditions from 2025 flash flooding events\.?/i,
  ];
  let remaining = segment;
  for (const phrase of expected) {
    const matches = remaining.match(new RegExp(phrase.source, "gi"));
    if (!matches || matches.length !== 1) return false;
    remaining = remaining.replace(phrase, " ");
  }
  return remaining.trim().length === 0;
}

// All source-listed park-wide closure windows must parse and retain their
// original date meaning, including year rollovers, or no dated claim ships.
function isVerified(source, text, asOf = day) {
  if (!source.required.every(pattern => pattern.test(text))) return false;
  if (source.destinationSlug === MARTIN_DIES_SLUG) return verifiedMartinDiesClosure(text);
  if (source.destinationSlug === SOMERVILLE_SLUG) return verifiedSomervilleWindows(text);
  if (source.destinationSlug === "enchanted-rock-state-natural-area")
    return parseTPWDClosures(text,source.destinationSlug) !== null;
  if (source.destinationSlug === "big-bend-national-park") return verifiedBigBendRoadSet(text);
  if (source.destinationSlug === "brazos-bend-state-park")
    return parseTPWDClosures(text,source.destinationSlug) !== null;
  return true;
}

// Synthetic source fragments deliberately exercise the exact official-source
// wording contract without touching the network or date-stamping snapshots.
const TRANSIENT_OFFICIAL_TRANSPORT = new Set([
  "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EAI_AGAIN", "UND_ERR_CONNECT_TIMEOUT"
]);
function officialTransportCode(err) {
  return err?.cause?.code ?? err?.code ?? (err?.name === "AbortError" ? "ABORT" : null);
}
async function fetchOfficialAlert(source, {
  fetchFn = fetch,
  pause = ms => new Promise(resolve => setTimeout(resolve, ms))
} = {}) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    let failure;
    try {
      const res = await fetchFn(source.sourceUrl, { signal: controller.signal,
        headers: { "user-agent": "TexasDefined Camping Source Monitor (editorial verification)" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.text();
    } catch (error) {
      failure = error;
    } finally {
      clearTimeout(timer);
    }
    const code = officialTransportCode(failure);
    const detail = (code ? code + " — " : "") + (failure?.message ?? String(failure));
    if (attempt === 1 && TRANSIENT_OFFICIAL_TRANSPORT.has(code)) {
      console.warn(source.destinationSlug + " " + source.sourceUrl + ": " + detail + "; retrying the same official URL once.");
      await pause(1000);
      continue;
    }
    throw new Error(source.destinationSlug + " " + source.sourceUrl + ": " + detail + " (attempt " + attempt + ")", { cause: failure });
  }
}

const REVIEW_NOTICE = "The previously recorded advisory could not be verified verbatim. Check the park\'s current official alerts before travel; no resolution is assumed.";
const sourceOutcome = (source, text, asOf = day) => {
  const confirmed = isVerified(source, text, asOf);
  return { status: confirmed ? "confirmed" : "needs-review", notice: confirmed
    ? (typeof source.notice === "function" ? source.notice(text, asOf) : source.notice)
    : REVIEW_NOTICE };
};

// Preserve published alert order on a no-op source check. Without this,
 // unchanged records generate spurious bot PRs simply by changing array order.
function preserveExistingOrder(rows, prior) {
  const order = new Map(prior.map((item, index) => [item.destinationSlug, index]));
  return [...rows].sort((a,b) => {
    const ai = order.get(a.destinationSlug) ?? Number.MAX_SAFE_INTEGER;
    const bi = order.get(b.destinationSlug) ?? Number.MAX_SAFE_INTEGER;
    return ai - bi;
  });
}
if (process.argv.includes("--self-test")) {
  const ordered = preserveExistingOrder([
    {destinationSlug:"goose"}, {destinationSlug:"big"}, {destinationSlug:"palo"}
  ], [{destinationSlug:"goose"}, {destinationSlug:"palo"}, {destinationSlug:"big"}]);
  assert.deepEqual(ordered.map(row => row.destinationSlug), ["goose","palo","big"],
    "no-op source checks must retain the published array order");
  const fixtures = [
    "Park Alerts Construction Alerts Aug. 11, 2026 - Expect intermittent closures for sites 1 - 24 and intermittent water disruptions. Water Conservation Alert Please use water sparingly for drinking and cooking. Bring your own water.",
    "Park Alerts Trail Closures Oct. 20, 2026 - The backcountry trails may have intermittent closures. Park Closures The park will be closed on the following dates: 12:30 p.m. on Oct. 12 to 2 p.m. on Oct. 16 12:30 p.m. on Nov. 2 to 2 p.m. on Nov. 6 12:30 p.m. on Nov. 30 to 2 p.m. on Dec. 4 12:30 p.m. on Jan. 25 to 2 p.m. on Jan. 29 Only permitted hunters will be allowed on these dates",
    "Alerts & Conditions The following road closures are in effect until futher notice: Black Gap Road is c losed until further notice due to unsafe conditions from 2025 flash flooding events. To view weather forecasts for Big Bend and Brewster County",
    "Park Alerts Special Event The Brazos Bend 100 Trail Race will take place in the park Dec. 5 and 6, 2026. Day entrance will be first-come, first-served on Dec. 5, 2026. Day use passes will not be reservable. Park Closures The park will be closed on the following dates: Nov. 17 to Nov. 19 Dec. 15 to Dec. 17 Only permitted hunters will be allowed on these dates",
    "Park Alert Reservations Recommended We often reach capacity and highly recommend reservations for both camping and day use.",
    ["Lake Somerville State Park & Trailway Park Alerts Unit Closures The Birch Creek Unit will be closed on the following dates: 4 p.m. on Dec. 1 to noon on Dec. 4 4 p.m. on Jan. 5 to noon on Jan. 8 The Nails Creek Unit will be closed on the following dates: 4 p.m. on Jan. 12 to 5 p.m. on Jan. 15 The Trailway will be closed on the following dates: 4 p.m. on Dec. 4 to 5 p.m. on Dec. 6 4 p.m. on Jan. 8 to 5 p.m. on Jan. 10 Only permitted hunters will be allowed on these dates.","Birch Creek CLOSED for Hunt 4:00p Tue, January 05, 2027 to 12:00p Fri, January 08, 2027 Lake Somerville State Park - Birch Creek Unit The Birch Creek Unit will be CLOSED to all visitors and campers during this time. Only permitted hunters will be allowed on site at the park during these dates.","Lake Somerville Trailway CLOSED for Youth Hunt Sat, January 09, 2027 to Sun, January 10, 2027 The Lake Somerville State Park Trailway will be CLOSED to all visitors during this time. You can still access the trailway from Nails Creek to the first bridge (~2 miles) and Birch Creek to Wolf Pond (~3 miles). Only permitted hunters will be allowed on the trailway during these dates.","Nails Creek CLOSED for Hunt 4:00p Tue, January 12, 2027 to 12:00p Fri, January 15, 2027 Lake Somerville State Park - Nails Creek Unit The Nails Creek Unit will be CLOSED to all visitors and campers during this time. Only permitted hunters will be allowed on site at the park during these dates. (979) 289-2392"].join(SOMERVILLE_DELIMITER),
    "Park Alerts Martin Dies, Jr. State Park Dec. 10, 2026 - Beginning Dec. 16, 2026, the area beyond the Gun Slough bridge on Hen House Ridge is closed, including camping loops 100 and 200, the boat ramp and swim zone. Check current official alerts.",
  ];
  const martin = sources.find(x => x.destinationSlug === MARTIN_DIES_SLUG);
  const martinFixture = fixtures[6];
  assert.equal(sourceOutcome(martin, martinFixture).status, "confirmed");
  for (const [oldPart,newPart] of [
    ["Dec. 10, 2026","Dec. 10, 2025"], ["Dec. 16, 2026","Dec. 17, 2026"], ["Dec. 16, 2026","Dec. 16, 2027"],
    ["Gun Slough bridge","another bridge"], ["100 and 200","100 and 300"],
    ["is closed","is reopened"], ["boat ramp","boat dock"], ["swim zone","picnic shelter"],
    ["Hen House Ridge","Walnut Ridge"], ["is closed","is no longer closed"],
  ]) {
    const changed = sourceOutcome(martin, martinFixture.replace(oldPart,newPart));
    assert.equal(changed.status,"needs-review",oldPart);
    assert.equal(changed.notice, REVIEW_NOTICE);
  }
  assert.equal(sourceOutcome(martin,"Park Alerts Martin Dies, Jr. State Park").status,"needs-review");
  assert.match(sourceOutcome(martin,martinFixture).notice,/no reopening is assumed/);
  assert.ok(!sourceOutcome(martin,martinFixture).notice.includes("85 50-amp"));
  const somerville = sources.find(x => x.destinationSlug === SOMERVILLE_SLUG);
  const somervilleFixture = fixtures[5];
  const parts = somervilleFixture.split(SOMERVILLE_DELIMITER);
  // Actual Dec26 TPWD alert serialized each unit-list line with numeric CRs.
  const actualFormat = [parts[0].replace("Unit Closures ", "Unit Closures &#13; ")
    .replaceAll("following dates: ", "following dates: &#13; &#13; ")
    .replaceAll(" The ", " &#13; The ")
    .replaceAll(" 4 p.m.", " &#13; 4 p.m.")
    .replace(" Only permitted hunters", " &#13; Only permitted hunters"), ...parts.slice(1)].join(SOMERVILLE_DELIMITER);
  assert.equal(isVerified(somerville, actualFormat), true);
  assert.equal(isVerified(somerville, actualFormat.replaceAll("&#13;", "&#xD;")), true);
  assert.equal(isVerified(somerville, actualFormat.replace("&#13;", "&#9999;")), false);
  assert.equal(isVerified(somerville, actualFormat.replace("Jan. 8 to 5 p.m. on Jan. 10", "Jan. 8 to 5 p.m. on Jan. 11")), false);

  for (const [oldPart,newPart] of [
    ["January 05, 2027","January 05, 2028"],
    ["4 p.m. on Jan. 12 to 5 p.m. on Jan. 15","4 p.m. on Jan. 12 to noon on Jan. 15"],
    ["January 09, 2027","January 08, 2027"],
    ["first bridge (~2 miles)","first bridge (~5 miles)"],
    ["The Trailway will be closed on the following dates:","The Nails Creek Unit will be closed on the following dates:"],
    ["4 p.m. on Jan. 8 to 5 p.m. on Jan. 10","4 p.m. on Jan. 8 to 5 p.m. on Jan. 10 4 p.m. on Jan. 11 to noon on Jan. 12"],
    ["Nails Creek CLOSED for Hunt","Nails Creek CLOSED for Hunt canceled"]
  ]) {
    const changed = sourceOutcome(somerville, somervilleFixture.replace(oldPart,newPart));
    assert.equal(changed.status, "needs-review", oldPart);
    assert.equal(changed.notice, REVIEW_NOTICE);
  }
  assert.equal(sourceOutcome(somerville, somervilleFixture.split(SOMERVILLE_DELIMITER).slice(0,3).join(SOMERVILLE_DELIMITER)).status, "needs-review");
  for (let i = 0; i < sources.length; i++) {
    assert.equal(isVerified(sources[i], fixtures[i], "2026-10-28"), true, sources[i].parkName + " fixture");
  }
  assert.equal(isVerified(sources[0], fixtures[0].replace("intermittent water disruptions", "no water disruptions")), false, "changed water conditions require review");
  assert.equal(isVerified(sources[0], fixtures[0].replace("Please use water sparingly", "Water conservation alert lifted")), false, "withdrawn water advisory must not persist");
  assert.equal(isVerified(sources[1], fixtures[1].replace("on Nov. 30", "on Nov. 30").replace("12:30 p.m. on Nov. 30", "12:30 p.m. on Nov. 8 to 2 p.m. on Nov. 10 12:30 p.m. on Nov. 30")), true, "new source-supported closure is parsed safely");
  assert.equal(isVerified(sources[1], fixtures[1].replace("to 2 p.m. on Nov. 6", "through Nov. 6")), false, "unrecognized new closure format needs review");
  assert.equal(isVerified(sources[2], fixtures[2].replace("The following road closures", "The following weather-related road closures")), true, "Older NPS heading remains parsable");
  assert.equal(isVerified(sources[2], fixtures[2].replace("Black Gap Road is c losed", "Black Gap Road reopened")), false, "reopened road must not be published as closed");
  assert.equal(isVerified(sources[2], fixtures[2].replace("Black Gap Road", "Paint Gap Road. Black Gap Road")), false, "extra unknown road must trigger review");
  assert.equal(isVerified(sources[2], fixtures[2].replace("Black Gap Road is c losed until further notice due to unsafe conditions from 2025 flash flooding events.", "")), false, "removed road must trigger review");
  assert.equal(isVerified(sources[3], fixtures[3].replace("Only permitted hunters will be allowed on these dates", "")), false, "hunting access claim requires source");
  assert.equal(isVerified(sources[3], fixtures[3].replace("Dec. 5 and 6, 2026", "Dec. 6 and 7, 2026")), false, "mismatched race/day-use dates require review");
  assert.equal(isVerified(sources[3], fixtures[3].replace("Nov. 17 to Nov. 19", "Nov. 17 through Nov. 19")), false, "unparsed hunting closure needs review");
  assert.equal(isVerified(sources[4], fixtures[4].replace("often reach capacity", "never reaches capacity")), false, "capacity advice withdrawn");
  const enchanted = sources[1].notice(fixtures[1], "2026-11-07");
  assert(!enchanted.includes("November 2–6"), "elapsed November closure must expire");
  assert(enchanted.includes("November 30–December 4"), "still upcoming closure must remain");
  const waterFixture = fixtures[3] + " Scheduled Water Outage Dec. 2, 2026 - Water will be shut off in the east end of the park for maintenance beginning at 9 a.m. on Dec. 3. All camping loops, including campsites and restrooms. Water and restrooms will still be available at headquarters.";
  assert.match(sources[3].notice(waterFixture, "2026-12-10"), /no restoration time posted/);
  assert.ok(!sources[3].notice(fixtures[3], "2026-12-10").includes("water outage"), "Do not invent a water issue without source evidence");
  const brazos = sources[3].notice(fixtures[3], "2026-11-20");
  assert(!brazos.includes("November 17–19"), "elapsed Brazos closure must expire");
  assert(brazos.includes("December 15–17"), "later Brazos closure must remain");
  const dynamicEnchanted = sources[1].notice(fixtures[1].replace("12:30 p.m. on Nov. 30", "12:30 p.m. on Nov. 8 to 2 p.m. on Nov. 10 12:30 p.m. on Nov. 30"), "2026-11-07");
  assert(dynamicEnchanted.includes("November 8–10, 2026"), "new TPWD closure is published from source text without editing code");
  const staleGooseIsland = sourceOutcome(sources[0], fixtures[0].replace("intermittent water disruptions", "no water disruptions"));
  assert.equal(staleGooseIsland.status, "needs-review");
  assert.equal(staleGooseIsland.notice, REVIEW_NOTICE);
  assert(!staleGooseIsland.notice.includes("sites 1–24"), "unverified construction claim must not remain visible");
  const stillConfirmed = sourceOutcome(sources[0], fixtures[0]);
  assert.equal(stillConfirmed.status, "confirmed");
  assert(stillConfirmed.notice.includes("water disruptions"), "confirmed source retains source-backed operator notice");
  const transportSource = sources[0];
  const refused = () => new TypeError("fetch failed", {cause: Object.assign(new Error("connect refused"), {code:"ECONNREFUSED"})});
  const attempts = [], pauses = [];
  const fetchThenRecover = async (url, opts) => {
    attempts.push([url, opts.signal.aborted, opts.headers["user-agent"]]);
    if (attempts.length === 1) throw refused();
    return {ok:true,text:async()=>fixtures[0]};
  };
  assert.equal(await fetchOfficialAlert(transportSource, {fetchFn:fetchThenRecover,pause:async ms=>pauses.push(ms)}), fixtures[0]);
  assert.deepEqual(attempts, [
    [transportSource.sourceUrl,false,"TexasDefined Camping Source Monitor (editorial verification)"],
    [transportSource.sourceUrl,false,"TexasDefined Camping Source Monitor (editorial verification)"]
  ], "retry must read the exact same public official URL with a fresh request");
  assert.deepEqual(pauses,[1000], "bounded retry delay");
  let repeats=0;
  await assert.rejects(fetchOfficialAlert(transportSource, {fetchFn:async()=>{repeats++;throw refused();},pause:async()=>{}}),
    err=>err.message.includes(transportSource.sourceUrl)&&err.message.includes("ECONNREFUSED")&&err.message.includes("attempt 2"));
  assert.equal(repeats,2, "double outage must still fail closed");
  for (const status of [403,404,503]) {
    let attempts=0;
    await assert.rejects(fetchOfficialAlert(transportSource, {fetchFn:async()=>{attempts++;return {ok:false,status};},pause:async()=>assert.fail("HTTP errors are not network retries")}),
      new RegExp("HTTP " + status + ".*attempt 1"));
    assert.equal(attempts,1);
  }
  let denied=0;
  await assert.rejects(fetchOfficialAlert(transportSource, {fetchFn:async()=>{denied++;throw Object.assign(new Error("unverified certificate"),{code:"CERT_HAS_EXPIRED"});},pause:async()=>assert.fail("Do not retry a certificate failure")}), /CERT_HAS_EXPIRED.*attempt 1/);
  assert.equal(denied,1);
  console.log("Camping transport: same-official-URL bounded retry, fail-closed refusal, and HTTP/certificate rejection guarded.");
  console.log("Camping advisories: 7 positive source fixtures; changed dates, new closures, withdrawn restrictions, safe downgrades and date rollovers guarded.");
  process.exit(0);
}

const normalize = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/gi, " ")
  .replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
// Keep the page's verification date stable on successful no-op checks. The
// workflow logs/artifact record every check; the published page changes only
// when the actual notice or confidence status changes.
const oldFile = fs.existsSync(outputPath) ? fs.readFileSync(outputPath, "utf8") : "";
const priorMatch = oldFile.match(/export const CAMPING_OPERATIONAL_ALERTS = (\[[\s\S]*?\]) as const;/);
const oldAlerts = priorMatch ? JSON.parse(priorMatch[1]) : [];
const rows = [];
for (const source of sources) {
  let outcome;
  try {
    const html = await fetchOfficialAlert(source);
    const text = normalize(html);
    const expectedHeading = source.sourceUrl.includes("nps.gov") ? /Alerts & Conditions/i : /Park Alerts?/i;
    if (!expectedHeading.test(text) || text.length < 500) throw new Error("Invalid official alert page: " + source.sourceUrl);
    const texts = [text];
    for (const url of source.supplemental ?? []) {
      const event = normalize(await fetchOfficialAlert({destinationSlug: source.destinationSlug, sourceUrl: url}));
      if (!/Calendar of Events/i.test(event) || event.length < 500) throw new Error("Invalid official dated event page: " + url);
      texts.push(event);
    }
    outcome = sourceOutcome(source, texts.join(SOMERVILLE_DELIMITER), day);
  } catch (error) {
    // Somerville's precise dated reader module can safely suppress its window
    // when any of four sources is unavailable. Other parks keep their existing
    // fail-closed whole-snapshot transport rule. No reopening is inferred.
    if (source.destinationSlug !== SOMERVILLE_SLUG) throw error;
    console.warn("Somerville official source unavailable; downgrade dated notices to needs-review: " + error.message);
    outcome = { status: "needs-review", notice: REVIEW_NOTICE };
  }
  const { status, notice } = outcome;
  const previous = oldAlerts.find(old => old.destinationSlug === source.destinationSlug);
  const unchanged = previous && previous.parkName === source.parkName
    && previous.sourceUrl === source.sourceUrl && previous.notice === notice && previous.status === status;
  rows.push({ destinationSlug: source.destinationSlug, parkName: source.parkName, sourceUrl: source.sourceUrl,
    notice, checkedAt: unchanged ? previous.checkedAt : day, status });
  console.log(source.parkName + ": " + (status === "confirmed" ? "confirmed" : "changed — needs review"));
}
const output = "/** Generated from official TPWD alert pages; do not manually restamp verified dates. */\nexport const CAMPING_OPERATIONAL_ALERTS = " + JSON.stringify(preserveExistingOrder(rows, oldAlerts), null, 2) + " as const;\n";
if (process.argv.includes("--write")) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  if (!fs.existsSync(outputPath) || fs.readFileSync(outputPath, "utf8") !== output) fs.writeFileSync(outputPath, output);
} else {
  console.log(JSON.stringify(rows, null, 2));
}
if (rows.some(row => row.status === "needs-review")) {
  // A reachable, valid official page that no longer supports the recorded
  // assertion is enough evidence to withdraw that assertion, NOT enough to
  // claim a park reopened. Publish a linked, generic needs-review notice.
  console.warn("One or more official sources changed: publish a safety downgrade and open a review issue.");
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "needs_review=true\n");
}
