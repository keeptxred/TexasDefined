#!/usr/bin/env node

const origin = String(process.env.PRODUCTION_ORIGIN || 'https://texasdefined.com').replace(/\/$/, '');
const runToken = `${process.env.GITHUB_SHA || 'local'}-${process.env.GITHUB_RUN_ID || Date.now()}`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function decode(value) {
  return String(value || '')
    .replace(/&quot;/gi, '"')
    .replace(/&#34;/gi, '"')
    .replace(/&#39;|&#x27;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function tagAttribute(html, selector, attribute) {
  const tags = html.match(new RegExp(`<${selector}\\b[^>]*>`, 'gi')) || [];
  for (const tag of tags) {
    const match = tag.match(new RegExp(`\\b${attribute}=["']([^"']*)["']`, 'i'));
    if (match) return decode(match[1]);
  }
  return '';
}

function canonical(html) {
  const tags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of tags) {
    if (!/\brel=["'][^"']*canonical[^"']*["']/i.test(tag)) continue;
    return decode(tag.match(/\bhref=["']([^"']+)["']/i)?.[1] || '');
  }
  return '';
}

function robots(html) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    if (!/\bname=["']robots["']/i.test(tag)) continue;
    return decode(tag.match(/\bcontent=["']([^"']*)["']/i)?.[1] || '');
  }
  return '';
}

function hasMeta(html, key, value) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  return tags.some((tag) => {
    const attr = decode(tag.match(new RegExp(`\\b${key}=["']([^"']*)["']`, 'i'))?.[1] || '');
    return attr.toLowerCase() === value.toLowerCase();
  });
}

async function fetchProduction(path, label) {
  let lastError = '';
  let body = '';
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    const separator = path.includes('?') ? '&' : '?';
    const url = `${origin}${path}${separator}verify-event-expansion=${encodeURIComponent(`${runToken}-${attempt}`)}`;
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        cache: 'no-store',
        signal: AbortSignal.timeout(30_000),
        headers: { 'user-agent': 'TexasDefined-Event-Expansion-Smoke/1.0' },
      });
      body = await response.text();
      const challenged = response.headers.get('cf-mitigated')?.toLowerCase() === 'challenge';
      if (response.ok && !challenged) return body;
      lastError = challenged ? 'Cloudflare challenge' : `HTTP ${response.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    if (attempt < 6) await sleep(8_000);
  }
  if (body) console.error(`[${label}] response sample: ${body.slice(0, 800).replace(/\s+/g, ' ')}`);
  throw new Error(`${label} failed after retries: ${lastError || 'unknown response'}`);
}

const guides = [
  ['austoberfest', 'AustOberfest 2026', '/events/austin-this-weekend'],
  ['boo-at-the-austin-zoo', 'Boo at the Zoo 2026', '/events/austin-this-weekend'],
  ['ta-se-dhin-tak-tabla-festival', 'Ta Se Dhin Tak Tabla Festival 2026', '/events/austin-this-weekend'],
  ['san-antonio-black-international-film-festival', 'San Antonio Black International Film Festival 2026', '/events/san-antonio-this-weekend'],
  ['historic-market-square-car-show', 'Historic Market Square 12th Annual Car Show', '/events/san-antonio-this-weekend'],
  ['tejanos-at-the-alamo', 'Tejanos at the Alamo 2026', '/events/san-antonio-this-weekend'],
  ['san-antonio-monarch-butterfly-pollinator-festival', 'San Antonio Monarch Butterfly & Pollinator Festival 2026', '/events/san-antonio-this-weekend'],
];

async function verifyGuide(slug, name, weekendPath, sitemap) {
  const path = `/event/${slug}`;
  const html = await fetchProduction(path, name);
  const text = decode(html);
  assert(canonical(html) === `${origin}${path}`, `${name} canonical mismatch`);
  assert(text.includes(name), `${name} must render its event name`);
  assert(text.includes('Visit the official event site'), `${name} must expose its primary organizer link`);
  assert(text.includes('Planning your visit'), `${name} must expose visitor planning content`);
  assert(text.includes('Official event links'), `${name} must expose its source trail`);
  assert(html.includes(`href="${weekendPath}"`), `${name} must link back to its rolling metro weekend page`);
  assert(hasMeta(html, 'property', 'og:title'), `${name} must expose Open Graph title metadata`);
  assert(hasMeta(html, 'property', 'og:description'), `${name} must expose Open Graph description metadata`);
  const inSitemap = sitemap.includes(`<loc>${origin}${path}</loc>`);
  const noindex = /(?:^|[\s,])noindex(?:$|[\s,])/i.test(robots(html));
  if (inSitemap) {
    assert(!noindex, `${name} cannot be in sitemap while noindex`);
    assert(hasMeta(html, 'property', 'og:image'), `${name} must expose a compliant social image when indexable`);
  } else {
    assert(noindex, `${name} must fail closed to noindex while image-incomplete/out of sitemap`);
  }
  console.log(`[${name}] canonical/source/planning/internal-link/social/indexability contract verified`);
}

async function verifyMetro(path, name, sitemap) {
  const html = await fetchProduction(path, name);
  const text = decode(html);
  const count = Number(text.match(/([0-9,]+)\s+verified event guides/i)?.[1]?.replace(/,/g, '') || NaN);
  const noindex = /(?:^|[\s,])noindex(?:$|[\s,])/i.test(robots(html));
  const inSitemap = sitemap.includes(`<loc>${origin}${path}</loc>`);
  assert(Number.isFinite(count), `${name} must expose a verified event guide count`);
  if (count >= 4) {
    assert(!noindex, `${name} must be indexable at four or more verified guides`);
    assert(inSitemap, `${name} must be present in sitemap after qualifying`);
    console.log(`[${name}] ${count} verified guides; indexable/sitemap contract verified`);
  } else {
    assert(noindex, `${name} must fail closed to noindex below four verified guides; found ${count}`);
    assert(!inSitemap, `${name} must stay out of sitemap below four verified guides; found ${count}`);
    console.log(`[${name}] ${count} verified guides; fail-closed noindex/sitemap exclusion verified`);
  }
  assert(hasMeta(html, 'property', 'og:title'), `${name} must expose Open Graph title metadata`);
  assert(hasMeta(html, 'property', 'og:description'), `${name} must expose Open Graph description metadata`);
}


const newlyVerifiedFestivalGuides = [
  ["diwalisa-san-antonio", "DiwaliSA Festival of Lights"],
  ["homestead-fair-waco", "Homestead Fair"],
  ["waco-wonderland", "Waco Wonderland"],
  ["whooping-crane-festival", "Whooping Crane Festival"],
  ["dallas-international-film-festival", "Dallas International Film Festival"],
  ["worldfest-houston", "WorldFest-Houston International Film Festival"],
  ["waco-independent-film-festival", "Waco Independent Film Festival"],
  ["texas-international-fishing-tournament", "Texas International Fishing Tournament"],
  ["texas-food-truck-showdown", "Texas Food Truck Showdown"],
  ["san-jacinto-day-celebration", "San Jacinto Day Celebration and Battle Reenactment"],
  ["cliburn-international-young-pianists-competition", "Cliburn International Competition for Young Pianists"],
  ["grapefest", "GrapeFest"],
];

// Exact reader-oriented local links; serialized payloads or a generic footer cannot substitute for real anchors.
function verifyScopedEventLink(html, path, label, context) {
  const visibleHtml = String(html).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  const anchors = [...visibleHtml.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
  const matching = anchors.filter(a => /(?:^|\s)href=["']([^"']+)["']/i.exec(a[1])?.[1] === path
    && decode(a[2].replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim() === label
    && !/(?:^|\s)nofollow(?:\s|$)/i.test(/(?:^|\s)rel=["']([^"']*)["']/i.exec(a[1])?.[1] || ''));
  assert(matching.length === 1, context + ': expected one real link ' + label + ' -> ' + path);
}
async function verifyGrapevineLinkPeers(grapefestHtml) {
  const clean = String(grapefestHtml).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
  const tail = /<section\b[^>]*data-event-discovery-tail=["']true["'][^>]*>([\s\S]*?)<\/section>/i.exec(clean)?.[1];
  assert(tail, 'GrapeFest discovery section missing');
  verifyScopedEventLink(tail, '/destination/grapevine', 'Grapevine visitor guide', 'GrapeFest discovery');
  verifyScopedEventLink(tail, '/event/grapevine-main-street-fest', 'Grapevine Main Street Fest', 'GrapeFest discovery');
  const fetchPeer = async (pathname) => {
    const response = await fetch(origin + pathname, {
      redirect: 'manual', cache: 'no-store', signal: AbortSignal.timeout(20000),
      headers: { 'user-agent': 'TexasDefined-Event-Expansion-Smoke/1.0' },
    });
    assert(response.ok && (response.headers.get('content-type') || '').includes('text/html'), pathname + ': exact peer unavailable: ' + response.status);
    const html = await response.text();
    assert(canonical(html) === origin + pathname, pathname + ': peer canonical mismatch');
    return html;
  };
  const [town, spring] = await Promise.all([fetchPeer('/destination/grapevine'), fetchPeer('/event/grapevine-main-street-fest')]);
  verifyScopedEventLink(town, '/event/grapefest', 'GrapeFest fall festival guide', 'Grapevine town guide');
  verifyScopedEventLink(town, '/event/grapevine-main-street-fest', 'Grapevine Main Street Fest guide', 'Grapevine town guide');
  verifyScopedEventLink(spring, '/event/grapefest', 'GrapeFest', 'Spring festival return link');
}
async function verifyFestivalGuide(slug, name, sitemap) {
  const route = "/event/" + slug;
  const html = await fetchProduction(route, name);
  const readable = decode(html);
  assert(canonical(html) === origin + route, name + ": canonical mismatch");
  assert(readable.includes(name), name + ": event name missing");
  assert(readable.includes("Visit the official event site"), name + ": official organizer link missing");
  assert(readable.includes("Planning your visit"), name + ": visitor guidance missing");
  assert(readable.includes("Official event links"), name + ": source trail missing");
  assert(hasMeta(html, "property", "og:title"), name + ": Open Graph title missing");
  assert(hasMeta(html, "property", "og:description"), name + ": Open Graph description missing");
  const indexed = sitemap.includes("<loc>" + origin + route + "</loc>");
  const noindex = /(?:^|[\s,])noindex(?:$|[\s,])/i.test(robots(html));
  assert(indexed !== noindex, name + ": sitemap/noindex contract mismatch");
  if (indexed) assert(hasMeta(html, "property", "og:image"), name + ": indexable guide lacks reviewed social image");
  if (slug === "grapefest") {
    assert(readable.includes("2027"), "GrapeFest must display the verified 2027 edition");
    await verifyGrapevineLinkPeers(html);
  }
  console.log("[festival:" + slug + "] canonical, visitor guidance, source and indexing verified");
}

async function verifyFestivalHub(slug, title, sitemap) {
  const route = "/events/" + slug;
  const html = await fetchProduction(route, title);
  assert(canonical(html) === origin + route, title + ": topic canonical mismatch");
  assert(decode(html).includes(title), title + ": topic title missing");
  assert(html.includes('href="/event/'), title + ": individual event links missing");
  const indexed = sitemap.includes("<loc>" + origin + route + "</loc>");
  const noindex = /(?:^|[\s,])noindex(?:$|[\s,])/i.test(robots(html));
  assert(indexed !== noindex, title + ": sitemap/noindex contract mismatch");
  console.log("[festival-hub:" + slug + "] canonical, event links and indexing verified");
}

const sitemap = await fetchProduction('/sitemap.xml', 'event sitemap');
assert(!sitemap.includes('/events/events/'), 'sitemap must not contain duplicate /events/events/ routes');
for (const [slug, name, weekendPath] of guides) await verifyGuide(slug, name, weekendPath, sitemap);
await verifyMetro('/events/austin-this-weekend', 'Austin this weekend', sitemap);
await verifyMetro('/events/san-antonio-this-weekend', 'San Antonio this weekend', sitemap);
// Bounded request batches protect the public edge from a verification spike.
for (let i = 0; i < newlyVerifiedFestivalGuides.length; i += 3) {
  await Promise.all(newlyVerifiedFestivalGuides.slice(i, i + 3).map(
    ([slug, name]) => verifyFestivalGuide(slug, name, sitemap)
  ));
}
await verifyFestivalHub("dia-de-los-muertos", "Día de los Muertos Festivals in Texas", sitemap);
await verifyFestivalHub("texas-independence", "Texas Independence Day & San Jacinto Heritage Events", sitemap);
console.log('Events expansion production verification passed.');
