/**
 * Search-snippet lifecycle policy. A past confirmed occurrence is historical
 * evidence, not proof that the same dates are available in a future year.
 *
 * The static State Fair route is an exception to the /event/ route family.
 * Other major events obtain their latest documented end date from the server
 * authority record, so this policy does not maintain a parallel event calendar.
 */
const staticEventEndDates: Record<string, string> = {
  "/texas-state-fair": "2027-10-17", // 2026-10-18 is the archived edition
};

export type EventSnippetInput = {
  canonicalPath?: string;
  title: string;
  description: string;
  eventOccurrenceEndDate?: string | null;
  eventName?: string;
};

export function resolveEventSnippet(input: EventSnippetInput, texasToday: string | (() => string)) {
  const original = { title: input.title, description: input.description };
  const path = input.canonicalPath ?? "";
  if (!path.startsWith("/event/") && path !== "/texas-state-fair") return original;

  const latestEnd = input.eventOccurrenceEndDate ?? staticEventEndDates[path];
  if (!latestEnd || !/^\d{4}-\d{2}-\d{2}$/.test(latestEnd)) return original;
  // On non-event pages and undated events the caller need not initialize Intl
  // or compute today's Texas-local date during browser hydration.
  const today = typeof texasToday === "function" ? texasToday() : texasToday;
  if (latestEnd >= today) return original;

  // The organizer explicitly announced the December 4 championship as its final
  // edition. The existing expired page fallback otherwise implies another occurrence.
  if (path === "/event/big-12-football-championship" && latestEnd === "2026-12-04") {
    return {
      title: original.title,
      description: "The Big 12 announced its final football championship in Arlington. Its published date has passed; review AT&T Stadium and historical event guidance.",
    };
  }

  const expiredYear = latestEnd.slice(0, 4);
  const yearToken = new RegExp("\\b" + expiredYear + "\\b");
  if (!yearToken.test(input.title) && !yearToken.test(input.description)) return original;

  // A past edition must not imply that its tickets or schedule are still live.
  // Never strip a projected next-year title unless that next year itself has ended.
  const eventName = (input.eventName || input.title.split(":")[0])
    .replace(new RegExp("\\s+" + expiredYear + "(?=[:\\s]|$)", "g"), "")
    .replace(/\s+/g, " ")
    .trim() || "This Texas event";
  if (path === "/event/crossroads-of-texas-country-festival") {
    // The full published name alone fits the branded title budget. Appending an
    // expanded suffix leaves a hanging colon after title formatting.
    return {
      title: "Crossroads of Texas GO TEXAN Country Festival",
      description: "The last Crossroads of Texas GO TEXAN Country Festival has ended. See the visitor guide and check the official organizer for the next schedule.",
    };
  }
  const title = eventName + ": Visitor Guide & Next Dates";
  // These exact historical editions generated descriptions longer than the 160-character
  // search cap. Keep the schedule caution visible without changing the title or other events.
  if (path === "/event/austin-trail-of-lights" && latestEnd === "2026-12-23") {
    return { title, description: "Austin Trail of Lights has ended. Review Zilker Park visitor guidance and confirm the next schedule with the official organizer before traveling." };
  }
  if (path === "/event/bands-of-america-san-antonio-super-regional" && latestEnd === "2026-11-07") {
    return { title, description: "Bands of America San Antonio Super Regional has ended. Review Alamodome visitor guidance and confirm the next schedule with the official organizer." };
  }
  if (path === "/event/christmas-in-gusherville" && latestEnd === "2026-11-14") {
    return { title, description: "Gladewater’s Christmas in Gusherville has ended. Review the downtown holiday open house and confirm the next schedule with the Chamber." };
  }
  const description = "The last published dates for " + eventName +
    " have passed. Explore visitor guidance and official organizer links; confirm the next schedule before traveling.";
  return { title, description };
}
