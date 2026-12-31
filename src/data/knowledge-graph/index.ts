import { TEXAS_ENTITY_REGISTRY, findTexasEntity, relationshipsFor, validateTexasEntityRegistry } from '../texas-entity-registry';
import { countyProfileDescription } from '../county-profile';
import { loadCountyProfile } from '../county-profile.remote';
import { hasCountySeriesProfile, loadCountySeriesArticle } from '../county-series';
import { loadLocalGovernmentProfile, localOfficeDescription } from '../local-government-profile';
import { getCountyPropertyRecordBySlug } from '../property/county-property-data';
import { isCountyPropertyIndexReady } from '../property/county-property-schema';
import { getSportsVenueEditorialDescription, getSportsVenueEditorialDescriptions } from '../sports-venue-editorial.functions';
import { applyCurrentEntityCorrections } from './current-entity-corrections';
import { fetchExploreGraphEntities, hasRemoteExploreGraph } from './explore-adapter';
import type { TexasEntityKind, TexasEntityRecord } from './types';

export type { TexasEntityKind, TexasEntityRecord, EntityRelationship, GeoPoint, KnowledgeGraphValidation } from './types';
export { TEXAS_ENTITY_REGISTRY, findTexasEntity, relationshipsFor, validateTexasEntityRegistry, fetchExploreGraphEntities, hasRemoteExploreGraph };

type CityMetroAuthorityModule = typeof import('../city-metro-authority-seeds');
let cityMetroAuthorityPromise: Promise<CityMetroAuthorityModule> | undefined;

type WildlifeSpeciesModule = typeof import('./wildlife-species');
let wildlifeSpeciesPromise: Promise<WildlifeSpeciesModule> | undefined;

type PublicCavernsModule = typeof import('./public-caverns');
let publicCavernsPromise: Promise<PublicCavernsModule> | undefined;

function loadCityMetroAuthorityModule() {
  cityMetroAuthorityPromise ??= import('../city-metro-authority-seeds');
  return cityMetroAuthorityPromise;
}

function loadWildlifeSpeciesModule() {
  wildlifeSpeciesPromise ??= import('./wildlife-species');
  return wildlifeSpeciesPromise;
}

function loadPublicCavernsModule() {
  publicCavernsPromise ??= import('./public-caverns');
  return publicCavernsPromise;
}

function currentStaticEntity(entity: TexasEntityRecord) {
  return entity.kind === 'sports-venue' ? applyCurrentEntityCorrections(entity) : entity;
}

export function entitiesByKind(kind: TexasEntityKind) {
  return TEXAS_ENTITY_REGISTRY.filter((entity) => entity.kind === kind).map(currentStaticEntity);
}

export function entitiesInCounty(countySlug: string) {
  return TEXAS_ENTITY_REGISTRY
    .filter((entity) => entity.countySlug === countySlug || entity.relationships.some((relationship) => relationship.targetId === `county:${countySlug}`))
    .map(currentStaticEntity);
}

export function entitiesInRegion(regionSlug: string) {
  return TEXAS_ENTITY_REGISTRY
    .filter((entity) => entity.region === regionSlug || entity.relationships.some((relationship) => relationship.targetId === `region:${regionSlug}`))
    .map(currentStaticEntity);
}

