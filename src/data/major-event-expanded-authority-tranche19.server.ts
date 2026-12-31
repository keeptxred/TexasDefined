import type { MajorEventAuthorityRecord } from "./major-event-authority.server";

const records: MajorEventAuthorityRecord[] = [
  {
    slug: "san-antonio-marathon",
    name: "San Antonio Marathon Weekend",
    city: "San Antonio",
    countySlug: "bexar",
    countyName: "Bexar County",
    region: "south-texas",
    category: "sport",
    startDate: "2027-12-03",
    endDate: "2027-12-05",
    dateNote: "San Antonio Sports confirms the December 3–5, 2027 race weekend, with the Friday SATX 5K at 8 p.m. and the Sunday marathon and half marathon at 7:15 a.m. The organizer explicitly labels its detailed course maps as 2026 reference material; 2027 route, aid-station and street closure details remain pending. The local event succeeds the former Rock ’n’ Roll race series, not a continuation of its old schedule.",
    venue: "Hemisfair and downtown San Antonio",
    officialUrl: "https://sanantoniomarathon.com/",
    sourceCheckedAt: "2026-12-31",
    whyItMatters: "San Antonio Marathon Weekend is the city's current signature distance-running event, pairing a downtown 5K with marathon and half-marathon courses centered on Hemisfair. The locally organized weekend succeeds the former Rock 'n' Roll San Antonio era while keeping a major December running event in the Alamo City.",
    planningSections: [
      { title: "Choose the confirmed 2027 race and arrival day", body: "The organizer lists Friday December 3 at 8 p.m. for SATX 5K and Sunday December 5 at 7:15 a.m. for the marathon and half marathon. Hemisfair is the announced start and finish area. The Health & Fitness Expo runs in Hall 4 A/B at Henry B. González Convention Center from noon to 8 p.m. Friday and 9 a.m. to 6 p.m. Saturday. A 5K visitor needs to arrive before Friday evening, whereas Sunday-distance runners can use Saturday for the expo and rest." },
      { title: "Plan the packet-pickup deadline before travel", body: "The 2027 expo instructions require runners to collect their own packets with matching photo identification, except the published parent or guardian provision for minors with documentary proof. Friday 5K bibs must be collected by 7 p.m.; Sunday race-day pickup is not available and packets are not mailed. For the 5K, budget travel time to reach packet pickup at least an hour before the scheduled start; for Sunday races, complete the expo visit by Saturday evening rather than risking a missed bib." },
      { title: "Read course maps as 2026 history, not the 2027 route", body: "The organizer says the current course maps and detailed start/finish intersections reflect the 2026 edition. The prior routes, aid-station counts, gear-check hours, road closures and tow-away zones are not confirmed for 2027. Keep the official media-center Hemisfair area and announced times separate from historic intersection-level map references. Before arranging parking, spectator meeting points or Boston-qualification travel, consult the eventual 2027 course certification and final transportation notices." },
      { title: "Choose a distance before committing to registration", body: "The current 2027 FAQ announces a move from RunSignup to haku. Returning runners should use the organizer’s current account instructions, not the old registration login. It lists distance changes through November 1, 2027 and a no-refund/no-transfer/no-deferral policy, with optional protection subject to its own terms. Check the current category, price, age and eligibility rules before buying; no specific ticket availability or price is confirmed here." },
      { title: "Make the weekend part of a San Antonio visit", body: "Leave recovery time if racing the full distance. For spectators, use the official updated route when it becomes available before choosing a meeting point or hotel access plan. A downtown 5K, a Saturday expo visit and a Sunday race are different activities with different timing and access needs." },
    ],
    relatedLinks: [
      { href: "/browse/counties#county-bexar", label: "Explore Bexar County", description: "Build a wider San Antonio and Bexar County itinerary." },
      { href: "/events", label: "Texas events calendar", description: "Compare other Texas sports and winter events." },
    ],
    sources: [
      { label: "San Antonio Marathon official 2027 race weekend", url: "https://sanantoniomarathon.com/" },
      { label: "Official 2027 race times and expo schedule", url: "https://sanantoniomarathon.com/media-center/" },
      { label: "Official 2027 expo and packet deadlines", url: "https://sanantoniomarathon.com/expo-packet-pick-up/" },
      { label: "Official 2027 registration FAQ and conditions", url: "https://sanantoniomarathon.com/faqs/" },
      { label: "Organizer course maps explicitly marked 2026 historical reference", url: "https://sanantoniomarathon.com/courses/" },
    ],
  },
];

const bySlug = new Map(records.map((event) => [event.slug, event]));

export function getExpandedMajorEventAuthorityTranche19Server(slug: string): MajorEventAuthorityRecord | null {
  return bySlug.get(slug) ?? null;
}
