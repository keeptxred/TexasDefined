import { expectedCjAccountClick } from '../ci/cj-account-link-contract.mjs';
import { runStayAffiliateRouteOwnershipTests } from './stay-affiliate-route-ownership-contract.mjs';
import fs from 'node:fs';
import vm from 'node:vm';

const root = fs.readFileSync('src/routes/__root.tsx', 'utf8');
const source = fs.readFileSync('public/stay-affiliate-options.js', 'utf8');
const stayRegistry = JSON.parse(fs.readFileSync('public/stay-nearby-hotels.json', 'utf8'));
const destinationStayRegistry = JSON.parse(fs.readFileSync('public/stay-nearby-destination-hotels.json', 'utf8'));
const hotelsVerification = JSON.parse(fs.readFileSync('public/stay-nearby-hotelscom-verification.json', 'utf8'));
const analytics = fs.readFileSync('src/platform/analytics.ts', 'utf8');
const eventRoute = fs.readFileSync('src/routes/event.$slug.lazy.tsx', 'utf8');
const destinationPlanner = fs.readFileSync('src/components/editorial/DestinationVisitPlanner.tsx', 'utf8');
const productionVerifier = fs.readFileSync('scripts/ci/verify-stay-affiliate-production.mjs', 'utf8');
const productionWorkflow = fs.readFileSync('.github/workflows/verify-stay-affiliate-production.yml', 'utf8');
const integrationDocs = fs.readFileSync('docs/expedia-affiliate-integration.md', 'utf8');
const casinoHub = fs.readFileSync('src/routes/explore.casinos.index.tsx', 'utf8');
const casinoGuide = fs.readFileSync('src/routes/explore.casinos.$slug.tsx', 'utf8');
const expediaBootstrap = fs.readFileSync('public/expedia-travel.js', 'utf8');
const destinationRouteSource = fs.readFileSync('src/routes/destination.$slug.tsx', 'utf8');

// Expedia owns async DOM placement. The CJ layer must be explicitly notified
// after insertion and route updates, rather than relying on main subtree timing.
// Preserve the verified local-US Magnolia hotel and rental destinations.
for (const marker of [
  'const isMagnoliaWacoGuide',
  'https://www.vrbo.com/vacation-rentals/usa/texas/waco/waco-convention-center',
  'Browse rentals near Waco Convention Center on Vrbo',
]) {
  if (!source.includes(marker)) throw new Error('Waco stay destination changed: ' + marker);
}
if (source.includes('https://www.vrbo.com/en-ca/vacation-rentals/united-states/texas/mclennan-county/waco')) {
  throw new Error('Waco stays must not revert to the Canadian-dollar Vrbo catalog');
}
const cjRefreshBridge = 'window.TexasDefinedStayAffiliateOptions?.sync?.();';
if (expediaBootstrap.split(cjRefreshBridge).length - 1 !== 3) {
  throw new Error('Expedia must refresh the governed CJ panel for generic/curated mount, explicit mount, and SPA route changes');
}
for (const needle of [
  'current?.dataset.surfaceType === "generic" && current.dataset.stayContext === expectedContext',
  'fallback.dataset.stayContext = expectedContext',
]) {
  if (!expediaBootstrap.includes(needle)) {
    throw new Error('Generic stay fallback must retain its context and cannot repeatedly delete embedded CJ offers: ' + needle);
  }
}

const errors = [];
try {
  await runStayAffiliateRouteOwnershipTests(expediaBootstrap, source, stayRegistry);
} catch (error) {
  errors.push('Offline stay route-ownership regression: ' + error.message);
}

function hotelsEvergreenMatches(value, destination, sid) {
  try {
    const u = new URL(value);
    const actualSid = u.searchParams.get('sid') || '';
    return u.origin === 'https://www.anrdoezrs.net' &&
      u.pathname === '/click-101876465-15734399' &&
      u.searchParams.size === 2 &&
      u.searchParams.get('url') === destination &&
      /^td_[a-z0-9_]{1,60}$/.test(actualSid) &&
      actualSid.length <= 64 &&
      (!sid || actualSid === sid);
  } catch { return false; }
}

// Fort McKavett is a history-and-visitor guide, so lodging belongs with
// practical visit planning. Avoid two near-identical hotel headings at page end.
if (!destinationPlanner.includes('destination.slug !== "fort-mckavett" && destination.slug !== "mount-bonnell" && (') ||
    !destinationPlanner.includes('<div role="group" data-stay-nearby-slot aria-label={`Places to stay near ${destination.name}`} />')) {
  errors.push('Destination Visit Planner must not duplicate Fort McKavett\'s earlier contextual lodging slot.');
}
if (!destinationRouteSource.includes('destination.slug === "fort-mckavett" && <div data-stay-nearby-slot')) {
  errors.push('Fort McKavett destination guide must explicitly place Stay Nearby immediately after Planning your visit.');
}
const routePlanning = destinationRouteSource.indexOf('id="before-you-go"');
const routeSlot = destinationRouteSource.indexOf('destination.slug === "fort-mckavett" && <div data-stay-nearby-slot');
const routeResearch = destinationRouteSource.indexOf('id="destination-research-sources"');
if (!(routePlanning >= 0 && routePlanning < routeSlot && routeSlot < routeResearch)) {
  errors.push('Fort McKavett lodging slot must be after visitor planning and before research citations.');
}
for (const snippet of [
  'if (normalizePath() !== "/destination/fort-mckavett" && normalizePath() !== "/destination/mount-bonnell" && normalizePath() !== "/best-places-to-go-camping-in-texas") container.append(eyebrow, heading);',
  'if (normalizePath() === "/destination/fort-mckavett" || normalizePath() === "/destination/mount-bonnell") {',
  'if (slot && current.parentElement !== slot) placeSurface(current, main);',
]) if (!expediaBootstrap.includes(snippet)) {
  errors.push('Fort McKavett or Mount Bonnell consolidated lodging heading or late-hydration repositioning missing: ' + snippet);
}

