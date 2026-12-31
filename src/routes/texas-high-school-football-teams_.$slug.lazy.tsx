import { getB039HeldFootballStatus, getB039ListedActivityNote } from '@/data/high-school-football/b039-held-football-status';
import { getB050ReaderProgramStatus as getB050ProgramStatus } from '@/data/high-school-football/b050-utopia-reader-status';
import { getB052ProgramStatus } from '@/data/high-school-football/batch052-program-status';
import { BATCH035_COUNTY_EDGES } from '@/data/high-school-football/batch035-county-edges';
import { BATCH036_COUNTY_EDGES } from '@/data/high-school-football/batch036-county-edges';
import { BATCH037_COUNTY_EDGES } from '@/data/high-school-football/batch037-county-edges';
import { BATCH038_COUNTY_EDGES } from '@/data/high-school-football/batch038-county-edges';
import { BATCH040_COUNTY_EDGES } from '@/data/high-school-football/batch040-county-edges';
import { BATCH041_COUNTY_EDGES } from '@/data/high-school-football/batch041-county-edges';
import { BATCH042_COUNTY_EDGES } from '@/data/high-school-football/batch042-county-edges';
import { BATCH043_COUNTY_EDGES } from '@/data/high-school-football/batch043-county-edges';
import { BATCH046_COUNTY_EDGES } from '@/data/high-school-football/batch046-county-edges';
import { BATCH047_COUNTY_EDGES } from '@/data/high-school-football/batch047-county-edges';
import { BATCH053_COUNTY_EDGES } from '@/data/high-school-football/batch053-county-edges';
import { BATCH051_COUNTY_EDGES } from '@/data/high-school-football/batch051-county-edges';
import { BATCH048_COUNTY_EDGES } from '@/data/high-school-football/batch048-county-edges';
import { BATCH049_ACCEPTED_COUNTY_EDGES } from '@/data/high-school-football/batch049-program-scope';
import { BATCH050_COUNTY_EDGES } from '@/data/high-school-football/batch050-county-edges';
import { BATCH052_COUNTY_EDGES } from '@/data/high-school-football/batch052-county-edges';
import { BATCH045_COUNTY_EDGES } from '@/data/high-school-football/batch045-county-edges';
import { BATCH044_COUNTY_EDGES } from '@/data/high-school-football/batch044-county-edges';
import { BATCH039_COUNTY_EDGES } from '@/data/high-school-football/batch039-county-edges';
import { BATCH034_COUNTY_EDGES } from '@/data/high-school-football/batch034-county-edges';
import { MESQUITE_PTAA_FOOTBALL_SLUG, MESQUITE_PTAA_FOOTBALL_STATUS } from '@/data/high-school-football/mesquite-ptaa-football-status';
import { BATCH033_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-fifth-five-county-evidence';
import { BATCH033_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-fourth-five-county-evidence';
import { BATCH033_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-third-five-county-evidence';
import { BATCH033_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-second-five-county-evidence';
import { BATCH033_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-first-five-county-evidence';
import { BATCH032_PREPARED_COUNTY_EDGES } from '@/data/high-school-football/batch032-prepared-county-edges';
import { BATCH031_COUNTY_EDGES } from '@/data/high-school-football/batch031-county-edges';
import { BATCH030_COUNTY_EDGES } from '@/data/high-school-football/batch030-county-edges';
import { BATCH029_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-fifth-five-county-edges';
import { BATCH029_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-fourth-five-county-edges';
import { BATCH029_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-third-five-county-edges';
import { BATCH029_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-second-five-county-edges';
import { BATCH029_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-first-five-county-edges';
import { BATCH027_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-fifth-five-county-edges';
import { BATCH027_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-fourth-five-county-edges';
import { BATCH027_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-third-five-county-edges';
import { BATCH027_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-second-five-county-edges';
import { BATCH028_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-first-five-county-edges';
import { BATCH028_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-second-five-county-edges';
import { BATCH028_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-third-five-county-edges';
import { BATCH028_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-fourth-five-county-edges';
import { BATCH028_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-fifth-five-county-edges';
import { BATCH027_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-first-five-county-edges';
import { BATCH024_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-fifth-five-county-edges';
import { BATCH024_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-fourth-five-county-edges';
import { BATCH024_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-third-five-county-edges';
import { BATCH024_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-second-five-county-edges';
import { BATCH025_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-fifth-five-county-edges';
import { BATCH025_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-fourth-five-county-edges';
import { BATCH025_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-third-five-county-edges';
import { BATCH025_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-second-five-county-edges';
import { BATCH026_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-fifth-five-county-edges';
import { BATCH026_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-fourth-five-county-edges';
import { BATCH026_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-third-five-county-edges';
import { BATCH026_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-second-five-county-edges';
import { BATCH026_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-first-five-county-edges';
import { BATCH025_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-first-five-county-edges';
import { BATCH024_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-first-five-county-edges';
import { BATCH023_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-third-five-county-edges';
import { BATCH023_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-fourth-five-county-edges';
import { BATCH023_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-fifth-five-county-edges';
import { BATCH023_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-second-five-county-edges';
import { BATCH023_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-first-five-county-edges';
import { BATCH022_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-fifth-five-county-edges';
import { BATCH022_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-fourth-five-county-edges';
import { BATCH022_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-third-five-county-edges';
import { BATCH022_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-second-five-county-edges';
import { BATCH022_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-first-five-county-edges';
import { BATCH021_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-fifth-five-county-edges';
import { BATCH021_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-fourth-five-county-edges';
import { BATCH021_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-third-five-county-edges';
import { BATCH021_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-second-five-county-edges';
import { BATCH021_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-first-five-county-edges';
import { createLazyFileRoute, Link } from '@tanstack/react-router';

import { Container } from '@/components/layout/Container';
import { footballFixtureCalendarDate, footballFixtureCalendarStatus } from '@/data/high-school-football/football-fixture-calendar';
import { FootballGameNightGuide } from '@/components/sports/FootballGameNightGuide';
import { AubreySeasonAuthority, AubreySeasonHero } from '@/components/sports/AubreySeasonAuthority';
import { footballProgramProfilePath } from '@/data/high-school-football/program-slugs';
import { KatyStadiumGuide } from '@/components/sports/KatyStadiumGuide';
import { FootballMonetizationSlot } from '@/components/sports/FootballMonetizationSlot';
import { District21TeamSeason, hasDistrict21TeamScorecard } from '@/components/sports/District21TeamSeason';
import { SponsoredSportsPlacement } from '@/components/sports/SponsoredSportsPlacement';
import {
  UIL_FOOTBALL_ENROLLMENT_BANDS_SOURCE,
  uilEnrollmentFallsWithinBand,
  uilFootballConferenceBand,
  uilFootballEnrollmentBand,
  uilFootballEnrollmentBandForEnrollment,
} from '@/data/high-school-football/enrollment-bands';
import { footballIdentityAccentFromColors } from '@/data/high-school-football/football-identity-accent';
import { BATCH016_FOOTBALL_COUNTY_EDGES } from '@/data/high-school-football/batch016-county-edges';
import { BATCH017_FOOTBALL_COUNTY_EDGES } from '@/data/high-school-football/batch017-county-edges';
import { BATCH019_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-fifth-five-county-edges';
import { BATCH019_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-fourth-five-county-edges';
import { BATCH019_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-third-five-county-edges';
import { BATCH019_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-second-five-county-edges';
import { BATCH020_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-second-five-county-edges';
import { BATCH020_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-third-five-county-edges';
import { BATCH020_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-fourth-five-county-edges';
import { BATCH020_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-fifth-five-county-edges';
import { BATCH020_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-first-five-county-edges';
import { BATCH019_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-first-five-county-edges';
import { BATCH018_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch018-fifth-five-county-edges';
import { BATCH018_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch018-fourth-five-county-edges';
import { BATCH018_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch018-third-five-county-edges';
import { BATCH018_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch018-second-five-county-edges';
import { BATCH018_FOOTBALL_COUNTY_EDGES } from '@/data/high-school-football/batch018-county-edges';

// Original, school-specific source-derived visual finals; no unlicensed school photos, logos or seals.
const FOOTBALL_SOURCE_GRAPHIC_SCHOOLS = new Set([
  'clint-mountain-view', // Oct 27 source snapshot of eight specific 2026 football finals through Oct 23.
  'clarksville', // October 24 dated Big Sandy district final, no invented full-season graphic.
  'cleburne', // Eight first-party 2026 Cleburne game finals through Oct 23.
  'aubrey', // Original reported 2026 results illustration replaces unrelated Colorado stock photo.
  'comal-canyon-lake', // Original source-attributed Nov. 18 Hawks record and playoff results illustration.
  'celeste',
  'carrollton-turner',
  'carthage',
  'castroville-medina-valley',
  'canyon-west-plains',
  'carrizo-springs',
  'carrollton-creekview',
  'carrollton-ranchview',
  'buckholts',
  'buda-hays',
  'buda-johnson',
  'buffalo',
  'bullard',
  'buna',
  'burkburnett',
  'burkeville',
  'burleson',
  'burleson-centennial',
  'burnet',
  'burton',
  'bushland',
  'bynum',
  'caddo-mills',
  'caldwell',
  'callisburg',
  'calvert',
  'cameron-yoe',
  'campbell',
  'canadian',
  'canton',
  'canutillo',
  'canyon',
  'canyon-randall',
  'bruceville-eddy',
  'bruni',
  'brackettville-brackett',
  'brady',
  'breckenridge',
  'bremond',
  'brenham',
  'bridge-city',
  'bridgeland',
  'bridgeport',
  'brock',
  'bronte',
  'brookesmith',
  'brownfield',
  'brownsboro',
  'brownsville-hanna',
  'brownsville-lopez',
  'brownsville-pace',
  'brownsville-porter',
  'brownsville-rivera',
  'brownsville-veterans-memorial',
  'brownwood',
  'bryan',
  'bryan-rudder',
  'bryson',
  'big-sandy-harmony',
  'big-spring',
  'bishop',
  'blackwell',
  'blanco',
  'blanket',
  'blooming-grove',
  'bloomington',
  'blue-ridge',
  'bluff-dale',
  'blum',
  'boerne',
  'boerne-champion',
  'bogata-rivercrest',
  'boling',
  'bonham',
  'booker',
  'borden-county',
  'borger',
  'bosqueville',
  'bovina',
  'bowie',
  'bowie-gold-burg',
  'boyd',
  'boys-ranch',
]);

const UIL_ELIGIBILITY_URL = 'https://www.uiltexas.org/policy/eligibility';
const UIL_DETAILED_ELIGIBILITY_URL = 'https://www.uiltexas.org/policy/constitution/general/eligibility';
const UIL_EXACT_ENROLLMENT_URL = 'https://www.uiltexas.org/files/alignments/Alpha_26-28.pdf';

// Turn authored HTTPS references in football FAQ answers into keyboard-accessible
// source links. Retain the original question/answer text for FAQ JSON-LD parity;
// never interpret arbitrary markup or permit javascript:/http: destinations.
function renderFootballFaqAnswer(answer: string) {
  return answer.split(/(https:\/\/[^\s)]+)/g).map((part, index) => {
    if (!part.startsWith('https://')) return part;
    const href = part.replace(/[.,;!]+$/, '');
    const punctuation = part.slice(href.length);
    return (
      <span key={index}>
        <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-primary underline underline-offset-4">{href}</a>
        {punctuation}
      </span>
    );
  });
}

export const Route = createLazyFileRoute('/texas-high-school-football-teams/$slug')({ component: Page });

function Page() {
  const { slug } = Route.useLoaderData();
  const status = getB039HeldFootballStatus(slug) ?? getB050ProgramStatus(slug) ?? getB052ProgramStatus(slug);
  if (status) return <B039HeldStatus status={status} />;
  return slug === MESQUITE_PTAA_FOOTBALL_SLUG ? <MesquitePtaaStatus /> : <StandardFootballPage />;
}

function B039HeldStatus({ status }: { status: NonNullable<ReturnType<typeof getB039HeldFootballStatus> | ReturnType<typeof getB050ProgramStatus> | ReturnType<typeof getB052ProgramStatus>> }) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <p className="eyebrow">2026 varsity football status</p>
      <h1 className="mt-2 text-4xl font-bold">{status.heading}</h1>
      <p className="mt-4 leading-7">{status.description}</p>
      <p className="mt-4 text-sm text-muted-foreground">Sources checked: {status.heading === 'Wilson football' ? 'December 24, 2026 UTC' : status.heading === 'Uplift Hampton Prep football' || status.heading === 'Utopia football' ? 'December 24, 2026 UTC' : status.heading === 'San Perlita football' ? 'December 21, 2026 UTC' : status.heading === 'San Antonio Legacy football' ? 'December 17, 2026' : status.heading === 'Priddy football' ? 'December 21, 2026 UTC' : status.heading === 'Pathway Academy football' ? 'December 20–21, 2026 UTC' : 'December 20, 2026'}</p>
      {['Pathway Academy football','Pawnee football','Priddy football','San Antonio Legacy football','San Perlita football','Utopia football'].includes(status.heading) && <p className="mt-2 text-sm text-muted-foreground">Targeted school identity or 2026 varsity-status evidence reviewed: December 25, 2026 UTC. Earlier source-review dates above are retained; this is not a new review of every source.</p>}
      {['Pathway Academy football','Pawnee football','Priddy football','San Antonio Legacy football','San Perlita football','Utopia football','Wilson football'].includes(status.heading) && <p className="mt-2 text-sm text-muted-foreground">Targeted visitor and source review: December 27, 2026 UTC. Prior alignment and season evidence dates are retained.</p>}
      <h2 className="mt-8 text-xl font-bold">Which school is this?</h2>
      <p className="mt-2 leading-7">{status.identity}</p>
      {status.sections.map(([heading, paragraph]) => (
        <section key={heading}><h2 className="mt-8 text-xl font-bold">{heading}</h2><p className="mt-2 leading-7">{paragraph}</p></section>
      ))}
      <h2 className="mt-8 text-xl font-bold">Sources and further reading</h2>
      <ul className="mt-4 list-disc space-y-2 pl-5">
        {[...status.sources, ...status.internal].map(([label, href]) => (
          <li key={href}><a className="underline" href={href}>{label}</a></li>
        ))}
      </ul>
    </article>
  );
}

function MesquitePtaaStatus() {
  const { description, originalAlignment, alignmentRevisionIndex, revisedAlignment, schoolSource, campusContact, schoolDirectory, reporting, volleyballBracket, volleyballResults, boardArchive, physicalEducation } = MESQUITE_PTAA_FOOTBALL_STATUS;
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <p className="eyebrow">2026 varsity football status</p>
      <h1 className="mt-2 text-4xl font-bold">Mesquite PTAA football</h1>
      <p className="mt-4 leading-7">{description}</p>
      <h2 className="mt-8 text-xl font-bold">Which school is this?</h2>
      <p className="mt-2 leading-7">This page is for the Mesquite Oates campus of Pioneer Technology &amp; Arts Academy at 3200 Oates Drive (NCES 480145113251), in Dallas County. The federal 2025–26 school directory and the school’s own campus page identify the same address. It is a public charter campus, not part of Mesquite ISD. PTAA’s campus contact page specifically identifies the Mesquite middle/high school as grades 5–12, separate from its Mesquite Elementary location.</p>
      <h2 className="mt-8 text-xl font-bold">Did Mesquite PTAA play varsity football in 2026?</h2>
      <p className="mt-2 leading-7">The February alignment listed Mesquite PTAA in Class 3A Division II, District 6. UIL’s official archive identifies an April 1 revision; the revised District 6 roster lists six schools and excludes Mesquite PTAA. The original District 6 placement is historical, not a current assignment. A September 1 Abilene Reporter-News report separately says Mesquite PTAA canceled varsity football games. The revised UIL placement is verified; the sources do not establish every 2026 game or confirm a full-season varsity record. We do not publish a schedule, results, record or home venue without confirmation. An opponent’s early listing alone does not establish that a game was played or canceled.</p>
      <h2 className="mt-8 text-xl font-bold">Did Mesquite PTAA leave all UIL athletics?</h2>
      <p className="mt-2 leading-7">The April revision applies to football, not every sport. UIL’s official 2026 volleyball playoff page links its results partner’s bracket, which lists Pioneer Technology &amp; Arts Academy–Mesquite as District 9 runner-up against Leonard in the October 29–31 bi-district round. That separate volleyball record is not football participation. The school board minutes reviewed from March 30, July 16, August 14, November 12 and December 7 do not independently establish the varsity football season’s status; absence of an item from published minutes is not proof of nonparticipation. The campus’s Sports link checked December 31 leads to the district’s physical education curriculum; it describes sports and fitness opportunities but is not a campus varsity football schedule or record.</p>
      <h2 className="mt-8 text-xl font-bold">Are the October 2 or October 30 dates verified?</h2>
      <p className="mt-2 leading-7">No school-issued varsity game record confirms either date for this campus. We do not treat an early opponent listing, the original football alignment or a different Mesquite school’s schedule as proof of a game, cancellation or forfeit. Readers should not rely on either date as a verified football event.</p>
      <h2 className="mt-8 text-xl font-bold">Where can visitors confirm a future game?</h2>
      <p className="mt-2 leading-7">Texas Defined requested clarification and had not received a response as of December 31, 2026. For the latest varsity football information, contact the PTAA Mesquite Oates campus office at 972-375-9672 or infomesquiteoates@ptaa.org. Select the middle/high school, not Mesquite Elementary. Confirm a dated varsity fixture, host venue and admission directly before traveling. The campus address is not a confirmed football stadium and we have not verified a future game or ticket availability.</p>
      <p className="mt-4 text-sm text-muted-foreground">Targeted campus identity and UIL revised-alignment evidence reviewed: December 25, 2026 UTC. Full-season football participation remains unverified.</p>
      <p className="mt-2 text-sm text-muted-foreground">Targeted visitor and source review: December 27, 2026 UTC. Prior alignment and season evidence dates are retained.</p>
      <ul className="mt-6 list-disc space-y-2 pl-5">
        <li><a className="underline" href={originalAlignment}>UIL original 3A Division II alignment (February)</a></li>
        <li><a className="underline" href={alignmentRevisionIndex}>UIL official football alignment archive (April 1 revision)</a></li>
        <li><a className="underline" href={revisedAlignment}>UIL’s revised 3A Division II football alignment (PDF)</a></li>
        <li><a className="underline" href={schoolDirectory}>NCES Mesquite PTAA campus identity (2025–26 directory)</a></li>
        <li><a className="underline" href={schoolSource}>PTAA Mesquite campus information</a></li>
        <li><a className="underline" href={campusContact}>PTAA Mesquite Oates official middle/high-school contact</a></li>
        <li><a className="underline" href={physicalEducation}>PTAA district physical education curriculum (not a varsity schedule)</a></li>
        <li><a className="underline" href={reporting}>Abilene Reporter-News report of canceled charter-school varsity games (September 1)</a></li>
        <li><a className="underline" href={volleyballBracket}>UIL official 2026 3A Division II volleyball bracket</a></li>
        <li><a className="underline" href={volleyballResults}>UIL results partner’s volleyball playoff record (separate sport)</a></li>
        <li><a className="underline" href={boardArchive}>PTAA district board minutes and agendas</a></li>
        <li><a className="underline" href="/county/dallas">Dallas County guide</a></li>
        <li><a className="underline" href="/texas-high-school-football-teams">Browse Texas high school football teams</a></li>
      </ul>
    </article>
  );
}

function StandardFootballPage() {
  const {
    displayName,
    slug,
    program,
    identity,
    enrollmentLink,
    districtPeers,
    districtPath,
    venueLinks,
    sponsorPlacement,
    privateAlignment,
    privateAdmissions,
    governingBodyHint,
    associationClassification,
    associationSourceUrl,
    editorial,
    profileSummary,
    quickFacts,
    faq,
  } = Route.useLoaderData();
  const schoolName = displayName;
  // District 21's separately source-checked team scorecard must remain visible even
  // after a Batch018 editorial overlay adds its own season notes or visitor notice.
  const district21Team = program?.classification === '6A' && program.district === 21 && hasDistrict21TeamScorecard(schoolName);
  // Authored football-page titles contain the verified school-specific mascot.
  // Fall back to the reference directory for schools without an editorial title;
  // the optional TEA identity join may be unavailable in deployed SSR.
  const authoredFootballH1 = editorial?.seo?.title?.match(/^(.+?Football)/i)?.[1];
  const footballName = identity?.mascot ? `${displayName} ${identity.mascot} Football` : authoredFootballH1 || `${displayName} Football`;
  const colorsSourceUrl = identity?.colors ? (identity.colorsSourceUrl ?? identity.sourceUrl) : undefined;
  const colorsSourceLabel = identity?.colors ? (identity.colorsSourceLabel ?? identity.sourceLabel) : undefined;
  const colorsVerifiedAt = identity?.colors ? (identity.colorsVerifiedAt ?? identity.verifiedAt) : undefined;
  const verifiedIdentityAccent = editorial?.theme?.accentHex ? undefined : footballIdentityAccentFromColors(identity?.colors);
  const identityPanelAccent = editorial?.theme?.accentHex ?? verifiedIdentityAccent;
  // Summarize the verified editorial ledger before the deeper school reference sections.
  const latestResult = editorial?.season?.games.filter((game) => /^[WLT] /.test(game.result??'')).at(-1);
  // A past, unreported game is NOT the team's "next game", even when the
  // last editorial snapshot predates it. Use today's Texas calendar date
  // (not a stale verifiedAt watermark), without manufacturing a final score.
  const todayTexasParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const texasDatePart = (type: 'year' | 'month' | 'day') => todayTexasParts.find((part) => part.type === type)?.value ?? '';
  const todayTexas = `${texasDatePart('year')}-${texasDatePart('month')}-${texasDatePart('day')}`;
  const nextListedFixture = editorial?.season?.games.find((game) => !game.result && footballFixtureCalendarStatus(game.date, todayTexas) === 'future-or-today');
  const overdueUnverifiedGames = editorial?.season?.games.filter((game) => !game.result && footballFixtureCalendarStatus(game.date, todayTexas) === 'past') ?? [];
  const canyonLakeAreaGame = slug === 'comal-canyon-lake' ? editorial?.season?.games.find((game) => game.date === '2026-11-20') : undefined;
  const canyonLakeFinalPending = canyonLakeAreaGame && !canyonLakeAreaGame.result && canyonLakeAreaGame.date < todayTexas;
  const canyonLakeRegionalGame = slug === 'comal-canyon-lake' ? editorial?.season?.games.find((game) => game.date === '2026-11-27' && game.opponent === 'Comal Davenport') : undefined;
  const canyonLakeUpcomingVenue = slug === 'comal-canyon-lake' ? (nextListedFixture?.date === '2026-11-20' && nextListedFixture.opponent === 'Port Lavaca Calhoun' ? 'Leopard Stadium, La Grange' : nextListedFixture?.date === '2026-11-27' && nextListedFixture.opponent === 'Comal Davenport' ? 'Warrior Coliseum, San Antonio' : undefined) : undefined;
  // UIL team names are stable while optional TEA directory joins can fail in production.
  // Abbott's Hill County association is independently documented by the school
  // and the Batch 001 registry, so retain its reciprocal link on degraded lookups.
  // Campus-county mapping for individually sourced Batch 002 profiles;
  // city names and district service areas are not dependable campus-county proxies.
  const researchedCampusCounty: Record<string, string> = {
    ...Object.fromEntries(BATCH016_FOOTBALL_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), // shared B016 school-campus county edges
    ...Object.fromEntries(BATCH017_FOOTBALL_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), // shared B017 school-campus county edges
    ...Object.fromEntries(BATCH018_FOOTBALL_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH018_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH018_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH019_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH019_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH019_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH019_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH020_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH020_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH020_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH020_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH021_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH021_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH021_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH021_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH023_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH023_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH023_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH023_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH024_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH024_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH024_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH024_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH025_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH025_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH025_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH025_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH026_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH026_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH026_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH026_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH027_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH027_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH027_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH027_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH028_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH028_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH028_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH028_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH028_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH029_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH029_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH029_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH029_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH029_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH033_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH033_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH033_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH033_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH033_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH035_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH036_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH037_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH038_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH040_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH041_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH042_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH043_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH049_ACCEPTED_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH050_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH052_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH045_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH046_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH047_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH053_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH051_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH048_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH044_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH039_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH034_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH032_PREPARED_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH031_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH030_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), ...Object.fromEntries(BATCH027_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH026_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH025_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH024_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH023_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH022_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH022_THIRD_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH022_FOURTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH022_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH022_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH021_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH020_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH019_FIRST_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH018_FIFTH_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])),
    ...Object.fromEntries(BATCH018_SECOND_FIVE_COUNTY_EDGES.map(({ slug, county }) => [slug, county])), // shared B018 campus county edges
    'dell-city': 'hudspeth', // Dell City ISD 110 N Main, Hudspeth County; no 2026 varsity fixture inferred.
    'denison': 'grayson', // Denison High 4200 N State Hwy 91 Grayson County; Munson Stadium separate.
    'denton': 'denton', // Denton High 3001 Bronco Way Denton County; C.H. Collins district venue separate.
    'denton-braswell': 'denton', // Braswell 26750 E University, Aubrey postal city; Denton ISD campus, NOT Denton city.
    'denton-guyer': 'denton', // Guyer 7501 Teasley Lane Denton County; distinct from Denton High.
    'denver-city': 'yoakum', // TEA district/campus county directory; campus is not necessarily the game venue.
    'devine': 'medina', // TEA district/campus county directory; campus is not necessarily the game venue.
    'diboll': 'angelina', // TEA district/campus county directory; campus is not necessarily the game venue.
    'dickinson': 'galveston', // TEA district/campus county directory; campus is not necessarily the game venue.
    'dilley': 'frio', // TEA district/campus county directory; campus is not necessarily the game venue.
    'dhanis': 'medina', // TEA D'Hanis ISD campus 163902 in Medina County; no current venue inferred.
    'diana-new-diana': 'upshur', // TEA 2025 New Diana High 230906001 in Upshur County.
    'dimmitt': 'castro', // Dimmitt High Western Circle campus; football venue must be confirmed for each fixture.
    'donna': 'hidalgo', // Donna High E Wood Ave; distinct from Donna North.
    'donna-north': 'hidalgo', // Donna North N Val Verde; distinct campus from Donna High.
    'dripping-springs': 'hays', // Dripping Springs High Hwy 290 campus, not confirmed spectator gate.
    'dublin': 'erath', // Dublin Secondary Hwy 6 campus; stadium entrance requires confirmation.
    'dumas': 'moore', // Dumas High 300 S Klein; district administrative office is different.
    'duncanville': 'dallas', // School contact and district directory have conflicting addresses; host-specific venue controls.
    'eagle-mountain': 'tarrant', // Eagle Mountain High W Bonds Ranch campus, not district athletics office.
    'eagle-pass': 'maverick', // Eagle Pass High Second Street, separate from C.C. Winn.
    'eagle-pass-winn': 'maverick', // C.C. Winn Foster-Maldonado campus, separate from Eagle Pass High.
    'denton-ryan': 'denton', // Ryan High 5101 E McKinney St, separate Denton ISD campus.
    'detroit': 'red-river', // NCES Detroit High 630 1st St NW, not district office 110 E Garner.
    'deweyville': 'newton', // UIL Deweyville campus Newton County despite Orange postal city.
    'de-soto': 'dallas', // DeSoto High 600 Eagle Dr campus Dallas County; game may be hosted off campus.
    'decatur': 'wise', // Decatur High 750 E Eagle Summit, Wise County; football stadium 608 E Shoemaker.
    'deer-park': 'harris', // Deer Park High south 710 W San Augustine and north 402 Ivy, Harris County; not stadium gates.
    'del-rio': 'val-verde', // Del Rio High 100 Memorial Dr, Val Verde County; district office 315 Griner.
    'del-valle': 'travis', // Del Valle High 5201 Ross Rd Travis County; district administration 5301 Ross.
    'danbury': 'brazoria', // Danbury High 5611 Panther Dr; Brazoria County campus, not inferred stadium gate.
    'dawson': 'navarro', // Dawson ISD at 199 N School Ave in Navarro County; not Welch Dawson ISD.
    'dayton': 'liberty', // Dayton High 3200 N Cleveland St, Liberty County; district office is elsewhere.
    'de-kalb': 'bowie', // De Kalb High 152 W Maple St, Bowie County TX; not DeKalb Illinois.
    'de-leon': 'comanche', // De Leon High 200 W Manchaca, Comanche County; not 425 S Texas district office.
    'cleveland-tarkington': 'liberty', // Tarkington ISD school in north Liberty County, separate Cleveland High.
    'clifton': 'bosque', // Clifton High on N Avenue Q, Bosque County; stadium gate distinct.
    'clint': 'el-paso', // Clint High Lions campus on Alameda Ave, El Paso County.
    'clint-horizon': 'el-paso', // Horizon High Scorpions campus on Horizon Blvd in Horizon City.
    'clute-brazoswood': 'brazoria', // School campus county; venue gate is separate.
    'clyde': 'callahan', // School campus county; venue gate is separate.
    'coahoma': 'howard', // School campus county; venue gate is separate.
    'coldspring-oakhurst': 'san-jacinto', // School campus county; venue gate is separate.
    'coleman': 'coleman', // School campus county; venue gate is separate.
    'college-station': 'brazos', // Campus county; venue access remains independently sourced.
    'college-station-a-and-m-consolidated': 'brazos', // Campus county; venue access remains independently sourced.
    'colleyville-heritage': 'tarrant', // Campus county; venue access remains independently sourced.
    'collinsville': 'grayson', // Campus county; venue access remains independently sourced.
    'colmesneil': 'tyler', // Campus county; venue access remains independently sourced.
    'colorado-city-colorado': 'mitchell', // Colorado High Wolves in Colorado City, Texas; not Colorado state.
    'columbus': 'colorado', // Columbus Cardinals' campus in Colorado County, not Colorado City.
    'comal-canyon': 'comal', // Comal ISD Canyon Cougars in New Braunfels; not Canyon ISD.
    'comal-canyon-lake': 'comal', // Separate Canyon Lake Hawks campus in Fischer, Comal County.
    'comal-davenport': 'comal', // Davenport Wolves near Garden Ridge, Comal County; San Antonio mailing address.
    'comal-pieper': 'bexar', // School history and NCES place Kinder Parkway campus in Bexar, not the ISD-named Comal County.
    'comal-smithson-valley': 'comal', // Spring Branch Rangers campus is separate from Canyon and Davenport.
    'comanche': 'comanche', // Comanche High Indians in Comanche County, Texas.
    'comfort': 'kendall', // 143 Highway 87 N campus in Kendall County verified by NCES 481479000979.
    'commerce': 'hunt', // Commerce High Tigers campus in Hunt County; school-managed visitor links.
    'corpus-christi-carroll': 'nueces', // Corpus Christi Mary Carroll Tigers school; not Southlake Carroll Dragons.
    'corpus-christi-calallen': 'nueces',
    // Batch012 campus counties: distinguish school campus from stadium gate and ISD service area.
    'corpus-christi-flour-bluff': 'nueces',
    'corpus-christi-king': 'nueces',
    'corpus-christi-london': 'nueces',
    'corpus-christi-miller': 'nueces',
    'corpus-christi-moody': 'nueces',
    'corpus-christi-ray': 'nueces',
    'corpus-christi-tuloso-midway': 'nueces',
    'corpus-christi-veterans-memorial': 'nueces',
    'corpus-christi-west-oso': 'nueces',
    'corrigan-camden': 'polk',
    'corsicana': 'navarro',
    'cotton-center': 'hale',
    'cotulla': 'la-salle',
    'covington': 'hill',
    'crandall': 'kaufman',
    'crane': 'crane',
    'cranfills-gap': 'bosque',
    'crawford': 'mclennan',
    // Batch013: campus counties, not district service boundaries or football stadium locations.
    // NCES public-school search identifies Cushing/Cy-Fair/Cypress Creek campus counties;
    // Texas public education records identify Cuero, Cumby district/campus counties.
    'daingerfield': 'morris', // NCES Daingerfield High campus 202 Tiger Dr, Morris County.
    'dalhart': 'hartley', // NCES Dalhart High campus 2100 Spirit Trl, HARTLEY County; city spans Dallam/Hartley.
    'dallas-a': 'dallas', // A+ Academy Secondary 445 S Masters Dr (school official; not third-party 455 or charter office).
    'dallas-adams': 'dallas', // Dallas ISD Bryan Adams High 2101 Millmar Dr.
    'dallas-adamson': 'dallas', // Dallas ISD W.H. Adamson High 309 E Ninth St.
    'dallas-carter': 'dallas', // Dallas ISD David W Carter High 1819 W Wheatland Rd.
    'dallas-conrad': 'dallas', // Dallas ISD Emmett J Conrad High 7502 Fair Oaks Ave.
    'dallas-south-oak-cliff': 'dallas', // Dallas ISD Golden Bears school campus 3601 S Marsalis; not Life School Oak Cliff Lions.
    'dallas-spruce': 'dallas', // Dallas ISD Spruce Timberwolves at 9733 Old Seagoville, formerly Apaches.
    'dallas-sunset': 'dallas', // Dallas ISD Sunset Bison 2120 W Jefferson, not guaranteed game venue.
    'dallas-white': 'dallas', // W T White Longhorns Dallas ISD campus 4505 Ridgeside.
    'dallas-wilson': 'dallas', // Woodrow Wilson Wildcats 100 S Glasgow Dallas ISD school campus.
    'dallas-pinkston': 'dallas', // Current Pinkston Vikings Dallas ISD campus 2815 Bickers St.
    'dallas-roosevelt': 'dallas', // Dallas Roosevelt High of Innovation Mustangs 525 Bonnie View.
    'dallas-samuell': 'dallas', // W W Samuell current official homepage Spartans 7625 Hume Dr.
    'dallas-seagoville': 'dallas', // Seagoville Dragons 15920 Seagoville Rd Dallas 75253.
    'dallas-skyline': 'dallas', // Skyline Raiders 7777 Forney Rd Dallas.
    'dallas-kimball': 'dallas', // Kimball HS Dallas ISD campus, 3606 S Westmoreland; not stadium gate.
    'dallas-life-oak-cliff': 'dallas', // Life School charter High School Oak Cliff campus 4400 S R L Thornton; NOT Dallas ISD.
    'dallas-lincoln': 'dallas', // Lincoln High current Elsie Faye Heggins St address; older Hatcher name.
    'dallas-madison': 'dallas', // James Madison High school MLK Jr Blvd, campus not stadium entrance.
    'dallas-molina': 'dallas', // Molina High Duncanville Rd campus, Dallas County.
    'dallas-gateway-charter-academy': 'dallas', // NCES Gateway Charter Middle-HS, 1015 E Wheatland Rd (not 6103 University Hills elementary/district).
    'dallas-highland-park': 'dallas', // HPISD Highland Park High, 4220 Emerson Ave; Highlander Stadium venue is separate evidence.
    'dallas-hutchins': 'dallas', // Dallas ISD Wilmer-Hutchins High, 5520 Langdon Rd; campus address is not stadium entry.
    'dallas-hillcrest': 'dallas', // Dallas ISD Hillcrest High campus, 9924 Hillcrest Rd; not a stadium gate.
    'dallas-jefferson': 'dallas', // Dallas ISD Thomas Jefferson campus, 4001 Walnut Hill Ln.
    'dallas-jesuit': 'dallas', // Jesuit Dallas campus, 12345 Inwood Rd; private school, not Dallas ISD.
    'cypress-falls': 'harris', // CFISD first-party school directory, Harris County campus; venue separately verified.
    'cypress-lakes': 'harris', // CFISD first-party school directory, Harris County campus; venue separately verified.
    'cypress-park': 'harris', // CFISD first-party school directory, Harris County campus; venue separately verified.
    'cypress-ranch': 'harris', // CFISD first-party school directory, Harris County campus; venue separately verified.
    'cypress-ridge': 'harris', // CFISD first-party school directory, Harris County campus; venue separately verified.
    'cypress-springs': 'harris', // CFISD first-party school directory, Harris County campus; venue separately verified.
    'cypress-woods': 'harris', // CFISD first-party school directory, Harris County campus; venue separately verified.
    'cuero': 'dewitt',
    'cumby': 'hopkins',
    'cushing': 'nacogdoches',
    'cy-fair': 'harris',
    'cypress-creek': 'harris',
    'crockett': 'houston',
    'crosby': 'harris',
    'crosbyton': 'crosby',
    'cross-plains': 'callahan',
    'crowell': 'foard',
    'crowley': 'tarrant',
    'crystal-city': 'zavala', // NCES Calallen High 4001 Wildcat Drive Nueces; athletics office separately located.
    'cornerstone-christian': 'bexar', // SA NW Military private CCS Warriors; never assign UIL district or Sugar Land namesake.
    'copperas-cove': 'coryell', // High-school campus Coryell; Rodney Southern current HFC, not Tony Johnson.
    'coppell': 'dallas', // NCES Coppell High on West Parkway, Dallas County.
    'cooper': 'delta', // Cooper ISD Bulldogs campus in Delta County, not administrative gate.
    'coolidge': 'limestone', // Coolidge school district officially identifies Limestone County six-man campus.
    'converse-judson': 'bexar', // Judson High Rockets FM 78 Converse campus in Bexar County.
    'conroe-woodlands-college-park': 'montgomery', // NCES 481500010964, separate Cavaliers College Park campus.
    'conroe-the-woodlands': 'montgomery', // Research Forest campus, The Woodlands High; not nearby College Park.
    'como-pickton': 'hopkins', // NCES Como-Pickton school/district campus physically Hopkins County, not Fort Worth Como.
    'conroe': 'montgomery', // Conroe High at 3200 W Davis, NCES Montgomery; separate from other CISD high schools.
    'conroe-caney-creek': 'montgomery', // NCES Caney Creek FM1485 campus Montgomery County; not Conroe Tigers.
    'conroe-grand-oaks': 'montgomery', // NCES Grand Oaks 4800 Riley Fuzzel campus Montgomery, despite Spring mailing city.
    'conroe-oak-ridge': 'montgomery', // NCES Oak Ridge main school on Oak Ridge School Rd, Montgomery County.
    'clint-mountain-view': 'el-paso', // Mountain View Lobos school on Greg Dr, eastern El Paso County.
    'clarendon': 'donley', // Clarendon CISD 26/27 Broncos campus in Donley County, not gate.
    'clarksville': 'red-river', // Clarksville High Tigers campus Red River County.
    'claude': 'armstrong', // Claude ISD 500 West 5th Street campus in Armstrong County.
    'cleburne': 'johnson', // Cleburne ISD Yellow Jackets school in Johnson County.
    'cleveland': 'liberty', // Cleveland ISD high school in Liberty County; not other Cleveland schools.
    'chilton': 'falls', // Chilton ISD Falls County campus; no claimed stadium gate.
    'china-spring': 'mclennan', // China Spring school in McLennan County; athletics contact distinct from visitor entrance.
    'christoval': 'tom-green', // Christoval ISD Tom Green County; home venue entry needs confirmation.
    'cibolo-steele': 'guadalupe', // Byron P Steele II campus in Cibolo, Guadalupe County; school address is not stadium gate.
    'cisco': 'eastland', // Cisco ISD Eastland County; official Chesley Field venue directions separately sourced.
    'center': 'shelby', // Center ISD school campus in Shelby County; athletics office not stadium entry.
    'center-point': 'kerr', // Center Point ISD campus in Kerr County; conflicting AD pages noted.
    'centerville': 'leon', // Centerville ISD campus in Leon County; cash-gate event policy not guaranteed.
    'channelview': 'harris', // Channelview High campus in Harris County; Ray Maddry game-day gate requires reconfirmation.
    'cherokee': 'san-saba', // Cherokee ISD campus in San Saba County.
    'chester': 'tyler', // Chester ISD campus in Tyler County.
    'chico': 'wise', // Texas Chico school, not Chico California.
    'childress': 'childress', // Childress ISD school campus in Childress County.
    'chillicothe': 'hardeman', // Chillicothe ISD campus in Hardeman County.
    'charlotte': 'atascosa', // Charlotte ISD school campus in Atascosa County; district office is not stadium gate.
    'cedar-hill': 'dallas', // Cedar Hill High in Dallas County; 2026 5A DI District 8.
    'cedar-park': 'williamson', // Cedar Park HS Cypress Creek Rd campus in Williamson County, not interchangeable with Vista Ridge.
    'cedar-park-vista-ridge': 'williamson', // Vista Ridge HS school campus on Vista Ridge Parkway in Williamson County.
    'celeste': 'hunt', // Celeste High physical campus in Hunt County, not stadium gate certification.
    'celina': 'collin', // Celina High school campus in Collin County; new Marc Bindel 2026 program.
    'carrollton-turner': 'dallas', // R.L. Turner High at 1600 S Josey Ln, Carrollton campus in Dallas County; not Standridge gate.
    'carthage': 'panola', // Carthage High campus in Carthage, Panola County; Bulldog Stadium access is event-specific.
    'castle-hills': 'bexar', // Private school main campus in Castle Hills, Bexar County; football plays at separate San Antonio venue.
    'castroville-medina-valley': 'medina', // Medina Valley High school campus on FM 471 in Medina County.
    'cayuga': 'anderson', // Cayuga school campus on US 287 near Tennessee Colony, Anderson County.
    'canyon-west-plains': 'randall', // Official West Plains High Arden Road campus; Randall County, not the shared stadium gate.
    'carrizo-springs': 'dimmit', // Carrizo Springs CISD school campus Dimmit County; Frank Carter Stadium access is a separate event detail.
    'carrollton-creekview': 'denton', // NCES CCD 481305007852: Creekview 3201 Old Denton Road campus in Denton County.
    'carrollton-ranchview': 'dallas', // TDLR building record places official Ranchview campus in Irving, Dallas County.
    'carrollton-smith': 'dallas', // City of Carrollton 2022 campus permit places Newman Smith 2335 N Josey Lane in Dallas County.
    'buckholts': 'milam', // Buckholts HS campus in Buckholts, Milam County; spectator gate not independently verified.
    'buda-hays': 'hays', // Hays High official 4800 Jack C. Hays Trail campus in Buda, Hays County.
    'buda-johnson': 'hays', // Johnson High official 4260 FM 967 campus in Buda, Hays County; Bob Shelton Stadium is separate.
    'buffalo': 'leon', // Buffalo ISD / current state school data place Buffalo High in Leon County.
    'bullard': 'cherokee', // NCES identifies Bullard High's 1426 S Houston physical campus in Cherokee County.
    'buna': 'jasper', // Buna ISD / UIL school information place Buna in Jasper County; official campus address is CR 734.
    'burkburnett': 'wichita', // Burkburnett High and ISD are in Wichita County; official campus/stadium pages control local venue context.
    'burkeville': 'newton', // Burkeville ISD's CR 2099 campus is in Newton County.
    'burleson': 'johnson', // Burleson High official page and NCES place the 100 Elk Drive campus in Johnson County.
    'burleson-centennial': 'johnson', // Centennial official 201 S Hurst campus is in Johnson County.
    'burnet': 'burnet', // Burnet High official Green Mile campus is in Burnet County.
    'burton': 'washington', // Burton High in Burton is a Washington County campus; Panther Stadium is local but gate details remain event-specific.
    'bushland': 'potter', // Bushland High's Jim Line Road campus is in the Amarillo/Bushland area of Potter County.
    'bynum': 'hill', // Bynum ISD explicitly identifies its Toliver campus in Hill County.
    'caddo-mills': 'hunt', // Caddo Mills ISD/High School is in Hunt County; current campus address is S. FM 36.
    'caldwell': 'burleson', // Caldwell High's CR 307 campus is in Burleson County.
    'callisburg': 'cooke', // Callisburg High's Gainesville-area campus is in Cooke County.
    'calvert': 'robertson', // Calvert ISD and Calvert High are in Robertson County.
    'cameron-yoe': 'milam', // C.H. Yoe High official Cameron campus is in Milam County.
    'campbell': 'hunt', // Campbell ISD is in Hunt County.
    'canadian': 'hemphill', // Canadian High is located in Canadian, Hemphill County.
    'canton': 'van-zandt', // Canton High campus is in Canton, Van Zandt County; stadium gate is event-specific.
    'canutillo': 'el-paso', // Canutillo High campus is in Canutillo, El Paso County; venue is separately documented.
    'canyon': 'randall', // Canyon High campus is in Canyon, Randall County; district stadium is separate.
    'canyon-randall': 'randall', // Randall High School campus on Bell Street, Amarillo, Randall County.
    'abbott': 'hill',
    'abernathy': 'hale',
    'abilene': 'taylor',
    'abilene-cooper': 'taylor',
    'abilene-texas-leadership': 'taylor',
    'abilene-wylie': 'taylor',
    'ackerly-sands': 'dawson',
    'agua-dulce': 'nueces',
    'alba-golden': 'wood',
    'albany': 'shackelford',
    'aledo': 'parker',
    'alice': 'jim-wells',
    'alief-elsik': 'harris',
    'alief-hastings': 'harris',
    'katy': 'fort-bend',
    'fort-davis': 'jeff-davis',
    'southlake-carroll': 'tarrant',
    'bruceville-eddy': 'mclennan', // TEA 161919 confirms Eddy ISD physical campus in McLennan County, not nearby Bell County.
    'bruni': 'webb', // Webb CISD first-party Bruni campus 619 Avenue F, southern Webb County; six-man spectator gates not verified.
    'bryson': 'jack', // NCES school district 4811820: 300 N McCloud St physical campus in Jack County; 305/309 third-party field listings are not a proven gate.
    'bryan': 'brazos', // Bryan ISD first-party campus 3450 Campus Drive in Brazos County; Merrill Green Stadium 3310 Oak Ridge Dr is distinct.
    'bryan-rudder': 'brazos', // Rudder High Bryan ISD at 3251 Austin's Colony Pkwy in Brazos County; shared Merrill Green Stadium is 3310 Oak Ridge.
    'brownwood': 'brown', // Brownwood HS 2100 Slayden campus in Brown County; Gordon Wood Stadium separate at 3206 Milam Dr.
    'brownsville-veterans-memorial': 'cameron', // First-party Brownsville BISD Veterans ECHS campus 1000 Charger Lane conflicts with athletic site US Hwy281 footer; neither is stadium gate.
    'brownsville-rivera': 'cameron', // BISD Rivera school history identifies campus 6955 FM 802 in Brownsville Cameron County; football site footer says FM801 in conflict.
    'brownsville-porter': 'cameron', // BISD 3500 International Blvd Brownsville Porter academic campus; uses multiple stadiums, not campus gate.
    'brownsville-pace': 'cameron', // Official Pace ECHS 314 W Los Ebanos in Cameron County; football at Sams or Veterans Memorial by event.
    'brownsville-lopez': 'cameron', // Brownsville ISD Lopez campus 3205 S Dakota Ave, Cameron County, not Sams Stadium spectator gates.
    'brownsville-hanna': 'cameron', // BISD first-party Hanna ECHS 2615 E Price Road in Cameron County, not a stadium spectator entrance.
    'brownsboro': 'henderson', // BISD official Brownsboro HS 13942 State Hwy 31 E, Henderson County; district office 14134 is distinct.
    'brownfield': 'terry', // Brownfield High first-party 702 Cub Drive campus Terry County; MaxPreps has conflicting 701 number and stadium gate unverified.
    'brookesmith': 'brown', // Brookesmith ISD official 13400 FM 586 S campus in Brown County; stadium field/gate unverified.
    'bronte': 'coke', // Bronte ISD official 210 S Jefferson Street high school campus in Coke County, separate from unconfirmed Stephenson Stadium gate.
    'brock': 'parker', // Brock ISD 400 Eagle Spirit Lane football campus in Parker County; visitor stadium entrance remains unverified.
    'bridgeport': 'wise', // Bridgeport High official One Maroon Dr campus in Wise County; Bull Memorial Stadium 702 17th St is separate.
    'bridgeland': 'harris', // Official CFISD campus 10707 Mason Road in Cypress, Harris County; Oct 23 game venue on Barker Cypress is separate.
    'bridge-city': 'orange', // Bridge City ISD first-party BCHS 2690 Texas Ave campus, Orange County; stadium gate unverified.
    bremond: 'robertson', // Bremond ISD 601 W Collins campus in Robertson County, not a football stadium gate.
    brenham: 'washington', // Brenham ISD varsity campus 525 A.H. Ehrig in Washington County.
    'brackettville-brackett': 'kinney', // NCES Brackett High physical campus 481107000572, not an assumed stadium gate.
    brady: 'mcculloch', // Brady High School 2301 Hwy 190 in Brady, McCulloch County; venue entry unconfirmed.
    breckenridge: 'stephens', // Breckenridge High School 500 W Lindsey, distinct from Buckaroo Stadium.
    boerne: 'kendall', // First-party Boerne High School located in Boerne, Kendall County.
    'boerne-champion': 'kendall', // Samuel V. Champion High School's official 201 Charger Blvd campus is in Kendall County.
    'bogata-rivercrest': 'red-river', // TEA campus 194903001 / NCES identify Rivercrest High in Red River County.
    bonham: 'fannin', // Bonham High School official Warpath Drive campus, Fannin County.
    boling: 'wharton', // NCES school 481078000541 identifies Boling High's Wharton County campus.
    booker: 'lipscomb', // NCES 481083000550 confirms Booker Junior High/High School 6–12 campus in Lipscomb County.
    'borden-county': 'borden', // Borden County ISD high school campus in Gail, not district land across Howard County.
    'borger': 'hutchinson', // Borger ISD Hutchinson County school campus, not stadium gate
    'bosqueville': 'mclennan', // Bosqueville ISD McLennan County school campus, not stadium gate
    'bovina': 'parmer', // Bovina ISD Parmer County school campus, not stadium gate
    'bowie': 'montague', // Bowie ISD Montague County school campus, not stadium gate
    'bowie-gold-burg': 'montague', // Gold-Burg ISD Montague County school campus, not stadium gate
    'boyd': 'wise', // Boyd ISD Wise County school campus, not stadium gate
    'boys-ranch': 'oldham', // Boys Ranch ISD Oldham County school campus, not stadium gate
    blum: 'hill', // Blum ISD campus in Hill County.
    'bluff-dale': 'erath', // Bluff Dale ISD in Erath County.
    'baytown-goose-creek-memorial': 'harris',
    'baytown-lee': 'harris',
    'baytown-sterling': 'harris',
    'beaumont-united': 'jefferson',
    'beaumont-west-brook': 'jefferson',
    'beckville': 'panola',
    'beeville-jones': 'bee',
    'bells': 'grayson',
    'bellville': 'austin',
    'belton': 'bell',
    'ben-bolt-palito-blanco': 'jim-wells',
    'benavides': 'duval',
    'big-lake-reagan-co': 'reagan',
    'big-sandy': 'upshur',
    'big-spring': 'howard', // Individual school dossier/NCES campus county; not stadium gate
    'bishop': 'nueces', // Individual school dossier/NCES campus county; not stadium gate
    'blackwell': 'nolan', // Individual school dossier/NCES campus county; not stadium gate
    'blanco': 'blanco', // Individual school dossier/NCES campus county; not stadium gate
    'blanket': 'brown', // Individual school dossier/NCES campus county; not stadium gate
    'blooming-grove': 'navarro', // Individual school dossier/NCES campus county; not stadium gate
    'bloomington': 'victoria', // Individual school dossier/NCES campus county; not stadium gate
    'blue-ridge': 'collin', // Individual school dossier/NCES campus county; not stadium gate
    'big-sandy-harmony': 'upshur', // NCES Harmony High is in Upshur County, distinct from Big Sandy Wildcats.
    'barksdale-nueces-canyon': 'edwards',
    'bartlett': 'bell',
    'bastrop': 'bastrop',
    'bastrop-cedar-creek': 'bastrop',
    'bay-city': 'matagorda',
    benjamin: 'knox', // Benjamin ISD campus in Knox County
    'ballinger': 'runnels',
    'balmorhea': 'reeves',
    'bandera': 'bandera',
    'bangs': 'brown',
    'banquete': 'nueces',
    'alief-taylor': 'harris',
    'all-saints-fort-worth': 'tarrant',
    allen: 'collin',
    alpine: 'brewster',
    'altair-rice': 'colorado',
    alto: 'cherokee',
    alvarado: 'johnson',
    alvin: 'brazoria',
    'alvin-iowa-colony': 'brazoria',
    'alvin-shadow-creek': 'brazoria',
    alvord: 'wise',
    amarillo: 'randall',
    // Batch 003: NCES/TEA-confirmed individual campus counties.
    'amarillo-caprock': 'randall',
    'amarillo-highland-park': 'potter',
    'amarillo-palo-duro': 'potter',
    'amarillo-river-road': 'potter',
    'amarillo-tascosa': 'potter',
    amherst: 'lamb',
    anahuac: 'chambers',
    'anderson-shiro': 'grimes',
    andrews: 'andrews',
    angleton: 'brazoria',
    anna: 'collin',
    anson: 'jones',
    anthony: 'el-paso',
    anton: 'hockley',
    'apple-springs': 'trinity',
    aquilla: 'hill',
    'aransas-pass': 'san-patricio',
    'archer-city': 'archer',
    argyle: 'denton',
    arlington: 'tarrant',
    'arlington-bowie': 'tarrant',
    'arlington-houston': 'tarrant',
    'arlington-lamar': 'tarrant',
    'arlington-martin': 'tarrant',
    'arlington-seguin': 'tarrant',
    // Batch 004 independent campus-county associations; venue location may differ.
    arp: 'smith',
    aspermont: 'stonewall',
    athens: 'henderson',
    atlanta: 'cass',
    aubrey: 'denton',
    'austin-vandegrift': 'travis',
    avalon: 'ellis',
    axtell: 'mclennan',
    baird: 'callahan',
    'austin': 'travis',
    'austin-achieve': 'travis',
    'austin-akins': 'travis',
    'austin-anderson': 'travis',
    'austin-bowie': 'travis',
    'austin-crockett': 'travis',
    'austin-eastside': 'travis',
    'austin-johnson': 'travis',
    'austin-lake-travis': 'travis',
    'austin-lasa': 'travis',
    'austin-mccallum': 'travis',
    'austin-navarro': 'travis',
    'austin-northeast': 'travis',
    'austin-travis': 'travis',
    'austin-westlake': 'travis',
    azle: 'tarrant',
  };
  // Link only campuses with documented city location and an existing
  // canonical city guide; a school-district service area is not enough.
  const batch002CityGuide: Record<string, { slug: string; name: string }> = {
    'alief-elsik': { slug: 'houston', name: 'Houston' },
    'alief-hastings': { slug: 'houston', name: 'Houston' },
    'alief-taylor': { slug: 'houston', name: 'Houston' },
    'all-saints-fort-worth': { slug: 'fort-worth', name: 'Fort Worth' },
    // Batch 003 Arlington ISD schools: official school directory confirms Arlington campuses.
    arlington: { slug: 'arlington', name: 'Arlington' },
    'arlington-bowie': { slug: 'arlington', name: 'Arlington' },
    'arlington-houston': { slug: 'arlington', name: 'Arlington' },
    'arlington-lamar': { slug: 'arlington', name: 'Arlington' },
    'arlington-martin': { slug: 'arlington', name: 'Arlington' },
    'arlington-seguin': { slug: 'arlington', name: 'Arlington' },
    // Austin city campuses; school-district and postal designations alone do not include suburban campuses.
    'austin': { slug: 'austin', name: 'Austin' },
    'austin-achieve': { slug: 'austin', name: 'Austin' },
    'austin-vandegrift': { slug: 'austin', name: 'Austin' },
    'austin-akins': { slug: 'austin', name: 'Austin' },
    'austin-anderson': { slug: 'austin', name: 'Austin' },
    'austin-bowie': { slug: 'austin', name: 'Austin' },
    'austin-crockett': { slug: 'austin', name: 'Austin' },
    'austin-eastside': { slug: 'austin', name: 'Austin' },
    'austin-johnson': { slug: 'austin', name: 'Austin' },
    'austin-lasa': { slug: 'austin', name: 'Austin' },
    'austin-mccallum': { slug: 'austin', name: 'Austin' },
    'austin-navarro': { slug: 'austin', name: 'Austin' },
    'austin-northeast': { slug: 'austin', name: 'Austin' },
    'austin-travis': { slug: 'austin', name: 'Austin' },
  };
  const cityGuide = editorial?.slug ? batch002CityGuide[editorial.slug] : undefined;
  const researchedCountyLink = researchedCampusCounty[slug];
  const batch044PrivateBexar = !program && BATCH044_COUNTY_EDGES.some(edge => edge.slug === slug && edge.county === 'bexar');
  const countyPath = researchedCountyLink ? `/county/${researchedCountyLink}`
    : program?.countyName ? `/county/${countySlug(program.countyName)}` : null;
  const associationLabel = program
    ? 'UIL'
    : privateAlignment?.association ?? governingBodyHint ?? null;
  const enrollmentBand = program
    ? uilFootballEnrollmentBand(program.classification, program.division)
    : null;
  const conferenceBand = program
    ? uilFootballConferenceBand(program.classification)
    : null;
  const enrollmentFitsFinalBand = program
    ? uilEnrollmentFallsWithinBand(program.uilEnrollment, enrollmentBand)
    : null;
  const enrollmentBasedBand = program
    ? uilFootballEnrollmentBandForEnrollment(program.uilEnrollment)
    : null;

  return (
    <Container className="pb-16 pt-12 sm:pb-24 sm:pt-16">
    <article className="mx-auto max-w-6xl">
      <nav aria-label="Breadcrumb" className="border-b border-border pb-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">
        <Link to="/">Front page</Link><span className="mx-2">/</span>
        <Link to="/sports">Texas Sports</Link><span className="mx-2">/</span>
        <a href="/texas-high-school-football-teams">High school football teams</a><span className="mx-2">/</span>
        <span aria-current="page">{displayName}</span>
      </nav>

      <header className="border-b border-border py-7 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="min-w-0">
            <p className="eyebrow text-primary">2026 Texas high school football</p>
            <h1 className="mt-3 max-w-5xl font-display text-5xl leading-[0.96] sm:text-7xl [overflow-wrap:anywhere]">{footballName}</h1>
            <p className="mt-5 max-w-4xl text-lg leading-8 text-muted-foreground" style={slug === 'aubrey' ? { fontSize: '1rem', lineHeight: 1.6 } : undefined}>
              {slug === 'aubrey'
                ? 'Verified 2026 scores, season results, home tickets and Chaparral Stadium information.'
                : canyonLakeFinalPending
                  ? 'Canyon Lake Hawks football: ten source-reported completed results through November 13, including the 49–28 Pleasanton playoff win. The November 20 Calhoun area-round final is awaiting independent confirmation; the published 8–2 record is dated, not a live score.'
                  : editorial?.intro ?? profileSummary}
            </p>
          </div>
          {slug === 'aubrey' && editorial?.season ? (
            <AubreySeasonHero games={editorial.season.games} />
          ) : editorial?.photo ? (
            <FootballSourcedPhoto
              photo={editorial.photo}
              priority={slug === 'aubrey' || slug === 'katy' || slug === 'fort-davis'}
            />
          ) : (
            <FootballIdentityPanel
              footballName={footballName}
              alignment={program ? (editorial?.programStatus === 'historical' ? 'Historical: ' : '') + alignmentLabel(program) + ' · District ' + program.district : privateAlignment ? privateAlignmentLabel(privateAlignment) : governingBodyHint || 'Texas football program'}
              footballType={program?.footballType || privateAlignment?.footballType}
              mascot={identity?.mascot}
              accentHex={identityPanelAccent}
              verifiedColors={verifiedIdentityAccent ? identity?.colors : undefined}
              canyonLake={slug === 'comal-canyon-lake'}
            />
          )}
        </div>
      </header>

      {editorial?.notice && <aside aria-label="Current school football season status" className="border-b border-border py-7">
        <div className="border-l-4 border-foreground bg-surface p-5 sm:p-7">
          <p className="eyebrow text-surface-foreground">Important 2026 program update</p>
          <h2 className="mt-2 font-display text-3xl">{editorial.notice.title}</h2>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-foreground">{editorial.notice.body}</p>
          <a href={editorial.notice.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-3 inline-block text-sm font-semibold text-surface-foreground underline underline-offset-4">{editorial.notice.sourceLabel} ↗</a>
          <p className="mt-2 text-xs text-muted-foreground">Reporting checked <time dateTime={editorial.notice.verifiedAt}>{formatFootballDate(editorial.notice.verifiedAt)}</time>; consult the district for later changes.</p>
        </div>
      </aside>}

      {editorial?.season && (
        <section aria-label={footballName + ' season at a glance'} className="grid gap-4 border-b border-border py-5 sm:grid-cols-3 sm:py-10">
          <div className="border-l-4 border-primary bg-surface p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">2026 record from reported finals</p>
            <p className="mt-2 text-lg font-semibold leading-tight">{editorial.season.record}</p>
          </div>
          {latestResult && <div className="border-l-4 border-border bg-surface p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Most recent reported result</p>
            <p className="mt-2 font-semibold">{latestResult.result} · {latestResult.opponent}</p>
            <p className="mt-1 text-xs text-muted-foreground"><time dateTime={footballFixtureCalendarDate(latestResult.date) ?? undefined}>{formatFootballDate(latestResult.date)}</time></p>
            {latestResult.matchupPath && <Link to={latestResult.matchupPath} className="mt-2 inline-block text-sm font-semibold text-primary underline underline-offset-4">Game details →</Link>}
          </div>}
          {nextListedFixture && <div className="border-l-4 border-border bg-surface p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Next listed 2026 fixture</p>
            <p className="mt-2 font-semibold">{nextListedFixture.opponent}</p>
            <p className="mt-1 text-xs text-muted-foreground"><time dateTime={footballFixtureCalendarDate(nextListedFixture.date) ?? undefined}>{formatFootballDate(nextListedFixture.date)}</time> · {nextListedFixture.site}{nextListedFixture.kickoff ? ` · ${nextListedFixture.kickoff} (${slug === 'comal-canyon-lake' && nextListedFixture.date === '2026-11-20' && nextListedFixture.opponent === 'Port Lavaca Calhoun' ? 'host-confirmed' : 'listed'}; recheck before travel)` : ' · verify kickoff'}{canyonLakeUpcomingVenue ? ` · ${canyonLakeUpcomingVenue}` : ''}</p>
            <a href="#football-current-season" className="mt-2 inline-block text-sm font-semibold text-primary underline underline-offset-4">Full schedule ↓</a>
          </div>}
          <p className="text-xs leading-6 text-muted-foreground">Checked <time dateTime={editorial.season.verifiedAt}>{formatFootballDate(editorial.season.verifiedAt)}</time>. Source-linked results are verified snapshots, not live game scores or certified district standings.</p>
        </section>
      )}

      {!editorial?.notice && (editorial?.schedule || editorial?.season || editorial?.venue || venueLinks.length > 0 || program?.schoolWebsite) && (
        <FootballGameNightGuide
          slug={slug}
          footballName={footballName}
          schedule={editorial?.schedule}
          season={editorial?.season}
          venue={editorial?.venue}
          venueLink={venueLinks[0]}
          schoolWebsite={program?.schoolWebsite}
          hasSeasonSection={!!program}
          summaryAlreadyShown={!!editorial?.season}
          suppressCommercialOffers={slug === 'comal-canyon-lake' || slug === 'aubrey'}
          eventTicketNoticeUrl={slug === 'comal-canyon-lake' && nextListedFixture?.date === '2026-11-20' ? 'https://www.lgisd.net/o/lhs/article/3260936' : undefined}
        />
      )}

      {!editorial?.notice && slug !== 'frisco-lone-star' && slug !== 'comal-canyon-lake' && slug !== 'aubrey' && <FootballMonetizationSlot
        surfacePath={`/texas-high-school-football-teams/${slug}`}
        hasSponsor={!!sponsorPlacement}
      />}

      {/* Put verified visitor actions and the actual season ahead of history and enrollment. */}
        <dl aria-label={displayName + ' verified football facts'} className="grid grid-cols-2 gap-x-5 border-b border-border py-3 text-sm sm:grid-cols-3 lg:grid-cols-6">
          {associationLabel && <Fact label="Governing body" value={associationLabel} />}
          {program && <Fact label={editorial?.programStatus === 'historical' ? "Published historical alignment" : "Current alignment"} value={alignmentLabel(program)} />}
          {!program && privateAlignment && <Fact label="Current alignment" value={privateAlignmentLabel(privateAlignment)} />}
          {program && <Fact label={editorial?.programStatus === 'historical' ? "Published district" : "Football district"} value={String(program.district)} />}
          {program?.uilEnrollment && <Fact label="UIL enrollment" value={program.uilEnrollment.toLocaleString('en-US')} />}
          {!program && privateAlignment?.districtLabel && <Fact label="Football district" value={privateAlignment.districtLabel} />}
          <Fact label="Format" value={program?.footballType || privateAlignment?.footballType} />
          {editorial?.coach && <Fact label="Head coach" value={editorial.coach.name} />}
        </dl>

      {slug !== 'frisco-lone-star' && slug !== 'comal-canyon-lake' && slug !== 'aubrey' && sponsorPlacement ? (
        <div className="border-b border-border py-6">
          <SponsoredSportsPlacement key={sponsorPlacement.id} placement={sponsorPlacement} />
        </div>
      ) : null}

      {district21Team && <District21TeamSeason schoolName={schoolName} />}

      {(program || (slug === 'all-saints-fort-worth' && editorial?.season)) && !district21Team && (editorial?.season || slug === 'frisco-lone-star' || !editorial?.notice) && <section id="football-current-season" className="scroll-mt-24 grid gap-8 border-b border-border py-8 sm:py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Current season</p>
          <h2 className="mt-2 font-display text-3xl">{editorial?.season ? '2026 results & schedule' : slug === 'frisco-lone-star' ? 'Official 2026 schedule & game-day resources' : 'Official schedule and result links'}</h2>
          {editorial?.season && <p className="mt-4 text-sm leading-7 text-muted-foreground">Season data checked <time dateTime={editorial.season.verifiedAt}>{formatFootballDate(editorial.season.verifiedAt)}</time>. Recheck the school source before travel because kickoff times and venues can change.</p>}
        </div>
        <div className="min-w-0">
          {editorial?.season ? <>
            <dl className="grid gap-px border border-border bg-border sm:grid-cols-2">
              <Snapshot label={editorial.season.recordLabel || 'Record when checked'} value={editorial.season.record} />
              <Snapshot label="Season data verified" value={formatFootballDate(editorial.season.verifiedAt)} />
            </dl>
            {FOOTBALL_SOURCE_GRAPHIC_SCHOOLS.has(slug) && <ReportedFormIllustration
              schoolName={footballName}
              games={editorial.season.games}
              sourceUrl={editorial.season.sourceUrl}
              accent={editorial.theme?.accentHex || "#64748b"}
            />}
            <div role="region" aria-label="Scrollable 2026 football results and schedule table" tabIndex={0} className="mt-5 w-full max-w-full overflow-x-auto border-y border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
              <table className="w-full min-w-[38rem] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-[0.1em] text-muted-foreground">
                  <tr><th className="px-3 py-3">Date</th><th className="px-3 py-3">Opponent</th><th className="px-3 py-3">Site</th><th className="px-3 py-3">Result / status</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {editorial.season.games.map((game) => <tr key={`${game.date}:${game.opponent}`}>
                    <td className="px-3 py-3 font-semibold"><time dateTime={footballFixtureCalendarDate(game.date) ?? undefined}>{formatFootballDate(game.date)}</time></td>
                    <td className="px-3 py-3">{slug === 'aubrey' ? <a href={footballProgramProfilePath(game.opponent)} className="font-semibold text-primary underline underline-offset-4" aria-label={`${game.opponent} football program profile`}>{game.opponent}</a> : game.opponent}{game.district ? ' *' : ''}</td>
                    <td className="px-3 py-3 text-muted-foreground">{game.site}</td>
                    <td className="px-3 py-3">{game.result
                      ? (game.matchupPath
                        ? <Link to={game.matchupPath} className="font-semibold text-primary underline underline-offset-4">{game.result} · matchup →</Link>
                        : game.result)
                      : footballFixtureCalendarStatus(game.date, todayTexas) === 'past'
                        ? <span className="text-primary">Final not yet verified — check the reporting source</span>
                        : footballFixtureCalendarStatus(game.date, todayTexas) === 'unknown'
                          ? <span className="text-primary">Fixture date not confirmed — check the reporting source</span>
                          : (game.kickoff ? `Scheduled · ${game.kickoff}` : 'Scheduled')}</td>
                  </tr>)}
                </tbody>
              </table>
            </div>
            {overdueUnverifiedGames.length > 0 && <p role="status" className="mt-3 text-sm leading-6 text-muted-foreground">{overdueUnverifiedGames.length} listed 2026 game{overdueUnverifiedGames.length === 1 ? '' : 's'} ha{overdueUnverifiedGames.length === 1 ? 's' : 've'} passed without a source-verified final in this snapshot. These are not upcoming games; the schedule and record may be incomplete.</p>}
            {editorial.season.games.some((game) => game.district) && <p className="mt-3 text-xs leading-6 text-muted-foreground">* District game. This table is a dated editorial snapshot, not a live scoreboard.</p>}
            <a href={editorial.season.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">{editorial.season.sourceLabel} ↗</a>
            {editorial.season.latestResultSourceUrl && <a href={editorial.season.latestResultSourceUrl} target="_blank" rel="noreferrer noopener" className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4">Verify latest recorded final ↗</a>}
            {!!editorial.season.resultEvidence?.length && <section aria-label="Additional reviewed football outcome sources" className="mt-5">
              <h3 className="font-semibold">Additional reviewed outcome sources</h3>
              <ul className="mt-2 space-y-3 text-sm">{editorial.season.resultEvidence.map(row => <li key={row.listedDate} data-football-outcome-evidence={row.listedDate}>
                <p><time dateTime={row.outcomeDate}>{formatFootballDate(row.outcomeDate)}</time> · {row.opponent}: {row.outcome}{row.listedDate !== row.outcomeDate ? ' (originally listed ' + formatFootballDate(row.listedDate) + ')' : ''}. Reviewed <time dateTime={row.verifiedAt}>{formatFootballDate(row.verifiedAt)}</time>.</p>
                <div className="flex flex-wrap gap-3"><a href={row.primarySourceUrl} target="_blank" rel="noreferrer noopener" aria-label={"First source for " + row.opponent + ", " + row.outcomeDate} className="text-primary underline">First source ↗</a><a href={row.secondarySourceUrl} target="_blank" rel="noreferrer noopener" aria-label={"Second source for " + row.opponent + ", " + row.outcomeDate} className="text-primary underline">Second source ↗</a></div>
              </li>)}</ul>
            </section>}
          </> : <p className="max-w-4xl text-sm leading-7 text-muted-foreground">{slug === 'frisco-lone-star'
            ? 'Frisco ISD publishes the official 2026 district-wide varsity football schedule linked below. Confirm your game, kickoff and shared venue with the school. Automated scores, win–loss records and standings are intentionally deferred and are not inferred here.'
            : slug === 'texas-wind-waco' ? 'Use the linked official TAIAO playoff bracket and Texas Wind athletics schedule for current dates and results. The two documented playoff finals are not a complete season record.' : 'TexasDefined does not publish an unverified team-specific schedule. Use UIL’s Texas Scoreboard and the school’s official athletics source for current dates and results; the UIL feed is submission-based, and it is not an official district-standings table.'}</p>}
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            {program ? <a href="https://www.uiltexas.org/maxpreps/" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">UIL Texas Scoreboard gateway ↗</a> : associationSourceUrl ? <a href={associationSourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{slug === 'texas-wind-waco' ? 'Official TAIAO football source ↗' : 'Official private-school association football source ↗'}</a> : null}
            {editorial?.schedule && <a href={editorial.schedule.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{editorial.schedule.label} ↗</a>}
            {program?.schoolWebsite && <a href={program.schoolWebsite} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Official school athletics / website ↗</a>}
            <a href="/article/texas-high-school-football-scores-schedules" className="text-primary underline underline-offset-4">How to verify scores, schedules & standings →</a>
            {program && <a href="/article/texas-high-school-football-2026-season-calendar" className="text-primary underline underline-offset-4">2026 UIL season calendar →</a>}
          </div>
        </div>
      </section>}


      {slug === 'aubrey' && editorial?.season && <AubreySeasonAuthority games={editorial.season.games} />}
      {slug === 'aubrey' && !editorial?.notice && <FootballMonetizationSlot surfacePath="/texas-high-school-football-teams/aubrey" hasSponsor={!!sponsorPlacement} />}
      {slug === 'aubrey' && sponsorPlacement && <div className="border-b border-border py-6"><SponsoredSportsPlacement key={sponsorPlacement.id} placement={sponsorPlacement} /></div>}

      {slug === 'comal-canyon-lake' && <section aria-labelledby="canyon-lake-playoff-guide" className="border-b border-border py-8 sm:py-10">
        <p className="eyebrow text-primary">Canyon Lake · 2026 playoff trail</p>
        <h2 id="canyon-lake-playoff-guide" className="mt-2 font-display text-3xl">Canyon Lake playoff results and regional semifinal</h2>
        <p className="mt-4 max-w-4xl text-sm leading-7 text-foreground">
          {canyonLakeAreaGame?.result
            ? <>The November 20 area-round game against Port Lavaca Calhoun concluded <strong>{canyonLakeAreaGame.result}</strong> for Canyon Lake at neutral-site Leopard Stadium in La Grange. The final is corroborated by independent public reporting. See the dated regional-semifinal fixture below.</>
            : canyonLakeFinalPending
              ? <>The November 20 area-round game against Port Lavaca Calhoun at <strong>Leopard Stadium in La Grange</strong> has passed, but its final score has not yet been independently verified here. The latest confirmed final remains the November 13 win over Pleasanton. Check the dated source trail; no victory, advancement or next opponent is assumed.</>
              : <>After a 49–28 bi-district win over Pleasanton, Canyon Lake was scheduled to meet Port Lavaca Calhoun on Friday, November 20 at 7 p.m. at <strong>Leopard Stadium, 805 S. Vail St., La Grange, TX 78945</strong>. The host confirmed neutral-site play, online tickets and a clear-bag policy. Recheck the announcement for changes before travel.</>}
        </p>
        {canyonLakeRegionalGame && <p className="mt-3 max-w-4xl text-sm leading-7 text-foreground">
          {canyonLakeRegionalGame.result
            ? <>The November 27 regional semifinal against Comal Davenport: <strong>{canyonLakeRegionalGame.result}</strong>.</>
            : canyonLakeRegionalGame.date < todayTexas
              ? <>The November 27 Davenport regional semifinal has passed; the result is awaiting independent verification. No score or advancement is assumed.</>
              : <>The regional semifinal against Comal Davenport is listed for <strong>Friday, November 27 at 3 p.m. Central, Warrior Coliseum, San Antonio</strong>. The November 23 Houston Chronicle pairings and both team schedules agree. Verify tickets, venue changes and accessibility with Comal ISD before travel; the La Grange ticket notice is for the previous round.</>}
        </p>}
        <div className="mt-5 flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold">
          {canyonLakeRegionalGame && <a href="https://www.houstonchronicle.com/sports/high-school/football/article/uil-texas-high-school-football-playoffs-schedule-22545644.php" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Nov. 27 regional-semifinal pairings ↗</a>}
          {canyonLakeRegionalGame && <a href="https://www.comalisd.org/apps/pages/athletics" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Comal ISD athletics &amp; stadium information ↗</a>}
          <a href="https://www.lgisd.net/o/lhs/article/3260936" target="_blank" rel="noreferrer noopener" className="text-primary font-semibold underline underline-offset-4">{canyonLakeAreaGame?.result || canyonLakeFinalPending ? 'Nov. 20 host announcement (archive)' : 'Nov. 20 playoff host notice & ticket link'} ↗</a>
          <a href="https://clhs.comalisd.org/" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">School athletics &amp; schedules ↗</a>
          {!canyonLakeFinalPending && !canyonLakeAreaGame?.result && <a href="https://clhs.comalisd.org/apps/pages/index.jsp?pREC_ID=2607625&type=d&uREC_ID=1195906" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Other Canyon Lake home-game tickets ↗</a>}
          <a href="https://www.lagrangeleopardsathletics.com/facilities" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{canyonLakeAreaGame?.result || canyonLakeFinalPending ? 'Nov. 20 Leopard Stadium rules (archive)' : 'Leopard Stadium and clear-bag rules'} ↗</a>
          <a href="https://txhsfb.net/?p=29640" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">November 20 playoff pairings ↗</a>
          {districtPath && <Link to={districtPath} className="text-primary underline underline-offset-4">2026 District 13 programs →</Link>}
          <Link to="/texas-high-school-football-teams/comal-davenport" className="text-primary underline underline-offset-4">Davenport Wolves →</Link>
          <Link to="/texas-high-school-football-teams/austin-johnson" className="text-primary underline underline-offset-4">Austin LBJ Jaguars →</Link>
          <Link to="/texas-high-school-football-teams/fredericksburg" className="text-primary underline underline-offset-4">Fredericksburg Battlin’ Billies →</Link>
          <Link to="/texas-high-school-football-teams/kerrville-tivy" className="text-primary underline underline-offset-4">Kerrville Tivy Antlers →</Link>
          <Link to="/texas-high-school-football-teams/austin-travis" className="text-primary underline underline-offset-4">Austin Travis Rebels →</Link>
          <Link to="/texas-high-school-football-teams/austin-northeast" className="text-primary underline underline-offset-4">Austin Northeast Raiders →</Link>
          <Link to="/county/comal" className="text-primary underline underline-offset-4">Comal County guide →</Link>
        </div>
      </section>}

      <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Quick answers</p>
          <h2 className="mt-2 font-display text-3xl">{displayName} football at a glance</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">These answers come from the same UIL, TEA, school, association and verified venue data used throughout this profile.</p>
        </div>
        <dl className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {quickFacts.map((fact) => <Snapshot key={`${fact.label}:${fact.value}`} label={fact.label} value={fact.value} />)}
        </dl>
      </section>

      {editorial?.overview?.length ? <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Program overview</p>
          <h2 className="mt-2 font-display text-3xl">{footballName} in 2026</h2>
        </div>
        <div>
          <div className="space-y-4">
            {editorial.overview.map((paragraph) => <p key={paragraph} className="min-w-0 max-w-4xl break-words text-sm leading-7 text-muted-foreground [overflow-wrap:anywhere]">{renderFootballFaqAnswer(paragraph)}</p>)}
          </div>
          {schoolName === 'Abilene Wylie' && <div className="mt-6 border-l-4 border-border bg-surface p-5 text-sm leading-7">
            <p className="font-display text-xl text-foreground">Which Wylie Bulldogs?</p>
            <p className="mt-2 text-muted-foreground">This is the Wylie High School program in Abilene, Taylor County—not the Wylie Pirates near Dallas or an Abilene ISD team. Wylie and Abilene Cooper are documented competitors in UIL 5A Division II District 2 for 2026–28.</p>
            <a href="/texas-high-school-football-teams/abilene-cooper" className="mt-3 inline-block font-semibold text-primary underline underline-offset-4">Explore district opponent Abilene Cooper →</a>
            <span className="mx-2 text-muted-foreground">·</span>
            <a href="https://www.wyliebulldogathletics.com/facilities" target="_blank" rel="noreferrer noopener" className="font-semibold text-primary underline underline-offset-4">Official Sandifer Stadium directions ↗</a>
          </div>}
          {schoolName === 'Abilene Texas Leadership' && <div className="mt-6 border-l-4 border-border bg-surface p-5 text-sm leading-7">
            <p className="font-display text-xl text-foreground">Which Abilene football team?</p>
            <p className="mt-2 text-muted-foreground">Texas Leadership of Abilene is a tuition-free public-charter school and a separate UIL team from Abilene High and Abilene Cooper. Its district office in San Angelo is not the Abilene secondary campus or home football stadium.</p>
            <a href="/texas-high-school-football-teams/abilene" className="mt-3 inline-block font-semibold text-primary underline underline-offset-4">Abilene High Eagles guide →</a>
            <span className="mx-2 text-muted-foreground">·</span>
            <a href="https://www.texasleadership.net/family-resources/enroll" target="_blank" rel="noreferrer noopener" className="font-semibold text-primary underline underline-offset-4">Official TLCA enrollment ↗</a>
          </div>}
          {(schoolName === 'Abilene' || schoolName === 'Abilene Cooper') && <div className="mt-6 border-l-4 border-border bg-surface p-5 text-sm leading-7">
            <p className="font-display text-xl text-foreground">The Crosstown Showdown</p>
            <p className="mt-2 text-muted-foreground">Abilene ISD documents the Abilene High–Cooper football series beginning in 1961. These two school histories are different, and the teams are assigned to different 2026–28 UIL divisions.</p>
            <a href={schoolName === 'Abilene' ? '/texas-high-school-football-teams/abilene-cooper' : '/texas-high-school-football-teams/abilene'} className="mt-3 inline-block font-semibold text-primary underline underline-offset-4">{schoolName === 'Abilene' ? 'Explore Cooper Cougars football history →' : 'Explore Abilene High Eagles football history →'}</a>
            <span className="mx-2 text-muted-foreground">·</span>
            <a href="https://www.abileneisd.org/article/1525088" target="_blank" rel="noreferrer noopener" className="font-semibold text-primary underline underline-offset-4">District's historical rivalry results ↗</a>
          </div>}
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            {editorial.coach && <a href={editorial.coach.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{editorial.coach.sourceLabel} ↗</a>}
            {editorial.schedule && <a href={editorial.schedule.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{editorial.schedule.label} ↗</a>}
            {editorial.campus && <a href={editorial.campus.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{editorial.campus.sourceLabel} ↗</a>}
          </div>
        </div>
      </section> : null}

      {editorial?.milestones && editorial.milestones.length > 0 && <section aria-label={displayName + ' verified football milestones'} className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">The program story</p>
          <h2 className="mt-2 font-display text-3xl">Milestones that shaped {displayName} football</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">Every moment is linked to its supporting source. Historical classifications, championship years and coaching records are separate from the current UIL alignment.</p>
          {editorial.theme && editorial.photo && <p className="mt-4 text-xs text-muted-foreground">{editorial.theme.label}</p>}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {['brady', 'breckenridge'].includes(slug) && (
            <figure
              className="min-w-0 border border-border bg-surface p-4 sm:p-6 md:col-span-2"
              aria-label={`${footballName}: sourced historical football milestones graphic`}
            >
              <figcaption className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Historical football · source-derived graphic</p>
                <p className="mt-1 font-display text-xl font-semibold">The documented years, not invented 2026 scores</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Original TexasDefined chronological visual. Each entry links to its attributed history source below; no school-owned logo or photograph.</p>
              </figcaption>
              <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {editorial.milestones.map((milestone) => (
                  <li
                    key={milestone.date + milestone.title}
                    className="min-w-0 border border-border border-l-4 bg-background p-3"
                    style={{ borderLeftColor: editorial.theme?.accentHex || '#64748b' }}
                    aria-label={`${milestone.date}: ${milestone.title}`}
                  >
                    <span className="font-display text-xl font-semibold text-foreground">{milestone.date}</span>
                    <p className="mt-1 break-words text-sm font-medium leading-6 text-foreground">{milestone.title}</p>
                    <a href={milestone.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-2 inline-block text-xs underline underline-offset-4">Historical source ↗</a>
                  </li>
                ))}
              </ol>
            </figure>
          )}
          {editorial.milestones.map((milestone) => <article key={milestone.date + ':' + milestone.title} className="border-l-4 bg-surface p-5 sm:p-6" style={{ borderLeftColor: editorial.theme?.accentHex }}>
            <p className="font-display text-2xl font-semibold text-surface-foreground">{milestone.date}</p>
            <h3 className="mt-3 font-display text-2xl leading-tight">{milestone.title}</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{milestone.body}</p>
            <a href={milestone.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-semibold text-surface-foreground underline underline-offset-4">{milestone.sourceLabel} ↗</a>
          </article>)}
        </div>
      </section>}

      <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">{slug === 'texas-wind-waco' ? 'Program snapshot' : 'School snapshot'}</p>
          <h2 className="mt-2 font-display text-3xl">Where this program fits</h2>
        </div>
        <div>
          {program ? <>
            <dl className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              <Snapshot label="School" value={schoolName} />
              {program.districtName && <Snapshot label="ISD / district" value={program.districtName} />}
              {(program.city || program.countyName) && <Snapshot label="Location" value={[program.city, program.countyName].filter(Boolean).join(' · ')} />}
              <Snapshot label={editorial?.programStatus === 'historical' ? "Published historical classification" : "UIL classification"} value={program.classification} />
              <Snapshot label="Football division" value={program.division ? `Division ${program.division === 1 ? 'I' : 'II'}` : 'Not pre-split in alignment'} />
              {program.uilEnrollment && <Snapshot label="UIL reported enrollment" value={program.uilEnrollment.toLocaleString('en-US')} />}
              {enrollmentFitsFinalBand !== false && <Snapshot label="UIL enrollment band" value={enrollmentBand?.label || conferenceBand || 'See current UIL cutoff table'} />}
              {enrollmentFitsFinalBand === false && <Snapshot
                label="Enrollment-based cutoff band"
                value={enrollmentBasedBand
                  ? `${alignmentLabel(enrollmentBasedBand)} · ${enrollmentBasedBand.label}`
                  : 'See official UIL cutoff table'}
              />}
              {enrollmentFitsFinalBand === false && <Snapshot label="Final football placement" value={alignmentLabel(program)} />}
              <Snapshot label="UIL district" value={String(program.district)} />
            </dl>
            {enrollmentFitsFinalBand !== false ? <p className="mt-4 text-sm leading-7 text-muted-foreground">
              TexasDefined orders the statewide directory from 6A through 1A because UIL classifications generally reflect enrollment size. For the 2026–28 cycle, this program’s final football classification{program.division ? ' and football division' : ''} corresponds to an enrollment band of <strong className="text-foreground">{enrollmentBand?.label || conferenceBand}</strong>{program.uilEnrollment ? <> and UIL reports an enrollment of <strong className="text-foreground">{program.uilEnrollment.toLocaleString('en-US')}</strong></> : null}. That ordering is not a claim that a larger-classification football program is better than a smaller-classification program. District assignments and enrollment cutoffs can change at realignment.
            </p> : <div className="mt-4 border-l-4 border-primary bg-surface p-4 text-sm leading-7 text-muted-foreground">
              <p><strong className="text-foreground">Enrollment and football placement are different here.</strong> UIL reports an enrollment of <strong className="text-foreground">{program.uilEnrollment?.toLocaleString('en-US')}</strong>{enrollmentBasedBand ? <>, which falls in the published <strong className="text-foreground">{alignmentLabel(enrollmentBasedBand)} ({enrollmentBasedBand.label})</strong> cutoff band</> : null}{program.uilSubmittedConference ? <>; the alphabetical enrollment listing records a submitted conference of <strong className="text-foreground">{program.uilSubmittedConference}</strong></> : null}. The final 2026–28 football alignment instead places the program in <strong className="text-foreground">{alignmentLabel(program)}</strong>. TexasDefined shows both facts rather than relabeling the final-placement cutoff as the school's enrollment band. The final UIL alignment controls football competition placement.</p>
            </div>}
            {program.uilSubmittedConference && program.uilSubmittedConference !== program.classification && enrollmentFitsFinalBand !== false && <p className="mt-2 text-xs leading-6 text-muted-foreground">UIL’s alphabetical enrollment listing records a submitted conference of {program.uilSubmittedConference}; TexasDefined uses the final 2026–28 football alignment ({program.classification}) for competition placement.</p>}
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              <a href={UIL_EXACT_ENROLLMENT_URL} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Official UIL alphabetical enrollment listing ↗</a>
              <a href={UIL_FOOTBALL_ENROLLMENT_BANDS_SOURCE.url} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Official UIL 2026–28 enrollment cutoffs ↗</a>
            </div>
            {slug === 'katy' && <p className="mt-4 max-w-4xl text-sm leading-7 text-muted-foreground"><strong className="text-foreground">County clarification:</strong> Katy High School's physical campus is in Fort Bend County according to the federal NCES school record. Katy ISD spans county boundaries, and state education administrative identifiers may use Harris County. The campus county shown here is geographic, not a claim that the entire school district sits in Fort Bend County. <a href="https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=482517002809" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">NCES Katy High School source ↗</a></p>}
            {(program.teaSchoolProfileUrl || program.teaDistrictProfileUrl || program.schoolWebsite || program.districtWebsite) && <div className="mt-6 border-t border-border pt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Official school research</p>
              <p className="mt-2 max-w-4xl text-sm leading-7 text-muted-foreground">Use Texas Education Agency and school-system sources for the current campus profile, district context and official contact information. AskTED is the source used to match this football program to the school and district records below.</p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
                {program.isdProfilePath && program.districtName && <a href={program.isdProfilePath} className="text-primary underline underline-offset-4">All {program.districtName} football programs →</a>}
                {program.teaSchoolProfileUrl && <a href={program.teaSchoolProfileUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">TEA school profile ↗</a>}
                {program.teaDistrictProfileUrl && <a href={program.teaDistrictProfileUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">TEA district profile ↗</a>}
                {program.schoolWebsite && <a href={program.schoolWebsite} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Official school website ↗</a>}
                {program.districtWebsite && <a href={program.districtWebsite} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Official district website ↗</a>}
              </div>
            </div>}
          </> : privateAlignment ? <div>
            <dl className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              <Snapshot label="Association" value={privateAlignment.association} />
              <Snapshot label="Football division" value={privateAlignment.divisionLabel} />
              {privateAlignment.districtLabel && <Snapshot label="Football district" value={privateAlignment.districtLabel} />}
              {privateAlignment.footballType && <Snapshot label="Format" value={privateAlignment.footballType} />}
              <Snapshot label="Season / cycle" value={privateAlignment.seasonLabel} />
              <Snapshot label="Source type" value={privateAlignment.sourceKind === 'official-association' ? 'Official association' : 'Current secondary source'} />
            </dl>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
              {slug === 'texas-wind-waco' ? 'Texas Wind is a homeschool athletics program, not a conventional school campus. TAIAO Division I North is an association region, not a UIL district.' : 'Private-school football uses its association’s own alignment system. TAPPS divisions, SPC classes and TAIAO divisions are not equivalent to UIL 1A–6A classifications.'}
            </p>
            {batch044PrivateBexar && associationSourceUrl && <a href={associationSourceUrl} target="_blank" rel="noreferrer noopener" className="mt-3 block text-sm font-semibold text-primary underline underline-offset-4">School’s TAPPS membership source ↗</a>}
            <p className="mt-2 text-xs leading-6 text-muted-foreground">Alignment checked {privateAlignment.verifiedAt}. {privateAlignment.sourceKind === 'official-association' ? 'This placement comes from the governing association.' : 'This placement is current but uses a secondary football source because the association’s embedded alignment is not directly machine-readable here.'}</p>
            <a href={privateAlignment.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4">{privateAlignment.sourceLabel} ↗</a>
          </div> : <>
            <div className="border-y border-border py-5">
              <p className="font-display text-2xl">{governingBodyHint ? [governingBodyHint, associationClassification].filter(Boolean).join(' ') : 'Non-UIL football program'}</p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
                This supplied school did not resolve to the current UIL football alignment. TexasDefined does not force private or non-UIL programs into a UIL classification. Association placement is shown only when it has been separately sourced.
              </p>
              {associationSourceUrl && <a href={associationSourceUrl} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">Official association football source ↗</a>}
            </div>
          </>}
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
            {countyPath && <a href={countyPath} className="text-primary">Open {batch044PrivateBexar ? 'Bexar County' : (!program && slug === 'tmi-episcopal' && researchedCountyLink === 'bexar') ? 'Bexar County' : schoolName === 'Katy' ? 'Fort Bend County' : schoolName === 'Abbott' ? 'Hill County' : slug === 'texas-wind-waco' ? 'McLennan County (home football venue)' : program?.countyName} guide →</a>}
            {cityGuide && <a href={'/city/' + cityGuide.slug} className="text-primary">Explore {cityGuide.name} city guide →</a>}
            {program && <a href="/find-my-school-district" className="text-primary">Verify a school district by address →</a>}
            {program?.sourceUrl && <a href={program.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary">Official UIL alignment ↗</a>}
          </div>
        </div>
      </section>

      {program && <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">{editorial?.programStatus === 'historical' ? "Historical alignment reference" : "Current district"}</p>
          <h2 className="mt-2 font-display text-3xl">{alignmentLabel(program)} · District {program.district}</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">{editorial?.programStatus === 'historical'
              ? "These schools appeared in the published 2026–28 alignment; Hedley ended secondary grades and is not presented as competing in the district."
              : editorial?.notice && /cancel|withdraw|discontinu|suspend|no varsity/i.test(editorial.notice.title)
                ? "These schools share the published 2026–28 UIL district alignment. The linked program notice governs season availability; this list is not a schedule."
                : "These are the other schools in the published 2026–28 UIL football district. This list is not a schedule of games."}</p>
          {districtPath && <nav aria-label="UIL football district" className="mt-4">
            <p className="text-sm leading-7 text-muted-foreground">{editorial?.programStatus === 'historical' ? 'Originally listed in' : 'Competes in'}{' '}
              <a href={districtPath} className="font-semibold text-primary underline underline-offset-4">
                UIL {alignmentLabel(program)} · District {program.district}
                <span className="ml-2">Open full district guide →</span>
              </a>.
            </p>
          </nav>}
        </div>
        <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {districtPeers.map((peer) => <a key={peer.profilePath} href={peer.profilePath} className="group bg-background p-5 hover:bg-surface">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-primary">{alignmentLabel(peer)} · District {peer.district}</p>
            <h3 className="mt-2 font-display text-2xl leading-tight group-hover:text-primary">{peer.schoolName}</h3>
            {getB039ListedActivityNote(peer.profilePath) && <p className="mt-2 text-xs text-muted-foreground">{getB039ListedActivityNote(peer.profilePath)}</p>}
            <p className="mt-2 text-xs text-muted-foreground">{peer.footballType} · Open profile →</p>
          </a>)}
        </div>
      </section>}


      {slug === 'katy' && <KatyStadiumGuide />}

      {slug !== 'katy' && program && venueLinks.length > 0 && <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Game venue</p>
          <h2 className="mt-2 font-display text-3xl">Football game venues</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">Texas high schools often share district stadiums. A venue listed here is a sourced school or district football relationship, not a promise that every home game is played there. Confirm the current schedule before travel.</p>
        </div>
        <div className="space-y-5">
          {venueLinks.map((venue) => <article key={venue.venueSlug} className="border-t-2 border-foreground pt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">{venue.relationshipLabel}</p>
            <h3 className="mt-2 font-display text-3xl"><a href={venue.venuePath} className="hover:text-primary">{venue.venueName}</a></h3>
            <p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground">{venue.note}</p>
            <dl className="mt-5 grid gap-px border border-border bg-border sm:grid-cols-2">
              {venue.city && <Snapshot label="City" value={venue.city} />}
              {venue.capacity && <Snapshot label="Capacity" value={venue.capacity} />}
            </dl>
            {venue.parking && <p className="mt-5 text-sm leading-7 text-muted-foreground"><strong className="text-foreground">Parking:</strong> {venue.parking}</p>}
            {venue.arrival && <p className="mt-3 text-sm leading-7 text-muted-foreground"><strong className="text-foreground">Arrival:</strong> {venue.arrival}</p>}
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              <a href={venue.venuePath} className="text-primary underline underline-offset-4">Open TexasDefined stadium guide →</a>
              <a href={venue.officialUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Official venue source ↗</a>
            </div>
            {venue.verifiedAt && <p className="mt-3 text-xs text-muted-foreground">Venue details last reviewed <time dateTime={venue.verifiedAt}>{formatFootballDate(venue.verifiedAt)}</time>.</p>}
          </article>)}
        </div>
      </section>}

      {editorial?.venue && <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">{program ? 'District venue context' : 'School venue context'}</p>
          <h2 className="mt-2 font-display text-3xl">{editorial.venue.name}</h2>
        </div>
        <div>
          <dl className="grid gap-px border border-border bg-border sm:grid-cols-2">
            <Snapshot label="Venue" value={editorial.venue.name} />
            {editorial.venue.address && <Snapshot label="Address" value={editorial.venue.address} />}
          </dl>
          <p className="mt-5 max-w-4xl text-sm leading-7 text-muted-foreground">{editorial.venue.note}</p>
          <a href={editorial.venue.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">{editorial.venue.sourceLabel} ↗</a>
          <p className="mt-3 text-xs text-muted-foreground">Venue relationship reviewed <time dateTime={editorial.venue.verifiedAt}>{formatFootballDate(editorial.venue.verifiedAt)}</time>.</p>
        </div>
      </section>}

      {editorial?.development && <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Program background</p>
          <h2 className="mt-2 font-display text-3xl">{editorial.development.title}</h2>
        </div>
        <div>
          <p className="max-w-4xl text-sm leading-7 text-muted-foreground">{editorial.development.body}</p>
          <a href={editorial.development.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">{editorial.development.sourceLabel} ↗</a>
          <p className="mt-3 text-xs text-muted-foreground">Source reviewed <time dateTime={editorial.development.verifiedAt}>{formatFootballDate(editorial.development.verifiedAt)}</time>.</p>
        </div>
      </section>}

      {((program && enrollmentLink) || (!program && privateAdmissions)) && <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Enrollment & eligibility</p>
          <h2 className="mt-2 font-display text-3xl">School enrollment and football eligibility</h2>
        </div>
        <div>
          {program ? <PublicEnrollmentSteps schoolName={schoolName} districtName={program.districtName} enrollmentLink={enrollmentLink} /> : <NonUilEnrollmentSteps schoolName={schoolName} association={privateAlignment?.association ?? governingBodyHint} admissions={privateAdmissions} />}
          <div className="mt-6 border border-border p-5 text-sm leading-7 text-muted-foreground">
            <strong className="text-foreground">Football eligibility is a separate question from school admission.</strong> Being admitted, moving into a district or receiving a transfer does not by itself establish varsity eligibility. Confirm the student's facts directly with the school and the governing athletic association before relying on a move or transfer for football.
            {program && <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
              <a href={UIL_ELIGIBILITY_URL} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">UIL eligibility standards ↗</a>
              <a href={UIL_DETAILED_ELIGIBILITY_URL} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">UIL detailed eligibility rules ↗</a>
            </div>}
          </div>
        </div>
      </section>}

      {identity && <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Mascot & identity</p>
          <h2 className="mt-2 font-display text-3xl">{slug === 'texas-wind-waco' ? 'Program identity' : 'School identity'}</h2>
        </div>
        <div>
          <dl className="grid gap-px border border-border bg-border sm:grid-cols-2">
            <Snapshot label="Mascot" value={identity.mascot} />
            <Snapshot label={slug === 'texas-wind-waco' ? 'Program colors' : 'School colors'} value={identity.colors || 'Not listed by the verified source'} />
          </dl>
          <p className="mt-4 text-xs leading-6 text-muted-foreground">Mascot evidence last reviewed <time dateTime={identity.verifiedAt}>{formatFootballDate(identity.verifiedAt)}</time>. Mascot and colors appear only when TexasDefined has a named source it can cite; color evidence may have a separate source and review date.</p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <a href={identity.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{identity.sourceLabel} ↗</a>
            {identity.colors && colorsSourceUrl && colorsSourceUrl !== identity.sourceUrl && <a href={colorsSourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{colorsSourceLabel || 'School color source'} ↗</a>}
          </div>
          {identity.colors && colorsVerifiedAt && <p className="mt-2 text-xs leading-6 text-muted-foreground">School-color evidence last reviewed <time dateTime={colorsVerifiedAt}>{formatFootballDate(colorsVerifiedAt)}</time>.</p>}
        </div>
      </section>}

      {program?.allTimeHistory && <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Program history</p>
          <h2 className="mt-2 font-display text-3xl">All-time UIL state-final record</h2>
        </div>
        <div>
          <dl className="grid gap-px border border-border bg-border sm:grid-cols-3">
            <Snapshot label="All-time state titles" value={String(program.allTimeHistory.stateTitles)} />
            <Snapshot label="All-time state finals" value={String(program.allTimeHistory.stateFinalAppearances)} />
            <Snapshot label="UIL table through" value={String(program.allTimeHistory.publishedThroughYear)} />
          </dl>
          {program.allTimeHistory.appearanceYears && <p className="mt-5 text-sm leading-7 text-muted-foreground"><strong className="text-foreground">State-final appearance years:</strong> {schoolName === 'Benjamin' ? '2022 and 2023 — both 1A Division II state championships' : program.allTimeHistory.appearanceYears}</p>}
          {program.allTimeHistory.documentedCorrection && <p className="mt-3 border-l-4 border-foreground bg-surface p-4 text-sm leading-7 text-foreground"><strong>Championship source correction:</strong> {program.allTimeHistory.documentedCorrection.note} <a href={program.allTimeHistory.documentedCorrection.sourceUrl} className="font-semibold text-primary underline underline-offset-4" target="_blank" rel="noreferrer noopener">Read the official 2003 game recap ↗</a></p>}
          {program.allTimeHistory.supplementedFinals.length > 0 && <p className="mt-3 text-xs leading-6 text-muted-foreground">TexasDefined supplements UIL’s published all-time table with {program.allTimeHistory.supplementedFinals.length} newer completed {program.allTimeHistory.supplementedFinals.length === 1 ? 'state final' : 'state finals'} from the official UIL state archive.</p>}
          <a href={program.allTimeHistory.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">UIL all-time appearances ↗</a>
        </div>
      </section>}

      {program?.recentHistory && <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Recent championship context</p>
          <h2 className="mt-2 font-display text-3xl">UIL state-final history</h2>
        </div>
        <div>
          <dl className="grid gap-px border border-border bg-border sm:grid-cols-3">
            <Snapshot label="Titles, 2018–19 to 2025–26" value={String(program.recentHistory.stateTitles)} />
            <Snapshot label="State finals" value={String(program.recentHistory.stateFinalAppearances)} />
            <Snapshot label="Most recent final" value={program.recentHistory.mostRecentFinalSeason || '—'} />
          </dl>
          <div className="mt-5 divide-y divide-border border-y border-border">
            {program.recentHistory.finals.map((final) => <div key={final.season + '-' + final.conference + '-' + final.result} className="grid gap-1 py-4 text-sm sm:grid-cols-3">
              <span className="font-semibold">{final.season}</span>
              <span>{final.result}</span>
              <span className="text-muted-foreground">{final.conference} · vs. {final.opponent} · {final.score}</span>
            </div>)}
          </div>
          <a href={program.recentHistory.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">UIL state archives ↗</a>
        </div>
      </section>}



      <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Football FAQ</p>
          <h2 className="mt-2 font-display text-3xl">{displayName} football questions</h2>
        </div>
        <div className="divide-y divide-border border-y border-border">
          {faq.map((item) => <article key={item.question} className="py-5">
            <h3 className="font-display text-2xl">{item.question}</h3>
            <p className="mt-2 max-w-4xl text-sm leading-7 text-muted-foreground">{renderFootballFaqAnswer(item.answer)}</p>
          </article>)}
        </div>
      </section>

      <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Source trail</p>
          <h2 className="mt-2 font-display text-3xl">Where this profile gets its facts</h2>
        </div>
        <div>
          <p className="max-w-4xl text-sm leading-7 text-muted-foreground">TexasDefined separates current competition data from school identity, enrollment, venue and live-season sources so one stale source cannot silently control the whole profile.</p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
            {program?.sourceUrl && <a href={program.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">UIL alignment source ↗</a>}
            {program?.teaSchoolProfileUrl && <a href={program.teaSchoolProfileUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">TEA school profile ↗</a>}
            {program?.teaDistrictProfileUrl && <a href={program.teaDistrictProfileUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">TEA district profile ↗</a>}
            {identity && <a href={identity.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{slug === 'texas-wind-waco' ? 'Program mascot / identity source ↗' : 'School mascot / identity source ↗'}</a>}
            {identity?.colors && colorsSourceUrl && colorsSourceUrl !== identity.sourceUrl && <a href={colorsSourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">School color source ↗</a>}
            {privateAlignment && <a href={privateAlignment.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Association alignment source ↗</a>}
            {editorial?.coach && <a href={editorial.coach.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Coach source ↗</a>}
            {editorial?.campus && <a href={editorial.campus.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Campus source ↗</a>}
            {editorial?.schedule && <a href={editorial.schedule.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Team schedule source ↗</a>}
            {editorial?.season && <a href={editorial.season.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Season snapshot source ↗</a>}
            {editorial?.venue && <a href={editorial.venue.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Team venue source ↗</a>}
            {venueLinks.map((venue) => <a key={venue.officialUrl} href={venue.officialUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{venue.venueName} source ↗</a>)}
            {program && <a href="https://www.uiltexas.org/maxpreps/" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">UIL Texas Scoreboard ↗</a>}
            {!program && privateAlignment?.association === 'TAPPS' && <a href="https://www.tapps.biz/athletics/football/" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Official TAPPS football ↗</a>}
            {slug === 'san-antonio-central-catholic' && <a href="https://www.cchs-satx.org/apps/pages/Athletics" target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">Central Catholic official athletics ↗</a>}
          </div>
          <p className="mt-4 text-xs leading-6 text-muted-foreground">Schedules, coaching staffs, attendance boundaries and venue assignments can change within a season. Use the dated school or district source when a decision depends on current information.</p>
        </div>
      </section>

      {(slug === 'frisco-lone-star' || slug === 'comal-canyon-lake') && <section aria-label="Independent page sponsors and TexasDefined shop" className="border-b border-border py-8">
        {!editorial?.notice && <FootballMonetizationSlot
          surfacePath={`/texas-high-school-football-teams/${slug}`}
          hasSponsor={!!sponsorPlacement}
        />}
        {sponsorPlacement && <div className="mt-6"><SponsoredSportsPlacement key={sponsorPlacement.id} placement={sponsorPlacement} /></div>}
      </section>}

      <section className="py-10">
        <p className="eyebrow text-primary">Keep researching</p>
        <h2 className="mt-2 font-display text-3xl">Put {displayName} in the statewide football picture</h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Related href="/texas-high-school-football-teams" title="All 1,268 UIL programs" body="Browse every current UIL football school, ordered from 6A through 1A, or search by school, ISD, city or county." />
          <Related href="/article/texas-high-school-football-scores-schedules" title="Current scores & schedules" body={program ? "Use the UIL Texas Scoreboard plus school sources for current results, weekly schedules and final game-day verification." : "Compare statewide football coverage; confirm non-UIL game information with the school and its governing association."} />
          <Related href="/article/texas-high-school-football-classifications-1a-6a" title="How 1A through 6A work" body="Understand enrollment classifications, divisions, districts and realignment." />
          <Related href="/article/texas-high-school-football-playoffs-explained" title="How the playoffs work" body="Follow district qualification, bi-district and the state bracket." />
          <Related href="/texas-high-school-football-championship-history" title="UIL championship history" body="Compare all-time state titles and state-final appearances for current UIL programs using official UIL history sources." />
          {(program?.footballType === '6-Man' || privateAlignment?.footballType === '6-Man') && <Related href="/article/texas-six-man-football-rules-explained" title="Six-man football rules" body="Understand the field, first-down distance, exchange rule, scoring and mercy rule." />}
          <Related href="/sports-venues/high-school-football" title="Texas football stadiums" body="Browse venue guides and game-day planning information." />
          <Related href="/sports/friday-night-lights" title="Friday Night Lights, Defined" body="Explore the wider culture, traditions and season around Texas high school football." />
        </div>

      </section>
    </article>
    </Container>
  );
}

function PublicEnrollmentSteps({
  schoolName,
  districtName,
  enrollmentLink,
}: {
  schoolName: string;
  districtName?: string;
  enrollmentLink?: {
    enrollmentUrl: string;
    sourceLabel: string;
    verifiedAt: string;
    schoolYear?: string;
  } | null;
}) {
  const district = districtName || 'the school district';
  const steps = [
    ['Confirm the school assignment', `Use an official district boundary or campus-assignment tool to confirm that the residence is served by ${schoolName}. A city name or ZIP code is not enough.`],
    ['Use the district’s current registration process', `Complete enrollment through ${district}'s official new-student process and verify the assigned campus directly with the district.`],
    ['Verify football eligibility separately', 'Enrollment, transfer approval and varsity eligibility are different decisions. Ask the school athletic office how UIL residency, transfer and previous-participation rules apply to the student.'],
  ];
  if (!enrollmentLink) return null;
  return <>
    <div className="mb-6 border border-border p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Official district enrollment</p>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        District enrollment source last reviewed <time dateTime={enrollmentLink.verifiedAt}>{formatFootballDate(enrollmentLink.verifiedAt)}</time>{enrollmentLink.schoolYear ? ` for the ${enrollmentLink.schoolYear} school year` : ''}. Use the district page for current forms, deadlines and required documents.
      </p>
      <a href={enrollmentLink.enrollmentUrl} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">
        Start with {enrollmentLink.sourceLabel} ↗
      </a>
    </div>
    <StepList steps={steps} />
  </>;
}

function NonUilEnrollmentSteps({
  schoolName,
  association,
  admissions,
}: {
  schoolName: string;
  association?: string;
  admissions?: {
    admissionsUrl: string;
    sourceLabel: string;
    verifiedAt: string;
    applicationCycle?: string;
  } | null;
}) {
  const steps = [
    ['Use the school’s official admissions process', `Start with ${schoolName}'s admissions office for current dates, requirements, availability and fees.`],
    ['Confirm the current football program', `Verify that the school is fielding football in the intended season and confirm its current ${association ?? 'athletic association'} placement and schedule.`],
    ['Verify athletic eligibility separately', 'Admission does not automatically establish athletic eligibility. Ask the school how transfer, age, residence, prior participation and association rules apply to the student.'],
  ];
  return <>
    {admissions && <div className="mb-6 border border-border p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Official school admissions</p>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        TexasDefined verified this school admissions source on <time dateTime={admissions.verifiedAt}>{formatFootballDate(admissions.verifiedAt)}</time>{admissions.applicationCycle ? ` for the ${admissions.applicationCycle} application cycle` : ''}. Use the school page for current application dates, requirements, availability and fees.
      </p>
      <a href={admissions.admissionsUrl} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">
        Start with {admissions.sourceLabel} ↗
      </a>
    </div>}
    <StepList steps={steps} />
  </>;
}

function StepList({ steps }: { steps: Array<[string, string]> }) {
  return <ol className="divide-y divide-border border-y border-border">
    {steps.map(([title, body], index) => <li key={title} className="grid gap-3 py-5 sm:grid-cols-[3rem_1fr]">
      <span className="font-display text-3xl text-primary">{String(index + 1).padStart(2, '0')}</span>
      <div><h3 className="font-display text-xl">{title}</h3><p className="mt-1 text-sm leading-7 text-muted-foreground">{body}</p></div>
    </li>)}
  </ol>;
}

function ReportedFormIllustration({
  schoolName,
  games,
  sourceUrl,
  accent,
}: {
  schoolName: string;
  games: Array<{ date: string; opponent: string; district?: boolean; result?: string }>;
  sourceUrl: string;
  accent: string;
}) {
  // Only source-attributed game results and administrative awards; unreported or cancelled
  // fixtures cannot be presented as played. Forfeits are expressly labeled as non-played.
  const finals = games.filter((game) => /^[WLT] /.test(game.result || ''));
  if (finals.length === 0) return null;
  return <figure className="mt-6 border border-border bg-surface p-4 sm:p-6" aria-label={schoolName + ': dated visual timeline of reported 2026 football finals'}>
    <figcaption className="mb-4">
      <span className="text-xs font-semibold uppercase text-muted-foreground">2026 results · visual snapshot</span>
      <p className="mt-2 font-display text-xl font-semibold text-surface-foreground">The games behind the record</p>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">Original TexasDefined source-derived graphic. W = win, L = loss, T = tie. Any expressly labeled forfeit is an awarded administrative outcome, not a played score. Not a live scoreboard or certified district standings.</p>
    </figcaption>
    <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {finals.map((game) => {
        const outcome = game.result?.[0] || '';
        const label = outcome === 'W' ? 'Win' : outcome === 'L' ? 'Loss' : 'Tie';
        return <li key={game.date + '-' + game.opponent} className="min-w-0 border border-border border-l-4 bg-background p-2" style={{ borderLeftColor: accent }} aria-label={game.date + ', ' + label + ' against ' + game.opponent + ', ' + game.result}>
          <div className="flex items-center justify-between gap-1">
            <span className="font-display text-2xl font-semibold text-foreground">{outcome}</span>
            <span className="text-xs font-semibold text-muted-foreground">{game.date.slice(5)}</span>
          </div>
          <p className="mt-1 break-words text-xs font-semibold leading-5 text-foreground">{game.opponent}</p>
          <p className="mt-1 break-words text-xs tabular-nums text-muted-foreground">{game.result?.slice(2)}{game.district ? ' · District' : ''}</p>
        </li>;
      })}
    </ol>
    <p className="mt-4 text-xs leading-5 text-muted-foreground">Shows source-reported completed and awarded outcomes entered into this school record. Forfeits are labeled, not actual played scores; scheduled, cancelled and unverified games are excluded. <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Review the cited results source ↗</a></p>
  </figure>;
}

type FootballEditorialPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  credit: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
};

function FootballSourcedPhoto({ photo, priority }: { photo: FootballEditorialPhoto; priority: boolean }) {
  return <figure className="min-w-0 overflow-hidden border border-border bg-surface">
    <div className="relative overflow-hidden bg-muted" style={{ height: 'clamp(210px, 30vw, 330px)' }}>
      <img
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        className={photo.width < 400 ? 'mx-auto block h-full w-auto max-w-full object-contain' : 'block h-full w-full object-cover'}
      />
    </div>
    <figcaption className="p-4 text-xs leading-6 text-muted-foreground">
      {photo.caption}{' '}Photo by <a href={photo.sourceUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{photo.credit}</a>.{' '}
      <a href={photo.licenseUrl} target="_blank" rel="noreferrer noopener" className="text-primary underline underline-offset-4">{photo.license}</a>.
    </figcaption>
  </figure>;
}

function FootballIdentityPanel({
  footballName,
  alignment,
  footballType,
  mascot,
  accentHex,
  verifiedColors,
  canyonLake = false,
}: {
  footballName: string;
  alignment: string;
  footballType?: string;
  mascot?: string;
  accentHex?: string;
  verifiedColors?: string;
  canyonLake?: boolean;
}) {
  return (
    <figure className="min-w-0">
      <div
        className="relative overflow-hidden border border-border bg-foreground text-background"
        style={canyonLake ? {
          minHeight: 240,
          borderTopWidth: 6,
          borderTopColor: '#D6B35F',
          backgroundColor: '#123B2A',
          backgroundImage: 'linear-gradient(135deg, #123B2A, #246A46 60%, #154631)',
        } : accentHex ? { minHeight: 240, borderTopWidth: 6, borderTopColor: accentHex } : { minHeight: 240, borderTopWidth: 6 }}
      >
        {canyonLake && <><img src="/images/high-school-football/comal-canyon-lake-2026.svg" alt="" aria-hidden="true" width={1600} height={900} loading="eager" decoding="async" className="absolute inset-0 h-full w-full object-cover" /><div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(11,31,24,.95) 0%, rgba(13,37,26,.89) 38%, rgba(9,40,29,.38) 100%)' }} /></>}
        <div className="relative flex flex-col justify-between p-6" style={{ minHeight: 240 }}>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-background">TexasDefined football profile</p>
          <div>
            <p className="max-w-3xl font-display text-3xl leading-tight">{footballName}</p>
            <div className="mt-4 flex flex-wrap gap-4 gap-y-2 text-xs font-semibold uppercase tracking-[0.12em] text-background">
              <span>{alignment}</span>
              {footballType && <span>{footballType}</span>}
              {mascot && <span>Verified mascot: {mascot}</span>}
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-xs leading-5 text-muted-foreground">
        {canyonLake ? 'Original green-and-gold TexasDefined Hill Country football-field illustration: no school crest, mascot artwork, player likeness or unlicensed school photograph.' : 'Original TexasDefined typographic football identity panel. No school logo, mascot artwork or school-owned photograph is reproduced.'}
        {verifiedColors ? <> The accent uses a restrained TexasDefined palette interpretation of the sourced school colors ({verifiedColors}); it is not an official school brand hex.</> : null}
      </figcaption>
    </figure>
  );
}

function Fact({ label, value }: { label: string; value?: string }) {
  return value ? <div className="border-b border-border py-3 last:border-b-0 lg:first:pt-0"><dt className="text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div> : null;
}

function Snapshot({ label, value }: { label: string; value: string }) {
  return <div className="bg-background p-5"><dt className="text-xs uppercase tracking-[0.1em] text-muted-foreground">{label}</dt><dd className="mt-2 font-semibold">{value}</dd></div>;
}

function Related({ href, title, body }: { href: string; title: string; body: string }) {
  return <a href={href} className="border-t-2 border-foreground pt-4"><h3 className="font-display text-2xl hover:text-primary">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p></a>;
}

const FOOTBALL_DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatFootballDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? value : FOOTBALL_DATE_FORMATTER.format(date);
}

function alignmentLabel(program: { classification: string; division: 1 | 2 | null }) {
  return program.division ? `${program.classification} Division ${program.division === 1 ? 'I' : 'II'}` : program.classification;
}

function privateAlignmentLabel(alignment: { association: string; divisionLabel: string; districtLabel?: string }) {
  return `${alignment.association} ${alignment.divisionLabel}${alignment.districtLabel ? ` · ${alignment.districtLabel}` : ''}`;
}

function countySlug(value: string) {
  return value
    .replace(/\s+County$/i, '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
