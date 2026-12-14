import { readFile } from 'node:fs/promises';

const token = process.env.CLOUDFLARE_CACHE_API_TOKEN?.trim() || process.env.CLOUDFLARE_API_TOKEN?.trim();
const zoneName = (process.env.CLOUDFLARE_ZONE_NAME || 'texasdefined.com').trim();
const rawUrls = process.env.CLOUDFLARE_PURGE_URLS || '';
const purgeMetroProximity = process.env.CLOUDFLARE_PURGE_METRO_PROXIMITY?.trim().toLowerCase() === 'true';

if (!token) {
  throw new Error('CLOUDFLARE_CACHE_API_TOKEN or CLOUDFLARE_API_TOKEN is required for targeted cache purge.');
}

const maybornAuthorityUrl = `https://${zoneName}/destination/mayborn-museum-waco`;
const borderfestAuthorityUrl = `https://${zoneName}/event/hidalgo-borderfest`;
const paintedChurchSanAntonioUrl = `https://${zoneName}/explore/painted-churches/guides/painted-churches-from-san-antonio`;

async function readPaintedChurchGuideSlugs() {
  const source = await readFile(new URL('../../src/data/painted-church-search-guides.ts', import.meta.url), 'utf8');
  const slugs = [...source.matchAll(/\bslug:\s*"([^"]+)"/g)].map((match) => match[1]);
  if (slugs.length === 0) throw new Error('No Painted Churches guide slugs were found for cache purge.');
  return [...new Set(slugs)];
}

const paintedChurchGuideUrls = [
  `https://${zoneName}/explore/painted-churches/guides`,
  `https://${zoneName}/explore/painted-churches/routes`,
  ...(await readPaintedChurchGuideSlugs()).map((slug) => `https://${zoneName}/explore/painted-churches/guides/${slug}`),
];

// Public-region and landscape authority HTML can remain stale on Cloudflare
// even after a successful Workers deployment. Invalidate all seven dynamic
// regional travel hubs plus the governed landscape/scenic discovery pages,
// not just the previously maintained museum and sports-venue URLs.
const regionalAuthorityPurgeUrls = [
  ...["hill-country","gulf-coast","big-bend","panhandle","piney-woods","prairies-lakes","south-texas"].map((id) => `https://${zoneName}/explore/region/${id}`),
  ...["best-places-to-photograph-texas-landscapes","best-scenic-drives-for-every-texas-landscape","cross-timbers","forests","guadalupe-mountains","most-beautiful-landscapes-in-texas","permian-basin","post-oak-savannah","rivers-and-river-valleys","rolling-plains","texas-geography-explained","texas-landscapes-by-region","what-part-of-texas-looks-like-arizona-colorado-or-the-south","why-is-the-texas-hill-country-so-hilly"].map((slug) => `https://${zoneName}/explore/landscapes/${slug}`),
  `https://${zoneName}/explore/swimming-holes-river-tubing`,
];

