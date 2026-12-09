import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getDestinationPlannerLinks } from "@/data/destination-planner-links.functions";
import { isTexasStateParkDestination } from "@/data/state-park-authority";
import { BookingCarRentalCard } from "@/components/monetization/BookingCarRentalCard";
import { DestinationAuthoritySections } from "@/components/editorial/DestinationAuthoritySections";
import type { Destination } from "@/data/types";
import experienceOffers from "@/data/authority/experience-offers.json";

type DestinationEditorialLink = Awaited<ReturnType<typeof getDestinationPlannerLinks>>[number];
type Props = { destination: Destination; approvedPlannerLinks?: DestinationEditorialLink[] };
function destinationPlannerLinksQuery(destination: Destination) {
  const data = { slug: destination.slug, nearestTown: destination.nearestTown, county: destination.county,
    coordinates: destination.coordinates, region: destination.region };
  return queryOptions({
    queryKey: ["destination-planner-links", destination.brandId, data],
    queryFn: () => getDestinationPlannerLinks({ data }),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
}
const StateParkVisitorEssentials = lazy(() =>
  import("./StateParkVisitorEssentials").then((module) => ({ default: module.StateParkVisitorEssentials })),
);
const VerifiedExperienceOffers = lazy(() =>
  import("./VerifiedExperienceOffers").then((module) => ({ default: module.VerifiedExperienceOffers })),
);
// Derive availability of the reusable offer projection from the canonical registry.
// Adding source-backed offerings does not require a second hardcoded destination list.
const destinationOfferSlugs = new Set(experienceOffers.map((offer) => offer.destinationSlug));

// A reference to an airport, highway or nearby town is not a reason to
// advertise a rental car on an individual museum or local attraction.
const drivingIntentPattern = /\b(?:drive|driving|road trip|highway|scenic route|route)\b/i;

export function DestinationVisitPlanner({ destination, approvedPlannerLinks }: Props) {
  const deferredStaySlot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const slot = deferredStaySlot.current;
    if (!slot) return;
    // This optional, after-research panel must not compete with the first
    // visitor facts or mutate a still-hydrating lazy planner.
    slot.dataset.tdStaySlotReady = "1";
    window.dispatchEvent(new Event("texasdefined:deferred-stay-ready"));
    return () => { delete slot.dataset.tdStaySlotReady; };
  }, [destination.slug]);
  const showRentalCarOption = destination.category === "road-trips"
    && drivingIntentPattern.test([destination.summary, destination.entryNote, ...destination.highlights].join(" "));

  return (
    <>
      {/* Fort McKavett and Van already have a single contextual lodging slot
          on their dedicated route, rather than down in this planner. */}
      {destination.slug !== "van-area-oil-and-historical-museum" && destination.slug !== "fort-mckavett" && destination.slug !== "mount-bonnell" && (
        <div role="group" data-stay-nearby-slot aria-label={`Places to stay near ${destination.name}`} />
      )}
      {isTexasStateParkDestination(destination) ? (
        <Suspense fallback={null}><StateParkVisitorEssentials destination={destination} /></Suspense>
      ) : null}
      {destinationOfferSlugs.has(destination.slug) ? (
        <Suspense fallback={null}><VerifiedExperienceOffers destination={destination} /></Suspense>
      ) : null}
      {showRentalCarOption ? (
        <BookingCarRentalCard
          className="my-10"
          placement="destination-visit-planner"
          title={`Planning a drive around ${destination.name}?`}
        />
      ) : null}
      {destination.slug !== "moody-gardens" ? <DestinationAuthoritySections destination={destination} /> : null}
      {approvedPlannerLinks !== undefined ? (
        <DestinationPlannerEditorialLinks destination={destination} editorialLinks={approvedPlannerLinks} />
      ) : (
        <Suspense fallback={null}><DeferredDestinationPlannerEditorialLinks destination={destination} /></Suspense>
      )}
      {destination.slug === "mount-bonnell" && <div role="group" data-stay-nearby-slot data-stay-nearby-deferred ref={deferredStaySlot} style={{ minHeight: 1 }} aria-label="Optional places to stay near Mount Bonnell" />}
    </>
  );
}

function DeferredDestinationPlannerEditorialLinks({ destination }: Props) {
  const { data: editorialLinks } = useSuspenseQuery(destinationPlannerLinksQuery(destination));
  return <DestinationPlannerEditorialLinks destination={destination} editorialLinks={editorialLinks} />;
}

function DestinationPlannerEditorialLinks({ destination, editorialLinks }: { destination: Destination; editorialLinks: DestinationEditorialLink[] }) {
  return editorialLinks.length ? (
    <nav aria-label={`Related editorial guides for ${destination.name}`} className="mt-10 border-t border-border pt-7">
      <p className="eyebrow text-primary">Useful nearby reading</p>
      <h2 className="mt-3 font-display text-2xl">Plan your next stop</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {editorialLinks.map((item) => (
          <Link key={item.href} to={item.href} className="group border-t border-border pt-4">
            <strong className="block font-display text-xl group-hover:text-primary">{item.label}</strong>
            <span className="mt-2 block text-sm leading-6 text-muted-foreground">{item.description}</span>
          </Link>
        ))}
      </div>
    </nav>
  ) : null;
}
