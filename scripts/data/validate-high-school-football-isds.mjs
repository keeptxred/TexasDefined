import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const errors = [];
const requireText = (source, marker, label) => {
  if (!source.includes(marker)) errors.push(`${label} missing: ${marker}`);
};

const files = {
  slugs: 'src/data/high-school-football/football-isd-slugs.ts',
  directory: 'src/data/high-school-football/football-directory.server.ts',
  server: 'src/data/high-school-football/football-isds.server.ts',
  functions: 'src/data/high-school-football/football-isds.functions.ts',
  indexRoute: 'src/routes/texas-high-school-football-isds.tsx',
  indexPage: 'src/routes/texas-high-school-football-isds.lazy.tsx',
  detailRoute: 'src/routes/texas-high-school-football-isds_.$slug.tsx',
  detailPage: 'src/routes/texas-high-school-football-isds_.$slug.lazy.tsx',
  schoolProfile: 'src/routes/texas-high-school-football-teams_.$slug.lazy.tsx',
  finder: 'src/components/sports/HighSchoolFootballLookup.tsx',
  relocation: 'src/routes/find-my-school-district.lazy.tsx',
  publicRoutes: 'src/lib/public-routes.ts',
  sitemap: 'src/routes/sitemap[.]xml.ts',
  teamHub: 'src/routes/texas-high-school-football-teams.lazy.tsx',
};

for (const file of Object.values(files)) {
  if (!fs.existsSync(path.join(root, file))) errors.push(`Missing football ISD file: ${file}`);
}

