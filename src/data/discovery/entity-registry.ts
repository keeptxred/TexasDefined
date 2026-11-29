/**
 * TexasDefined's canonical attraction, experience and event identity contract.
 *
 * Viator/Ticketmaster are DISCOVERY and BOOKING sources, never owners of the
 * editorial identity or proof of a scheduled public event. In particular, do
 * not index Viator-unique attraction content or auto-create indexable pages.
 */
export type DiscoveryKind = "attraction" | "annual-event" | "scheduled-event" | "recurring-experience";
export type DiscoveryProvider = "texasdefined" | "official-organizer" | "viator" | "ticketmaster" | "tpwd" | "tourism-board" | "venue";
export type EvidencePurpose = "identity" | "location" | "schedule" | "admission" | "booking" | "editorial";
export type DiscoveryReviewStatus = "candidate" | "verified" | "awaiting-owner-review" | "approved" | "published" | "retired";

/** Approval applies to publishing a *new* indexable supplier-discovered guide.
 * It is independent of official-source fact verification and provider matches.
 * The GitHub issue/review must contain the owner's explicit decision, not a
 * bot-generated review invitation. */
export interface EditorialOwnerApproval {
  batchId: string;
  approvedBy: "editorial-owner";
  approvedAt: string;
  decision: "approved";
  reviewUrl: string;
}

export interface DiscoveryEvidence {
  provider: DiscoveryProvider;
  purpose: EvidencePurpose;
  url: string;
  checkedAt: string; // YYYY-MM-DD from a real check, never inferred from build time
  /** Viator/Ticketmaster supplier links alone cannot verify event occurrence. */
  official: boolean;
}

export interface DiscoveryOccurrence {
  startDate: string; // YYYY-MM-DD, local event day
  endDate?: string;
  /** Organizer-confirmed, not inferred from last year's event. */
  sourceUrl: string;
  verifiedAt: string;
  status: "confirmed" | "postponed" | "cancelled";
  /** Optional actual ISO date-times with an explicit venue offset. */
  startsAt?: string;
  endsAt?: string;
}

export interface DiscoveryBookingOffer {
  provider: "viator" | "ticketmaster" | "official-venue" | "other-affiliate";
  providerProductId?: string;
  url: string;
  /** Which canonical experience/event this offers access to, if confirmed. */
  relationship: "admission" | "related-tour" | "nearby-experience";
  affiliate: boolean;
  lastVerifiedAt: string;
}

/** Recorded evidence of a completed entity and search-intent review. A
 * format-valid reference is not itself proof; the protected ledger and
 * editorial review are responsible for inspecting the actual evidence. */
export interface DiscoveryDuplicateReview {
  canonicalPath: string;
  checkedAt: string;
  evidenceUrl: string;
  decision: "new-canonical" | "reuse-existing" | "hold";
  checks: Record<"repositoryCatalog" | "remoteCatalog" | "articleAndLodgingInventory" | "redirectHistory" | "productionRoutes" | "productionSitemaps" | "intentOverlap", "reviewed" | "unavailable">;
}
export interface DiscoveryEntity {
  id: string; // stable TexasDefined-owned ID, not Viator productCode
  kind: DiscoveryKind;
  name: string;
  city: string;
  countySlug?: string;
  canonicalPath?: string; // only an existing, quality-reviewed TexasDefined route
  status: DiscoveryReviewStatus;
  evidence: readonly DiscoveryEvidence[];
  offers: readonly DiscoveryBookingOffer[];
  occurrences?: readonly DiscoveryOccurrence[];
  /** No automatic publication for supplier-derived entities. */
  editorialOriginal: boolean;
  /** Human/authority reviewed; independent of a supplier's star rating. */
  qualityApproved: boolean;
  providerRefs?: Partial<Record<DiscoveryProvider, string>>;
  /** No supplier-discovered new page can publish without owner's decision. */
  discoveryOrigin?: "independent-editorial" | "supplier-candidate";
  ownerApproval?: EditorialOwnerApproval;
  duplicateReview?: DiscoveryDuplicateReview;
}

