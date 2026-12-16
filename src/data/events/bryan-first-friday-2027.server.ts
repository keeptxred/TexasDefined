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
