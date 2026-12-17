import { readCountySource, retryableCountySource } from './county-profile-source.ts';
const TSL_COUNTY_SEATS_URL = 'https://www.tsl.texas.gov/ref/abouttx/countyseats.html';
const CENSUS_TIGERWEB_COUNTIES_URL = 'https://tigerweb.geo.census.gov/arcgis/rest/services/Census2020/State_County/MapServer/1/query';
const CENSUS_TIGERWEB_SOURCE_URL = 'https://tigerweb.geo.census.gov/arcgis/rest/services/Census2020/State_County/MapServer/1';
const CENSUS_TIGERWEB_COUNTY_SNAPSHOT_URL = 'https://tigerweb.geo.census.gov/tigerwebmain/Files/acs26/tigerweb_acs26_county_tx.html';

export type CountySeatPlace = {
  name: string;
  displayName: string;
  entityType: 'place';
  role: 'county-seat';
  state: 'Texas';
  sourceUrl: string;
};

export type CountyProfile = {
  countySeat?: string;
  countySeatPlace?: CountySeatPlace;
  population2020?: number;
  /** U.S. Census Vintage 2025 estimate, supplied only for independently verified counties. */
  population2025Estimate?: number;
  landAreaSquareMiles?: number;
  waterAreaSquareMiles?: number;
  populationDensityPerSquareMile?: number;
  waterSharePercent?: number;
  latitude?: number;
  longitude?: number;
  majorCommunities: string[];
  sourceUrls: string[];
};

type CountyCensusFacts = {
  population2020?: number;
  landAreaSquareMiles?: number;
  waterAreaSquareMiles?: number;
  latitude?: number;
  longitude?: number;
};

const COUNTY_GEOGRAPHY_FALLBACKS: Readonly<Record<string, Pick<CountyCensusFacts, 'latitude' | 'longitude'>>> = {
  // U.S. Census Bureau TIGERweb ACS 2026 Texas county internal point.
  // This fallback protects county indexability when the live TIGERweb query is temporarily unavailable.
  tarrant: { latitude: 32.7721191, longitude: -97.2912241 },
};

type TigerwebCountyFeature = {
  attributes?: {
    COUNTY?: string | number;
    POP100?: string | number;
    AREALAND?: string | number;
    AREAWATER?: string | number;
    INTPTLAT?: string | number;
    INTPTLON?: string | number;
  };
};

// Curated county relationships do not assume a town has an independent city page.
 // Verify using the Handbook of Texas and county roads/municipal boundaries map.
const VERIFIED_COUNTY_COMMUNITIES: Record<string, string[]> = {
  // Handbook of Texas: https://www.tshaonline.org/handbook/entries/san-augustine-county
  "san-augustine": ["San Augustine", "Broaddus"],
  // Verified Brazoria cities and communities: City of Alvin and Brazoria County historical references.
  // https://www.alvin.gov/342/History-of-Alvin
  // https://www.brazoriacountytx.gov/about-us/history
  brazoria: ['Alvin', 'Angleton', 'Pearland', 'Lake Jackson', 'Freeport', 'Brazoria', 'West Columbia', 'Surfside Beach'],
  // Cass County incorporated places: Arkansas-Texarkana Council of Governments,
  // Northeast Texas Economic Development District CEDS 2023–2028, June 2025 update,
  // page "Counties/Cities/Towns/Communities of NETEDD"; county relationship also
  // corroborated by the Handbook of Texas and Cass appraisal/tax records.
  // These are places, not individual verified municipal-office contacts.
  'cass': ['Atlanta', 'Hughes Springs', 'Queen City', 'Avinger', 'Bloomburg', 'Domino',
    'Douglassville', 'Marietta', 'Bivins', 'Kildare', 'McLeod'],
  'van-zandt': ['Canton', 'Wills Point', 'Grand Saline', 'Van', 'Edgewood', 'Fruitvale', 'Ben Wheeler', 'Martins Mill', 'Edom'],
  // Source: El Paso County Elections municipalities; TWDB 2022 El Paso County map
  // Additional named places are unincorporated communities, not municipalities.
  'el-paso': ['El Paso', 'Anthony', 'Vinton', 'Canutillo', 'Westway', 'Horizon City', 'Socorro', 'San Elizario', 'Clint', 'Fabens', 'Montana Vista', 'Tornillo'],
};

// Same authoritative county-seat register as fetchCountySeats(), retained so a
// temporary State Library HTTP outage cannot strip verified civic geography
// from a production SSR page. Add only individually source-confirmed entries.
// Tarrant: https://www.tsl.texas.gov/ref/abouttx/countyseats.html
// Cross-check: https://www.tarrantcountytx.gov/content/main/en/county/about-tarrant.html
const VERIFIED_COUNTY_SEAT_FALLBACKS: Record<string, string> = {
  tarrant: 'Fort Worth',
  'el-paso': 'El Paso',
};