// Discover pages point to build-time generated, immutable-in-source WebP files.
// Purging only the HTML preserves cached 404s for those image URLs after deploy.
// Derive the exact file set from the governed image materializer, not a duplicated list.
async function discoverImagePurgeUrls() {
  const manifest = await readFile(new URL('../assets/materialize-discover-overrides.mjs', import.meta.url), 'utf8');
  const slugs = [...manifest.matchAll(/^\s*\[\s*\n\s*"([a-z0-9-]+)",/gm)].map((match) => match[1]);
  if (slugs.length < 42 || new Set(slugs).size !== slugs.length) {
    throw new Error(`Governed Discover manifest is incomplete or has duplicate slugs: ${slugs.length}`);
  }
  return slugs.map((slug) => `https://${zoneName}/images/discover/${slug}.webp`);
}
const generatedDiscoverImageUrls = await discoverImagePurgeUrls();

const alwaysPurgeUrls = [
  `https://${zoneName}/destination/south-congress-avenue-austin`,
  `https://${zoneName}/destination/log-cabin-village-fort-worth`,
  `https://${zoneName}/destination/el-paso-scenic-drive`,
  `https://${zoneName}/city/austin`,
  `https://${zoneName}/city/fort-worth`,
  `https://${zoneName}/city/el-paso`,
  `https://${zoneName}/explore/near/austin`,
  `https://${zoneName}/explore/near/fort-worth`,
  `https://${zoneName}/explore/near/el-paso`,
  `https://${zoneName}/county/travis`,
  `https://${zoneName}/destination/san-antonio-historic-market-square`,
  `https://${zoneName}/destination/dallas-arts-district`,
  `https://${zoneName}/destination/houston-market-square-park`,
  `https://${zoneName}/city/san-antonio`,
  `https://${zoneName}/county/bexar`,
  `https://${zoneName}/explore/near/san-antonio`,
  `https://${zoneName}/city/dallas`,
  `https://${zoneName}/county/dallas`,
  `https://${zoneName}/explore/near/dallas`,
  `https://${zoneName}/city/houston`,
  `https://${zoneName}/county/harris`,
  `https://${zoneName}/explore/near/houston`,
  // Ten source-verified music history authority articles: earlier acceptance
  // only exercised nonce queries, which may hide older clean HTML at the edge.
  // Purge canonical HTML after a verified Worker replacement; never purge the zone.
  ...[
    "/broken-spoke-austin-history",
    "/continental-club-austin-history",
    "/antones-austin-history",
    "/billy-bobs-texas-history",
    "/texas-music-cities",
    "/austin-music-history",
    "/houston-music-history",
    "/san-antonio-music-history",
    "/corpus-christi-music-history",
    "/lubbock-music-history",
  ].map((path) => `https://${zoneName}${path}`),
  // Protected attraction PR #7014 changes shared route metadata, city discovery,
  // county visitor links and image rights. Invalidate exactly these canonical
  // pages after successful Worker replacement, never the whole zone.
  ...[
    "/destination/san-antonio-japanese-tea-garden",
    "/destination/fort-worth-water-gardens",
    "/destination/houston-botanic-garden",
    "/destination/mount-bonnell",
    "/explore/near/austin",
    "/city/austin",
    "/county/travis",
    "/city/san-antonio",
    "/city/fort-worth",
    "/city/houston",
    "/county/bexar",
    "/county/tarrant",
    "/county/harris",
    "/destination/congress-avenue-bridge-bats",
    "/destination/texas-governors-mansion",
    "/destination/historic-driskill-hotel",
    "/sitemap-explore.xml",
  ].map((path) => `https://${zoneName}${path}`),
  // Google-specific indexing changes must not leave a stale primary XML sitemap
  // in Cloudflare's edge cache after the Worker deploys the new policy.
  `https://${zoneName}/sitemap.xml`,
  // List and map use separate query-string cache keys. Purge each visitor
  // variant after verified Worker replacement; stale ?view=map HTML otherwise
  // can keep presenting a superseded 15-lake map after source updates.
  `https://${zoneName}/fishing/plan`,
  `https://${zoneName}/fishing/plan?view=map`,
  `https://${zoneName}/fishing/plan?view=list`,
  // Preserve the 72-guide fishing release after every Worker update; a stale
  // edge snapshot must not show an old species grade, defensive copy or layout.
  ...[
    "/fishing/lakes",
    "/fishing/lakes/falcon-international-reservoir",
    "/fishing/lakes/lake-somerville",
    "/fishing/lakes/lake-bridgeport",
    "/fishing/lakes/lake-tawakoni",
    "/fishing/lakes/richland-chambers-reservoir",
    "/fishing/lakes/cedar-creek-reservoir",
    "/fishing/lakes/lake-palestine",
    "/fishing/lakes/medina-lake",
    "/fishing/lakes/lake-sweetwater",
  ].map((path) => "https://" + zoneName + path),
  // Preserve the live, ordinary Fredericksburg weekend article after editorial rewrites.
  `https://${zoneName}/article/fredericksburg-texas-wineries-things-to-do-guide`,
  // This Texas-local holiday calendar loses expired 2026–27 occurrences at
  // midnight even when the source bundle is unchanged. A cached canonical
  // HTML response triggered deploy run #45072884807's strict 245-item mismatch.
  // Purge only the affected visitor pages after successful Worker replacement.
  `https://${zoneName}/events/christmas-events`,
  `https://${zoneName}/events`,
  `https://${zoneName}/event/caldwell-kolache-festival`,
  `https://${zoneName}/county/burleson`,
  // Keep source-verified 2027 Mardi Gras guide and statewide calendar canonical HTML in sync
  // with new Worker releases. A cancelled deploy can otherwise leave 2026 edge HTML cached.
  `https://${zoneName}/event/oak-cliff-mardi-gras-parade`,
  // Public 2027 Port Arthur gate-hour corrections must reach ordinary visitor HTML too.
  `https://${zoneName}/event/mardi-gras-port-arthur`,
  // Independently licensed Beaumont images must not be hidden behind stale noindex HTML.
  `https://${zoneName}/event/mardi-gras-southeast-texas-beaumont`,
  `https://${zoneName}/event/beaumont-pardi-gras`,
  `https://${zoneName}/events/mardi-gras`,
  ...regionalAuthorityPurgeUrls,
  // Image/Discover metadata repair surfaces — purge HTML so post-deploy strict audit sees the deployed revision.
  `https://${zoneName}/event/chappell-hill-bluebonnet-festival`,
  `https://${zoneName}/article/ima-hogg-texas-legacy`,
  `https://${zoneName}/article/camping-in-texas-with-your-dog`,
  `https://${zoneName}/article/texas-high-school-football-scores-schedules`,
  // Published football game-week snapshots and their linked school profiles
  // share a sourced league ledger. Invalidate the whole local authority cluster
  // after a verified deployment; do not leave old HTML pointing at new game data.
  `https://${zoneName}/texas-high-school-football-districts/6a-district-22`,
  // Katy's evergreen football guide must not retain a cached 2026-schedule SEO title or obsolete PDF after release.
  `https://${zoneName}/texas-high-school-football-teams/katy`,
  `https://${zoneName}/texas-high-school-football-districts/6a-district-21`,
  ...[
    'fort-bend-austin', 'fort-bend-bush', 'fort-bend-clements',
    'fort-bend-elkins', 'fort-bend-hightower', 'fort-bend-ridge-point',
    'fort-bend-travis', 'houston-strake-jesuit',
  ].map((slug) => `https://${zoneName}/texas-high-school-football-teams/${slug}`),
  `https://${zoneName}/article/best-lighthouses-to-visit-in-texas`,
  `https://${zoneName}/article/texas-medal-of-honor-heroes`,
  `https://${zoneName}/article/texas-red-river-war-guide`,
  `https://${zoneName}/article/republic-of-texas-government-trail`,
  `https://${zoneName}/article/brazoria-plantations-slavery-emancipation-history`,
  `https://${zoneName}/article/texas-frontier-forts-road-trip`,
  `https://${zoneName}/article/texas-ecoregions-habitats-guide`,
  `https://${zoneName}/county/collin`,
  // El Paso County guide uses a licensed first-party hero and must not retain cached pre-image HTML.
  `https://${zoneName}/county/el-paso`,
  `https://${zoneName}/county/crockett`,
  `https://${zoneName}/county/dickens`,
  `https://${zoneName}/destination/zapata-county-museum-history`,
  `https://${zoneName}/sports-venue/xtreme-raceway-park`,
  `https://${zoneName}/sports-venue/freeman-coliseum`,
  `https://${zoneName}/sports-venue/eagle-stadium-allen`,
  `https://${zoneName}/sports-venue/mesquite-memorial-stadium`,
  `https://${zoneName}/destination/fossil-rim-wildlife-center`,
  `https://${zoneName}/destination/sea-life-san-antonio-aquarium`,
  `https://${zoneName}/destination/san-antonio-aquarium`,
  `https://${zoneName}/destination/houston-interactive-aquarium-animal-preserve`,
  `https://${zoneName}/destination/ut-marine-science-institute-patton-center`,
  // Do not serve cached pre-rewrite Chamizal HTML after the researched NPS guide deploys.
  `https://${zoneName}/destination/chamizal-national-memorial`,
  // Preserve fresh park admission, trail comparisons, camping and image updates.
  `https://${zoneName}/destination/franklin-mountains-state-park`,
  `https://${zoneName}/destination/texas-hill-country-olive-co`,
  `https://${zoneName}/destination/brazos-bend-state-park`,
  `https://${zoneName}/destination/devils-river-state-natural-area`,
  `https://${zoneName}/destination/lake-corpus-christi-state-park`,
  `https://${zoneName}/destination/science-mill-johnson-city`,
  `https://${zoneName}/destination/silent-wings-museum-lubbock`,
  `https://${zoneName}/destination/governor-jim-hogg-city-park-quitman`,
  `https://${zoneName}/destination/messina-hof-hill-country`,
  `https://${zoneName}/destination/blanton-museum-of-art-austin`,
  `https://${zoneName}/destination/umlauf-sculpture-garden-museum-austin`,
  `https://${zoneName}/destination/texas-science-natural-history-museum-austin`,
  `https://${zoneName}/destination/dr-pepper-museum-waco`,
  `https://${zoneName}/destination/texas-ranger-hall-of-fame-museum-waco`,
  `https://${zoneName}/destination/my-story-museum-crystal-city`,
  `https://${zoneName}/destination/gonzales`,
  `https://${zoneName}/destination/clifton`,
  `https://${zoneName}/destination/la-grange`,
  `https://${zoneName}/explore/painted-churches/high-hill-nativity-of-mary`,
  `https://${zoneName}/explore/painted-churches/dubina-saints-cyril-methodius`,
  `https://${zoneName}/explore/painted-churches/umbarger-st-marys-catholic-church`,
  `https://${zoneName}/explore/painted-churches/lindsay-st-peters-catholic-church`,
  `https://${zoneName}/explore/painted-churches/fredericksburg-st-marys-catholic-church`,
  `https://${zoneName}/article/texas-rivers-explained`,
  `https://${zoneName}/article/texas-rio-grande-river-guide`,
  `https://${zoneName}/article/texas-six-man-football-rules-explained`,
  `https://${zoneName}/article/texas-major-cities-regional-differences`,
  `https://${zoneName}/explore/landscapes/why-is-the-texas-hill-country-so-hilly`,
  `https://${zoneName}/texas-mountain-biking-guide`,
  `https://${zoneName}/texas-horseback-riding-guide`,
  `https://${zoneName}/texas-ohv-guide`,
  `https://${zoneName}/texas-paddling-guide`,
  `https://${zoneName}/texas-rock-climbing-bouldering-guide`,
  maybornAuthorityUrl,
  borderfestAuthorityUrl,
  `https://${zoneName}/county/tarrant`,
  `https://${zoneName}/county/harris`,
  `https://${zoneName}/texas-high-school-football-teams/abbott`,
  ...paintedChurchGuideUrls,
];

const weekendEventUrls = [
  `https://${zoneName}/events/this-weekend`,
  `https://${zoneName}/events/houston-this-weekend`,
  `https://${zoneName}/events/dallas-this-weekend`,
  `https://${zoneName}/events/austin-this-weekend`,
  `https://${zoneName}/events/san-antonio-this-weekend`,
];

async function readMetroSlugs() {
  const source = await readFile(new URL('../../src/data/metro-proximity.ts', import.meta.url), 'utf8');
  const metroBlock = source.match(/export const METRO_PROXIMITY_METROS = \[([\s\S]*?)\]\s+as const;/)?.[1];
  if (!metroBlock) {
    throw new Error('Unable to locate METRO_PROXIMITY_METROS in src/data/metro-proximity.ts.');
  }

  const metros = [...metroBlock.matchAll(/\bslug:\s*"([^"]+)"/g)].map((match) => match[1]);
  if (metros.length === 0) {
    throw new Error('No metro slugs were found in METRO_PROXIMITY_METROS.');
  }

  return [...new Set(metros)];
}

const metroUrls = purgeMetroProximity
  ? await (async () => {
      const metros = await readMetroSlugs();
      const collections = [
        'things-to-do',
        'day-trips',
        'weekend-trips',
        'road-trips',
        'state-parks',
        'small-towns',
        'small-towns-1-hour',
        'small-towns-2-hours',
        'small-towns-3-hours',
        'lakes-rivers',
        'lakes',
        'swimming-holes',
        'historic-sites',
      ];
      return [
        ...metros.flatMap((metro) => [
          `https://${zoneName}/explore/near/${metro}`,
          ...collections.map((collection) => `https://${zoneName}/explore/near/${metro}/${collection}`),
        ]),
        `https://${zoneName}/sitemap-explore.xml`,
      ];
    })()
  : [];

const urls = [...new Set([
  ...generatedDiscoverImageUrls,
  ...rawUrls
    .split(/[\n,]+/)
    .map((value) => value.trim())
    .filter(Boolean),
  ...alwaysPurgeUrls,
  ...weekendEventUrls,
  ...metroUrls,
])];

if (urls.length === 0) {
  throw new Error('Cloudflare targeted purge URL list is empty.');
}

for (const value of urls) {
  const parsed = new URL(value);
  if (parsed.protocol !== 'https:' || parsed.hostname !== zoneName) {
    throw new Error(`Refusing to purge URL outside https://${zoneName}: ${value}`);
  }
}

const headers = {
  authorization: `Bearer ${token}`,
  'content-type': 'application/json',
};

async function fetchCloudflareJson(url, options, label) {
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20_000) });
      const body = await response.text();
      let payload;
      try {
        payload = JSON.parse(body);
      } catch {
        const preview = body.replace(/\\s+/g, ' ').trim().slice(0, 160);
        throw new Error(`${label} returned non-JSON HTTP ${response.status}${preview ? `: ${preview}` : ''}`);
      }
      if (response.ok && payload?.success === true) return { response, payload };
      const messages = [
        ...(Array.isArray(payload?.errors) ? payload.errors : []),
        ...(Array.isArray(payload?.messages) ? payload.messages : []),
      ].map((item) => item?.message).filter(Boolean).join(' | ');
      throw new Error(`${label} failed with HTTP ${response.status}${messages ? `: ${messages}` : ''}`);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (attempt < 4) {
        console.warn(`${label} attempt ${attempt}/4 failed: ${lastError.message}; retrying.`);
        await new Promise((resolve) => setTimeout(resolve, attempt * 2_000));
      }
    }
  }
  throw lastError || new Error(`${label} failed without a response.`);
}

