import { getB039HeldFootballProfile, isB039PathwayRemovedSlug } from './b039-held-football-status';
import { getB050ProgramProfile, isB050NotCurrentUil } from './batch050-program-status';
import { getB052ProgramProfile } from './batch052-program-status';
import { getBatch035FootballEditorial } from './program-editorial-b035';
import { getBatch036FootballEditorial } from './program-editorial-b036';
import { getBatch037FootballEditorial } from './program-editorial-b037';
import { getBatch038FootballEditorial } from './program-editorial-b038';
import { getBatch040FootballEditorial } from './program-editorial-b040';
import { getBatch041FootballEditorial } from './program-editorial-b041';
import { getBatch042FootballEditorial } from './program-editorial-b042';
import { getBatch043FootballEditorial } from './program-editorial-b043';
import { getBatch046FootballEditorial, getBatch046OfficialPrivateAlignment } from './program-editorial-b046';
import { getBatch047FootballEditorial } from './program-editorial-b047';
import { getBatch053FootballEditorial } from './program-editorial-b053';
import { getBatch051FootballEditorial } from './batch051-runtime-prep';
import { getBatch048FootballEditorial, getBatch048OfficialPrivateAlignment } from './program-editorial-b048';
import { getBatch049AcceptedFootballEditorial, getBatch049ProgramPrivateAlignment } from './batch049-program-scope';
import { getBatch050DraftFootballEditorial } from './program-editorial-b050';
import { getBatch052FootballEditorial } from './program-editorial-b052';
import { getBatch045FootballEditorial } from './program-editorial-b045';
import { getBatch044FootballEditorial, getBatch044TappsMembership, getBatch044OfficialTappsAlignment } from './program-editorial-b044';
import { getBatch039FootballEditorial } from './program-editorial-b039';
import { getBatch034FootballEditorial } from './program-editorial-b034';
import { getHeldMesquitePtaaProfile, MESQUITE_PTAA_FOOTBALL_SLUG } from './mesquite-ptaa-football-status';
import { FOOTBALL_PROGRAM_EDITORIAL_B033_FIFTH_FIVE } from './program-editorial-b033-fifth-five';
import { FOOTBALL_PROGRAM_EDITORIAL_B033_FOURTH_FIVE } from './program-editorial-b033-fourth-five';
import { FOOTBALL_PROGRAM_EDITORIAL_B033_THIRD_FIVE } from './program-editorial-b033-third-five';
import { FOOTBALL_PROGRAM_EDITORIAL_B033_SECOND_FIVE } from './program-editorial-b033-second-five';
import type { FootballProgramEditorial } from './program-editorial';
import { FOOTBALL_PROGRAM_EDITORIAL_B033_FIRST_FIVE } from './program-editorial-b033-first-five';
import { getBatch032Editorial } from './program-editorial-b032-loader';
import { getBatch031Editorial } from './program-editorial-b031-loader';
import { getBatch030Editorial } from './program-editorial-b030-loader';
import { getBatch029FifthFiveEditorial } from './program-editorial-b029-fifth-five';
import { getBatch029FourthFiveEditorial } from './program-editorial-b029-fourth-five';
import { getBatch029ThirdFiveEditorial } from './program-editorial-b029-third-five';
import { getBatch029SecondFiveEditorial } from './program-editorial-b029-second-five';
import { getBatch029FirstFiveEditorial } from './program-editorial-b029-first-five';
import { getBatch027FifthFiveEditorial } from './program-editorial-b027-fifth-five';
import { getBatch027FourthFiveEditorial } from './program-editorial-b027-fourth-five';
import { getBatch027ThirdFiveEditorial } from './program-editorial-b027-third-five';
import { getBatch027SecondFiveEditorial } from './program-editorial-b027-second-five';
import { getBatch028FirstFiveEditorial } from './program-editorial-b028-first-five';
import { getBatch028SecondFiveEditorial } from './program-editorial-b028-second-five';
import { getBatch028ThirdFiveEditorial } from './program-editorial-b028-third-five';
import { getBatch028FourthFiveEditorial } from './program-editorial-b028-fourth-five';
import { getBatch028FifthFiveEditorial } from './program-editorial-b028-fifth-five';
import { getBatch027FirstFiveEditorial } from './program-editorial-b027-first-five';
import { getBatch025FifthFiveEditorial } from './program-editorial-b025-fifth-five';
import { getBatch025FourthFiveEditorial } from './program-editorial-b025-fourth-five';
import { getBatch025ThirdFiveEditorial } from './program-editorial-b025-third-five';
import { getBatch025SecondFiveEditorial } from './program-editorial-b025-second-five';
import { getBatch026FifthFiveEditorial } from './program-editorial-b026-fifth-five';
import { getBatch026FourthFiveEditorial } from './program-editorial-b026-fourth-five';
import { getBatch026ThirdFiveEditorial } from './program-editorial-b026-third-five';
import { getBatch026SecondFiveEditorial } from './program-editorial-b026-second-five';
import { getBatch026FirstFiveEditorial } from './program-editorial-b026-first-five';
import { getBatch025FirstFiveEditorial } from './program-editorial-b025-first-five';
import { getBatch024FifthFiveEditorial } from './program-editorial-b024-fifth-five';
import { getBatch024FourthFiveEditorial } from './program-editorial-b024-fourth-five';
import { getBatch024ThirdFiveEditorial } from './program-editorial-b024-third-five';
import { getBatch024SecondFiveEditorial } from './program-editorial-b024-second-five';
import { getBatch024FirstFiveEditorial } from './program-editorial-b024-first-five';
import { getBatch023ThirdFiveEditorial } from './program-editorial-b023-third-five';
import { getBatch023FourthFiveEditorial } from './program-editorial-b023-fourth-five';
import { getBatch023FifthFiveEditorial } from './program-editorial-b023-fifth-five';
import { getBatch023SecondFiveEditorial } from './program-editorial-b023-second-five';
import { getBatch023FirstFiveEditorial } from './program-editorial-b023-first-five';
import { getBatch022FifthFiveEditorial } from './program-editorial-b022-fifth-five';
import { getBatch022FourthFiveEditorial } from './program-editorial-b022-fourth-five';
import { getBatch022ThirdFiveEditorial } from './program-editorial-b022-third-five';
import { getBatch022SecondFiveEditorial } from './program-editorial-b022-second-five';
import { getBatch022FirstFiveEditorial } from './program-editorial-b022-first-five';
import { getBatch021FifthFiveEditorial } from './program-editorial-b021-fifth-five';
import { getBatch021FourthFiveEditorial } from './program-editorial-b021-fourth-five';
import { getBatch021ThirdFiveEditorial } from './program-editorial-b021-third-five';
import { getBatch021SecondFiveEditorial } from './program-editorial-b021-second-five';
import { getBatch021FirstFiveEditorial } from './program-editorial-b021-first-five';
import { getFeaturedFootballProgramProfile } from './featured-program-profile.server';
import {
  FEATURED_HIGH_SCHOOL_FOOTBALL_PROGRAMS,
  getFeaturedFootballProgram,
  normalizeFeaturedFootballName,
} from './featured-programs';
import { searchFootballPrograms, type FootballProgramDirectoryResult } from './football-directory.server';
import { getOfficialFootballEnrollmentLink } from './official-enrollment-links';
import { getVerifiedFootballVenueLinks, type VerifiedFootballVenueLink } from './football-venue-links.server';
import { footballDistrictProfilePath } from './football-districts.server';
import type { VerifiedPrivateFootballAlignment } from './private-football-alignments';
import type { VerifiedPrivateSchoolAdmissions } from './private-school-admissions';
import { footballClassificationRank, footballProgramProfilePath, footballProgramSlug } from './program-slugs';
import { UIL_FOOTBALL_EXACT_ENROLLMENTS_2026_28 } from './uil-football-enrollments-2026.generated';
import { getVerifiedFootballSchoolIdentity } from './school-identities';
import { getFootballProgramEditorial } from './program-editorial';
import { alpine2026Scorecard } from './program-editorial-alpine-2026';
import { footballMatchups } from './football-matchups';
import { applyFootballMatchupSnapshot, applyVerifiedDistrictFinalsToTeam } from './football-team-season-overlay';
import { getDistrictFootballGames } from './football-district-game-week';
import { loadBatch008FootballProgramEditorial } from './program-editorial-b008-loader.server';
import { loadBatch009FootballProgramEditorial } from './program-editorial-b009-loader.server';
import { loadBatch010FootballProgramEditorial } from './program-editorial-b010-loader.server';
import { loadBatch011FootballProgramEditorial } from './program-editorial-b011-loader.server';
import { getCanyonLakeFootballEditorial } from './program-editorial-comal-canyon-lake';
import { loadBatch012FootballProgramEditorial } from './program-editorial-b012-loader.server';
import { loadBatch013FootballProgramEditorial } from './program-editorial-b013-loader.server';
import { loadBatch014FootballProgramEditorial } from './program-editorial-b014-loader.server';
import { loadBatch015FootballProgramEditorial } from './program-editorial-b015-loader.server';
import { getBatch016EarlyEditorial } from './program-editorial-b016-early';
import { getBatch016GroupOneEditorial } from './program-editorial-b016-group1';
import { getBatch016EarthEditorial } from './program-editorial-b016-earth';
import { getBatch016SecondFiveEditorial } from './program-editorial-b016-group2';
import { getBatch016ThirdFiveEditorial } from './program-editorial-b016-group3';
import { getBatch016FourthFiveEditorial } from './program-editorial-b016-group4';
import { getBatch016FifthFiveEditorial } from './program-editorial-b016-group5';
import { getBatch017FirstFiveEditorial } from './program-editorial-b017-group1';
import { getBatch017SecondFiveEditorial } from './program-editorial-b017-group2';
import { getBatch017ThirdFiveEditorial } from './program-editorial-b017-group3';
import { getBatch017FourthFiveEditorial } from './program-editorial-b017-group4';
import { getBatch017FifthFiveEditorial } from './program-editorial-b017-group5';
import { getBatch019FifthFiveEditorial } from './program-editorial-b019-fifth-five';
import { getBatch019FourthFiveEditorial } from './program-editorial-b019-fourth-five';
import { getBatch019ThirdFiveEditorial } from './program-editorial-b019-third-five';
import { getBatch019SecondFiveEditorial } from './program-editorial-b019-second-five';
import { getBatch020SecondFiveEditorial } from './program-editorial-b020-second-five';
import { getBatch020ThirdFiveEditorial } from './program-editorial-b020-third-five';
import { getBatch020FourthFiveEditorial } from './program-editorial-b020-fourth-five';
import { getBatch020FifthFiveEditorial } from './program-editorial-b020-fifth-five';
import { getBatch020FirstFiveEditorial } from './program-editorial-b020-first-five';
import { getBatch019FirstFiveEditorial } from './program-editorial-b019-first-five';
import { getBatch018FifthFiveEditorial } from './program-editorial-b018-fifth-five';
import { getBatch018FourthFiveEditorial } from './program-editorial-b018-fourth-five';
import { getBatch018ThirdFiveEditorial } from './program-editorial-b018-third-five';
import { getBatch018SecondFiveEditorial } from './program-editorial-b018-second-five';
import { getBatch018FirstFabensEditorial } from './program-editorial-b018-fabens';
import { getBatch018FairfieldEditorial } from './program-editorial-b018-fairfield';
import { getBatch018FalfurriasEditorial } from './program-editorial-b018-falfurrias';
import { getBatch018FallsCityEditorial } from './program-editorial-b018-falls-city';
import { getBatch018FarmersvilleEditorial } from './program-editorial-b018-farmersville';
import { loadBatch012GroupTwoEditorial } from './program-editorial-b012-group2-loader.server';
import { loadBatch012Group3FootballProgramEditorial } from './program-editorial-b012-group3-loader.server';
import { loadBatch012Group4FootballProgramEditorial } from './program-editorial-b012-group4-loader.server';
import { loadBatch012Group5FootballProgramEditorial } from './program-editorial-b012-group5-loader.server';
import { applyAubreyAutoResults } from './aubrey-auto-results';
import { applyManuallyVerifiedFootballFinals } from './football-manually-verified-final-overlay';
import { buildFootballProfileFaq, buildFootballProfileQuickFacts, buildFootballProfileSummary } from './football-profile-content';
import {
  UIL_FOOTBALL_EXPECTED_COUNTS,
  UIL_FOOTBALL_PROGRAMS_2026,
  type UilFootballProgram,
} from './uil-football-alignments-2026.server';

