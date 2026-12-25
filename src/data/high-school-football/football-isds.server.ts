import { isB039PathwayRemovedSlug } from './b039-held-football-status';
import { isB050NotCurrentUil } from './batch050-program-status';
import { MESQUITE_PTAA_FOOTBALL_SLUG } from './mesquite-ptaa-football-status';
import {
  loadAllFootballProgramsWithDirectory,
  type FootballProgramDirectoryResult,
} from './football-directory.server';
import { footballIsdProfilePath, footballIsdSlug } from './football-isd-slugs';
import { getOfficialFootballEnrollmentLink } from './official-enrollment-links';
import { footballClassificationRank } from './program-slugs';
import { reconcileVerifiedFootballIsdBridge } from './verified-uil-isd-bridges';
import { verifiedFootballIsdAuthority, verifiedFootballIsdBridge } from './verified-uil-isd-bridges';
import { UIL_FOOTBALL_PROGRAMS_2026 } from './uil-football-alignments-2026.server';
import { UIL_FOOTBALL_EXACT_ENROLLMENTS_2026_28 } from './uil-football-enrollments-2026.generated';
import { footballProgramProfilePath } from './program-slugs';

export type FootballIsdProgram = Pick<
  FootballProgramDirectoryResult,
  | 'schoolName'
  | 'officialSchoolName'
  | 'profilePath'
  | 'classification'
  | 'division'
  | 'district'
  | 'footballType'
  | 'uilEnrollment'
  | 'city'
  | 'countyName'
  | 'teaSchoolProfileUrl'
  | 'schoolWebsite'
>;

export type FootballIsdSummary = {
  slug: string;
  profilePath: string;
  districtName: string;
  programCount: number;
  highestClassification: FootballProgramDirectoryResult['classification'];
  countyNames: string[];
  cities: string[];
  teaDistrictProfileUrl?: string;
  districtWebsite?: string;
};

export type FootballIsdProfile = FootballIsdSummary & {
  verifiedEvidence?: NonNullable<ReturnType<typeof verifiedFootballIsdAuthority>>;
  programs: FootballIsdProgram[];
  enrollmentLink: ReturnType<typeof getOfficialFootballEnrollmentLink> | null;
};

type BuiltFootballIsdDirectory = {
  isds: FootballIsdProfile[];
  matchedProgramCount: number;
  unmatchedProgramCount: number;
};

function comparePrograms(left: FootballIsdProgram, right: FootballIsdProgram) {
  const classDiff = footballClassificationRank(right.classification) - footballClassificationRank(left.classification);
  if (classDiff) return classDiff;
  const leftDivision = left.division ?? 0;
  const rightDivision = right.division ?? 0;
  if (leftDivision !== rightDivision) return leftDivision - rightDivision;
  return left.schoolName.localeCompare(right.schoolName);
}

function uniqueSorted(values: Array<string | undefined>) {
  return [...new Set(values.filter((value): value is string => Boolean(value?.trim())).map((value) => value.trim()))]
    .sort((left, right) => left.localeCompare(right));
}

// Match the upstream AskTED cache's six-hour lifetime. This directory previously
// regrouped all 1,268 UIL programs for every SSR ISD profile request even when
// the underlying matched program data had not changed.
const ISD_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
let isdDirectoryCache: { loadedAt: number; built: BuiltFootballIsdDirectory } | null = null;
let isdDirectoryInFlight: Promise<BuiltFootballIsdDirectory> | null = null;

