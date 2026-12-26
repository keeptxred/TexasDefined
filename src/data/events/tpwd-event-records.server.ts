import catalog from "../generated/tpwd-events.json";
import { preservedExploreDestinations } from "../destination-preserved-catalog";
import { matchesTpwdPark, texasLocalDate } from "../tpwd-calendar";
import { tpwdProgramPageUrl } from "../tpwd-calendar-url";
import type { TexasEventRecord } from "./texas-event-record";

type TpwdItem = { title: string; startDate: string; parkKey: string; officialUrl: string };
// Dated, original-source planning details supplement existing imported records only.
// Matching the exact generation identity prevents date/park/title extrapolation.
const reviewedNewYearPlanning = [
  {
    "park": "caprock-canyons",
    "title": "First Day Hikes",
    "date": "2027-01-01",
    "url": "https://tpwd.texas.gov/calendar/caprock-canyons/first-day-hikes/2027-01-01",
    "summary": "New Year's Day self-guided hike: check in at the visitor center self-pay station between 9 and 11 a.m. Central, cash only at that station. Pick a trail and bring drinking water; optional hiking bingo and celebratory stickers are listed. Regular park entry is $5 per adult and free for children 12 and younger. Reserve day use and verify conditions with TPWD."
  },
  {
    "park": "davis-mountains",
    "title": "Mile-High First Day Hike",
    "date": "2027-01-01",
    "url": "https://tpwd.texas.gov/calendar/davis-mountains/mile-high-1st-day-hike/2027-01-01",
    "summary": "New Year's Day ranger hike, 9 a.m.–noon Central. Meet at the CCC Rock Lookout at the end of Skyline Drive; register using the link on the official listing. The moderate trail walk takes roughly 2–2.5 hours; pavement is an alternative. Bring layers, water and sturdy footwear. TPWD lists $6 adult day entry or an eligible pass/camp admission. Confirm alerts and availability."
  },
  {
    "park": "fort-boggy",
    "title": "First Day Hikes",
    "date": "2027-01-01",
    "url": "https://tpwd.texas.gov/calendar/fort-boggy/first-day-hikes/2027-01-01",
    "summary": "New Year's Day self-guided hikes: choose the 1.17-mile Campbell loop, 0.41-mile Leon Prairie or 0.37-mile Tunnel segment. TPWD reports only about half a mile of Lake Trail open; check current closures. Report miles at headquarters or the posted QR code. No separate event fee with park entry; daily entry is $3 for ages 13 and older and free for younger children. Verify entry availability and trail conditions."
  },
  {
    "park": "falcon",
    "title": "First Day Bird Walk",
    "date": "2027-01-01",
    "url": "https://tpwd.texas.gov/calendar/falcon/copy4_of_first-day-nature-hike/2027-01-01",
    "summary": "New Year's Day ranger bird walk, 9–11 a.m. Central. Meet at the recreation hall for an easy-to-moderate 1.5-mile outing. No registration is required; children must stay with an adult. Bring water, suitable shoes and weather-appropriate clothing. Entry is $3 for ages 13 and older; younger children enter free. Verify access and park conditions."
  },
  {
    "park": "south-llano-river",
    "title": "First Day Educational Hike!",
    "date": "2027-01-01",
    "url": "https://tpwd.texas.gov/calendar/south-llano-river/copy_of_first-day-hike-at-south-llano-river-state-park/2027-01-01",
    "summary": "New Year's Day educational outing, 1–2:30 p.m. Central. Meet at the camping-loop shower facilities and look for the green program flags. The 1.6-mile loop follows portions of the River and Buck Lake trails, including a steep descent. Bring water, snacks and suitable shoes. Included with park admission; reserve day use and check weather-related cancellations."
  },
  {
    "park": "lake-casa-blanca",
    "title": "First Day Hike - Osprey Hill",
    "date": "2027-01-01",
    "url": "https://tpwd.texas.gov/calendar/lake-casa-blanca/first-day-hikes/2027-01-01",
    "summary": "New Year's Day guided Osprey Hill Loop, 10–11 a.m. Central, meeting at the old museum. Bring water, walking shoes and optional binoculars. No registration is required. The program is included with entry ($4 per person age 13 and older; younger children enter free). Confirm availability and trail conditions with TPWD."
  },
  {
    "park": "palo-duro-canyon",
    "title": "First Day Hike - Self Guided",
    "date": "2027-01-01",
    "url": "https://tpwd.texas.gov/calendar/palo-duro-canyon/copy2_of_first-day-hike-self-guided/2027-01-01",
    "summary": "New Year's Day self-guided hiking, 6 a.m.–10 p.m. Central. Choose an open trail and visit headquarters between 8 a.m. and 4 p.m. for the First Day Hike sticker. Reserve your day pass ahead or pay using the self-service envelope before headquarters opens. Regular park admission applies; verify current trail conditions."
  },
  {
    "park": "seminole-canyon",
    "title": "First Day Hike 2027 (Self-Guided)",
    "date": "2027-01-01",
    "url": "https://tpwd.texas.gov/calendar/seminole-canyon/first-day-hike-2027-1/2027-01-01",
    "summary": "New Year's Day self-paced hike on the easy 0.75-mile Windmill Trail with activities. Stop at headquarters afterward for the sticker or a map of longer routes. The day-use fee is $4 for ages 13 and older, with free admission for younger children. Confirm park admission and available trail conditions; no fixed start time is published."
  }
] as const;
function reviewedPlanningDetail(item: TpwdItem): string | undefined {
  return reviewedNewYearPlanning.find(r => r.park === item.parkKey && r.title === item.title && r.date === item.startDate && r.url === item.officialUrl)?.summary;
}

