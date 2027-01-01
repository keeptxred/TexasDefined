const origin = process.env.PRODUCTION_ORIGIN ?? 'https://texasdefined.com';
const routes = [
  ['/moving-to-texas', 'Moving to Texas'],
  ['/moving-to-texas/tools', 'Texas relocation tools'],
  ['/find-my-county', 'What county am I in?'],
  ['/find-my-school-district', 'Find the school district that serves an address'],
  ['/find-my-utilities', 'Find utilities for a Texas address'],
  ['/find-my-voter-registration', 'Find your Texas voter-registration path'],
  ['/find-my-homestead-exemption', 'Find where to file a Texas homestead exemption'],
  ['/find-my-property-tax', 'Find your Texas property-tax offices'],
  ['/find-my-emergency-services', 'Find Texas emergency and community services'],
  ['/texas-zip-code-explorer', 'Texas ZIP Code Explorer'],
  ['/compare-texas-cities', 'Compare Texas cities'],
  ['/compare-texas-cities/houston-vs-dallas', 'Houston vs Dallas'],
  ['/compare-texas-cities/houston-vs-austin', 'Houston vs Austin'],
  ['/compare-texas-cities/houston-vs-san-antonio', 'Houston vs San Antonio'],
  ['/compare-texas-cities/dallas-vs-austin', 'Dallas vs Austin'],
  ['/compare-texas-cities/dallas-vs-san-antonio', 'Dallas vs San Antonio'],
  ['/compare-texas-cities/austin-vs-san-antonio', 'Austin vs San Antonio'],
  ['/article/texas-vs-california-differences', 'Texas vs. California'],
  ['/texas-vs/new-york', 'Texas vs New York'],
  ['/texas-vs/illinois', 'Texas vs Illinois'],
  ['/article/texas-vs-florida-differences', 'Texas vs. Florida'],
  ['/texas-vs/colorado', 'Texas vs Colorado'],
  ['/moving-to-texas-checklist', 'What to do during your first 30 days in Texas'],
  ['/article/best-houston-suburbs-for-commuters', 'Best Houston Suburbs for Commuters'],
  ['/article/best-dallas-suburbs-for-commuters', 'Best Dallas Suburbs for Commuters'],
  ['/article/texas-property-taxes-for-new-residents', 'Texas Property Taxes for New Residents'],
  ['/article/corporate-relocation-to-texas', 'Corporate Relocation to Texas'],
  ['/article/employee-relocation-guide-to-texas', 'Employee Relocation Guide to Texas'],
  ['/article/moving-to-texas-renter-guide', 'Moving to Texas as a Renter'],
  ['/article/how-to-verify-texas-moving-company', 'How to Verify a Texas Moving Company'],
  ['/article/health-insurance-when-moving-to-texas', 'Health Insurance When Moving to Texas'],
  ['/article/military-family-moving-to-texas', 'Military Family Moving to Texas'],
];
const redirectRoutes = [
  ['/texas-vs/california', '/article/texas-vs-california-differences'],
  ['/texas-vs/florida', '/article/texas-vs-florida-differences'],
];
const toolkitLinks = routes
  .map(([path]) => path)
  .filter((path) =>
    !['/moving-to-texas', '/moving-to-texas/tools', '/moving-to-texas-checklist'].includes(path)
    && !path.startsWith('/article/')
    && !path.startsWith('/compare-texas-cities/')
    && !path.startsWith('/texas-vs/')
  );
