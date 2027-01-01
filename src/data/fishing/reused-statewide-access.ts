import officialAccessWitnesses from "../../../scripts/ci/fishing-access-source-witnesses.json";
import type { ShowcaseLakePrototype } from "./showcase-lakes-prototype";
import { classifySourceReviewedAccessKind } from "./access-kind";
import type { FishingAccessPoint, FishingSource } from "./types";

/**
 * Reuse the already published, manually TPWD-reviewed access dossiers within
 * TexasDefined's statewide lake authority network. Never publish a generic
 * fabricated "public access inventory" placeholder as a facility.
 *
 * These source-linked visitor records do not imply today's opening status.
 */
const normalizeName = (name: string) => name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]/g, "");
const slugify = (name: string) => name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const sourceWitnesses = officialAccessWitnesses as Record<string, Record<string, { name: string; url?: string; readerUrl?: string; sourceCheckedAt?: string }>>;
function alternateFacilitySource(url: string, recordSlug: string, checkedAt: string): FishingSource {
  const host = new URL(url).hostname;
  const agencies: Record<string, { name: string; sourceType: FishingSource["sourceType"] }> = {
    "tpwd.texas.gov": { name: "Texas Parks and Wildlife Department — facility source", sourceType: "state" },
    "www.swf-wc.usace.army.mil": { name: "U.S. Army Corps of Engineers — Belton Lake facility source", sourceType: "federal" },
    "weatherfordtx.gov": { name: "City of Weatherford — boardwalk access", sourceType: "local" },
    "www.sweetwatertx.gov": { name: "City of Sweetwater — public recreation access", sourceType: "local" },
  };
  const agency = agencies[host];
  if (!agency) throw new Error("Unrecognized reviewed fishing facility source: " + host);
  return { id: `reviewed-statewide-access-${recordSlug}-official`, url, checkedAt, ...agency };
}

export function deriveReviewedStatewideAccessPoints(
  prototypes: ShowcaseLakePrototype[],
  existingAccessPoints: FishingAccessPoint[],
): FishingAccessPoint[] {
  const present = new Set(existingAccessPoints.flatMap((point) =>
    point.lakeIds.map((lakeId) => `${lakeId}:${normalizeName(point.name)}`),
  ));
  const seededLakes = new Set(existingAccessPoints.flatMap((point) => point.lakeIds));
  const output: FishingAccessPoint[] = [];
  for (const lake of prototypes) {
    // A newly source-checked, fully enumerated lake inventory takes precedence
    // over earlier authority notes; do not duplicate the same ramp under aliases.
    if (seededLakes.has(lake.slug)) continue;
    // Only the explicit source-reviewed access dossiers, never synthesized
    // generic lake-level access sentences or assumed facilities.
    if (!lake.accessReviewedAt || !lake.sources.tpwdAccess?.url.startsWith("https://tpwd.texas.gov/")) continue;
    const source: FishingSource = {
      id: `reviewed-statewide-access-${lake.slug}`,
      name: lake.sources.tpwdAccess.label,
      url: lake.sources.tpwdAccess.url,
      checkedAt: lake.accessReviewedAt,
      sourceType: "state",
    };
    for (const facility of lake.access) {
      const name = facility.name?.trim();
      if (!name || name.toLowerCase().includes("public access inventory")) continue;
      const key = `${lake.slug}:${normalizeName(name)}`;
      if (present.has(key)) continue;
      present.add(key);

      const kind = classifySourceReviewedAccessKind(facility);
      const slug = `${lake.slug}-${slugify(name)}`;
      const witness = sourceWitnesses[lake.slug]?.[name];
      const sourceUrl = witness?.readerUrl ?? witness?.url;
      // The facility-level primary source owns its actual identity. The TPWD
      // lake access index remains a secondary contextual source where different.
      // Preserve the original completed dossier date; monitor reachability does
      // not certify today's launch, access, or pricing.
      const primarySource = sourceUrl && sourceUrl !== source.url ? alternateFacilitySource(sourceUrl, slug, witness?.sourceCheckedAt ?? lake.accessReviewedAt) : source;
      const record = {
        id: `statewide-source-access-${slug}`,
        brandId: "texasdefined" as const,
        slug,
        status: "published" as const,
        verifiedAt: lake.accessReviewedAt,
        sources: primarySource === source ? [source] : [primarySource, source],
        name,
        lakeIds: [lake.slug],
        description: `${facility.launch} ${primarySource === source ? "Operator listed by TPWD" : "Reviewed operator"}: ${facility.operator}. Source-listed fee terms: ${facility.fee}.`,
      };
      if (kind === "marina") output.push({ ...record, kind: "marina", amenities: undefined });
      else if (kind === "boat-ramp") output.push({ ...record, kind: "boat-ramp", launchNotes: `Original reviewed access notice: ${facility.availability}. Check lake elevation, gates, current fees and ramp availability with the operator.` });
      else output.push({ ...record, kind, accessNotes: `Source notice: ${facility.availability}. Check official conditions before traveling.` });
    }
  }
  return output;
}
