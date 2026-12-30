import type { Destination } from "./types";

/**
 * Records we preserve for direct historical/future reference but should not
 * recommend as ordinary visitable Trip Planner stops today.
 */
const KRONKOSKY_SLUG = "albert-bessie-kronkosky-state-natural-area";
// TPWD announcement: December 1, 2026 at local midnight (CST = UTC-6).
const KRONKOSKY_DAY_USE_OPEN_AT = Date.parse("2026-12-01T06:00:00Z");

const UNAVAILABLE_DESTINATION_SLUGS = new Set([
  "wyler-aerial-tramway-state-park", // TPWD site is closed to regular visitation
  "albert-bessie-kronkosky-state-natural-area",
  "powderhorn-state-park",
  "chinati-mountains-state-natural-area",
  "fairfield-lake-state-park",
  "davis-hill-state-park",
  "battleship-texas",
  "battleship-texas-state-historic-site",
  "1940-air-terminal-museum-houston", // closed March 2026; historic reference page remains accessible
  "buffalo-soldiers-national-museum-houston", // renovations: exclude visits until operator confirms reopening
  "elisabet-ney-museum-austin", // closed for renovations until anticipated spring 2027 reopening
  "first-capitol-of-texas", // THC: Not Open; historical reference, not a trip-planner destination
  "old-socorro-mission", // THC: original archaeological location closed; distinct from active Socorro Mission
]);

/**
 * Legacy unit, trailhead, renamed-site and duplicate import records that should
 * not compete with the canonical destination guide. Most of these slugs are
 * retained only so old links still resolve while curation can reuse the richer
 * canonical record. They stay out of Trip Planner, search publication and the
 * Explore sitemap. Curation-only spelling adapters whose canonical target is not
 * guaranteed to exist as a public route (for example Possum/Possums Kingdom)
 * are intentionally not added here.
 *
 * Porretto Beach is also retained here as a researched coastal reference because
 * it is privately owned and its 2026 public-access status is not reliable enough
 * to recommend as an ordinary visitable public-beach destination.
 */
const NON_PRIMARY_TRIP_PLANNER_SLUGS = new Set([
  // The Athens fisheries and Lubbock ranching guides have cleared owner publication review.
  // They are now subject to the same quality and visitability gates as other destinations.
  "barton-warnock-environmental-educational-center-state-park",
  "caprock-canyons-trailway-estelline-terminal-state-park",
  "choke-canyon-calliham-unit-state-park",
  "choke-canyon-north-shore-unit-state-park",
  "choke-canyon-south-shore-unit-state-park",
  "cooper-lake-doctors-creek-unit-state-park",
  "cooper-lake-johns-creek-unit-state-park",
  "cooper-lake-south-sulphur-unit-state-park",
  "devil-s-sinkhole-state-natural-area",
  "devils-river-big-satan-unit-state-natural-area",
  "devils-river-del-norte-unit-state-natural-area",
  "enchanted-rock",
  "goliad-state-park-state-historic-site",
  "goliad-state-park-and-historic-site",
  "san-jacinto-battleground-state-historic-site",
  "washington-on-the-brazos-state-historic-site",
  "hill-country-louise-merrick-unit-state-natural-area",
  "hueco-tanks-state-park",
  "hueco-tanks-state-park-state-historic-site",
  "indian-lodge-state-park-lodge",
  "lake-mineral-wells-trailway-garner-th-state-park",
  "lake-somerville-birch-creek-unit",
  "lake-somerville-birch-creek-unit-state-park",
  "lake-somerville-nails-creek-unit",
  "lake-somerville-nails-creek-unit-state-park",
  "lake-somerville-trailway-newman-bottom-th-state-park",
  // The long-form key is a curation source, not an indexable public route.
  // The public LBJ State Park authority URL is the shorter -historic-site slug.
  "lyndon-b-johnson-state-park-and-historic-site",
  "lyndon-b-johnson-state-park-state-historic-site",
  "monument-hill-kreische-brewery-state-historic-site",
  "museum-south-texas-history-edinburg", // Same Edinburg museum as the stronger museum-of- authority guide
  "palo-duro-canyon",
  "porretto-beach",
  // New source-backed guide; hold search promotion and primary recommendations pending independent authority/photo/live review.
  "north-packery-beach",
  // Official tourism lists the museum but current operating hours and admission remain unverified.
  "wilbarger-county-historical-museum-vernon",
  "port-isabel-lighthouse-state-park",
  "ray-roberts-lake-isle-du-bois-unit",
  "ray-roberts-lake-isle-du-bois-unit-state-park",
  "ray-roberts-lake-johnson-branch-unit",
  "ray-roberts-lake-johnson-branch-unit-state-park",
  "ray-roberts-lake-jordon-unit-state-park",
  "san-jacinto-monument-state-historic-site",
  "san-marcos-springs-spring-lake",
  // The short URL is the sole published public canonical for this TPWD park.
  // The longer historic-site source slug is an import/curation alias only.
  "seminole-canyon-state-park-and-historic-site",
  "seminole-canyon-state-park-state-historic-site",
  "sheldon-lake-state-park-environmental-learning-center",
  "world-birding-center-bentsen-rio-grande-valley-state-park",
  "world-birding-center-estero-llano-grande-state-park",
  "world-birding-center-resaca-de-la-palma-state-park",
]);

export function isCurrentlyVisitableDestination(destination: Destination): boolean {
  // An announced future opening is not an already-open Trip Planner stop.
  // The public day-use gate switches automatically on the official opening day.
  if (destination.slug === KRONKOSKY_SLUG) return Date.now() >= KRONKOSKY_DAY_USE_OPEN_AT;
  return !UNAVAILABLE_DESTINATION_SLUGS.has(destination.slug);
}

/** A confirmed, substantive pre-opening visitor guide can be indexed without
 * misrepresenting an unopened park as a currently visitable destination. */
export function isEditoriallyIndexablePreopeningDestination(destination: Destination): boolean {
  return destination.slug === KRONKOSKY_SLUG &&
    Boolean(destination.sourceCheckedAt && destination.sourceCheckedAt >= "2026-11-18");
}

export function isPrimaryTripPlannerDestination(destination: Destination): boolean {
  return isCurrentlyVisitableDestination(destination) && !NON_PRIMARY_TRIP_PLANNER_SLUGS.has(destination.slug);
}

export function filterCurrentlyVisitableDestinations(destinations: Destination[]): Destination[] {
  return destinations.filter(isPrimaryTripPlannerDestination);
}

export function unavailableDestinationSlugs(): string[] {
  return [...UNAVAILABLE_DESTINATION_SLUGS].filter((slug) =>
    slug !== KRONKOSKY_SLUG || Date.now() < KRONKOSKY_DAY_USE_OPEN_AT);

}

export function nonPrimaryTripPlannerSlugs(): string[] {
  return [...NON_PRIMARY_TRIP_PLANNER_SLUGS];
}
