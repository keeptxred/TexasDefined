import snapshot from '../generated/ticketmaster-events.json';
import { majorEventIndexRecords } from '../major-event-index';
import { geographyForPlace } from '../geography-knowledge-graph';
import { resolveSportsVenueEventLink } from '../sports-venue-event-links';
import type { TexasEventRecord, TexasEventTicketSaleStatus } from './texas-event-record';
import { ticketmasterIsPrimaryAdmissionTitle } from './ticketmaster-event-match';

interface TicketmasterRow {
  id: string; name: string; startDate: string; startTime?: string; city: string; venue: string;
  officialUrl: string; affiliateUrl: string; status: string; segment: string; genre: string; publicSaleStart?: string;
}
interface TicketmasterSnapshot { fetchedAt: string | null; events: TicketmasterRow[] }

const ticketmasterAuthorityMatchers = [
  { city: "El Paso", slug: "amigo-airsho", prefix: "amigo airsho" },
  { city: "Houston", slug: "wings-over-houston-airshow", prefix: "wings over houston" },
  { city: "Houston", slug: "wings-over-houston-airshow", prefix: "caf wings over houston" },
  { city: "San Marcos", slug: "texas-capital-air-show", prefix: "texas capital air show" },
  { city: "Burnet", slug: "bluebonnet-airshow", prefix: "bluebonnet airshow" },
  { city: "Fort Worth", slug: "wings-over-cowtown-airshow", prefix: "wings over cowtown" },
  { city: "McAllen", slug: "fiesta-de-palmas", prefix: "fiesta de palmas" },
  { city: "McAllen", slug: "mcallen-holiday-parade", prefix: "mcallen holiday parade" },
  { city: "McAllen", slug: "south-pole-illuminated-festival", prefix: "south pole illuminated festival" },
  { city: "San Antonio", slug: "bands-of-america-san-antonio-super-regional", prefix: "bands of america: san antonio super regional championship" },
  { city: "Arlington", slug: "big-12-football-championship", prefix: "big 12 football championship" },
  { city: "El Paso", slug: "el-paso-film-festival", prefix: "el paso film festival" },
  { city: "El Paso", slug: "way-out-west-festival-el-paso", prefix: "way out west festival" },
  { city: "Dallas", slug: "state-fair-classic", prefix: "state fair classic" },
  { city: "Dallas", slug: "red-river-rivalry", prefix: "oklahoma sooners football vs. texas longhorns football" },
  { city: "Dallas", slug: "red-river-rivalry", prefix: "texas longhorns football vs. oklahoma sooners football" },
  { city: "Beaumont", slug: "beaumont-comic-con", prefix: "beaumont comic con" },
  { city: "The Woodlands", slug: "eagle-fest-the-woodlands", prefix: "eagle fest" },
  { city: "Austin", slug: "austin-city-limits-music-festival", prefix: "austin city limits festival" },
  { city: "Austin", slug: "austin-food-wine-festival", prefix: "austin food + wine festival" },
  { city: "Fort Worth", slug: "red-steagall-cowboy-gathering", prefix: "red steagall cowboy gathering" },
  { city: "Houston", slug: "houston-ballet-nutcracker-market", prefix: "nutcracker market" },
  { city: "San Antonio", slug: "san-antonio-stock-show-rodeo", prefix: "san antonio stock show & rodeo" },
  { city: "McAllen", slug: "fiesta-de-palmas", prefix: "beer around the world" },
  { city: "Fort Worth", slug: "bill-pickett-rodeo-fort-worth", prefix: "bill pickett invitational rodeo" },
  { city: "Corpus Christi", slug: "hollydays-market-corpus-christi", prefix: "hollydays market corpus christi" },
] as const;

