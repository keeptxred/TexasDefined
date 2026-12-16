import type { TexasEventRecord } from "./texas-event-record";

const records: TexasEventRecord[] = [{
  "id": "curated-bryan-first-friday:2027-01-08",
  "slug": "bryan-first-friday",
  "title": "First Friday in Historic Downtown Bryan — January edition",
  "summary": "Destination Bryan moves the January 2027 edition to Friday January 8 rather than New Year's Day. Downtown music, art and business activities are the focus; the organizer has not finalized the edition-specific program. Confirm hours, street access and individual activity costs before visiting.",
  "guidePath": "/events?location=county%3Abrazos&start=2027-01-08&end=2027-01-08#calendar",
  "startDate": "2027-01-08",
  "venueName": "Historic Downtown Bryan",
  "city": "Bryan",
  "countySlug": "brazos",
  "countyName": "Brazos County",
  "region": "prairies-lakes",
  "category": "culture",
  "officialEventUrl": "https://www.destinationbryan.com/firstfriday/activities/",
  "status": "scheduled",
  "lastVerifiedAt": "2026-12-16",
  "lastUpdatedAt": "2026-12-16",
  "sourceName": "Destination Bryan — January 2027 edition notice"
}];

export function getVerifiedBryanFirstFridayEvents2027(): TexasEventRecord[] { return records.map(event => ({ ...event })); }
