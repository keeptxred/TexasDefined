import bluebonnets from "@/assets/bluebonnets.jpg";
import { texasDefinedBrand } from "@/brand/texasdefined";
import { resolveSportsVenueEventLink } from "@/data/sports-venue-event-links";
import { formatDateRange } from "@/domain/utils/format";
import { absoluteUrl, buildMeta, canonicalLink } from "@/lib/seo";

import type { TexasEvent, TexasRegion } from "./types";
import { isRecurrenceDerivedMajorEventSlug } from "./major-event-date-confidence";
import { majorEventIndexRecords } from "./major-event-index";
import { getMajorEventSchemaOccurrenceEnrichmentServer } from "./major-event-schema-enrichment.server";
import { formatMajorEventDateLabelServer, getMajorEventRecordServer } from "./major-event-page.server";
import { loadSupplementalMajorEventRecordsServer } from "./major-event-supplemental-registry.server";

export interface MajorEventGuideDirectoryItem {
  slug: string;
  href: string;
  name: string;
  city: string;
  countyName?: string;
  region: TexasRegion;
  category: TexasEvent["category"];
  detail: string;
  startDate: string;
  endDate?: string;
  sourceCheckedAt?: string;
  /** Rights-reviewed event-specific image only; never an unrelated fallback. */
  image?: { url: string; alt: string; sourceUrl?: string; sourceType?: string; licenseName?: string; licenseUrl?: string; rightsNote?: string; approvedForCommercialUse?: boolean };
}

interface EventDiscoveryLink {
  href: string;
  title: string;
  description: string;
}

interface EventsPageRegion {
  id: string;
  name: string;
}

const priorityEventGuides: MajorEventGuideDirectoryItem[] = [
  {
    slug: "state-fair-of-texas",
    href: "/texas-state-fair",
    name: "State Fair of Texas",
    city: "Dallas",
    countyName: "Dallas County",
    region: "prairies-lakes",
    category: "seasonal",
    detail: "Dallas · Sep 24–Oct 17, 2027 · Fair Park (official ticket portal dates)",
    startDate: "2027-09-24",
    endDate: "2027-10-17",
    sourceCheckedAt: "2026-12-30",
  },
];

const eventTimingLinks: EventDiscoveryLink[] = [
  { href: "/events/this-weekend", title: "Events this weekend", description: "A live Friday-through-Sunday view built only from source-verified permanent event guides." },
  { href: "/events/this-month", title: "Events this month", description: "The current Texas event month, with thin periods automatically withheld from indexing." },
  { href: "/events/september-events", title: "September events", description: "Fairs, rodeos, Oktoberfests, music and fall-opening traditions across Texas." },
  { href: "/events/october-events", title: "October events", description: "Fairs, festivals, Oktoberfests, food, music and fall traditions with verified occurrences." },
  { href: "/events/november-events", title: "November events", description: "Fall festivals, food weekends, races, heritage events and early holiday traditions." },
  { href: "/events/december-events", title: "December events", description: "Holiday lights, parades, markets, performances and winter traditions with source-checked dates." },
  { href: "/events/fall-festivals", title: "Fall festivals", description: "Verified September-through-November food, music, heritage, fair and seasonal events." },
  { href: "/events/christmas-events", title: "Christmas & holiday events", description: "Source-checked holiday parades, markets, lights and recurring seasonal traditions." },
  { href: "/events/county-fairs", title: "County fairs", description: "Texas county fairs and fairground traditions with current dates and county context." },
  { href: "/events/houston-this-weekend", title: "Houston this weekend", description: "A rolling source-verified weekend edition for the Greater Houston counties." },
  { href: "/events/dallas-this-weekend", title: "Dallas-Fort Worth this weekend", description: "A rolling source-verified weekend edition for the core DFW counties." },
  { href: "/events/austin-this-weekend", title: "Austin this weekend", description: "A rolling source-verified weekend edition for Austin and nearby Central Texas counties." },
  { href: "/events/san-antonio-this-weekend", title: "San Antonio this weekend", description: "A rolling source-verified weekend edition for San Antonio and nearby counties." },
];

