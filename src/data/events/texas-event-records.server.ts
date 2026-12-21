import { getVerifiedBryanFirstFridayEvents2027, getVerifiedBryanOperatorCalendarEvents } from "./bryan-first-friday-2027.server";
import { getGeneratedTexasEvents } from "../events-generated";
import { loadTicketmasterEventsServer } from "./ticketmaster-events.server";
import { getOfficialVenueEventSnapshots } from "./official-venue-events.server";
import { getVerifiedMardiGrasCompanionCalendarEvents2027 } from "./mardi-gras-companion-events-2027.server";
import { getVerifiedMardiGrasNewFestivalCalendarEvents2027 } from "./mardi-gras-new-festivals-2027.server";
import { getVerifiedRefugioFairCalendarEvents2027 } from "./refugio-fair-2027.server";
import { getVerifiedWillacyFairCalendarEvents2027 } from "./willacy-fair-2027.server";
import { getVerifiedTylerCountyDogwoodEvents2027 } from "./tyler-dogwood-2027.server";
import { getVerifiedSeymourSpringFlingEvent2027 } from "./seymour-spring-fling-2027.server";
import { getVerifiedHowardCollingsworthVenuePrograms } from "./howard-collingsworth-venue-programs-2026-2027.server";
import { getVerifiedTerrellOchiltreePrograms } from "./terrell-ochiltree-programs-2026.server";
import { getVerifiedStephensNationalTheatrePrograms } from "./stephens-national-theatre-programs-2026-2027.server";
import { getVerifiedChristmasCommunityEvents2026 } from "./christmas-community-2026.server";
import { getVerifiedChristmasPerformanceCalendarRecords2026, isSameChristmasPerformanceCalendarEvent, isReviewedChristmasTicketmasterDoorTime } from "./christmas-performances-2026.server";
import { loadTpwdEventRecordsServer } from "./tpwd-event-records.server";
import { loadMajorEventGuideDirectoryServer, type MajorEventGuideDirectoryItem } from "../major-event-directory.server";
import { getMajorEventRecordServer, getMajorEventOccurrenceWindowsServer } from "../major-event-page.server";
import {
  getMajorEventSchemaEnrichmentServer,
  isCompliantMajorEventImage,
  getMajorEventSchemaOccurrenceEnrichmentServer,
  type EventSchemaOffer,
  type MajorEventSchemaEnrichment,
} from "../major-event-schema-enrichment.server";
import { getSportsVenuePhoto } from "../sports-venue-images-all";
import { resolveSportsVenueEventLink } from "../sports-venue-event-links";
import type { TexasEvent } from "../types";
import { mergeEventTicketing } from "./ticketing";
import { providerForVerifiedTicketUrl } from "./ticket-provider";
import { ticketmasterVenueMatches, ticketmasterShowtimeMatches } from "./ticketmaster-event-match";
import {
  selectTexasEventRecords,
  type TexasEventImageMetadata,
  type TexasEventQuery,
  type TexasEventRecord,
  type TexasEventTicketingMetadata,
} from "./texas-event-record";

const texasTodayIsoFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Chicago",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function texasTodayIso(now = new Date()) {
  const parts = texasTodayIsoFormatter.formatToParts(now);
  const value = (type: "year" | "month" | "day") => parts.find((part) => part.type === type)?.value ?? "00";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

function countySlugFromName(value: string | undefined) {
  if (!value) return undefined;
  return value.replace(/\s+County$/i, "").normalize("NFKD").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function baseEventSlug(value: string) {
  return value.replace(/-\d{4}-\d{2}-\d{2}$/, "");
}

function eventIdentity(name: string, city: string) {
  return `${name.trim().toLowerCase()}:${city.trim().toLowerCase()}`;
}

/** Organizer Offer metadata is not perpetual sale authorization. Date-only
 * sale windows use inclusive Texas-local boundaries; timestamp boundaries
 * are exact instants. This is never a live-seat inventory verification. */
export function currentSourceTicketOffers(offers: readonly EventSchemaOffer[] | undefined, now = new Date()): EventSchemaOffer[] {
  if (!offers?.length) return [];
  const today = texasTodayIso(now);
  const within = (boundary: string | undefined, side: "start" | "end") => {
    if (!boundary) return true;
    if (/^\d{4}-\d{2}-\d{2}$/.test(boundary)) {
      const d = new Date(boundary + "T12:00:00Z");
      if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== boundary) return false;
      return side === "start" ? boundary <= today : boundary >= today;
    }
    if (!/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(boundary)) return false;
    const ms = Date.parse(boundary);
    return Number.isFinite(ms) && (side === "start" ? ms <= now.getTime() : ms > now.getTime());
  };
  return offers.filter((offer) => offer.availability !== "https://schema.org/SoldOut"
    && within(offer.validFrom, "start") && within(offer.validThrough, "end"));
}

