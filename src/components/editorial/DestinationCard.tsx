import { formatEditorialReviewDate } from "@/lib/editorial-review-date";
import { Link } from "@tanstack/react-router";

import caddoLake from "@/assets/caddo-lake.jpg";
import { isDestinationPhotoPlaceholder } from "@/data/explore-hero-reconciliation";
import type { Destination } from "@/data/types";
import { showSeasonDecision } from "@/data/destination-editorial-relevance";
import { recoverOrHideImage } from "@/lib/image-fallback";
import { localCommonsHeroAttribution } from "@/lib/commons-hero-attribution";
import { canonicalDestinationSlug } from "@/lib/legacy-editorial-redirects";
import { cn } from "@/lib/utils";

type DestinationCardDestination = Pick<Destination, "slug" | "name" | "summary" | "nearestTown" | "county" | "hero" | "bestSeason" | "highlights" | "sourceCheckedAt">;

function countyLabel(value?: string) {
  if (!value) return undefined;
  return /\bcount(?:y|ies)\b/i.test(value) ? value : `${value} County`;
}

function locationLabel(destination: DestinationCardDestination, regionLabel?: string) {
  return [destination.nearestTown, countyLabel(destination.county), regionLabel]
    .filter(Boolean)
    .filter((value, index, values) => values.indexOf(value) === index)
    .join(" · ");
}

function checkedLabel(value?: string) {
  const label = formatEditorialReviewDate(value, false);
  return label ? `Updated ${label}` : undefined;
}

function cardHighlights(destination: DestinationCardDestination) {
  return destination.highlights
    .map((item) => item.trim())
    .filter((item) => /[\p{L}\p{N}]/u.test(item))
    .slice(0, 3);
}

const caddoAlt = "Cypress trees draped in Spanish moss at Caddo Lake in East Texas";
const destinationCardImageFallbacks: Record<string, { src: string; alt: string }> = {
  "caddo-lake-national-wildlife-refuge": { src: caddoLake, alt: caddoAlt },
};

function cardHero(destination: DestinationCardDestination) {
  return destination.slug === "caddo-lake"
    ? { src: caddoLake, alt: caddoAlt, width: 1600, height: 1067 }
    : destination.hero;
}

function hasEditorialImage(destination: DestinationCardDestination) {
  return !isDestinationPhotoPlaceholder(cardHero(destination).src);
}

function DestinationImage({ destination, eager, overlay }: { destination: DestinationCardDestination; eager: boolean; overlay: boolean }) {
  const hero = cardHero(destination);
  if (isDestinationPhotoPlaceholder(hero.src)) return null;

  return <div data-image-frame className={cn(overlay ? "aspect-[4/5]" : "aspect-[3/2]", "relative w-full overflow-hidden bg-muted")}>
    <img src={hero.src} alt={hero.alt || `${destination.name}, Texas`} width={hero.width || 1600} height={hero.height || 1067} sizes={overlay ? "(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw" : "(min-width: 1024px) 30vw, (min-width: 640px) 48vw, 100vw"} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" className="absolute inset-0 h-full w-full object-cover" onError={(event) => recoverOrHideImage(event.currentTarget, destinationCardImageFallbacks[destination.slug])} />
  </div>;
}

