#!/usr/bin/env node
/**
 * TPWD public event discovery. Stores only short factual labels, occurrence dates,
 * park identifiers and links. Do not copy TPWD descriptions, imagery or page HTML.
 * The resulting records are calendar entries, never standalone SEO pages.
 */
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SOURCE = "https://tpwd.texas.gov/calendar";
const OUTPUT = resolve("src/data/generated/tpwd-events.json");
const DAY_MS = 86400000;
// A dated TPWD calendar listing is already a primary-source discovery candidate.
// Keyword inclusion used to discard useful programs such as Trail of Terror,
// Picnic in the Park and Pirates of the Canyon. Fail closed on non-visitor events.
const EXCLUSION = /visitor cent(er|re)(?: open| hours)?$|nature center(?: open| hours)?$|education cent(er|re)(?: open| hours)?$|office hours|park store|gift shop|recruit|career fair|job fair|internship|public meeting|commission|closed|closure|volunteer|self.guided viewing|staff training|teacher workshop|instructor workshop|instructor training workshop|project wild|facilitator training|wildlife tax valuation|job\s*(?:&|and)\s*resource fair|professional development|administrative|office open|facility open|headquarters hours|annual business meeting|cancel(?:led|ed|lation)|postponed|rescheduled/i;

function clean(value) {
  return String(value).replace(/<[^>]*>/g, " ").replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ").trim();
}

function displayDateFromCalendar(html, index, monthHeadings) {
  // On the verified TPWD calendar each event is a <div class="vevent event">
  // with an <abbr class="dtstart">Dec 2</abbr> BEFORE its h3 title link.
  // A recurring program may have no /YYYY-MM-DD URL, so combine only this
  // first-party occurrence metadata with the current month/year h2 heading.
  const heading = [...monthHeadings].reverse().find(item => item.index < index);
  if (!heading) return null;
  const candidates = [...html.slice(Math.max(heading.index, index - 3000), index)
    .matchAll(/<div\b[^>]*class=["'][^"']*\bvevent\b[^"']*\bevent\b[^"']*["'][^>]*>/gi)];
  const nearestCard = candidates.at(-1);
  if (!nearestCard) return null;
  const cardStart = Math.max(heading.index, index - 3000) + nearestCard.index;
  if (index - cardStart > 2000) return null;
  const cardPrefix = html.slice(cardStart, index);
  const dates = [...cardPrefix.matchAll(/<abbr\b[^>]*class=["'][^"']*\bdtstart\b[^"']*["'][^>]*>([\s\S]*?)<\/abbr>/gi)];
  if (dates.length !== 1) return null;
  const label = clean(dates[0][1]);
  const match = /^(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+([0-3]?\d)$/.exec(label);
  if (!match || match[1].toLowerCase().slice(0, 3) !== heading.month.toLowerCase().slice(0, 3)) return null;
  const month = String(heading.monthNumber).padStart(2, "0");
  const day = String(Number(match[2])).padStart(2, "0");
  return heading.year + "-" + month + "-" + day;
}

function texasDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const field = key => parts.find(p => p.type === key)?.value || "00";
  return field("year") + "-" + field("month") + "-" + field("day");
}

/** Protect the published catalog from unexpected TPWD HTML/template regressions. */
export function assertNoDiscoveryCollapse(events, previous, now = new Date()) {
  if (events.length > 2500) throw new Error("TPWD discovery exceeds 2,500 bounded occurrences");
  const prior = Array.isArray(previous?.events)
    ? previous.events.filter(row => typeof row.startDate === "string" && row.startDate >= texasDay(now))
    : [];
  if (prior.length >= 40 && events.length < prior.length * 0.55) {
    throw new Error("TPWD source parsed only " + events.length + " records versus " +
      prior.length + " still-upcoming records in last source snapshot; previous catalog preserved");
  }
}

export function parseTpwdCalendar(html, now = new Date()) {
  const min = texasDay(now);
  const horizon = new Date(Date.parse(min + "T00:00:00Z") + 90 * DAY_MS).toISOString().slice(0, 10);
  const source = String(html);
  const events = new Map();
  const MONTHS = "January February March April May June July August September October November December".split(" ");
  const monthHeadings = [...source.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)]
    .map(match => {
      const label = clean(match[1]);
      const parsed = /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d{2})$/i.exec(label);
      return parsed ? { index: match.index, month: parsed[1], monthNumber: MONTHS.findIndex(m => m.toLowerCase() === parsed[1].toLowerCase()) + 1, year: parsed[2] } : null;
    }).filter(Boolean);
  const anchors = /<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of source.matchAll(anchors)) {
    let url;
    try { url = new URL(match[2].replace(/&amp;/gi, "&"), SOURCE); } catch { continue; }
    if (url.origin !== "https://tpwd.texas.gov" || url.search || url.hash) continue;
    const parts = url.pathname.replace(/\/$/, "").split("/").filter(Boolean);
    if (parts.length < 3 || parts.length > 8 || parts[0] !== "calendar") continue;
    const parkKey = parts[1];
    if (!/^[a-z0-9-]+$/.test(parkKey)) continue;
    const title = clean(match[3]);
    if (title.length < 3 || title.length > 120 || EXCLUSION.test(title)) continue;

    const dateFromPath = /^\d{4}-\d{2}-\d{2}$/.test(parts.at(-1));
    let date = dateFromPath ? parts.at(-1) : null;
    if (!dateFromPath) {
      // Only event-title links inside an actual h3 in a month/year section
      // qualify. Sidebar category links, park links, and editorial mentions
      // cannot supply their own dates or enter the catalog.
      const h3Start = source.lastIndexOf("<h3", match.index);
      const h3End = source.lastIndexOf("</h3", match.index);
      if (h3Start < 0 || h3Start < h3End || match.index - h3Start > 450) continue;
      date = displayDateFromCalendar(source, match.index, monthHeadings);
      if (!date) continue;
    }
    const parsedDate = new Date(date + "T12:00:00Z");
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) continue;
    if (date < min || date > horizon) continue;
    const officialUrl = url.origin + url.pathname.replace(/\/$/, "") + (dateFromPath ? "" : "/" + date);
    events.set(officialUrl, { title, startDate: date, parkKey, officialUrl });
  }
  return [...events.values()].sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title));
}

async function main() {
  const response = await fetch(SOURCE, {
    headers: { "user-agent": "TexasDefined public park events discovery (https://texasdefined.com)" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("TPWD calendar HTTP " + response.status);
  const events = parseTpwdCalendar(await response.text());
  if (!events.length) throw new Error("No dated TPWD activities detected; leaving prior catalog untouched");
  let previous;
  try { previous = JSON.parse(await readFile(OUTPUT, "utf8")); } catch { /* first run */ }
  assertNoDiscoveryCollapse(events, previous);
  const unchanged = JSON.stringify(previous?.events) === JSON.stringify(events);
  // Avoid daily PR churn for an unchanged source, but force periodic freshness.
  if (unchanged && previous?.generatedAt &&
      Date.now() - Date.parse(previous.generatedAt) < 48 * 3600000) {
    console.log("TPWD calendar unchanged: " + events.length + " entries");
    return;
  }
  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, JSON.stringify({ generatedAt: new Date().toISOString(), sourceUrl: SOURCE, events }, null, 2) + "\n", "utf8");
  console.log("TPWD calendar synchronized: " + events.length + " factual records across " + new Set(events.map(e => e.parkKey)).size + " park identifiers for the next 90 days");
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error); process.exitCode = 1; });
}