function buildTicketing(offers: EventSchemaOffer[] | undefined, lastVerifiedAt: string, sourceName?: string): TexasEventTicketingMetadata | undefined {
  const currentOffers = currentSourceTicketOffers(offers);
  if (!currentOffers.length) return undefined;
  const uniqueTicketUrls = [...new Set(currentOffers.map((offer) => offer.url))].filter((url) => providerForVerifiedTicketUrl(url));
  if (!uniqueTicketUrls.length) return undefined;
  return {
    links: uniqueTicketUrls.map((url, index) => ({
      provider: providerForVerifiedTicketUrl(url) ?? "official",
      officialTicketUrl: url,
      saleStatus: "unknown",
      source: {
        kind: "official-event",
        name: sourceName ?? "Official event ticket source",
        url,
      },
      lastVerifiedAt,
      priority: index,
    })),
    offers: currentOffers.filter((offer) => providerForVerifiedTicketUrl(offer.url))
      .map((offer) => ({ name: offer.name, url: offer.url, price: offer.price, priceCurrency: offer.priceCurrency })),
  };
}

function buildEventImage(enrichment: MajorEventSchemaEnrichment | null): TexasEventImageMetadata | undefined {
  if (!enrichment?.image) return undefined;
  // Authority-page imagery already passes the event source/rights/exact-location
  // validator. Reuse the SAME decision for calendar and carousel cards; neither
  // blindly suppress approved imagery nor infer permission from an image URL.
  const image = enrichment.image;
  const approved = isCompliantMajorEventImage(image);
  return {
    url: image.url,
    alt: image.alt,
    sourceUrl: image.sourceUrl,
    rightsStatus: approved ? "verified-reusable" : "unknown",
    licenseName: approved ? image.licenseName : undefined,
    licenseUrl: approved ? image.licenseUrl : undefined,
    credit: approved ? image.rightsNote : undefined,
    displayAllowed: approved,
  };
}

function buildDisplayImage(enrichment: MajorEventSchemaEnrichment | null, venueSlug: string | undefined): TexasEventImageMetadata | undefined {
  const eventImage = buildEventImage(enrichment);
  if (eventImage?.displayAllowed || !venueSlug) return eventImage;
  const photo = getSportsVenuePhoto(venueSlug);
  if (!photo) return eventImage;
  return {
    url: photo.imageUrl,
    alt: photo.alt,
    sourceUrl: photo.sourcePage,
    rightsStatus: "verified-reusable",
    licenseName: photo.licenseName,
    licenseUrl: photo.licenseUrl,
    credit: photo.author,
    displayAllowed: true,
  };
}