// Mount Bonnell's optional lodging follows its authority content, not the hero.
const mountSlot = destinationPlanner.indexOf('destination.slug === "mount-bonnell" && <div role="group" data-stay-nearby-slot');
const authorityContent = destinationPlanner.indexOf('<DestinationAuthoritySections');
if (!(authorityContent >= 0 && mountSlot > authorityContent)) {
  errors.push('Mount Bonnell must have exactly one late contextual lodging slot after visitor authority content.');
}
if (!source.includes('["/destination/fort-mckavett", "/destination/mount-bonnell"].includes(window.location.pathname.replace(')) {
  errors.push('Both approved guides must retain the consolidated booking actions.');
}

// The Expedia button must be the SAME click-loaded button, inside the CJ
// action row before Vrbo, and not a duplicate second lodging box.
for (const [sourceText, needle, label] of [
  [expediaBootstrap, 'search.dataset.expediaStaysSearch = "true"', 'original Expedia search control marked for relocation'],
  [expediaBootstrap, 'disclosure.dataset.expediaDisclosure = "true"', 'original Expedia disclosure identified for consolidation'],
  [expediaBootstrap, '? "py-2" : "border-y border-border py-8"', 'avoid double-bordered Fort McKavett lodging boxes'],
  [source, 'function unifyFortMcKavettBookingActions(surface, choice)', 'Fort McKavett one-panel integration'],
  [source, 'actions.insertBefore(expediaButton, vrbo);', 'Expedia button immediately before Vrbo'],
  [source, 'td-stay-affiliate-actions--fort-mckavett{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}', 'Expedia and Vrbo adjacent in a two-column desktop grid'],
  [source, 'td-stay-affiliate-actions--fort-mckavett{grid-template-columns:1fr}', 'one-column mobile stay actions'],
  [source, 'panel.appendChild(widgetHost)', 'Expedia widget inside same booking panel'],
  [source, 'surface.querySelector(\'[data-expedia-disclosure="true"]\')?.remove();', 'single consolidated affiliate disclosure'],
  [source, 'unifyFortMcKavettBookingActions(expediaSurface, choice);', 'one-panel integration is invoked'],
]) if (!sourceText.includes(needle)) errors.push('Fort McKavett unified lodging regression: ' + label);

// Camping must have one affiliate panel, not separate CJ and Expedia boxes.
// Keep the original click-loaded search and all four tracked providers.
for (const [body, marker, label] of [
  [expediaBootstrap, 'normalizePath() === "/best-places-to-go-camping-in-texas") search.dataset.expediaStaysSearch = "true"', 'Expedia search relocation marker'],
  [expediaBootstrap, 'normalizePath() === "/best-places-to-go-camping-in-texas") disclosure.dataset.expediaDisclosure = "true"', 'Expo disclosure relocation marker'],
  [expediaBootstrap, 'normalizePath() !== "/best-places-to-go-camping-in-texas") container.append(eyebrow, heading)', 'separate Expedia heading suppressed'],
  [source, 'function unifyCampingBookingActions(surface, choice)', 'camping-specific consolidation'],
  [source, 'heading.textContent = "RV rentals and nearby stays"', 'single lodging heading'],
  [source, 'actions.appendChild(expediaButton)', 'same Expedia button inserted into CJ choices'],
  [source, 'surface.querySelector(".td-stay-widget-host")', 'widget host kept in panel'],
  [source, 'surface.dataset.stayConsolidated = "camping"', 'idempotence marker'],
  [source, 'unifyCampingBookingActions(expediaSurface, choice);', 'consolidation invoked on sync'],
]) if (!body.includes(marker)) errors.push('Camping one-panel lodging regression: ' + label);

if (!casinoHub.includes('data-stay-nearby-slot') || !casinoGuide.includes('data-stay-nearby-slot')) {
  errors.push('Casino travel routes must reuse the first-party Stay Nearby placement slot.');
}
for (const suppressed of ['texas-gaming-laws', 'naskila-resort-leggett']) {
  if (!casinoGuide.includes(`guide.slug !== "${suppressed}"`) || !expediaBootstrap.includes(suppressed)) {
    errors.push(`Non-bookable casino page ${suppressed} must suppress lodging affiliates.`);
  }
}


const requireText = (text, needle, label) => {
  if (!text.includes(needle)) errors.push(`${label}: missing ${needle}`);
};

for (const [needle, label] of [
  ['## Hotels.com / Orbitz / Travelocity / Vrbo / RVshare contract', 'five-provider stay affiliate contract heading'],
  ['`rvshare.com` destinations are accepted', 'RVshare CJ host documentation'],
  ['**RV rental:** the canonical camping guide', 'RVshare route-scope documentation'],
  ['eligible camping/RV/state-park/outdoors/road-trip surfaces disclose Hotels.com, Travelocity and RVshare instead of Vrbo', 'RVshare disclosure documentation'],
  ['active CJ relationship plus observed conversion and realized commission', 'commission-aware routing documentation'],
]) requireText(integrationDocs, needle, label);

if (integrationDocs.includes('verified default lodging economics remain at parity')) {
  errors.push('Stay affiliate integration docs must not claim hotel commission parity; active CJ terms and booking type control realized payout.');
}

