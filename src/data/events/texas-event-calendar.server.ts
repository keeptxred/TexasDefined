import type { TexasEventRecord } from "./texas-event-record";
import { resolveEventTicketCta } from "./ticketing";
import { groupTpwdRecurringCalendarRecords } from "./tpwd-recurring-groups";

export interface GlobalEventCalendarSearch {
  featured: string;
  location: string;
  start: string;
  end: string;
  category: string;
  venue: string;
}

const categoryLabels: Record<TexasEventRecord["category"], string> = {
  music: "Live Music",
  food: "Food & Drink",
  rodeo: "Rodeo",
  seasonal: "Seasonal",
  sport: "Sports",
  culture: "Arts & Culture",
};

/** A stored vendor link never overrides authoritative event cancellation. */
function activeEventTicketCta(event: TexasEventRecord) {
  return event.status === "scheduled" ? resolveEventTicketCta(event.ticketing) : null;
}

function eventStatusLabel(event: TexasEventRecord) {
  if (event.status === "scheduled") return "";
  if (event.status === "cancelled") return "Cancelled";
  if (event.status === "postponed") return "Postponed — new date not confirmed";
  return "Rescheduled — confirm new date with organizer";
}

function matchesLocation(event: TexasEventRecord, value: string) {
  if (!value) return true;
  const divider = value.indexOf(":");
  const kind = divider > 0 ? value.slice(0, divider) : "city";
  const target = divider > 0 ? value.slice(divider + 1) : value;
  if (kind === "region") return event.region === target;
  if (kind === "county") return event.countySlug === target;
  return event.city.toLowerCase() === target.toLowerCase();
}

function overlapsRange(event: TexasEventRecord, start: string, end: string) {
  if (!start && !end) return true;
  const lower = start || end;
  const upper = end || start;
  return event.startDate <= upper && (event.endDate ?? event.startDate) >= lower;
}

function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

const texasTodayIsoFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function texasTodayIso(now = new Date()) {
  const parts = texasTodayIsoFormatter.formatToParts(now);
  const get = (type: "year" | "month" | "day") => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function monthBounds(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const end = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { start: `${monthKey}-01`, end: `${monthKey}-${String(end).padStart(2, "0")}` };
}

function shiftMonth(monthKey: string, amount: number) {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + amount, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

function calendarDays(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1, 1));
  const start = new Date(Date.UTC(year, month - 1, 1 - first.getUTCDay()));
  return Array.from({ length: 42 }, (_, index) => new Date(start.getTime() + index * 86400000).toISOString().slice(0, 10));
}

// Count each occurrence across the visible 42-day grid without scanning the
// entire matching inventory once for every day. Use the original predicate
// if a boundary-year grid is not in lexical order.
function calendarOccurrenceCounts(days: readonly string[], records: readonly TexasEventRecord[]) {
  if (days.some((day, index) => index > 0 && day < days[index - 1])) {
    return days.map((day) => records.filter((event) => event.startDate <= day && (event.endDate ?? event.startDate) >= day).length);
  }
  const difference = new Int32Array(days.length + 1);
  function boundary(value: string, inclusive: boolean) {
    let left = 0;
    let right = days.length;
    while (left < right) {
      const mid = (left + right) >>> 1;
      if (days[mid] < value || (inclusive && days[mid] === value)) left = mid + 1;
      else right = mid;
    }
    return left;
  }
  for (const event of records) {
    const start = event.startDate;
    const end = event.endDate ?? start;
    if (start > end || end < days[0] || start > days[days.length - 1]) continue;
    const first = boundary(start, false);
    const afterLast = boundary(end, true);
    if (first < afterLast) {
      difference[first]++;
      difference[afterLast]--;
    }
  }
  let count = 0;
  return days.map((_, index) => count += difference[index]);
}

function calendarHref(search: GlobalEventCalendarSearch, dates: { start: string; end: string }) {
  const params = new URLSearchParams();
  const values = {
    featured: search.featured,
    location: search.location,
    category: search.category,
    venue: search.venue,
    ...dates,
  };
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, value);
  const query = params.toString();
  return `/events${query ? `?${query}` : ""}#calendar`;
}

const formatDayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatDay(value: string) {
  return formatDayFormatter.format(new Date(`${value}T12:00:00Z`));
}

const formatShortDayFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatShortDay(value: string) {
  return formatShortDayFormatter.format(new Date(`${value}T12:00:00Z`));
}

const formatMonthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatMonth(value: string) {
  return formatMonthFormatter.format(new Date(`${value}-01T12:00:00Z`));
}

// Internal event records may store HH:mm:ss. Never expose raw SQL time strings
// on a visitor-facing event card or calendar result. Times are local venue times.
function formatEventStartTime(value?: string | null): string {
  if (!value) return "";
  const time = value.trim();
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(time);
  if (!match) return time;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return time;
  return `${hour % 12 || 12}:${match[2]} ${hour < 12 ? "AM" : "PM"}`;
}

function formatRange(event: TexasEventRecord) {
  const start = formatDay(event.startDate);
  if (event.endDate && event.endDate !== event.startDate) return `${start}–${formatDay(event.endDate)}`;
  const time = formatEventStartTime(event.startTime);
  return `${start}${time ? ` · ${time}` : ""}`;
}

function formatCarouselRange(event: TexasEventRecord) {
  const start = formatShortDay(event.startDate);
  const end = event.endDate && event.endDate !== event.startDate ? formatShortDay(event.endDate) : "";
  const time = formatEventStartTime(event.startTime);
  return `${start}${end ? `–${end}` : ""}${time ? ` · ${time}` : ""}`;
}

export function buildTexasEventCarouselItemsServer(records: readonly TexasEventRecord[]) {
  return records.map((event) => ({
    ...event,
    categoryLabel: categoryLabels[event.category],
    dateLabel: formatCarouselRange(event),
    locationLabel: `${event.city}${event.venueName ? ` · ${event.venueName}` : ""}`,
    guideLabel: event.guidePath?.startsWith("/events?") ? "View in calendar" : "Event guide",
    statusLabel: eventStatusLabel(event),
    lastVerifiedLabel: formatShortDay(event.lastVerifiedAt.slice(0, 10)),
    ticketCta: activeEventTicketCta(event),
  }));
}