export interface SourceCandidate {
  provider: DiscoveryProvider;
  providerId: string;
  name: string;
  city: string;
  countySlug?: string;
}

function normalize(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}
function normalizedCity(value: string) { return normalize(value).replace(/ texas$/, ""); }
function isoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T12:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
function trustedHttpUrl(input: string) {
  try { const u = new URL(input); return u.protocol === "https:" && !u.username && !u.password; }
  catch { return false; }
}

/** Distinguish provider duplicates from similar but different public places. */
export function matchSourceCandidate(candidate: SourceCandidate, entities: readonly DiscoveryEntity[]) {
  const byProviderId = entities.filter((item) => item.providerRefs?.[candidate.provider] === candidate.providerId);
  if (byProviderId.length === 1) return { outcome: "matched" as const, entity: byProviderId[0], reason: "provider-id" as const };
  if (byProviderId.length > 1) return { outcome: "review" as const, reason: "duplicate-provider-id" as const };
  const sameNameAndCity = entities.filter((item) =>
    normalize(item.name) === normalize(candidate.name) &&
    normalizedCity(item.city) === normalizedCity(candidate.city));
  if (sameNameAndCity.length === 1) {
    const item = sameNameAndCity[0];
    if (candidate.countySlug && item.countySlug && candidate.countySlug !== item.countySlug) {
      return { outcome: "review" as const, reason: "county-conflict" as const };
    }
    return { outcome: "review" as const, reason: "name-and-city-candidate" as const, suggestedEntity: item };
  }
  return { outcome: "review" as const, reason: sameNameAndCity.length ? "ambiguous-name" as const : "new-candidate" as const };
}

/** Strictly validate a *recorded* approval. Requires manual verification that
 * the linked decision actually came from the owner: URLs alone are not proof. */
export function hasRecordedOwnerApproval(approval: EditorialOwnerApproval | undefined): boolean {
  if (!approval || approval.decision !== "approved" || approval.approvedBy !== "editorial-owner" ||
      !/^[a-z0-9][a-z0-9-]{3,100}$/i.test(approval.batchId) || !isoDate(approval.approvedAt)) return false;
  try {
    const url = new URL(approval.reviewUrl);
    const [owner, repository, category, recordId, ...extra] = url.pathname.split("/").filter(Boolean);
    const source = category === "issues" && recordId === "6380" &&
      /^#issuecomment-\d+$/.test(url.hash);
    const prReview = category === "pull" && /^\d+$/.test(recordId ?? "") &&
      /^#pullrequestreview-\d+$/.test(url.hash);
    return url.protocol === "https:" && url.hostname === "github.com" &&
      Boolean(owner) && repository === "TexasDefined" &&
      extra.length === 0 && (source || prReview);
  } catch {
    return false;
  }
}