try {
  new vm.Script(source, { filename: 'public/stay-affiliate-options.js' });
} catch (error) {
  errors.push(`stay affiliate bootstrap does not parse: ${error.message}`);
}

try {
  const sandbox = {
    window: {
      location: { pathname: '/' },
      dataLayer: [],
      addEventListener() {},
      dispatchEvent() {},
      requestAnimationFrame() {},
    },
    document: {
      readyState: 'loading',
      addEventListener() {},
      querySelectorAll() { return []; },
    },
    URL,
    CustomEvent: class CustomEvent {},
    console,
  };
  vm.runInNewContext(source, sandbox, { filename: 'public/stay-affiliate-options.js' });
  const api = sandbox.window.TexasDefinedStayAffiliateOptions;
  if (!api || typeof api.bookingIntent !== 'function' || typeof api.comparisonHotelDestination !== 'function' || typeof api.ownerEligible !== 'function' || typeof api.rvshareEligible !== 'function' || typeof api.buildCjDeepLink !== 'function' || typeof api.exactPropertyDestination !== 'function' || typeof api.featuredGolfStay !== 'function') {
    errors.push('stay affiliate bootstrap must expose bookingIntent, comparisonHotelDestination, ownerEligible, rvshareEligible, buildCjDeepLink, exactPropertyDestination and featuredGolfStay for policy verification.');
  } else {
    const bookingCases = [
      ['/event/chappell-hill-bluebonnet-festival', 'hotel-first'],
      ['/sports-venue/globe-life-field', 'hotel-first'],
      ['/texas-state-fair', 'hotel-first'],
      ['/destination/fredericksburg', 'both'],
      ['/city/austin', 'both'],
      ['/county/travis', 'both'],
      ['/explore/painted-churches', 'both'],
      ['/best-places-to-go-camping-in-texas', 'both'],
      ['/texas-college-towns', 'both'],
      ['/texas-tailgating-guide', 'both'],
      ['/texas-unique-lodging', 'both'],
      ['/texas-music-venues', 'both'],
      ['/texas-roadside-oddities', 'both'],
    ];
    if (typeof api.casinoHotelChoices !== 'function') {
      errors.push('Casino pages must expose verified exact-property Hotels.com choices.');
    } else {
      const expected = {
        '/explore/casinos/kickapoo-lucky-eagle': 1,
        '/explore/casinos/near-houston': 2,
        '/explore/casinos/near-dallas-fort-worth': 1,
        '/explore/casinos/naskila-leggett': 0,
        '/explore/casinos/texas-gaming-laws': 0,
        '/explore/casinos/naskila-resort-leggett': 0,
      };
      for (const [route, count] of Object.entries(expected)) {
        const choices = api.casinoHotelChoices(route);
        if (choices.length !== count) errors.push(`Casino route ${route} expected ${count} verified property choices, got ${choices.length}.`);
        for (const choice of choices) {
          if (!choice.destination.startsWith('https://www.hotels.com/ho')
            || !choice.sourceUrl.startsWith('https://')
            || !hotelsEvergreenMatches(api.buildCjDeepLink(choice.destination), choice.destination)) {
            errors.push(`Casino route ${route} must use verified Hotels.com exact property and CJ deep link.`);
          }
        }
      }
    }
    for (const [pathname, expected] of bookingCases) {
      const actual = api.bookingIntent(pathname);
      if (actual !== expected) errors.push(`booking intent regression for ${pathname}: expected ${expected}, received ${actual}.`);
    }
    if (api.comparisonHotelDestination('hotel-first') !== 'https://www.orbitz.com/') errors.push('Hotel-first intent must route its comparison hotel option to Orbitz.');
    if (api.comparisonHotelDestination('both') !== 'https://www.travelocity.com/') errors.push('Broader destination/leisure intent must route its comparison hotel option to Travelocity.');
    if (!api.ownerEligible('/real-estate')) errors.push('Vrbo owner referral must remain eligible on /real-estate.');
    if (api.ownerEligible('/city/austin')) errors.push('Vrbo owner referral must not appear merely because a page is a city travel guide.');
    for (const pathname of ['/best-places-to-go-camping-in-texas', '/explore/rv-parks', '/explore/state-parks', '/explore/road-trips', '/explore/outdoors']) {
      if (!api.rvshareEligible(pathname)) errors.push(`RVshare must be eligible on high-intent outdoor route ${pathname}.`);
    }
    for (const pathname of ['/event/chappell-hill-bluebonnet-festival', '/destination/fredericksburg', '/city/austin', '/county/travis']) {
      if (api.rvshareEligible(pathname)) errors.push(`RVshare must fail closed on non-RV-specific route ${pathname}.`);
    }

    const hotelsDeepLink = api.buildCjDeepLink('https://www.hotels.com/');
    const orbitzDeepLink = api.buildCjDeepLink('https://www.orbitz.com/');
    const travelocityDeepLink = api.buildCjDeepLink('https://www.travelocity.com/');
    const vrboDeepLink = api.buildCjDeepLink('https://www.vrbo.com/');
    const rvshareDeepLink = api.buildCjDeepLink('https://rvshare.com/');
    if (!hotelsEvergreenMatches(hotelsDeepLink, 'https://www.hotels.com/')) {
      errors.push('Hotels.com must use CJ-approved Evergreen PID 101876465 and AID 15734399, with a bounded route SID.');
    }
    const palestineDestination = 'https://www.hotels.com/de1634643/hotels-palestine-texas/';
    if (!hotelsEvergreenMatches(api.buildCjDeepLink(palestineDestination, '/event/polar-express-palestine'), palestineDestination, 'td_polar_palestine')) {
      errors.push('Palestine referral must preserve CJ PID/AID, city deep link and td_polar_palestine SID.');
    }
    for (const [value, partner] of [[orbitzDeepLink, 'Orbitz'], [travelocityDeepLink, 'Travelocity'], [vrboDeepLink, 'Vrbo'], [rvshareDeepLink, 'RVshare']]) {
      if (value !== expectedCjAccountClick(partner.toLowerCase(), '/')) {
        errors.push(`${partner} must use its independently verified CJ creative, exact destination and page SID.`);
      }
    }

    if (hotelsVerification.version !== 1) errors.push('Hotels.com property verification registry must be version 1.');
    if (hotelsVerification.publisherId !== '101876465') errors.push('Hotels.com property verification registry must remain bound to TexasDefined CJ publisher 101876465.');
    if (hotelsVerification.policy?.exactPropertyOnly !== true || hotelsVerification.policy?.broadSearchAllowed !== false) {
      errors.push('Hotels.com property verification policy must require exact properties and forbid broad search URLs.');
    }

    const baseActiveProperties = (stayRegistry.properties || []).filter((property) => property.status === 'active');
    const destinationActiveProperties = (destinationStayRegistry.properties || []).filter((property) => property.status === 'active');
    const activeProperties = [...baseActiveProperties, ...destinationActiveProperties];
    const evidence = hotelsVerification.properties || [];
    if (baseActiveProperties.length !== 18) errors.push(`Exact Hotels.com base cohort expects 18 active curated properties; found ${baseActiveProperties.length}.`);
    if (destinationActiveProperties.length !== 12) errors.push(`Exact Hotels.com destination cohort expects 12 active curated properties; found ${destinationActiveProperties.length}.`);
    if (activeProperties.length !== 30) errors.push(`Exact Hotels.com coverage expects 30 active governed properties; found ${activeProperties.length}.`);
    if (evidence.length !== activeProperties.length) errors.push(`Hotels.com verification evidence must cover every active governed property; expected ${activeProperties.length}, found ${evidence.length}.`);

    const evidenceById = new Map();
    for (const item of evidence) {
      if (!item?.propertyId || evidenceById.has(item.propertyId)) errors.push(`Invalid or duplicate Hotels.com verification evidence: ${item?.propertyId ?? '<missing>'}.`);
      evidenceById.set(item.propertyId, item);
    }

    const seenPropertyDestinations = new Set();
    for (const property of activeProperties) {
      const item = evidenceById.get(property.id);
      if (!item) {
        errors.push(`${property.id} is missing Hotels.com verification evidence.`);
        continue;
      }
      if (item.name !== property.name) errors.push(`${property.id} Hotels.com verification name does not match the canonical curated property name.`);
      const destination = api.exactPropertyDestination(property.name);
      if (!destination) {
        errors.push(`${property.id} is missing an exact Hotels.com property destination.`);
        continue;
      }
      if (item.destinationUrl !== destination) errors.push(`${property.id} runtime Hotels.com destination diverges from its verification record.`);
      if (!/^https:\/\/www\.hotels\.com\/ho\d+\/[a-z0-9-]+\/$/i.test(destination)) {
        errors.push(`${property.id} does not use a stable exact-property Hotels.com URL: ${destination}`);
      }
      if (seenPropertyDestinations.has(destination)) errors.push(`${property.id} reuses another property's Hotels.com destination: ${destination}`);
      seenPropertyDestinations.add(destination);
      const affiliateUrl = api.buildCjDeepLink(destination);
      if (!hotelsEvergreenMatches(affiliateUrl, destination)) {
        errors.push(`${property.id} exact Hotels.com target does not generate a TexasDefined CJ deep link.`);
      }
    }
    if (api.exactPropertyDestination('Not A Curated Hotel') !== null) errors.push('Unknown hotel names must fail closed instead of receiving a guessed property URL.');

    // Distinct, source-verified historic hotel opportunity; not part of the 30-card cohort.
    if (typeof api.hotelPasoStay !== 'function') {
      errors.push('Hotel Paso exact-stay resolver missing.');
    } else {
      const stay = api.hotelPasoStay('/destination/hotel-paso-del-norte');
      if (!stay || stay.name !== 'Hotel Paso Del Norte, Autograph Collection'
        || stay.destination !== 'https://www.hotels.com/ho114680/hotel-paso-del-norte-autograph-collection-el-paso-united-states-of-america/'
        || stay.sourceUrl !== 'https://www.hotelpdn.com/location'
        || stay.verifiedAt !== '2026-10-17'
        || !hotelsEvergreenMatches(api.buildCjDeepLink(stay.destination, '/destination/hotel-paso-del-norte'), stay.destination, 'td_destination_hotel_paso_del_norte')) {
        errors.push('Hotel Paso exact-property listing, verified operator identity or publisher deeplink drifted.');
      }
      for (const pathname of ['/destination/magoffin-home', '/city/el-paso', '/county/el-paso', '/destination/hotel-paso-del-norte-other', '/explore/casinos/near-houston']) {
        if (api.hotelPasoStay(pathname) !== null) errors.push('Hotel Paso offer leaked to '+pathname);
      }
    }
    for (const clause of ['placement: "hotel-paso-exact-hotel-stay"', 'operator identity checked against', 'hotelPasoStay() ? "hotel-paso-exact"', 'Check Hotel Paso del Norte on Hotels.com', 'variant: featuredStay || hotelPasoExact || showRvshare ? "secondary" : "primary"']) {
      if (!source.includes(clause)) errors.push('Hotel Paso commercial attribution or route guard missing: '+clause);
    }

    const featuredGolfCases = [
      ['/sports-venue/pga-frisco-fields-ranch', 'Omni PGA Frisco Resort & Spa', 'https://www.hotels.com/ho2796737888/omni-pga-frisco-resort-frisco-united-states-of-america/', 'www.omnihotels.com'],
      ['/sports-venue/tpc-san-antonio', 'JW Marriott San Antonio Hill Country Resort & Spa', 'https://www.hotels.com/ho325236/jw-marriott-san-antonio-hill-country-resort-spa-san-antonio-united-states-of-america/', 'www.marriott.com'],
      ['/sports-venue/memorial-park-golf-course', 'Holiday Inn Express & Suites Houston - Memorial Park Area', 'https://www.hotels.com/ho211068/holiday-inn-express-suites-houston-memorial-park-area-an-ihg-hotel-houston-united-states-of-america/', 'www.ihg.com'],
    ];
    const seenFeaturedGolfDestinations = new Set();
    for (const [pathname, expectedName, expectedDestination, expectedSourceHost] of featuredGolfCases) {
      const stay = api.featuredGolfStay(pathname);
      if (!stay) {
        errors.push(`${pathname} is missing its source-backed featured golf stay.`);
        continue;
      }
      if (stay.name !== expectedName) errors.push(`${pathname} featured golf stay name drifted.`);
      if (stay.destination !== expectedDestination) errors.push(`${pathname} featured golf Hotels.com destination drifted.`);
      if (stay.verifiedAt !== '2026-09-23') errors.push(`${pathname} featured golf source-review date drifted.`);
      if (!stay.context || stay.context.length < 40) errors.push(`${pathname} featured golf stay lacks useful visitor context.`);
      try {
        const sourceUrl = new URL(stay.sourceUrl);
        if (sourceUrl.protocol !== 'https:' || sourceUrl.hostname !== expectedSourceHost) errors.push(`${pathname} featured golf source must remain on ${expectedSourceHost}.`);
      } catch {
        errors.push(`${pathname} featured golf source URL is invalid.`);
      }
      if (!/^https:\/\/www\.hotels\.com\/ho\d+\/[a-z0-9-]+\/$/i.test(stay.destination)) errors.push(`${pathname} featured golf destination must be a stable exact-property Hotels.com URL.`);
      if (seenFeaturedGolfDestinations.has(stay.destination)) errors.push(`${pathname} reuses another featured golf Hotels.com destination.`);
      seenFeaturedGolfDestinations.add(stay.destination);
      const affiliateUrl = api.buildCjDeepLink(stay.destination);
      if (!hotelsEvergreenMatches(affiliateUrl, stay.destination)) errors.push(`${pathname} featured golf stay does not generate a TexasDefined CJ deep link.`);
    }
    if (api.featuredGolfStay('/sports-venue/colonial-country-club') !== null) errors.push('Colonial must keep its governed three-card cohort instead of receiving the text-only featured-golf fallback.');
    if (api.featuredGolfStay('/sports-venue/globe-life-field') !== null) errors.push('Non-golf venues must fail closed for the featured-golf stay mapping.');

    let rejectedUnsupportedHost = false;
    try {
      api.buildCjDeepLink('https://example.com/');
    } catch {
      rejectedUnsupportedHost = true;
    }
    if (!rejectedUnsupportedHost) errors.push('CJ deep-link builder must reject destinations outside Hotels.com, Orbitz, Travelocity, Vrbo and RVshare.');
  }
} catch (error) {
  errors.push(`stay affiliate route-policy runtime check failed: ${error.message}`);
}

