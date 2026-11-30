import { readFileSync } from 'node:fs';

// Compare visitor-facing archived event copy against the current reviewed source.
// The source date and historical heading changed when the 2026 festival ended;
// requiring old pre-event text made unrelated production deployments fail.
function verifiedCrossroadsSnapshot() {
  const source = readFileSync('src/data/major-event-expanded-authority-tranche41.server.ts', 'utf8');
  const start = source.indexOf('slug: "crossroads-of-texas-country-festival"');
  if (start < 0) throw new Error('Missing Crossroads source record');
  const end = source.indexOf('\n  {\n    slug:', start + 1);
  const record = source.slice(start, end < 0 ? undefined : end);
  const date = record.match(/sourceCheckedAt:\s*"(20\d{2}-\d{2}-\d{2})"/)?.[1];
  if (!date) throw new Error('Missing editorial Crossroads source date');
  const historicalHeading = '2026 music archive: Jake Worthington, Kenny Whitmire and smaller stages';
  if (!record.includes(historicalHeading)) throw new Error('Crossroads archive heading changed; review live expectations');
  return { date, historicalHeading };
}
const crossroadsSource = verifiedCrossroadsSnapshot();

const origin = String(process.env.PRODUCTION_ORIGIN || 'https://texasdefined.com').replace(/\/$/, '');
const sha = process.env.GITHUB_SHA ?? 'local';
const runId = process.env.GITHUB_RUN_ID ?? Date.now().toString();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const minimumIndexableEvergreenCollectionItems = 3;
const eventTimeZone = 'America/Chicago';