const eventTopicLinks: EventDiscoveryLink[] = [
  { href: "/events/dia-de-los-muertos", title: "Día de los Muertos in Texas", description: "Compare separate San Antonio, Houston and Austin celebrations with verified city-specific schedules." },
  { href: "/events/texas-independence", title: "Texas Independence & San Jacinto", description: "March 2 and April 21 heritage commemorations with distinct event guides and official sources." },
  { href: "/events/mardi-gras", title: "Mardi Gras in Texas", description: "Source-confirmed 2027 Texas Mardi Gras parades and city-by-city travel guides, with unannounced traditions clearly separated." },
  { href: "/events/air-shows", title: "Texas air shows", description: "Confirmed jet-team shows, warbird exhibitions, military-base air shows and verified fly-in weekends with practical travel guides." },
  { href: "/events/tournaments", title: "Texas tournaments", description: "Browse 250 competition seeds across 22 sports and activity categories, with county connections where the supplied location is clear." },
  { href: "/events/rodeos", title: "Rodeos & western events", description: "Stock shows, county fairs and rodeo weekends with permanent sourced planning guides." },
  { href: "/events/food-festivals", title: "Food festivals", description: "Barbecue, chili, Oktoberfest, harvest, beer, wine and local food traditions." },
  { href: "/events/music-festivals", title: "Music festivals", description: "Texas country, folk, jazz, blues and other major live-music gatherings." },
  { href: "/events/arts-culture", title: "Arts & culture", description: "Art, film, books, heritage festivals, parades and community traditions." },
  { href: "/events/seasonal-events", title: "Seasonal & holiday events", description: "Wildflowers, holiday parades, fall traditions and other seasonal anchors." },
  { href: "/events/sports-events", title: "Sports events", description: "Races, tournaments and major competition weekends across Texas." },
];

const eventRegionLinks: EventDiscoveryLink[] = [
  { href: "/events/hill-country-events", title: "Hill Country", description: "Austin, New Braunfels, Fredericksburg, Kerrville and the surrounding region." },
  { href: "/events/gulf-coast-events", title: "Gulf Coast", description: "Houston, Galveston, the Coastal Bend and island event weekends." },
  { href: "/events/houston-area-events", title: "Houston area", description: "Harris, Fort Bend, Montgomery and Brazoria County events grouped by actual venue and county." },
  { href: "/events/dallas-fort-worth-events", title: "Dallas-Fort Worth", description: "Dallas, Fort Worth and core DFW county events with city-level planning context." },
  { href: "/events/austin-area-events", title: "Austin area", description: "Austin, Round Rock, San Marcos and nearby Central Texas event corridors with host-place context." },
  { href: "/events/san-antonio-area-events", title: "San Antonio area", description: "San Antonio, New Braunfels, Boerne and nearby event corridors grouped by actual host place." },
  { href: "/events/north-texas-events", title: "North Texas", description: "Dallas-Fort Worth, Prairies & Lakes cities and nearby fair and festival towns." },
  { href: "/events/south-texas-events", title: "South Texas", description: "San Antonio, border traditions, Valley festivals and regional rodeos." },
  { href: "/events/piney-woods-events", title: "East Texas & Piney Woods", description: "Rose, forest, music and small-town traditions across East Texas." },
  { href: "/events/big-bend-events", title: "Big Bend & Far West", description: "Remote destination events around Terlingua, Alpine, Marfa and Far West Texas." },
  { href: "/events/panhandle-events", title: "Panhandle", description: "Source-qualified High Plains and Panhandle event guides without padded listings." },
];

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

// Directory source is an immutable, deploy-versioned editorial registry. Reuse
// its expensive record joins during a Texas-local day; still refresh ordering
// when a new day begins. Copy the returned rows so callers cannot mutate the
// cross-request snapshot.
let guideDirectoryCache: { day: string; rows: MajorEventGuideDirectoryItem[] } | undefined;

