import fs from 'node:fs/promises';

const read = (path) => fs.readFile(path, 'utf8');
const [policies, history, articleBody, articleRoute, rodeoArticle, footballArticle, landings, sportsRoute, sportsLazy, tailgatingRoute, tailgatingLazy, publicRoutes] = await Promise.all([
  read('src/platform/internal-link-policies.ts'),
  read('src/platform/internal-link-policy-history.ts'),
  read('src/components/editorial/ArticleBody.tsx'),
  read('src/routes/article.$slug.tsx'),
  read('src/data/fixtures/rodeo-101.ts'),
  read('src/data/fixtures/high-school-football-newcomers.ts'),
  read('src/data/sports-venue-landings.ts'),
  read('src/routes/sports.tsx'),
  read('src/routes/sports.lazy.tsx'),
  read('src/routes/texas-tailgating-guide.tsx'),
  read('src/routes/texas-tailgating-guide.lazy.tsx'),
  read('src/lib/public-routes.ts'),
]);

const errors = [];
const assert = (condition, message) => { if (!condition) errors.push(message); };

const [fridayNightRoute, fridayNightLazy, fiveHubRegistryText] = await Promise.all([
  read('src/routes/sports.friday-night-lights.tsx'),
  read('src/routes/sports.friday-night-lights.lazy.tsx'),
  read('ops/editorial/five-authority-refresh-groups.json'),
]);
const footballGroups = JSON.parse(fiveHubRegistryText).groups.filter(group =>
  group.id === 'football-postseason' && group.path === '/sports/friday-night-lights');
assert(footballGroups.length === 1 && footballGroups[0].maxReviewAgeDays === 7,
  'Friday Night Lights must retain its one seven-day factual-review registry group.');