const { payload: zonesPayload } = await fetchCloudflareJson(
  `https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(zoneName)}&status=active&per_page=50`,
  { headers },
  'Cloudflare zone lookup',
);

const zones = Array.isArray(zonesPayload.result) ? zonesPayload.result : [];
const exactZone = zones.find((zone) => zone?.name === zoneName);
if (!exactZone?.id) {
  throw new Error(`Active Cloudflare zone not found for ${zoneName}.`);
}

const chunkSize = 30;
const chunks = [];
for (let index = 0; index < urls.length; index += chunkSize) {
  chunks.push(urls.slice(index, index + chunkSize));
}

for (let index = 0; index < chunks.length; index += 1) {
  const chunk = chunks[index];
  await fetchCloudflareJson(
    `https://api.cloudflare.com/client/v4/zones/${exactZone.id}/purge_cache`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({ files: chunk }),
    },
    `Cloudflare targeted purge batch ${index + 1}/${chunks.length}`,
  );

  console.log(`Cloudflare accepted targeted purge batch ${index + 1}/${chunks.length} for ${chunk.length} URL(s).`);
}

console.log(`Cloudflare accepted targeted purge for ${urls.length} URL(s) in ${zoneName} across ${chunks.length} request(s).`);
for (const url of urls) console.log(`- ${url}`);