export function DestinationCard({ destination, regionLabel, tone = "light", eager = false, className, allowOwnerLicensedPhoto = false, reserveImageSpace = false }: { destination: DestinationCardDestination; regionLabel?: string; tone?: "light" | "overlay"; eager?: boolean; className?: string; allowOwnerLicensedPhoto?: boolean; reserveImageSpace?: boolean }) {
  const location = locationLabel(destination, regionLabel); const sourceChecked = checkedLabel(destination.sourceCheckedAt); const highlights = cardHighlights(destination);
  const linkSlug = canonicalDestinationSlug(destination.slug);
  const licensedOlivePhoto = destination.slug === "texas-hill-country-olive-co"
    && cardHero(destination).src === "/images/destinations/texas-hill-country-olive-co-bistro.webp";
  // Restricted photo license: only an explicitly allowed editorial itinerary
  // may display the owner image. Other generic directories render text only.
  const hasImage = hasEditorialImage(destination) && (!licensedOlivePhoto || allowOwnerLicensedPhoto);
  const showOwnerCredit = licensedOlivePhoto && hasImage;
  const hero = cardHero(destination);
  const localCommonsCredit = hasImage ? localCommonsHeroAttribution(hero.src, destination.hero.credit) : null;
  const localCredit = localCommonsCredit && <p className="mt-1 text-xs text-muted-foreground">Photo: <a href={localCommonsCredit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary">{destination.hero.credit}</a>{localCommonsCredit.licenseUrl && <> · <a href={localCommonsCredit.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary">License</a></>}</p>;
  // The owner permits this exact-property photograph only with linked credit.
  // Keep the attribution outside the card Link so interactive anchors do not nest.
  if (tone === "overlay" && (showOwnerCredit || localCommonsCredit)) return <div className={className}>
    <Link to="/destination/$slug" params={{ slug: linkSlug }} className="group relative block min-h-[22rem] overflow-hidden bg-muted">
      <DestinationImage destination={destination} eager={eager} overlay />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 text-ink-foreground sm:p-7">
        {location && <p className="eyebrow line-clamp-2 opacity-75">{location}</p>}
        <h3 className="mt-2 line-clamp-2 font-display text-[2rem] leading-[1.02]">{destination.name}</h3>
        <p className="mt-3 line-clamp-2 max-w-md text-sm leading-6 opacity-85">{destination.summary}</p>
        <span className="eyebrow mt-5 inline-flex items-center gap-2 border-b border-ink-foreground/70 pb-1">Explore this place <span aria-hidden="true">→</span></span>
      </div>
    </Link>
    {showOwnerCredit ? <p className="mt-1 text-xs text-muted-foreground">Photo: <a href="https://texashillcountryoliveco.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary">Texas Hill Country Olive Co.</a></p> : localCredit}
  </div>;
  if (tone === "overlay") return <Link to="/destination/$slug" params={{ slug: linkSlug }} className={cn("group relative block min-h-[22rem] overflow-hidden", hasImage ? "bg-muted" : "bg-ink", className)}>{hasImage && <DestinationImage destination={destination} eager={eager} overlay />}<div className={cn("absolute inset-0", hasImage ? "bg-gradient-to-t from-ink/95 via-ink/40 to-transparent" : "bg-ink")} /><div className="absolute inset-x-0 bottom-0 p-6 text-ink-foreground sm:p-7">{location && <p className="eyebrow line-clamp-2 opacity-75">{location}</p>}<h3 className="mt-2 line-clamp-2 font-display text-[2rem] leading-[1.02]">{destination.name}</h3><p className="mt-3 line-clamp-2 max-w-md text-sm leading-6 opacity-85">{destination.summary}</p><span className="eyebrow mt-5 inline-flex items-center gap-2 border-b border-ink-foreground/70 pb-1">Explore this place <span aria-hidden="true">→</span></span></div></Link>;
  return <article className={cn("group", reserveImageSpace && "flex h-full flex-col border border-border bg-background", className)}>{hasImage ? <Link to="/destination/$slug" params={{ slug: linkSlug }} className="block overflow-hidden bg-muted" tabIndex={-1} aria-hidden><DestinationImage destination={destination} eager={eager} overlay={false} /></Link> : reserveImageSpace ? <div className="flex aspect-[3/2] w-full flex-col items-center justify-center gap-2 border-b border-border bg-surface px-6 text-center"><span className="font-display text-2xl leading-tight text-foreground/75">{destination.name}</span><span className="text-xs uppercase tracking-wide text-muted-foreground">No verified site photograph</span></div> : null}{showOwnerCredit && <p className="mt-1 text-xs text-muted-foreground">Photo: <a href="https://texashillcountryoliveco.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-primary">Texas Hill Country Olive Co.</a></p>}{localCredit}<div className={cn("border-t border-border/70 pt-4", reserveImageSpace && "flex flex-1 flex-col px-5 pb-6", !hasImage && !reserveImageSpace && "border-t-0 pt-0")}>{location && <p className="eyebrow text-primary">{location}</p>}<h3 className="mt-2 font-display text-[1.8rem] leading-[1.05]"><Link to="/destination/$slug" params={{ slug: linkSlug }} className="transition-colors hover:text-primary">{destination.name}</Link></h3><p className="mt-3 text-[0.95rem] leading-6 text-muted-foreground">{destination.summary}</p>{(showSeasonDecision(destination) || sourceChecked) && <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs uppercase tracking-[0.08em] text-muted-foreground">{showSeasonDecision(destination) && <span>Best season: {destination.bestSeason}</span>}{sourceChecked && <span>{sourceChecked}</span>}</div>}{highlights.length > 0 && <ul className="mt-4 flex flex-wrap gap-x-3 gap-y-2" aria-label={`${destination.name} highlights`}>{highlights.map((highlight) => <li key={highlight} className="text-xs text-foreground/75 after:ml-3 after:text-border after:content-['•'] last:after:hidden">{highlight}</li>)}</ul>}<Link to="/destination/$slug" params={{ slug: linkSlug }} className={cn("eyebrow mt-5 inline-flex items-center gap-2 self-start border-b border-primary pb-1 text-primary", reserveImageSpace && "mt-auto pt-5")}>Explore this place <span aria-hidden="true">→</span></Link></div></article>;
}
