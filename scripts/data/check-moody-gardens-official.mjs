/**
 * Bounded Moody Gardens operator-source monitor.
 * Match specific visitor facts, not generic words elsewhere in site navigation.
 * Never silently update an editorial check date or crawl unrelated pages.
 */
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const targetSources = [
  {
    name: "Discovery Pyramid / Galveston Children's Museum",
    url: "https://www.moodygardens.com/attractions/discovery-pyramid",
    markers: ["Galveston Children's Museum", "Audience Recognition Theater", "9 to 10 AM reserved for museum members", "ticket that includes Galveston Children's Museum admission", "Guests age 2 and older"],
    requiresOpenMuseum: true,
  },
  {
    name: "Galveston Children's Museum first-party admission and holiday exclusions",
    url: "https://www.galvestoncm.org/general-info-admission",
    markers: ["GCM Members Only", "10:00 AM", "5:00 PM", "General Admission (Ages 2+)", "$15 per person", "$5 per person for up to 5 guests", "SNAP or Medicaid benefits", "Does not include special events", "Christmas Day", "day of and the day after", "Fairytale Ball", "8:00 PM", "parking procedures change after 4:00 PM", "park behind the Discovery Pyramid"],
  },
  {
    name: "Galveston Children’s Museum visitor FAQ and routine closures",
    url: "https://www.galvestoncm.org/faq",
    markers: ["Thanksgiving Day", "Christmas Eve", "Christmas Day", "New Year", "Easter", "Sunday after the Momus Parade", "noise-canceling headphones", "quiet zones", "1.5 to 2 hours"],
  },
  {
    name: "Published online ticket rates and per-ticket processing fee",
    url: "https://www.moodygardens.com/attractions/tickets",
    markers: ["One-Day Value Pass", "Adult $70", "Child or Senior $62", "General Admission", "Adult $60", "Child or Senior $49", "Online prices as of December 22, 2026", "$2 processing fee"],
  },
  {
    name: "Aquarium Pyramid and Coral Reef Lab exhibit claims",
    url: "https://www.moodygardens.com/attractions/aquarium-pyramid",
    markers: ["Jellyfish Gallery", "Coral Reef Lab", "Flower Garden Banks", "Public Penguin Encounter", "Public Jelly Lab Tour", "Feed the Stingrays"],
  },
  {
    name: "Rainforest Pyramid exhibit sequence",
    url: "https://www.moodygardens.com/attractions/rainforest-pyramid",
    markers: ["Giant River Otters", "Nightfall", "Sunrise Gallery"],
  },
  {
    name: "Galveston Children's Museum named exhibit inventory",
    url: "https://www.galvestoncm.org/exhibits",
    markers: ["Our Town", "Room to Grow", "Tinker Workshop"],
  },
  {
    name: "Admissions and visitor FAQ",
    url: "https://www.moodygardens.com/visitor-info/faq",
    markers: ["Value Pass", "self-parking", "children", "picnic", "Children 3 and under are free", "ages 4 to 12", "Senior tickets are for ages 65", "only accepts credit cards"],
  },
  {
    name: "Accessibility",
    url: "https://www.moodygardens.com/visitor-info/accessibility",
    markers: ["wheelchairs", "captioning", "Rainforest Pyramid"],
  },
  {
    name: "2026-27 holiday ticket and show terms",
    url: "https://www.moodygardens.com/holiday-season/faq",
    markers: ["Holiday Evening Pass is $60 for adults and $45 for kids and seniors", "December 24 and 31", "separate reserved-seat ticket", "valid the day before, the day of or the day after"],
    seasonalUntil: "2027-01-03T06:00:00Z",
  },
  {
    name: "2026-27 holiday ticket prices",
    url: "https://www.moodygardens.com/holiday-season",
    markers: ["Holiday Lights Trail from $25, ICE LAND from $29, Holiday Evening Pass from $45", "Holiday Lights Trail $29, ICE LAND $35"],
    seasonalUntil: "2027-01-03T06:00:00Z",
  },
  {
    name: "Maps and parking",
    url: "https://www.moodygardens.com/visitor-info/map-directions",
    markers: ["Directions From Houston", "61st St", "81st St", "Hope Blvd", "Self-parking is free"],
  },
  {
    name: "Palm Beach current seasonal notice",
    url: "https://www.moodygardens.com/attractions/palmbeach",
    markers: ["Palm Beach", "reopens Summer 2027"],
  },
  {
    name: "Daily hours",
    url: "https://www.moodygardens.com/visitor-info/hours",
    markers: ["Aquarium Pyramid", "Rainforest Pyramid", "Discovery"],
  },
];