function normalizeAuthorityName(value: string) {
  return value.toLocaleLowerCase('en-US')
    .replace(/\b20\d{2}\b/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

// These authority rows are immutable for a deployed release. Preserve the
// original first matching row for collisions, and keep explicit reviewed
// prefix rules ahead of the exact-name fallback.
let authorityByCityAndName: Map<string, Map<string, string>> | undefined;
function authorityIndex() {
  if (authorityByCityAndName) return authorityByCityAndName;
  const byCity = new Map<string, Map<string, string>>();
  for (const event of majorEventIndexRecords) {
    const city = event.city.toLocaleLowerCase('en-US');
    const name = normalizeAuthorityName(event.name);
    let byName = byCity.get(city);
    if (!byName) {
      byName = new Map();
      byCity.set(city, byName);
    }
    if (!byName.has(name)) byName.set(name, event.slug);
  }
  authorityByCityAndName = byCity;
  return byCity;
}

export function ticketmasterAuthorityGuidePath(name: string, city: string) {
  const normalizedName = name.trim().toLocaleLowerCase("en-US");
  const normalizedCity = city.trim().toLocaleLowerCase("en-US");
  const match = ticketmasterAuthorityMatchers.find((candidate) =>
    candidate.city.toLocaleLowerCase("en-US") === normalizedCity
    && normalizedName.startsWith(candidate.prefix),
  );
  if (match) return `/event/${match.slug}`;
  // Exact city + normalized organizer event name only. Never guess from a
  // city-wide title substring or from overlapping dates alone.
  const slug = authorityIndex().get(normalizedCity)?.get(normalizeAuthorityName(name));
  return slug === undefined ? undefined : `/event/${slug}`;
}

// Provider dates are interpreted in the event's Texas-local calendar, not in
// UTC. A fresh API snapshot can still contain completed one-day events.
// Never treat a past event as a live/affiliate ticket offer.
function texasTodayIso(now: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const value = (kind: "year" | "month" | "day") => parts.find((part) => part.type === kind)?.value ?? "00";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function loadTicketmasterEventsServer(catalog: TicketmasterSnapshot = snapshot, now = new Date()): TexasEventRecord[] {
  const fetchedAt = catalog.fetchedAt;
  // Hide stale commercial inventory if the daily refresh stops succeeding.
  if (!fetchedAt || !Number.isFinite(Date.parse(fetchedAt)) || now.getTime() - Date.parse(fetchedAt) > 48 * 3600000 || Date.parse(fetchedAt) > now.getTime()) return [];
  const today = texasTodayIso(now);
  return catalog.events.flatMap((event): TexasEventRecord[] => {
    const region = geographyForPlace(event.city)?.travelRegionIds[0];
    if (!ticketmasterIsPrimaryAdmissionTitle(event.name) || !region || !/^\d{4}-\d{2}-\d{2}$/.test(event.startDate) || event.startDate < today
      || ['cancelled', 'postponed', 'rescheduled'].includes(event.status)) return [];
    const matchedAuthorityGuide = ticketmasterAuthorityGuidePath(event.name, event.city);
    // The organizer's currently posted season includes November 27;
    // do not hide a legitimate exact-session provider listing.
    // Keep the former venue name for stable old-provider venue-slug lookup,
    // while presenting the official Ariat Arena naming-rights change from
    // October 26, 2026. Only change the exact Fort Worth arena identity.
    const isRebrandedFortWorthArena = event.city.trim().toLowerCase() === 'fort worth'
      && /^(?:dickies|ariat) arena(?:,?\s*fort worth)?$/i.test(event.venue.trim());
    const displayedVenue = isRebrandedFortWorthArena ? 'Ariat Arena' : event.venue;
    // Existing canonical route uses the original venue slug; both the old
    // and new Discovery labels must resolve to the same physical facility.
    const venue = resolveSportsVenueEventLink(isRebrandedFortWorthArena ? 'Dickies Arena' : event.venue);
    const venueSlug = venue?.href.split('/').at(-1);
    const saleStatus: TexasEventTicketSaleStatus = event.status === 'offsale' ? 'off-sale'
      : event.status === 'soldout' ? 'sold-out'
      : event.publicSaleStart && Date.parse(event.publicSaleStart) > now.getTime() ? 'not-on-sale-yet'
      : event.status === 'onsale' ? 'on-sale' : 'unknown';
    const category = event.segment === 'Sports' ? 'sport' : event.segment === 'Music' ? 'music' : 'culture';
    return [{
      id: `ticketmaster:${event.id}`, slug: `ticketmaster-${event.id}`, title: event.name,
      summary: `${event.name} at ${displayedVenue || 'a local venue'} in ${event.city}. Check Ticketmaster for current ticket availability and event details.`,
      guidePath: matchedAuthorityGuide ?? `/events?start=${event.startDate}&end=${event.startDate}`,
      startDate: event.startDate, startTime: event.startTime, city: event.city, region, category,
      venueName: displayedVenue, venueId: venueSlug ? `sports-venue:${venueSlug}` : undefined, venuePath: venue?.href,
      officialEventUrl: event.officialUrl, status: 'scheduled', lastVerifiedAt: fetchedAt, lastUpdatedAt: fetchedAt,
      sourceName: 'Ticketmaster',
      ticketing: { offers: [], links: [{ provider: new URL(event.officialUrl).hostname.toLowerCase().replace(/^www\./, '') === 'ticketweb.com' ? 'ticketweb' : 'ticketmaster', officialTicketUrl: event.officialUrl,
        affiliateUrl: event.affiliateUrl, saleStatus, lastVerifiedAt: fetchedAt,
        source: { kind: 'provider', name: 'Ticketmaster', url: event.officialUrl },
        affiliateExpiresAt: new Date(Date.parse(fetchedAt) + 48 * 3600000).toISOString(),
      }] },
    }];
  });
}
