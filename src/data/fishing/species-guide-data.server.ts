import { texasDefinedBrand } from "@/brand/texasdefined";
import { buildMeta, canonicalLink } from "@/lib/seo";

import { fishingPlatform, fishingScope } from "./index";
import { isFishingCurrentlyClosed } from "./operational-closures";
import { getFishingFishImage } from "./image-library";
import { FISH_AUTHORITY_NOTES, FISH_AUTHORITY_SOURCES, fishAuthorityEditorialDate, fishAuthoritySourceCheckedAt } from "./species-authority-notes";
import { fishSpeciesFamilies } from "./species-catalog";
import { fishIdentification, FISH_IDENTIFICATION_EDITORIAL_UPDATED_AT } from "./species-identification";
import {
  fishingFoundationAnchor,
  isCompleteFishingLakeSlug,
  isCompleteFishingSpeciesSlug,
  type CompleteFishingSpeciesSlug,
} from "./slugs";
import {
  FISHING_SPECIES_DIRECTORY_PATH,
  FISHING_SPECIES_VERIFIED_AT,
  fishingSpeciesCanonicalPath,
} from "./species-routing";
import {
  PUBLISHED_FISHING_TECHNIQUE_SLUGS,
  fishingTechniqueCanonicalPath,
} from "./technique-routing";

const origin = `https://${texasDefinedBrand.identity.domain}`;
const seasonOrder = new Map(["spring", "summer", "fall", "winter", "year-round"].map((season, index) => [season, index]));

type SpeciesProfileHeadEntry = Awaited<ReturnType<typeof buildSpeciesProfileEntry>>;

function uniqueByUrl<T extends { url: string }>(rows: T[]) {
  return [...new Map(rows.map((row) => [row.url, row])).values()];
}