const VERIFIED_2025_CENSUS_ESTIMATES: Record<string, number> = {
  'van-zandt': 66130, // Census QuickFacts, Vintage 2025, July 1 estimate.
  'el-paso': 877858, // Census QuickFacts, Vintage 2025, July 1 estimate.
};

const cache = new Map<string, Promise<CountyProfile>>();
const loadCountySeats = retryableCountySource('Texas State Library county seats', fetchCountySeats);
const loadCountyCensusFacts = retryableCountySource('U.S. Census TIGERweb county facts', fetchCountyCensusFacts);

export function loadCountyProfile(slug: string, countyName: string) {
  // A verified county-specific snapshot avoids blocking cold SSR on two statewide external lookups.
  // 2020 geography: TIGERweb tab20 Texas county record 48039; July 2025 estimate: QuickFacts.
  // Monthly authority verification checks the official sources for drift.
  if (slug === 'brazoria') {
    const land = 3530984446 / 2589988.110336;
    const water = 635433878 / 2589988.110336;
    const countySeatPlace = toCountySeatPlace('Angleton');
    return Promise.resolve({
      countySeat: countySeatPlace.displayName,
      countySeatPlace,
      population2020: 372031,
      population2025Estimate: 419080,
      landAreaSquareMiles: land,
      waterAreaSquareMiles: water,
      populationDensityPerSquareMile: density(372031, land),
      waterSharePercent: waterShare(land, water),
      latitude: 29.1678175,
      longitude: -95.4346470,
      majorCommunities: ['Angleton', ...VERIFIED_COUNTY_COMMUNITIES.brazoria.filter(name => name !== 'Angleton')],
      sourceUrls: [TSL_COUNTY_SEATS_URL, 'https://tigerweb.geo.census.gov/tigerwebmain/Files/bas26/tigerweb_bas26_county_2020_tab20_tx.html', 'https://www.census.gov/quickfacts/fact/table/brazoriacountytexas/PST045225'],
    } satisfies CountyProfile);
  }
  // FIPS 48001: verified 2020 Census TIGERweb BAS 2026 tab20 internal point,
  // land/water areas and population; July 2025 estimate from Census QuickFacts.
  // Stable data are checked in the monthly Palestine/railroad source review.
  if (slug === 'anderson') {
    const land = 2752164823 / 2589988.110336;
    const water = 39845045 / 2589988.110336;
    const countySeatPlace = toCountySeatPlace('Palestine');
    return Promise.resolve({
      countySeat: countySeatPlace.displayName,
      countySeatPlace,
      population2020: 57922,
      population2025Estimate: 59805,
      landAreaSquareMiles: land,
      waterAreaSquareMiles: water,
      populationDensityPerSquareMile: density(57922, land),
      waterSharePercent: waterShare(land, water),
      latitude: 31.8412614,
      longitude: -95.6617267,
      majorCommunities: ['Palestine', 'Elkhart', 'Frankston', 'Neches'],
      sourceUrls: [TSL_COUNTY_SEATS_URL, 'https://tigerweb.geo.census.gov/tigerwebmain/Files/bas26/tigerweb_bas26_county_2020_tab20_tx.html', 'https://www.census.gov/quickfacts/fact/table/andersoncountytexas/LND110220'],
    } satisfies CountyProfile);
  }
  const cached = cache.get(slug);
  if (cached) return cached;
  const evict = () => { if (cache.get(slug) === promise) cache.delete(slug); };
  const promise = fetchCountyProfile(slug, countyName, evict).catch(error => {
    evict();
    throw error;
  });
  cache.set(slug, promise);
  return promise;
}

