import type { buildGlobalEventCalendarServer } from "./texas-event-calendar.server";
import type { loadMajorEventLandingDirectoryServer } from "../major-event-directory.server";

type LandingGuide = ReturnType<typeof loadMajorEventLandingDirectoryServer>["majorEventGuides"][number];
type CalendarResult = ReturnType<typeof buildGlobalEventCalendarServer>["results"][number];

/** Dates and geography have already qualified these guides on the server.
 * Preserve all cards, order, names, descriptions and destinations. */
export function projectLandingGuide({ slug, href, name, detail }: LandingGuide) {
  return { slug, href, name, detail };
}

/** Preserve every rendered calendar result field, including the resolved
 * ticket CTA and disclosures, without duplicating unused provider metadata. */
export function projectLandingCalendarResult({
  id, category, guidePath, title, city, countyName, venueName, venuePath, summary,
  officialEventUrl, dateLabel, additionalDates, additionalDateCount, lastVerifiedLabel,
  statusLabel, ticketCta,
}: CalendarResult) {
  return {
    id, category, guidePath, title, city, countyName, venueName, venuePath, summary,
    officialEventUrl, dateLabel, additionalDates, additionalDateCount, lastVerifiedLabel,
    statusLabel, ticketCta,
  };
}