if (!errors.length) {
  const slugs = read(files.slugs);
  const directory = read(files.directory);
  const server = read(files.server);
  const functions = read(files.functions);
  const indexRoute = read(files.indexRoute);
  const indexPage = read(files.indexPage);
  const detailRoute = read(files.detailRoute);
  const detailPage = read(files.detailPage);
  requireText(detailPage, "if (!district) return <Container", "async ISD profile SSR undefined guard");
  const schoolProfile = read(files.schoolProfile);
  const finder = read(files.finder);
  const relocation = read(files.relocation);
  const publicRoutes = read(files.publicRoutes);
  const sitemap = read(files.sitemap);
  const teamHub = read(files.teamHub);

  for (const marker of [
    'footballIsdSlug',
    'footballIsdProfilePath',
    '/texas-high-school-football-isds/',
  ]) requireText(slugs, marker, 'Football ISD slug helper');

  // The live ISD route builds the 1,268-program directory on SSR. Prevent
  // regression to a full AskTED campus scan for each unmatched UIL school.
  for (const marker of [
    'bySchoolToken: Map<string, PreparedTeaDirectoryRecord[]>',
    'for (const token of row.schoolMatchTokens)',
    'for (const token of programTokens)',
    'matcher.bySchoolToken.get(token)',
    'const score = contextualMatchScore(programTokens, row)',
    'score >= 90 && score === bestScore',
  ]) requireText(directory, marker, 'Indexed, tie-safe AskTED matcher');
  if (directory.includes('const ranked = matcher.rows')) errors.push('Football ISD matching must not rescan the entire TEA directory for every program.');
  // The ISD index and profile never render UIL championship history. Keep
  // those optional archive chunks out of the cold Worker route import graph.
  // Dynamic lookups are still required for explicit team-history searches.
  for (const symbol of ['loadUilRecentFootballHistory', 'loadUilAllTimeFootballHistory']) {
    if (directory.includes('  ' + symbol + ',')) errors.push('Eager heavyweight UIL history import in ISD SSR: ' + symbol);
  }
  for (const module of ['./uil-football-recent-history.server', './uil-football-all-time-history.server']) {
    requireText(directory, "import('" + module + "')", 'Lazy archive imports for explicit football search');
    requireText(directory, 'import type {', 'History types must be erased from Worker SSR runtime');
  }

  for (const marker of [
    'isdProfilePath?: string',
    'footballIsdProfilePath(record.districtName)',
    'loadAllFootballProgramsWithDirectory',
    'allProgramDirectoryCache',
    'if (directoryInFlight) return directoryInFlight',
    'if (allProgramDirectoryInFlight) return allProgramDirectoryInFlight',
  ]) requireText(directory, marker, 'Football directory ISD integration');

  for (const marker of [
    'ISD_CACHE_TTL_MS = 6 * 60 * 60 * 1000',
    'if (isdDirectoryInFlight) return isdDirectoryInFlight',
    'isdDirectoryInFlight = assembleFootballIsdDirectory()',
    'isdDirectoryCache = { loadedAt: Date.now(), built }',
    'isdDirectoryInFlight = null',
    'loadAllFootballProgramsWithDirectory',
    'Football ISD slug collision',
    'Football ISD directory expected 1,268 UIL programs',
    'heldProgramCount !== 5 || heldProgramSlugs.size !== expectedHeldProgramSlugs.length || !expectedHeldProgramSlugs.every(slug => heldProgramSlugs.has(slug)) || matchedProgramCount + unmatchedProgramCount + heldProgramCount !== 1268',
    "const expectedHeldProgramSlugs = ['mesquite-ptaa','pathway-academy','priddy','san-perlita','uplift-hampton-prep'];",
    'footballClassificationRank(right.classification)',
    'left.districtName.localeCompare(right.districtName)',
    'getFootballIsdDirectory',
    'getFootballIsdProfile',
    'footballIsdSitemapEntries',
    'getOfficialFootballEnrollmentLink',
    'profilePath: footballIsdProfilePath(sourceDistrictName)',
  ]) requireText(server, marker, 'Football ISD server');

  for (const marker of [
    "createServerFn({ method: 'GET' })",
    "import('./football-isds.server')",
    'getFootballIsdDirectoryPage',
    'getFootballIsdProfilePage',
  ]) requireText(functions, marker, 'Football ISD server-function bridge');

  for (const marker of [
    "const canonicalPath = '/texas-high-school-football-isds'",
    'getFootballIsdDirectoryPage',
    'Texas High School Football by ISD',
  ]) requireText(indexRoute, marker, 'Football ISD index route');

  for (const marker of [
    "createLazyFileRoute('/texas-high-school-football-isds')",
    'Texas high school football by ISD',
    'The ISD list itself is alphabetical',
    'School lists inside each ISD are ordered by UIL enrollment classification from 6A through 1A',
    'Browse current UIL football programs',
  ]) requireText(indexPage, marker, 'Football ISD index page');

  // Google fetched Katy ISD successfully on 2026-10-17 but recorded a
  // noindex meta tag, while Houston ISD was indexed. The route loader throws a
  // 404 for genuinely missing districts; its head fallback must not interpret
  // unresolved streamed loaderData as a permanent indexability decision.
  if (!detailRoute.includes("if (!profile) throw notFound()")) {
    errors.push('Unknown football ISD routes must still fail closed with notFound().');
  }
  if (!detailRoute.includes("if (!loaderData) return { meta: [{ title: 'Texas high school football by ISD' }] };")) {
    errors.push('Unresolved ISD loader data must retain a safe, non-noindex head fallback.');
  }
  const unresolvedIsdHead = detailRoute.split("if (!loaderData) return")[1]?.split("\n")[0] ?? '';
  if (/noindex|robots/.test(unresolvedIsdHead)) {
    errors.push('ISD async head fallback must not publish noindex before the route loader has resolved.');
  }

  for (const marker of [
    "createFileRoute('/texas-high-school-football-isds/$slug')",
    'getFootballIsdProfilePage',
    "'@type': 'CollectionPage'",
    "'@type': 'ItemList'",
  ]) requireText(detailRoute, marker, 'Football ISD detail route');

  for (const marker of [
    "createLazyFileRoute('/texas-high-school-football-isds/$slug')",
    'Every matched UIL football school in',
    'Programs are ordered by UIL enrollment classification—6A first through 1A',
    'UIL enrollment',
    'Verify the district, campus and football eligibility separately',
    'TEA district locator ↗',
    'UIL eligibility standards ↗',
    'Do not confuse the school district/ISD with the UIL football competition district.',
  ]) requireText(detailPage, marker, 'Football ISD detail page');
  if (detailPage.includes(": 'Pending'")) {
    errors.push('Football ISD detail page must not render a Pending enrollment placeholder.');
  }

  requireText(schoolProfile, 'program.isdProfilePath', 'School-to-ISD handoff');
  requireText(schoolProfile, 'football programs →', 'School-to-ISD handoff');

  requireText(finder, 'isdProfilePath?: string', 'Finder ISD type');
  requireText(finder, 'program.isdProfilePath', 'Finder ISD handoff');
  requireText(finder, 'football programs →', 'Finder ISD handoff');

  requireText(relocation, '/texas-high-school-football-isds', 'Relocation ISD handoff');
  requireText(relocation, 'Browse football programs by ISD →', 'Relocation ISD handoff');

  requireText(publicRoutes, '"/texas-high-school-football-isds"', 'Public-route governance');
  requireText(teamHub, '/texas-high-school-football-isds', 'Statewide football hub ISD discovery');
  requireText(teamHub, 'Browse football programs by ISD', 'Statewide football hub ISD discovery');

  requireText(
    sitemap,
    'The indexable ISD hub remains in INDEXABLE_STATIC_PATHS',
    'Football ISD sitemap cold-path safeguard',
  );
  for (const forbidden of [
    'footballIsdSitemapEntries',
    'footballIsdEntries',
    'Football ISD sitemap entries unavailable; continuing without dynamic ISD profiles.',
  ]) {
    if (sitemap.includes(forbidden)) {
      errors.push(`Primary sitemap must not hydrate the live TEA-backed football ISD directory at request time: ${forbidden}`);
    }
  }

  for (const [file, source] of [
    [files.indexPage, indexPage],
    [files.detailPage, detailPage],
    [files.schoolProfile, schoolProfile],
    [files.finder, finder],
    [files.relocation, relocation],
  ]) {
    if (source.includes('football-isds.server') || source.includes('football-directory.server')) {
      errors.push(`Client surface must not import football server modules directly: ${file}`);
    }
  }
}

if (errors.length) {
  console.error('High-school football ISD validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('High-school football ISD validation passed.');