export function buildGlobalEventCalendarServer(
  records: readonly TexasEventRecord[],
  search: GlobalEventCalendarSearch,
) {
  const today = texasTodayIso();
  const contextMatches = records.filter((event) =>
    (!search.category || (search.category === "tickets" ? Boolean(activeEventTicketCta(event)) : search.category === "tpwd" ? event.sourceName === "Texas Parks and Wildlife Department" : search.category === "guides" ? Boolean(event.guidePath && !event.guidePath.startsWith("/events")) : event.category === search.category))
    && matchesLocation(event, search.location)
    && (!search.venue || event.venueId === search.venue));
  const filtered = contextMatches.filter((event) => overlapsRange(event, search.start, search.end));
  const exactDay = search.start && search.start === search.end ? search.start : "";
  // On a selected day, newly starting performances must not be buried behind
  // 48 continuous-season attractions that opened earlier. Stable sort keeps
  // the existing order within each group and preserves all calendar counts.
  const sorted = exactDay
    ? [...filtered].sort((left, right) => Number(right.startDate === exactDay) - Number(left.startDate === exactDay))
    : filtered;
  // Repeating TPWD ranger programs are displayed once per park and official
  // program, retaining their complete list of dates from the current filter.
  // Calendar day counters still use the individual source-qualified occurrences.
  const grouped = groupTpwdRecurringCalendarRecords(sorted);
  const displayed = grouped.slice(0, 48);
  // A long-running holiday season can fill all 48 chronological rows and
  // hide legitimate ticket links farther down the same filtered inventory.
  // Keep the public calendar/counts intact; surface only a small additional
  // selection when no visible result has an actionable, event-specific CTA.
  const ticketDiscovery: Array<{
    id: string; title: string; city: string; venueName?: string;
    dateLabel: string; officialEventUrl: string; ticketCta: NonNullable<ReturnType<typeof activeEventTicketCta>>;
  }> = [];
  if (!displayed.some(({ record }) => activeEventTicketCta(record))) {
    for (const { record } of grouped.slice(displayed.length)) {
      const ticketCta = activeEventTicketCta(record);
      if (!ticketCta) continue;
      ticketDiscovery.push({
        id: record.id, title: record.title, city: record.city,
        venueName: record.venueName, dateLabel: formatRange(record),
        officialEventUrl: record.officialEventUrl, ticketCta,
      });
      if (ticketDiscovery.length === 6) break;
    }
  }
  const monthKey = validDate(search.start) ? search.start.slice(0, 7) : today.slice(0, 7);
  const { start: monthStart, end: monthEnd } = monthBounds(monthKey);
  const monthDays = calendarDays(monthKey);
  const dayCounts = calendarOccurrenceCounts(monthDays, contextMatches);
  const nextEvent = contextMatches.find((event) => (event.endDate ?? event.startDate) >= today);
  const categories = [...new Set(records.map((event) => event.category))].sort();
  const cityOptions = [...new Set(records.map((event) => event.city).filter(Boolean))].sort();
  const countyOptions = [...new Map(records
    .filter((event) => event.countySlug && event.countyName)
    .map((event) => [event.countySlug!, event.countyName!] as const)).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]));
  const venueOptions = [...new Map(records
    .filter((event) => event.venueId && event.venueName)
    .map((event) => [event.venueId!, event.venueName!] as const)).entries()]
    .sort((a, b) => a[1].localeCompare(b[1]));

  return {
    monthLabel: formatMonth(monthKey),
    totalCount: grouped.length,
    ticketDiscovery,
    occurrenceCount: filtered.length,
    dateSummary: exactDay
      ? `Selected ${formatDay(exactDay)}.`
      : search.start || search.end
        ? `${formatDay(search.start || monthStart)} through ${formatDay(search.end || search.start || monthEnd)}.`
        : "Showing the source-qualified upcoming calendar.",
    resultsHeading: exactDay ? `Events on ${formatDay(exactDay)}` : "Events matching this view",
    truncated: grouped.length > displayed.length,
    showClearDates: Boolean(search.start || search.end),
    previousHref: calendarHref(search, monthBounds(shiftMonth(monthKey, -1))),
    todayHref: calendarHref(search, { start: today, end: today }),
    nextWeekHref: calendarHref(search, { start: today, end: new Date(Date.parse(`${today}T12:00:00Z`) + 6 * 86400000).toISOString().slice(0, 10) }),
    nextHref: calendarHref(search, monthBounds(shiftMonth(monthKey, 1))),
    clearDatesHref: calendarHref(search, { start: "", end: "" }),
    nextEventHref: nextEvent ? calendarHref(search, { start: nextEvent.startDate, end: nextEvent.startDate }) : "",
    categories,
    cityOptions,
    countyOptions,
    venueOptions,
    calendarDays: monthDays.map((day, index) => {
      const count = dayCounts[index];
      return {
        date: day,
        dayNumber: Number(day.slice(8)),
        count,
        inMonth: day >= monthStart && day <= monthEnd,
        selected: day === exactDay,
        href: calendarHref(search, { start: day, end: day }),
        ariaLabel: `${Number(day.slice(8))}${count ? ` ${count} ${count === 1 ? "event" : "events"}` : ""}, ${formatDay(day)}${count ? "" : ", no events"}`,
      };
    }),
    results: displayed.map(({ record: event, dates }) => ({
      ...event,
      additionalDates: dates.slice(1, 5).map(formatShortDay),
      additionalDateCount: Math.max(0, dates.length - 1),
      // When upstream records have no editorial guide, link to the dated calendar instead.
      guidePath: event.guidePath || calendarHref(search, { start: event.startDate, end: event.startDate }),
      dateLabel: formatRange(event),
      lastVerifiedLabel: formatDay(event.lastVerifiedAt.slice(0, 10)),
      statusLabel: eventStatusLabel(event),
      ticketCta: activeEventTicketCta(event),
    })),
  };
}
