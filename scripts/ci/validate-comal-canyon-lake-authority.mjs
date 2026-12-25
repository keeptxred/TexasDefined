import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(file, 'utf8');
const teamFile = read('src/data/high-school-football/program-editorial-comal-canyon-lake.ts');
const match = teamFile.match(/const CANYON_LAKE: FootballProgramEditorial = ([\s\S]*?);\s*export function getCanyonLakeFootballEditorial/);
assert.ok(match, 'Canyon Lake sourced editorial must remain a single static typed object');
const team = JSON.parse(match[1]);
const identity = read('src/data/high-school-football/school-identities.ts');
const server = read('src/data/high-school-football/football-program-profile.server.ts');
const ui = read('src/routes/texas-high-school-football-teams_.$slug.lazy.tsx');
const seo = read('src/routes/texas-high-school-football-teams_.$slug.tsx');
const watch = JSON.parse(read('docs/football-authority/official-source-watch.json'));
const productionWorkflow = read('.github/workflows/deploy-production.yml');
const refreshWorkflow = read('.github/workflows/refresh-canyon-lake-football.yml');
assert.ok(refreshWorkflow.includes("cron: '37 17 * * 6'"),'Saturday next-day research year round');
assert.ok(refreshWorkflow.includes("cron: '37 17 * 8-12 0-5'"),'Daily next-day lookups during the football season');
assert.ok(refreshWorkflow.includes('workflow_dispatch:'));
assert.ok(refreshWorkflow.includes('node scripts/data/research-canyon-lake-weekly.mjs --research'));
assert.ok(refreshWorkflow.includes('node --test scripts/data/research-canyon-lake-weekly.test.mjs'));
assert.ok(refreshWorkflow.includes("gh issue create --repo"),'Postgame research must provide reviewable evidence');
assert.ok(!refreshWorkflow.includes('CANYON_LAKE_SCORE_PRIMARY_URL'),'Next-day research must not require paid feeds');
assert.ok(!refreshWorkflow.includes('--refresh'),'Next-day research must not automatically import or publish scores');
assert.ok(!refreshWorkflow.includes('gh pr create'),'No scheduled score publication');
assert.ok(!refreshWorkflow.includes('pull-requests: write'),'Research needs issue write access only');
const researchProgram = read('scripts/data/research-canyon-lake-weekly.mjs');
assert.ok(researchProgram.includes("publishingAllowedFromResearch:false"),'Lookup evidence never becomes an unverified publication');
assert.ok(researchProgram.includes("districtOfficialRank:null"),'Do not imply a certified standing from one team ledger');
assert.ok(researchProgram.includes("MaxPreps District 13 standings"),'Research links to published standings references');
assert.ok(researchProgram.includes("NEWS_LIMIT=24"),'Research discovery stays bounded');
assert.ok(researchProgram.includes("RSS headline/link/date discovery"),'Use public RSS metadata, not continuous score scraping');
assert.ok(researchProgram.includes("postGameSearchQueries(team,today)"),'Search each overdue opponent separately');
assert.ok(researchProgram.includes("reportedScoreHints(articles,season.due)"),'Show actual reported headline scores only as unverified lookup leads');
assert.ok(productionWorkflow.includes('https://texasdefined.com/texas-high-school-football-teams/comal-canyon-lake'), 'Production release must purge Canyon Lake HTML so newly verified scores appear without stale CDN markup');

assert.equal(team.slug, 'comal-canyon-lake');
assert.match(team.intro, /Pleasanton|2026/);
assert.match(team.seo.title, /Canyon Lake Hawks Football/);
assert.equal(team.coach.name, 'Sam Parker');
assert.ok(team.coach.sourceUrl.startsWith('https://'));
assert.match(identity, /slug: 'comal-canyon-lake', mascot: 'Hawks',[\s\S]{0,160}colors: 'Green and Gold'/);
assert.match(identity, /colorsSourceUrl: 'https:\/\/clhs\.comalisd\.org\/apps\/pages\/alma_mater'/);