const namedEntities = {
  nbsp: " ", amp: "&", quot: '"', apos: "'", rsquo: "'", lsquo: "'",
  ndash: "-", mdash: "-", ldquo: '"', rdquo: '"',
};

export function operatorVisibleText(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, " ")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head\s*>/gi, " ")
    .replace(/<!--([\s\S]*?)-->/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&([a-z]+);/gi, (original, name) => namedEntities[name.toLowerCase()] ?? original)
    .replace(/&#(?:x([0-9a-f]+)|([0-9]+));/gi, (original, hex, decimal) => {
      const value = parseInt(hex ?? decimal, hex ? 16 : 10);
      return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : original;
    })
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function validateOperatorEvidence(source, html) {
  const readable = operatorVisibleText(html).toLowerCase();
  const errors = source.markers
    .filter((marker) => { const expected = marker.toLowerCase(); return !readable.includes(expected) && !(expected.includes(" $") && readable.includes(expected.replace(" $", "$"))); })
    .map((marker) => source.name + ": missing operator marker " + marker);

  if (source.requiresOpenMuseum) {
    const subject = "galveston children's museum";
    const aroundMuseum = [];
    let position = readable.indexOf(subject);
    while (position >= 0) {
      aroundMuseum.push(readable.slice(position, position + 330));
      position = readable.indexOf(subject, position + subject.length);
    }
    if (!aroundMuseum.some((text) => /\b(now open|open daily)\b/.test(text))) {
      errors.push(source.name + ": the operator no longer clearly identifies the children's museum as open");
    }
    if (aroundMuseum.some((text) => /\btemporarily closed\b|\bscheduled to reopen\b/.test(text))) {
      errors.push(source.name + ": conflicting closure language near the children's museum");
    }
  }
  return errors;
}

export function validateEditorialReview(curation, now = Date.now()) {
  const issues = [];
  // Support the explicit split between a broad source review and a genuine content edit.
  // Historical fixtures still use the literal sourceCheckedAt form.
  const checkedAt = curation.match(/fullGuideReviewed: "(\d{4}-\d{2}-\d{2})"/)?.[1]
    ?? curation.match(/sourceCheckedAt: "(\d{4}-\d{2}-\d{2})"/)?.[1];
  if (!checkedAt) return ["Moody Gardens editorial source-review date is absent."];
  const checkedTime = Date.parse(checkedAt + "T00:00:00Z");
  if (!Number.isFinite(checkedTime)) return ["Moody Gardens editorial source-review date is invalid."];
  const ageDays = (now - checkedTime) / 86400000;
  if (!Number.isFinite(ageDays) || ageDays < -1 || ageDays > 30) {
    issues.push("Moody Gardens editorial review is " + Math.floor(ageDays) + " days old; recheck the operator's facts before changing the review date.");
  }

  // Timed seasonal advice must be re-researched after the dated holiday ends.
  // A healthy source-marker check cannot make an expired recommendation current.
  if (now >= Date.parse("2027-01-03T06:00:00Z")
      && /Holiday in the Gardens (?:is scheduled from|runs) November 21, 2026/.test(curation)) {
    issues.push("Moody Gardens seasonal copy still recommends the 2026-27 holiday dates after that season ended.");
  }
  return issues;
}

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/**
 * A Friday operator alert must not go unnoticed just because ordinary hours
 * and attraction names still appear on the site. Compare the date and latest
 * entry time against the page's short-lived, separately sourced public notice.
 */