export function loadMajorEventGuideDirectoryServer(): MajorEventGuideDirectoryItem[] {
  const today = texasTodayIso();
  if (guideDirectoryCache?.day === today) {
    return guideDirectoryCache.rows.map((row) => ({ ...row, image: row.image ? { ...row.image } : undefined }));
  }
  const coreSlugs = new Set(majorEventIndexRecords.map((event) => event.slug));
  const coreEvents = majorEventIndexRecords.map(({ slug }) => {
    const event = getMajorEventRecordServer(slug);
    if (!event) throw new Error(`Indexed major-event entry does not resolve: ${slug}`);
    return event;
  });
  const events = [
    ...coreEvents,
    ...loadSupplementalMajorEventRecordsServer().filter((event) => !coreSlugs.has(event.slug)),
  ];
  const prioritySlugs = new Set(priorityEventGuides.map((event) => event.slug));

  const rows = [
    ...priorityEventGuides,
    ...events
      .filter((event) => !prioritySlugs.has(event.slug))
      .map((event) => {
        const image = getMajorEventSchemaOccurrenceEnrichmentServer(event.slug)?.image;
        return {
        slug: event.slug,
        href: `/event/${event.slug}`,
        name: event.name,
        city: event.city,
        countyName: event.countyName,
        region: event.region,
        category: event.category,
        detail: `${event.city} · ${formatMajorEventDateLabelServer(event)}${isRecurrenceDerivedMajorEventSlug(event.slug) ? " · Recurrence-derived planning window" : ""}`,
        startDate: event.startDate,
        endDate: event.endDate,
        sourceCheckedAt: event.sourceCheckedAt,
        image: image ? { url: image.url, alt: image.alt, sourceUrl: image.sourceUrl, sourceType: image.sourceType, licenseName: image.licenseName, licenseUrl: image.licenseUrl, rightsNote: image.rightsNote, approvedForCommercialUse: image.approvedForCommercialUse } : undefined,
      };
      }),
  ].sort((left, right) => {
    const leftPast = (left.endDate || left.startDate) < today;
    const rightPast = (right.endDate || right.startDate) < today;
    if (leftPast !== rightPast) return leftPast ? 1 : -1;
    return left.startDate.localeCompare(right.startDate) || left.name.localeCompare(right.name);
  });
  guideDirectoryCache = { day: today, rows };
  return rows.map((row) => ({ ...row, image: row.image ? { ...row.image } : undefined }));
}

export function loadMajorEventLandingDirectoryServer() {
  const today = texasTodayIso();
  return {
    majorEventGuides: loadMajorEventGuideDirectoryServer().filter((event) => (event.endDate || event.startDate) >= today),
    eventTimingLinks,
    eventTopicLinks,
    eventRegionLinks,
  };
}

export function buildEventsPageHeadServer(events: TexasEvent[], regions: EventsPageRegion[]) {
  const description = "Rodeos, wildflower weekends, barbecue throwdowns, dance halls and county fairs — a curated calendar of what’s worth showing up for across Texas.";
  const canonicalPath = "/events";
  const siteUrl = `https://${texasDefinedBrand.identity.domain}`;
  const pageUrl = `${siteUrl}${canonicalPath}`;
  void regions;
  const eventItems = events.slice(0, 50).map((event, index) => {
    const eventUrl = event.id.startsWith("authority:") ? `${siteUrl}/event/${event.slug}` : `${pageUrl}#${event.id}`;

    return {
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "WebPage",
        "@id": eventUrl,
        url: eventUrl,
        name: event.name,
        description: event.blurb,
      },
    };
  });
  const graph = [
    {
      "@type": "CollectionPage",
      "@id": `${pageUrl}#page`,
      url: pageUrl,
      name: "Texas Events",
      description,
      image: {
        "@type": "ImageObject",
        url: absoluteUrl(texasDefinedBrand, bluebonnets),
        caption: "Bluebonnets running to a fence line in a Texas spring field",
        width: 1600,
        height: 1067,
      },
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: { "@id": `${pageUrl}#events` },
      breadcrumb: { "@id": `${pageUrl}#breadcrumbs` },
    },
    {
      "@type": "ItemList",
      "@id": `${pageUrl}#events`,
      name: "Texas events calendar",
      url: pageUrl,
      numberOfItems: eventItems.length,
      itemListElement: eventItems,
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumbs`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Front page", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Events", item: pageUrl },
      ],
    },
  ];
  const featured = events[0];

  return {
    head: {
      meta: buildMeta(texasDefinedBrand, {
        title: "Texas Events",
        description,
        canonicalPath,
        image: bluebonnets,
        imageAlt: "Bluebonnets running to a fence line in a Texas spring field",
      }),
      links: [canonicalLink(texasDefinedBrand, canonicalPath)],
      scripts: eventItems.length
        ? [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@graph": graph }) }]
        : [],
    },
    featuredVenueGuide: resolveSportsVenueEventLink(featured?.venue),
    featuredDateLabel: featured
      ? formatDateRange(featured.startDate, featured.endDate, texasDefinedBrand.identity.locale)
      : undefined,
  };
}