async function fetchCountyProfile(slug: string, countyName: string, evict: () => void): Promise<CountyProfile> {
  const [{ getCountyPropertyRecordBySlug }, { TEXAS_CITIES }] = await Promise.all([
    import('@/data/property/county-property-data'),
    import('@/data/texas-places'),
  ]);
  const propertyRecord = getCountyPropertyRecordBySlug(slug);
  const fips = propertyRecord?.fips;
  const countyCode = fips?.slice(2);
  const baseName = countyName.replace(/ County$/, '');
  const knownCommunities = TEXAS_CITIES
    .filter((city) => city.county === baseName)
    .map((city) => city.name)
    .sort((a, b) => a.localeCompare(b));

  const [seatsResult, censusFactsResult] = await Promise.allSettled([
    loadCountySeats(),
    loadCountyCensusFacts(),
  ]);
  // Partial results are valid for this render, but must not pin a degraded profile.
  if (seatsResult.status === 'rejected' || censusFactsResult.status === 'rejected') evict();

  const countySeatName = (seatsResult.status === 'fulfilled' ? seatsResult.value.get(normalizeCountyKey(baseName)) : undefined) ?? VERIFIED_COUNTY_SEAT_FALLBACKS[slug];
  const countySeatPlace = countySeatName ? toCountySeatPlace(countySeatName) : undefined;
  const countySeat = countySeatPlace?.displayName;
  const censusFacts = censusFactsResult.status === 'fulfilled' && countyCode ? censusFactsResult.value.get(countyCode) ?? {} : {};
  const fallbackGeography = COUNTY_GEOGRAPHY_FALLBACKS[slug];
  const latitude = censusFacts.latitude ?? fallbackGeography?.latitude;
  const longitude = censusFacts.longitude ?? fallbackGeography?.longitude;
  const usedGeographyFallback = fallbackGeography != null && (censusFacts.latitude == null || censusFacts.longitude == null);
  const majorCommunities = Array.from(new Set([countySeatName, ...(VERIFIED_COUNTY_COMMUNITIES[slug] ?? knownCommunities)].filter((value): value is string => Boolean(value))));
  // Census QuickFacts 2020, FIPS 48309: McLennan County 260,579 residents.
  // Source: https://www.census.gov/quickfacts/fact/table/mclennancountytexas/PST045225
  const population2020 = slug === 'mclennan' ? 260579 : censusFacts.population2020;
  const populationDensityPerSquareMile = density(population2020, censusFacts.landAreaSquareMiles);
  const waterSharePercent = waterShare(censusFacts.landAreaSquareMiles, censusFacts.waterAreaSquareMiles);

  return {
    countySeat,
    countySeatPlace,
    population2020,
    population2025Estimate: VERIFIED_2025_CENSUS_ESTIMATES[slug],
    landAreaSquareMiles: censusFacts.landAreaSquareMiles,
    waterAreaSquareMiles: censusFacts.waterAreaSquareMiles,
    populationDensityPerSquareMile,
    waterSharePercent,
    latitude,
    longitude,
    majorCommunities,
    sourceUrls: [
      TSL_COUNTY_SEATS_URL,
      CENSUS_TIGERWEB_SOURCE_URL,
      ...(usedGeographyFallback ? [CENSUS_TIGERWEB_COUNTY_SNAPSHOT_URL] : []),
      ...(slug === 'van-zandt' ? ['https://www.tshaonline.org/handbook/entries/van-zandt-county', 'https://www.census.gov/quickfacts/fact/table/vanzandtcountytexas/PST045225', 'https://www.vanzandtcounty.org/upload/page/2695/2025%20DOCS/VanZandtCountyWallMap11292023.pdf'] : []),
      ...(slug === 'el-paso' ? ['https://www.census.gov/quickfacts/fact/table/elpasocountytexas/PST045225', 'https://epcountyvotestx.gov/maps/municipalities', 'https://www.twdb.texas.gov/board/2022/01/Board/Brd06.pdf'] : []),
      ...(slug === 'cass' ? [
        'https://atcog.org/wp-content/uploads/2025/07/CEDS-Booklet-approved-2023-updated-June-26-2025-Board-of-Directors.pdf',
        'https://www.tshaonline.org/handbook/entries/cass-county',
        'https://comptroller.texas.gov/taxes/property-tax/county-directory/cass.php',
      ] : []),
    ],
  };
}

function toCountySeatPlace(name: string): CountySeatPlace {
  return {
    name,
    displayName: `${name}, Texas`,
    entityType: 'place',
    role: 'county-seat',
    state: 'Texas',
    sourceUrl: TSL_COUNTY_SEATS_URL,
  };
}

async function fetchCountySeats() {
  const html = await readCountySource(TSL_COUNTY_SEATS_URL, 'text/html', response => response.text());
  const result = new Map<string, string>();
  for (const row of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((match) => stripHtml(match[1]));
    if (cells.length < 2) continue;
    const county = cells[0].replace(/ County$/i, '').trim();
    const seat = cells[1].trim();
    if (county && seat) result.set(normalizeCountyKey(county), seat);
  }
  if (result.size === 0) throw new Error('No county records returned');
  return result;
}

