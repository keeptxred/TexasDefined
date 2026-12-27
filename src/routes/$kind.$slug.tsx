import { createFileRoute, notFound } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { getCitySocialImage } from '@/data/city-social-images';
import { reviewedPalestineRailroadImage } from '@/lib/palestine-railroad-reviewed-images';
import { elPasoCountyHero } from '@/data/el-paso-county-hero';
import {
  canonicalEntityPath,
  isIndexableEntityPage,
  rankRelatedEntities,
} from '@/data/knowledge-graph/relationships';
import type { TexasEntityRecord } from '@/data/knowledge-graph/types';
import { applyCurrentEntityCorrections } from '@/data/knowledge-graph/current-entity-corrections';
import { getSportsVenueEditorialDescriptions } from '@/data/sports-venue-editorial.functions';
import { buildMeta, canonicalLink } from '@/lib/seo';

export const Route = createFileRoute('/$kind/$slug')({
  loader: async ({ params }) => {
    const { findCompleteTexasEntity, loadStaticCountyDetail, TEXAS_ENTITY_REGISTRY } = await import('@/data/knowledge-graph');
    // Brazoria and Anderson civic/geography sources are reviewed local snapshots.
    // Reuse the detail data for entity enrichment instead of serially
    // loading the same profile, government record and county article twice.
    const countyDetail = params.kind === 'county' && (params.slug === 'brazoria' || params.slug === 'anderson')
      ? await loadStaticCountyDetail(params.slug)
      : undefined;
    const entity = countyDetail?.entity ?? await findCompleteTexasEntity(`${params.kind}:${params.slug}`) ?? await findCompleteTexasEntity(params.slug);
    if (!entity || entity.kind !== params.kind) throw notFound();
    const graph = TEXAS_ENTITY_REGISTRY.some((candidate) => candidate.id === entity.id)
      ? TEXAS_ENTITY_REGISTRY.map((candidate) => candidate.id === entity.id ? entity : candidate)
      : [...TEXAS_ENTITY_REGISTRY, entity];
    const related = rankRelatedEntities(entity, graph, 12);
    const countySportsCandidates = entity.kind === 'county'
      ? graph
        .filter((candidate) => candidate.kind === 'sports-venue' && candidate.countySlug === entity.slug)
        .map(applyCurrentEntityCorrections)
        .filter(isIndexableEntityPage)
        .sort((left, right) => sportsVenuePriority(left) - sportsVenuePriority(right) || left.name.localeCompare(right.name))
      : [];
    const countySportsVenuesPromise = (countySportsCandidates.length
      ? getSportsVenueEditorialDescriptions({ data: { ids: countySportsCandidates.map((venue) => venue.id) } })
      : Promise.resolve({} as Record<string, string>))
      .then((countySportsEditorial) => countySportsCandidates.map((venue) => {
        const description = countySportsEditorial[venue.id];
        return description ? { ...venue, description } : venue;
      }));
    const foodDestinationsPromise = entity.kind === 'county' || entity.kind === 'city'
      ? import('@/data/food-destination-entity-index').then(({ loadEntityFoodDestinations }) => loadEntityFoodDestinations(entity.kind, entity.slug))
      : Promise.resolve([]);
    if (entity.kind !== 'county') {
      const [foodDestinations, countySportsVenues, countyStateParks, bryanUpdatedAt] = await Promise.all([
        foodDestinationsPromise,
        countySportsVenuesPromise,
        entity.kind === 'city'
          ? import('@/data/state-park-county-index').then(({ getCityStateParkLinks }) => getCityStateParkLinks(entity.slug))
          : Promise.resolve([]),
        entity.kind === 'city' && entity.slug === 'bryan'
          ? import('@/data/bryan-city-authority-profile').then(({ bryanCityAuthorityProfile }) => bryanCityAuthorityProfile.updatedAt)
          : Promise.resolve(undefined),
      ]);
      return { entity, related, bryanUpdatedAt, countyProfile: null, localGovernment: null, countySeriesArticle: null, countySportsVenues, foodDestinations, countyStateParks, countyWaterParks: [], countyHistoricSites: null };
    }
    const countyStateParksPromise = import('@/data/state-park-county-index').then(({ getCountyStateParkLinks }) => getCountyStateParkLinks(entity.slug));
    const countyRvParksPromise = import('@/data/rv-parks/county-index').then(({ loadCountyRvParksSnapshot }) => loadCountyRvParksSnapshot(entity.slug));
    const countyMajorEventsPromise = import('@/data/county-major-events').then(({ getCountyMajorEvents }) => getCountyMajorEvents(entity.slug));
    const countyWaterParksPromise = import('@/data/texas-water-parks').then(({ texasWaterParks }) => texasWaterParks
      .filter((park) => park.county?.toLowerCase().replace(/\s+/g, '-') === entity.slug)
      .map(({ slug, name, city, setting, kind, admission }) => ({ slug, name, city, setting, kind, admission })));

    // The reviewed county discovery cards are stable editorial links, not
    // live operating facts. Avoid waiting for the remote statewide catalog
    // (which can take several seconds) on the county's first render.
    // The nine-mode browser verifier checks every preserved guide link.
    const countyHistoricSitesPromise = entity.slug === 'brazoria'
      ? import('@/data/county-historic-sites.brazoria.json').then(({ default: snapshot }) => snapshot.sites)
      : Promise.resolve(null);

    const [countyProfile, localGovernment, countySeriesArticle, countyRvParks, countyMajorEvents, foodDestinations, countyStateParks, countyWaterParks, countySportsVenues, countyHistoricSites] = await Promise.all([
      countyDetail ? Promise.resolve(countyDetail.countyProfile) : import('@/data/county-profile.remote').then(({ loadCountyProfile }) => loadCountyProfile(entity.slug, entity.name)),
      countyDetail ? Promise.resolve(countyDetail.localGovernment) : import('@/data/local-government-profile').then(({ loadLocalGovernmentProfile }) => loadLocalGovernmentProfile(entity.slug, entity.name)),
      countyDetail ? Promise.resolve(countyDetail.countySeriesArticle) : import('@/data/county-series').then(({ loadCountySeriesArticle }) => loadCountySeriesArticle(entity.slug)),
      countyRvParksPromise,
      countyMajorEventsPromise,
      foodDestinationsPromise,
      countyStateParksPromise,
      countyWaterParksPromise,
      countySportsVenuesPromise,
      countyHistoricSitesPromise,
    ]);
    const countyEntity = { ...entity, rvParks: countyRvParks, majorEvents: countyMajorEvents };
    return { entity: countyEntity, related, bryanUpdatedAt: undefined, countyProfile, localGovernment, countySeriesArticle, countySportsVenues, foodDestinations, countyStateParks, countyWaterParks, countyHistoricSites };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    const canonicalPath = canonicalEntityPath(loaderData.entity);
    const countySeriesArticle = loaderData.countySeriesArticle;
    const citySocialImage = loaderData.entity.kind === 'city' ? getCitySocialImage(loaderData.entity.slug) : undefined;
    const andersonSocialImage = loaderData.entity.kind === 'county' && loaderData.entity.slug === 'anderson' && countySeriesArticle ? reviewedPalestineRailroadImage(countySeriesArticle.hero.src) : undefined;
    const elPasoHero = loaderData.entity.kind === 'county' && loaderData.entity.slug === 'el-paso' ? elPasoCountyHero : undefined;
    const countyHeroImage = elPasoHero ?? (andersonSocialImage && countySeriesArticle ? { ...andersonSocialImage, alt: countySeriesArticle.hero.alt } : undefined);
    const metroSocialImage = loaderData.entity.kind === 'metro-area' && loaderData.entity.slug === 'el-paso-metro'
      ? { src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/El_Paso_skyline.jpg?width=1600', alt: 'Downtown El Paso skyline beneath the Franklin Mountains' }
      : undefined;
    let description = searchSnippetDescription(loaderData.entity);
    if (loaderData.entity.kind === 'county' && countySeriesArticle?.dek) description = countySeriesArticle.dek;
    if (loaderData.entity.kind === 'county' && loaderData.entity.slug === 'guadalupe') {
      description = 'Explore Guadalupe County through Seguin’s Walnut Springs origins, the Klein Opera House, the Magnolia Hotel, and the communities of Cibolo and Schertz.';
    }
    if (loaderData.entity.kind === 'county' && loaderData.entity.slug === 'collin') {
      description = 'Explore Collin County, Texas, through McKinney’s historic courthouse, Blackland Prairie history, growing communities and practical address research.';
    }
    if (loaderData.entity.kind === 'county' && loaderData.entity.slug === 'aransas') {
      description = 'Explore Rockport, Fulton and Aransas Bay in Aransas County, Texas. Find local history, museums, coastal attractions, county facts and visitor links.';
    }
    const indexable = isIndexableEntityPage(loaderData.entity);
    return {
      meta: buildMeta(texasDefinedBrand, {
        canonicalPath,
        title: searchIntentTitle(loaderData.entity),
        description,
        image: countyHeroImage?.src ?? countySeriesArticle?.hero.src ?? citySocialImage?.src ?? metroSocialImage?.src,
        imageAlt: countyHeroImage?.alt ?? countySeriesArticle?.hero.alt ?? citySocialImage?.alt ?? metroSocialImage?.alt,
        imageWidth: countyHeroImage?.width ?? countySeriesArticle?.hero.width,
        imageHeight: countyHeroImage?.height ?? countySeriesArticle?.hero.height,
        type: countySeriesArticle ? 'article' : 'website',
        publishedTime: countySeriesArticle?.publishedAt,
        modifiedTime: countySeriesArticle?.updatedAt ?? loaderData.bryanUpdatedAt,
        robots: indexable ? undefined : 'noindex, follow, max-image-preview:large',
      }),
      links: [canonicalLink(texasDefinedBrand, canonicalPath)],
    };
  },
});

function sportsVenuePriority(entity: TexasEntityRecord) {
  const tags = new Set(entity.tags ?? []);
  if (tags.has('professional')) return 0;
  if (tags.has('major-tourist-draw')) return 1;
  if (tags.has('college')) return 2;
  if (tags.has('motorsports')) return 3;
  if (tags.has('golf')) return 4;
  if (tags.has('high-school')) return 5;
  return 6;
}

function searchIntentTitle(entity: TexasEntityRecord) {
  if (entity.kind === 'county' && entity.slug === 'aransas') return 'Aransas County, Texas: Rockport, Fulton & Bays';
  if (entity.kind === 'county' && entity.slug === 'guadalupe') return 'Guadalupe County, Texas: Seguin History & Landmarks';
  if (entity.kind === 'county' && entity.slug === 'mitchell') return 'Mitchell County: Colorado City & Local History';
  if (entity.kind === 'county' && entity.slug === 'navarro') return 'Navarro County, Texas: Corsicana, Oil History & Lakes';
  if (entity.kind === 'county' && entity.slug === 'anderson') return 'Anderson County, Texas: Palestine, Railroads & Dogwoods';
  if (entity.kind === 'county' && entity.slug === 'van-zandt') return 'Van Zandt County, Texas: Canton, Van & First Monday';
  if (entity.kind === 'county' && entity.slug === 'cass') return 'Cass County, Texas: Linden Music, Courthouse & Atlanta';
  if (entity.kind === 'county' && entity.slug === 'brazoria') return 'Brazoria County, Texas: History, Alvin, Angleton & Gulf Coast';
  if (entity.kind === 'county' && entity.slug === 'brazos') return 'Brazos County, Texas: Bryan, College Station & Aggieland';
  if (entity.kind === 'county' && entity.slug === 'wilbarger') return 'Wilbarger County, Texas: Vernon & Doan’s Crossing';
  if (entity.kind === 'city' && entity.slug === 'bryan') return 'Bryan, Texas: Downtown History, Things to Do & Travel Guide';
  if (entity.kind === 'city' && entity.slug === 'vernon') return 'Vernon, Texas: Bacon City USA & the Western Trail';
  if (entity.kind === 'city' && entity.slug === 'van') return 'Van, Texas: Piney Woods Gateway, Oil Museum & Things to Do';
  if (entity.kind === 'city' && entity.slug === 'alvin') return 'Alvin, Texas: Railroad History, Museum, Farm & Things to Do';
  if (entity.kind === 'county' && entity.slug === 'comanche') return 'Comanche County TX: History, De Leon & Proctor Lake';
  if (entity.kind === 'county' && entity.slug === 'rusk') return 'Rusk County, Texas: Henderson, Syrup Capital & History';
  if (entity.kind === 'appraisal-district' && entity.countySlug) return `${title(entity.countySlug)} County Appraisal District`;
  if (entity.kind === 'tax-office' && entity.countySlug) return `${title(entity.countySlug)} County Tax Office`;
  if (entity.kind === 'agency') return `${entity.name}: Services`;
  if (entity.kind === 'city') return `${entity.name}, Texas: City Guide & Things to Do`;
  if (entity.kind === 'metro-area' && entity.slug === 'el-paso-metro') return 'El Paso Metro: Cities, Attractions & Moving Guide';
  return entity.name;
}

function searchSnippetDescription(entity: TexasEntityRecord) {
  if (entity.kind === 'city' && entity.slug === 'alvin') return 'Explore Alvin, Texas: the 1910 railroad depot, historical museum, Nolan Ryan exhibit, Froberg’s Farm, downtown murals and Bob Briscoe Park.';
  if (entity.kind === 'city' && entity.slug === 'frisco') return 'Research Frisco, Texas, across Collin and Denton counties. Compare city boundaries, schools, property taxes, utilities and downtown heritage.';
  if (entity.kind === 'city' && entity.slug === 'mckinney') return 'Explore McKinney, the Collin County seat. Research historic downtown, city boundaries, schools, utility providers and property taxes by address.';
  if (entity.kind === 'city' && entity.slug === 'bryan') return 'Explore downtown Bryan history tours, museums, Lake Walk, Midtown Park, the Taco Trail and local events with source-checked visitor planning.';
  if (entity.kind === 'city' && entity.slug === 'van') return 'Plan a Van, Texas stop on I-20 between Dallas and Tyler: oil museum, 1929 discovery, parks, local history and Piney Woods day trips.';
  if (entity.kind === 'county' && entity.slug === 'brazos') return 'Explore Brazos County, Texas: Bryan’s railroad history, College Station and Texas A&M, the Brazos and Navasota rivers, museums and local events.';
  if (entity.kind === 'county' && entity.slug === 'van-zandt') return 'Explore Van Zandt County, Texas: Canton First Monday, Van oil history, Grand Saline salt, Wills Point railroads and nearby lakes.';
  if (entity.kind === "city" && entity.slug === "vernon") return "Discover Vernon, Texas: Eagle Flat history, Bacon City USA, Roy Orbison murals, two museums and Doan’s Crossing on the Great Western Trail.";
  if (entity.kind === 'agency') {
    const topics = entity.tags?.slice(0, 3).join(', ');
    const topicCopy = topics ? `Find information on ${topics}` : 'See what the agency handles';
    const officialCopy = entity.officialUrl ? ' and a verified link to its official Texas website' : '';
    return `${entity.name}: ${topicCopy}${officialCopy}. Independent Texas Defined guide.`;
  }
  if (entity.kind === 'appraisal-district' && entity.countySlug) {
    const countyName = `${title(entity.countySlug)} County`;
    const officialCopy = entity.officialUrl ? ', plus a verified link to the official district website' : '';
    if (entity.description) return `Find ${countyName} Appraisal District information for property search, appraisal records, exemptions and protests, with verified office details${officialCopy}. Independent Texas Defined guide.`;
    return `${countyName} Appraisal District guide from Texas Defined. Office and property-appraisal details are published as authoritative sources are verified.`;
  }
  return pageDescription(entity);
}

function pageDescription(entity: TexasEntityRecord) {
  if (entity.description) return entity.description;
  if (entity.kind === 'county') return `${entity.name} county guide from Texas Defined, combining verified geography, communities, Census facts and official local resources.`;
  if (entity.kind === 'appraisal-district') return `${entity.name} property appraisal guide from Texas Defined. Office details and service links are published only as they are verified against authoritative sources.`;
  if (entity.kind === 'tax-office') return `${entity.name} county tax office guide from Texas Defined. Taxpayer and vehicle-service details are published only after source verification.`;
  if (entity.kind === 'county-clerk') return `${entity.name} county clerk guide from Texas Defined. Public-service details are added after they are checked against authoritative local sources.`;
  if (entity.kind === 'dps-office') return `${entity.name} public-service guide from Texas Defined. Location and service information is added only after it is verified.`;
  return `${entity.name} is part of the Texas Defined guide collection. We are adding checked details before expanding this page.`;
}

function title(value: string) { return value.replaceAll('-', ' ').replace(/\b\w/g, (character) => character.toUpperCase()); }