export type FootballProgramProfilePeer = {
  schoolName: string;
  classification: UilFootballProgram['classification'];
  division: UilFootballProgram['division'];
  district: number;
  footballType: UilFootballProgram['footballType'];
  profilePath: string;
};

export type FootballProgramProfile = {
  slug: string;
  displayName: string;
  program: FootballProgramDirectoryResult | null;
  identity: ReturnType<typeof getVerifiedFootballSchoolIdentity> | null;
  enrollmentLink: ReturnType<typeof getOfficialFootballEnrollmentLink> | null;
  districtPeers: FootballProgramProfilePeer[];
  districtPath: string | null;
  venueLinks: VerifiedFootballVenueLink[];
  governingBodyHint?: 'SPC' | 'TAPPS' | 'TCAL';
  associationClassification?: string;
  associationSourceUrl?: string;
  privateAlignment: VerifiedPrivateFootballAlignment | null;
  privateAdmissions: VerifiedPrivateSchoolAdmissions | null;
  editorial: ReturnType<typeof getFootballProgramEditorial>;
  profileSummary: string;
  quickFacts: ReturnType<typeof buildFootballProfileQuickFacts>;
  faq: ReturnType<typeof buildFootballProfileFaq>;
};

export type FootballProgramDirectoryEntry = {
  slug: string;
  profilePath: string;
  schoolName: string;
  classification: UilFootballProgram['classification'];
  division: UilFootballProgram['division'];
  district: number;
  footballType: UilFootballProgram['footballType'];
  uilEnrollment: number;
};

const PROGRAM_BY_SLUG = new Map<string, UilFootballProgram>();