// Verify actual served WebP bytes, not just metadata or purge-API success.
// Different Cloudflare edges can expose a transient stale 404 directly after
// the purge API returns. Require eventually decodable WebP, bounded to five
// probes; a persistently missing image still fails closed.
for (const slug of ['collin-county', 'freeman-coliseum', 'dubina-saints-cyril-methodius']) {
  const url = `https://${zoneName}/images/discover/${slug}.webp`;
  let verified = false;
  let lastReason = 'not checked';
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(url, {
        cache: 'no-store',
        headers: {
          'cache-control': 'no-cache',
          'user-agent': 'TexasDefined-Discover-Asset-PostPurge/1.0',
        },
        signal: AbortSignal.timeout(30_000),
      });
      const bytes = new Uint8Array(await response.arrayBuffer());
      const realWebp = bytes.length >= 12
        && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF'
        && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
      const type = (response.headers.get('content-type') ?? '').toLowerCase();
      if (response.ok && realWebp && type.startsWith('image/webp')) {
        console.log(`Discover image delivered valid WebP after cache purge: ${slug} (${bytes.length} bytes; attempt ${attempt})`);
        verified = true;
        break;
      }
      lastReason = `HTTP ${response.status}, bytes=${bytes.length}, type=${type}`;
    } catch (error) {
      lastReason = error instanceof Error ? error.message : String(error);
    }
    if (attempt < 5) {
      console.warn(`Discover post-purge edge not ready: ${slug}, attempt ${attempt}/5 (${lastReason}); retrying.`);
      await new Promise((resolve) => setTimeout(resolve, 3_000));
    }
  }
  if (!verified) throw new Error(`Discover image failed live post-purge binary verification after 5 attempts: ${url} ${lastReason}`);
}