const EXACT_ORIGINAL_VALUE_HOLD = '/find-my-emergency-services';
const RETRY_ATTEMPTS = 6;
const RETRY_DELAY_MS = 5000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function hasCanonical(body, path) {
  const canonical = `${origin}${path}`;
  const tags = body.match(/<link\b[^>]*>/gi) ?? [];
  return tags.some(
    (tag) => /\brel=["']canonical["']/i.test(tag)
      && (tag.includes(`href="${canonical}"`) || tag.includes(`href='${canonical}'`)),
  );
}

function hasRobotsNoindex(body) {
  const metas = body.match(/<meta\b[^>]*>/gi) ?? [];
  return metas.some(
    (tag) => /\bname=["']robots["']/i.test(tag)
      && /\bcontent=["'][^"']*noindex/i.test(tag),
  );
}

function validatePage(path, needle, response, body) {
  if (response.status !== 200) return `expected HTTP 200, received ${response.status}`;
  if (!body.includes(needle)) return `expected substantive content not found: ${needle}`;
  if (!hasCanonical(body, path)) return `canonical does not resolve to ${origin}${path}`;
  if (path === EXACT_ORIGINAL_VALUE_HOLD) {
    const metas = body.match(/<meta\b[^>]*>/gi) ?? [];
    const intended = ['robots', 'googlebot'];
    for (const name of intended) {
      const tags = metas.filter(tag => new RegExp('\\bname=["\\\']'+name+'["\\\']', 'i').test(tag));
      const directives = tags.map(tag => tag.match(/\bcontent=["']([^"']*)["']/i)?.[1]?.toLowerCase().split(/\s*,\s*/) ?? []);
      if (directives.length !== 1 || !directives[0].includes('noindex') || !directives[0].includes('follow') || directives[0].includes('index') || directives[0].includes('nofollow')) return `missing or contradictory ${name} noindex, follow`;
    }
    const xRobots = response.headers.get('x-robots-tag')?.toLowerCase() ?? '';
    if (/(?:^|[,:\s])(?:index|nofollow|none)(?:$|[,\s])/.test(xRobots)) return 'contradictory X-Robots-Tag for the exact public hold';
  } else if (hasRobotsNoindex(body)) return 'robots meta unexpectedly contains noindex';
  return null;
}

async function fetchLive(path, label, validate) {
  let lastError;
  for (let attempt = 1; attempt <= RETRY_ATTEMPTS; attempt += 1) {
    const separator = path.includes('?') ? '&' : '?';
    const url = `${origin}${path}${separator}relocation_verify=${Date.now()}-${attempt}`;
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        cache: 'no-store',
        signal: AbortSignal.timeout(30000),
        headers: {
          'user-agent': 'TexasDefined-Relocation-Production-Smoke/1.0',
          'cache-control': 'no-cache',
          pragma: 'no-cache',
        },
      });
      const body = await response.text();
      const challenged = response.headers.get('cf-mitigated')?.toLowerCase() === 'challenge';

      if (response.ok && !challenged) {
        const semanticError = validate?.(response, body) ?? null;
        if (!semanticError) return { response, body };
        lastError = new Error(`${label}: ${semanticError}`);
      } else {
        lastError = new Error(
          `${label}: HTTP ${response.status}${challenged ? ' with Cloudflare challenge' : ''}`,
        );
      }
    } catch (error) {
      lastError = error;
    }

    if (attempt < RETRY_ATTEMPTS) {
      console.warn(
        `Retrying ${label} after production response was not ready (attempt ${attempt}/${RETRY_ATTEMPTS})`,
      );
      await sleep(RETRY_DELAY_MS);
    }
  }

  throw lastError instanceof Error ? lastError : new Error(`${label}: request failed`);
}

async function verifyRedirect(fromPath, toPath) {
  let lastError;
  for (let attempt = 1; attempt <= RETRY_ATTEMPTS; attempt += 1) {
    const url = `${origin}${fromPath}?relocation_redirect_verify=${Date.now()}-${attempt}`;
    try {
      const response = await fetch(url, {
        redirect: 'manual',
        cache: 'no-store',
        signal: AbortSignal.timeout(30000),
        headers: {
          'user-agent': 'TexasDefined-Relocation-Production-Smoke/1.0',
          'cache-control': 'no-cache',
          pragma: 'no-cache',
        },
      });
      const challenged = response.headers.get('cf-mitigated')?.toLowerCase() === 'challenge';
      const location = response.headers.get('location');

      if (response.status === 301 && !challenged && location) {
        const destination = new URL(location, origin);
        if (destination.origin === origin && destination.pathname === toPath) {
          console.log(`PASS ${fromPath}: 301 -> ${toPath}`);
          return;
        }
        lastError = new Error(
          `${fromPath}: expected redirect to ${origin}${toPath}, received ${destination.origin}${destination.pathname}`,
        );
      } else {
        lastError = new Error(
          `${fromPath}: expected HTTP 301 redirect, received ${response.status}${challenged ? ' with Cloudflare challenge' : ''}`,
        );
      }
    } catch (error) {
      lastError = error;
    }

    if (attempt < RETRY_ATTEMPTS) {
      console.warn(
        `Retrying redirect ${fromPath} after production response was not ready (attempt ${attempt}/${RETRY_ATTEMPTS})`,
      );
      await sleep(RETRY_DELAY_MS);
    }
  }

  throw lastError instanceof Error ? lastError : new Error(`${fromPath}: redirect verification failed`);
}

for (const [fromPath, toPath] of redirectRoutes) {
  await verifyRedirect(fromPath, toPath);
}

// The generic series title is also present on the OLD article. Validate the
// new editorial body and independent transit citations, not merely existence.
const HOUSTON_COMMUTER_PATH = '/article/best-houston-suburbs-for-commuters';
const houstonAuthorityMarkers = [
  'Best Houston Suburbs for Commuters: Compare by Job Corridor',
  '31.1-minute',
  'The Woodlands Express',
  'Fort Bend Transit',
  'Methodology, sources and what this guide cannot claim',
];

