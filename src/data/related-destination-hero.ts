import { exploreHeroMap } from "./explore-hero-map";

/**
 * Structured data must never advertise a generic placeholder as an attraction's
 * photograph. If a relationship snapshot is stale, prefer the already-licensed,
 * exact-slug Explore photo inventory; otherwise omit the optional image field.
 */
export function relatedDestinationHeroSrc(slug: string, currentSrc: string | null | undefined): string | null {
  const existing = currentSrc?.trim() ?? "";
  if (existing && !/placeholder/i.test(existing)) return existing;

  const exactHero = exploreHeroMap[slug]?.src ?? "";
  return exactHero && !/placeholder/i.test(exactHero) ? exactHero : null;
}

// These two external thumbnails failed the Downtown Bryan browser image check.
// The linked place guides remain available; only this relationship view uses text cards.
export function omitBryanRelatedThumbnail(owner: string, src: string): boolean {
  if (owner !== "downtown-bryan-historic-district") return false;
  try {
    const url = new URL(src, "https://texasdefined.com");
    const remote = url.origin === "https://texasdefined.com" && url.pathname === "/media/remote" ? url.searchParams.get("url") : src;
    if (!remote) return false;
    const commons = new URL(remote);
    return commons.origin === "https://commons.wikimedia.org" && [
      "/wiki/Special:Redirect/file/Brazos valley museum of natural history.jpg",
      "/wiki/Special:Redirect/file/Port_Isabel_Texas_Lighthouse.jpg",
    ].includes(decodeURIComponent(commons.pathname));
  } catch {
    return false;
  }
}