for (const [needle, label] of [
  ['<script src="/stay-affiliate-options.js" defer />', 'root bootstrap'],
  ['"query-input": "required name=search_term_string"', 'SearchAction contract'],
]) requireText(root, needle, label);

const expediaPosition = root.indexOf('<script src="/expedia-travel.js" defer />');
const affiliatePosition = root.indexOf('<script src="/stay-affiliate-options.js" defer />');
if (expediaPosition < 0 || affiliatePosition < 0 || affiliatePosition < expediaPosition) {
  errors.push('Hotels.com/Orbitz/Travelocity/Vrbo/RVshare bootstrap must load after the existing Expedia/Stay Nearby bootstrap.');
}

for (const [needle, label] of [
  ['const CJ_PUBLISHER_ID = "101876465"', 'TexasDefined CJ publisher ID'],
  ['CJ_VERIFIED_STAY_LINKS', 'verified advertiser-specific Get Code registry'],
  ['const VERIFIED_PROPERTY_DESTINATIONS = new Map([', 'exact Hotels.com property registry'],
  ['const FEATURED_GOLF_STAYS = new Map([', 'source-backed featured golf stay registry'],
  ['https://www.hotels.com/ho2796737888/omni-pga-frisco-resort-frisco-united-states-of-america/', 'Omni PGA Frisco exact Hotels.com target'],
  ['https://www.hotels.com/ho325236/jw-marriott-san-antonio-hill-country-resort-spa-san-antonio-united-states-of-america/', 'JW Marriott TPC San Antonio exact Hotels.com target'],
  ['https://www.hotels.com/ho211068/holiday-inn-express-suites-houston-memorial-park-area-an-ihg-hotel-houston-united-states-of-america/', 'Memorial Park hotel exact Hotels.com target'],
  ['https://www.omnihotels.com/hotels/pga-frisco', 'Omni PGA Frisco official source'],
  ['https://www.marriott.com/en-us/hotels/satjw-jw-marriott-san-antonio-hill-country-resort-and-spa/overview/', 'JW Marriott TPC San Antonio official source'],
  ['https://www.ihg.com/holidayinnexpress/hotels/us/en/houston/houqr/hoteldetail', 'Memorial Park hotel official source'],
  ['function featuredGolfStay(', 'featured golf stay resolver'],
  ['placement: "stay-nearby-featured-golf"', 'featured golf affiliate attribution'],
  ['A venue-linked stay to consider', 'featured golf stay heading'],
  ['Venue relationship verified against', 'featured golf source disclosure'],
  ['variant: featuredStay || hotelPasoExact || showRvshare ? "secondary" : "primary"', 'featured-golf and RVshare priority policy'],
  ['https://www.hotels.com/ho115100/hilton-anatole-dallas-united-states-of-america/', 'mature Hilton Anatole property record'],
  ['https://www.hotels.com/ho2949850752/loews-arlington-arlington-united-states-of-america/', 'Loews Arlington property record'],
  ['https://www.hotels.com/ho1830497920/tru-by-hilton-northlake-fort-worth-tx-roanoke-united-states-of-america/', 'Tru Northlake property record'],
  ['https://www.hotels.com/ho3489929696/albert-hotel/', 'Albert Hotel destination property record'],
  ['https://www.hotels.com/ho145347/hotel-galvez-spa-galveston-united-states-of-america/', 'Grand Galvez destination property record'],
  ['https://www.hotels.com/ho3586848288/hotel-1928/', 'Hotel 1928 destination property record'],
  ['https://www.hotels.com/ho494047/best-western-johnson-city-inn-johnson-city-united-states-of-america/', 'Best Western Johnson City destination property record'],
  ['https://www.hotels.com/ho1266792032/carter-creek-winery-resort-spa-johnson-city-united-states-of-america/', 'Carter Creek Johnson City destination property record'],
  ['https://www.hotels.com/ho2462492672/walden-retreats-johnson-city-united-states-of-america/', 'Walden Retreats Johnson City destination property record'],
  ['https://www.hotels.com/ho506095/best-western-plus-sweetwater-inn-suites-sweetwater-united-states-of-america/', 'Best Western Plus Sweetwater property record'],
  ['https://www.hotels.com/ho636049152/la-quinta-inn-suites-by-wyndham-sweetwater-east-sweetwater-united-states-of-america/', 'La Quinta Sweetwater property record'],
  ['https://www.hotels.com/ho532248/microtel-inn-and-suites-by-wyndham-sweetwater-sweetwater-united-states-of-america/', 'Microtel Sweetwater property record'],
  ['https://www.hotels.com/', 'Hotels.com destination'],
  ['https://www.orbitz.com/', 'Orbitz destination'],
  ['https://www.travelocity.com/', 'Travelocity destination'],
  ['https://www.vrbo.com/', 'Vrbo traveler destination'],
  ['https://rvshare.com/', 'RVshare traveler destination'],
  ['https://www.vrbo.com/en-us/list/lead', 'Vrbo owner onboarding destination'],
  ['link.href = buildCjDeepLink(destination)', 'tracked-link enforcement'],
  ['sponsored nofollow noopener noreferrer', 'affiliate relationship attributes'],
  ['Find hotels on Hotels.com', 'Hotels.com CTA'],
  ['Compare hotels on Orbitz', 'Orbitz hotel-first CTA'],
  ['Compare hotels on Travelocity', 'Travelocity destination/leisure CTA'],
  ['Find vacation rentals on Vrbo', 'Vrbo traveler CTA'],
  ['Rent an RV on RVshare', 'RVshare high-intent outdoor CTA'],
  ['Compare more hotels on Hotels.com', 'secondary Hotels.com CTA after exact recommendations'],
  ['Compare more hotels on Orbitz', 'secondary Orbitz CTA after exact recommendations'],
  ['Compare more hotels on Travelocity', 'secondary Travelocity CTA after exact recommendations'],
  ['Browse vacation rentals on Vrbo', 'secondary Vrbo CTA after exact recommendations'],
  ['stay-nearby-choice-after-exact', 'secondary-choice attribution after exact recommendations'],
  ['Find places to stay', 'broad-search prominent stay CTA fallback'],
  ['View recommended stays', 'exact-property-first prominent stay CTA'],
  ['EXACT_PROPERTY_AFFILIATE_SELECTOR', 'exact-property commercial selector'],
  ['choice.dataset.priority = exactPropertyFirst ? "exact-property-first" : "broad-search-first"', 'exact-property-first booking-choice priority marker'],
  ['const choiceMode = exactPropertyFirst ? "after-exact" : "broad"', 'secondary-choice state marker'],
  ['createBookingChoice(intent, exactPropertyFirst)', 'exact-property-aware secondary-choice builder'],
  ['choice.dataset.mode = choiceMode', 'secondary-choice state persistence'],
  ['placeBookingChoice(expediaSurface, choice, exactPropertyFirst)', 'context-aware booking-choice placement'],
  ['exactPropertyAffiliate.scrollIntoView', 'prominent CTA exact-property jump'],
  ['View on Hotels.com', 'exact-property Hotels.com CTA'],
  ['List a property on Vrbo', 'Vrbo owner CTA'],
  ['upgradeExactPropertyCards', 'exact property card upgrader'],
  ['placement: "stay-nearby-card-exact"', 'exact-property attribution placement'],
  ['link.dataset.exactProperty = propertyName', 'exact-property identity marker'],
  ['Affiliate disclosure: TexasDefined may earn a commission from qualifying Hotels.com or Orbitz activity', 'hotel-first traveler affiliate disclosure'],
  ['Affiliate disclosure: TexasDefined may earn a commission from qualifying Hotels.com, Travelocity or Vrbo activity', 'destination/leisure traveler affiliate disclosure'],
  ['Affiliate disclosure: TexasDefined may earn a commission from qualifying Hotels.com, Travelocity or RVshare activity', 'RVshare-enabled outdoor traveler affiliate disclosure'],
  ['if (intent === "both" && !showRvshare)', 'Vrbo suppression on RVshare-intent routes'],
  ['variant: featuredStay || hotelPasoExact || showRvshare ? "secondary" : "primary"', 'hotel CTA demotion on RVshare-intent routes'],
  ['destination: RVSHARE_DESTINATION', 'RVshare governed destination'],
  ['variant: "primary"', 'RVshare primary CTA treatment'],
  ['Affiliate disclosure: TexasDefined may earn a referral commission when an eligible new Vrbo property listing goes live', 'owner affiliate disclosure'],
  ['HOTEL_FIRST_PATH', 'hotel-first route intent'],
  ['BOTH_PATH', 'combined lodging route intent'],
  ['RVSHARE_PATH', 'high-intent RVshare route guard'],
  ['function rvshareEligible(', 'RVshare route resolver'],
  ['comparisonHotelDestination', 'route-scoped Orbitz/Travelocity comparison policy'],
  ['OWNER_PATH = /^\\/real-estate\\/?$/', 'owner route guard'],
  ['OWNER_SECTION', 'owner article-section guard'],
  ['EXPEDIA_SURFACE_ID = "expedia-travel-surface"', 'existing Stay Nearby integration'],
  ['STAY_SLOT_SELECTOR = "[data-stay-nearby-slot]"', 'explicit stay-slot preservation'],
  ['PLACEMENT_HEADING', 'contextual placement heading guard'],
  ['anchor.parentNode.insertBefore(surface, anchor)', 'prominent in-content placement'],
  ['surface.dataset.prominentPlacement = "contextual"', 'prominent placement marker'],
  ['choice.parentElement === surface && choice === surface.firstElementChild', 'broad-search placement idempotence guard'],
  ['choice.parentElement === surface && choice.nextElementSibling === scopedStyle', 'exact-property placement idempotence guard'],
  ['choice.parentElement === surface && choice === surface.lastElementChild', 'exact-property append idempotence guard'],
  ['surface.prepend(choice)', 'broad-search-first integration placement'],
  ['surface.insertBefore(choice, scopedStyle)', 'exact-property-first integration placement'],
  ['event: "affiliate_click"', 'affiliate click analytics event'],
  ['window.dataLayer.push(detail)', 'GTM affiliate click tracking'],
  ['affiliate_placement: placement', 'affiliate placement attribution'],
  ['link.dataset.commercialPartner = partnerName(destination)', 'first-party partner identity attribution'],
  ['link.dataset.commercialPlacement = placement', 'first-party placement attribution'],
  ['MutationObserver', 'SPA synchronization'],
]) requireText(source, needle, label);