function scoreEntities(entities: TexasEntityRecord[], query: string, limit: number) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  const tokens = normalized.split(/\s+/).filter(Boolean);
  return entities
    .map((entity) => {
      const haystack = [entity.name, entity.slug, ...entity.aliases, entity.kind, entity.countySlug, entity.region, ...(entity.tags ?? [])].filter(Boolean).join(' ').toLowerCase();
      const score = tokens.reduce((total, token) => total + (haystack.includes(token) ? 1 : 0), 0) + (entity.name.toLowerCase() === normalized ? 5 : 0);
      return { entity, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score || a.entity.name.localeCompare(b.entity.name))
    .slice(0, Math.max(1, limit))
    .map((result) => result.entity);
}

export function searchTexasKnowledgeGraph(query: string, limit = 25): TexasEntityRecord[] {
  return scoreEntities(TEXAS_ENTITY_REGISTRY, query, limit).map(currentStaticEntity);
}

export async function loadTexasKnowledgeGraph(options: { query?: string; limit?: number } = {}, presentation: 'full' | 'identity-only' = 'full', countyPresentationFilter?: (entity: TexasEntityRecord) => boolean): Promise<TexasEntityRecord[]> {
  let remote: TexasEntityRecord[] = [];
  let cityMetroAuthority: CityMetroAuthorityModule | undefined;
  let wildlifeSpecies: WildlifeSpeciesModule | undefined;
  let publicCaverns: PublicCavernsModule | undefined;
  try {
    [remote, cityMetroAuthority, wildlifeSpecies, publicCaverns] = await Promise.all([
      fetchExploreGraphEntities(options).catch((error) => {
        console.error('Explore knowledge graph unavailable; using static registry', error);
        return [];
      }),
      loadCityMetroAuthorityModule().catch((error) => {
        console.error('City/metro authority enrichment unavailable; keeping verified placeholders gated', error);
        return undefined;
      }),
      loadWildlifeSpeciesModule().catch((error) => {
        console.error('Wildlife species authority unavailable; keeping core graph available', error);
        return undefined;
      }),
      loadPublicCavernsModule().catch((error) => {
        console.error('Public cavern authority unavailable; keeping core graph available', error);
        return undefined;
      }),
    ]);
  } catch (error) {
    console.error('Knowledge graph enrichment unavailable; using static registry', error);
  }

  const merged = new Map<string, TexasEntityRecord>();
  for (const entity of TEXAS_ENTITY_REGISTRY) merged.set(entity.id, currentStaticEntity(entity));
  for (const entity of wildlifeSpecies?.TEXAS_WILDLIFE_SPECIES ?? []) merged.set(entity.id, entity);
  for (const entity of publicCaverns?.PUBLIC_CAVERN_ENTITIES ?? []) merged.set(entity.id, entity);
  for (const entity of cityMetroAuthority?.cityMetroAuthoritySeedEntities() ?? []) merged.set(entity.id, entity);
  for (const entity of remote) {
    const existing = merged.get(entity.id);
    const combined = existing ? {
      ...existing,
      ...entity,
      aliases: [...new Set([...existing.aliases, ...entity.aliases])],
      relationships: [...existing.relationships, ...entity.relationships.filter((relationship) => !existing.relationships.some((item) => item.type === relationship.type && item.targetId === relationship.targetId))],
      tags: [...new Set([...(existing.tags ?? []), ...(entity.tags ?? [])])],
    } : entity;
    // Remote graph rows can lag checked-in editorial remediation. Reapply the
    // current sports-venue corrections after merging so stale generated copy
    // cannot re-enter county cards while editorial enrichment is unavailable.
    merged.set(entity.id, combined.kind === 'sports-venue' ? applyCurrentEntityCorrections(combined) : combined);
  }

  const graph = [...merged.values()];
  const sportsVenueIds = graph.filter((entity) => entity.kind === 'sports-venue').map((entity) => entity.id);
  let sportsVenueEditorialDescriptions: Record<string, string> = {};
  // Identity-only callers still use the exact merged graph, but do not need per-county geography or sports prose.
  if (presentation === 'full' && sportsVenueIds.length) {
    try {
      sportsVenueEditorialDescriptions = await getSportsVenueEditorialDescriptions({ data: { ids: sportsVenueIds } });
    } catch (error) {
      console.error('Sports venue editorial enrichment unavailable; keeping generated seed prose suppressed', error);
    }
  }

  // A full graph consumer may state which county presentation records reach its
  // output. Keep every identity and all other enrichment behavior unchanged.
  const countyEntries = graph.filter((entity) => entity.kind === 'county');
  const enrichedCounties = presentation === 'full'
    ? countyPresentationFilter
      ? await Promise.all(countyEntries.filter(countyPresentationFilter).map(enrichCountyGeographyEntity))
      : await Promise.all(countyEntries.map(enrichCountyGeographyEntity))
    : [];
  const enrichedById = new Map(enrichedCounties.map((entity) => [entity.id, entity]));

  for (const entity of graph) {
    if (entity.kind !== 'sports-venue') continue;
    const description = sportsVenueEditorialDescriptions[entity.id];
    if (description) enrichedById.set(entity.id, { ...entity, description });
  }

  if (cityMetroAuthority) {
    for (const entity of graph) {
      if (entity.kind !== 'city' && entity.kind !== 'metro-area') continue;
      const enriched = cityMetroAuthority.enrichCityMetroAuthorityEntity(entity);
      if (enriched !== entity) enrichedById.set(entity.id, enriched);
    }
  }

  for (const entity of graph) {
    if (entity.kind !== 'appraisal-district' && entity.kind !== 'tax-office') continue;
    const enriched = enrichLocalOfficeEntityFromSnapshot(entity);
    if (enriched !== entity) enrichedById.set(entity.id, enriched);
  }

  return graph.map((entity) => enrichedById.get(entity.id) ?? entity);
}

export async function searchCompleteTexasKnowledgeGraph(query: string, limit = 25): Promise<TexasEntityRecord[]> {
  const entities = await loadTexasKnowledgeGraph({ query, limit: Math.max(limit * 4, 100) });
  return scoreEntities(entities, query, limit);
}

export async function findCompleteTexasEntity(value: string): Promise<TexasEntityRecord | undefined> {
  const normalized = value.trim().toLowerCase();
  if (!normalized) return undefined;
  const staticMatch = findTexasEntity(value);
  if (staticMatch) return enrichAuthoritativeEntity(staticMatch);

  try {
    const publicCaverns = await loadPublicCavernsModule();
    const cavernMatch = publicCaverns.PUBLIC_CAVERN_ENTITIES.find((entity) =>
      entity.id.toLowerCase() === normalized
      || entity.slug.toLowerCase() === normalized
      || entity.name.toLowerCase() === normalized
      || entity.aliases.some((alias) => alias.toLowerCase() === normalized),
    );
    if (cavernMatch) return cavernMatch;
  } catch (error) {
    console.error('Public cavern authority lookup unavailable', error);
  }

  try {
    const wildlifeSpecies = await loadWildlifeSpeciesModule();
    const wildlifeMatch = wildlifeSpecies.TEXAS_WILDLIFE_SPECIES.find((entity) =>
      entity.id.toLowerCase() === normalized
      || entity.slug.toLowerCase() === normalized
      || entity.name.toLowerCase() === normalized
      || entity.aliases.some((alias) => alias.toLowerCase() === normalized),
    );
    if (wildlifeMatch) return wildlifeMatch;
  } catch (error) {
    console.error('Wildlife species authority lookup unavailable', error);
  }

  try {
    const cityMetroAuthority = await loadCityMetroAuthorityModule();
    const authorityMatch = cityMetroAuthority.findCityMetroAuthoritySeed(value);
    if (authorityMatch) return authorityMatch;
  } catch (error) {
    console.error('City/metro authority lookup unavailable', error);
  }

  const remote = await fetchExploreGraphEntities({ query: value, limit: 50 });
  const match = remote.find((entity) => entity.id.toLowerCase() === normalized || entity.slug.toLowerCase() === normalized || entity.name.toLowerCase() === normalized || entity.aliases.some((alias) => alias.toLowerCase() === normalized));
  return match ? enrichAuthoritativeEntity(match) : undefined;
}

async function enrichAuthoritativeEntity(entity: TexasEntityRecord): Promise<TexasEntityRecord> {
  if (entity.kind === 'sports-venue') {
    const corrected = applyCurrentEntityCorrections(entity);
    const description = await getSportsVenueEditorialDescription({ data: { id: corrected.id } });
    return description ? { ...corrected, description } : corrected;
  }
  if (entity.kind === 'county') return enrichCountyEntity(entity);
  if (entity.kind === 'appraisal-district' || entity.kind === 'tax-office') return enrichLocalOfficeEntity(entity);
  if (entity.kind === 'city' || entity.kind === 'metro-area') {
    try {
      const cityMetroAuthority = await loadCityMetroAuthorityModule();
      return cityMetroAuthority.enrichCityMetroAuthorityEntity(entity);
    } catch (error) {
      console.error(`City/metro enrichment unavailable for ${entity.id}`, error);
    }
  }
  return entity;
}

function applyCountyGeography(entity: TexasEntityRecord, profile: Awaited<ReturnType<typeof loadCountyProfile>>, editorialComplete: boolean): TexasEntityRecord {
  return {
      ...entity,
      description: editorialComplete ? countyProfileDescription(entity.name, profile) : undefined,
      coordinates: profile.latitude != null && profile.longitude != null
        ? { latitude: profile.latitude, longitude: profile.longitude }
        : entity.coordinates,
      tags: [...new Set([
        ...(entity.tags ?? []),
        'county-reference',
        editorialComplete ? 'county-series-complete' : 'county-guide-in-progress',
      ])],
    };
}

function applyCountyGovernment(geographic: TexasEntityRecord, localGovernment: Awaited<ReturnType<typeof loadLocalGovernmentProfile>>): TexasEntityRecord {
  return {
      ...geographic,
      officialUrl: localGovernment.countyWebsiteUrl ?? geographic.officialUrl,
      sourceCheckedAt: geographic.sourceCheckedAt,
      tags: [...new Set([...(geographic.tags ?? []), 'county-government', 'county-reference'])],
    };
}

// The detail route already needs these three values. Read them once, in
// parallel, and derive the same canonical entity metadata from those results.
// Restrict callers to reviewed static counties; the normal graph lookup
// remains available for all other entity kinds and dynamic county records.
export async function loadStaticCountyDetail(slug: string) {
  const entity = findTexasEntity(`county:${slug}`);
  if (!entity || entity.kind !== 'county') return undefined;
  const [countyProfile, localGovernment, countySeriesArticle] = await Promise.all([
    loadCountyProfile(slug, entity.name),
    loadLocalGovernmentProfile(slug, entity.name),
    loadCountySeriesArticle(slug),
  ]);
  const geographic = applyCountyGeography(entity, countyProfile, countySeriesArticle !== null);
  return { entity: applyCountyGovernment(geographic, localGovernment), countyProfile, localGovernment, countySeriesArticle };
}

async function enrichCountyGeographyEntity(entity: TexasEntityRecord): Promise<TexasEntityRecord> {
  try {
    const [profile, editorialComplete] = await Promise.all([
      loadCountyProfile(entity.slug, entity.name),
      hasCountySeriesProfile(entity.slug),
    ]);
    return applyCountyGeography(entity, profile, editorialComplete);
  } catch {
    return entity;
  }
}

async function enrichCountyEntity(entity: TexasEntityRecord): Promise<TexasEntityRecord> {
  const geographic = await enrichCountyGeographyEntity(entity);
  try {
    const localGovernment = await loadLocalGovernmentProfile(entity.slug, entity.name);
    return applyCountyGovernment(geographic, localGovernment);
  } catch (error) {
    console.error(`County government enrichment unavailable for ${entity.slug}`, error);
    return geographic;
  }
}

function enrichLocalOfficeEntityFromSnapshot(entity: TexasEntityRecord): TexasEntityRecord {
  if (!entity.countySlug || (entity.kind !== 'appraisal-district' && entity.kind !== 'tax-office')) return entity;
  const record = getCountyPropertyRecordBySlug(entity.countySlug);
  if (!record || !isCountyPropertyIndexReady(record) || !record.lastVerifiedAt) return entity;

  const countyName = record.name;
  const office = entity.kind === 'appraisal-district' ? record.appraisalDistrict : record.taxOffice;
  if (!office.websiteUrl || (!office.phone && !office.address && !office.email)) return entity;

  const profile = {
    name: office.name ?? undefined,
    websiteUrl: office.websiteUrl ?? undefined,
    phone: office.phone ?? undefined,
    address: office.address ?? undefined,
    email: office.email ?? undefined,
    lastUpdated: record.lastVerifiedAt,
  };
  const description = localOfficeDescription(countyName, entity.kind, profile);
  if (description.length < 180) return entity;

  return {
    ...entity,
    description,
    officialUrl: office.websiteUrl,
    sourceCheckedAt: record.lastVerifiedAt,
    status: 'active',
    tags: [...new Set([
      ...(entity.tags ?? []),
      entity.kind === 'appraisal-district' ? 'property-appraisal' : 'county-tax-services',
      'property-tax',
    ])],
  };
}

async function enrichLocalOfficeEntity(entity: TexasEntityRecord): Promise<TexasEntityRecord> {
  const snapshot = enrichLocalOfficeEntityFromSnapshot(entity);
  if (snapshot !== entity) return snapshot;
  if (!entity.countySlug) return entity;
  const county = TEXAS_ENTITY_REGISTRY.find((candidate) => candidate.kind === 'county' && candidate.slug === entity.countySlug);
  const countyName = county?.name ?? `${titleSlug(entity.countySlug)} County`;
  try {
    const profile = await loadLocalGovernmentProfile(entity.countySlug, countyName);
    const office = entity.kind === 'appraisal-district' ? profile.appraisalDistrict : profile.taxOffice;
    if (!office.websiteUrl && !office.phone && !office.address && !office.email) return entity;

    const description = localOfficeDescription(countyName, entity.kind, office);
    const hasVerifiedWebsite = Boolean(office.websiteUrl);
    const hasUsefulContact = Boolean(office.phone || office.address || office.email);
    const readyForPublication = hasVerifiedWebsite && hasUsefulContact && description.length >= 180;

    return {
      ...entity,
      description,
      officialUrl: office.websiteUrl ?? entity.officialUrl,
      sourceCheckedAt: office.lastUpdated ?? entity.sourceCheckedAt,
      status: readyForPublication ? 'active' : entity.status,
      tags: [...new Set([
        ...(entity.tags ?? []),
        entity.kind === 'appraisal-district' ? 'property-appraisal' : 'county-tax-services',
        'property-tax',
      ])],
    };
  } catch (error) {
    console.error(`Local government office enrichment unavailable for ${entity.id}`, error);
    return entity;
  }
}

function titleSlug(value: string) {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (character) => character.toUpperCase());
}

export function graphNeighbors(entityId: string) {
  const rawEntity = TEXAS_ENTITY_REGISTRY.find((candidate) => candidate.id === entityId);
  if (!rawEntity) return [];
  const entity = currentStaticEntity(rawEntity);
  const outgoing = rawEntity.relationships.map((relationship) => ({ direction: 'outgoing' as const, relationship, entity: TEXAS_ENTITY_REGISTRY.find((candidate) => candidate.id === relationship.targetId) })).map((item) => ({ ...item, entity: item.entity ? currentStaticEntity(item.entity) : undefined }));
  const incoming = TEXAS_ENTITY_REGISTRY.flatMap((candidate) => candidate.relationships.filter((relationship) => relationship.targetId === entityId).map((relationship) => ({ direction: 'incoming' as const, relationship, entity: currentStaticEntity(candidate) })));
  return [{ direction: 'self' as const, relationship: { type: 'self', targetId: entity.id }, entity }, ...outgoing, ...incoming].slice(1);
}