const requiredMaybornMarkers = [
  'Mayborn Museum in Waco',
  'Cultural Crossroads changes the museum',
  'Attack of the Bloodsuckers!',
];
const retiredMaybornMarkers = [
  'Tours and experiences near Mayborn Museum',
  'Mayborn Museum | Texas Historic Site Guide',
];
let maybornVerified = false;
let maybornReason = 'no response';

for (let attempt = 1; attempt <= 6; attempt += 1) {
  try {
    const response = await fetch(maybornAuthorityUrl, {
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(30_000),
      headers: {
        'user-agent': 'TexasDefined-CI-Mayborn-Authority/1.0',
        'cache-control': 'no-cache',
        pragma: 'no-cache',
      },
    });
    const body = await response.text();
    const missing = requiredMaybornMarkers.filter((marker) => !body.includes(marker));
    const retired = retiredMaybornMarkers.filter((marker) => body.includes(marker));
    if (response.ok && missing.length === 0 && retired.length === 0) {
      maybornVerified = true;
      console.log(`Mayborn authority verification passed after targeted purge (attempt ${attempt}).`);
      break;
    }
    maybornReason = `HTTP ${response.status}; missing=${missing.join(' | ') || 'none'}; retired=${retired.join(' | ') || 'none'}`;
  } catch (error) {
    maybornReason = error instanceof Error ? error.message : String(error);
  }

  if (attempt < 6) await new Promise((resolve) => setTimeout(resolve, 5_000));
}