async function assembleFootballIsdDirectory(): Promise<BuiltFootballIsdDirectory> {
  const programs = await loadAllFootballProgramsWithDirectory();
  const grouped = new Map<string, FootballProgramDirectoryResult[]>();
  const districtNameBySlug = new Map<string, string>();
  let unmatchedProgramCount = 0;

  let heldProgramCount = 0;
  const heldProgramSlugs = new Set<string>();
  const expectedHeldProgramSlugs = ['mesquite-ptaa','pathway-academy','priddy','san-perlita','uplift-hampton-prep'];
  for (const uilProgram of programs) {
    if (uilProgram.profilePath.split('/').at(-1) === MESQUITE_PTAA_FOOTBALL_SLUG) {
      heldProgramCount += 1;
      heldProgramSlugs.add(uilProgram.profilePath.split('/').at(-1)!);
      continue;
    }
    if (isB039PathwayRemovedSlug(uilProgram.profilePath.split('/').at(-1)) || isB050NotCurrentUil(uilProgram.profilePath.split('/').at(-1))) {
      heldProgramCount += 1;
      heldProgramSlugs.add(uilProgram.profilePath.split('/').at(-1)!);
      continue;
    }
    const program = reconcileVerifiedFootballIsdBridge(uilProgram);
    if (!program.districtName) {
      unmatchedProgramCount += 1;
      continue;
    }

    const slug = footballIsdSlug(program.districtName);
    if (!slug) {
      unmatchedProgramCount += 1;
      continue;
    }

    const existingName = districtNameBySlug.get(slug);
    if (existingName && existingName !== program.districtName) {
      throw new Error(`Football ISD slug collision: ${existingName} and ${program.districtName} -> ${slug}`);
    }
    districtNameBySlug.set(slug, program.districtName);

    const current = grouped.get(slug) ?? [];
    current.push(program);
    grouped.set(slug, current);
  }

  const isds = [...grouped.entries()].map(([slug, rows]) => {
    const ordered = [...rows].sort(comparePrograms);
    const sourceDistrictName = districtNameBySlug.get(slug)!;
    const enrollmentLink = getOfficialFootballEnrollmentLink(sourceDistrictName) ?? null;
    const districtName = enrollmentLink?.districtName ?? sourceDistrictName;
    const first = ordered[0];

    return {
      slug,
      profilePath: footballIsdProfilePath(sourceDistrictName),
      districtName,
      programCount: ordered.length,
      highestClassification: first.classification,
      countyNames: uniqueSorted(ordered.map((program) => program.countyName)),
      cities: uniqueSorted(ordered.map((program) => program.city)),
      teaDistrictProfileUrl: ordered.find((program) => program.teaDistrictProfileUrl)?.teaDistrictProfileUrl,
      districtWebsite: ordered.find((program) => program.districtWebsite)?.districtWebsite,
      programs: ordered.map((program) => ({
        schoolName: program.schoolName,
        officialSchoolName: program.officialSchoolName,
        profilePath: program.profilePath,
        classification: program.classification,
        division: program.division,
        district: program.district,
        footballType: program.footballType,
        uilEnrollment: program.uilEnrollment,
        city: program.city,
        countyName: program.countyName,
        teaSchoolProfileUrl: program.teaSchoolProfileUrl,
        schoolWebsite: program.schoolWebsite,
      })),
      enrollmentLink,
    } satisfies FootballIsdProfile;
  }).sort((left, right) => left.districtName.localeCompare(right.districtName));

  const matchedProgramCount = isds.reduce((sum, district) => sum + district.programCount, 0);
  if (heldProgramCount !== 5 || heldProgramSlugs.size !== expectedHeldProgramSlugs.length || !expectedHeldProgramSlugs.every(slug => heldProgramSlugs.has(slug)) || matchedProgramCount + unmatchedProgramCount + heldProgramCount !== 1268) {
    throw new Error(
      `Football ISD directory expected 1,268 UIL programs; matched ${matchedProgramCount} left ${unmatchedProgramCount} unmatched, and held ${heldProgramCount}.`,
    );
  }

  return { isds, matchedProgramCount, unmatchedProgramCount };
}

