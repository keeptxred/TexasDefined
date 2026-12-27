import { getB039ListedActivityNote } from '@/data/high-school-football/b039-held-football-status';
import { createLazyFileRoute, Link } from '@tanstack/react-router';

import { Container } from '@/components/layout/Container';
import { FootballFanOffers } from '@/components/sports/FootballFanOffers';
import { FootballMonetizationSlot } from '@/components/sports/FootballMonetizationSlot';
import { SponsoredSportsPlacement } from '@/components/sports/SponsoredSportsPlacement';
import { District16Coverage } from '@/components/sports/District16Coverage';
import { District6Guide } from '@/components/sports/District6Guide';
import { District9Guide } from '@/components/sports/District9Guide';
import { district9DisplayName } from '@/data/high-school-football/district9-display-names';
import { DISTRICT_5_SCHEDULE_URL, DISTRICT_5_STANDINGS_URL } from '@/data/high-school-football/football-district5-2026';
import { DISTRICT_11_VERIFIED_AT, DISTRICT_11_STANDINGS_URL, DISTRICT_11_PLAYOFF_SOURCE } from '@/data/high-school-football/football-district11-2026';
import {
  DISTRICT_21_FBISD_CALENDAR_URL, DISTRICT_21_OVERALL_SNAPSHOT,
  DISTRICT_21_SCHEDULE_URL, DISTRICT_21_STANDINGS_URL, DISTRICT_21_STRAKE_SCHEDULE_URL,
  DISTRICT_21_STANDINGS_AS_OF, DISTRICT_21_VERIFIED_AT,
} from '@/data/high-school-football/football-district21-2026';
import { getDistrictFootballGames, getSourcedDistrictRecords, KATY_2026_SCHEDULE_SOURCE, type DistrictFootballGame } from '@/data/high-school-football/football-district-game-week';
import {
  UIL_FOOTBALL_ENROLLMENT_BANDS_SOURCE,
  uilFootballConferenceBand,
  uilFootballEnrollmentBand,
  uilEnrollmentFallsWithinBand,
} from '@/data/high-school-football/enrollment-bands';

export const Route = createLazyFileRoute('/texas-high-school-football-districts/$slug')({ component: Page });