const parkDestinations = [...new Map(preservedExploreDestinations
  .filter(place => place.category !== "rv-parks" &&
    /^https:\/\/tpwd\.texas\.gov\/state-parks\/[a-z0-9-]+\/?$/i.test(place.officialUrl ?? ""))
  .map(place => [place.slug, place] as const)).values()];

// Independently verified TPWD visitor centers already have TexasDefined
// destination guides but no /state-parks/{slug} URL. Do not infer geography
// for generic agency program categories such as "education" or "recruiting".
const verifiedTpwdVisitorCenters = {
  "texas-freshwater-fisheries-center": {
    name: "Texas Freshwater Fisheries Center",
    slug: "texas-freshwater-fisheries-center",
    nearestTown: "Athens",
    county: "Henderson County",
    region: "prairies-lakes" as const,
  },
  "sea-center": {
    name: "Sea Center Texas",
    slug: "sea-center-texas",
    nearestTown: "Lake Jackson",
    county: "Brazoria County",
    region: "gulf-coast" as const,
  },
};

function matchPark(key: string) {
  // A park can have several units sharing one official home page. Unless one
  // canonical existing destination unambiguously identifies the TPWD venue,
  // omit it rather than advertising a ranger activity in the wrong park.
  const matches = parkDestinations.filter(place => matchesTpwdPark(place, key));
  // Seminole Canyon has one published short canonical and retained long-form
  // curation/import aliases of that exact same TPWD site. Resolve this one
  // independently governed identity, never a generic same-URL park collision.
  if (key === "seminole-canyon") {
    const primary = matches.find(place => place.slug === "seminole-canyon-state-park");
    const known = new Set(["seminole-canyon-state-park", "seminole-canyon-state-park-and-historic-site",
      "seminole-canyon-state-park-state-historic-site", "seminole-canyon-state-park-historic-site"]);
    const exact = matches.every(place => known.has(place.slug) &&
      place.county?.replace(/\s+County$/i, "").toLowerCase() === "val verde" &&
      place.nearestTown === "Comstock");
    return primary && exact ? primary : undefined;
  }
  if (matches.length === 1) return matches[0];
  if (matches.length > 1) return undefined;
  return verifiedTpwdVisitorCenters[key as keyof typeof verifiedTpwdVisitorCenters];
}

/**
 * Short-lived linked discovery only; unmatched/ambiguous parks are excluded rather
 * than assigned incorrect cities/counties. No new event leaf URLs, images or schema.
 */
export function loadTpwdEventRecordsServer(now = new Date()): TexasEventRecord[] {
  if (!catalog.generatedAt || !Number.isFinite(Date.parse(catalog.generatedAt))) return [];
  if (Math.abs(now.getTime() - Date.parse(catalog.generatedAt)) > 7 * 86400000) return [];
  const today = texasLocalDate(now);
  const result: TexasEventRecord[] = [];
  for (const item of catalog.events as TpwdItem[]) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.startDate) || item.startDate < today) continue;
    const officialProgramUrl = tpwdProgramPageUrl(item.officialUrl);
    if (!officialProgramUrl) continue;
    const park = matchPark(item.parkKey);
    if (!park) continue;
    const countyName = park.county?.replace(/\s+County$/i, "");
    const countySlug = countyName?.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const date = item.startDate;
    result.push({
      id: "tpwd:" + item.officialUrl,
      slug: "tpwd-park-activity",
      title: item.title,
      summary: reviewedPlanningDetail(item) ?? ("A scheduled activity at " + park.name + ". Check the official TPWD listing for registration, fees, meeting location and schedule changes."),
      guidePath: "/events?start=" + date + "&end=" + date + "#calendar",
      startDate: date,
      venueId: "destination:" + park.slug,
      venueName: park.name,
      venuePath: "/destination/" + park.slug,
      city: park.nearestTown,
      countyName: countyName ? countyName + " County" : undefined,
      countySlug,
      region: park.region,
      category: /histor|heritage|archaeolog|archeolog|culture|craft|art/i.test(item.title) ? "culture"
        : /yoga|bike|cycling|race|run\b/i.test(item.title) ? "sport" : "seasonal",
      officialEventUrl: officialProgramUrl,
      status: "scheduled",
      lastVerifiedAt: catalog.generatedAt,
      lastUpdatedAt: catalog.generatedAt,
      sourceName: "Texas Parks and Wildlife Department",
    });
  }
  return result;
}