function normalizeEvent(event: TexasEvent, guide?: MajorEventGuideDirectoryItem): TexasEventRecord | null {
  const authoritySlug = guide?.slug ?? baseEventSlug(event.slug);
  const authority = getMajorEventRecordServer(authoritySlug);
  const officialEventUrl = authority?.officialUrl ?? event.officialUrl;
  const lastVerifiedAt = authority?.sourceCheckedAt ?? guide?.sourceCheckedAt ?? event.sourceCheckedAt;
  if (!officialEventUrl || !lastVerifiedAt) return null;

  const venueText = authority?.venue ?? event.venue;
  const venueLink = resolveSportsVenueEventLink(venueText);
  const venueSlug = venueLink?.href.split("/").filter(Boolean).at(-1);
  const enrichment = getMajorEventSchemaEnrichmentServer(authoritySlug);
  const countyName = authority?.countyName ?? guide?.countyName;
  const startDate = guide?.startDate ?? event.startDate;
  const endDate = guide?.endDate ?? event.endDate;
  const calendarPath = `/events?start=${startDate}&end=${endDate ?? startDate}`;
  const occurrenceLabel = authority?.occurrenceWindows?.find((window) =>
    window.startDate === startDate && (window.endDate ?? window.startDate) === (endDate ?? startDate)
  )?.label;
  const lifecycle = getMajorEventSchemaOccurrenceEnrichmentServer(authoritySlug, occurrenceLabel)?.lifecycle;

  return {
    id: event.id || `event:${authoritySlug}:${startDate}`,
    slug: authoritySlug,
    title: guide?.name ?? authority?.name ?? event.name,
    summary: authority?.whyItMatters ?? event.blurb ?? guide?.detail ?? "",
    guidePath: guide?.href ?? calendarPath,
    startDate,
    endDate,
    venueId: venueSlug ? `sports-venue:${venueSlug}` : undefined,
    venueName: venueLink?.venueName ?? venueText,
    venuePath: venueLink?.href,
    city: guide?.city ?? authority?.city ?? event.city,
    countySlug: authority?.countySlug ?? countySlugFromName(countyName),
    countyName,
    region: guide?.region ?? authority?.region ?? event.region,
    category: guide?.category ?? authority?.category ?? event.category,
    officialEventUrl,
    ticketing: buildTicketing(enrichment?.offers, enrichment?.verifiedAt ?? lastVerifiedAt, event.sourceName ?? authority?.sources[0]?.label),
    image: buildDisplayImage(enrichment, venueSlug),
    status: lifecycle?.status ?? "scheduled",
    lastVerifiedAt,
    lastUpdatedAt: [enrichment?.verifiedAt, lifecycle?.verifiedAt, lastVerifiedAt].filter((value): value is string => Boolean(value)).sort().at(-1) ?? lastVerifiedAt,
    sourceName: event.sourceName ?? authority?.sources[0]?.label,
  };
}

/** Normalize every source-qualified upcoming event into one reusable server-side shape. */
// The reviewed provider and organizer catalogs are bundled with this Worker.
// Coalesce repeated SSR joins in one isolate, but re-evaluate every minute and
// at the Texas-local day boundary so dated offers never persist indefinitely.
const EVENT_RECORD_REUSE_MS = 60_000;
let eventRecordsCache: { createdAt: number; day: string; rows: TexasEventRecord[] } | undefined;