for (const program of UIL_FOOTBALL_PROGRAMS_2026) {
  const slug = footballProgramSlug(program.schoolName);
  if (!slug) throw new Error(`UIL football program is missing a canonical slug: ${program.schoolName}`);
  const existing = PROGRAM_BY_SLUG.get(slug);
  if (existing) {
    throw new Error(`UIL football program slug collision: ${existing.schoolName} and ${program.schoolName} -> ${slug}`);
  }
  PROGRAM_BY_SLUG.set(slug, program);
}

if (PROGRAM_BY_SLUG.size !== 1268) {
  throw new Error(`UIL football profile index expected 1,268 programs; found ${PROGRAM_BY_SLUG.size}.`);
}

function findLegacyUilProgram(slug: string) {
  const legacy = getFeaturedFootballProgram(slug);
  if (!legacy) return null;
  const aliases = new Set(
    [legacy.displayName, legacy.searchName, ...legacy.aliases]
      .map(normalizeFeaturedFootballName)
      .filter(Boolean),
  );
  return UIL_FOOTBALL_PROGRAMS_2026.find((program) =>
    aliases.has(normalizeFeaturedFootballName(program.schoolName)),
  ) ?? null;
}

function findUilProgram(slug: string) {
  return PROGRAM_BY_SLUG.get(slug) ?? findLegacyUilProgram(slug);
}

function exactProgramMatch(program: UilFootballProgram, candidates: FootballProgramDirectoryResult[]) {
  return candidates.find((candidate) =>
    candidate.schoolName === program.schoolName
    && candidate.classification === program.classification
    && candidate.division === program.division
    && candidate.district === program.district,
  );
}

function districtPeers(program: UilFootballProgram): FootballProgramProfilePeer[] {
  return UIL_FOOTBALL_PROGRAMS_2026
    .filter((candidate) =>
      candidate.schoolName !== program.schoolName
      && footballProgramSlug(candidate.schoolName) !== MESQUITE_PTAA_FOOTBALL_SLUG
      && !isB039PathwayRemovedSlug(footballProgramSlug(candidate.schoolName))
      && !isB050NotCurrentUil(footballProgramSlug(candidate.schoolName))
      && candidate.classification === program.classification
      && candidate.division === program.division
      && candidate.district === program.district,
    )
    .map((candidate) => ({
      schoolName: candidate.schoolName,
      classification: candidate.classification,
      division: candidate.division,
      district: candidate.district,
      footballType: candidate.footballType,
      profilePath: footballProgramProfilePath(candidate.schoolName),
    }))
    .sort((left, right) => left.schoolName.localeCompare(right.schoolName));
}

