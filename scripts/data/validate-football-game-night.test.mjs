import assert from 'node:assert/strict';
import * as partnerSourceContract from '../../src/lib/partner-search.ts';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(path, 'utf8');
const profile = read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const pageLoader = read('src/routes/texas-high-school-football-teams_.$slug.tsx');
const panel = read('src/components/sports/FootballGameNightGuide.tsx');
const functions = read('src/data/sports-sponsorship.functions.ts');
const sponsorServer = read('src/data/sports-sponsorship.server.ts');
const migration = read('supabase/migrations/20261017030000_extend_sports_sponsor_football_team_surfaces.sql');

test('football game-night guide is part of existing profile with notice guard', () => {
  assert.match(profile, /import \{ FootballGameNightGuide \} from/);
  assert.match(profile, /!editorial\?\.notice && \(editorial\?\.schedule/);
  assert.match(profile, /<FootballGameNightGuide/);
  assert.match(profile, /schoolWebsite=\{program\?\.schoolWebsite\}/);
});

test('governed sports placements are looked up only for valid active football profiles', () => {
  assert.match(pageLoader, /getActiveSportsSponsorPlacement/);
  assert.match(pageLoader, /if \(!profile\) throw notFound\(\)/);
  assert.match(pageLoader, /profile\.editorial\?\.notice[\s\S]*?\? null\s*:\s*await getActiveSportsSponsorPlacement/);
  assert.match(pageLoader, /surfacePath: \`\/texas-high-school-football-teams\/\$\{profile\.slug\}\`/);
  assert.match(pageLoader, /return \{ \.\.\.profile, sponsorPlacement \}/);
  assert.match(profile, /SponsoredSportsPlacement key=\{sponsorPlacement\.id\} placement=\{sponsorPlacement\}/);
  // Most programs show sponsors near the top; school-specific authority pages may
  // defer the same governed placement until after sourced football coverage.
  assert.match(profile, /\{slug !== 'frisco-lone-star' && slug !== 'comal-canyon-lake' && slug !== 'aubrey' && sponsorPlacement \? \(/, 'Retain governed sponsors at ordinary football profiles while Canyon Lake and Aubrey defer placement until after original editorial coverage');
  assert.match(profile, /slug === 'aubrey' && sponsorPlacement && <div[^>]*>[\s\S]*?<SponsoredSportsPlacement/, 'Aubrey active sponsor must still render below the independent editorial results');
  assert.match(profile, /slug === 'frisco-lone-star'[\s\S]*?<SponsoredSportsPlacement/);
  assert.match(profile, /<SponsoredSportsPlacement key=\{sponsorPlacement\.id\} placement=\{sponsorPlacement\}/);
  assert.match(sponsorServer, /export const SPORTS_SPONSOR_OUTREACH_HOLD = true/);
});

test('mobile readers reach game-night actions and season before historical research', () => {
  const guideIndex = profile.indexOf('<FootballGameNightGuide');
  const factsIndex = profile.indexOf("aria-label={displayName + ' verified football facts'}");
  const seasonIndex = profile.indexOf('id="football-current-season"');
  const overviewIndex = profile.indexOf('Program overview');
  const milestonesIndex = profile.indexOf('The program story');
  const historyIndex = profile.indexOf('All-time UIL state-final record');
  assert.ok(guideIndex > 0 && guideIndex < factsIndex, 'game-night actions must precede the facts table');
  assert.ok(factsIndex < seasonIndex, 'facts must precede the current schedule');
  assert.ok(seasonIndex < overviewIndex && seasonIndex < milestonesIndex && seasonIndex < historyIndex,
    'the current season must be above background and history');
  assert.match(profile, /grid-cols-2 gap-x-5 border-b border-border py-3 text-sm sm:grid-cols-3 lg:grid-cols-6/);
  assert.match(profile, /hasSeasonSection=\{!!program\}/);
  assert.match(panel, /href="#football-current-season"/);
  assert.match(panel, /\{hasSeasonSection && \(/);
  assert.match(panel, /scroll-mt-36|football-current-season/);
});

test('game-night panel uses sourced schedules and cannot invent times or ticket availability', () => {
  assert.match(panel, /!game\.result/);
  assert.match(panel, /America\/Chicago/);
  assert.match(panel, /Schedule snapshot checked/);
  assert.match(panel, /confirm.*directly before you travel/i);
  assert.match(panel, /Verify schedule and results/);
  assert.doesNotMatch(panel, /Buy tickets now|Tickets available|Tickets from \$/i);
  assert.match(panel, /not official school merchandise/i);
});

test('first-party action tracking respects existing automation and shop analytics', () => {
  assert.match(panel, /trackTexasDefinedOutcome/);
  assert.match(panel, /next_step_selected/);
  assert.doesNotMatch(panel, /shop_navigation_clicked/);
  // The platform's delegated click handler already records shop_navigation_clicked.
  // The page-specific handler only records the fan's football context once.
  assert.match(read('src/platform/analytics.ts'), /shop_navigation_clicked/);
  assert.match(panel, /recordAction\(slug, 'texas-gear', '\/shop'\)/);
  assert.match(panel, /high-school-football-game-night/);
  assert.doesNotMatch(panel, /localStorage|sessionStorage|sendBeacon/);
});

test('team and district sponsorship paths are allowlisted while the venue launch hold stays active', () => {
  const allowed = /^\/(?:sports-venues|sports-venue\/[a-z0-9-]+|texas-high-school-football-(?:teams|districts)\/[a-z0-9-]+)$/;
  for (const path of [
    '/sports-venues',
    '/sports-venue/eagle-stadium-allen',
    '/texas-high-school-football-teams/southlake-carroll',
    '/texas-high-school-football-teams/aledo',
    '/texas-high-school-football-districts/6a-district-22',
  ]) assert.equal(allowed.test(path), true, path);
  for (const path of [
    '/texas-high-school-football-teams/../../admin',
    '/texas-high-school-football-teams/',
    '/texas-high-school-football-teams/fake?redirect=x',
    '/texas-high-school-football-districts/../../admin',
  ]) assert.equal(allowed.test(path), false, path);

  assert.match(functions, /texas-high-school-football-\(\?:teams\|districts\)/);
  assert.match(migration, /texas-high-school-football-teams/);
  assert.match(migration, /DROP CONSTRAINT IF EXISTS texasdefined_sports_sponsor_placements_surface_path_check/);
  assert.match(migration, /ADD CONSTRAINT texasdefined_sports_sponsor_placements_surface_path_check/);
  assert.match(sponsorServer, /export const SPORTS_SPONSOR_OUTREACH_HOLD = true/);
  assert.match(sponsorServer, /if \(SPORTS_SPONSOR_OUTREACH_HOLD\) return null/);
});


test('football monetization is shared, disclosed, source-preserving, and payment-gated', () => {
  const panel = read('src/components/sports/FootballMonetizationSlot.tsx');
  const districtPage = read('src/routes/texas-high-school-football-districts_.$slug.lazy.tsx');
  const districtLoader = read('src/routes/texas-high-school-football-districts_.$slug.tsx');
  const sponsorForm = read('src/routes/partner-with-us.lazy.tsx');
  const partnerHead = read('src/routes/partner-with-us.tsx');
  const partnerQuery = read('src/lib/partner-search.ts');
  const inquiry = read('src/data/partner-inquiry.functions.ts');
  const prices = read('src/data/football-sponsorship-packages.ts');
  const districtMigration = read('supabase/migrations/20261025184500_extend_sports_sponsor_football_district_surfaces.sql');
  assert.match(panel, /data-football-monetization="v1"/);
  assert.match(panel, /data-football-sponsor-interest/);
  assert.match(panel, /data-football-shop-cta/);
  assert.match(panel, /!hasSponsor/);
  assert.match(profile, /<FootballMonetizationSlot/);
  assert.match(districtPage, /<FootballMonetizationSlot/);
  assert.match(districtPage, /<SponsoredSportsPlacement/);
  assert.match(districtLoader, /getActiveSportsSponsorPlacement/);
  assert.match(functions, /texas-high-school-football-\(\?:teams\|districts\)/);
  assert.match(partnerHead, /validateSearch: parsePartnerSearch/);
  assert.match(partnerQuery, /texas-high-school-football-\(\?:teams\|districts\)/);
  assert.match(partnerQuery, /source: typeof incomingSource === 'string' \? sanitizePartnerSource\(incomingSource\)/);
  assert.ok(inquiry.includes("import { isPartnerSourcePath } from '@/lib/partner-search'") &&
    inquiry.includes("sourcePath: z.string().trim().max(500).refine(isPartnerSourcePath).default('/partner-with-us')"),
    'Server must validate the shared strict partner source predicate, not rely on browser sanitization');
  // Exercise the same pure predicate used by the server (never submit a real inquiry).
  const { isPartnerSourcePath, parsePartnerSearch } = partnerSourceContract;
  for (const path of ['/texas-high-school-football-teams/katy', '/texas-high-school-football-districts/6a-19']) {
    assert.equal(isPartnerSourcePath(path), true);
    assert.equal(parsePartnerSearch({ source: path }).source, path);
  }
  for (const path of ['/texas-high-school-football-teams/katy?source=evil', '/texas-high-school-football-districts/../private', '/texas-high-school-football-teams/', 'https://example.com/texas-high-school-football-teams/katy']) {
    assert.equal(isPartnerSourcePath(path), false);
    assert.equal(parsePartnerSearch({ source: path }).source, '/partner-with-us');
  }
  assert.match(prices, /footballFoundingPackages/);
  assert.match(panel, /Founding placements start at \$9\/month/);
  assert.match(prices, /Never change an existing signed price/);
  for (const amount of ['9', '19', '39']) assert.match(prices, new RegExp('monthlyPrice: ' + amount));
  assert.match(sponsorForm, /custom agreement and payment verification required/);
  assert.match(sponsorServer, /FOOTBALL_SPONSORSHIP_LAUNCH_ENABLED = true/);
  assert.match(sponsorServer, /!isFootballSponsorSurface\(String\(existing\.surface_path\)\)/);
  assert.match(sponsorServer, /agreement\?\.payment_status !== 'paid'/);
  assert.match(sponsorServer, /agreement\?\.status !== 'accepted'/);
  assert.match(districtMigration, /texas-high-school-football-districts/);
  assert.match(districtMigration, /DROP CONSTRAINT IF EXISTS texasdefined_sports_sponsor_placements_surface_path_check/);
});

test('Katy non-score repairs preserve sourced stadiums, maintained record-book link and clear pilot selection', () => {
  const profile = read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
  const head = read('src/routes/texas-high-school-football-teams_.$slug.tsx');
  const editorialData = read('src/data/high-school-football/program-editorial.ts');
  const panel = read('src/components/sports/FootballMonetizationSlot.tsx');
  const sponsorForm = read('src/routes/partner-with-us.lazy.tsx');
  const gameNight = read('src/components/sports/FootballGameNightGuide.tsx');
  assert.match(gameNight, /slug === 'katy' \? '#katy-stadiums'/);
  assert.match(gameNight, /Both Katy ISD stadiums/);
  const katyGuide = read('src/components/sports/KatyStadiumGuide.tsx');
  for (const item of ['1830 Katyland Drive', '1733 Katyland Drive', 'katyabc.org/features/katy-football-record-book/', 'katyisd.org/athletics/facilities/clear-bag-regulation', 'khs.katyisd.org/athletics/home', 'www.vancoevents.com/us/eventlist/varsityfb']) assert.ok(katyGuide.includes(item), `Katy stadium guide missing: ${item}`);
  assert.ok(profile.includes('NCES Katy High School source'));
  assert.match(profile, /<KatyStadiumGuide \/>/);
  assert.match(editorialData, /Katy Tigers Football: Nine Texas State Titles & Stadium Guide/);
  assert.match(editorialData, /https:\/\/katyabc\.org\/features\/katy-football-record-book\//);
  assert.doesNotMatch(editorialData, /record_book_02\.26\.24\.pdf/);
  assert.match(head, /title: editorial\?\.seo\?\.title \?\? defaultTitle/);
  assert.match(panel, /const isKaty = surfacePath ===/);
  assert.match(sponsorForm, /selectedFootballPackage \? `football-\$\{selectedFootballPackage\}` : selectedTier/);
  assert.match(profile, /id="football-current-season"/); // Future schedule widget mount stays intact.
});