if (!maybornVerified) {
  throw new Error(`Mayborn authority page did not verify after targeted cache purge: ${maybornReason}`);
}

const requiredBorderfestMarkers = [
  'The next BorderFest dates are not confirmed yet',
  'Families have more than carnival rides',
  'Turn BorderFest into a Rio Grande Valley weekend',
  'Event facts last source-checked 2026-10-07',
];
const retiredBorderfestMarkers = [
  'Sunday adult one-day admission — $18.00 USD',
  'Use the latest confirmed four-day schedule',
  'Event facts last source-checked 2026-08-27',
];
let borderfestVerified = false;
let borderfestReason = 'no response';

for (let attempt = 1; attempt <= 6; attempt += 1) {
  try {
    const response = await fetch(borderfestAuthorityUrl, {
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(30_000),
      headers: {
        'user-agent': 'TexasDefined-CI-BorderFest-Authority/1.0',
        'cache-control': 'no-cache',
        pragma: 'no-cache',
      },
    });
    const body = await response.text();
    const missing = requiredBorderfestMarkers.filter((marker) => !body.includes(marker));
    const retired = retiredBorderfestMarkers.filter((marker) => body.includes(marker));
    if (response.ok && missing.length === 0 && retired.length === 0) {
      borderfestVerified = true;
      console.log(`BorderFest authority public-cache verification passed after targeted purge (attempt ${attempt}).`);
      break;
    }
    borderfestReason = `HTTP ${response.status}; missing=${missing.join(' | ') || 'none'}; retired=${retired.join(' | ') || 'none'}`;
  } catch (error) {
    borderfestReason = error instanceof Error ? error.message : String(error);
  }

  if (attempt < 6) await new Promise((resolve) => setTimeout(resolve, 5_000));
}

if (!borderfestVerified) {
  throw new Error(`BorderFest authority page did not verify after targeted cache purge: ${borderfestReason}`);
}