function titleCase(value: string) {
  return value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

function buildFishingSpeciesProfileHead(entry: NonNullable<SpeciesProfileHeadEntry>) {
  const { species, canonicalPath, lakes, sources } = entry;
  const url = `${origin}${canonicalPath}`;
  const speciesImage = getFishingFishImage(species.slug);
  const note = FISH_AUTHORITY_NOTES[species.slug];
  const title = note?.title ?? `${species.commonName} Fishing in Texas`;
  const description = note?.description ?? species.summary;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": url,
        url,
        name: title,
        description,
        dateModified: note ? fishAuthorityEditorialDate(species.slug) : fishIdentification[species.slug] ? FISH_IDENTIFICATION_EDITORIAL_UPDATED_AT : FISHING_SPECIES_VERIFIED_AT,
        isPartOf: { "@id": `${origin}/#website` },
        mainEntity: { "@id": `${url}#species` },
        citation: sources.map((source) => source.url),
        ...(speciesImage ? { image: speciesImage.src } : {}),
      },
      {
        "@type": "Thing",
        "@id": `${url}#species`,
        name: species.commonName,
        alternateName: species.aliases,
        description: species.summary,
        ...(fishIdentification[species.slug]?.sourceUrl ? { sameAs: fishIdentification[species.slug].sourceUrl } : {}),
        ...(speciesImage ? { image: speciesImage.src } : {}),
      },
      ...(lakes.length ? [{
        "@type": "ItemList",
        "@id": `${url}#complete-lakes`,
        numberOfItems: lakes.length,
        itemListElement: lakes.map((row, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: `${species.commonName} — ${row.lake.name}`,
          url: `${origin}${row.href}`,
        })),
      }] : []),
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumbs`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Front page", item: origin },
          { "@type": "ListItem", position: 2, name: "Fishing", item: `${origin}/fishing` },
          { "@type": "ListItem", position: 3, name: "Fish species", item: `${origin}${FISHING_SPECIES_DIRECTORY_PATH}` },
          { "@type": "ListItem", position: 4, name: species.commonName, item: url },
        ],
      },
    ],
  };

  return {
    meta: buildMeta(texasDefinedBrand, {
      title,
      description,
      canonicalPath,
    }),
    links: [canonicalLink(texasDefinedBrand, canonicalPath)],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
  };
}

async function buildSpeciesProfileEntry(slug: CompleteFishingSpeciesSlug) {
  const species = await fishingPlatform.species.getBySlug(fishingScope, slug);
  if (!species || species.status !== "published" || !species.verifiedAt || !species.sources.length) return null;

  const [allLakes, lakeSpecies, lakeTechniques, techniques] = await Promise.all([
    fishingPlatform.lakes.list({ ...fishingScope, status: "published", limit: 5000 }),
    fishingPlatform.lakeSpecies.list(fishingScope),
    fishingPlatform.lakeTechniques.list(fishingScope),
    fishingPlatform.techniques.list({ ...fishingScope, status: "published", limit: 5000 }),
  ]);

  const allSpecies = await fishingPlatform.species.list({ ...fishingScope, status: "published", limit: 5000 });

  const lakeById = new Map(allLakes.filter((lake) => !isFishingCurrentlyClosed(lake.slug)).map((lake) => [lake.id, lake]));
  const speciesRelations = lakeSpecies.filter((relation) => relation.speciesId === species.id);
  const lakes = speciesRelations
    .filter((relation) => lakeById.has(relation.lakeId))
    .filter((relation) => !(slug === "spotted-bass" && lakeById.get(relation.lakeId)?.slug === "alan-henry-reservoir"))
    .filter((relation) => Boolean(relation.verifiedAt) && relation.sources.length > 0)
    .map((relation) => ({
      lake: lakeById.get(relation.lakeId)!,
      relation,
      href: fishingFoundationAnchor("lake", lakeById.get(relation.lakeId)!.slug),
      fullGuide: isCompleteFishingLakeSlug(lakeById.get(relation.lakeId)!.slug),
    }))
    .sort((left, right) => Number(right.fullGuide) - Number(left.fullGuide) || left.lake.name.localeCompare(right.lake.name));

  const publicTechniqueSlugs = new Set<string>(PUBLISHED_FISHING_TECHNIQUE_SLUGS);
  const techniqueById = new Map(techniques.map((technique) => [technique.id, technique]));
  const techniqueApplications = lakeTechniques
    .filter((profile) => profile.speciesIds.includes(species.id))
    .filter((profile) => lakeById.has(profile.lakeId))
    .filter((profile) => !(slug === "spotted-bass" && lakeById.get(profile.lakeId)?.slug === "alan-henry-reservoir"))
    .filter((profile) => Boolean(profile.verifiedAt) && profile.sources.length > 0)
    .map((profile) => ({
      profile,
      lake: lakeById.get(profile.lakeId)!,
      technique: techniqueById.get(profile.techniqueId) ?? null,
    }))
    .filter((row) => row.technique && publicTechniqueSlugs.has(row.technique.slug) && Boolean(row.technique.verifiedAt) && row.technique.sources.length > 0)
    .map((row) => ({ ...row, technique: row.technique! }))
    .sort((left, right) => left.technique.name.localeCompare(right.technique.name) || left.lake.name.localeCompare(right.lake.name));

  const relatedTechniques = [...new Map(techniqueApplications.map((row) => [row.technique.id, row.technique])).values()]
    .map((technique) => ({ ...technique, href: fishingTechniqueCanonicalPath(technique.slug) }))
    .sort((left, right) => left.name.localeCompare(right.name));

  const seasonalPatterns = lakes
    .flatMap((row) => row.relation.seasonalPatterns.map((pattern) => ({ ...pattern, lake: row.lake, href: row.href })))
    .sort((left, right) => (seasonOrder.get(left.season) ?? 99) - (seasonOrder.get(right.season) ?? 99) || left.lake.name.localeCompare(right.lake.name));

  const regions = [...new Set(lakes.map((row) => row.lake.region))].sort();
  const habitats = [...new Set(seasonalPatterns.flatMap((pattern) => pattern.habitats ?? []))].sort();
  const methods = [...new Set(seasonalPatterns.flatMap((pattern) => pattern.methods ?? []))].sort();
  const lakeIds = new Set(lakes.map((row) => row.lake.id));
  const verifiedRelations = lakeSpecies.filter((relation) => Boolean(relation.verifiedAt) && relation.sources.length > 0);
  const relatedSpecies = allSpecies
    .filter((candidate) => candidate.id !== species.id)
    .map((candidate) => {
      const candidateLakeIds = new Set(verifiedRelations.filter((relation) => relation.speciesId === candidate.id).map((relation) => relation.lakeId));
      const sharedLakeCount = [...lakeIds].filter((lakeId) => candidateLakeIds.has(lakeId)).length;
      return { species: candidate, sharedLakeCount, href: fishingFoundationAnchor("species", candidate.slug) };
    })
    .filter((row) => row.sharedLakeCount > 0)
    .sort((a, b) => b.sharedLakeCount - a.sharedLakeCount || a.species.commonName.localeCompare(b.species.commonName))
    .slice(0, 8);

  // Editorial collection peers are independent of lake co-occurrence. This
  // adds authentic taxonomy discovery even where a species has no verified
  // shared-lake relationship, without implying common habitat or biology.
  const family = fishSpeciesFamilies.find((entry) => entry.speciesSlugs.includes(species.slug));
  const familyPeers = (family?.speciesSlugs ?? [])
    .filter((candidateSlug) => candidateSlug !== species.slug)
    .map((candidateSlug) => allSpecies.find((candidate) => candidate.slug === candidateSlug))
    .filter((candidate) => candidate && isCompleteFishingSpeciesSlug(candidate.slug))
    .map((candidate) => ({ species: candidate!, href: fishingFoundationAnchor("species", candidate!.slug) }));

  const identification = fishIdentification[species.slug] ?? null;
  const comparisonGuides = (identification?.compareSlugs ?? [])
    .map((compareSlug) => allSpecies.find((candidate) => candidate.slug === compareSlug))
    .filter((candidate) => candidate && isCompleteFishingSpeciesSlug(candidate.slug))
    .map((candidate) => ({ name: candidate!.commonName, href: fishingFoundationAnchor("species", candidate!.slug) }));
  const authorityNote = FISH_AUTHORITY_NOTES[species.slug];
  const authoritySourceKeys = authorityNote ? [...new Set([authorityNote.source, ...(authorityNote.extraSources ?? [])])] : [];
  const sources = uniqueByUrl([
    ...species.sources,
    ...(identification ? [{ id: `tpwd-${species.slug}-identification`, name: "Texas Parks & Wildlife Department — Freshwater Fish Identification", url: identification.sourceUrl, checkedAt: species.sources.find(source => source.url === identification.sourceUrl)?.checkedAt ?? "2026-11-15", sourceType: "state" as const }] : []),
    ...authoritySourceKeys.map(key => ({ id: `authority-${key}`, name: `TPWD — ${FISH_AUTHORITY_SOURCES[key].label}`, url: FISH_AUTHORITY_SOURCES[key].url, checkedAt: fishAuthoritySourceCheckedAt(key), sourceType: "state" as const })),
    ...lakes.flatMap((row) => row.relation.sources),
    ...techniqueApplications.flatMap((row) => [...row.profile.sources, ...row.technique.sources]),
  ]);

  const canonicalPath = fishingSpeciesCanonicalPath(slug);
  return {
    species,
    identification,
    comparisonGuides,
    canonicalPath,
    lakes,
    seasonalPatterns,
    techniqueApplications,
    relatedTechniques,
    regions,
    habitats,
    methods,
    relatedSpecies,
    familyPeers,
    sources,
    verifiedAt: FISHING_SPECIES_VERIFIED_AT,
    policy: {
      sourcing: "Every published species page requires a verified species record with source attribution. Lake recommendations appear only where a verified lake-to-species relationship exists.",
      conditions: "Seasonal patterns and technique applications are durable planning context from source-backed lake relationships, not a live bite report or claim about today's conditions.",
      commerce: "Lakes with full fishing guides appear before basic lake profiles, then alphabetically. Sponsorship, affiliate value, product price and advertiser status do not change species guidance or editorial ordering.",
    },
  };
}

export async function loadFishingSpeciesProfileServer(slug: string) {
  if (!isCompleteFishingSpeciesSlug(slug)) return null;
  const entry = await buildSpeciesProfileEntry(slug);
  return entry ? { ...entry, head: buildFishingSpeciesProfileHead(entry) } : null;
}

export type FishingSpeciesProfileData = NonNullable<Awaited<ReturnType<typeof loadFishingSpeciesProfileServer>>>;