function currentEventDateKey(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: eventTimeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date).map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function decodeHtmlEntities(value) {
  return value
    .replace(/&quot;/gi, '"')
    .replace(/&#34;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&#x2019;/gi, '’')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function extractJsonLd(html) {
  const values = [];
  const pattern = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  for (const match of html.matchAll(pattern)) {
    const raw = decodeHtmlEntities(match[1].trim());
    if (!raw) continue;
    try {
      values.push(JSON.parse(raw));
    } catch (error) {
      throw new Error(`invalid JSON-LD block: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return values;
}

function collectTypedNodes(value, out = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectTypedNodes(item, out);
    return out;
  }
  if (!value || typeof value !== 'object') return out;
  if (value['@type']) out.push(value);
  for (const child of Object.values(value)) collectTypedNodes(child, out);
  return out;
}

function hasType(node, type) {
  return Array.isArray(node?.['@type']) ? node['@type'].includes(type) : node?.['@type'] === type;
}

function asArray(value) {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function canonicalHref(html) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    if (!/\brel=["'][^"']*\bcanonical\b[^"']*["']/i.test(tag)) continue;
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1];
    if (href) return decodeHtmlEntities(href);
  }
  return '';
}

function robotsContent(html) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const name = tag.match(/\bname=["']([^"']+)["']/i)?.[1]?.toLowerCase();
    if (name !== 'robots') continue;
    return decodeHtmlEntities(tag.match(/\bcontent=["']([^"']*)["']/i)?.[1] ?? '');
  }
  return '';
}

function hasNoindex(html) {
  return /(?:^|[\s,])noindex(?:$|[\s,])/i.test(robotsContent(html));
}

function hasStatewideEventsHero(html) {
  return /What[’']s happening across Texas/i.test(decodeHtmlEntities(html));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function eventNodes(html) {
  return extractJsonLd(html)
    .flatMap((block) => collectTypedNodes(block))
    .filter((node) => hasType(node, 'Event'));
}

async function fetchProduction(path, label) {
  let lastStatus = 'network-error';
  let lastBody = '';
  let lastError = '';
  let lastChallenge = false;

  for (let attempt = 1; attempt <= 8; attempt += 1) {
    const separator = path.includes('?') ? '&' : '?';
    const url = `${origin}${path}${separator}verify-event-schema=${encodeURIComponent(`${sha}-${runId}-${attempt}`)}`;
    console.log(`[${label}] attempt ${attempt}: ${url}`);

    try {
      const response = await fetch(url, {
        redirect: 'follow',
        cache: 'no-store',
        signal: AbortSignal.timeout(30_000),
        headers: { 'user-agent': 'TexasDefined-Event-Structured-Data-Production-Smoke/1.0' },
      });
      lastStatus = String(response.status);
      lastChallenge = response.headers.get('cf-mitigated')?.toLowerCase() === 'challenge';
      lastBody = await response.text();
      lastError = '';

      if (!lastChallenge && response.ok) return lastBody;
      if (lastChallenge) console.log(`[${label}] Cloudflare challenge; retrying.`);
      else console.log(`[${label}] HTTP ${response.status}; retrying.`);
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      lastStatus = 'network-error';
      lastChallenge = false;
      console.log(`[${label}] request failed: ${lastError}`);
    }

    if (attempt < 8) await sleep(10_000);
  }

  const reason = lastError
    || (lastChallenge ? 'Cloudflare returned cf-mitigated: challenge' : '')
    || `HTTP ${lastStatus}`;
  if (lastBody) console.error(`[${label}] response sample: ${lastBody.slice(0, 1600).replace(/\s+/g, ' ')}`);
  throw new Error(`${label} failed — ${reason}`);
}

function verifyOfferShape(offer, label, expectedFree) {
  assert(hasType(offer, 'Offer'), `${label} must be typed Offer`);
  assert(typeof offer.name === 'string' && offer.name.trim(), `${label} must include an offer name`);
  assert(offer.priceCurrency === 'USD', `${label} must use USD`);
  assert(Number.isFinite(Number(offer.price)), `${label} must include a numeric price`);
  if (expectedFree) assert(Number(offer.price) === 0, `${label} must remain a truthful free offer`);
  else assert(Number(offer.price) > 0, `${label} must remain a paid offer`);
  assert(typeof offer.url === 'string' && offer.url.startsWith('https://'), `${label} must link to an HTTPS ticket/admission source`);
}

async function verifyEventsHub() {
  const path = '/events';
  const html = await fetchProduction(path, 'events-hub');
  assert(canonicalHref(html) === `${origin}${path}`, `events hub canonical must be ${origin}${path}`);
  assert(hasStatewideEventsHero(html), 'events hub must render the statewide Events hero');

  const blocks = extractJsonLd(html);
  assert(blocks.length > 0, 'events hub must expose JSON-LD');
  const nodes = blocks.flatMap((block) => collectTypedNodes(block));
  assert(nodes.some((node) => hasType(node, 'CollectionPage')), 'events hub must expose CollectionPage schema');
  assert(nodes.some((node) => hasType(node, 'ItemList')), 'events hub must expose ItemList schema');
  assert(nodes.some((node) => hasType(node, 'BreadcrumbList')), 'events hub must expose BreadcrumbList schema');
  assert(nodes.some((node) => hasType(node, 'WebPage')), 'events hub ItemList must expose WebPage discovery items');
  assert(!nodes.some((node) => hasType(node, 'Event')), 'events hub must not expose Event occurrence schema');
  console.log('[events-hub] statewide body and collection-only structured-data scope verified');
}

async function verifyEventCollections() {
  const sitemap = await fetchProduction('/sitemap.xml', 'events-sitemap');

  const tournamentsPath = '/events/tournaments';
  const tournaments = await fetchProduction(tournamentsPath, 'events-tournaments');
  const decodedTournaments = decodeHtmlEntities(tournaments);
  assert(canonicalHref(tournaments) === `${origin}${tournamentsPath}`, `tournaments canonical must be ${origin}${tournamentsPath}`);
  assert(decodedTournaments.includes('How to plan it'), 'tournaments must render its collection planning section');
  assert(decodedTournaments.includes('Source policy'), 'tournaments must render its collection source policy');
  assert(decodedTournaments.includes('Browse category'), 'tournaments hub must render tournament category discovery');
  assert(!hasStatewideEventsHero(tournaments), 'tournaments must not render the statewide Events hero');
  assert(!hasNoindex(tournaments), 'tournaments hub must remain indexable');
  assert(sitemap.includes(`<loc>${origin}${tournamentsPath}</loc>`), 'tournaments hub must remain in sitemap.xml');
  const tournamentNodes = extractJsonLd(tournaments).flatMap((block) => collectTypedNodes(block));
  assert(tournamentNodes.some((node) => hasType(node, 'CollectionPage')), 'tournaments must expose CollectionPage schema');
  assert(tournamentNodes.some((node) => hasType(node, 'ItemList')), 'tournaments must expose ItemList schema');
  console.log('[events-tournaments] child-only body, canonical, indexing and sitemap contract verified');

  const panhandlePath = '/events/panhandle-events';
  const panhandle = await fetchProduction(panhandlePath, 'events-panhandle');
  const decodedPanhandle = decodeHtmlEntities(panhandle);
  assert(canonicalHref(panhandle) === `${origin}${panhandlePath}`, `Panhandle canonical must be ${origin}${panhandlePath}`);
  assert(decodedPanhandle.includes('How to plan it'), 'Panhandle collection must render its planning section');
  assert(decodedPanhandle.includes('Source policy'), 'Panhandle collection must render its source policy');
  assert(!hasStatewideEventsHero(panhandle), 'Panhandle collection must not render the statewide Events hero');

  const countMatch = decodedPanhandle.match(/([0-9,]+)\s+verified event guides/i);
  assert(countMatch, 'Panhandle collection must visibly expose its verified event-guide count');
  const verifiedGuideCount = Number(countMatch[1].replace(/,/g, ''));
  assert(Number.isFinite(verifiedGuideCount), 'Panhandle verified event-guide count must be numeric');
  const shouldIndex = verifiedGuideCount >= minimumIndexableEvergreenCollectionItems;
  const inSitemap = sitemap.includes(`<loc>${origin}${panhandlePath}</loc>`);
  assert(hasNoindex(panhandle) === !shouldIndex, `Panhandle robots policy must match its ${verifiedGuideCount} verified guides and ${minimumIndexableEvergreenCollectionItems}-guide threshold`);
  assert(inSitemap === shouldIndex, `Panhandle sitemap policy must match its ${verifiedGuideCount} verified guides and ${minimumIndexableEvergreenCollectionItems}-guide threshold`);
  const panhandleNodes = extractJsonLd(panhandle).flatMap((block) => collectTypedNodes(block));
  assert(panhandleNodes.some((node) => hasType(node, 'CollectionPage')), 'Panhandle collection must expose CollectionPage schema');
  assert(panhandleNodes.some((node) => hasType(node, 'ItemList')), 'Panhandle collection must expose ItemList schema');
  console.log(`[events-panhandle] child-only body, canonical and dynamic ${verifiedGuideCount}-guide indexing/sitemap contract verified`);
}

async function verifyRecurrenceDerivedLeaves() {
  const leaves = [
    {
      slug: 'luling-watermelon-thump',
      name: 'Luling Watermelon Thump',
      planningNeedle: 'Use the recurrence rule as the planning window',
    },
    {
      slug: 'national-polka-festival',
      name: 'National Polka Festival',
      planningNeedle: 'Do not turn the Memorial Day recurrence into a confirmed 2027 ticket',
    },
    {
      slug: 'westfest',
      name: 'Westfest',
      planningNeedle: 'Use the Labor Day Weekend recurrence as the planning window',
    },
  ];

  for (const leaf of leaves) {
    const path = `/event/${leaf.slug}`;
    const html = await fetchProduction(path, leaf.slug);
    assert(canonicalHref(html) === `${origin}${path}`, `${leaf.name} canonical must be ${origin}${path}`);
    assert(html.includes(leaf.name), `${leaf.name} page must render the event name`);
    assert(html.includes(leaf.planningNeedle), `${leaf.name} must visibly identify its recurrence-derived date as a planning window`);
    assert(/recheck the organizer/i.test(html), `${leaf.name} must visibly tell readers to recheck the organizer for the dedicated schedule`);

    const blocks = extractJsonLd(html);
    assert(blocks.length > 0, `${leaf.name} must expose JSON-LD`);
    const nodes = blocks.flatMap((block) => collectTypedNodes(block));
    assert(nodes.some((node) => hasType(node, 'WebPage')), `${leaf.name} recurrence-derived schema must expose WebPage`);
    assert(nodes.some((node) => hasType(node, 'Thing')), `${leaf.name} recurrence-derived schema must describe the event as a Thing`);
    assert(!nodes.some((node) => hasType(node, 'Event')), `${leaf.name} recurrence-derived schema must not expose scheduled Event markup`);
    assert(!nodes.some((node) => hasType(node, 'EventScheduled')), `${leaf.name} recurrence-derived schema must not expose EventScheduled markup`);
    assert(nodes.every((node) => !Object.hasOwn(node, 'startDate') && !Object.hasOwn(node, 'endDate')), `${leaf.name} recurrence-derived JSON-LD must not publish startDate or endDate`);
    console.log(`[${leaf.slug}] recurrence-derived visible labeling and schema suppression verified`);
  }
}

async function verifyFiestaLeaf() {
  const path = '/event/fiesta-san-antonio';
  const html = await fetchProduction(path, 'fiesta-san-antonio');
  assert(canonicalHref(html) === `${origin}${path}`, `Fiesta canonical must be ${origin}${path}`);
  assert(html.includes('Fiesta San Antonio'), 'Fiesta page must render the event name');
  assert(html.includes('Organizer:'), 'Fiesta visible page must expose the verified organizer');
  assert(!html.includes('Tickets and admission'), 'Fiesta visible page must not invent unreleased 2027 offers');
  assert(!html.includes('Announced performers'), 'Fiesta visible page must not leak a prior-year performer lineup');

  const events = eventNodes(html);
  assert(events.length >= 1, 'Fiesta leaf must expose Event schema');
  const event = events.find((node) => node.name === 'Fiesta San Antonio') ?? events[0];
  assert(event.name === 'Fiesta San Antonio', 'Fiesta Event schema must use the verified event name');
  assert(event.startDate === '2027-04-15', 'Fiesta Event schema startDate must be 2027-04-15');
  assert(event.endDate === '2027-04-25', 'Fiesta Event schema endDate must be 2027-04-25');
  assert(event.eventStatus === 'https://schema.org/EventScheduled', 'Fiesta Event schema must be scheduled');
  assert(event.eventAttendanceMode === 'https://schema.org/OfflineEventAttendanceMode', 'Fiesta Event schema must be offline');
  assert(typeof event.sameAs === 'string' && event.sameAs.startsWith('https://'), 'Fiesta Event schema must retain an official-source sameAs URL');
  assert(hasType(event.location, 'Place'), 'Fiesta Event schema must use a Place location');
  assert(event.location?.address?.addressLocality === 'San Antonio', 'Fiesta Event location must identify San Antonio');
  assert(event.location?.address?.addressRegion === 'TX', 'Fiesta Event location must identify Texas');
  assert(event.location?.address?.addressCountry === 'US', 'Fiesta Event location must identify the United States');
  assert(hasType(event.organizer, 'Organization'), 'Fiesta Event schema must expose the verified organizer');
  assert(event.organizer?.name === 'Fiesta San Antonio Commission', 'Fiesta organizer must match repository-reviewed evidence');
  assert(asArray(event.offers).length === 0, 'Fiesta 2027 schema must intentionally omit unreleased offers');
  assert(asArray(event.performer).length === 0, 'Fiesta 2027 schema must intentionally omit unannounced performers');
  // Fiesta now has a documented public-domain photograph of the actual
  // 2014 Battle of Flowers Parade; do not confuse an approved historical
  // scene with generic image fallback. Pin the exact reviewed image so an
  // unrelated stock/placeholder URL cannot silently enter Event JSON-LD.
  const approvedFiestaImage = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/Scene_from_the_%22Battle_of_Flowers%22_parade_28832v.jpg/960px-Scene_from_the_%22Battle_of_Flowers%22_parade_28832v.jpg';
  const fiestaImages = asArray(event.image);
  assert(fiestaImages.length === 1 && fiestaImages[0] === approvedFiestaImage,
    'Fiesta Event schema must use only the reviewed Fiesta Battle of Flowers photograph');
  console.log('[fiesta-san-antonio] organizer plus future-year omission policy verified');
}

async function verifyExpiredConfirmedLeaf() {
  const path = '/event/bandera-round-up-cattle-drive';
  const html = await fetchProduction(path, 'bandera-round-up-cattle-drive');
  assert(canonicalHref(html) === `${origin}${path}`, `Bandera Round-Up canonical must be ${origin}${path}`);
  assert(html.includes('Organizer:'), 'Bandera Round-Up visible page must expose the verified organizer');
  assert(html.includes('Latest confirmed occurrence has ended.'), 'Bandera Round-Up visible page must expose the expired-occurrence warning');
  assert(!html.includes('Tickets and admission'), 'Bandera Round-Up expired page must suppress stale ticket pricing');

  const blocks = extractJsonLd(html);
  assert(blocks.length > 0, 'Bandera Round-Up expired leaf must expose JSON-LD');
  const nodes = blocks.flatMap((block) => collectTypedNodes(block));
  assert(nodes.some((node) => hasType(node, 'WebPage')), 'Bandera Round-Up expired leaf must expose WebPage schema');
  assert(nodes.some((node) => hasType(node, 'Thing')), 'Bandera Round-Up expired leaf must remain described as a Thing');
  assert(!nodes.some((node) => hasType(node, 'Event')), 'Bandera Round-Up expired leaf must suppress stale scheduled Event markup');
  assert(!nodes.some((node) => hasType(node, 'EventScheduled')), 'Bandera Round-Up expired leaf must suppress EventScheduled markup');
  assert(nodes.every((node) => !Object.hasOwn(node, 'startDate') && !Object.hasOwn(node, 'endDate')), 'Bandera Round-Up expired JSON-LD must not publish stale occurrence dates');
  console.log('[bandera-round-up-cattle-drive] expired confirmed occurrence schema suppression verified');
}

async function verifyHidalgoBorderFestLeaf() {
  const path = '/event/hidalgo-borderfest';
  const html = await fetchProduction(path, 'hidalgo-borderfest');
  assert(canonicalHref(html) === `${origin}${path}`, `Hidalgo BorderFest canonical must be ${origin}${path}`);
  assert(html.includes('Latest confirmed occurrence has ended.'), 'Hidalgo BorderFest must expose the expired-occurrence warning');
  assert(html.includes('The next BorderFest dates are not confirmed yet'), 'Hidalgo BorderFest must expose the current next-date guidance');
  assert(html.includes('Families have more than carnival rides'), 'Hidalgo BorderFest must expose the expanded family-planning section');
  assert(html.includes('Turn BorderFest into a Rio Grande Valley weekend'), 'Hidalgo BorderFest must expose the expanded regional trip-planning section');
  assert(html.includes('Event facts last source-checked 2026-10-07'), 'Hidalgo BorderFest must expose the current source-review date');
  assert(html.includes('Payne_Arena_Hidalgo_Texas_2021.jpg'), 'Hidalgo BorderFest must render the licensed Payne Arena hero');
  assert(!html.includes('Tickets and admission'), 'Hidalgo BorderFest expired page must suppress stale ticket pricing');
  assert(!html.includes('Sunday adult one-day admission'), 'Hidalgo BorderFest expired page must not expose the stale 2026 admission offer');

  const blocks = extractJsonLd(html);
  assert(blocks.length > 0, 'Hidalgo BorderFest leaf must expose JSON-LD');
  const nodes = blocks.flatMap((block) => collectTypedNodes(block));
  assert(nodes.some((node) => hasType(node, 'WebPage')), 'Hidalgo BorderFest expired leaf must expose WebPage schema');
  assert(nodes.some((node) => hasType(node, 'Thing')), 'Hidalgo BorderFest expired leaf must remain described as a Thing');
  assert(!nodes.some((node) => hasType(node, 'Event')), 'Hidalgo BorderFest expired leaf must suppress stale Event markup');
  assert(!nodes.some((node) => hasType(node, 'EventScheduled')), 'Hidalgo BorderFest expired leaf must suppress EventScheduled markup');
  console.log('[hidalgo-borderfest] expanded guide, licensed hero and expired-offer suppression verified');
}

/** Current official McKinney Main Street event, not an expired 2026 occurrence. */
async function verifyConfirmedMcKinney2027Leaf() {
  const path = '/event/mckinney-oktoberfest';
  const startDate = '2027-09-24';
  const endDate = '2027-09-26';
  const html = await fetchProduction(path, 'mckinney-oktoberfest');
  assert(canonicalHref(html) === `${origin}${path}`, `McKinney Oktoberfest canonical must be ${origin}${path}`);
  assert(html.includes('Organizer:'), 'McKinney Oktoberfest visible page must expose the verified city organizer');
  assert(html.includes('McKinney Main Street confirms September 24–26, 2027'),
    'McKinney Oktoberfest must visibly identify the officially announced 2027 dates');
  assert(html.includes('Event facts last source-checked 2026-11-15'),
    'McKinney Oktoberfest must show its actual 2027 source review date');
  // The municipality has published 2027 dates and vendor applications, but
  // not an edition-specific admission, VIP, stages or vendor-hour schedule.
  assert(!html.includes('Tickets and admission'),
    'McKinney Oktoberfest must not recycle an unconfirmed 2026 free admission as a 2027 offer');
  const blocks = extractJsonLd(html);
  assert(blocks.length > 0, 'McKinney Oktoberfest leaf must expose JSON-LD');
  const nodes = blocks.flatMap((block) => collectTypedNodes(block));
  const today = currentEventDateKey();

  if (today <= endDate) {
    const events = nodes.filter((node) => hasType(node, 'Event'));
    assert(events.length >= 1, 'Officially confirmed 2027 McKinney dates require an actual scheduled Event');
    const event = events.find((node) => node.name === 'McKinney Oktoberfest') ?? events[0];
    assert(event.startDate === startDate,
      `McKinney Oktoberfest Event schema startDate must be ${startDate}`);
    assert(event.endDate === endDate,
      `McKinney Oktoberfest Event schema endDate must be ${endDate}`);
    assert(hasType(event.organizer, 'Organization'), 'McKinney Oktoberfest must identify its organizer');
    assert(asArray(event.offers).length === 0,
      'McKinney Oktoberfest must not attach 2026 free/VIP ticket claims to the confirmed 2027 event');
    assert(asArray(event.performer).length === 0,
      'McKinney Oktoberfest must not invent performers for the 2027 event');
    console.log('[mckinney-oktoberfest] official 2027 dates and no invented current offers verified');
    return;
  }

  assert(html.includes('Latest confirmed occurrence has ended.'),
    'McKinney Oktoberfest must show its expired-occurrence warning only AFTER September 26, 2027');
  assert(nodes.some((node) => hasType(node, 'WebPage')),
    'McKinney Oktoberfest expired leaf must expose WebPage schema');
  assert(nodes.some((node) => hasType(node, 'Thing')),
    'McKinney Oktoberfest expired leaf must expose Thing schema');
  assert(!nodes.some((node) => hasType(node, 'Event')),
    'McKinney Oktoberfest expired leaf must suppress expired Event markup');
  assert(!nodes.some((node) => hasType(node, 'EventScheduled')),
    'McKinney Oktoberfest expired leaf must suppress scheduled Event status');
  console.log(`[mckinney-oktoberfest] expired verified 2027 occurrence correctly suppressed for ${today}`);
}

async function verifyPaidOfferAndPerformersLeaf() {
  const path = '/event/fort-bend-county-fair-rodeo';
  const endDate = '2026-10-04';
  const html = await fetchProduction(path, 'fort-bend-county-fair-rodeo');
  assert(canonicalHref(html) === `${origin}${path}`, `Fort Bend County Fair canonical must be ${origin}${path}`);
  assert(html.includes('Organizer:'), 'Fort Bend visible page must expose the verified organizer');
  assert(html.includes('Announced performers'), 'Fort Bend visible page must expose announced performers');

  const blocks = extractJsonLd(html);
  assert(blocks.length > 0, 'Fort Bend County Fair leaf must expose JSON-LD');
  const nodes = blocks.flatMap((block) => collectTypedNodes(block));
  const today = currentEventDateKey();

  if (today > endDate) {
    assert(html.includes('Latest confirmed occurrence has ended.'), 'Fort Bend County Fair expired page must expose the expired-occurrence warning');
    assert(!html.includes('Tickets and admission'), 'Fort Bend County Fair expired page must suppress stale admission pricing');
    assert(nodes.some((node) => hasType(node, 'WebPage')), 'Fort Bend County Fair expired leaf must expose WebPage schema');
    assert(nodes.some((node) => hasType(node, 'Thing')), 'Fort Bend County Fair expired leaf must remain described as a Thing');
    assert(!nodes.some((node) => hasType(node, 'Event')), 'Fort Bend County Fair expired leaf must suppress stale scheduled Event markup');
    assert(!nodes.some((node) => hasType(node, 'EventScheduled')), 'Fort Bend County Fair expired leaf must suppress EventScheduled markup');
    assert(nodes.every((node) => !Object.hasOwn(node, 'startDate') && !Object.hasOwn(node, 'endDate')), 'Fort Bend County Fair expired JSON-LD must not publish stale occurrence dates');
    console.log(`[fort-bend-county-fair-rodeo] expired confirmed occurrence schema suppression verified for ${today}`);
    return;
  }

  assert(html.includes('Tickets and admission'), 'Fort Bend visible page must expose verified admission while the occurrence is current');
  const event = nodes.find((node) => hasType(node, 'Event'));
  assert(event, 'Fort Bend County Fair leaf must expose Event schema while its confirmed occurrence is upcoming or active');
  assert(hasType(event.organizer, 'Organization'), 'Fort Bend County Fair must expose its verified organizer');
  const offers = asArray(event.offers);
  assert(offers.length >= 1, 'Fort Bend County Fair must expose a verified paid Offer');
  const paidOffer = offers.find((offer) => Number(offer?.price) > 0);
  assert(paidOffer, 'Fort Bend County Fair must retain a positive-price Offer');
  verifyOfferShape(paidOffer, 'Fort Bend County Fair paid admission', false);
  const performers = asArray(event.performer);
  assert(performers.length >= 1, 'Fort Bend County Fair must expose its announced performer set');
  assert(performers.every((item) => hasType(item, 'Person') || hasType(item, 'PerformingGroup')), 'Fort Bend performers must use Person or PerformingGroup schema');
  assert(performers.every((item) => typeof item.name === 'string' && item.name.trim()), 'Fort Bend performers must have names');
  console.log('[fort-bend-county-fair-rodeo] organizer, paid Offer and performer set verified');
}


async function verifyCrossroadsFestivalLeaf() {
  const path = '/event/crossroads-of-texas-country-festival';
  const html = await fetchProduction(path, 'crossroads-of-texas-country-festival');
  const readable = decodeHtmlEntities(html);
  assert(canonicalHref(html) === `${origin}${path}`, 'Crossroads festival must retain its canonical URL');
  assert(!hasNoindex(html), 'Rights-cleared Crossroads festival must be indexable');
  for (const marker of [
    'data-major-event-quick-facts="true"',
    'Saturday, October 24',
    '9 a.m.–7 p.m.',
    '200+ downtown booths',
    crossroadsSource.historicalHeading,
    'Parking, walking and navigating downtown',
    'Visit Waxahachie — official downtown parking map',
    'Ellis County Museum',
    'Event facts last source-checked 2026-10-',
    'Renelibrary',
    'Main stage · 6–7:30 p.m.',
    'Main stage · 4–5 p.m.',
    'Crossroads Festival & Parking Maps',
    'Whataburger Kids Zone',
    'Explore historic Waxahachie',
    'Event facts last source-checked ' + crossroadsSource.date,
  ]) assert(readable.includes(marker), `Crossroads festival is missing verified visitor content: ${marker}`);

  const nodes = extractJsonLd(html).flatMap((block) => collectTypedNodes(block));
  const isLiveOccurrence = currentEventDateKey() <= '2026-10-24';
  const event = nodes.find((node) => hasType(node, 'Event'));
  if (isLiveOccurrence) {
    assert(event, 'Upcoming Crossroads festival requires single Event occurrence schema');
    assert(event.startDate === '2026-10-24T09:00:00-05:00', 'Crossroads schema must use confirmed 9 a.m. CDT opening');
    assert(event.endDate === '2026-10-24T19:30:00-05:00', 'Crossroads Event schema must follow organizer-confirmed 7:30 p.m. main-stage finish, distinct from city-listed general 7 p.m. festival hours');
    const freeOffer = asArray(event.offers).find((offer) => Number(offer?.price) === 0);
    assert(freeOffer, 'Crossroads free admission must appear as structured Offer');
    verifyOfferShape(freeOffer, 'Crossroads general admission', true);
    const names = asArray(event.performer).filter((node) => hasType(node, 'Person')).map((node) => node.name);
    assert(names.includes('Jake Worthington') && names.includes('Kenny Whitmire'), 'Crossroads headliner and guest must use Person performer entities');
  } else {
    assert(!event, 'Expired Crossroads occurrence must no longer expose Event rich-result markup');
    assert(nodes.some((node) => hasType(node, 'WebPage')), 'Expired Crossroads festival must retain evergreen WebPage schema');
  }
  console.log('[crossroads-of-texas-country-festival] indexed hero, unique visitor guide, free admission, official parking source and occurrence-aware schema verified');
}

async function verifyRecurringLeaf() {
  const path = '/event/texas-renaissance-festival';
  const html = await fetchProduction(path, 'texas-renaissance-festival');
  assert(canonicalHref(html) === `${origin}${path}`, `Texas Renaissance Festival canonical must be ${origin}${path}`);
  // An evergreen recurring guide must not display admission offers from a
  // completed season. Read the independently reviewed occurrence windows.
  const source = readFileSync('src/data/major-event-page.server.ts', 'utf8');
  const record = source.split('if (event.slug === "texas-renaissance-festival") {')[1]?.split('if (event.slug === "mardi-gras-galveston")')[0];
  const ends = [...(record ?? '').matchAll(/endDate:\s*"(20\d{2}-\d{2}-\d{2})"/g)].map(m=>m[1]).sort();
  assert(ends.length > 1, 'Texas Renaissance Festival reviewed multi-window schedule is missing');
  const latestEnd = ends.at(-1);
  if (currentEventDateKey() > latestEnd) {
    assert(html.includes('Latest confirmed occurrence has ended.'), 'Texas Renaissance Festival expired page must expose the expired-occurrence warning');
    assert(!html.includes('Tickets and admission'), 'Texas Renaissance Festival expired page must suppress stale admission pricing');
  } else {
    assert(html.includes('Tickets and admission'), 'Texas Renaissance Festival current page must expose occurrence-backed admission options');
  }

  const blocks = extractJsonLd(html);
  assert(blocks.length > 0, 'Texas Renaissance Festival multi-window guide must expose JSON-LD');
  const nodes = blocks.flatMap((block) => collectTypedNodes(block));
  assert(nodes.some((node) => hasType(node, 'WebPage')), 'Texas Renaissance Festival multi-window guide must expose WebPage schema');
  assert(nodes.some((node) => hasType(node, 'Thing')), 'Texas Renaissance Festival multi-window guide must remain described as a Thing');
  assert(!nodes.some((node) => hasType(node, 'Event')), 'Texas Renaissance Festival must not expose multiple Event entities from one canonical guide URL');
  assert(!nodes.some((node) => hasType(node, 'EventScheduled')), 'Texas Renaissance Festival multi-window guide must not expose EventScheduled markup');
  assert(nodes.every((node) => !Object.hasOwn(node, 'startDate') && !Object.hasOwn(node, 'endDate')), 'Texas Renaissance Festival guide JSON-LD must not publish occurrence dates without unique occurrence URLs');
  console.log('[texas-renaissance-festival] multi-window guide single-leaf eligibility policy verified');
}

try {
  await verifyEventsHub();
  await verifyEventCollections();
  await verifyRecurrenceDerivedLeaves();
  await verifyFiestaLeaf();
  await verifyExpiredConfirmedLeaf();
  await verifyHidalgoBorderFestLeaf();
  await verifyConfirmedMcKinney2027Leaf();
  await verifyPaidOfferAndPerformersLeaf();
  await verifyCrossroadsFestivalLeaf();
  await verifyRecurringLeaf();
  console.log('TexasDefined Event production verification passed, including collection SSR isolation, dynamic collection indexing/sitemap policy, recurrence-derived, expired-confirmed, and multi-window schema suppression, optional enrichment and intentional omissions.');
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`::error title=EVENT STRUCTURED DATA LIVE PRODUCTION failure::${message}`);
  process.exit(1);
}