for (const [needle, label] of [
  ['anchor.dataset.commercialPartner', 'first-party commercial click reader'],
  ["trackTexasDefinedOutcome('partner_referral_clicked'", 'first-party partner referral outcome'],
]) requireText(analytics, needle, label);

for (const [needle, label] of [
  ['injectStayNearbySlot', 'event stay-slot injection helper'],
  ['data-stay-nearby-slot', 'event in-content Stay Nearby slot'],
  ['normalizeVisitorHeadings', 'legacy event heading normalizer'],
  ['Planning your visit', 'event planning placement anchor'],
  ['Places to stay near this event', 'event stay-slot accessibility label'],
  ['EVENT_DISCOVERY_TAIL', 'event parking placement boundary'],
  ['data-event-discovery-tail', 'stable event discovery-tail marker'],
  ['splitEventHtmlForParking', 'event parking placement helper'],
  ['beforeParking', 'event planning content before parking map'],
  ['afterParking', 'event continuation content after parking map'],
  ['<ParkingMapPanel map={parkingMap} contextName={page.venue ?? page.title} />', 'event parking map embedded before discovery tail'],
]) requireText(eventRoute, needle, label);

if (eventRoute.includes('(?:Planning your visit|Plan the visit)')) {
  errors.push('Event renderer must not preserve the legacy "Plan the visit" heading as an accepted display heading.');
}
if (!eventRoute.includes('LEGACY_PLAN_VISIT_HEADING') || !eventRoute.includes('"$1Planning your visit$2"')) {
  errors.push('Event renderer must normalize legacy "Plan the visit" HTML to "Planning your visit" before render.');
}