assert.ok(server.includes("import { getCanyonLakeFootballEditorial } from './program-editorial-comal-canyon-lake'"));
assert.ok(server.includes("const baseEditorial = loneStarEditorial ?? getCanyonLakeFootballEditorial(canonicalSlug) ??"), 'School overlay must take precedence over Batch011');
assert.match(ui, /'comal-canyon-lake', \/\/ Original source-attributed/);
assert.match(ui, /canyonLake=\{slug === 'comal-canyon-lake'\}/);
const originalHero = read('public/images/high-school-football/comal-canyon-lake-2026.svg');
assert.match(originalHero, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
assert.match(originalHero, /<title id="t">Original Hill Country football field illustration<\/title>/);
assert.ok(ui.includes('src="/images/high-school-football/comal-canyon-lake-2026.svg"'), 'Show original owned Hill Country field artwork, not an unlicensed school photo');
assert.ok(ui.includes("background: 'linear-gradient(90deg, rgba(11,31,24,.95)"), 'Dark gradient protects text legibility over the field artwork');
assert.ok(!/<image\b/i.test(originalHero), 'Original art must not hotlink unlicensed external image resources');
assert.ok(ui.includes("suppressCommercialOffers={slug === 'comal-canyon-lake' || slug === 'aubrey'}"), 'Canyon Lake and Aubrey visitor-first guides suppress in-panel promotions');
const gameNightGuide = read('src/components/sports/FootballGameNightGuide.tsx');
assert.ok(gameNightGuide.includes('!suppressCommercialOffers && <FootballFanOffers'));
assert.ok(gameNightGuide.includes("slug !== 'aubrey' && !suppressCommercialOffers"));
assert.match(ui, /id="canyon-lake-playoff-guide"/);
assert.match(ui, /\{districtPath && <Link to=\{districtPath\}/);
assert.match(ui, /slug !== 'frisco-lone-star' && slug !== 'comal-canyon-lake' && slug !== 'aubrey' && <FootballMonetizationSlot/);
assert.match(ui, /slug !== 'frisco-lone-star' && slug !== 'comal-canyon-lake' && slug !== 'aubrey' && sponsorPlacement/);
assert.match(ui, /\(slug === 'frisco-lone-star' \|\| slug === 'comal-canyon-lake'\)/);
assert.match(seo, /canonicalLink\(texasDefinedBrand, canonicalPath\)/);

const games = team.season.games;
const areaFinal = games.find(g=>g.date==='2026-11-20');
const hasAreaFinal = Boolean(areaFinal?.result);
const regional = games.find(g=>g.date==='2026-11-27');
assert.equal(games.length, 12, 'Eleven dated games through the area round and the sourced regional semifinal');
assert.deepEqual(regional,{date:'2026-11-27',opponent:'Comal Davenport',site:'Neutral',kickoff:'3:00 PM'},'Listed semifinal must not acquire a guessed result');
assert.ok(hasAreaFinal,'Regional semifinal follows the independently confirmed area win');
const done = games.filter(g => g.result);
const wins = done.filter(g => g.result.startsWith('W '));
const losses = done.filter(g => g.result.startsWith('L '));
const districtGames = done.filter(g => g.district);
assert.equal(done.length, hasAreaFinal ? 11 : 10);
assert.equal(wins.length, 8 + (hasAreaFinal && areaFinal.result.startsWith('W ') ? 1 : 0));
assert.equal(losses.length, 2 + (hasAreaFinal && areaFinal.result.startsWith('L ') ? 1 : 0));
assert.equal(districtGames.length, 7);
assert.equal(districtGames.filter(g => g.result.startsWith('W ')).length, 6);
assert.equal(districtGames.filter(g => g.result.startsWith('L ')).length, 1);
assert.match(team.season.record, new RegExp(wins.length+'–'+losses.length+' overall · 6–1 district'));
assert.match(team.season.recordLabel, hasAreaFinal ? /through November 20, 2026/ : /through Nov\. 13/);
assert.ok(team.season.verifiedAt >= '2026-11-19');
if(hasAreaFinal){
  assert.match(team.season.sourceLabel,/San Antonio Express-News and Dave Campbell's Texas Football/);
  assert.equal(areaFinal.result,'W 33–26');
  assert.equal(team.season.verifiedAt,'2026-11-21');
  assert.match(team.season.sourceLabel,/Port Lavaca Calhoun/);
  assert.match(team.intro,/independently corroborated final/);
  assert.match(team.faq[2].answer,/Comal Davenport/);
  // The underlying authored November 21 snapshot remains intact; the separately reviewed final is now explicitly in the overlay.
  assert.match(team.faq[2].answer,/58–21.*November 27.*9–3/);
  assert.match(team.intro,/2026.*9–3.*21–58.*November 27/);
}else{
  assert.equal(team.season.verifiedAt,'2026-11-19');
  assert.match(team.season.sourceLabel,/schedule updated Nov\. 19, 2026 at 15:58 UTC/);
  assert.match(team.season.sourceLabel,/Nov\. 20 Calhoun is scheduled, not final/);
}
assert.ok(games.every((g,i) => i === 0 || g.date > games[i-1].date), 'Games must be in strict ascending date order');
assert.ok(games.every((g) => /^2026-\d\d-\d\d$/.test(g.date)));
assert.ok(done.every(g => /^(W|L) \d+–\d+$/.test(g.result)));
assert.equal(games.find(g=>g.date === '2026-11-13')?.result, 'W 49–28');
assert.deepEqual(done.slice(0, 10).map(g => [g.date, g.result]), [
  ['2026-09-04', 'L 21–35'],
  ['2026-09-11', 'W 54–18'],
  ['2026-09-24', 'L 41–56'],
  ['2026-10-02', 'W 70–35'],
  ['2026-10-09', 'W 55–7'],
  ['2026-10-15', 'W 70–6'],
  ['2026-10-23', 'W 50–32'],
  ['2026-10-30', 'W 53–50'],
  ['2026-11-06', 'W 50–40'],
  ['2026-11-13', 'W 49–28'],
], 'Every score must match the November 19 MaxPreps schedule, not just aggregate W–L totals');
const next = areaFinal;
assert.equal(next.date, '2026-11-20');
assert.equal(next.opponent, 'Port Lavaca Calhoun');
assert.ok(!next.result || /^(W|L) \d+–\d+$/.test(next.result), 'Area-round result must remain pending or a well-formed independently confirmed final');
assert.equal(next.site, 'Neutral');
assert.match(team.venue.note, /Leopard Stadium, 805 S\. Vail St\./);
assert.equal(next.kickoff, '7:00 PM');
assert.ok(team.season.sourceUrl.startsWith('https://'));
assert.ok(team.season.latestResultSourceUrl.startsWith('https://'));
assert.ok(team.schedule.ticketUrl.startsWith('https://clhs.comalisd.org/'));
assert.equal(team.milestones.filter(m=>m.sourceUrl.startsWith('https://')).length, team.milestones.length);
const districtTitle = team.milestones.find(m => m.title === 'Canyon Lake shares the 2026 District 13-4A-I title');
assert.equal(districtTitle?.sourceUrl, 'https://www.expressnews.com/sports/high-school/article/johnson-finishes-no-1-express-news-football-22519633.php', 'Reported district title must retain dated regional reporting');
assert.match(districtTitle.body, /Kerrville Tivy.+share|share.+Kerrville Tivy/, 'Record a shared, not sole, district title');
assert.match(team.overview.join(' '), /tiebreak.+should not be inferred/, 'Never invent an official district playoff seed from W–L alone');
assert.ok(team.overview.length >= 6 && team.faq.length >= 6, 'Substantial original school-specific reporting and useful answers');
assert.match(team.overview.join(' '), /153 Canyon Lake points and 122 allowed/);
if(!hasAreaFinal)assert.match(team.overview.join(' '), /513 points for and 307 against/);
else assert.ok(team.overview.join(' ').includes('points for and '), 'Updated current season points must be present');
assert.ok(team.overview.join(' ').includes('Jace Wheeler'), 'Individually sourced current postseason reporting');
assert.ok(team.overview.join(' ').includes('Isaac Torres'));
assert.equal(team.milestones.find(m => m.date === 'November 13, 2026')?.sourceUrl, 'https://www.maxpreps.com/news/TOkQpDr5-k2iOV6evghkzQ/football-recap-canyon-lakes-victory-on-friday-extends-winning-streak-to-seven.htm');
assert.match(team.overview.join(' '), /recap published November 19/);
assert.ok(!/MaxPreps' November 16 recap|MaxPreps' Nov\. 16 game recap|November 16, 2026 report of Nov\. 13/.test(teamFile), 'Do not revert to the erroneous recap publication date');
const scorePairs = done.map((game) => game.result.slice(2).split('–').map(Number));
assert.ok(scorePairs.every(([forPts, againstPts]) => Number.isFinite(forPts) && Number.isFinite(againstPts)), 'Valid point totals');
const actualFor = scorePairs.reduce((sum, [forPts]) => sum + forPts, 0);
const actualAgainst = scorePairs.reduce((sum, [, againstPts]) => sum + againstPts, 0);
assert.ok(team.overview.join(' ').includes(actualFor+' points for and '+actualAgainst+' against'),
  'Published cumulative scoring analysis must reconcile with every completed final');
assert.equal(actualFor,513+(hasAreaFinal?Number(next.result.slice(2).split('–')[0]):0));
assert.equal(actualAgainst,307+(hasAreaFinal?Number(next.result.slice(2).split('–')[1]):0));
const areaMilestone=team.milestones.find(m=>m.date.startsWith('November 20'));
assert.ok(areaMilestone?.sourceUrl?.startsWith('https://'));
if(!hasAreaFinal)assert.equal(areaMilestone.sourceUrl,'https://www.lgisd.net/o/lhs/article/3260936');
else assert.equal(areaMilestone.sourceUrl,team.season.latestResultSourceUrl);
assert.ok(team.venue.note.includes('805 S. Vail St.'), 'First-party host stadium address');
assert.ok(team.venue.note.includes('online-only tickets and clear bags'), 'Host-specific ticket and clear-bag policy');
assert.ok(ui.includes('href="https://www.lgisd.net/o/lhs/article/3260936"'), 'Link exact official playoff event ticket notice');
assert.ok(ui.includes("nextListedFixture.kickoff ?"), 'Show verified upcoming kickoff in the primary summary card');
assert.ok(ui.includes("eventTicketNoticeUrl={slug === 'comal-canyon-lake' && nextListedFixture?.date === '2026-11-20'"), 'Show ticket action only while the November 20 fixture is still upcoming');
assert.ok(ui.indexOf('Nov. 20 playoff host notice & ticket link') < ui.indexOf('Other Canyon Lake home-game tickets'), 'Playoff host ticket notice must appear before unrelated home tickets');
const gameGuide = read('src/components/sports/FootballGameNightGuide.tsx');
assert.ok(gameGuide.includes('Nov. 20 playoff tickets · host notice'), 'Game-night primary action must link to the host, not home game tickets');
assert.ok(gameGuide.includes('ticketUrl && !hostTicketUrl'), 'Suppress home-ticket button while the playoff host ticket link is active');
assert.ok(gameGuide.includes("schoolScheduleUrl && slug !== 'comal-canyon-lake'"), 'Avoid unverified direct Rank One redirect; send readers through school athletics');
assert.ok(ui.includes('href="https://www.lagrangeleopardsathletics.com/facilities"'), 'Link exact host stadium facilities and bag policy');
assert.ok(!/156 Canyon Lake points/.test(teamFile));
const f = watch.sources.filter(s=>s.slug === 'comal-canyon-lake');
assert.equal(f.length,1,'Exactly one Comal Canyon Lake official-source monitor, not duplicated workflows');
assert.equal(f[0].reviewAfter,'2026-11-28', 'Post-playoff review must be scheduled immediately');
assert.ok(ui.includes("nextListedFixture?.date === '2026-11-27' && nextListedFixture.opponent === 'Comal Davenport' ? 'Warrior Coliseum, San Antonio'"),'Use the venue associated with the dated semifinal, not the prior round');
assert.ok(!ui.includes("{slug === 'comal-canyon-lake' ? ' · Leopard Stadium, La Grange' : ''}"),'Never reuse the November 20 venue for later games');
const regionalReview=JSON.parse(read('src/data/high-school-football/football-manually-verified-finals-2026.snapshot.json')).verifiedFinals.filter(r=>r.slug===team.slug&&r.date===regional.date);
assert.equal(regionalReview.length,1,'Exactly one independently reviewed regional final');
const final=regionalReview[0];
assert.deepEqual([final.opponent,final.pointsFor,final.pointsAgainst,final.verifiedAt,final.verificationMethod],['Comal Davenport',21,58,'2026-12-24','manual-editorial-review']);
assert.equal(final.primarySourceUrl,'https://www.expressnews.com/sports/high-school/article/football-playoffs-davenport-canyon-lake-score-22552744.php');
assert.equal(final.secondarySourceUrl,'https://www.maxpreps.com/tournament/T9IzeuJN60OqN3mH1cM0qw/JKMjB4e-2kmUYUBjwilOkA/football-26/2026-uil-texas-football-state-championships-2026-football-conference-4a-d1.htm');
assert.equal(team.milestones.find(m=>m.title==='Regional semifinal: Davenport rematch').sourceUrl,final.primarySourceUrl);
assert.match(team.faq[2].answer,/58–21.*Warrior Coliseum.*November 27.*9–3/);
assert.deepEqual([actualFor+final.pointsFor,actualAgainst+final.pointsAgainst,wins.length,losses.length+1],[567,391,9,3],'Verified postseason final extends original eleven-game historical totals');
assert.ok(!/regional semifinal.{0,100}(?:scheduled|listed for)|next playoff game/i.test(team.intro+' '+team.faq[2].answer),'No outdated trip-planning claim');
console.log('PASS: Canyon Lake Hawks authority contract, records, score math, coach, colors, original graphic, SEO and source watch');