export function loadTexasEventRecordsServer(): TexasEventRecord[] {
  const now = Date.now();
  const day = texasTodayIso(new Date(now));
  if (eventRecordsCache && eventRecordsCache.day === day
      && now >= eventRecordsCache.createdAt
      && now - eventRecordsCache.createdAt < EVENT_RECORD_REUSE_MS) {
    return eventRecordsCache.rows.slice();
  }
  const guides = loadMajorEventGuideDirectoryServer();
  const guideBySlug = new Map(guides.map((guide) => [guide.slug, guide] as const));
  const guideByIdentity = new Map(guides.map((guide) => [eventIdentity(guide.name, guide.city), guide] as const));
  const seenGuides = new Set<string>();
  const records: TexasEventRecord[] = [];

  for (const event of getGeneratedTexasEvents(500)) {
    const guide = guideBySlug.get(baseEventSlug(event.slug)) ?? guideByIdentity.get(eventIdentity(event.name, event.city));
    if (guide) seenGuides.add(guide.slug);
    const record = normalizeEvent(event, guide);
    if (record) records.push(record);
  }

  // These destination guides are indexable, but have non-contiguous ticketed
  // operating nights. The separate community occurrence records below are the
  // authoritative day-by-day calendar; never fill in the closed nights between.
  const occurrenceWindowOnlyGuides = new Set([
    "grapevine-north-pole-express", "dallas-zoo-lights",
  ]);
  for (const guide of guides) {
    if (occurrenceWindowOnlyGuides.has(guide.slug)) continue;
    if (seenGuides.has(guide.slug)) continue;
    const authority = getMajorEventRecordServer(guide.slug);
    const officialUrl = authority?.officialUrl;
    if (!officialUrl) continue;
    const record = normalizeEvent({
      id: `authority:${guide.slug}`,
      brandId: "texasdefined",
      slug: guide.slug,
      name: guide.name,
      blurb: guide.detail,
      city: guide.city,
      region: guide.region,
      startDate: guide.startDate,
      endDate: guide.endDate,
      category: guide.category,
      venue: authority?.venue,
      officialUrl,
      sourceName: authority?.sources[0]?.label,
      sourceCheckedAt: authority?.sourceCheckedAt ?? guide.sourceCheckedAt,
    }, guide);
    if (record) records.push(record);
  }

  // A season envelope is NOT evidence of operation every day inside it.
  // Expand sourced multi-window seasonal authorities into their exact
  // date windows before the shared calendar counts days or accepts tickets.
  // This also fixes Main Street Bethlehem's two discrete December weekends.
  const windowScopedRecords = records.flatMap((record) => {
    if (record.category !== "seasonal") return [record];
    const authority = getMajorEventRecordServer(record.slug);
    if (!authority) return [record];
    const windows = getMajorEventOccurrenceWindowsServer(authority);
    if (windows.length <= 1) return [record];
    return windows.map((window, index) => ({
      ...record,
      id: `${record.id}:verified-window-${index + 1}`,
      startDate: window.startDate,
      endDate: window.endDate,
      // A single scheduled event time must never be projected onto every
      // holiday date window, where the operating hours can be different.
      startTime: undefined,
    }));
  });
  records.splice(0, records.length, ...windowScopedRecords);

  // Small-town and community holiday attractions use the same verified,
  // date-scoped calendar pipeline as major event guides. These are calendar
  // occurrences, not thin automatically generated authority pages.
  const knownCommunity = new Set(records.map((record) => `${eventIdentity(record.title, record.city)}:${record.startDate}`));
  // These attractions already have a single continuous-season authority record.
  // Do not show a duplicate ticketed attraction from the calendar-first intake.
  const authorityCoveredCommunity = new Set([
    "johnson-city-lights-spectacular",
    "grand-prairie-prairie-lights",
    "moody-gardens-holiday-lights-trail",
  ]);
  for (const holiday of getVerifiedChristmasCommunityEvents2026()) {
    if (authorityCoveredCommunity.has(holiday.slug)) continue;
    const key = `${eventIdentity(holiday.title, holiday.city)}:${holiday.startDate}`;
    if (knownCommunity.has(key)) continue;
    records.push(holiday);
    knownCommunity.add(key);
  }

  // Small Mardi Gras galas/cookoffs are individually dated calendar records,
  // not additional town festival guides or automatically generated photo pages.
  // Keep exact identity/date deduplication ahead of official venue and ticket providers.
  const knownCompanions = new Set(records.map((record) =>
    `${eventIdentity(record.title, record.city)}:${record.startDate}`));
  // Individually confirmed Refugio 2027 fair programs use the same deduplicated
  // statewide and county-scoped event pipeline as other organizer-led festivals.
  for (const companion of [...getVerifiedMardiGrasCompanionCalendarEvents2027(), ...getVerifiedMardiGrasNewFestivalCalendarEvents2027(), ...getVerifiedRefugioFairCalendarEvents2027(), ...getVerifiedBryanFirstFridayEvents2027(), ...getVerifiedBryanOperatorCalendarEvents(), ...getVerifiedWillacyFairCalendarEvents2027(), ...getVerifiedTylerCountyDogwoodEvents2027(), ...getVerifiedSeymourSpringFlingEvent2027(), ...getVerifiedHowardCollingsworthVenuePrograms(), ...getVerifiedTerrellOchiltreePrograms(), ...getVerifiedStephensNationalTheatrePrograms()]) {
    const key = `${eventIdentity(companion.title, companion.city)}:${companion.startDate}`;
    if (knownCompanions.has(key)) continue;
    records.push(companion);
    knownCompanions.add(key);
  }

  // Curated primary-source event snapshots fill documented gaps in the
  // statewide registry. Avoid duplicates when other ingestion catches up.
  const knownEvents = new Set(records.map((record) =>
    `${record.venueId ?? ""}:${record.startDate}:${record.title.toLowerCase()}`));
  for (const snapshot of getOfficialVenueEventSnapshots()) {
    const key = `${snapshot.venueId ?? ""}:${snapshot.startDate}:${snapshot.title.toLowerCase()}`;
    if (!knownEvents.has(key)) {
      records.push(snapshot);
      knownEvents.add(key);
    }
  }

  // Make every curated Christmas stage/concert listing independently findable
  // on the statewide /events calendar, not only on the holiday authority hub.
  // Reconcile with existing authorities/venue imports BEFORE Ticketmaster so
  // providers can enrich the editorial record instead of displaying duplicates.
  const christmasPerformances = getVerifiedChristmasPerformanceCalendarRecords2026();

  // Alley Theatre's official final Christmas Carol window covers BOTH Dec 26
  // and Dec 27. Our separate source-reviewed featured matinee is Dec 27.
  // On the statewide calendar only, preserve the community window for Dec 26
  // and let the curated exact-time performance represent Dec 27. Otherwise
  // the same theatre shows up twice as unrelated editorial cards on Dec 27,
  // causing the protected live calendar verifier to reject this deployment.
  // The source occurrence itself remains unchanged for the Christmas hub.
  const finalAlleyMatinee = christmasPerformances.find((event) =>
    event.slug === "christmas-carol-houston-2026"
    && event.startDate === "2026-12-27"
    && event.city === "Houston"
    && event.venueName?.includes("Alley Theatre"));
  if (finalAlleyMatinee) {
    const communityIndex = records.findIndex((event) =>
      event.slug === "houston-alley-theatre-christmas-carol-2026-9"
      && event.startDate === "2026-12-26"
      && event.endDate === "2026-12-27"
      && event.city === "Houston"
      && event.venueName?.includes("Alley Theatre"));
    if (communityIndex !== -1) {
      records[communityIndex] = { ...records[communityIndex], endDate: "2026-12-26" };
    }
  }

  for (const performance of christmasPerformances) {
    const index = records.findIndex((record) =>
      isSameChristmasPerformanceCalendarEvent(performance, record));
    if (index === -1) {
      records.push(performance);
    } else {
      records[index] = {
        ...records[index],
        ticketing: mergeEventTicketing(records[index].ticketing, performance.ticketing),
        lastVerifiedAt: [records[index].lastVerifiedAt, performance.lastVerifiedAt].sort().at(-1)!,
        lastUpdatedAt: [records[index].lastUpdatedAt, performance.lastUpdatedAt].sort().at(-1)!,
      };
    }
  }

  // TPWD activities live inside the shared calendar and on known park destinations.
  // These short-lived factual links never create thin standalone event routes.
  const knownActivities = new Set(records.map(record =>
    `${eventIdentity(record.title, record.city)}:${record.startDate}:${record.venueId ?? ""}`));
  const officialParkCoverage = new Map<string, TexasEventRecord[]>();
  const rememberOfficialParkCoverage = (record: TexasEventRecord) => {
    if (!(record.sourceName === "Texas Parks and Wildlife Department"
      && record.officialEventUrl.startsWith("https://tpwd.texas.gov/calendar/"))) return;
    const prefix = record.officialEventUrl.replace(/\/$/, "") + "/";
    const matches = officialParkCoverage.get(prefix);
    if (matches) matches.push(record);
    else officialParkCoverage.set(prefix, [record]);
  };
  records.forEach(rememberOfficialParkCoverage);
  for (const activity of loadTpwdEventRecordsServer()) {
    const key = `${eventIdentity(activity.title, activity.city)}:${activity.startDate}:${activity.venueId ?? ""}`;
    if (knownActivities.has(key)) continue;
    // Preserve the exact previous URL-prefix and inclusive date predicate,
    // including activities admitted earlier in this loop. Index by slash
    // boundaries instead of rescanning the whole statewide record array.
    const activityUrl = activity.officialEventUrl;
    let alreadyCoveredByOfficialPark = false;
    for (let slash = activityUrl.indexOf("/"); slash !== -1; slash = activityUrl.indexOf("/", slash + 1)) {
      const candidates = officialParkCoverage.get(activityUrl.slice(0, slash + 1));
      if (candidates?.some((record) => record.startDate <= activity.startDate
        && (record.endDate ?? record.startDate) >= activity.startDate)) {
        alreadyCoveredByOfficialPark = true;
        break;
      }
    }
    if (alreadyCoveredByOfficialPark) continue;
    records.push(activity);
    knownActivities.add(key);
    rememberOfficialParkCoverage(activity);
  }

  // Preserve the reviewed editorial record when Ticketmaster has the same event,
  // but merge its current affiliate ticketing so richer authority coverage does not
  // suppress monetizable provider inventory.
  const existing = new Map<string, number[]>();
  const remember = (key: string, index: number) => {
    const candidates = existing.get(key) ?? [];
    candidates.push(index);
    existing.set(key, candidates);
  };
  records.forEach((record, index) =>
    remember(`${eventIdentity(record.title, record.city)}:${record.startDate}`, index));
  const providerRecords = loadTicketmasterEventsServer();
  const providersByTitleAndDate = new Map<string, TexasEventRecord[]>();
  for (const providerRecord of providerRecords) {
    const key = `${eventIdentity(providerRecord.title, providerRecord.city)}:${providerRecord.startDate}`;
    const group = providersByTitleAndDate.get(key) ?? [];
    group.push(providerRecord);
    providersByTitleAndDate.set(key, group);
  }
  for (const providerRecord of providerRecords) {
    const key = `${eventIdentity(providerRecord.title, providerRecord.city)}:${providerRecord.startDate}`;
    const sameVenueProviderCount = (providersByTitleAndDate.get(key) ?? []).filter((other) =>
      ticketmasterVenueMatches(other, providerRecord)).length;
    const performanceMatches = (editorial: TexasEventRecord) =>
      ticketmasterVenueMatches(editorial, providerRecord)
      && ticketmasterShowtimeMatches(editorial, providerRecord, sameVenueProviderCount);
    const exactIndex = (existing.get(key) ?? []).find((candidate) =>
      performanceMatches(records[candidate]));
    const curatedMatch = christmasPerformances.find((performance) =>
      isSameChristmasPerformanceCalendarEvent(performance, providerRecord));
    const curatedIndex = curatedMatch
      ? records.findIndex((record) => isSameChristmasPerformanceCalendarEvent(curatedMatch, record)
        && ticketmasterVenueMatches(record, providerRecord)
        && (ticketmasterShowtimeMatches(record, providerRecord, sameVenueProviderCount)
          || (record.id === curatedMatch.id
            && isReviewedChristmasTicketmasterDoorTime(record, providerRecord, sameVenueProviderCount))))
      : -1;
    const index = exactIndex ?? curatedIndex;
    if (index === -1 || index === undefined) {
      remember(key, records.length);
      records.push(providerRecord);
      continue;
    }

    const editorialRecord = records[index];
    records[index] = {
      ...editorialRecord,
      startTime: editorialRecord.startTime ?? providerRecord.startTime,
      venueId: editorialRecord.venueId ?? providerRecord.venueId,
      venueName: editorialRecord.venueName ?? providerRecord.venueName,
      venuePath: editorialRecord.venuePath ?? providerRecord.venuePath,
      ticketing: mergeEventTicketing(editorialRecord.ticketing, providerRecord.ticketing),
      lastUpdatedAt: [editorialRecord.lastUpdatedAt, providerRecord.lastUpdatedAt].sort().at(-1) ?? editorialRecord.lastUpdatedAt,
    };
  }
  const unique = [...new Map(records.map((record) => [record.id, record] as const)).values()]
    .sort((left, right) => left.startDate.localeCompare(right.startDate) || left.title.localeCompare(right.title));
  eventRecordsCache = { createdAt: now, day, rows: unique };
  return unique.slice();
}

export function queryTexasEventRecordsServer(query: TexasEventQuery = {}) {
  return selectTexasEventRecords(loadTexasEventRecordsServer(), query);
}

/** Keep the full inventory on the server so later dates/cities survive filtering.
 * The calendar projection still returns at most 48 results and 12 carousel items.
 */
export function loadUpcomingTexasCalendarRecordsServer() {
  const today = texasTodayIso();
  return loadTexasEventRecordsServer().filter(record =>
    (record.endDate ?? record.startDate) >= today && record.status !== "cancelled");
}

export function loadUpcomingTexasEventRecordsServer(query: TexasEventQuery = {}) {
  return queryTexasEventRecordsServer({
    ...query,
    startsOnOrAfter: query.startsOnOrAfter ?? texasTodayIso(),
    statuses: query.statuses ?? ["scheduled", "postponed", "rescheduled"],
  });
}
