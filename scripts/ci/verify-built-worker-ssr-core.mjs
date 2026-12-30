import { appendFileSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import {currentStagedSchoolSlug,expectedBingFootballLocations,assertBingFootballLocations} from './football-google-eligibility-policy.mjs';
import path from 'node:path';

const host = process.env.BUILT_WORKER_SMOKE_HOST || '127.0.0.1';
const port = Number.parseInt(process.env.BUILT_WORKER_SMOKE_PORT || '8799', 10);
const origin = `http://${host}:${port}`;
const rootRequiredText = process.env.BUILT_WORKER_SMOKE_REQUIRED_TEXT || 'Texas Defined';
const startupTimeoutMs = Math.max(5000, Number.parseInt(process.env.BUILT_WORKER_SMOKE_STARTUP_TIMEOUT_MS || '60000', 10) || 60000);
const requestTimeoutMs = Math.max(3000, Number.parseInt(process.env.BUILT_WORKER_SMOKE_REQUEST_TIMEOUT_MS || '10000', 10) || 10000);
const homepageTimeoutMs = Math.max(
  requestTimeoutMs,
  Number.parseInt(process.env.BUILT_WORKER_SMOKE_HOMEPAGE_TIMEOUT_MS || '20000', 10) || 20000,
);
// County SSR can cold-load the statewide graph in Wrangler's emulated runtime.
// Do not abort and multiply heavyweight in-flight requests every 30 seconds.
// Still require a real HTTP 200 and the exact itinerary backlink within this bound.
const countyTimeoutMs = Math.max(
  requestTimeoutMs,
  Number.parseInt(process.env.BUILT_WORKER_SMOKE_COUNTY_TIMEOUT_MS || '180000', 10) || 180000,
);
const warmupTimeoutMs = Math.max(
  requestTimeoutMs,
  Number.parseInt(process.env.BUILT_WORKER_SMOKE_WARMUP_TIMEOUT_MS || '30000', 10) || 30000,
);
const targetAttempts = Math.max(1, Number.parseInt(process.env.BUILT_WORKER_SMOKE_TARGET_ATTEMPTS || '3', 10) || 3);
const retryDelayMs = Math.max(0, Number.parseInt(process.env.BUILT_WORKER_SMOKE_RETRY_DELAY_MS || '750', 10) || 750);
const summaryPath = process.env.GITHUB_STEP_SUMMARY;
const artifactDir = '.artifacts';
const logPath = `${artifactDir}/built-worker-ssr-smoke.log`;
const wranglerReadyMarker = `Ready on ${origin}`;

const heldMesquitePtaaPath = '/texas-high-school-football-teams/mesquite-ptaa';
const revisedDistrictSixPath = '/texas-high-school-football-districts/3a-division-ii-district-6';
const heldMesquitePtaaUrl = 'https://texasdefined.com' + heldMesquitePtaaPath;
const revisedDistrictSixPrograms = [
  'Dallas Gateway Charter Academy', 'Dallas Madison', 'Inspired Vision Academy Dallas',
  'Maypearl', 'Scurry-Rosser', 'Trinity Leadership Cedar Hill',
];

// Exact B006 outcome source labels must survive the built Worker renderer, not just a JS fixture.
const b006OutcomeRenderChecks = new Map([
  ['/texas-high-school-football-teams/blanco', {opponent:"San Antonio Young Men's Leadership Academy",date:'2026-10-23'}],
  ['/texas-high-school-football-teams/blanket', {opponent:'Mullin',date:'2026-10-22',original:'(originally listed Oct 23, 2026)'}],
  ['/texas-high-school-football-teams/blooming-grove', {opponent:'Buffalo',date:'2026-11-06'}],
  ['/texas-high-school-football-teams/bloomington', {opponent:'Ganado',date:'2026-11-06'}],
]);
function b006ExactRenderedLabels(body, check) {
  const anchors=body.match(/<a\b[^>]*>/gi)||[];
  const decode=value=>value.replace(/&#x27;|&#39;|&apos;/gi,"'").replace(/&quot;/gi,'"').replace(/&amp;/gi,'&');
  const labels=anchors.map(tag=>tag.match(/\baria-label="([^"]*)"/i)?.[1]).filter(Boolean).map(decode);
  return ['First','Second'].every(kind=>labels.filter(value=>value===kind+' source for '+check.opponent+', '+check.date).length===1)
    && !labels.some(value=>/^(First|Second) source for .*\$\{/.test(value))
    && (!check.original||body.replace(/<!--[^]*?-->/g,'').includes(check.original));
}
const b006Fixture={opponent:"San Antonio Young Men's Leadership Academy",date:'2026-10-23'};
const b006Good='<a aria-label="First source for San Antonio Young Men&#x27;s Leadership Academy, 2026-10-23">First</a><a aria-label="Second source for San Antonio Young Men&#x27;s Leadership Academy, 2026-10-23">Second</a>';
const b006Literal='<a aria-label="First source for ${row.opponent}, ${row.outcomeDate}">First</a><a aria-label="Second source for ${row.opponent}, ${row.outcomeDate}">Second</a>';
const b006Mullin={opponent:'Mullin',date:'2026-10-22',original:'(originally listed Oct 23, 2026)'};
const b006MullinGood='<a aria-label="First source for Mullin, 2026-10-22">First</a><a aria-label="Second source for Mullin, 2026-10-22">Second</a> (originally listed Oct 23, 2026)';
if (!b006ExactRenderedLabels(b006Good,b006Fixture)||b006ExactRenderedLabels(b006Literal,b006Fixture)
  || b006ExactRenderedLabels(b006Good.replace('Second source','Wrong source'),b006Fixture)
  || b006ExactRenderedLabels(b006Good+b006Good,b006Fixture)
  || !b006ExactRenderedLabels(b006MullinGood,b006Mullin)
  || b006ExactRenderedLabels(b006MullinGood.replace('Oct 23, 2026','Oct 22, 2026'),b006Mullin)) throw Error('B006 rendered label fixture failed');

const smokeTargets = [
  { path: '/texas-high-school-football-teams/blanco', requiredText: 'Additional reviewed outcome sources', label: 'B006 blanco exact source-pair rendered group' },
  { path: '/texas-high-school-football-teams/blanket', requiredText: 'Additional reviewed outcome sources', label: 'B006 blanket exact source-pair rendered group' },
  { path: '/texas-high-school-football-teams/blooming-grove', requiredText: 'Additional reviewed outcome sources', label: 'B006 blooming-grove exact source-pair rendered group' },
  { path: '/texas-high-school-football-teams/bloomington', requiredText: 'Additional reviewed outcome sources', label: 'B006 bloomington exact source-pair rendered group' },
  { path: heldMesquitePtaaPath, requiredText: 'not a current assignment', label: 'held Mesquite PTAA serves factual current status instead of active team copy' },
  { path: revisedDistrictSixPath, requiredText: 'https://www.uiltexas.org/files/alignments/3AD2FB_Rvsd3-31.pdf', label: 'District 6 renders the revised official UIL alignment' },
  { path: '/explore/painted-churches/people', requiredText: 'Artists, architects, restorers and researchers.', label: 'Painted Church people hub' },
  { path: '/explore/painted-churches/people/gottfried-flury', requiredText: 'Godfrey Flury Collection, 1887–1981', label: 'Lazy Flury authority remains visible on SSR' },
  { path: '/explore/painted-churches/techniques', requiredText: 'How Texas Painted Churches Were Painted', label: 'Painted Church technique hub' },
  { path: '/explore/painted-churches/techniques/stenciling', requiredText: 'https://texasdefined.com/explore/painted-churches/techniques/stenciling', label: 'Technique self canonical' },
  { path: '/explore/painted-churches/then-and-now', requiredText: 'Coverage accounting:', label: 'Archival and current photo coverage remains visible' },
  { path: '/track-texas-drivers-license', requiredText: 'data-driver-license-reader="true"', label: 'Driver license actual reader body SSR, not metadata-only' },
  { path: '/track-texas-drivers-license', requiredText: 'Open official Texas DPS card-status service', label: 'Driver license official CTA delivered in compiled SSR' },
  { path: '/fishing/lakes/lake-conroe/camping', requiredText: 'data-conroe-camping-isolated="true"', label: 'Root-detached Lake Conroe campground SSR bypasses heavyweight fishing parent loaders' },
  { path: '/fishing/lakes/lake-conroe/camping', requiredText: 'Stubblefield', label: 'Lake Conroe source-backed primitive campground text survives isolated SSR' },
  { path: '/fishing/lakes/lake-conroe/camping', requiredText: 'https://texasdefined.com/fishing/lakes/lake-conroe/camping', label: 'Root-detached camping SSR retains self canonical and structured URL' },
  { path: '/destination/texas-freshwater-fisheries-center', requiredText: 'Texas Freshwater Fisheries Center', label: 'Athens fisheries authority guide renders on built Worker' },
  { path: '/destination/texas-freshwater-fisheries-center', requiredText: 'hatchery tram', label: 'Fisheries visitor guidance on suspended tram reaches SSR' },
  { path: '/destination/texas-freshwater-fisheries-center', requiredText: 'Larry D. Moore', label: 'Fisheries Commons photographer credit visible in server HTML' },
  { path: '/destination/texas-freshwater-fisheries-center', requiredText: 'Frequently asked questions about Texas Freshwater Fisheries Center', label: 'Fisheries source-backed visitor FAQs are in server HTML' },
  { path: '/destination/texas-forestry-museum-lufkin', requiredText: 'Texas Forestry Museum', label: 'Lufkin forestry authority guide renders on built Worker' },
  { path: '/destination/texas-forestry-museum-lufkin', requiredText: 'sensory backpacks', label: 'Forestry visitor accommodations reach SSR' },
  { path: '/destination/texas-forestry-museum-lufkin', requiredText: 'Billy Hathorn', label: 'Forestry Commons photographer credit visible in server HTML' },
  { path: '/destination/national-ranching-heritage-center-lubbock', requiredText: 'National Ranching Heritage Center', label: 'Lubbock ranching guide renders on built Worker' },
  { path: '/destination/national-ranching-heritage-center-lubbock', requiredText: 'Frequently asked questions about National Ranching Heritage Center', label: 'NRHC source-backed visitor FAQs are in server HTML' },
  { path: '/destination/national-ranching-heritage-center-lubbock', requiredText: 'USDA NRCS Texas', label: 'NRHC safe off-site public-domain photo credit visible in server HTML' },
  { path: '/article/texas-road-trip-rules', requiredText: 'Texas Road Trip Rules: What to Check Before You Drive', label: 'Texas road-trip driving rules repaired GSC 404 with original authority' },
  { path: '/article/texas-first-year-acreage', requiredText: 'Which machine fits your Texas acreage?', label: 'Acreage decision table renders before hydration' },
  { path: '/article/texas-first-year-acreage', requiredText: 'Will cutting brush once keep it from returning?', label: 'Acreage individually headed brush-regrowth answer' },
  { path: '/article/texas-first-year-acreage', requiredText: 'Texas Acreage: Tractor vs. Mini Skid Steer', label: 'Acreage descriptive SEO title' },
  { path: '/article/texas-first-year-acreage', requiredText: 'Compact utility loaders and mini skid steers', label: 'Exact acreage Article subject' },
  { path: '/article/texas-first-year-acreage', requiredText: 'mytexas.ag.tamu.edu/publications/brush-control-for-small-acreages/', label: 'Acreage authoritative Texas AgriLife research' },
  { path: '/article/texas-road-trip-rules', requiredText: 'DriveTexas.org', label: 'Official live closure tool in new road trip authority' },
  { path: '/article/texas-road-trip-rules', requiredText: 'Move Over or Slow Down', label: 'Updated protected roadside law present in road trip authority' },
  { path: '/article/texas-road-trip-rules', requiredText: 'https://texasdefined.com/article/texas-road-trip-rules', label: 'Self canonical of restored GSC road trip article' },
  // Genuine former GSC /city/del-rio 404 requires the sourced municipal guide.
  { path: '/city/del-rio', requiredText: 'https://texasdefined.com/city/del-rio', label: 'Del Rio GSC 404 repaired with self-canonical municipal guide' },
  { path: '/city/del-rio', requiredText: '34,673', label: 'Del Rio Census 2020 population in server HTML' },
  { path: '/city/del-rio', requiredText: 'San Felipe Creek', label: 'Del Rio spring-fed visitor and water-system context' },
  { path: '/city/del-rio', requiredText: 'JherreraCODR', label: 'Del Rio Brown Plaza photo source credit visible' },
  { path: '/texas-high-school-football-isds/brookesmith-isd', requiredText: '025908001', label: 'independent Brookesmith ISD recovery: exact TEA campus ID renders on restored page' },
  { path: '/texas-high-school-football-isds/morgan-isd', requiredText: '018903001', label: 'independent Morgan ISD recovery: exact TEA campus ID renders on restored page' },
  { path: '/texas-high-school-football-isds/walnut-springs-isd', requiredText: '018905003', label: 'independent Walnut Springs ISD recovery: exact TEA campus ID renders on restored page' },
  { path: '/texas-high-school-football-isds/three-rivers-isd', requiredText: '149902001', label: 'independent Three Rivers ISD recovery: exact TEA campus ID renders on restored page' },
  { path: '/destination/fort-leaton-state-historic-site', requiredText: 'Juana Pedrasa', label: 'Source-backed Fort Leaton borderlands heritage guide restores GSC 404' },
  { path: '/destination/fort-leaton-state-historic-site', requiredText: '16952 FM 170 East', label: 'Fort Leaton real western gateway address' },
  { path: '/destination/fort-leaton-state-historic-site', requiredText: 'https://tpwd.texas.gov/state-parks/fort-leaton', label: 'Fort Leaton official TPWD source visible' },
  { path: '/destination/big-bend-ranch-state-park', requiredText: 'Una Tierra', label: 'Barton Warnock exhibit and park eastern entrance' },
  { path: '/destination/big-bend-ranch-state-park', requiredText: '21800 FM 170', label: 'Barton Warnock eastern office address' },
  { path: '/article/scenic-drives-in-texas', requiredText: 'Texas 16 — Bandera, Medina and Kerrville', label: 'Real scenic-drive article adds specific Texas Highway 16 route rather than generic redirect hub' },
  { path: '/article/scenic-drives-in-texas', requiredText: 'https://www.dot.state.tx.us/tpp/hwy/SH/SH0016.htm', label: 'Texas Highway 16 scenic-drive research displays primary TxDOT SH16 designation reference' },
  // Search Console's /texas-icons/shaquille-oneal was HTTP 404 because the
  // research record used a different slug from the actual owner roster.
  { path: '/texas-icons/shaquille-oneal', requiredText: '1989 Class 3A', label: 'Shaquille icon now publishes exact Cole championship and not a 404' },
  { path: '/texas-icons/shaquille-oneal', requiredText: 'tshof.org/inductee/shaquille-oneal', label: 'Shaquille authority guide cites Texas Sports Hall of Fame primary evidence' },
  { path: '/texas-icons/shaquille-oneal', requiredText: 'https://texasdefined.com/texas-icons/shaquille-oneal', label: 'Shaquille exact historical GSC URL is the self-canonical published page' },
  // Gainesville's user-requested authority page must render locally before deployment.
  // A valid source fixture alone is not publication evidence.
  { path: '/destination/medal-of-honor-host-city-museum-gainesville', requiredText: 'Medal of Honor Host City Museum', label: 'Gainesville Medal of Honor museum SSR renders rather than an unfound route' },
  { path: '/destination/medal-of-honor-host-city-museum-gainesville', requiredText: '1525 W California', label: 'Gainesville museum SSR renders the source-verified physical location' },
  { path: '/destination/medal-of-honor-host-city-museum-gainesville', requiredText: 'Duane E. Dewey', label: 'Gainesville museum SSR carries dated original recipient-gallery research' },
  { path: '/destination/medal-of-honor-host-city-museum-gainesville', requiredText: 'Campus map: Museum Building 2700', label: 'Gainesville museum SSR renders operator-sourced campus wayfinding' },
  { path: '/destination/medal-of-honor-host-city-museum-gainesville', requiredText: 'A deeper recipient-history visit', label: 'Gainesville visitor route is researched and not generic preserved-site filler' },
  { path: '/sports/teams', requiredText: 'Pick the game.', label: 'Pro-team index renders its actual loader and 13-team guide' },
  { path: '/sports/teams', requiredText: 'https://texasdefined.com/sports/teams', label: 'Pro-team index includes server-supplied canonical metadata' },
  { path: '/sports/teams/houston-texans', requiredText: 'data-pro-team-guide="houston-texans"', label: 'Texans weekend guide renders real nested loaders' },
  { path: '/sports/teams/dallas-cowboys', requiredText: 'data-pro-team-guide="dallas-cowboys"', label: 'Cowboys guide renders lodging planning rather than parent hub' },
  // One locally built Worker request proves the supplemental Bing XML is real
  // and includes a Google-staged page before any production deployment.
  { path: '/sitemap-bing-football.xml', requiredText: '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', label: 'Bing-only staged football feed renders XML rather than a 404 or generic page' },
  { path: '/sitemap-bing-football.xml', requiredText: 'https://texasdefined.com/texas-high-school-football-teams/'+currentStagedSchoolSlug(), label: 'Bing XML preserves discovery of a Google-noindexed team' },
  // Ensure both cold generic and research-overlay UIL team SSR work before we deploy.
  // District 21 previously returned eight HTTP 500s while the district hub was healthy.
  { path: '/texas-high-school-football-teams/fort-bend-hightower', requiredText: 'data-football-d21-team-section="fort-bend-hightower"', label: 'District 21 team SSR must render source-checked football season instead of 500' },
  { path: '/texas-high-school-football-teams/fort-bend-elkins', requiredText: 'data-football-d21-team-section="fort-bend-elkins"', label: 'Second District 21 team SSR must render distinct scorecard' },
  // Nov 13 production release returned HTTP 200 without these three teams'
  // source-checked scorecards while the other five members passed. A 200 is
  // not enough: prove the exact built SSR markup BEFORE Worker replacement.
  { path: '/texas-high-school-football-teams/fort-bend-austin', requiredText: 'data-football-d21-team-section="fort-bend-austin"', label: 'Fort Bend Austin must SSR its verified District 21 scorecard' },
  { path: '/texas-high-school-football-teams/fort-bend-bush', requiredText: 'data-football-d21-team-section="fort-bend-bush"', label: 'Fort Bend Bush must SSR its verified District 21 scorecard' },
  { path: '/texas-high-school-football-teams/fort-bend-clements', requiredText: 'data-football-d21-team-section="fort-bend-clements"', label: 'Fort Bend Clements must SSR its verified District 21 scorecard' },
  { path: '/texas-high-school-football-teams/gunter', requiredText: 'https://texasdefined.com/texas-high-school-football-teams/gunter', label: 'Independent generic UIL team SSR has correct canonical' },
  { path: '/texas-high-school-football-teams/buckholts', requiredText: 'Buckholts Badgers Football', label: 'Batch 008 researched six-man team SSR loads its published individual model' },

  // One bounded local SSR request verifies this school-specific dynamic editorial
  // import, links and 2026 schedule; grouping prevents five separate cold loads.
  { path: '/texas-high-school-football-teams/frisco-lone-star', requiredText: 'Frisco Lone Star Rangers football represents Lone Star High School', label: 'Frisco Lone Star source-backed SSR imports its dedicated program editorial' },
  { path: '/texas-high-school-football-teams/frisco-lone-star', requiredText: 'Official 2026 schedule', label: 'Lone Star 2026 official schedule section replaces generic live-scores heading' },
  { path: '/texas-high-school-football-teams/frisco-lone-star', requiredText: '2026-Fball-Schedule-8-21.pdf', label: 'Lone Star includes Frisco ISD varsity football schedule PDF' },
  { path: '/texas-high-school-football-teams/frisco-lone-star', requiredText: 'https://www.friscoisd.org/o/lshs', label: 'Lone Star school identity points to current official Frisco ISD campus' },
  { path: '/texas-high-school-football-teams/frisco-lone-star', requiredText: 'Jeff Rayburn', label: 'Lone Star coach is included in dated school-specific football facts' },

  { path: '/events/mardi-gras', requiredText: 'Mardi Gras in Texas', label: 'Statewide Mardi Gras authority hub SSR renders' },
  { path: '/events/mardi-gras', requiredText: '/event/kemah-yachty-gras', label: 'Mardi Gras hub links to verified Kemah parade guide' },
  { path: '/events/mardi-gras', requiredText: 'Chicken Run &amp; Gumbo Cook-off', label: 'Mardi Gras hub differentiates January Crystal Beach fundraiser from February parade' },
  { path: '/events/mardi-gras', requiredText: 'Queen Mab Ball', label: 'Mardi Gras hub covers Jefferson ticketed ball separately from main festival' },
  { path: '/events/mardi-gras', requiredText: 'Lagniappe Mardi Gras', label: 'Mardi Gras hub distinguishes second confirmed Beaumont charity event from public festival' },
  { path: '/events/mardi-gras', requiredText: 'time to reconfirm', label: 'Crystal Beach contradictory start times are never represented as confirmed' },
  { path: '/events/mardi-gras', requiredText: 'Two Creeks Mardi Gras Gumbo Cookoff', label: 'Mardi Gras hub links verified Livingston resort companion event' },
  { path: '/events/mardi-gras', requiredText: 'Krewe of Porus', label: 'Mardi Gras hub includes independently dated Houston Third Ward parade' },
  { path: '/events/mardi-gras', requiredText: 'Inaugural Granbury Carnival', label: 'Mardi Gras hub includes independently dated Granbury Carnival' },
  { path: '/events/mardi-gras', requiredText: 'Bastrop Mardi Gras Festival', label: 'Mardi Gras hub includes city-tourism verified Bastrop parade' },
  { path: '/events/mardi-gras', requiredText: 'do not assume public walk-in admission', label: 'Livingston resort event keeps visitor access caveat' },
  { path: '/events/mardi-gras', requiredText: 'H.C.R. 50', label: 'Mardi Gras hub grounds Galveston capital title in the Texas Legislature' },
  { path: '/texas-capital-designations', requiredText: '/events/mardi-gras', label: 'Official capital designations cross-link to Mardi Gras event hub' },
  { path: '/event/kemah-yachty-gras', requiredText: 'Yachty Gras', label: 'Kemah two-organizer Mardi Gras guide SSR renders' },
  { path: '/event/kemah-yachty-gras', requiredText: 'yachtygras.com', label: 'Kemah boat-parade source remains distinct from street event' },
  { path: '/event/mardi-gras-upriver-jefferson', requiredText: 'Renelibrary', label: 'Jefferson actual downtown 2015 photographer and credit are visible' },
  { path: '/event/mardi-gras-upriver-jefferson', requiredText: '2015', label: 'Jefferson 2015 town-center photo is labeled archival, not 2027' },
  { path: '/event/oak-cliff-mardi-gras-parade', requiredText: 'Sunday, February 7, 2027', label: 'Oak Cliff date comes from verified 2027 partner schedule' },
  { path: '/event/oak-cliff-mardi-gras-parade', requiredText: 'Dash for the Beads', label: 'Oak Cliff visitor guide credits parade partner source' },
  { path: '/events/mardi-gras', requiredText: 'Oak Cliff Mardi Gras Parade', label: 'Statewide Mardi Gras hub lists newly confirmed Oak Cliff parade' },
  { path: '/event/oak-cliff-mardi-gras-parade', requiredText: 'Michael Barera', label: 'Oak Cliff exact Davis Street photo credit visible' },
  { path: '/event/oak-cliff-mardi-gras-parade', requiredText: '2016', label: 'Oak Cliff Davis Street image labeled as historic, not a new parade' },
  { path: '/event/oak-cliff-mardi-gras-parade', requiredText: 'CC BY-SA 4.0', label: 'Oak Cliff route photograph has visible share-alike license' },
  { path: '/event/palestine-mardi-gras-parade', requiredText: 'Renelibrary', label: 'Palestine historical district photo attribution renders' },
  { path: '/event/palestine-mardi-gras-parade', requiredText: '2017', label: 'Palestine photograph is honestly labeled 2017 versus 2027' },
  { path: '/event/palestine-mardi-gras-parade', requiredText: 'CC BY-SA 4.0', label: 'Palestine historic district photo retains visible sharealike license' },
  { path: '/event/kemah-yachty-gras', requiredText: 'Tony Webster', label: 'Kemah source-accurate Boardwalk photo credit SSR renders' },
  { path: '/event/kemah-yachty-gras', requiredText: '2019', label: 'Kemah archival venue photo is not misrepresented as a 2027 parade' },
  { path: '/event/kemah-yachty-gras', requiredText: 'CC BY 2.0', label: 'Kemah photo license is visible in SSR' },
  { path: '/event/cowboy-mardi-gras-bandera', requiredText: 'Carol M. Highsmith', label: 'Bandera actual-event archival photo attribution is visible' },
  { path: '/events/mardi-gras', requiredText: 'Galveston: the 2027 parades and free days worth planning around', label: 'Statewide Mardi Gras hub contains verified 2027 festival day selection' },
  { path: '/events/mardi-gras', requiredText: '6:30 p.m.', label: 'Statewide Mardi Gras hub shows verified Fat Tuesday parade time' },
  { path: '/event/mardi-gras-galveston', requiredText: 'Knights of Momus Grand Night Parade at 6 p.m.', label: 'Galveston guide preserves 2027 signature parade time' },
  { path: '/event/mardi-gras-port-arthur', requiredText: 'These are FESTIVAL GATE windows, not parade or concert start times.', label: 'Port Arthur published 2027 gate hours must not be mistaken for a parade timetable' },
  { path: '/event/mardi-gras-port-arthur', requiredText: 'Friday night parade at 6:15 p.m.', label: 'Port Arthur guide publishes newly confirmed parade starts' },
  { path: '/event/mardi-gras-port-arthur', requiredText: 'gate ticket includes all concerts', label: 'Port Arthur guide distinguishes admission from optional purchases' },
  { path: '/event/mardi-gras-port-arthur', requiredText: 'Check the official ticket link for current prices and eligibility', label: 'Port Arthur avoids guessing admission prices' },
  { path: '/event/mardi-gras-on-the-sabine-orange', requiredText: 'January 30, 2027', label: 'Orange publishes confirmed current festival date' },
  { path: '/event/mardi-gras-on-the-sabine-orange', requiredText: '6 p.m. Krewe of Krewes', label: 'Orange publishes confirmed parade start' },
  { path: '/event/mardi-gras-galveston', requiredText: 'A Yee', label: 'Galveston original-event licensed photograph credit SSR renders' },
  { path: '/event/mardi-gras-galveston', requiredText: '2013 Mardi Gras', label: 'Galveston hero is accurately labeled as archival, not 2027' },
  // El Paso authority acceptance: real SSR must publish the researched metro guide
  // and crawlable city / relocation backlinks, not the old statewide fallback.
  { path: '/metro-area/el-paso-metro', requiredText: 'What counts as the El Paso metro?', label: 'El Paso metro includes researched two-county guide' },
  { path: '/metro-area/el-paso-metro', requiredText: 'Hudspeth County', label: 'El Paso metro retains federal two-county geography' },
  { path: '/metro-area/el-paso-metro', requiredText: 'Connected El Paso guides', label: 'El Paso metro renders reciprocal link rail' },
  { path: '/metro-area/el-paso-metro', requiredText: '/county/hudspeth', label: 'El Paso metro links to Hudspeth County' },
  { path: '/metro-area/el-paso-metro', requiredText: 'Quintin Soloviev', label: 'El Paso metro preserves licensed skyline attribution' },
  { path: '/city/el-paso', requiredText: '/metro-area/el-paso-metro', label: 'El Paso city guide links back to metro' },
  { path: '/article/moving-to-el-paso-guide', requiredText: '/metro-area/el-paso-metro', label: 'Moving to El Paso article links to metro guide' },
  // A merged Magoffin code change is not proof of publication; inspect the real
  // locally built Worker SSR rather than trusting module-level source markers.
  { path: '/destination/magoffin-home', requiredText: 'Historic home closed through 2027', label: 'Magoffin restoration alert is SSR-rendered' },
  { path: '/destination/magoffin-home', requiredText: 'Magoffin Home visitor FAQ', label: 'Magoffin restored visitor FAQ replaces generic-only guide' },
  { path: '/destination/magoffin-home', requiredText: '1117 Magoffin Avenue', label: 'Magoffin current visitor-center arrival address is visible' },
  { path: '/destination/magoffin-home', requiredText: 'acquireLicensePage', label: 'Magoffin photograph ImageObject preserves license acquisition metadata in SSR' },
  { path: '/destination/magoffin-home', requiredText: '© 2009 Larry D. Moore', label: 'Magoffin photograph ImageObject publishes verified copyright attribution' },
  { path: '/explore/water-parks/schlitterbahn-new-braunfels', requiredText: '/destination/gruene-historic-district', label: 'Schlitterbahn New Braunfels locally sourced additional attractions' },
  { path: '/explore/water-parks/great-wolf-webster', requiredText: '/destination/space-center-houston', label: 'Webster resort waterpark to NASA-area visitor guides' },
  { path: '/explore/water-parks/bill-witt-aquatic-center-corpus-christi', requiredText: '/destination/texas-state-aquarium', label: 'Corpus Christi municipal pool to maritime attractions' },
  { path: '/explore/water-parks/paradise-springs-grapevine', requiredText: 'formulanone', label: 'Historic licensed Paradise Springs photo attribution' },
  { path: '/explore/water-parks/hawaiian-waters-garland', requiredText: 'davidjoviera', label: 'Historic exact-Garland licensed photo attribution' },
  { path: '/explore/water-parks/bahama-beach-dallas', requiredText: '/destination/dallas-world-aquarium', label: 'Dallas waterpark guide renders qualified city attraction links' },
  { path: '/explore/water-parks/waco-surf-waterpark', requiredText: '/destination/waco-mammoth-national-monument', label: 'Waco waterpark guide renders federally managed NPS site option' },
  { path: '/explore/water-parks/hurricane-harbor-arlington', requiredText: 'Nrpf22pr', label: 'Arlington historical Tornado slide photo attribution renders in individual guide' },
  { path: '/explore/water-parks/port-royal-ocean-resort-pools', requiredText: 'Can non-resort visitors buy a pool and waterslide day pass?', label: 'Port Royal standalone resort-only waterpark guide is SSR visible' },
  { path: '/explore/water-parks/port-royal-ocean-resort-pools', requiredText: '6317 State Highway 361', label: 'Port Royal official exact-site address renders' },
  { path: '/explore/water-parks/kalahari-round-rock', requiredText: "Can families bring coolers, snacks or drinks into Kalahari", label: 'Kalahari detailed first-party visitor rules' },
  { path: '/explore/water-parks/kalahari-round-rock', requiredText: 'Wikimedia Commons source', label: 'Kalahari exact-location photographed venue credits' },
  { path: '/explore/water-parks/midland-doug-russell', requiredText: 'Texas.pics', label: 'Midland historical municipal pool credits' },
  // Bounded individual-waterpark contract: the guide must SSR with researched
  // operator facts, real media attribution where licensed, and new municipal venues.
  { path: '/explore/water-parks/schlitterbahn-new-braunfels', requiredText: 'Where should day visitors park versus resort guests?', label: 'New Braunfels researched individual guide' },
  { path: '/explore/water-parks/schlitterbahn-new-braunfels', requiredText: 'Wikimedia Commons source', label: 'New Braunfels license attribution renders on the individual guide' },
  { path: '/explore/water-parks/irving-cimarron-family-aquatic', requiredText: 'Cimarron Family Aquatic Center', label: 'one newly added Irving municipal guide survives reconciliation' },
  { path: '/explore/water-parks/irving-cimarron-family-aquatic', requiredText: 'Can younger children use the water slides at Cimarron?', label: 'Irving guide renders site-specific sourced FAQ rather than a directory row' },
  { path: '/destination/choke-canyon-state-park', requiredText: 'Calliham Unit', label: 'real Choke Canyon park guide names its access units' },
  { path: '/destination/caprock-canyons-state-park', requiredText: 'Caprock Canyons State Park', label: 'canonical Caprock Canyons visitor guide' },
  { path: '/county/gillespie', requiredText: '/article/fredericksburg-johnson-city-historic-road-trip', label: 'Gillespie County links to researched historic corridor itinerary' },
  { path: '/county/blanco', requiredText: '/article/fredericksburg-johnson-city-historic-road-trip', label: 'Blanco County links to researched historic corridor itinerary' },
  // Exercise the existing county SSR requests more thoroughly without adding
  // routes or multiplying cold-loads: actual unranked visitor entries must SSR.
  { path: '/county/gillespie', requiredText: 'LBJ Ranch at Stonewall', label: 'Gillespie County SSR includes sourced supplemental visitor place' },
  { path: '/county/blanco', requiredText: 'LBJ National Historical Park', label: 'Blanco County SSR includes sourced supplemental visitor place' },
  { path: '/destination/lyndon-b-johnson-state-park-historic-site', requiredText: 'Sauer-Beckmann', label: 'canonical LBJ State Park and living-history farm' },
  { path: '/destination/lyndon-b-johnson-state-park-historic-site', requiredText: '<meta name="robots" content="index, follow', label: 'canonical LBJ State Park is indexable after ordinary content and photo-quality gates' },
  { path: '/destination/seminole-canyon-state-park', requiredText: 'Fate Bell Shelter', label: 'complete TPWD-led Seminole Canyon authority content survives SSR' },
  { path: '/destination/seminole-canyon-state-park', requiredText: '<meta name="robots" content="index, follow', label: 'Seminole primary canonical is indexable after destination quality gate' },
  // Exact corridor publication proofs: 200 alone is insufficient; require
  // researched on-page narrative so remote/generic fallback cannot mask a release.
  { path: '/article/fredericksburg-johnson-city-historic-road-trip', requiredText: 'Fredericksburg to Johnson City: The Complete Historic Hill Country Road Trip', label: 'Fredericksburg Johnson City historic itinerary' },
  { path: '/destination/stonewall', requiredText: 'Stonewall is a practical geographic key', label: 'Stonewall LBJ Ranch source-reviewed guide' },
  { path: '/destination/luckenbach', requiredText: 'Luckenbach is often described as a tiny Texas town', label: 'Luckenbach Dance Hall authority narrative' },
  { path: '/destination/fredericksburg-art-guild', requiredText: 'The Fredericksburg Art Guild is not a historic-house museum', label: 'Fredericksburg Art Guild primary-source narrative' },
  { path: '/destination/fort-martin-scott', requiredText: 'Fort Martin Scott began as a U.S. Army post in 1848', label: 'Fort Martin Scott research supersedes old generic prose' },
  { path: '/destination/fort-martin-scott', requiredText: 'THC pages conflict', label: 'Fort Martin Scott competing official tour notices disclosed' },
  { path: '/', requiredText: rootRequiredText, label: 'homepage' },
  {
    path: '/best-places-to-go-camping-in-texas',
    requiredText: 'Best Places to Go Camping in Texas',
    label: 'camping guide',
  },
  {
    path: '/fishing/plan?species=largemouth-bass&species=crappie&q=Lake%20Conroe&sort=best',
    requiredText: 'matching lake',
    label: 'fishing finder multi-species',
  },
  {
    path: '/fishing/plan?lat=29.76&lng=-95.37&origin=Houston&sort=closest&view=map',
    requiredText: 'Map of matching Texas fishing lakes',
    label: 'fishing finder closest map',
  },
  {
    path: '/fishing/plan?species=catfish&shore=1&boat=1&guide=1&report=1',
    requiredText: 'More filters',
    label: 'fishing finder verified filters',
  },
  { path: '/fishing/techniques/soft-plastics', requiredText: 'How to Fish Soft Plastics in Texas', label: 'soft-plastics technique detail route' },
  { path: '/fishing/techniques/soft-plastics', requiredText: 'Related Fishing Techniques', label: 'soft-plastics related technique links' },
  { path: '/fishing/techniques/soft-plastics', requiredText: '/fishing/techniques/crankbaits', label: 'soft-plastics related crankbaits link' },
  { path: '/fishing/techniques/soft-plastics', requiredText: '/fishing/structure', label: 'soft-plastics structure authority link' },
  { path: '/fishing/techniques/soft-plastics', requiredText: '/fishing/vegetation', label: 'soft-plastics vegetation authority link' },
  { path: '/fishing/techniques/soft-plastics', requiredText: 'Rigging at a glance', label: 'soft-plastics rigging visual section' },
  { path: '/fishing/techniques/soft-plastics', requiredText: '/images/fishing/rigs/texas-rig.svg', label: 'soft-plastics Texas rig image' },
  { path: '/fishing/techniques/soft-plastics', requiredText: '/images/fishing/rigs/carolina-rig.svg', label: 'soft-plastics Carolina rig image' },
  { path: '/fishing/techniques/soft-plastics', requiredText: '/images/fishing/rigs/drop-shot.svg', label: 'soft-plastics drop-shot image' },
  { path: '/fishing/techniques/soft-plastics', requiredText: '/images/fishing/rigs/wacky-rig.svg', label: 'soft-plastics wacky-rig image' },
  { path: '/fishing/structure', requiredText: 'Fishing Structure and Cover in Texas Lakes', label: 'fishing structure authority guide' },
  { path: '/fishing/vegetation', requiredText: 'Fishing Aquatic Vegetation in Texas', label: 'fishing vegetation authority guide' },
  { path: '/fishing/techniques/crankbaits', requiredText: 'How to Fish Crankbaits in Texas', label: 'crankbaits technique detail route' },
  { path: '/fishing/techniques/spinnerbaits', requiredText: 'How to Fish Spinnerbaits in Texas', label: 'spinnerbaits technique detail route' },
  { path: '/fishing/techniques/topwater', requiredText: 'How to Fish Topwater in Texas', label: 'topwater technique detail route' },
  { path: '/fishing/techniques/trolling', requiredText: 'How to Troll for Fish in Texas', label: 'trolling technique detail route' },
  { path: '/fishing/techniques/vertical-jigging', requiredText: 'How to Fish Vertical Jigging in Texas', label: 'vertical-jigging technique detail route' },
  { path: '/fishing/techniques/jigs-and-minnows', requiredText: 'How to Fish Jigs and Minnows in Texas', label: 'jigs-and-minnows technique detail route' },
  { path: '/fishing/techniques/live-bait', requiredText: 'How to Fish Live Bait in Texas', label: 'live-bait technique detail route' },
  { path: '/fishing/techniques/cut-bait', requiredText: 'How to Fish Cut Bait in Texas', label: 'cut-bait technique detail route' },
  { path: '/fishing/techniques/cut-bait', requiredText: 'What Cut Bait Is Legal in Texas?', label: 'cut-bait legal-bait authority content' },
  { path: '/fishing/techniques/cut-bait', requiredText: 'Three Useful Cut-Bait Rig Layouts', label: 'cut-bait rigging authority content' },
  { path: '/fishing/guides/submit', requiredText: 'Submit, claim or correct a Texas fishing-guide listing.', label: 'fishing guide submission child route' },
  { path: '/fishing/reports/submit', requiredText: 'Submit a dated fishing report for verification.', label: 'fishing report submission child route' },
  { path: '/fishing/lakes/o-h-ivie-lake', requiredText: 'O.H. Ivie Lake', label: 'O.H. Ivie complete fishing guide' },
  { path: '/fishing/lakes/lake-travis', requiredText: 'Lake Travis', label: 'Lake Travis complete fishing guide' },
  { path: '/fishing/lakes/lake-whitney', requiredText: 'Lake Whitney', label: 'Lake Whitney complete fishing guide' },
  { path: '/fishing/lakes/lake-tawakoni', requiredText: 'Lake Tawakoni', label: 'Lake Tawakoni complete fishing guide' },
  { path: '/fishing/lakes/falcon-international-reservoir', requiredText: 'Falcon International Reservoir', label: 'Falcon complete fishing guide' },
  { path: '/fishing/lakes/lake-travis/fish', requiredText: 'Lake Travis', label: 'Lake Travis shared fish section' },
  { path: '/fishing/plan?species=largemouth-bass&q=Austin&sort=best', requiredText: 'Lake Travis', label: 'wave-2 Austin largemouth finder' },
  { path: '/guides/citypass-texas', requiredText: 'Is CityPASS® worth it in Texas?', label: 'guide child route body' },
  { path: '/explore/landscapes/hill-country', requiredText: 'The Hill Country is where the Edwards Plateau breaks into rounded hills', label: 'landscape child route body' },
  { path: '/sports/friday-night-lights', requiredText: 'Friday Night Lights, Defined', label: 'sports child route body' },
  { path: '/sports/softball', requiredText: 'Women’s softball in Texas, defined', label: 'Texas women’s softball authority SSR' },
  { path: '/sports/softball/schools', requiredText: 'Every listed Texas UIL softball school and district', label: '2026–27 1,192-school UIL softball directory SSR' },
  // Each newly approved authority profile is tested on the BUILT Worker:
  // dynamic routes must not return 200 with unrelated directory/hub content.
  ...JSON.parse(readFileSync(new URL('../../src/data/softball/published-team-profiles.json', import.meta.url), 'utf8')).pages.map((p) => ({
    path: p.canonicalPath,
    requiredText: p.title,
    label: 'source-reviewed softball team authority SSR: ' + p.slug,
  })),
  { path: '/sports/softball/paris-junior-college', requiredText: 'Paris Junior College Lady Dragons softball', label: 'PJC softball team authority SSR' },
  { path: '/sports/softball/texas-volts', requiredText: 'Texas Volts: professional softball comes home to Round Rock', label: 'professional softball team authority SSR' },
  { path: '/texas-data/county-growth', requiredText: 'Texas county population growth, 2020–', label: 'Texas Data child route body' },
];

// The holiday route is permanent, while each date-specific show must expire from
// SSR assertions on its actual final day. Dates below are midnight AFTER each
// verified event in America/Chicago (November and December = CST).
smokeTargets.push({
  path: '/events/christmas-events',
  requiredText: 'Texas Christmas &amp; Holiday Events',
  label: 'Christmas authority hub renders its actual SSR page',
});
const requireChristmasShowUntil = (deadlineUtc, requiredText, label) => {
  if (Date.now() < Date.parse(deadlineUtc)) {
    smokeTargets.push({ path: '/events/christmas-events', requiredText, label });
  }
};
requireChristmasShowUntil('2026-12-28T06:00:00Z', 'Holiday events and concerts in Texas (2026)', '2026 Christmas performances render before the last run ends');
requireChristmasShowUntil('2026-12-12T06:00:00Z', '33rd Annual Christmas/Kwanzaa Concert', 'Bruton Christmas concert visible through its Dec 11 date');
requireChristmasShowUntil('2026-12-12T06:00:00Z', '0C00653DBA7FA947', 'Exact Dec 11 Bruton Ticketmaster event ID');
requireChristmasShowUntil('2026-12-18T06:00:00Z', '0C00653DB901A616', 'Exact Dec 17 Bruton jazz Ticketmaster event ID');
requireChristmasShowUntil('2026-12-24T06:00:00Z', '0C0064CA0668F4BE', 'Exact Dec 23 Dallas Grand Ol Ticketmaster event ID');
requireChristmasShowUntil('2026-12-21T06:00:00Z', 'etix.com/ticket/v/32639/crighton-theatre', 'Conroe show ticket link visible through final Dec 20 performance');
requireChristmasShowUntil('2026-12-25T06:00:00Z', 'Cirque Musica Holiday Wonderland', 'Cedar Park Christmas Eve Cirque Musica show');
requireChristmasShowUntil('2026-12-21T06:00:00Z', 'A Celtic Christmas by A Taste of Ireland', 'McAllen Dec 20 Christmas show');

const redirectTargets = [
  { path: '/historic-site/fort-leaton-state-historic-site?source=gsc', expectedStatus: 301, expectedPath: '/destination/fort-leaton-state-historic-site', expectedQuery: ['source','gsc'], label: 'historic Fort Leaton alias 301 to real destination' },
  { path: '/state-park/barton-warnock-environmental-educational-center-state-park?source=gsc', expectedStatus: 301, expectedPath: '/destination/big-bend-ranch-state-park', expectedQuery: ['source','gsc'], label: 'Barton Warnock state-park alias maps to eastern park gateway guide' },
  { path: '/destination/barton-warnock-environmental-educational-center-state-park?source=gsc', expectedStatus: 301, expectedPath: '/destination/big-bend-ranch-state-park', expectedQuery: ['source','gsc'], label: 'Barton Warnock destination alias maps to eastern gateway guide' },
  { path: '/article/texas-oil-boom-history-spindletop-permian-basin?source=gsc', expectedStatus: 301, expectedPath: '/article/texas-oil-boom-wichita-falls-west-texas-rigs', expectedQuery: ['source','gsc'], label: 'GSC former Spindletop Permian oil-guide historical alias' },
  { path: '/destination/texas-highway-16-hill-country?source=gsc', expectedStatus: 301, expectedPath: '/article/scenic-drives-in-texas', expectedQuery: ['source','gsc'], label: 'substantive SH16 route-specific authority guide historical GSC alias' },
  { path: '/article/cameron-county-brownsville-harlingen-south-padre-rio-grande?source=gsc', expectedStatus: 301, expectedPath: '/county/cameron', expectedQuery: ['source','gsc'], label: 'historical Cameron County series legacy alias to county authority' },
  { path: '/article/texas-home-insurance-guide?source=gsc', expectedStatus: 301, expectedPath: '/article/texas-homeowners-insurance-guide', expectedQuery: ['source','gsc'], label: 'published homeowner insurance historical GSC alias' },
  { path: '/article/texas-hurricane-preparation-guide?source=gsc', expectedStatus: 301, expectedPath: '/article/texas-hurricane-preparation-homeowners-renters', expectedQuery: ['source','gsc'], label: 'published hurricane preparedness historical GSC alias' },
  { path: '/destination/ray-roberts-lake-isle-du-bois-unit-state-park?source=gsc', expectedStatus: 301, expectedPath: '/destination/ray-roberts-lake-state-park', expectedQuery: ['source','gsc'], label: 'source-verified Ray Roberts unit historical alias' },
  { path: '/state-park/ray-roberts-lake-isle-du-bois-unit-state-park?source=gsc', expectedStatus: 301, expectedPath: '/destination/ray-roberts-lake-state-park', expectedQuery: ['source','gsc'], label: 'source-verified Ray Roberts unit historical alias' },
  { path: '/destination/ray-roberts-lake-johnson-branch-unit-state-park?source=gsc', expectedStatus: 301, expectedPath: '/destination/ray-roberts-lake-state-park', expectedQuery: ['source','gsc'], label: 'source-verified Ray Roberts unit historical alias' },
  { path: '/state-park/ray-roberts-lake-johnson-branch-unit-state-park?source=gsc', expectedStatus: 301, expectedPath: '/destination/ray-roberts-lake-state-park', expectedQuery: ['source','gsc'], label: 'source-verified Ray Roberts unit historical alias' },
  { path: '/news/davy-crockett-texas-alamo-legend?source=gsc', expectedStatus: 301, expectedPath: '/article/davy-crockett-texas-alamo-legend', expectedQuery: ['source','gsc'], label: 'published Crockett historical GSC news alias' },
  { path: '/news/san-antonio-stock-show-rodeo-history-guide?source=gsc', expectedStatus: 301, expectedPath: '/article/san-antonio-stock-show-rodeo-history-guide', expectedQuery: ['source','gsc'], label: 'published San Antonio Stock Show historical GSC alias' },
  { path: '/news/stephen-f-austin-father-of-texas?source=gsc', expectedStatus: 301, expectedPath: '/article/stephen-f-austin-father-of-texas', expectedQuery: ['source','gsc'], label: 'historical GSC editorial alias' },
  { path: '/news/juan-seguin-tejano-texas-revolution?source=gsc', expectedStatus: 301, expectedPath: '/article/juan-seguin-tejano-texas-revolution', expectedQuery: ['source','gsc'], label: 'historical GSC editorial alias' },
  { path: '/news/san-antonio-spurs-texas-basketball-culture?source=gsc', expectedStatus: 301, expectedPath: '/article/san-antonio-spurs-texas-basketball-culture', expectedQuery: ['source','gsc'], label: 'historical GSC editorial alias' },
  { path: '/news/texas-oil-boom-wichita-falls-west-texas-rigs?source=gsc', expectedStatus: 301, expectedPath: '/article/texas-oil-boom-wichita-falls-west-texas-rigs', expectedQuery: ['source','gsc'], label: 'historical GSC editorial alias' },
  { path: '/news/dr-pepper-waco-texas-history?source=gsc', expectedStatus: 301, expectedPath: '/dr-pepper-texas-history', expectedQuery: ['source','gsc'], label: 'historical GSC editorial alias' },
  { path: '/destination/fredericksburg-texas-wineries-things-to-do-guide?source=gsc', expectedStatus: 301, expectedPath: '/article/fredericksburg-texas-wineries-things-to-do-guide', expectedQuery: ['source','gsc'], label: 'historical GSC editorial alias' },
  { path: '/attraction/dr-pepper-museum?source=gsc', expectedStatus: 301, expectedPath: '/destination/dr-pepper-museum-waco', expectedQuery: ['source', 'gsc'], label: 'source-verified GSC historical entity alias' },
  { path: '/destination/dr-pepper-museum?source=gsc', expectedStatus: 301, expectedPath: '/destination/dr-pepper-museum-waco', expectedQuery: ['source', 'gsc'], label: 'source-verified GSC historical entity alias' },
  { path: '/attraction/hill-country-louise-merrick-unit-state-natural-area?source=gsc', expectedStatus: 301, expectedPath: '/destination/hill-country-state-natural-area', expectedQuery: ['source', 'gsc'], label: 'source-verified GSC historical entity alias' },
  { path: '/destination/hill-country-louise-merrick-unit-state-natural-area?source=gsc', expectedStatus: 301, expectedPath: '/destination/hill-country-state-natural-area', expectedQuery: ['source', 'gsc'], label: 'source-verified GSC historical entity alias' },
  { path: '/state-park/indian-lodge-state-park-lodge?source=gsc', expectedStatus: 301, expectedPath: '/destination/indian-lodge', expectedQuery: ['source', 'gsc'], label: 'source-verified GSC historical entity alias' },
  { path: '/destination/indian-lodge-state-park-lodge?source=gsc', expectedStatus: 301, expectedPath: '/destination/indian-lodge', expectedQuery: ['source', 'gsc'], label: 'source-verified GSC historical entity alias' },
  { path: '/destination/seminole-canyon-state-park-historic-site?source=gsc', expectedStatus: 301, expectedPath: '/destination/seminole-canyon-state-park', expectedQuery: ['source', 'gsc'], label: 'source-verified GSC historical entity alias' },
  { path: '/destination/seminole-canyon-state-park-and-historic-site?source=crawlstats', expectedStatus: 301, expectedPath: '/destination/seminole-canyon-state-park', expectedQuery: ['source', 'crawlstats'], label: 'long-form Seminole source cannot remain a separate noindexed public canonical' },
  { path: '/texas-high-school-football-isds/eagle-mountain-saginaw-isd?source=gsc', expectedStatus: 301, expectedPath: '/texas-high-school-football-isds/eagle-mt-saginaw-isd', expectedQuery: ['source', 'gsc'], label: 'November 26 GSC exact equivalent alias' },
  { path: '/destination/bishops-palace-galveston?source=gsc', expectedStatus: 301, expectedPath: '/destination/1892-bishops-palace-galveston', expectedQuery: ['source', 'gsc'], label: 'November 26 GSC exact equivalent alias' },
  { path: '/texas-property-tax-calculator?source=gsc', expectedStatus: 301, expectedPath: '/texas-property-tax-estimator', expectedQuery: ['source', 'gsc'], label: 'November 26 GSC exact equivalent alias' },
  { path: '/state-fair-of-texas?source=gsc', expectedStatus: 301, expectedPath: '/texas-state-fair', expectedQuery: ['source', 'gsc'], label: 'November 26 GSC exact equivalent alias' },
  { path: '/explore/events?source=gsc', expectedStatus: 301, expectedPath: '/events', expectedQuery: ['source', 'gsc'], label: 'November 26 GSC exact equivalent alias' },
  { path: '/event/state-fair-of-texas?source=gsc', expectedStatus: 301, expectedPath: '/texas-state-fair', expectedQuery: ['source', 'gsc'], label: 'historical State Fair event alias to existing guide' },
  { path: '/things-unique-to-texas_/methodology?source=gsc', expectedStatus: 301, expectedPath: '/things-unique-to-texas/methodology', expectedQuery: ['source', 'gsc'], label: 'historical methodology path typo to existing guide' },
  // Preserve incoming dated Carnival links without serving an unverified leaf
  // or tying the canonical destination to the 2027 occurrence.
  { path: '/event/crystal-beach-mardi-gras-chicken-run-2027?source=legacy', expectedStatus: 301, expectedPath: '/events/mardi-gras', expectedQuery: ['source','legacy'], label: 'retired dated Mardi Gras companion' },
  { path: '/event/jefferson-queen-mab-ball-2027?source=legacy', expectedStatus: 301, expectedPath: '/events/mardi-gras', expectedQuery: ['source','legacy'], label: 'retired dated Mardi Gras companion' },
  { path: '/event/beaumont-lagniappe-mardi-gras-soiree-2027?source=legacy', expectedStatus: 301, expectedPath: '/events/mardi-gras', expectedQuery: ['source','legacy'], label: 'retired dated Mardi Gras companion' },
  { path: '/event/livingston-mardi-gras-gumbo-cookoff-2027?source=legacy', expectedStatus: 301, expectedPath: '/events/mardi-gras', expectedQuery: ['source','legacy'], label: 'retired dated Mardi Gras companion' },
  { path: '/destination/choke-canyon-north-shore-unit-state-park?source=gsc', expectedStatus: 301, expectedPath: '/destination/choke-canyon-state-park', expectedQuery: ['source','gsc'], label: 'legacy Choke Canyon North Shore import' },
  { path: '/state-park/caprock-canyons-trailway-estelline-terminal-state-park?source=gsc', expectedStatus: 301, expectedPath: '/destination/caprock-canyons-state-park', expectedQuery: ['source','gsc'], label: 'legacy Estelline Trailway import' },
  {"path": "/historic-site/seminole-canyon-state-park-and-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/seminole-canyon-state-park", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/lipantitlan-state-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/lipantitlan", "expectedQuery": ["source", "gsc"], "label": "verified historic-site alias"},
  {"path": "/historic-site/san-jacinto-monument-state-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/san-jacinto-battleground", "expectedQuery": ["source", "gsc"], "label": "verified monument guide alias"},
  {"path": "/destination/choke-canyon-south-shore-unit-state-park?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/choke-canyon-state-park", "expectedQuery": ["source", "gsc"], "label": "verified park unit alias"},
  {"path": "/state-park/choke-canyon-south-shore-unit-state-park?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/choke-canyon-state-park", "expectedQuery": ["source", "gsc"], "label": "verified park unit alias"},
  {"path": "/historic-site/seminole-canyon-state-park-state-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/seminole-canyon-state-park", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/goliad-state-park-state-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/goliad-state-park", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/goliad-state-park-and-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/goliad-state-park", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/barrington-farm-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/barrington-living-history-farm", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/fanthorp-inn-state-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/fanthorp-inn", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/battleship-texas-state-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/battleship-texas", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/port-isabel-lighthouse-state-park?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/port-isabel-lighthouse", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/port-isabel-lighthouse-state-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/port-isabel-lighthouse", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/monument-hill-kreische-brewery-state-historic-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/monument-hill", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/historic-site/monument-hill-and-kreische-brewery-state-historic-sites?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/monument-hill", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/museum/barrington-farm-site?source=gsc", "expectedStatus": 301, "expectedPath": "/destination/barrington-living-history-farm", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/news/audie-murphy-texas-war-hero-actor?source=gsc", "expectedStatus": 301, "expectedPath": "/article/audie-murphy-texas-war-hero-actor", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/news/fort-worth-stockyards-history-cattle-culture?source=gsc", "expectedStatus": 301, "expectedPath": "/article/fort-worth-stockyards-history-cattle-culture", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/news/mirabeau-b-lamar-president-republic-texas?source=gsc", "expectedStatus": 301, "expectedPath": "/article/mirabeau-b-lamar-president-republic-texas", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/news/blue-bell-ice-cream-brenham-texas-history?source=gsc", "expectedStatus": 301, "expectedPath": "/article/blue-bell-ice-cream-brenham-texas-history", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/news/bucees-texas-road-trip-history?source=gsc", "expectedStatus": 301, "expectedPath": "/article/bucees-texas-road-trip-history", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/news/james-bowie-texas-alamo-life-legend?source=gsc", "expectedStatus": 301, "expectedPath": "/article/james-bowie-texas-alamo-life-legend", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/news/william-barret-travis-alamo-commander?source=gsc", "expectedStatus": 301, "expectedPath": "/article/william-barret-travis-alamo-commander", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},
  {"path": "/news/chester-nimitz-texas-fleet-admiral?source=gsc", "expectedStatus": 301, "expectedPath": "/article/chester-nimitz-texas-fleet-admiral", "expectedQuery": ["source", "gsc"], "label": "historical GSC alias"},

  { path: '/destination/lyndon-b-johnson-state-park-and-historic-site', expectedStatus: 301, expectedPath: '/destination/lyndon-b-johnson-state-park-historic-site', expectQueryPreserved: false, label: 'LBJ State Park broken editorial alias canonical redirect' },
  { path: '/destination/lyndon-b-johnson-state-park-state-historic-site', expectedStatus: 301, expectedPath: '/destination/lyndon-b-johnson-state-park-historic-site', expectQueryPreserved: false, label: 'LBJ State Park secondary historical alias canonical redirect' },
  { path: '/historic-site/lyndon-b-johnson-state-park-state-historic-site', expectedStatus: 301, expectedPath: '/destination/lyndon-b-johnson-state-park-historic-site', expectQueryPreserved: false, label: 'LBJ State Park old historic-site route canonical redirect' },
  {
    path: '/fishing/fishing/techniques/soft-plastics?source=smoke',
    expectedStatus: 301,
    expectedPath: '/fishing/techniques/soft-plastics',
    expectedQuery: ['source', 'smoke'],
    label: 'duplicated fishing technique path normalization',
  },
];

const renderRouteGroups = [...smokeTargets.reduce((groups, target) => {
  const existing = groups.get(target.path);
  if (existing) existing.checks.push(target);
  else groups.set(target.path, { path: target.path, checks: [target] });
  return groups;
}, new Map()).values()];

mkdirSync(artifactDir, { recursive: true });
writeFileSync(logPath, '');

const wranglerExecutable = path.resolve(
  process.platform === 'win32' ? 'node_modules/.bin/wrangler.cmd' : 'node_modules/.bin/wrangler',
);

const child = spawn(
  wranglerExecutable,
  [
    'dev',
    '--config',
    'dist/server/wrangler.json',
    '--local',
    '--ip',
    host,
    '--port',
    String(port),
    // Let the runtime choose an ephemeral inspector socket. Avoid Wrangler's
    // network-interface scan in restricted local runners; no inspector is used.
    '--inspector-port',
    '0',
  ],
  {
    cwd: process.cwd(),
    env: {
      ...process.env,
      CI: 'true',
      NO_COLOR: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
    detached: process.platform !== 'win32',
  },
);

let captured = '';
const capture = (chunk) => {
  const text = chunk.toString();
  captured += text;
  appendFileSync(logPath, text);
  process.stdout.write(text);
};
child.stdout.on('data', capture);
child.stderr.on('data', capture);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function signalChild(signal) {
  if (child.exitCode !== null) return;
  try {
    if (process.platform !== 'win32' && child.pid) process.kill(-child.pid, signal);
    else child.kill(signal);
  } catch {
    child.kill(signal);
  }
}

async function stopChild() {
  if (child.exitCode !== null) return;
  signalChild('SIGTERM');
  await Promise.race([
    new Promise((resolve) => child.once('exit', resolve)),
    sleep(3000),
  ]);
  if (child.exitCode === null) {
    signalChild('SIGKILL');
    await Promise.race([
      new Promise((resolve) => child.once('exit', resolve)),
      sleep(1000),
    ]);
  }
}

const lastStatus = new Map([...renderRouteGroups, ...redirectTargets].map((target) => [target.path, 'not-run']));

function smokeUrl(targetPath, attemptToken) {
  const url = new URL(targetPath, origin);
  url.searchParams.set('built_worker_smoke', `${process.env.GITHUB_SHA || 'local'}-${attemptToken}`);
  return url;
}

const requestHeaders = {
  'cache-control': 'no-cache, no-store, max-age=0',
  pragma: 'no-cache',
  'user-agent': 'TexasDefined-CI-Built-Worker-Smoke/1.0',
};

// Approved, rights-reviewed Mardi Gras photo pages must not quietly remain noindex.
// Keep unapproved event leaves fail-closed; only test positive approvals here.
const licensedMardiGrasPages = new Set([
  '/event/mardi-gras-galveston',
  '/event/cowboy-mardi-gras-bandera',
  '/event/kemah-yachty-gras',
  '/event/mardi-gras-upriver-jefferson',
  '/event/palestine-mardi-gras-parade',
  '/event/oak-cliff-mardi-gras-parade',
]);

async function checkRenderRoute(group, attemptToken, timeoutMs = requestTimeoutMs) {
  try {
    const response = await fetch(smokeUrl(group.path, attemptToken), {
      redirect: 'follow',
      cache: 'no-store',
      headers: requestHeaders,
      signal: AbortSignal.timeout(timeoutMs),
    });
    lastStatus.set(group.path, String(response.status));
    const body = await response.text();

    if (response.status === 200) {
      const missingChecks = group.checks.filter((check) => {
        const requiredText = check.requiredText;
        return !body.includes(requiredText);
      });
      if (missingChecks.length) {
        return `${group.path} returned HTTP 200 without required marker(s): ${missingChecks.map((check) => `${check.label}=${check.requiredText}`).join(', ')}`;
      }
      const b006Evidence = b006OutcomeRenderChecks.get(group.path);
      if (b006Evidence && !b006ExactRenderedLabels(body,b006Evidence)) return group.path+' did not render exact contextual B006 source-pair labels and date';
      // The Bing-only XML must contain the exact evolving Google-staged cohort,
      // not merely the expected example URL. Fail BEFORE deploying any mismatch.
      if (group.path === '/sitemap-bing-football.xml') {
        const policy = JSON.parse(readFileSync('src/data/high-school-football/google-index-eligibility.generated.json', 'utf8'));
        const registry = JSON.parse(readFileSync('docs/football-authority/REGISTRY.json', 'utf8'));
        try {
          assertBingFootballLocations(body,expectedBingFootballLocations(registry,policy));
        } catch (error) {
          return String(error.message || error);
        }
      }
      if (group.path === heldMesquitePtaaPath) {
        const tags = body.match(/<meta\b[^>]*>/gi) || [];
        for (const agent of ['robots', 'googlebot']) {
          const meta = tags.filter((tag) => tag.includes('name="' + agent + '"'));
          if (meta.length !== 1 || !/\bcontent="noindex, follow"/i.test(meta[0])) return 'Mesquite PTAA did not emit exactly one noindex rule for ' + agent;
        }
        if (!/<h1\b[^>]*>Mesquite PTAA football<\/h1>/i.test(body) || !body.includes('3AD2FB_Rvsd3-31.pdf')) {
          return 'Mesquite PTAA status heading or revised UIL source missing';
        }
        const canonical = (body.match(/<link\b[^>]*>/gi) || []).filter((tag) => /\brel="canonical"/i.test(tag));
        if (canonical.length !== 1 || !canonical[0].includes('href="' + heldMesquitePtaaUrl + '"') ||
            /"@type"\s*:\s*"SportsTeam"|verified football milestones|Current alignment/i.test(body)) {
          return 'Mesquite PTAA lost its canonical or exposed active program markup';
        }
      }
      if (group.path === revisedDistrictSixPath) {
        if (body.includes(heldMesquitePtaaPath) || /Mesquite PTAA/i.test(body) ||
            !revisedDistrictSixPrograms.every((program) => body.includes(program))) {
          return 'District 6 did not render the six revised UIL teams without Mesquite PTAA';
        }
      }
      if (licensedMardiGrasPages.has(group.path)) {
        const robotsMetaTags = body.match(/<meta\b[^>]*>/gi) || [];
        const stillNoindex = robotsMetaTags.some((tag) =>
          /\bname\s*=\s*["']robots["']/i.test(tag) && /\bnoindex\b/i.test(tag));
        if (stillNoindex) return `${group.path} has licensed location-accurate imagery but still emits meta robots noindex`;
      }
      return '';
    }

    // Capture a bounded server-rendered failure body for diagnosing real lake route 500s.
    // Never log cookies, authorization headers, query credentials or entire HTML documents.
    if (response.status >= 500) {
      const preview = body.slice(0, 1800).replace(/[\r\n\t]+/g, " ");
      appendFileSync(logPath, `[smoke:ssr-error] ${group.path} HTTP ${response.status}: ${preview}\n`);
      process.stdout.write(`[smoke:ssr-error] ${group.path}: ${preview}\n`);
    }
    return `${group.path} returned HTTP ${response.status}`;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    lastStatus.set(group.path, 'network-error');
    return `${group.path} failed: ${detail}`;
  }
}

async function checkRedirectTarget(target, attemptToken) {
  try {
    const url = smokeUrl(target.path, attemptToken);
    const response = await fetch(url, {
      redirect: 'manual',
      cache: 'no-store',
      headers: requestHeaders,
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
    lastStatus.set(target.path, String(response.status));
    const location = response.headers.get('location');
    const redirectedUrl = location ? new URL(location, url) : null;
    const queryMatches = target.expectQueryPreserved === false || (redirectedUrl?.searchParams.get(target.expectedQuery[0]) === target.expectedQuery[1]
      && Boolean(redirectedUrl?.searchParams.get('built_worker_smoke')));

    if (response.status === target.expectedStatus && redirectedUrl?.pathname === target.expectedPath && queryMatches) return '';

    return `${target.label} (${target.path}) expected HTTP ${target.expectedStatus} -> ${target.expectedPath} with query preserved; got HTTP ${response.status} -> ${location || 'no location'}`;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    lastStatus.set(target.path, 'network-error');
    return `${target.label} (${target.path}) failed: ${detail}`;
  }
}

// The same real Worker must 404 historical router-template strings before SSR,
// including encoded values that previously produced a 307 -> 404 chain.
const forbiddenTemplateRoutes = [
  { path: '/property-tax/taxing-unit/$unit', label: 'literal taxing unit router template remains direct 404' },
  { path: '/explore/casinos/$slug', label: 'unsubstituted casino route' },
  { path: '/explore/near/$metro/$collection', label: 'unsubstituted proximity route' },
  { path: '/explore/painted-churches_/guides_/$slug', label: 'legacy guide template must not become undefined' },
  { path: '/events/%2524collection', label: 'double-escaped event template' },
];

// TPWD confirms these legacy imports are not visitor-ready and do not have
// an independently approved published authority page. No 301-to-404 chain.
const unavailableHistoricalParkRoutes = [
  { path: '/state-park/fairfield-lake-state-park?source=gsc', label: 'Fairfield closed state-park import direct HTTP 404' },
  { path: '/state-park/wyler-aerial-tramway-state-park?source=gsc', label: 'Wyler suspended tramway import direct HTTP 404' },
  { path: '/attraction/chinati-mountains-state-natural-area?source=gsc', label: 'Chinati not-open attraction import direct HTTP 404' },
];

// Do not accept a generic 200/hub for an unapproved or invented UIL team.
// The built Worker must return a real HTTP 404, even before any profiles are live.
const forbiddenSoftballRoute = { path: '/sports/softball/never-an-approved-uil-school-ci', label: 'Unapproved UIL school must be a 404' };
async function checkForbiddenSoftballRoute(target, attemptToken) {
  try {
    const response = await fetch(smokeUrl(target.path, attemptToken), {
      redirect: 'manual', cache: 'no-store', headers: requestHeaders,
      signal: AbortSignal.timeout(requestTimeoutMs),
    });
    lastStatus.set(target.path, String(response.status));
    if (response.status === 404) return '';
    return target.label + ': expected true HTTP 404 but received ' + response.status;
  } catch(error) {
    const detail = error instanceof Error ? error.message : String(error);
    return target.label + ': fetch failed: ' + detail;
  }
}

async function verifyWithRetries(target, checker, label, maxAttempts = targetAttempts) {
  let failure = '';

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (child.exitCode !== null) return `Wrangler dev exited during ${label} verification (exit ${child.exitCode}).`;

    failure = await checker(target, `${label.replaceAll(' ', '-')}-${attempt}`);
    if (!failure) {
      if (attempt > 1) console.log(`${label} passed on retry ${attempt}/${maxAttempts}.`);
      return '';
    }

    if (attempt < maxAttempts) {
      console.log(`${label} attempt ${attempt}/${maxAttempts} failed: ${failure}. Retrying.`);
      await sleep(retryDelayMs);
    }
  }

  return failure;
}

async function waitForWranglerReady() {
  const startedAt = Date.now();
  const pollMs = Math.min(250, Math.max(50, retryDelayMs || 100));

  while (Date.now() - startedAt < startupTimeoutMs) {
    if (child.exitCode !== null) return `Wrangler dev exited before signaling readiness (exit ${child.exitCode}).`;
    if (captured.includes(wranglerReadyMarker)) {
      console.log(`Wrangler local runtime signaled readiness after ${Date.now() - startedAt}ms.`);
      return '';
    }
    await sleep(pollMs);
  }

  return `Wrangler dev did not signal ${wranglerReadyMarker} within ${startupTimeoutMs}ms.`;
}

async function warmBuiltWorker() {
  const warmupGroup = renderRouteGroups.find((group) => group.path === '/guides/citypass-texas') || renderRouteGroups[0];
  if (!warmupGroup) return;

  const failure = await checkRenderRoute(warmupGroup, 'warmup', warmupTimeoutMs);
  if (!failure) {
    console.log(`Built Worker warmup completed on ${warmupGroup.path}.`);
    return;
  }

  if (child.exitCode !== null) throw new Error(`Wrangler dev exited during warmup (exit ${child.exitCode}).`);
  console.log(`Built Worker warmup did not complete cleanly: ${failure}. Continuing to protected route assertions with retries.`);
  await sleep(retryDelayMs);
}

try {
  const failures = [];
  const readinessFailure = await waitForWranglerReady();

  if (readinessFailure) {
    failures.push(readinessFailure);
  } else {
    // Wrangler process readiness and SSR correctness are separate concerns. Warm one
    // deterministic route first so the homepage is never the cold-start readiness probe.
    await sleep(250);
    await warmBuiltWorker();

    for (const group of renderRouteGroups) {
      const label = `render route ${group.path}`;
      const isCounty = group.path === '/county/gillespie' || group.path === '/county/blanco';
      const timeoutMs = isCounty ? countyTimeoutMs : group.path === '/' ? homepageTimeoutMs : requestTimeoutMs;
      const failure = await verifyWithRetries(
        group,
        (target, attemptToken) => checkRenderRoute(target, attemptToken, timeoutMs),
        label,
        isCounty ? 1 : targetAttempts,
      );
      if (failure) failures.push(failure);
      else console.log(`[route] verified (200): ${group.path} (${group.checks.length} marker check${group.checks.length === 1 ? '' : 's'})`);
    }

    {
      const failure = await verifyWithRetries(forbiddenSoftballRoute, checkForbiddenSoftballRoute, 'unapproved softball team 404');
      if (failure) failures.push(failure);
      else console.log('[route] verified (404): '+forbiddenSoftballRoute.path+' (never publish invented UIL schools)');
    }

    for (const target of forbiddenTemplateRoutes) {
      const failure = await verifyWithRetries(target, checkForbiddenSoftballRoute, 'invalid template URL 404', 1);
      if (failure) failures.push(failure);
      else console.log('[route] verified direct HTTP 404: ' + target.path);
    }

    for (const target of unavailableHistoricalParkRoutes) {
      const failure = await verifyWithRetries(target, checkForbiddenSoftballRoute, 'closed historic import HTTP 404', 1);
      if (failure) failures.push(failure);
      else console.log('[route] verified direct HTTP 404 (no broken redirect): ' + target.path);
    }

    for (const target of redirectTargets) {
      const label = `redirect route ${target.path}`;
      const failure = await verifyWithRetries(target, checkRedirectTarget, label);
      if (failure) failures.push(failure);
      else console.log(`[redirect] verified (${target.expectedStatus}): ${target.path} -> ${target.expectedPath}`);
    }
  }

  if (!failures.length) {
    console.log(`Built Worker SSR smoke passed: ${renderRouteGroups.length} unique render route(s), ${smokeTargets.length} marker check(s), and ${redirectTargets.length} redirect target(s) passed.`);
    if (summaryPath) appendFileSync(summaryPath, `| ✅ pass | Built Worker SSR smoke | ${renderRouteGroups.length} render routes / ${smokeTargets.length} marker checks + ${redirectTargets.length} redirect target(s) | process-ready signal + warmup + per-route retries: ${targetAttempts} |\n`);
  } else {
    const failure = failures.join('; ');
    const statuses = [...renderRouteGroups, ...redirectTargets].map((target) => `${target.path}=${lastStatus.get(target.path)}`).join(', ');
    if (summaryPath) appendFileSync(summaryPath, `| ❌ FAIL | Built Worker SSR smoke | ${statuses} | predeploy local runtime |\n`);
    console.error(`::error title=Built Worker SSR smoke failed::${failure}`);
    if (captured.trim()) {
      const tail = captured.trim().split('\n').slice(-120).join('\n');
      console.error('Wrangler local-runtime tail:');
      console.error(tail);
    }
    process.exitCode = 1;
  }
} finally {
  await stopChild();
}
