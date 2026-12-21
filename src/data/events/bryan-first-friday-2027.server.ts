import type { TexasEventRecord } from "./texas-event-record";

const records: TexasEventRecord[] = [
  {
    "id": "curated-bryan-first-friday:2027-01-08",
    "slug": "bryan-first-friday",
    "title": "First Friday in Historic Downtown Bryan — January edition",
    "summary": "Destination Bryan's own event listing confirms January 8, 2027, 5–10 p.m., instead of New Year's Day. The free campus shuttle runs from the Memorial Student Center beginning at 6 p.m.; final return departs downtown at 9:30 p.m. The organizer lists free parking in the Roy Kelly garage. Check the current program and closure notices before travel.",
    "guidePath": "/events?location=county%3Abrazos&start=2027-01-08&end=2027-01-08#calendar",
    "startDate": "2027-01-08",
    "venueName": "Historic Downtown Bryan",
    "city": "Bryan",
    "countySlug": "brazos",
    "countyName": "Brazos County",
    "region": "prairies-lakes",
    "category": "culture",
    "officialEventUrl": "https://www.eventeny.com/events/january-first-friday-in-downtown-bryan-35575/",
    "status": "scheduled",
    "lastVerifiedAt": "2026-12-16",
    "lastUpdatedAt": "2026-12-16",
    "sourceName": "Destination Bryan — January 2027 edition notice",
    "startTime": "5:00 PM",
    "endTime": "10:00 PM"
  },
  {
    "id": "curated-bryan-street-art-fair:2027-04-03",
    "slug": "bryan-street-and-art-fair",
    "title": "Downtown Bryan Street & Art Fair",
    "summary": "Downtown Bryan Arts & Culture Association confirms Saturday April 3, 2027, 10 a.m.–4 p.m. for its free downtown fair featuring artist booths, live music and hands-on activities. Art purchases are separate. Destination Bryan's older page still describes April 26, 2026; use the association's current edition notice, including weather and vendor updates.",
    "guidePath": "/events?location=county%3Abrazos&start=2027-04-03&end=2027-04-03#calendar",
    "startDate": "2027-04-03",
    "startTime": "10:00 AM",
    "endTime": "4:00 PM",
    "venueName": "Historic Downtown Bryan",
    "city": "Bryan",
    "countySlug": "brazos",
    "countyName": "Brazos County",
    "region": "prairies-lakes",
    "category": "culture",
    "officialEventUrl": "https://downtownbryan.org/art-fair",
    "status": "scheduled",
    "lastVerifiedAt": "2026-12-16",
    "lastUpdatedAt": "2026-12-16",
    "sourceName": "Downtown Bryan Arts & Culture Association — 2027 fair notice"
  }
];

export function getVerifiedBryanFirstFridayEvents2027(): TexasEventRecord[] { return records.map(event => ({ ...event })); }