export async function getFootballProgramProfile(slug: string): Promise<FootballProgramProfile | null> {
  const seed = findUilProgram(slug);
  const heldProfile = getHeldMesquitePtaaProfile(seed ? footballProgramSlug(seed.schoolName) : slug);
  if (heldProfile) return heldProfile;
  const b039Held = getB039HeldFootballProfile(seed ? footballProgramSlug(seed.schoolName) : slug);
  if (b039Held) return b039Held;
  const b050Status = getB050ProgramProfile(seed ? footballProgramSlug(seed.schoolName) : slug);
  if (b050Status) return b050Status;
  const b052Status = getB052ProgramProfile(seed ? footballProgramSlug(seed.schoolName) : slug);
  if (b052Status) return b052Status;

  if (!seed) {
    const legacy = await getFeaturedFootballProgramProfile(slug);
    if (!legacy) return null;
    // Featured private-school programs (such as TAPPS Castle Hills) require
    // the same source-backed batch overlay without entering the UIL dataset.
    const batch044Membership = getBatch044TappsMembership(legacy.featured.slug);
    const b046Private = getBatch046OfficialPrivateAlignment(legacy.featured.slug);
    const b048Private = getBatch048OfficialPrivateAlignment(legacy.featured.slug);
    const b049Private = getBatch049ProgramPrivateAlignment(legacy.featured.slug);
    const currentPrivateAlignment = b049Private ?? b048Private ?? b046Private ?? getBatch044OfficialTappsAlignment(legacy.featured.slug) ?? legacy.privateAlignment;
    const authoredEditorial = (b048Private ? getBatch048FootballEditorial(legacy.featured.slug) : undefined) ?? (b046Private ? getBatch046FootballEditorial(legacy.featured.slug) : undefined) ?? (batch044Membership ? getBatch044FootballEditorial(legacy.featured.slug) : undefined) ?? getBatch049AcceptedFootballEditorial(legacy.featured.slug) ?? getBatch051FootballEditorial(legacy.featured.slug) ?? getBatch041FootballEditorial(legacy.featured.slug) ?? getBatch040FootballEditorial(legacy.featured.slug) ?? getBatch043FootballEditorial(legacy.featured.slug) ?? getBatch042FootballEditorial(legacy.featured.slug) ?? getBatch039FootballEditorial(legacy.featured.slug) ?? getBatch038FootballEditorial(legacy.featured.slug) ?? getBatch037FootballEditorial(legacy.featured.slug) ?? getBatch036FootballEditorial(legacy.featured.slug) ?? getBatch032Editorial(legacy.featured.slug) ?? getBatch031Editorial(legacy.featured.slug) ?? getBatch030Editorial(legacy.featured.slug) ?? getBatch029FifthFiveEditorial(legacy.featured.slug) ?? getBatch029FourthFiveEditorial(legacy.featured.slug) ?? getBatch029ThirdFiveEditorial(legacy.featured.slug) ?? getBatch029SecondFiveEditorial(legacy.featured.slug) ?? getBatch029FirstFiveEditorial(legacy.featured.slug) ?? getBatch028FifthFiveEditorial(legacy.featured.slug) ?? getBatch028FourthFiveEditorial(legacy.featured.slug) ?? getBatch028ThirdFiveEditorial(legacy.featured.slug) ?? getBatch028SecondFiveEditorial(legacy.featured.slug) ?? getBatch028FirstFiveEditorial(legacy.featured.slug) ?? getBatch027FifthFiveEditorial(legacy.featured.slug) ?? getBatch027FourthFiveEditorial(legacy.featured.slug) ?? getBatch027ThirdFiveEditorial(legacy.featured.slug) ?? getBatch027SecondFiveEditorial(legacy.featured.slug) ?? getBatch027FirstFiveEditorial(legacy.featured.slug) ?? getBatch026FifthFiveEditorial(legacy.featured.slug) ?? getBatch026FourthFiveEditorial(legacy.featured.slug) ?? getBatch026ThirdFiveEditorial(legacy.featured.slug) ?? getBatch026SecondFiveEditorial(legacy.featured.slug) ?? getBatch026FirstFiveEditorial(legacy.featured.slug) ?? getBatch025FifthFiveEditorial(legacy.featured.slug) ?? getBatch025FourthFiveEditorial(legacy.featured.slug) ?? getBatch025ThirdFiveEditorial(legacy.featured.slug) ?? getBatch025SecondFiveEditorial(legacy.featured.slug) ?? getBatch025FirstFiveEditorial(legacy.featured.slug) ?? getBatch024FifthFiveEditorial(legacy.featured.slug) ?? getBatch024FourthFiveEditorial(legacy.featured.slug) ?? getBatch024ThirdFiveEditorial(legacy.featured.slug) ?? getBatch024SecondFiveEditorial(legacy.featured.slug) ?? getBatch024FirstFiveEditorial(legacy.featured.slug) ?? getBatch023ThirdFiveEditorial(legacy.featured.slug) ?? getBatch023FourthFiveEditorial(legacy.featured.slug) ?? getBatch023FifthFiveEditorial(legacy.featured.slug) ?? getBatch023SecondFiveEditorial(legacy.featured.slug) ?? getBatch023FirstFiveEditorial(legacy.featured.slug) ?? getBatch022SecondFiveEditorial(legacy.featured.slug) ?? getBatch022ThirdFiveEditorial(legacy.featured.slug) ?? getBatch022FourthFiveEditorial(legacy.featured.slug) ?? getBatch022FifthFiveEditorial(legacy.featured.slug) ?? getBatch022FirstFiveEditorial(legacy.featured.slug) ?? getBatch021FifthFiveEditorial(legacy.featured.slug) ?? getBatch021FourthFiveEditorial(legacy.featured.slug) ?? getBatch021ThirdFiveEditorial(legacy.featured.slug) ?? getBatch021SecondFiveEditorial(legacy.featured.slug) ?? getBatch021FirstFiveEditorial(legacy.featured.slug) ?? getBatch020SecondFiveEditorial(legacy.featured.slug) ?? getBatch020ThirdFiveEditorial(legacy.featured.slug) ?? getBatch020FourthFiveEditorial(legacy.featured.slug) ?? getBatch020FifthFiveEditorial(legacy.featured.slug) ?? getBatch020FirstFiveEditorial(legacy.featured.slug) ?? getBatch019FifthFiveEditorial(legacy.featured.slug) ?? getBatch019FourthFiveEditorial(legacy.featured.slug) ?? getBatch019ThirdFiveEditorial(legacy.featured.slug) ?? getBatch019SecondFiveEditorial(legacy.featured.slug) ?? getBatch019FirstFiveEditorial(legacy.featured.slug) ?? getBatch018FifthFiveEditorial(legacy.featured.slug) ?? getBatch018FourthFiveEditorial(legacy.featured.slug) ?? getBatch018ThirdFiveEditorial(legacy.featured.slug) ?? getBatch018SecondFiveEditorial(legacy.featured.slug)
      ?? (await loadBatch011FootballProgramEditorial(legacy.featured.slug))
      ?? (await loadBatch010FootballProgramEditorial(legacy.featured.slug))
      ?? (await loadBatch009FootballProgramEditorial(legacy.featured.slug))
      ?? getFootballProgramEditorial(legacy.featured.slug);
    const editorial = applyManuallyVerifiedFootballFinals(
      applyFootballMatchupSnapshot(authoredEditorial, legacy.featured.slug, footballMatchups),
      legacy.featured.slug,
    );
    const profileContent = {
      displayName: legacy.featured.displayName,
      program: legacy.program,
      identity: legacy.identity,
      privateAlignment: currentPrivateAlignment,
      venueLinks: [],
      editorial,
    };
    return {
      slug: legacy.featured.slug,
      displayName: legacy.featured.displayName,
      program: legacy.program,
      identity: legacy.identity,
      enrollmentLink: b049Private ? null : legacy.enrollmentLink,
      districtPeers: [],
      districtPath: null,
      venueLinks: [],
      governingBodyHint: b048Private?.association ?? b046Private?.association ?? batch044Membership?.association ?? legacy.featured.governingBodyHint,
      associationClassification: (b049Private || b048Private || b046Private || batch044Membership) ? undefined : legacy.featured.associationClassification,
      associationSourceUrl: b049Private?.sourceUrl ?? b048Private?.sourceUrl ?? b046Private?.sourceUrl ?? batch044Membership?.sourceUrl ?? legacy.featured.associationSourceUrl,
      privateAlignment: currentPrivateAlignment,
      privateAdmissions: b049Private ? null : legacy.privateAdmissions,
      editorial,
      profileSummary: b049Private ? 'Texas Wind Skyhawks is a non-campus homeschool athletics program. Its official 2026 TAIAO six-man Division I North playoff placement and two verified finals are documented below; McLennan County is the home football venue county, not a school campus.' : buildFootballProfileSummary(profileContent),
      quickFacts: b049Private ? [{label:'Program',value:'Texas Wind Skyhawks'},{label:'Current alignment',value:'TAIAO Division I (North region)'},{label:'Football format',value:'6-Man'},{label:'Home football venue county',value:'McLennan County'}] : buildFootballProfileQuickFacts(profileContent),
      faq: b049Private ? (editorial?.faq ?? []) : buildFootballProfileFaq(profileContent),
    };
  }

  const result = await searchFootballPrograms({ query: seed.schoolName, limit: 100, loadRemoteSources: false });
  const exactEnrollment = UIL_FOOTBALL_EXACT_ENROLLMENTS_2026_28[seed.sourceSchoolName];
  const matchedProgram: FootballProgramDirectoryResult = exactProgramMatch(seed, result.programs) ?? {
    ...seed,
    profilePath: footballProgramProfilePath(seed.schoolName),
    ...(exactEnrollment ? {
      uilEnrollment: exactEnrollment.enrollment,
      uilSubmittedConference: exactEnrollment.submittedConference,
    } : {}),
  };
  const canonicalSlug = footballProgramSlug(seed.schoolName);
  // Katy High's campus is in Fort Bend County (NCES campus ID 482517002809).
  // The optional TEA/UIL name join can return Harris County because Katy ISD
  // serves both counties. Correct this individual school without changing the
  // county attribution of any other Katy ISD program or the general matcher.
  // UIL calls Austin ISD's LBJ Jaguars "Austin Johnson" in its 2026–28
  // alignment. A generic name-only AskTED join can instead select an unrelated
  // Johnson campus in Round Rock ISD / Williamson County. Keep UIL's alignment
  // and enrollment, but source this particular school identity from Austin ISD.
  // Do not carry over unmatched TEA IDs, URLs, history or county metadata.
  const austinLbjProgram: FootballProgramDirectoryResult = {
    ...seed,
    profilePath: footballProgramProfilePath(seed.schoolName),
    ...(exactEnrollment ? {
      uilEnrollment: exactEnrollment.enrollment,
      uilSubmittedConference: exactEnrollment.submittedConference,
    } : {}),
    officialSchoolName: 'LBJ Early College High School',
    districtName: 'Austin ISD',
    countyName: 'Travis County',
    city: 'Austin',
    schoolWebsite: 'https://www.austinisd.org/schools/lbj',
    districtWebsite: 'https://www.austinisd.org/',
  };
  // Additional Batch 004 campus-directory join exceptions confirmed against
  // official district school rosters and NCES campus county, not ZIP code or ISD
  // headquarters. Preserve UIL program alignment, discarding mismatched TEA IDs.
  const otherCampusCorrections: Record<string, Pick<FootballProgramDirectoryResult,
    'officialSchoolName' | 'districtName' | 'countyName' | 'city' | 'schoolWebsite' | 'districtWebsite'>> = {
    // B049: the Cedar Hill secondary site has a shared TEA reporting ID; never reuse Arlington NCES.
    'trinity-leadership-cedar-hill': { officialSchoolName: 'Trinity Leadership Cedar Hill Secondary', districtName: 'Texas Leadership Public Schools', countyName: 'Dallas County', city: 'Cedar Hill', schoolWebsite: 'https://www.trinityleadership.net/cedar-hill/secondary-campus', districtWebsite: 'https://www.texasleadership.net/' },
    // Batch024: canonical UIL Houston labels are not the campus municipality or district.
    'houston-yates': { officialSchoolName: "Jack Yates High School", districtName: "Houston ISD", countyName: 'Harris County', city: "Houston", schoolWebsite: "https://yates.houstonisd.org/athletics-extracurriculars/athletics", districtWebsite: "https://www.houstonisd.org/" },
    'howe': { officialSchoolName: "Howe High School", districtName: "Howe ISD", countyName: 'Grayson County', city: "Howe", schoolWebsite: "https://www.howeisd.net/", districtWebsite: "https://www.howeisd.net/" },
    'hubbard': { officialSchoolName: "Hubbard High School", districtName: "Hubbard ISD", countyName: 'Hill County', city: "Hubbard", schoolWebsite: "https://www.hubbardisd.com/apps/pages/Athletics", districtWebsite: "https://www.hubbardisd.com/" },
    'huffman-hargrave': { officialSchoolName: "Willie J. Hargrave High School", districtName: "Huffman ISD", countyName: 'Harris County', city: "Huffman", schoolWebsite: "https://www.huffmanisd.net/departments/athletics", districtWebsite: "https://www.huffmanisd.net/" },
    'hughes-springs': { officialSchoolName: "Hughes Springs High School", districtName: "Hughes Springs ISD", countyName: 'Cass County', city: "Hughes Springs", schoolWebsite: "https://www.hsisd.net/page/Athletics", districtWebsite: "https://www.hsisd.net/" },
    'houston-westbury': { officialSchoolName: "Westbury High School", districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://westbury.houstonisd.org/about-us/principals-message", districtWebsite: 'https://www.houstonisd.org/' },
    'houston-westside': { officialSchoolName: "Westside High School", districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://westside.houstonisd.org/about-us/about-us", districtWebsite: 'https://www.houstonisd.org/' },
    'houston-wheatley': { officialSchoolName: "Phillis Wheatley High School", districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://wheatley.houstonisd.org/about-us/principals-message", districtWebsite: 'https://www.houstonisd.org/' },
    'houston-wisdom': { officialSchoolName: "Margaret Long Wisdom High School", districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://wisdom.houstonisd.org/our-athletics-extracurriculars/football", districtWebsite: 'https://www.houstonisd.org/' },
    'houston-worthing': { officialSchoolName: "Evan E. Worthing High School", districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://worthing.houstonisd.org/athletics-extracurriculars", districtWebsite: 'https://www.houstonisd.org/' },
    'houston-sterling': { officialSchoolName: "Ross Shaw Sterling High School", districtName: "Houston ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://sterling.houstonisd.org/athletics-activities", districtWebsite: "https://www.houstonisd.org/" },
    'houston-strake-jesuit': { officialSchoolName: "Strake Jesuit College Preparatory", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://www.strakejesuit.org/athletics" },
    'houston-stratford': { officialSchoolName: "Stratford High School", districtName: "Spring Branch ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://bbs.springbranchisd.com/o/ssh/article/3056488", districtWebsite: "https://www.springbranchisd.com/" },
    'houston-waltrip': { officialSchoolName: "Stephen Pool Waltrip High School", districtName: "Houston ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://waltrip.houstonisd.org/athletics-extracurriculars/ram-athletics-department", districtWebsite: "https://www.houstonisd.org/" },
    'houston-washington': { officialSchoolName: "Booker T. Washington High School", districtName: "Houston ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://washington.houstonisd.org/", districtWebsite: "https://www.houstonisd.org/" },
    'houston-northbrook': { officialSchoolName: "Northbrook High School", districtName: "Spring Branch ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://nhs.springbranchisd.com/o/nhs/article/3249465", districtWebsite: "https://www.springbranchisd.com/" },
    'houston-northside': { officialSchoolName: "Northside High School", districtName: "Houston ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://northside.houstonisd.org/about-us/school-history", districtWebsite: "https://www.houstonisd.org/" },
    'houston-scarborough': { officialSchoolName: "Scarborough High School", districtName: "Houston ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://scarboroughhs.houstonisd.org/our-school/contact-us", districtWebsite: "https://www.houstonisd.org/" },
    'houston-sharpstown': { officialSchoolName: "Sharpstown High School", districtName: "Houston ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://sharpstown.houstonisd.org/our-school/school-history", districtWebsite: "https://www.houstonisd.org/" },
    'houston-spring-woods': { officialSchoolName: "Spring Woods High School", districtName: "Spring Branch ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://swh.springbranchisd.com/o/swh/article/3058173", districtWebsite: "https://www.springbranchisd.com/" },
    'houston-math-sci-and-tech': { officialSchoolName: "Sam Houston Math, Science and Technology Center", districtName: "Houston ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://hmstc.houstonisd.org/", districtWebsite: "https://www.houstonisd.org/" },
    'houston-memorial': { officialSchoolName: "Memorial High School", districtName: "Spring Branch ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://mhs.springbranchisd.com/", districtWebsite: "https://www.springbranchisd.com/" },
    'houston-milby': { officialSchoolName: "Milby High School", districtName: "Houston ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://milby.houstonisd.org/athletics-extracurriculars/athletics", districtWebsite: "https://www.houstonisd.org/" },
    'houston-nimitz': { officialSchoolName: "Nimitz High School", districtName: "Aldine ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://nimitzhs.aldineisd.org/nimitz-football/", districtWebsite: "https://www.aldineisd.org/" },
    'houston-north-forest': { officialSchoolName: "North Forest High School", districtName: "Houston ISD", countyName: 'Harris County', city: 'Houston', schoolWebsite: "https://northforest.houstonisd.org/", districtWebsite: "https://www.houstonisd.org/" },
    'houston-aldine': { officialSchoolName: 'Aldine High School', districtName: 'Aldine ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://aldinehs.aldineisd.org/contact/', districtWebsite: 'https://www.aldineisd.org/' },
    'houston-austin': { officialSchoolName: 'Stephen F. Austin High School', districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://austin.houstonisd.org/about-us', districtWebsite: 'https://www.houstonisd.org/' },
    'houston-bellaire': { officialSchoolName: 'Bellaire High School', districtName: 'Houston ISD', countyName: 'Harris County', city: 'Bellaire', schoolWebsite: 'https://bellaire.houstonisd.org/our-school/contact-information', districtWebsite: 'https://www.houstonisd.org/' },
    'houston-benjamin-davis-sr': { officialSchoolName: 'General Benjamin O. Davis Jr. Senior High School', districtName: 'Aldine ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://davishs.aldineisd.org/contact/', districtWebsite: 'https://www.aldineisd.org/' },
    'houston-chavez': { officialSchoolName: 'Cesar E. Chavez High School', districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://chavez.houstonisd.org/our-school/contact-us', districtWebsite: 'https://www.houstonisd.org/' },
    'houston-clear-lake': { officialSchoolName: 'Clear Lake High School', districtName: 'Clear Creek ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://clearlakehs.ccisd.net/', districtWebsite: 'https://www.ccisd.net/' },
    'houston-eisenhower': { officialSchoolName: 'Dwight D. Eisenhower Senior High School', districtName: 'Aldine ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://eisenhowerhs.aldineisd.org/contact/', districtWebsite: 'https://www.aldineisd.org/' },
    'houston-furr': { officialSchoolName: 'Furr High School', districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://furr.houstonisd.org/our-school/school-history', districtWebsite: 'https://www.houstonisd.org/' },
    'houston-heights': { officialSchoolName: 'Heights High School', districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://heights.houstonisd.org/our-school/school-times', districtWebsite: 'https://www.houstonisd.org/' },
    'houston-kashmere': { officialSchoolName: 'Kashmere High School', districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://kashmere.houstonisd.org/our-school/school-history', districtWebsite: 'https://www.houstonisd.org/' },
    'houston-lamar': { officialSchoolName: 'Lamar High School', districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://lamar.houstonisd.org/our-school/school-information', districtWebsite: 'https://www.houstonisd.org/' },
    'houston-macarthur': { officialSchoolName: 'MacArthur High School', districtName: 'Aldine ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://macarthurhs.aldineisd.org/contact/', districtWebsite: 'https://www.aldineisd.org/' },
    'houston-madison': { officialSchoolName: 'James Madison High School', districtName: 'Houston ISD', countyName: 'Harris County', city: 'Houston', schoolWebsite: 'https://madison.houstonisd.org/our-school/contact-us', districtWebsite: 'https://www.houstonisd.org/' },
    // NCES 2025–26 verifies Big Sandy Harmony is Harmony ISD in Upshur County;
    // do not join the unrelated Big Sandy Wildcats or Dallardsville Big Sandy ISD.
    'big-sandy-harmony': { officialSchoolName: 'Harmony High School', districtName: 'Harmony ISD', countyName: 'Upshur County', city: 'Big Sandy', schoolWebsite: 'https://www.harmonyisd.net/o/harmony-high-school', districtWebsite: 'https://www.harmonyisd.net/' },
    // Batch 005 first-five primary-source campus safeguards: reject ambiguous directory joins.
    'ballinger': { officialSchoolName: 'Ballinger High School', districtName: 'Ballinger ISD', countyName: 'Runnels County', city: 'Ballinger', schoolWebsite: 'https://bhs.ballingerisd.net/', districtWebsite: 'https://www.ballingerisd.net/' },
    'balmorhea': { officialSchoolName: 'Balmorhea School', districtName: 'Balmorhea ISD', countyName: 'Reeves County', city: 'Balmorhea', schoolWebsite: 'https://www.bisdbears.esc18.net/football', districtWebsite: 'https://www.bisdbears.esc18.net/' },
    'bandera': { officialSchoolName: 'Bandera High School', districtName: 'Bandera ISD', countyName: 'Bandera County', city: 'Bandera', schoolWebsite: 'https://www.banderaisd.net/', districtWebsite: 'https://www.banderaisd.net/' },
    'bangs': { officialSchoolName: 'Bangs High School', districtName: 'Bangs ISD', countyName: 'Brown County', city: 'Bangs', schoolWebsite: 'https://www.bangsisd.net/', districtWebsite: 'https://www.bangsisd.net/' },
    'banquete': { officialSchoolName: 'Banquete High School', districtName: 'Banquete ISD', countyName: 'Nueces County', city: 'Banquete', schoolWebsite: 'https://bhs.banqueteisd.net/', districtWebsite: 'https://www.banqueteisd.net/' },
    'austin-northeast': {
      officialSchoolName: 'Northeast Early College High School',
      districtName: 'Austin ISD', countyName: 'Travis County', city: 'Austin',
      schoolWebsite: 'https://www.austinisd.org/schools/northeast',
      districtWebsite: 'https://www.austinisd.org/',
    },
    'austin-vandegrift': {
      officialSchoolName: 'Vandegrift High School',
      districtName: 'Leander ISD', countyName: 'Travis County', city: 'Austin',
      schoolWebsite: 'https://vhs.leanderisd.org/',
      districtWebsite: 'https://www.leanderisd.org/',
    },
    'austin-travis': {
      officialSchoolName: 'Travis Early College High School',
      districtName: 'Austin ISD', countyName: 'Travis County', city: 'Austin',
      schoolWebsite: 'https://www.austinisd.org/schools/travis',
      districtWebsite: 'https://www.austinisd.org/',
    },
    austin: {
      officialSchoolName: 'Austin High School',
      districtName: 'Austin ISD', countyName: 'Travis County', city: 'Austin',
      schoolWebsite: 'https://austin.austinschools.org/',
      districtWebsite: 'https://www.austinisd.org/',
    },
  };
  const primaryCampus = otherCampusCorrections[canonicalSlug];
  const program: FootballProgramDirectoryResult = canonicalSlug === 'katy'
    ? { ...matchedProgram, countyName: 'Fort Bend County' }
    // NCES campus 481206000703 places Bullard High in Cherokee County,
    // even when an AskTED city/ISD match returns Smith County. This changes
    // campus county only; UIL placement and TEA school identity remain intact.
    : canonicalSlug === 'bullard' ? { ...matchedProgram, countyName: 'Cherokee County' }
    : canonicalSlug === 'austin-johnson' ? austinLbjProgram
    : primaryCampus ? {
      ...seed, profilePath: footballProgramProfilePath(seed.schoolName),
      ...(exactEnrollment ? {
        uilEnrollment: exactEnrollment.enrollment,
        uilSubmittedConference: exactEnrollment.submittedConference,
      } : {}),
      ...primaryCampus,
    } : matchedProgram;
  const displayName = canonicalSlug === 'austin-johnson' ? 'Austin LBJ' : seed.schoolName;

  const identity = getVerifiedFootballSchoolIdentity(canonicalSlug) ?? null;
  const venueLinks = getVerifiedFootballVenueLinks({
    schoolName: program.schoolName,
    officialSchoolName: program.officialSchoolName,
    districtName: program.districtName,
  });
  // Preserve Batch 008's validated precedence; only replace the result on a
  // source-backed, individually implemented Batch 009 slug.
  const batch008OrBaseEditorial = (await loadBatch008FootballProgramEditorial(canonicalSlug)) ?? getFootballProgramEditorial(canonicalSlug);
  // Dedicated first-party Lone Star history/visitor guide. Keep score, W/L and
  // standings automation in its separate deferred, rights-gated pipeline.
  const loneStarEditorial = canonicalSlug === 'frisco-lone-star'
    ? (await import('./program-editorial-frisco-lone-star')).getFriscoLoneStarEditorial()
    : undefined;
  const baseEditorial = loneStarEditorial ?? getCanyonLakeFootballEditorial(canonicalSlug) ?? getBatch041FootballEditorial(canonicalSlug) ?? getBatch040FootballEditorial(canonicalSlug) ?? getBatch047FootballEditorial(canonicalSlug) ?? getBatch053FootballEditorial(canonicalSlug) ?? getBatch051FootballEditorial(canonicalSlug) ?? getBatch048FootballEditorial(canonicalSlug) ?? getBatch046FootballEditorial(canonicalSlug) ?? getBatch049AcceptedFootballEditorial(canonicalSlug) ?? getBatch050DraftFootballEditorial(canonicalSlug) ?? getBatch052FootballEditorial(canonicalSlug) ?? getBatch045FootballEditorial(canonicalSlug) ?? getBatch044FootballEditorial(canonicalSlug) ?? getBatch043FootballEditorial(canonicalSlug) ?? getBatch042FootballEditorial(canonicalSlug) ?? getBatch039FootballEditorial(canonicalSlug) ?? getBatch038FootballEditorial(canonicalSlug) ?? getBatch037FootballEditorial(canonicalSlug) ?? getBatch036FootballEditorial(canonicalSlug) ?? getBatch035FootballEditorial(canonicalSlug) ?? getBatch034FootballEditorial(canonicalSlug) ?? (FOOTBALL_PROGRAM_EDITORIAL_B033_FIRST_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug] ?? (FOOTBALL_PROGRAM_EDITORIAL_B033_SECOND_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug] ?? (FOOTBALL_PROGRAM_EDITORIAL_B033_THIRD_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug] ?? (FOOTBALL_PROGRAM_EDITORIAL_B033_FOURTH_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug] ?? (FOOTBALL_PROGRAM_EDITORIAL_B033_FIFTH_FIVE as Partial<Record<string, FootballProgramEditorial>>)[canonicalSlug] ?? getBatch032Editorial(canonicalSlug) ?? getBatch031Editorial(canonicalSlug) ?? getBatch030Editorial(canonicalSlug) ?? getBatch029FifthFiveEditorial(canonicalSlug) ?? getBatch029FourthFiveEditorial(canonicalSlug) ?? getBatch029ThirdFiveEditorial(canonicalSlug) ?? getBatch029SecondFiveEditorial(canonicalSlug) ?? getBatch029FirstFiveEditorial(canonicalSlug) ?? getBatch028FifthFiveEditorial(canonicalSlug) ?? getBatch028FourthFiveEditorial(canonicalSlug) ?? getBatch028ThirdFiveEditorial(canonicalSlug) ?? getBatch028SecondFiveEditorial(canonicalSlug) ?? getBatch028FirstFiveEditorial(canonicalSlug) ?? getBatch027FifthFiveEditorial(canonicalSlug) ?? getBatch027FourthFiveEditorial(canonicalSlug) ?? getBatch027ThirdFiveEditorial(canonicalSlug) ?? getBatch027SecondFiveEditorial(canonicalSlug) ?? getBatch027FirstFiveEditorial(canonicalSlug) ?? getBatch026FifthFiveEditorial(canonicalSlug) ?? getBatch026FourthFiveEditorial(canonicalSlug) ?? getBatch026ThirdFiveEditorial(canonicalSlug) ?? getBatch026SecondFiveEditorial(canonicalSlug) ?? getBatch026FirstFiveEditorial(canonicalSlug) ?? getBatch025FifthFiveEditorial(canonicalSlug) ?? getBatch025FourthFiveEditorial(canonicalSlug) ?? getBatch025ThirdFiveEditorial(canonicalSlug) ?? getBatch025SecondFiveEditorial(canonicalSlug) ?? getBatch025FirstFiveEditorial(canonicalSlug) ?? getBatch024FifthFiveEditorial(canonicalSlug) ?? getBatch024FourthFiveEditorial(canonicalSlug) ?? getBatch024ThirdFiveEditorial(canonicalSlug) ?? getBatch024SecondFiveEditorial(canonicalSlug) ?? getBatch024FirstFiveEditorial(canonicalSlug) ?? getBatch023ThirdFiveEditorial(canonicalSlug) ?? getBatch023FourthFiveEditorial(canonicalSlug) ?? getBatch023FifthFiveEditorial(canonicalSlug) ?? getBatch023SecondFiveEditorial(canonicalSlug) ?? getBatch023FirstFiveEditorial(canonicalSlug) ?? getBatch022SecondFiveEditorial(canonicalSlug) ?? getBatch022ThirdFiveEditorial(canonicalSlug) ?? getBatch022FourthFiveEditorial(canonicalSlug) ?? getBatch022FifthFiveEditorial(canonicalSlug) ?? getBatch022FirstFiveEditorial(canonicalSlug) ?? getBatch021FifthFiveEditorial(canonicalSlug) ?? getBatch021FourthFiveEditorial(canonicalSlug) ?? getBatch021ThirdFiveEditorial(canonicalSlug) ?? getBatch021SecondFiveEditorial(canonicalSlug) ?? getBatch021FirstFiveEditorial(canonicalSlug) ?? getBatch020SecondFiveEditorial(canonicalSlug) ?? getBatch020ThirdFiveEditorial(canonicalSlug) ?? getBatch020FourthFiveEditorial(canonicalSlug) ?? getBatch020FifthFiveEditorial(canonicalSlug) ?? getBatch020FirstFiveEditorial(canonicalSlug) ?? getBatch019FifthFiveEditorial(canonicalSlug) ?? getBatch019FourthFiveEditorial(canonicalSlug) ?? getBatch019ThirdFiveEditorial(canonicalSlug) ?? getBatch019SecondFiveEditorial(canonicalSlug) ?? getBatch019FirstFiveEditorial(canonicalSlug) ?? getBatch018FifthFiveEditorial(canonicalSlug) ?? getBatch018FourthFiveEditorial(canonicalSlug) ?? getBatch018ThirdFiveEditorial(canonicalSlug) ?? getBatch018SecondFiveEditorial(canonicalSlug) ?? getBatch018FirstFabensEditorial(canonicalSlug) ?? getBatch018FairfieldEditorial(canonicalSlug) ?? getBatch018FalfurriasEditorial(canonicalSlug) ?? getBatch018FallsCityEditorial(canonicalSlug) ?? getBatch018FarmersvilleEditorial(canonicalSlug) ?? getBatch017FirstFiveEditorial(canonicalSlug) ?? getBatch017SecondFiveEditorial(canonicalSlug) ?? getBatch017ThirdFiveEditorial(canonicalSlug) ?? getBatch017FourthFiveEditorial(canonicalSlug) ?? getBatch017FifthFiveEditorial(canonicalSlug) ?? (await loadBatch012Group5FootballProgramEditorial(canonicalSlug)) ?? getBatch016EarlyEditorial(canonicalSlug) ?? getBatch016GroupOneEditorial(canonicalSlug) ?? getBatch016EarthEditorial(canonicalSlug) ?? getBatch016SecondFiveEditorial(canonicalSlug) ?? getBatch016ThirdFiveEditorial(canonicalSlug) ?? getBatch016FourthFiveEditorial(canonicalSlug) ?? getBatch016FifthFiveEditorial(canonicalSlug) ?? (await loadBatch015FootballProgramEditorial(canonicalSlug)) ?? (await loadBatch014FootballProgramEditorial(canonicalSlug)) ?? (await loadBatch013FootballProgramEditorial(canonicalSlug)) ?? (await loadBatch012Group4FootballProgramEditorial(canonicalSlug)) ?? (await loadBatch012Group3FootballProgramEditorial(canonicalSlug)) ?? (await loadBatch012GroupTwoEditorial(canonicalSlug)) ?? (await loadBatch012FootballProgramEditorial(canonicalSlug)) ?? (await loadBatch011FootballProgramEditorial(canonicalSlug)) ?? (await loadBatch010FootballProgramEditorial(canonicalSlug)) ?? (await loadBatch009FootballProgramEditorial(canonicalSlug)) ?? batch008OrBaseEditorial;
  const aubreyAdjustedEditorial = canonicalSlug === 'aubrey'
    ? applyAubreyAutoResults(baseEditorial)
    : baseEditorial;
  const seasonReviewedEditorial = canonicalSlug==='alpine' && aubreyAdjustedEditorial
    ? {...aubreyAdjustedEditorial,season:alpine2026Scorecard.season,overview:['Alpine ended the 2026 regular season 3–7 overall and 1–4 in district play. All ten results are listed below.',...(aubreyAdjustedEditorial.overview??[])],faq:aubreyAdjustedEditorial.faq?.map(entry=>/(2026.*record|record.*2026)/i.test(entry.question)?{...entry,answer:alpine2026Scorecard.season.record+'.'}:entry)??[]}
    : aubreyAdjustedEditorial;
  // Latest individually researched district finals are reused on member
  // school pages. This never fetches live scores and never changes the
  // underlying source ledger; independent district reports are PR-reviewed.
  const verifiedDistrictGames = getDistrictFootballGames(
    footballDistrictProfilePath(seed.classification, seed.division, seed.district).split('/').at(-1)!,
    seed.classification,seed.district,
  );
  const editorial = seasonReviewedEditorial?.programStatus === 'historical' ? seasonReviewedEditorial : applyManuallyVerifiedFootballFinals(applyVerifiedDistrictFinalsToTeam(
    applyFootballMatchupSnapshot(seasonReviewedEditorial, canonicalSlug, footballMatchups),
    canonicalSlug,seed.schoolName,verifiedDistrictGames,
  ), canonicalSlug);
  const profileContent = {
    displayName,
    program,
    identity,
    privateAlignment: null,
    venueLinks,
    editorial,
  };

  return {
    slug: canonicalSlug,
    displayName,
    program,
    identity,
    enrollmentLink: getOfficialFootballEnrollmentLink(program.districtName) ?? null,
    districtPeers: districtPeers(seed),
    districtPath: footballDistrictProfilePath(seed.classification, seed.division, seed.district),
    venueLinks,
    privateAlignment: null,
    privateAdmissions: null,
    editorial,
    profileSummary: buildFootballProfileSummary(profileContent),
    quickFacts: buildFootballProfileQuickFacts(profileContent),
    faq: buildFootballProfileFaq(profileContent),
  };
}

const ALL_UIL_FOOTBALL_PROGRAMS: readonly FootballProgramDirectoryEntry[] = UIL_FOOTBALL_PROGRAMS_2026
  .map((program) => ({
    slug: footballProgramSlug(program.schoolName),
    profilePath: footballProgramProfilePath(program.schoolName),
    schoolName: program.schoolName,
    classification: program.classification,
    division: program.division,
    district: program.district,
    footballType: program.footballType,
    uilEnrollment: UIL_FOOTBALL_EXACT_ENROLLMENTS_2026_28[program.sourceSchoolName]?.enrollment ?? 0,
  }))
  .sort((left, right) => {
    const classDiff = footballClassificationRank(right.classification) - footballClassificationRank(left.classification);
    if (classDiff) return classDiff;
    const leftDivision = left.division ?? 0;
    const rightDivision = right.division ?? 0;
    if (leftDivision !== rightDivision) return leftDivision - rightDivision;
    return left.schoolName.localeCompare(right.schoolName);
  });

function assertAllUilDirectoryInvariant() {
  if (ALL_UIL_FOOTBALL_PROGRAMS.length !== 1268) {
    throw new Error(`UIL football directory expected 1,268 programs; found ${ALL_UIL_FOOTBALL_PROGRAMS.length}.`);
  }

  const counts = ALL_UIL_FOOTBALL_PROGRAMS.reduce<Record<string, number>>((acc, program) => {
    acc[program.classification] = (acc[program.classification] ?? 0) + 1;
    return acc;
  }, {});
  for (const [classification, expected] of Object.entries(UIL_FOOTBALL_EXPECTED_COUNTS)) {
    if (counts[classification] !== expected) {
      throw new Error(`UIL football directory ${classification} expected ${expected} programs; found ${counts[classification] ?? 0}.`);
    }
  }

  for (let index = 1; index < ALL_UIL_FOOTBALL_PROGRAMS.length; index += 1) {
    const previous = ALL_UIL_FOOTBALL_PROGRAMS[index - 1];
    const current = ALL_UIL_FOOTBALL_PROGRAMS[index];
    const previousClassRank = footballClassificationRank(previous.classification);
    const currentClassRank = footballClassificationRank(current.classification);
    if (previousClassRank < currentClassRank) {
      throw new Error(`UIL football directory ordering regression: ${previous.schoolName} (${previous.classification}) appears before ${current.schoolName} (${current.classification}).`);
    }
    if (previous.classification === current.classification) {
      const previousDivision = previous.division ?? 0;
      const currentDivision = current.division ?? 0;
      if (previousDivision > currentDivision) {
        throw new Error(`UIL football directory division ordering regression inside ${current.classification}.`);
      }
    }
  }
}

assertAllUilDirectoryInvariant();

export function getAllUilFootballPrograms(): FootballProgramDirectoryEntry[] {
  return ALL_UIL_FOOTBALL_PROGRAMS.filter((program) => program.slug !== MESQUITE_PTAA_FOOTBALL_SLUG && !isB039PathwayRemovedSlug(program.slug) && !isB050NotCurrentUil(program.slug));
}

export function footballProgramSitemapEntries() {
  const entries = ALL_UIL_FOOTBALL_PROGRAMS.map((program) => ({
    path: program.profilePath,
    lastmod: '2026-09-19',
  }));
  if (entries.length !== 1268) {
    throw new Error(`UIL football sitemap expected 1,268 school profiles; found ${entries.length}.`);
  }
  return entries.filter((entry) => !isB039PathwayRemovedSlug(entry.path.split('/').at(-1)));
}

export function privateFootballProgramSitemapEntries() {
  return FEATURED_HIGH_SCHOOL_FOOTBALL_PROGRAMS
    .filter((program) => !findLegacyUilProgram(program.slug) && !isB039PathwayRemovedSlug(program.slug))
    .map((program) => ({
      path: `/texas-high-school-football-teams/${program.slug}`,
      lastmod: '2026-09-19',
    }));
}