function Page() {
  const district = Route.useLoaderData();
  const divisionRoman = district.division ? (district.division === 1 ? 'I' : 'II') : null;
  const districtTitle = divisionRoman
    ? `District ${district.district}-${district.classification} Division ${divisionRoman} Football`
    : `District ${district.district}-${district.classification} Football`;
  const katyPilot = district.slug === '6a-district-22';
  const district5Pilot = district.slug === '6a-district-5';
  const district21Pilot = district.slug === '6a-district-21';
  const district11Pilot = district.slug === '4a-division-i-district-11';
  const district16Pilot = district.slug === '6a-district-16';
  const district6Pilot = district.slug === '6a-district-6';
  const district9Pilot = district.slug === '6a-district-9';
  // District 6 intentionally excludes the shared results feed while standings / W-L automation is paused.
  const games = district6Pilot ? [] : getDistrictFootballGames(district.slug, district.classification, district.district);
  // Fully sourced 2026 district ledgers must actually be visible on the hub,
  // not silently clipped to an October-era 16-game teaser. Generic districts
  // retain the compact recent-results preview until their full ledger exists.
  const fullVerifiedLedger = katyPilot || district5Pilot || district21Pilot || district11Pilot;
  const recentFinals = games.filter((game) => game.status === 'final').reverse().slice(0, fullVerifiedLedger ? games.length : 8);
  const todayParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const todayPart = (type: 'year' | 'month' | 'day') => todayParts.find((part) => part.type === type)?.value ?? '';
  const todayTexas = `${todayPart('year')}-${todayPart('month')}-${todayPart('day')}`;
  const pastUnverifiedGames = games.filter((game) => game.status === 'scheduled' && game.date < todayTexas);
  const pendingGames = games.filter((game) => game.status === 'scheduled' && game.date >= todayTexas).slice(0, 16);
  const reportedDistrictRecords = (katyPilot || district5Pilot || district21Pilot || district11Pilot) ? getSourcedDistrictRecords(games, district.programs) : [];
  if (district21Pilot) reportedDistrictRecords.sort((a, b) => b.won - a.won || a.lost - b.lost || a.schoolName.localeCompare(b.schoolName));
  const lastReportedFinal = games.filter((game) => game.status === 'final').at(-1)?.date;
  const latestDistrict11SourceCheck = district11Pilot ? games.map((game) => game.verifiedAt).sort().at(-1) : undefined;
  const shortLabel = `${district.classification}${divisionRoman ? ` Division ${divisionRoman}` : ''} District ${district.district}`;
  const enrollmentBand = uilFootballEnrollmentBand(district.classification, district.division);
  const conferenceBand = uilFootballConferenceBand(district.classification);
  const placementExceptionPrograms = enrollmentBand ? district.programs.filter(program => uilEnrollmentFallsWithinBand(program.uilEnrollment, enrollmentBand) === false) : [];
  const reportedEnrollments = district.programs.map((program) => program.uilEnrollment);
  const enrollmentLow = Math.min(...reportedEnrollments);
  const enrollmentHigh = Math.max(...reportedEnrollments);
  const teamLine = district.programs.map((program) => district9Pilot ? district9DisplayName(program.schoolName) : program.schoolName).join(' • ');
  const formatEnrollment = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 1 });

  return <Container className="pb-16 pt-12 sm:pb-24 sm:pt-16">
    <article className="mx-auto max-w-6xl" data-football-district-hub="v2">
      <nav aria-label="Breadcrumb" className="border-b border-border pb-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">
        <Link to="/">Front page</Link><span className="mx-2">/</span>
        <Link to="/sports">Texas Sports</Link><span className="mx-2">/</span>
        <a href={district.classification === "6A" ? "/texas-high-school-football-districts#uil-6a-districts" : "/texas-high-school-football-districts"}>{district.classification === "6A" ? "All UIL 6A football districts" : "Football districts"}</a><span className="mx-2">/</span>
        <span aria-current="page">{shortLabel}</span>
      </nav>

      <header className="grid gap-8 border-b border-border py-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
        <div>
          <p className="eyebrow text-primary">2026–28 UIL football alignment</p>
          <h1 className="mt-3 max-w-5xl font-display text-5xl leading-[0.96] sm:text-7xl">{katyPilot ? `Katy ISD ${districtTitle}` : districtTitle}</h1>
          <p className="mt-6 max-w-4xl text-lg leading-8 text-foreground">{teamLine}</p>
          <p className="mt-2 max-w-4xl text-sm leading-7 text-muted-foreground">{district9Pilot ? 'Region II District 9: eight UIL teams across Garland and Wylie ISDs, official stadium and ticket sources, current UIL alignment and postseason rules. Automated results and W/L coverage are paused.' : district6Pilot ? 'Eight UIL teams in Region I District 6. Read the complete, source-attributed 28-game 2026 District 6 varsity schedule archive, original enrollment comparisons, five official ticket offices and the UIL playoff path. No automated scores or standings.' : district21Pilot ? 'Fort Bend ISD and Strake Jesuit: 2026 source-checked district records, results, future matchups and playoff qualification context. Records are not UIL-certified seeds.' : district11Pilot ? 'Region III · 2026 varsity district results, all seven schools, the full 21-game schedule and the Division I playoff qualification path. Reported W–L records are not UIL-certified seeds.' : '2026–28 UIL member schools, sourced 2026 game coverage where available, score-verification guidance and playoff context. No certified standings, fabricated scores or projected playoff seeds.'}</p>
        </div>
        <dl className="border-y border-border py-3 text-sm lg:border-y-0 lg:border-l lg:pl-6" aria-label="District summary">
          <Fact label={district.slug === '1a-division-ii-district-16' ? 'Linked school profiles' : 'Teams'} value={String(district.programCount)} />
          {district.slug === '1a-division-ii-district-16' && <Fact label="UIL-listed schools" value="4" />}
          <Fact label="Classification" value={district.classification} />
          <Fact label="Division" value={divisionRoman ? `Division ${divisionRoman}` : '6A postseason split'} />
          <Fact label="UIL district" value={String(district.district)} />
          <Fact label="Format" value={district.footballType} />
        </dl>
      </header>

      {district16Pilot && <District16Coverage schools={district.programs} />}

      {!district16Pilot && !district9Pilot && (katyPilot || district5Pilot || games.length > 0) && <section id={district21Pilot ? "district-21-results" : "district-game-coverage"} data-football-district-section="coverage" className="border-b border-border py-10">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-primary">2026 varsity football</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl">{katyPilot ? 'Katy ISD district game week' : district5Pilot ? '2026 District 5 game results & schedule' : district21Pilot ? 'District 21 scores, standings & remaining schedule' : district11Pilot ? 'District 11 reported finals & 2026 schedule' : 'Source-checked district games'}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
              Source-dated reported finals and published fixtures, not live scores or certified district standings.
              Scores appear only after a named reporting source confirms a final. {district21Pilot && ' District 21 records are complete through the October 10 round; teams had a Week 8 open date. The 2026 fixture snapshot is not a live feed.'} {district5Pilot && ' District 5 coverage is a dated October 17 snapshot, not an automatically refreshing scoreboard.'}{district11Pilot && ' All 21 regular-season district finals through November 6 are source-linked; newer results are never inferred from a scheduled date.'}
            </p>
          </div>
          {katyPilot && <a className="text-sm font-semibold text-primary underline underline-offset-4" href={KATY_2026_SCHEDULE_SOURCE} target="_blank" rel="noopener noreferrer">Katy ISD 2026 schedule (PDF mirror) ↗</a>}
        </div>
        {(katyPilot || district5Pilot || district21Pilot || district11Pilot) && <div id={district21Pilot ? 'district-21-standings' : undefined} className="mb-8 border border-border p-5" data-football-district-records="source-derived">
          <h3 className="font-display text-2xl">{district21Pilot ? "District 21 standings snapshot — reported game records" : district11Pilot ? "District 11 records from reported finals" : "District records from reported games"}</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Source-derived district W–L counts only; not UIL-certified standings, tie-break rankings or playoff qualification.{district21Pilot && ' All eight schools have played four district games, with sixteen verified finals through October 10; the three unbeaten schools are tied on W–L and not ranked here.'}
            {lastReportedFinal && <> Latest reported result: {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(lastReportedFinal + 'T12:00:00Z'))}.</>}
            {' '}Results reported after this date may not be included.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr><th scope="col" className="py-2">{district21Pilot ? 'School (grouped by record)' : 'Team (alphabetical)'}</th>
                  <th scope="col" className="px-3 py-2 text-right">District W</th><th scope="col" className="px-3 py-2 text-right">District L</th>
                  <th scope="col" className="py-2 text-right">Played</th>
                  {district21Pilot && <><th scope="col" className="px-3 py-2 text-right">PF</th><th scope="col" className="px-3 py-2 text-right">PA</th><th scope="col" className="py-2 text-right">Overall*</th></>}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reportedDistrictRecords.map((record) => <tr key={record.profilePath}>
                  <th scope="row" className="py-2 font-medium"><a href={record.profilePath} className="hover:text-primary hover:underline">{record.schoolName}</a></th>
                  <td className="px-3 py-2 text-right tabular-nums">{record.won}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{record.lost}</td>
                  <td className="py-2 text-right tabular-nums">{record.won + record.lost + record.tied}</td>
                  {district21Pilot && <><td className="px-3 py-2 text-right tabular-nums">{record.pointsFor}</td><td className="px-3 py-2 text-right tabular-nums">{record.pointsAgainst}</td><td className="py-2 text-right tabular-nums">{DISTRICT_21_OVERALL_SNAPSHOT[record.schoolName] ?? '—'}</td></>}
                </tr>)}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-6 text-muted-foreground">
            {district21Pilot ? <>District 21 W–L and points scored/allowed are calculated from all 28 published 2026 league finals, independently researched through November 6 and verified November 20. Source references:
              {' '}<a href={DISTRICT_21_SCHEDULE_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Pigskin Prep</a> and
              {' '}<a href={DISTRICT_21_STANDINGS_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">MaxPreps</a>.
              {' '}*Overall records reflect MaxPreps’s published {DISTRICT_21_STANDINGS_AS_OF} snapshot, not a live update. A shared record does not assign a tiebreak ranking.</>
            : district5Pilot ? <>Calculated from all 28 sourced 2026 District 5 finals through November 5, verified November 20 using
              {' '}<a href={DISTRICT_5_SCHEDULE_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Pigskin Prep</a> and
              {' '}<a href={DISTRICT_5_STANDINGS_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">MaxPreps</a> source snapshots.</>
              : district11Pilot ? <>Calculated from {games.filter((game) => game.status === 'final').length} source-linked 2026 District 11 finals through November 6; see the date-specific game sources below and the <a href={DISTRICT_11_STANDINGS_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">MaxPreps UIL-partner district scoreboard</a>. Latest included source verification: {latestDistrict11SourceCheck}. Records are not certified playoff rankings.</>
              : <>Calculated solely from completed matchups documented below and earlier published results from
              {' '}<a href="https://www.texastng.com/districts/d22-6a" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Tradition Never Graduates</a>.</>}
            {' '}These source-derived results are not official UIL playoff seeds or district tie-breakers.
          </p>
        </div>}
        {district21Pilot && <aside data-football-district-section="district-21-context" className="mb-8 border-l-2 border-primary bg-surface px-5 py-5 text-sm leading-7">
          <h3 className="font-display text-2xl text-foreground">District 21 playoff race: three unbeaten, four available spots</h3>
          <p className="mt-2">Through October 10, Ridge Point, Hightower and Travis each own a 4–0 district record. Strake Jesuit is 2–2, while Elkins and Bush sit at 1–3. That was the October 10 historical snapshot; the completed league ledger is above. This page does not calculate unpublished tie-breaks.</p>
          <p className="mt-2">The decisive head-to-head dates still on the published calendar are <strong>October 22</strong> (Hightower at Travis), <strong>October 30</strong> (Ridge Point at Travis), and <strong>November 6</strong> (Hightower at Ridge Point). Those games help determine the race without making them automatic playoff deciders.</p>
          <p className="mt-2">Four 6A district qualifiers advance; only after qualification are the two larger-enrollment qualifiers placed in Division I and the two smaller in Division II. District records alone do not determine those brackets.</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-semibold">
            <a href={DISTRICT_21_STANDINGS_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">2026 reported standings ↗</a>
            <a href="#district-21-game-day" className="text-primary underline underline-offset-4">Official game-day links ↓</a>
          </div>
        </aside>}
        {district11Pilot && <aside data-football-district-section="district-11-context" className="mb-8 border-l-2 border-primary bg-surface px-5 py-5 text-sm leading-7">
          <h3 className="font-display text-2xl text-foreground">District 11's 2026 playoff race: 4 spots, 7 schools</h3>
          <p className="mt-2">The initial October 23 research snapshot had Bay City at 5–0, Sealy at 4–1, El Campo at 3–1, Navasota at 2–2, Needville at 1–3, and Royal and Columbia at 0–4. For the latest source-backed record displayed on this page, use the table above; these counts are not UIL-certified seeds or playoff berths.</p>
          <p className="mt-2">The final six league games are now independently reported: Bay City finished 6–0, Sealy 5–1, El Campo 4–2, Navasota 3–3, Needville 2–4, Columbia 1–5 and Royal 0–6, calculated only from the 21 published final scores above. Check the schools and UIL for official playoff seeds and tie-breaks.</p>
          <p className="mt-2">Four teams advance from Class 4A Division I District 11 into the Region III postseason. Unlike 6A, these teams are already placed in Division I. Unpublished district tie-breaks and future results are not projected here.</p>
          <a href={DISTRICT_11_STANDINGS_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold text-primary underline underline-offset-4">MaxPreps district scoreboard and records ↗</a>
        </aside>}
        {district5Pilot && <aside data-football-district-section="district-5-context" className="mb-8 border-l-2 border-primary bg-surface px-5 py-5 text-sm leading-7">
          <h3 className="font-display text-2xl text-foreground">District 5: the 2026 race</h3>
          <p className="mt-2">In the 2026–28 realignment, Frisco Wakeland moved up from 5A and joined District 5; Coppell moved to District 7. <a className="text-primary underline underline-offset-4" href="https://www.crosstimbersgazette.com/2026/02/02/uil-district-realignment-gives-argyle-new-opponents-other-local-schools-remain-similar/" target="_blank" rel="noopener noreferrer">See the local alignment report ↗</a>.</p>
          <p className="mt-2">The full 28-game published district record finishes with Lewisville 7–0, Denton Guyer 6–1, Denton Braswell and Lewisville Hebron 4–3, Flower Mound 3–4, Wakeland 2–5, and Marcus and Little Elm 1–6. These are source-derived W–L counts, not UIL tie-break rankings.</p>
          <p className="mt-2">The October 23, October 30 and November 5 rounds now appear as reported finals, not upcoming fixtures. All eight schools have seven sourced league results; any official playoff placements or tie-break order should be checked with the schools and UIL.</p>
          <p className="mt-2">The fixture list below does not establish a game-night stadium gate, ticket vendor or parking policy. Check the host school's current athletics information before traveling.</p>
        </aside>}
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <div className="flex items-baseline justify-between gap-3 border-b border-border pb-3">
              <h3 className="font-display text-2xl">Reported final scores</h3>
              <span className="text-xs text-muted-foreground">{recentFinals.length} sourced</span>
            </div>
            {recentFinals.length ? <div className="divide-y divide-border">
              {recentFinals.map((game) => <DistrictGameCard key={game.date + game.home + game.away} game={game} schools={district.programs} />)}
            </div> : <p className="py-5 text-sm leading-6 text-muted-foreground">No results independently verified for this district in our current snapshot. This does not mean games have not been played.</p>}
          </div>
          <div>
            <div className="flex items-baseline justify-between gap-3 border-b border-border pb-3">
              <h3 className="font-display text-2xl">Upcoming fixtures from the verified schedule</h3>
              <span className="text-xs text-muted-foreground">{pendingGames.length} listed</span>
            </div>
            {pendingGames.length ? <div className="divide-y divide-border">
              {pendingGames.map((game) => <DistrictGameCard key={game.date + game.home + game.away} game={game} schools={district.programs} />)}
            </div> : <p className="py-5 text-sm leading-6 text-muted-foreground">No independently sourced remaining fixtures in this snapshot. Consult the school or UIL scoreboard for the full schedule.</p>}
            {pastUnverifiedGames.length > 0 && <div className="mt-5 border-l-2 border-amber-600 pl-4" role="status" data-football-district-overdue-results>
              <h4 className="font-semibold">Past games awaiting final-score verification</h4>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{pastUnverifiedGames.length} dated fixture{pastUnverifiedGames.length === 1 ? '' : 's'} ha{pastUnverifiedGames.length === 1 ? 's' : 've'} passed. The listed matchups are no longer upcoming, and district W–L counts may be incomplete until published sources confirm the finals.</p>
              <ul className="mt-2 space-y-1 text-sm">{pastUnverifiedGames.slice(0, 12).map(game => <li key={game.date + game.home + game.away}><time dateTime={game.date}>{game.date}</time> — {game.away} at {game.home}: result not yet verified</li>)}</ul>
              {pastUnverifiedGames.length > 12 && <p className="mt-2 text-xs text-muted-foreground">Additional overdue games appear in the source audit.</p>}
            </div>}
          </div>
        </div>
        <aside className="mt-8 border-l-2 border-primary bg-surface px-5 py-4 text-sm leading-7">
          <strong>Standings verification:</strong> The table above calculates win–loss counts from sourced games only. It is not an official UIL standings table; no district rank, tie-break position, playoff berth or Division I/II seed is assigned. Confirm current results and qualification with the schools and UIL. Schedule dates, venues and kickoff times can change.
          <a className="ml-2 font-semibold text-primary underline underline-offset-4" href="https://www.uiltexas.org/maxpreps/" target="_blank" rel="noopener noreferrer">UIL scoreboard ↗</a>
        </aside>
        {katyPilot && <p className="mt-3 text-xs text-muted-foreground">Katy's original 2026 schedule was published March 27; all 36 district games now carry final scores reported and checked against dated public sources through November 20. Not a live scoreboard; verify any subsequent correction with the school.</p>}
        {district21Pilot && <p className="mt-3 text-xs text-muted-foreground">District 21 final game results checked {DISTRICT_21_VERIFIED_AT}, including the November 6 round. The separate *overall-record* comparison is the November 21 MaxPreps snapshot, including reported playoff results. This coverage is an independently researched editorial snapshot, not live scores.</p>}
        {district5Pilot && <p className="mt-3 text-xs text-muted-foreground">District 5 full 2026 league results source-checked November 20, including all twelve October 23–November 5 finals added after the original October snapshot. This is dated research, not a live feed.</p>}
        {district11Pilot && <p className="mt-3 text-xs text-muted-foreground">District 11 2026 season results were source-checked {DISTRICT_11_VERIFIED_AT} across all seven schools. Latest included final-score verification: {latestDistrict11SourceCheck}. This is not a live scoreboard; subsequent results are accepted only with source-backed confirmation.</p>}
      </section>}

      {district5Pilot && <section data-football-district-section="official-game-day" className="border-b border-border py-10">
        <p className="eyebrow text-primary">Game-day details</p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl">District 5 tickets, venues and spectator rules</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground">Ticket vendors and entry policies differ by the host school district. Use the official host links below before buying or traveling; a school's postal address is not necessarily its varsity football stadium or entrance.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="border border-border p-5">
            <h3 className="font-display text-2xl">Denton ISD: Braswell & Guyer</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">The district publishes its ticket process for varsity football at Carrico and C.H. Collins, including smartphone validation and spectator rules.</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              <a href="https://athletics.dentonisd.org/resources/tickets" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Official tickets ↗</a>
              <a href="https://athletics.dentonisd.org/resources/athletic-stadium-guidelines" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Stadium policies ↗</a>
            </div>
          </div>
          <div className="border border-border p-5">
            <h3 className="font-display text-2xl">Lewisville ISD: Lewisville, Flower Mound, Hebron & Marcus</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">The district sells individual varsity game tickets through HomeTown and posts clear-bag, entry and stadium policies. Select the actual home team when finding a ticket.</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              <a href="https://www.lisd.net/our-district/athletics/tickets" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Official tickets ↗</a>
              <a href="https://www.lisd.net/our-district/athletics/lisd-stadium-guidelines" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Stadium policies ↗</a>
            </div>
          </div>
          <div className="border border-border p-5">
            <h3 className="font-display text-2xl">Frisco ISD: Wakeland</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Frisco ISD publishes the 2026 varsity schedule and links to its official ticketing service. Stadium assignments are game-specific.</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              <a href="https://www.friscoisd.org/page/2026-varsity-football-schedule/" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Varsity schedule ↗</a>
              <a href="https://tickets.friscoisd.org" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Official tickets ↗</a>
            </div>
          </div>
          <div className="border border-border p-5">
            <h3 className="font-display text-2xl">Little Elm ISD: Little Elm</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">The official athletics office links to HomeTown ticketing and publishes Lobo Stadium bag-inspection guidance.</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
              <a href="https://www.littleelmisd.net/support-services/athletics" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Tickets & entry policies ↗</a>
            </div>
          </div>
        </div>
        <p className="mt-4 text-xs leading-6 text-muted-foreground">These are direct official school-district links, not affiliate tickets or proof of inventory. Verify the date, field assignment and visitor entrance with the host school.</p>
      </section>}

      {district21Pilot && <section id="district-21-game-day" className="border-b border-border py-10" data-football-district-section="district-21-game-day">
        <p className="eyebrow text-primary">Before you go</p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl">District 21 game-day guide</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground">Fort Bend ISD coordinates home games at Mercer and Hall stadiums; Strake Jesuit hosts at Clay Stadium. The fixtures above name a venue only where an official athletics calendar does. A school's main-campus address is not proof of a stadium entrance.</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="border border-border p-5">
            <h3 className="font-display text-2xl">Fort Bend ISD home games</h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">Check The Bend for confirmed kickoff, Mercer or Hall assignment, and current ticket and facility rules. School athletics pages link to GoFan; confirm the event and the actual host before paying.</p>
            <a href="https://thebend.fortbendisd.gov/athletics-home" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4">Official athletics & tickets ↗</a>
            <a href={DISTRICT_21_FBISD_CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="ml-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">2026 calendar ↗</a>
          </div>
          <div className="border border-border p-5">
            <h3 className="font-display text-2xl">Strake Jesuit home games</h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">Official varsity listings identify Clay Stadium for home games. The athletics office publishes its own tickets and tailgate restrictions. Don't apply Fort Bend ISD's venue policies to Strake.</p>
            <a href="https://www.strakejesuit.org/athletics" target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4">Official athletics, tickets & rules ↗</a>
            <a href={DISTRICT_21_STRAKE_SCHEDULE_URL} target="_blank" rel="noopener noreferrer" className="ml-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">Varsity schedule ↗</a>
          </div>
        </div>
        <p className="mt-4 text-xs leading-6 text-muted-foreground">All listed times are local Central time. Do not rely on a school profile address for parking, accessible entrances or visiting-side seating; verify those details with the host before departure. These links are not affiliate tickets.</p>
      </section>}

      {district11Pilot && <section data-football-district-section="district-11-game-day" className="border-b border-border py-10">
        <p className="eyebrow text-primary">For fans traveling to a game</p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl">District 11 game-day planning</h2>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground">District 11 stretches from Brookshire and Sealy through El Campo, Needville, Navasota, Bay City and West Columbia. The school hosting a matchup controls current tickets, parking, spectator access and kickoff changes. A school's campus address does not establish its game-day entrance.</p>
        <p className="mt-4 max-w-4xl text-sm leading-7 text-muted-foreground">Bay City ISD identifies <strong className="text-foreground">Memorial Stadium, 400 7th Street, Bay City</strong> as a football venue. Check <a className="text-primary underline underline-offset-4" href="https://www.bcblackcats.net/apps/pages/index.jsp?pREC_ID=2575446&type=d&uREC_ID=4373233" target="_blank" rel="noopener noreferrer">the official Bay City ISD stadium and policies page</a> for stadium rules. This does not establish the location of an away game or confirm ticket availability.</p>
        <a className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4" href={DISTRICT_11_STANDINGS_URL} target="_blank" rel="noopener noreferrer">Check current school schedules before traveling ↗</a>
      </section>}

      <section data-football-district-section="teams" className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">The teams</p>
          <h2 id="football-district-team-directory" className="mt-2 font-display text-3xl">District {district.district} schools</h2>
        </div>
        <div>
          {district.slug === '1a-division-ii-district-16' && <p data-b045-district-membership-note className="mb-5 text-sm leading-7 text-muted-foreground">UIL’s June 15 revised alignment lists Benavides, Pawnee, Runge and Westhoff Academy in this district. The directory below links only the three schools with existing Texas Defined profiles. Westhoff Academy is named in the official alignment, but does not have a verified team profile in this directory; no game record, venue or team link is inferred. San Perlita was omitted from the revised alignment and its current varsity tackle activity remains unverified. <a href="/texas-high-school-football-teams/san-perlita" className="text-primary underline underline-offset-4">Read San Perlita’s separate football status</a> (not a current district member link). <a href={district.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Read the revised UIL alignment ↗</a>.</p>}
          <nav aria-labelledby="football-district-team-directory">
            <ul className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {district.programs.map((program, index) => <li key={program.profilePath} className="bg-background"><a href={program.profilePath} className="group block h-full p-5 hover:bg-surface">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">Team {String(index + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 font-display text-2xl leading-tight group-hover:text-primary">{district9Pilot ? district9DisplayName(program.schoolName) : program.schoolName}</h3>
              {getB039ListedActivityNote(program.profilePath) && <p className="mt-2 text-xs text-muted-foreground">{getB039ListedActivityNote(program.profilePath)}</p>}
              <p className="mt-2 text-xs text-muted-foreground">{district.classification}{divisionRoman ? ` Division ${divisionRoman}` : ''}</p>
              <p className="mt-1 text-xs text-muted-foreground">UIL reported enrollment: <strong className="text-foreground">{formatEnrollment(program.uilEnrollment)}</strong></p>
              <p className="mt-3 text-xs text-muted-foreground">Team page →</p>
              </a></li>)}
            </ul>
          </nav>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">Teams are listed alphabetically; this is not a ranking, projected finish, or statement about team quality.</p>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">Enrollment figures are the UIL 2026–28 realignment snapshot, not live campus headcounts. Published cutoff bands explain normal ranges, but the final UIL football alignment controls competition placement.</p>
          {placementExceptionPrograms.length > 0 && <p className="mt-2 text-sm leading-7 text-muted-foreground"><strong className="text-foreground">Placement exception{placementExceptionPrograms.length === 1 ? '' : 's'}:</strong> {placementExceptionPrograms.map((program, index) => <span key={program.profilePath}>{index ? ', ' : ' '}<a href={program.profilePath} className="font-semibold text-primary underline underline-offset-4">{district9Pilot ? district9DisplayName(program.schoolName) : program.schoolName}</a></span>)}. These programs' verified reported enrollment is outside the normal published cutoff for the final UIL placement.</p>}
        </div>
      </section>

      {district6Pilot && <District6Guide />}
      {district9Pilot && <District9Guide />}

      {!district9Pilot && <FootballMonetizationSlot surfacePath={district.profilePath} hasSponsor={!!district.sponsorPlacement} />}
      {!district9Pilot && district.sponsorPlacement && <div className="border-b border-border py-6"><SponsoredSportsPlacement key={district.sponsorPlacement.id} placement={district.sponsorPlacement} /></div>}

      <section data-football-district-section="game-week" className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Game week</p>
          <h2 className="mt-2 font-display text-3xl">{district6Pilot || district9Pilot ? "Schedules, tickets & playoff path" : "Scores, schedules & playoff path"}</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {district9Pilot ? <Related href="#district-9-authority" title="District 9 guide and game-day resources" body="Official UIL teams, stadiums, school calendars, tickets and 2026–28 postseason rules. Automated records are paused." />
            : district6Pilot ? <Related href="#district-6-2026" title="District 6 complete 2026 schedule and game-day guide" body="All 28 league matchups, a direct school-source trail, the district enrollment comparison and five athletics offices. Automated results remain paused." />
            : district21Pilot ? <Related href="#district-21-results" title="District 21 games & results" body="Jump to every sourced 2026 league final and the remaining games in this district, rather than an unrelated statewide directory." />
            : district16Pilot ? <Related href="#district-16-results" title="District 16 scores, records and next games" body="Jump to our sourced District 16 standings snapshot, verified recent results and official CFISD game-day links." />
            : games.length ? <Related href="#district-game-coverage" title="This district's sourced games" body="View only the dated results and fixtures actually documented for this district. Missing final scores are not assumed." /> : <p className="border-t-2 border-foreground pt-4 text-sm leading-7 text-muted-foreground">No independently verified district matchups are published here yet. Check the UIL scoreboard and school schedules; this page does not invent results.</p>}
          {district11Pilot && <Related href={DISTRICT_11_STANDINGS_URL} title="2026 District 11 reported records" body="View the current UIL-partner district standings and confirm any updates beyond our dated, sourced score snapshot." external />}
          {district11Pilot && <Related href={DISTRICT_11_PLAYOFF_SOURCE} title="Official 4A Division I playoff bracket" body="Follow UIL's 4A Division I postseason bracket; district qualifiers are not projected." external />}
          <Related href="/texas-high-school-football-playoff-brackets" title="2026 postseason brackets" body="Choose from twelve UIL class/division brackets and view independently verified playoff results." />
          <Related href={district9Pilot ? "#district-9-sources" : district6Pilot ? "https://www.maxpreps.com/tx/football/26-27/district/6a-region-i-district-6/?leagueid=28ebe920-dd93-4580-bd88-1bb25e74ff7d" : district11Pilot ? DISTRICT_11_STANDINGS_URL : "https://www.uiltexas.org/maxpreps/"} title={district9Pilot ? "Garland and Wylie varsity calendars" : district6Pilot ? "Independent District 6 scoreboard" : "Current scores & schedules"} body={district9Pilot ? "Use current official school calendars, tickets and stadium rules. Results and standings are not yet integrated." : district6Pilot ? "Open the UIL-partner scoreboard directly. This is an external link, not an imported score or W-L feed." : district11Pilot ? "Open the active MaxPreps District 11 view, rather than an unreliable UIL scoreboard redirect. Reported standings are not UIL-certified seeds." : "Open UIL's scoreboard gateway for school-submitted scores and schedules; verify any redirects. It is not an official district-standings table."} external={!district9Pilot} />
          <Related href="/article/texas-high-school-football-2026-season-calendar" title="2026 season calendar" body="Track district play, playoff rounds and the December state championship dates." />
          <Related href="/article/texas-high-school-football-playoffs-explained" title="How the playoffs work" body="See how district qualification advances into bi-district, regional rounds and the state championships." />
          {district9Pilot ? <Related href="#district-9-sources" title="Official District 9 varsity calendars" body="Start with the host school\u0027s athletics calendar and approved ticket page." /> : <Related href="/article/texas-high-school-football-scores-schedules" title="Verify scores & standings" body="Use the UIL scoreboard and school sources without turning incomplete submissions into an unofficial table." />}
        </div>
      </section>

      <section data-football-district-section="alignment" className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">District format</p>
          <h2 className="mt-2 font-display text-3xl">What this alignment means</h2>
        </div>
        <div className="space-y-5 text-sm leading-7 text-muted-foreground">
          <p>These schools share a UIL football district for regular-season competition during the 2026–28 alignment cycle. District results determine playoff qualification under UIL rules.</p>
          <p><strong className="text-foreground">Normal enrollment band:</strong> {enrollmentBand?.label || conferenceBand}. <strong className="text-foreground">District snapshot:</strong> {formatEnrollment(enrollmentLow)}–{formatEnrollment(enrollmentHigh)}.</p>
          {district.classification === '6A'
            ? <p>6A schools are not assigned to Division I or Division II before the season. After four teams qualify, the two larger-enrollment qualifiers enter Division I and the two smaller-enrollment qualifiers enter Division II.</p>
            : <p>In {district.classification}, Division {divisionRoman} is set during realignment, so every school on this page competes in the same classification and football division before the season begins.</p>}
          {district11Pilot && <p><strong className="text-foreground">District 11 playoff path:</strong> Four of the seven teams qualify from Region III, District 11 in 4A Division I. The district's final qualifying order depends on officially certified results and tie-break procedures; a published W–L count alone is not a seed. <a className="text-primary underline underline-offset-4" href={DISTRICT_11_PLAYOFF_SOURCE} target="_blank" rel="noopener noreferrer">Official 2026 UIL 4A Division I bracket ↗</a></p>}
          <a href={UIL_FOOTBALL_ENROLLMENT_BANDS_SOURCE.url} target="_blank" rel="noreferrer noopener" className="inline-block font-semibold text-primary underline underline-offset-4">Official UIL 2026–28 enrollment cutoffs ↗</a>
        </div>
      </section>

      <section data-football-district-section="explore" className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Explore Texas football</p>
          <h2 className="mt-2 font-display text-3xl">More from TexasDefined</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Related href="/texas-high-school-football-teams" title="Find any UIL team" body="Search by school, ISD, city or county and compare programs side by side." />
          <Related href="/texas-high-school-football-districts" title="Browse all 192 districts" body="Move across every current UIL football district from 6A through 1A six-man." />
          <Related href="/article/texas-high-school-football-classifications-1a-6a" title="Understand 1A through 6A" body="See how enrollment, divisions and biennial realignment shape the statewide system." />
          <Related href="/texas-high-school-football-championship-history" title="Championship history" body="Explore UIL state titles and state-final appearances for current programs." />
          {district9Pilot ? <Related href="#district-9-game-day" title="Plan a District 9 game-day visit" body="Get official stadium directions, admissions and accessibility information." /> : <Related href="/article/texas-high-school-football-scores-schedules" title="Follow scores & weekly schedules" body="See the best sources for confirming current results, schedules and standings." />}
          <Related href="/sports/friday-night-lights" title="Friday Night Lights, Defined" body="Explore the stadiums, traditions and culture around Texas high school football." />
        </div>
      </section>

      <section data-football-district-section="official-sources" className="py-10">
        <p className="eyebrow text-primary">Official data</p>
        <h2 className="mt-2 font-display text-3xl">University Interscholastic League sources</h2>
        <p className="mt-4 max-w-4xl text-sm leading-7 text-muted-foreground">TexasDefined builds this district roster from the current UIL 2026–28 football alignment and uses UIL’s 2026–28 Realignment Alphabetical Listing for the enrollment figures shown above. UIL remains the controlling source if an assignment or enrollment snapshot is corrected.</p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          <a href={district.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">UIL alignment source ↗</a>
          <a href={district.enrollmentSourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">UIL enrollment source ↗</a>
        </div>
      </section>

      {district9Pilot && <FootballMonetizationSlot surfacePath={district.profilePath} hasSponsor={!!district.sponsorPlacement} />}
      {district9Pilot && district.sponsorPlacement && <div className="border-b border-border py-6"><SponsoredSportsPlacement key={district.sponsorPlacement.id} placement={district.sponsorPlacement} /></div>}

      {!district6Pilot && <FootballFanOffers slug={`district-${district.slug}`} hasUpcomingAwayTravel={false} showTravelPlanning />}
    </article>
  </Container>;
}

function Fact({ label, value }: { label: string; value: string }) {
  return <div className="border-b border-border py-3 last:border-b-0 lg:first:pt-0"><dt className="text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>;
}

function Related({ href, title, body, external = false }: { href: string; title: string; body: string; external?: boolean }) {
  return <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})} className="border-t-2 border-foreground pt-4"><h3 className="font-display text-2xl hover:text-primary">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></a>;
}

function DistrictGameCard({ game, schools }: { game: DistrictFootballGame; schools: Array<{ schoolName: string; profilePath: string }> }) {
  const away = schools.find((school) => school.schoolName === game.away);
  const home = schools.find((school) => school.schoolName === game.home);
  const dateLabel = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(game.date + 'T12:00:00Z'));
  const sourceUrl = game.status === 'final' && game.resultSourceUrl ? game.resultSourceUrl : game.sourceUrl;
  const isFinal = game.status === 'final' && Number.isInteger(game.awayScore) && Number.isInteger(game.homeScore);
  return <div className="py-4 text-sm" data-football-district-game={game.date} data-status={isFinal ? 'reported-final' : 'schedule-only'}>
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <span>{dateLabel}, 2026{game.kickoff ? ' · ' + game.kickoff : ''}</span>
      <span className={isFinal ? 'font-semibold text-foreground' : ''}>{isFinal ? 'Reported final' : 'Result not verified'}</span>
    </div>
    <div className="space-y-1 text-base font-medium">
      <div className="flex items-center justify-between gap-3">
        <span>{away ? <a className="hover:text-primary hover:underline" href={away.profilePath}>{game.away}</a> : game.away}</span>
        <span className="tabular-nums">{isFinal ? game.awayScore : '—'}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span>{home ? <a className="hover:text-primary hover:underline" href={home.profilePath}>{game.home}</a> : game.home}</span>
        <span className="tabular-nums">{isFinal ? game.homeScore : '—'}</span>
      </div>
    </div>
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {game.venue && <span>{game.venue}</span>}
      <a className="font-semibold text-primary underline underline-offset-4" href={sourceUrl} target="_blank" rel="noopener noreferrer">{game.sourceLabel} ↗</a>
      <span>Checked {game.verifiedAt}</span>
      {game.matchupPath && <a className="font-semibold text-primary underline underline-offset-4" href={game.matchupPath}>Matchup details →</a>}
    </div>
  </div>;
}
