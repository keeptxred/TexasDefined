import { mountBonnellAuthority } from "./mount-bonnell-authority";
import { ownerReviewedAustinDestinations } from "./owner-reviewed-austin-authorities";
import { isSeoReadyDestination } from "./destination-audit";
import type { Destination } from "./types";

/** Exact owner-approved records only. Never promote a candidate or bypass readiness. */
export function getReviewedAustinDestination(slug: string): Destination | undefined {
  const destination = [mountBonnellAuthority, ...ownerReviewedAustinDestinations].find((record) => record.slug === slug);
  return destination && isSeoReadyDestination(destination) ? destination : undefined;
}