// Separate first-party operator editions; calendar notices, not thin guide routes.
const operatorRecords: TexasEventRecord[] = [
  {
    "id": "curated-bryan-operator:bryan-nye-bar-crawl:2026-12-31",
    "slug": "bryan-nye-bar-crawl",
    "title": "Tie-ing Up The Year: Downtown Bryan Bar Crawl",
    "summary": "Jabroni Comedy lists a December 31 evening crawl on Main Street with the closing countdown at the Palace Theater. Destination Bryan lists check-in at 7:30 p.m., the crawl beginning at 8 p.m. and the Palace gathering at 11 p.m.; its listed prices are $10 per person or $15 for two. The organizer's ticket listing runs 7 p.m.–12:30 a.m. on January 1 and states no refunds. Confirm current ticket, ID and venue requirements and arrange safe transportation before going.",
    "guidePath": "/events?location=county%3Abrazos&start=2026-12-31&end=2027-01-01#calendar",
    "startDate": "2026-12-31",
    "startTime": "7:00 PM",
    "endTime": "12:30 AM",
    "endDate": "2027-01-01",
    "venueName": "Palace Theater · 105 South Main Street",
    "city": "Bryan",
    "countySlug": "brazos",
    "countyName": "Brazos County",
    "region": "prairies-lakes",
    "category": "seasonal",
    "officialEventUrl": "https://www.eventbrite.com/e/tie-ing-up-the-year-a-downtown-bryan-bar-crawl-tickets-2006751216910",
    "status": "scheduled",
    "lastVerifiedAt": "2026-12-21",
    "lastUpdatedAt": "2026-12-21",
    "sourceName": "Jabroni Comedy organizer-ticket page and Destination Bryan"
  },
  {
    "id": "curated-bryan-operator:bryan-messina-hof-john-15-pruning:2027-01-10",
    "slug": "bryan-messina-hof-john-15-pruning",
    "title": "John 15 Pruning Experience at Messina Hof Estate Winery",
    "summary": "The estate winery confirms a Sunday afternoon guided vineyard pruning session with winemaker Paul Bonarrigo, connecting vineyard care to the John 15 faith reflection. Guests can learn hands-on pruning and receive a cutting. This is a separately ticketed experience; confirm exact session, meal inclusions and outdoor conditions directly with the winery.",
    "guidePath": "/events?location=county%3Abrazos&start=2027-01-10&end=2027-01-10#calendar",
    "startDate": "2027-01-10",
    "startTime": "1:00 PM",
    "endTime": "2:30 PM",
    "venueName": "Messina Hof Estate Winery · 4545 Old Reliance Road",
    "city": "Bryan",
    "countySlug": "brazos",
    "countyName": "Brazos County",
    "region": "prairies-lakes",
    "category": "culture",
    "officialEventUrl": "https://messinahof.com/events/john-15-pruning-experience/",
    "status": "scheduled",
    "lastVerifiedAt": "2026-12-21",
    "lastUpdatedAt": "2026-12-21",
    "sourceName": "Messina Hof Estate Winery official dated event listing"
  },
  {
    "id": "curated-bryan-operator:bryan-messina-hof-john-15-pruning:2027-01-15",
    "slug": "bryan-messina-hof-john-15-pruning",
    "title": "John 15 Pruning Experience at Messina Hof Estate Winery",
    "summary": "The estate winery confirms a Friday afternoon guided vineyard pruning session with winemaker Paul Bonarrigo, connecting vineyard care to the John 15 faith reflection. Guests can learn hands-on pruning and receive a cutting. This is a separately ticketed experience; confirm exact session, meal inclusions and outdoor conditions directly with the winery.",
    "guidePath": "/events?location=county%3Abrazos&start=2027-01-15&end=2027-01-15#calendar",
    "startDate": "2027-01-15",
    "startTime": "4:30 PM",
    "endTime": "6:30 PM",
    "venueName": "Messina Hof Estate Winery · 4545 Old Reliance Road",
    "city": "Bryan",
    "countySlug": "brazos",
    "countyName": "Brazos County",
    "region": "prairies-lakes",
    "category": "culture",
    "officialEventUrl": "https://messinahof.com/events/john-15-pruning-experience/var/ri-1.l-L1/",
    "status": "scheduled",
    "lastVerifiedAt": "2026-12-21",
    "lastUpdatedAt": "2026-12-21",
    "sourceName": "Messina Hof Estate Winery official dated event listing"
  },
  {
    "id": "curated-bryan-operator:bryan-messina-hof-john-15-pruning:2027-01-17",
    "slug": "bryan-messina-hof-john-15-pruning",
    "title": "John 15 Pruning Experience at Messina Hof Estate Winery",
    "summary": "The estate winery confirms a Sunday afternoon guided vineyard pruning session with winemaker Paul Bonarrigo, connecting vineyard care to the John 15 faith reflection. Guests can learn hands-on pruning and receive a cutting. This is a separately ticketed experience; confirm exact session, meal inclusions and outdoor conditions directly with the winery.",
    "guidePath": "/events?location=county%3Abrazos&start=2027-01-17&end=2027-01-17#calendar",
    "startDate": "2027-01-17",
    "startTime": "1:00 PM",
    "endTime": "2:30 PM",
    "venueName": "Messina Hof Estate Winery · 4545 Old Reliance Road",
    "city": "Bryan",
    "countySlug": "brazos",
    "countyName": "Brazos County",
    "region": "prairies-lakes",
    "category": "culture",
    "officialEventUrl": "https://messinahof.com/events/john-15-pruning-experience/var/ri-2.l-L1/",
    "status": "scheduled",
    "lastVerifiedAt": "2026-12-21",
    "lastUpdatedAt": "2026-12-21",
    "sourceName": "Messina Hof Estate Winery official dated event listing"
  },
  {
    "id": "curated-bryan-operator:bryan-kimbell-hometown-sessions-grider:2027-01-10",
    "slug": "bryan-kimbell-hometown-sessions-grider",
    "title": "Hometown Sessions with Josh & Kristi Grider",
    "summary": "The Kimbell's own listing confirms Josh and Kristi Grider in a listening-room performance hosted by Brock DeWald on January 10. Doors and preshow are at 3 p.m.; music begins at 4 p.m. and the event is listed until 6 p.m. The venue advertises $35 tickets. This is the specifically scheduled performance, not a promise of ordinary gallery opening hours during its holiday closure.",
    "guidePath": "/events?location=county%3Abrazos&start=2027-01-10&end=2027-01-10#calendar",
    "startDate": "2027-01-10",
    "startTime": "3:00 PM",
    "endTime": "6:00 PM",
    "venueName": "The Kimbell · 607 North Main Street",
    "city": "Bryan",
    "countySlug": "brazos",
    "countyName": "Brazos County",
    "region": "prairies-lakes",
    "category": "music",
    "officialEventUrl": "https://www.thekimbell.com/calendar-1/hometown-sessions-with-josh-kristi-grider",
    "status": "scheduled",
    "lastVerifiedAt": "2026-12-21",
    "lastUpdatedAt": "2026-12-21",
    "sourceName": "The Kimbell official event page"
  }
];

export function getVerifiedBryanOperatorCalendarEvents(now = new Date()): TexasEventRecord[] {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (type: "year" | "month" | "day") => parts.find(part => part.type === type)?.value ?? "00";
  const today = `${get("year")}-${get("month")}-${get("day")}`;
  return operatorRecords.filter(event => (event.endDate ?? event.startDate) >= today).map(event => ({ ...event }));
}