export function hasClearedDuplicateReview(review: DiscoveryDuplicateReview | undefined, canonicalPath: string | undefined): boolean {
  if (!review || !canonicalPath || review.canonicalPath !== canonicalPath ||
      !["new-canonical", "reuse-existing"].includes(review.decision) || !isoDate(review.checkedAt)) return false;
  const required = ["repositoryCatalog", "remoteCatalog", "articleAndLodgingInventory", "redirectHistory", "productionRoutes", "productionSitemaps", "intentOverlap"] as const;
  if (!required.every(key => review.checks?.[key] === "reviewed")) return false;
  try {
    const url = new URL(review.evidenceUrl);
    const [owner, repository, kind, id, extra, ...rest] = url.pathname.split("/").filter(Boolean);
    // Repository ownership is verified in the protected evidence ledger.
    // Runtime only validates reference shape, consistent with owner approval.
    return url.protocol === "https:" && url.hostname === "github.com" && !url.username && !url.password &&
      Boolean(owner) && repository === "TexasDefined" &&
      ((kind === "actions" && id === "runs" && /^\d+$/.test(extra ?? "") && rest.length === 0) ||
       (kind === "issues" && id === "6380" && !extra && rest.length === 0 && /^#issuecomment-\d+$/.test(url.hash)));
  } catch { return false; }
}

/** Indexability cannot be earned merely by a valid affiliate link. */
export function mayIndexDiscoveryEntity(entity: DiscoveryEntity) {
  if (entity.status !== "published" || !entity.qualityApproved || !entity.editorialOriginal ||
      !entity.canonicalPath?.startsWith("/") || entity.canonicalPath.startsWith("//")) return false;
  if (!entity.evidence.some((e) =>
    (e.official || e.provider === "texasdefined") && e.purpose === "editorial" &&
    isoDate(e.checkedAt) && trustedHttpUrl(e.url))) return false;
  // Previously published legacy entities without a discovery origin retain their existing contract.
  // Every explicitly classified discovery origin must carry completed duplicate review.
  if (entity.discoveryOrigin && !hasClearedDuplicateReview(entity.duplicateReview, entity.canonicalPath)) return false;
  if (entity.discoveryOrigin === "supplier-candidate") {
    if (!hasRecordedOwnerApproval(entity.ownerApproval)) return false;
    if (!entity.evidence.some((e) => e.official && e.provider !== "viator" &&
        e.purpose === "identity" && isoDate(e.checkedAt) && trustedHttpUrl(e.url))) return false;
    if (!entity.evidence.some((e) => e.official && e.provider !== "viator" &&
        e.purpose === "location" && isoDate(e.checkedAt) && trustedHttpUrl(e.url))) return false;
  }
  // A reviewed evergreen annual-event guide remains indexable while the next
  // edition's dates are unannounced. Never infer occurrence or Event schema.
  return true;
}

/** Only official schedule evidence can update a recurring event's dates. */
export function verifiedCalendarOccurrences(entity: DiscoveryEntity, todayIso: string) {
  if (!isoDate(todayIso)) throw Error("Invalid calendar date");
  return (entity.occurrences ?? []).filter((o) => o.status === "confirmed" &&
    isoDate(o.startDate) && isoDate(o.endDate ?? o.startDate) &&
    (o.endDate ?? o.startDate) >= todayIso && (o.endDate ?? o.startDate) >= o.startDate &&
    isoDate(o.verifiedAt) && trustedHttpUrl(o.sourceUrl));
}

export function reconcileConfirmedOccurrence(
  entity: DiscoveryEntity,
  occurrence: DiscoveryOccurrence,
  evidence: DiscoveryEvidence,
): DiscoveryEntity {
  if (!["annual-event", "scheduled-event"].includes(entity.kind)) throw Error("Not an event");
  if (evidence.purpose !== "schedule" || !evidence.official || evidence.url !== occurrence.sourceUrl ||
      evidence.checkedAt !== occurrence.verifiedAt ||
      !trustedHttpUrl(evidence.url) || !isoDate(evidence.checkedAt) ||
      !isoDate(occurrence.startDate) || !isoDate(occurrence.endDate ?? occurrence.startDate) ||
      (occurrence.endDate ?? occurrence.startDate) < occurrence.startDate) throw Error("Unverified event occurrence");
  const occurrences = (entity.occurrences ?? []).filter((o) => o.startDate !== occurrence.startDate);
  return { ...entity, occurrences: [...occurrences, occurrence].sort((a, b) => a.startDate.localeCompare(b.startDate)), evidence: [...entity.evidence, evidence] };
}

/** One booking supplier may offer many products, but identical products appear once. */
export function deduplicateBookingOffers(offers: readonly DiscoveryBookingOffer[]) {
  const seen = new Set<string>();
  return offers.filter((offer) => {
    if (!trustedHttpUrl(offer.url) || !isoDate(offer.lastVerifiedAt)) return false;
    const key = `${offer.provider}:${offer.providerProductId || offer.url}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