for (const [needle, label] of [
  ['data-stay-nearby-slot', 'destination in-content Stay Nearby slot'],
  ['Places to stay near ${destination.name}', 'destination stay-slot accessibility label'],
  ['getDestinationPlannerLinks({ data })', 'destination-specific planning adjacency'],
  ['Related editorial guides for ${destination.name}', 'accessible related-guide navigation'],
]) requireText(destinationPlanner, needle, label);

for (const [needle, label] of [
  ['/stay-affiliate-options.js', 'live affiliate bootstrap verification'],
  ['/expedia-travel.js', 'live Expedia bootstrap verification'],
  ['Find places to stay', 'live prominent CTA verification'],
  ['event: "affiliate_click"', 'live affiliate analytics verification'],
  ['VERIFIED_PROPERTY_DESTINATIONS', 'live exact-property registry verification'],
  ['FEATURED_GOLF_STAYS', 'live featured golf stay registry verification'],
  ['featuredGolfStay', 'live featured golf stay resolver verification'],
  ['ho2796737888/omni-pga-frisco-resort', 'live Omni PGA Frisco exact-property probe'],
  ['ho325236/jw-marriott-san-antonio-hill-country-resort-spa', 'live TPC San Antonio exact-property probe'],
  ['ho211068/holiday-inn-express-suites-houston-memorial-park-area', 'live Memorial Park exact-property probe'],
  ['/sports-venue/pga-frisco-fields-ranch', 'live PGA Frisco featured-stay route probe'],
  ['upgradeExactPropertyCards', 'live property upgrader verification'],
  ['ho115100/hilton-anatole', 'live exact-property destination probe'],
  ['/best-places-to-go-camping-in-texas', 'live camping-guide RVshare surface probe'],
  ['/explore/rv-parks', 'live RV-parks RVshare surface probe'],
  ['/event/chappell-hill-bluebonnet-festival', 'live event placement probe'],
  ['/sports-venue/globe-life-field', 'live venue placement probe'],
  ['/sports-venue/xtreme-raceway-park', 'live traffic-prioritized venue placement probe'],
  ['/destination/fredericksburg', 'live destination placement probe'],
  ['/city/austin', 'live city eligibility probe'],
  ['/county/travis', 'live county eligibility probe'],
  ['data-stay-nearby-slot', 'live explicit slot verification'],
  ["api.comparisonHotelDestination('hotel-first') === 'https://www.orbitz.com/'", 'live Orbitz hotel-first behavior assertion'],
  ["api.comparisonHotelDestination('both') === 'https://www.travelocity.com/'", 'live Travelocity destination/leisure behavior assertion'],
  ["api.buildCjDeepLink('https://www.orbitz.com/')", 'live Orbitz CJ deep-link behavior assertion'],
  ["api.buildCjDeepLink('https://www.travelocity.com/')", 'live Travelocity CJ deep-link behavior assertion'],
]) requireText(productionVerifier, needle, label);