// Share both the completed index and concurrent cold-start builds across SSR
// requests. Never memoize a rejected remote-directory fetch.
async function buildFootballIsdDirectory(): Promise<BuiltFootballIsdDirectory> {
  if (isdDirectoryCache && Date.now() - isdDirectoryCache.loadedAt < ISD_CACHE_TTL_MS) {
    return isdDirectoryCache.built;
  }
  if (isdDirectoryInFlight) return isdDirectoryInFlight;
  isdDirectoryInFlight = assembleFootballIsdDirectory();
  try {
    const built = await isdDirectoryInFlight;
    isdDirectoryCache = { loadedAt: Date.now(), built };
    return built;
  } finally {
    isdDirectoryInFlight = null;
  }
}

export async function getFootballIsdDirectory() {
  const built = await buildFootballIsdDirectory();
  return {
    isds: built.isds.map(({ programs: _programs, enrollmentLink: _enrollmentLink, ...summary }) => summary),
    matchedProgramCount: built.matchedProgramCount,
    unmatchedProgramCount: built.unmatchedProgramCount,
  };
}

/**
 * Four specifically confirmed 2026 UIL→TEA ownerships can render without a
 * live AskTED network call. This is not an open-ended district fallback:
 * each source URL, exact UIL school, class, football format and TEA campus ID
 * is fixed in the separately reviewed evidence ledger. A renamed/unmatched
 * school fails closed until the next source review.
 */
function verifiedGscFootballIsdProfile(slug: string): FootballIsdProfile | null {
  const evidence = verifiedFootballIsdAuthority(slug);
  if (!evidence) return null;
  const matched = UIL_FOOTBALL_PROGRAMS_2026.filter((program) =>
    !isB039PathwayRemovedSlug(footballProgramProfilePath(program.schoolName).split('/').at(-1)) && !isB050NotCurrentUil(footballProgramProfilePath(program.schoolName).split('/').at(-1)) && verifiedFootballIsdBridge(program)?.districtName === evidence.districtName);
  if (matched.length !== 1) return null;
  const uilProgram = matched[0];
  const exact = UIL_FOOTBALL_EXACT_ENROLLMENTS_2026_28[uilProgram.sourceSchoolName];
  const base: FootballProgramDirectoryResult = {
    ...uilProgram,
    profilePath: footballProgramProfilePath(uilProgram.schoolName),
    ...(exact ? { uilEnrollment: exact.enrollment, uilSubmittedConference: exact.submittedConference } : {}),
  };
  const program = reconcileVerifiedFootballIsdBridge(base);
  return {
    slug,
    profilePath: footballIsdProfilePath(evidence.districtName),
    districtName: evidence.districtName,
    programCount: 1,
    highestClassification: program.classification,
    cities: [evidence.city],
    countyNames: [evidence.countyName],
    teaDistrictProfileUrl: program.teaDistrictProfileUrl,
    programs: [{
      schoolName: program.schoolName,
      officialSchoolName: program.officialSchoolName,
      profilePath: program.profilePath,
      classification: program.classification,
      division: program.division,
      district: program.district,
      footballType: program.footballType,
      uilEnrollment: program.uilEnrollment,
      city: program.city,
      countyName: program.countyName,
      teaSchoolProfileUrl: program.teaSchoolProfileUrl,
    }],
    enrollmentLink: getOfficialFootballEnrollmentLink(evidence.districtName) ?? null,
    verifiedEvidence: evidence,
  };
}

export async function getFootballIsdProfile(slug: string) {
  // Do not let an eight-second AskTED timeout produce 500/404 for a district
  // whose one current UIL team and TEA campus are independently certified.
  const sourceBacked = verifiedGscFootballIsdProfile(slug);
  if (sourceBacked) return sourceBacked;
  const built = await buildFootballIsdDirectory();
  return built.isds.find((district) => district.slug === slug) ?? null;
}

export async function footballIsdSitemapEntries() {
  const built = await buildFootballIsdDirectory();
  return built.isds.map((district) => ({
    path: district.profilePath,
    lastmod: '2026-09-20',
  }));
}