const footballReviewDay = footballGroups[0]?.lastFactReviewAt;
function formatFootballReviewDate(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(day + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== day) return null;
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' }).format(date);
}
function fridayNightMetadataAndHistoricalContract(route, body, reviewedDay) {
  const descriptions = [...route.matchAll(/\{\s*name:\s*"description",\s*content:\s*"([^"]+)"\s*\}/g)].map(match => match[1]);
  const reviewedDate = formatFootballReviewDate(reviewedDay);
  return descriptions.length === 1 && descriptions[0] === "Explore Texas high school football traditions, six-man and 11-man games, homecoming, playoffs, stadiums and practical game-day planning." &&
    descriptions[0].length >= 120 && descriptions[0].length <= 160 &&
    route.includes('const canonicalPath = "/sports/friday-night-lights";') &&
    route.includes('rel: "canonical", href: `https://texasdefined.com${canonicalPath}`') &&
    route.includes('Texas High School Football: Friday Night Lights, Traditions & Game-Day Guide') &&
    body.includes('2026 postseason · completed-season reference') &&
    body.includes('The 2026 UIL postseason is complete: the official championship schedule now reports results for all 12 divisions') &&
    body.includes('November 12–14, November 19–21, November 26–28, December 3–5 and December 10–12 (the published exception allowed 2A Division II to play December 9)') &&
    body.includes('The top two teams from each district reach the postseason') &&
    body.includes('The top four teams from each district advance') &&
    body.includes('the two larger-enrollment schools enter Division I, and the other two Division II') &&
    body.includes('UIL’s completed 2026 championship schedule records the six-man finals and 2A Division II on December 16, 3A Division II, 2A Division I and 3A Division I on December 17, 5A Division II, 4A Division II and 6A Division II on December 18, and 5A Division I, 4A Division I and 6A Division I on December 19 at AT&amp;T Stadium.') &&
    body.includes("The event's spectator instructions specified one ticket for the day's games; leaving meant buying another ticket to return.") &&
    body.includes("Parking could only be purchased on the event day, by credit card, and spectators were directed to the stadium's clear-bag policy.") &&
    body.includes("check the next edition's own admission, parking and bag rules before committing.") &&
    reviewedDate !== null &&
    body.split('The calendar, bracket qualification, completed championship schedule and spectator information were reviewed ' + reviewedDate + '.').length === 2 &&
    body.includes('https://www.uiltexas.org/football/state/football-state-championships-spectator-information');
}
const reviewPhrase = 'reviewed ' + formatFootballReviewDate(footballReviewDay) + '.';
assert(fridayNightMetadataAndHistoricalContract(fridayNightRoute, fridayNightLazy, footballReviewDay), 'Friday Night Lights exact descriptive metadata, canonical, completed-season facts and registry-bound dated spectator policy must remain intact.');
for (const [route, body, reviewDay] of [
  [fridayNightRoute.replace("Explore Texas high school football traditions, six-man and 11-man games, homecoming, playoffs, stadiums and practical game-day planning.", "Explore Texas high school football traditions, six-man and 11-man games, homecoming, playoffs, stadiums and practical game-day planning.                            Extra unrelated text."), fridayNightLazy, footballReviewDay],
  [fridayNightRoute.replace('name: "description"', 'name: "unrelated"'), fridayNightLazy, footballReviewDay],
  [fridayNightRoute.replace('/sports/friday-night-lights', '/sports'), fridayNightLazy, footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace('completed 2026 championship schedule', 'future championship schedule'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace("check the next edition's own admission, parking and bag rules before committing.", 'guaranteed for future events.'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace(reviewPhrase, 'reviewed January 1, 2000.'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace('reports results for all 12 divisions', 'reports results for all 11 divisions'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace('November 19–21, ', ''), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace('2A Division II to play December 9', '2A Division I to play December 9'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace('the two larger-enrollment schools enter Division I', 'the two larger-enrollment schools enter Division II'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace('6A Division I on December 19', '6A Division II on December 19'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace('leaving meant buying another ticket to return', 'leaving allowed free re-entry'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace('on the event day, by credit card', 'in advance, with cash'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replace('stadium\'s clear-bag policy.', 'stadium\'s unrestricted bag policy.'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy.replaceAll('https://www.uiltexas.org/football/state/football-state-championships-spectator-information', 'https://example.org/'), footballReviewDay],
  [fridayNightRoute, fridayNightLazy, '2026-02-30'],
  [fridayNightRoute, fridayNightLazy, '2000-01-01']
]) assert(!fridayNightMetadataAndHistoricalContract(route, body, reviewDay), 'Friday Night Lights negative metadata/history mutation must fail.');

assert(policies.includes("INTERNAL_LINK_POLICY_VERSION = '2.1.0'"), 'Sports editorial authority release must be governed by internal-link policy 2.1.0.');
assert(policies.includes("INTERNAL_LINK_POLICY_REVIEWED_AT = '2026-08-14'"), 'Sports editorial authority policy review date must be recorded.');
assert(policies.includes("'fair','sports-venue'"), 'Article internal-link policy must prefer verified sports-venue entities.');
assert(policies.includes("pageBudget: 14, blockBudget: 4"), 'Article sports-venue preference must not widen the existing article link budgets.');
assert(history.includes("version: '2.1.0'"), 'Internal-link history must preserve release 2.1.0.');
assert(history.includes("changeType: 'minor'"), 'Sports-venue article preference must remain a minor governed policy release.');
assert(history.includes("fingerprint: 'fnv1a-174e941d'"), 'Internal-link release 2.1.0 immutable fingerprint is missing or changed.');
assert(history.includes("Current governed policies differ from release ${current.version}"), 'Policy history must validate the active policy against the current immutable release generically.');

assert(articleBody.includes("<AutoEntityLinks text={text} entities={candidates}"), 'Article body must continue to use governed contextual entity linking.');
assert(articleBody.includes("policyForSurface('article')"), 'Article entity links must continue to use the governed article policy.');
assert(articleRoute.includes('<ArticleBody blocks={article.body} entities={graph} />'), 'Article route must supply the verified knowledge graph to contextual body linking.');

for (const marker of [
  'const description = "Texas sports guide to high school and college football, pro teams, major stadiums, rodeo, motorsports and game-day traditions across the state.";',
  'const seoTitle = "Texas Sports: Football, Stadiums, Teams, Rodeo & Traditions";',
  'canonicalPath: "/sports"',
  'title: seoTitle',
  'description,',
  'buildMeta(texasDefinedBrand, { title: seoTitle, description, canonicalPath: "/sports" })',
]) {
  assert(sportsRoute.includes(marker), `Sports GSC metadata contract missing: ${marker}`);
}

for (const marker of [
  'const canonicalPath = "/texas-tailgating-guide";',
  'Texas Tailgating Guide: College Football, Stadiums & Game Day',
  '"@type": "Article"',
  '"@type": "ItemList"',
  '"@type": "BreadcrumbList"',
  'dateModified: "2026-12-19"',
  'articleSection: "Texas Sports & Game Day"',
]) {
  assert(tailgatingRoute.includes(marker), `Texas tailgating structured authority missing marker: ${marker}`);
}

for (const marker of [
  'Tailgating in Texas starts with the rules for that exact place',
  'Ticket, parking, tailgate, stadium',
  'Aggieland · Texas A&M',
  'Austin · Texas',
  'Lubbock · Texas Tech',
  'Arlington · major pro events',
  'AT&T Stadium parking, Texas A&M general tailgating rules and federal game-day food safety were reviewed December 19, 2026; other venue references retain their earlier checks.',
  'https://12thman.com/tailgating',
  'https://12thman.com/tailgating/rules',
  'https://texaslonghorns.com/sports/2026/2/10/football-fan-guide',
  'https://texastech.com/sports/2026/8/18/football-parking-map',
  'https://texastech.com/sports/2026/8/20/raider-alley',
  'https://attstadium.com/stadium-info/parking/',
  'https://www.houstontexans.com/stadium/parking-tailgating/tailgate-guidelines',
  'https://www.foodsafety.gov/blog/game-day-food-safety-tips',
  'https://baylorbears.com/sports/2019/8/23/football-directions-parking',
  'https://tcufrogclub.com/sports/2021/11/15/football-game-day-parking.aspx',
  'https://uhcougars.com/sports/2025/11/6/football-gameday-guide',
  'https://smumustangs.com/sports/2026/10/29/boulevard-policies',
]) {
  assert(tailgatingLazy.includes(marker), `Texas tailgating visitor/source authority missing marker: ${marker}`);
}

for (const target of ['/sports', '/sports-venues', '/sports-venues/college-sports', '/texas-college-towns', '/events/sports-events', '/explore/trip-planner']) {
  assert(tailgatingLazy.includes(`to=${JSON.stringify(target)}`), `Texas tailgating guide must retain visitor-planning link to ${target}.`);
}
const tailgatingSourceCount = (tailgatingLazy.match(/["']https:\/\//g) ?? []).length;
assert(tailgatingSourceCount >= 5, `Texas tailgating guide needs at least five first-party source URLs in its source registry; found ${tailgatingSourceCount}.`);
assert(sportsLazy.includes('to="/texas-tailgating-guide"'), 'Texas Sports must surface the tailgating guide from its sports-culture section.');
assert(publicRoutes.includes('"/texas-tailgating-guide"'), 'Texas tailgating guide must remain explicitly registered as an indexable static public route.');

const rodeoPath = '/sports-venues/rodeo-western';
const footballPath = '/sports-venues/high-school-football';
assert(rodeoArticle.includes(`href:\"${rodeoPath}\"`), 'Rodeo evergreen guide must link to the relevant verified Western-sports venue collection.');
assert(footballArticle.includes(`href:\"${footballPath}\"`), 'High-school football evergreen guide must link to the relevant verified stadium collection.');
assert(landings.includes("slug: 'rodeo-western'"), 'Rodeo editorial link target must remain a registered sports-venue landing.');
assert(landings.includes("slug: 'high-school-football'"), 'High-school football editorial link target must remain a registered sports-venue landing.');

for (const source of [rodeoArticle, footballArticle]) {
  assert(!source.includes('Sponsored'), 'Editorial sports authority links must not be presented as sponsored placements.');
  assert(!source.includes('sponsor'), 'Editorial sports authority links must remain independent from sponsor logic.');
}

if (errors.length) {
  console.error('Sports editorial authority validation failed:');
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

console.log('Sports editorial authority validated: statewide sports metadata, governed article linking, verified venue collections, Texas tailgating visitor authority, first-party game-day sources, unchanged link budgets, and editorial/sponsorship separation are protected.');