if (!productionVerifier.includes("route: '/best-places-to-go-camping-in-texas'") || !productionVerifier.includes("marker: 'Best Places to Go Camping in Texas'")) {
  errors.push('Live monetization smoke must include the canonical camping guide so RVshare route eligibility is exercised against an actual production page.');
}

if (!productionVerifier.includes("route: '/explore/rv-parks'") || !productionVerifier.includes("marker: 'Texas RV Parks'")) {
  errors.push('Live monetization smoke must include the RV-parks hub so RVshare route eligibility is exercised against an actual production page.');
}

if (!productionVerifier.includes("route: '/destination/fredericksburg'") || !productionVerifier.includes('requireSlot: true')) {
  errors.push('Live destination probe must require an explicit in-content Stay Nearby slot.');
}

if (!productionVerifier.includes("route: '/destination/johnson-city'") || !productionVerifier.includes("marker: 'Johnson City'")) {
  errors.push('Live monetization smoke must include the governed Johnson City destination cohort.');
}

if (!productionVerifier.includes("route: '/sports-venue/xtreme-raceway-park'") || !productionVerifier.includes("marker: 'Xtreme Raceway Park'")) {
  errors.push('Live monetization smoke must include Xtreme Raceway Park, the current highest measured sports-venue traffic surface.');
}