export function validateOperatorEarlyClosureNotice(officialHtml, editorialNotice, now = Date.now()) {
  const readable = operatorVisibleText(officialHtml);
  const index = readable.toLowerCase().indexOf("early closure notice:");
  if (index < 0) {
    // Detect operator retractions while the guide is still promoting a
    // date-specific disruption. The old logic treated a removed announcement
    // as a clean bill of health, even if the outage had been cancelled.
    const startsAt = /startsAt:\s*"(\d{4}-\d{2}-\d{2}T[^"]+)"/.exec(editorialNotice)?.[1];
    const expiresAt = /expiresAt:\s*"(\d{4}-\d{2}-\d{2}T[^"]+)"/.exec(editorialNotice)?.[1];
    const begins = startsAt ? Date.parse(startsAt) : NaN;
    const ends = expiresAt ? Date.parse(expiresAt) : NaN;
    if (Number.isFinite(now) && Number.isFinite(begins) && Number.isFinite(ends)
        && now >= begins && now < ends) {
      return ["Moody Gardens removed its early-closure announcement while TexasDefined still displays a timed advisory; verify whether the operator cancelled or modified the closure."];
    }
    return [];
  }
  const block = readable.slice(index, index + 650);
  const datePattern = new RegExp("\\b(" + monthNames.join("|") + ")\\s+(\\d{1,2}),?\\s+(\\d{4})\\b", "i");
  const matched = datePattern.exec(block);
  if (!matched) return ["Official hours announce an early closure, but the dated disruption could not be verified."];

  const month = monthNames.findIndex((name) => name.toLowerCase() === matched[1].toLowerCase());
  const day = Number(matched[2]);
  const year = Number(matched[3]);
  const date = Date.UTC(year, month, day);
  if (new Date(date).getUTCDate() !== day || !Number.isFinite(date)) {
    return ["Official hours contain an invalid early-closure date."];
  }

  // Do not demand that the guide resurrect an expired operator announcement.
  if (now >= date + 2 * 86400000) return [];

  const nextCalendarDay = new Date(date + 86400000).toISOString().slice(0, 10);
  const operatorLastEntry = /last entry at\s+(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?/i.exec(block);
  const publishedLastEntry = /last entry.{0,80}?\b(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?/i.exec(editorialNotice);
  const timesAgree = operatorLastEntry && publishedLastEntry
    && operatorLastEntry[1] === publishedLastEntry[1]
    && (operatorLastEntry[2] || "00") === (publishedLastEntry[2] || "00")
    && operatorLastEntry[3].toLowerCase() === publishedLastEntry[3].toLowerCase();

  const failures = [];
  if (!editorialNotice.toLowerCase().includes(matched[1].toLowerCase() + " " + day)
      || !editorialNotice.includes(nextCalendarDay)) {
    failures.push("Official hours announce " + matched[0] + " early closing; the time-limited editorial notice is missing or has a different date.");
  }
  if (!timesAgree) {
    failures.push("Official early-closing last-entry time changed or is missing from the editorial notice.");
  }
  return failures;
}

export async function runMoodyGardensMonitor() {
  const failures = [];
  for (const source of targetSources) {
    if (source.seasonalUntil && Date.now() >= Date.parse(source.seasonalUntil)) continue;
    try {
      const response = await fetch(source.url, {
        signal: AbortSignal.timeout(20000),
        headers: { "user-agent": "TexasDefined-authority-verification/1.0" },
      });
      if (!response.ok) {
        failures.push(source.name + ": HTTP " + response.status);
        continue;
      }
      const html = await response.text();
      const issues = validateOperatorEvidence(source, html);
      if (source.url.endsWith("/visitor-info/hours")) {
        let noticeCode = "";
        try {
          noticeCode = readFileSync("src/data/moody-gardens-visit-notice.ts", "utf8");
        } catch {
          // The closure check will fail when the operator has an active notice.
        }
        issues.push(...validateOperatorEarlyClosureNotice(html, noticeCode));
      }
      failures.push(...issues);
      if (!issues.length) console.log("Verified operator facts: " + source.name);
    } catch (error) {
      failures.push(source.name + ": source not verifiable: " + String(error));
    }
  }

  const curation = readFileSync("src/data/destination-curation-moody-gardens.ts", "utf8");
  failures.push(...validateEditorialReview(curation));
  if (failures.length) {
    console.error("Moody Gardens source review needed:\n" + failures.map((item) => "- " + item).join("\n"));
    process.exitCode = 1;
  } else {
    console.log("Moody Gardens official-source check passed; editorial review date not modified.");
  }
  return failures;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runMoodyGardensMonitor();
}