async function fetchCountyCensusFacts() {
  const url = new URL(CENSUS_TIGERWEB_COUNTIES_URL);
  url.searchParams.set('where', "STATE='48'");
  url.searchParams.set('outFields', 'COUNTY,POP100,AREALAND,AREAWATER,INTPTLAT,INTPTLON');
  url.searchParams.set('returnGeometry', 'false');
  url.searchParams.set('f', 'json');

  const payload = await readCountySource(url, 'application/json', async response => await response.json() as { features?: TigerwebCountyFeature[] });
  const squareMetersPerSquareMile = 2_589_988.110336;
  const result = new Map<string, CountyCensusFacts>();

  for (const feature of payload.features ?? []) {
    const attributes = feature.attributes;
    if (!attributes?.COUNTY) continue;
    const countyCode = String(attributes.COUNTY).padStart(3, '0');
    const population = finiteNumber(attributes.POP100);
    const land = finiteNumber(attributes.AREALAND);
    const water = finiteNumber(attributes.AREAWATER);
    const latitude = finiteNumber(attributes.INTPTLAT);
    const longitude = finiteNumber(attributes.INTPTLON);

    result.set(countyCode, {
      population2020: population,
      landAreaSquareMiles: land != null ? land / squareMetersPerSquareMile : undefined,
      waterAreaSquareMiles: water != null ? water / squareMetersPerSquareMile : undefined,
      latitude,
      longitude,
    });
  }

  if (result.size === 0) throw new Error('No county records returned');
  return result;
}

function finiteNumber(value: string | number | undefined) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function density(population: number | undefined, landAreaSquareMiles: number | undefined) {
  if (population == null || landAreaSquareMiles == null || landAreaSquareMiles <= 0) return undefined;
  return population / landAreaSquareMiles;
}

function waterShare(landAreaSquareMiles: number | undefined, waterAreaSquareMiles: number | undefined) {
  if (landAreaSquareMiles == null || waterAreaSquareMiles == null) return undefined;
  const totalArea = landAreaSquareMiles + waterAreaSquareMiles;
  if (totalArea <= 0) return undefined;
  return (waterAreaSquareMiles / totalArea) * 100;
}

function normalizeCountyKey(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function stripHtml(value: string) {
  return decodeEntities(value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function decodeEntities(value: string) {
  return value.replace(/&amp;/g, '&').replace(/&#0*39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ');
}

export function countyProfileDescription(countyName: string, profile: CountyProfile) {
  const population = profile.population2020;
  const landArea = profile.landAreaSquareMiles;
  const densityValue = profile.populationDensityPerSquareMile;
  const waterShareValue = profile.waterSharePercent;
  const communityNames = profile.majorCommunities.filter((community) => `${community}, Texas` !== profile.countySeat);
  const sentences = [`${countyName} is one of Texas's 254 counties.`];

  if (waterShareValue != null && waterShareValue >= 10 && landArea != null && profile.waterAreaSquareMiles != null) {
    sentences.push(`Census geography records about ${Math.round(landArea).toLocaleString('en-US')} square miles of land and ${Math.round(profile.waterAreaSquareMiles).toLocaleString('en-US')} square miles of water, with water accounting for about ${waterShareValue.toFixed(1)}% of the mapped land-and-water area.`);
    if (population != null) sentences.push(`The 2020 Census counted ${population.toLocaleString('en-US')} residents.`);
  } else if (population != null && landArea != null && densityValue != null) {
    sentences.push(`The 2020 Census counted ${population.toLocaleString('en-US')} residents across about ${Math.round(landArea).toLocaleString('en-US')} square miles of land, or roughly ${formatDensity(densityValue)} residents per square mile.`);
  } else if (population != null) {
    sentences.push(`The 2020 Census counted ${population.toLocaleString('en-US')} residents.`);
  } else if (landArea != null) {
    sentences.push(`Census geography records about ${Math.round(landArea).toLocaleString('en-US')} square miles of land.`);
  }

  if (profile.countySeat) sentences.push(`${profile.countySeat} is the verified county seat.`);

  if (communityNames.length >= 3) {
    sentences.push(`Texas Defined's structured place directory also connects this county reference to ${communityNames.slice(0, 4).join(', ')}${communityNames.length > 4 ? ', and additional listed communities' : ''}.`);
  } else if (communityNames.length === 2) {
    sentences.push(`The structured place directory also connects this county reference to ${communityNames[0]} and ${communityNames[1]}.`);
  } else if (communityNames.length === 1) {
    sentences.push(`The structured place directory also connects this county reference to ${communityNames[0]}.`);
  } else {
    sentences.push('Broader community coverage is added only when a place-to-county relationship is present in the structured Texas Defined directory.');
  }

  sentences.push('County-seat information is checked against the Texas State Library; population and geography figures come from the U.S. Census Bureau.');
  return sentences.join(' ');
}

export function formatDensity(value: number) {
  if (value >= 100) return Math.round(value).toLocaleString('en-US');
  if (value >= 10) return value.toFixed(1);
  return value.toFixed(2);
}