if (purgeMetroProximity) {
  const cachedSurfaceChecks = [
    {
      label: 'Abilene metro hub',
      url: `https://${zoneName}/explore/near/abilene`,
      required: ['Nearby places worth opening first', 'Frontier Texas!'],
      sectionStart: 'Nearby places worth opening first',
      sectionEnd: 'How to use this guide',
      firstDestinationHref: '/destination/frontier-texas',
    },
    {
      label: 'Abilene state parks',
      url: `https://${zoneName}/explore/near/abilene/state-parks`,
      required: ['Abilene State Park'],
    },
    {
      label: 'Abilene historic sites',
      url: `https://${zoneName}/explore/near/abilene/historic-sites`,
      required: ['Buffalo Gap Historic Village', 'Fort Phantom Hill'],
    },
    {
      label: 'Abilene day trips',
      url: `https://${zoneName}/explore/near/abilene/day-trips`,
      required: ['Day Trips'],
    },
    {
      label: 'Abilene small towns',
      url: `https://${zoneName}/explore/near/abilene/small-towns`,
      required: ['Small Towns'],
    },
  ];

  for (const check of cachedSurfaceChecks) {
    let verified = false;
    let reason = 'no response';
    for (let attempt = 1; attempt <= 6; attempt += 1) {
      try {
        const response = await fetch(check.url, {
          redirect: 'follow',
          signal: AbortSignal.timeout(30_000),
          headers: {
            'user-agent': 'Mozilla/5.0 (compatible; TexasDefined-Public-Cache-Verification/1.0)',
            accept: 'text/html,application/xhtml+xml',
          },
        });
        const body = await response.text();
        const missing = check.required.filter((marker) => !body.includes(marker));
        let sectionProblem = '';
        if (check.sectionStart && check.firstDestinationHref) {
          const sectionStartIndex = body.indexOf(check.sectionStart);
          const sectionEndIndex = sectionStartIndex >= 0 && check.sectionEnd
            ? body.indexOf(check.sectionEnd, sectionStartIndex + check.sectionStart.length)
            : -1;
          const section = sectionStartIndex >= 0
            ? body.slice(sectionStartIndex, sectionEndIndex > sectionStartIndex ? sectionEndIndex : undefined)
            : '';
          const firstDestinationIndex = section.indexOf('/destination/');
          const expectedDestinationIndex = section.indexOf(check.firstDestinationHref);
          if (sectionStartIndex < 0) {
            sectionProblem = `section start ${check.sectionStart} is missing`;
          } else if (expectedDestinationIndex < 0) {
            sectionProblem = `${check.firstDestinationHref} is missing from the rendered nearby section`;
          } else if (firstDestinationIndex !== expectedDestinationIndex) {
            sectionProblem = `${check.firstDestinationHref} is not the first rendered destination card`;
          }
        }
        if (response.ok && missing.length === 0 && !sectionProblem) {
          verified = true;
          console.log(`${check.label} public-cache verification passed after targeted purge (attempt ${attempt}).`);
          break;
        }
        reason = `HTTP ${response.status}; missing=${missing.join(' | ') || 'none'}; section=${sectionProblem || 'ok'}`;
      } catch (error) {
        reason = error instanceof Error ? error.message : String(error);
      }

      if (attempt < 6) await new Promise((resolve) => setTimeout(resolve, 5_000));
    }

    if (!verified) {
      throw new Error(`${check.label} did not verify through the normal public cache after targeted purge: ${reason}`);
    }
  }
}


const requiredPaintedChurchMarkers = [
  'San Antonio to the Painted Churches: Complete One-Day Driving Guide',
  'Trip at a glance',
  'A route you can actually use',
  'Visitor information checked',
  'October 7, 2026',
];
const retiredPaintedChurchMarkers = [
  'Question this page answers',
  'All 50 searches',
  'Browse the full search-intent atlas',
];
let paintedChurchVerified = false;
let paintedChurchReason = 'no response';

for (let attempt = 1; attempt <= 6; attempt += 1) {
  try {
    const response = await fetch(paintedChurchSanAntonioUrl, {
      redirect: 'follow',
      cache: 'no-store',
      signal: AbortSignal.timeout(30_000),
      headers: {
        'user-agent': 'TexasDefined-CI-Painted-Churches-Authority/1.0',
        'cache-control': 'no-cache',
        pragma: 'no-cache',
      },
    });
    const body = await response.text();
    const missing = requiredPaintedChurchMarkers.filter((marker) => !body.includes(marker));
    const retired = retiredPaintedChurchMarkers.filter((marker) => body.includes(marker));
    if (response.ok && missing.length === 0 && retired.length === 0) {
      paintedChurchVerified = true;
      console.log(`Painted Churches San Antonio verification passed after targeted purge (attempt ${attempt}).`);
      break;
    }
    paintedChurchReason = `HTTP ${response.status}; missing=${missing.join(' | ') || 'none'}; retired=${retired.join(' | ') || 'none'}`;
  } catch (error) {
    paintedChurchReason = error instanceof Error ? error.message : String(error);
  }
  if (attempt < 6) await new Promise((resolve) => setTimeout(resolve, 5_000));
}

if (!paintedChurchVerified) {
  throw new Error(`Painted Churches San Antonio page did not verify after targeted cache purge: ${paintedChurchReason}`);
}