for (const [path, needle] of routes) {
  const { response } = await fetchLive(
    path,
    path,
    (candidateResponse, body) => {
      const pageError = validatePage(path, needle, candidateResponse, body);
      if (pageError) return pageError;
      if (path !== HOUSTON_COMMUTER_PATH) return null;
      const missing = houstonAuthorityMarkers.find((marker) => !body.includes(marker));
      return missing ? `Houston authority article is stale or incomplete: missing ${missing}` : null;
    },
  );
  console.log(`PASS ${path}: ${response.status}, expected content, canonical, ${path === EXACT_ORIGINAL_VALUE_HOLD ? 'exact noindex/follow hold' : 'indexable meta'}`);
}

const relocationHubNeedles = [
  'Corporate Relocation to Texas',
  'Employee Relocation Guide to Texas',
  'Best Houston Suburbs for Commuters',
  'Best Dallas Suburbs for Commuters',
  'Texas Property Taxes for New Residents',
  'Moving to Texas as a Renter',
  'How to Verify a Texas Moving Company',
  'Health Insurance When Moving to Texas',
  'Military Family Moving to Texas',
  'Build an address-level research packet',
  'The submitted address is used for the Census lookup and is not saved unless you explicitly add a matched address to My Texas Move.',
];
await fetchLive(
  '/moving-to-texas',
  'relocation operating system',
  (_candidateResponse, body) => {
    const missing = relocationHubNeedles.find((needle) => !body.includes(needle));
    return missing ? `missing deployed relocation marker: ${missing}` : null;
  },
);

await fetchLive(
  '/texas-industries',
  'Texas industries relocation bridge',
  (_candidateResponse, body) => {
    const expectedHref = '/moving-to-texas?companyMove=employer#corporate-relocation';
    const hasLink = body.includes(`href="${expectedHref}"`)
      || body.includes(`href='${expectedHref}'`)
      || body.includes(`href="${origin}${expectedHref}"`)
      || body.includes(`href='${origin}${expectedHref}'`);
    const hasLabel = body.includes('Corporate relocation &amp; workforce planning')
      || body.includes('Corporate relocation & workforce planning');
    return hasLink && hasLabel ? null : 'corporate relocation discovery is not live';
  },
);

await fetchLive(
  '/start-a-business-in-texas',
  'Texas business relocation bridge',
  (_candidateResponse, body) => body.includes('If the business move includes employees or a new Texas site')
    ? null
    : 'corporate relocation handoff is not live',
);

await fetchLive(
  '/moving-to-texas-checklist',
  'persistent moving checklist',
  (candidateResponse, body) => {
    const pageError = validatePage('/moving-to-texas-checklist', 'What to do during your first 30 days in Texas', candidateResponse, body);
    if (pageError) return pageError;
    if (!body.includes('tasks complete')) return 'persistent checklist completion marker is not live';
    if (!body.includes('Progress stays in this browser with My Texas Move')) return 'persistent checklist storage marker is not live';
    return null;
  },
);

await fetchLive(
  '/moving-to-texas/tools',
  'relocation toolkit',
  (_candidateResponse, body) => {
    const missingPath = toolkitLinks.find(
      (path) => !body.includes(`href="${path}"`) && !body.includes(`href="${origin}${path}"`),
    );
    return missingPath ? `missing internal link to ${missingPath}` : null;
  },
);

const { body: robots } = await fetchLive('/robots.txt', 'robots.txt');
for (const path of [...routes.map(([routePath]) => routePath), ...redirectRoutes.map(([fromPath]) => fromPath)]) {
  if (
    robots
      .split(/\r?\n/)
      .some((line) => line.trim().toLowerCase() === `disallow: ${path.toLowerCase()}`)
  ) {
    throw new Error(`robots.txt explicitly blocks ${path}`);
  }
}

const { body: sitemap } = await fetchLive('/sitemap.xml', 'sitemap.xml');
for (const [path] of routes) {
  const listed = sitemap.includes(`<loc>${origin}${path}</loc>`);
  if (path === EXACT_ORIGINAL_VALUE_HOLD) {
    if (listed) throw new Error(`held original-value route remains in sitemap: ${origin}${path}`);
  } else if (!listed) throw new Error(`sitemap.xml missing ${origin}${path}`);
}
for (const [fromPath] of redirectRoutes) {
  if (sitemap.includes(`<loc>${origin}${fromPath}</loc>`)) {
    throw new Error(`sitemap.xml should not include redirect-only URL ${origin}${fromPath}`);
  }
}

console.log(
  `TexasDefined relocation production verification passed for ${routes.length - 1} indexable relocation URLs, one exact public noindex/follow hold and ${redirectRoutes.length} canonical redirects.`,
);