for (const [needle, label] of [
  ['workflow_dispatch:', 'manual production acceptance trigger'],
  ['github.event.workflow_run.conclusion == \'success\'', 'successful-deploy guard'],
  ['node scripts/ci/verify-stay-affiliate-production.mjs', 'live stay affiliate verifier invocation'],
]) requireText(productionWorkflow, needle, label);

if (/facebook\.com|twitter\.com|x\.com/i.test(source)) {
  errors.push('Hotels.com/Vrbo website affiliate bootstrap must not contain social-network promotion targets.');
}
if (source.includes('window.location =') || source.includes('window.location.href =')) {
  errors.push('Affiliate bootstrap must not force redirects; referrals must remain explicit visitor clicks.');
}

if (errors.length) {
  console.error('Hotels.com / Orbitz / Travelocity / Vrbo / RVshare stay affiliate validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Hotels.com / Orbitz / Travelocity / Vrbo / RVshare stay affiliate validation passed: all 30 active governed Stay Nearby properties (18 venue + 12 destination) have unique verified exact-property Hotels.com destinations backed by an auditable verification registry and generating TexasDefined CJ deep links; three source-backed golf guides add text-only exact-property Hotels.com CTAs without bypassing curated-card image governance; unknown routes and properties fail closed; curated cards upgrade from broad Expedia search to exact-property Hotels.com CTAs; hotel-first event/venue intent routes the comparison option to Orbitz while broader destination/leisure intent routes it to Travelocity, Vrbo remains separately gated to broader traveler/owner use cases, and RVshare is restricted to high-intent camping/RV/state-park/outdoors/road-trip routes where it replaces the lower-paying Vrbo traveler option and receives primary CTA treatment; CJ tracking remains restricted to approved partner hosts; stay CTAs remain contextually promoted; event and destination guides expose deterministic in-content slots; owner referrals remain separately gated; outbound clicks are attributed through GTM and TexasDefined first-party partner-referral analytics; post-deploy verification covers the RVshare-eligible camping/RV hubs, exact-property and featured-golf registries, plus the traffic-prioritized Xtreme Raceway Park lodging slot; disclosures and sponsored-link attributes are present; and Expedia remains the fallback lodging host.');
