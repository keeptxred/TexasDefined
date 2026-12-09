// The reviewed Palestine city guide has specific museum recommendations in its
// own source-linked editorial. The statewide museum authority network currently
// has neither a Palestine dossier nor an open Palestine/Anderson entry.
// Keep the heavyweight unrelated dataset out of this page's initial hydration.
// The protected regression test fails if the registry later adds local coverage.
export const PALESTINE_WITHOUT_MUSEUM_NETWORK = "palestine";

// CountyCityMuseums also displays closed reference guides. Its separately
// checked empty cases must therefore include every entry, not only open ones.
export function isReviewedEmptyCountyCityMuseumNetwork(kind: string, slug: string) {
  return (kind === "county" && slug === "anderson") || (kind === "city" && slug === "palestine");
}
