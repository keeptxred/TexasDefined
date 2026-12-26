import { CAMPING_OPERATIONAL_ALERTS } from "./camping/official-alerts.generated";

export const SOMERVILLE_GATE_ANSWER = "Birch Creek: 14222 Park Road 57, Somerville, TX 77879 (Burleson County). Nails Creek: 6280 FM 180, Ledbetter, TX 78946 (Lee County). The gates are on different sides of the lake.";
export const SOMERVILLE_ALERT_URL = "https://tpwd.texas.gov/state-parks/lake-somerville/alert";
export const SOMERVILLE_MAP_URL = "https://tpwd.texas.gov/state-parks/lake-somerville/map";
const CONFIRMED_NOTICE = "TPWD lists separate Birch Creek, Nails Creek and Trailway wildlife-management hunt closures. Confirm the exact unit, dated window, Trailway exceptions and reopening with the official park before traveling.";
const WINDOWS = [
  { id: "birch", title: "Birch Creek Unit", start: "2027-01-05T22:00:00Z", end: "2027-01-08T18:00:00Z", detail: "January 5, 4 p.m. to January 8, noon Central (2027). Closed to visitors and campers; only permitted hunters may enter. Confirm with Birch Creek headquarters before travel.", sourceUrl: "https://tpwd.texas.gov/calendar/lake-somerville-birch-creek/birch-creek-closed-for-hunt-1" },
  { id: "trailway", title: "Trailway youth hunt", start: "2027-01-08T22:00:00Z", end: "2027-01-10T23:00:00Z", detail: "January 8, 4 p.m. to January 10, 5 p.m. Central (2027). The park alert specifies these hours; the event notice lists January 9–10 and says short stretches remain accessible from Nails Creek to the first bridge (about 2 miles) and Birch Creek to Wolf Pond (about 3 miles). Confirm exact access; this is not a closure of both park units.", sourceUrl: "https://tpwd.texas.gov/calendar/lake-somerville-state-park-nails-creek-unit/lake-somerville-trailway-closed-for-youth-hunt-1" },
  { id: "nails", title: "Nails Creek Unit — reopening time differs between official notices", start: "2027-01-12T22:00:00Z", end: "2027-01-15T23:00:00Z", detail: "January 12, 4 p.m. Central (2027): closed to visitors and campers, except permitted hunters. For January 15 the TPWD park alert lists 5 p.m. Central while the event notice lists noon. Do not plan on either as a guaranteed reopening; confirm with Nails Creek headquarters at 979-289-2392.", sourceUrl: "https://tpwd.texas.gov/calendar/lake-somerville-state-park-nails-creek-unit/nails-creek-closed-for-hunt" },
] as const;

/** UTC instants correspond to Central Standard Time, not local browser dates.
 * Only render reviewed January 2027 windows from the exact confirmed daily
 * source snapshot. No year rollover or assertion that elapsed means reopened. */
export function somervilleClosureNotices(now = Date.now(), snapshot: readonly { destinationSlug: string; status: string; notice: string; sourceUrl: string }[] = CAMPING_OPERATIONAL_ALERTS) {
  const matches = snapshot.filter(row => row.destinationSlug === "lake-somerville-state-park");
  const confirmed = matches.length === 1 && matches[0].status === "confirmed" && matches[0].notice === CONFIRMED_NOTICE && matches[0].sourceUrl === SOMERVILLE_ALERT_URL;
  if (!Number.isFinite(now) || !confirmed) return { status: "needs-review" as const, windows: [] };
  const windows = WINDOWS.filter(row => now < Date.parse(row.end)).map(row => ({ ...row, phase: now < Date.parse(row.start) ? "upcoming" as const : "within-posted-window" as const }));
  return { status: windows.length ? "posted" as const : "elapsed" as const, windows };
}
