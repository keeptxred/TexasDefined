import { isB039PathwayRemovedSlug, B039_PAWNEE_REVISED_ALIGNMENT } from './b039-held-football-status';
import { isB050NotCurrentUil } from './batch050-program-status';
import { MESQUITE_PTAA_FOOTBALL_SLUG } from './mesquite-ptaa-football-status';
import { footballIsdProfilePath } from './football-isd-slugs';
import { footballProgramProfilePath } from './program-slugs';
import {
  UIL_FOOTBALL_EXACT_ENROLLMENTS_2026_28,
  type UilFootballExactEnrollment,
} from './uil-football-enrollments-2026.generated';
import { UIL_FOOTBALL_PROGRAMS_2026, type UilFootballProgram } from './uil-football-alignments-2026.server';
import type { UilRecentFootballHistory } from './uil-football-recent-history.server';
import type { UilAllTimeFootballHistory } from './uil-football-all-time-history.server';

const TEA_DIRECTORY_URL = 'https://tealprod.tea.state.tx.us/Tea.AskTed.Web/Forms/DownloadSite.aspx';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

export type TeaSchoolDirectoryRecord = {
  schoolName: string;
  districtName: string;
  countyName: string;
  city: string;
  schoolNumber?: string;
  districtNumber?: string;
  schoolWebsite?: string;
  districtWebsite?: string;
};

export type FootballProgramDirectoryResult = UilFootballProgram & {
  profilePath: string;
  officialSchoolName?: string;
  districtName?: string;
  isdProfilePath?: string;
  countyName?: string;
  city?: string;
  teaSchoolNumber?: string;
  teaDistrictNumber?: string;
  teaSchoolProfileUrl?: string;
  teaDistrictProfileUrl?: string;
  schoolWebsite?: string;
  districtWebsite?: string;
  uilEnrollment?: number;
  uilSubmittedConference?: UilFootballExactEnrollment['submittedConference'];
  recentHistory?: UilRecentFootballHistory;
  allTimeHistory?: UilAllTimeFootballHistory;
};

let directoryCache: { loadedAt: number; rows: TeaSchoolDirectoryRecord[] } | null = null;
let allProgramDirectoryCache: { loadedAt: number; programs: FootballProgramDirectoryResult[] } | null = null;
// Share one cold-start fetch/build among concurrent SSR page requests; never cache failures.
let directoryInFlight: Promise<TeaSchoolDirectoryRecord[]> | null = null;
let allProgramDirectoryInFlight: Promise<FootballProgramDirectoryResult[]> | null = null;

function normalizeHeader(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeTeaId(value: string | undefined, expectedLength: number) {
  if (!value) return undefined;
  const digits = value.replace(/^'+/, '').replace(/\D/g, '');
  return digits.length === expectedLength ? digits : undefined;
}

function normalizeOfficialUrl(value: string | undefined) {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed.replace(/^\/+/, '')}`;
  try {
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol)) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function teaSchoolProfileUrl(schoolNumber?: string) {
  const id = normalizeTeaId(schoolNumber, 9);
  return id ? `https://txschools.gov/?id=${id}&view=school` : undefined;
}

function teaDistrictProfileUrl(districtNumber?: string) {
  const id = normalizeTeaId(districtNumber, 6);
  return id ? `https://txschools.gov/?id=${id}&view=district` : undefined;
}

function cleanName(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\bhigh\s+school\b/g, ' ')
    .replace(/\bh\s*s\b/g, ' ')
    .replace(/\bindependent\s+school\s+district\b/g, ' ')
    .replace(/\bconsolidated\s+independent\s+school\s+district\b/g, ' ')
    .replace(/\bschool\s+district\b/g, ' ')
    .replace(/\bisd\b/g, ' ')
    .replace(/\bcisd\b/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function expandSearchName(value: string) {
  return value
    .replace(/^cypress\s+/i, 'cyp ')
    .replace(/^corpus christi\s+/i, 'cc ')
    .replace(/^san antonio\s+/i, 'sa ')
    .replace(/^fort worth\s+/i, 'ft worth ')
    .replace(/^wichita falls\s+/i, 'wf ')
    .replace(/^league city\s+/i, 'lc ')
    .replace(/^round rock\s+/i, 'rr ');
}

function normalizeUilProgramName(value: string) {
  return cleanName(
    value
      .replace(/^ft\s+worth\b/i, 'Fort Worth')
      .replace(/^fw\s+/i, 'Fort Worth ')
      .replace(/^wf\s+/i, 'Wichita Falls ')
      .replace(/^cc\s+/i, 'Corpus Christi ')
      .replace(/^sa\s+/i, 'San Antonio ')
      .replace(/^lc\s+/i, 'League City ')
      .replace(/^rr\s+/i, 'Round Rock ')
      .replace(/^h\s+/i, 'Houston ')
      .replace(/^cyp\.?\s+/i, 'Cypress ')
      .replace(/^mt\.?\s+/i, 'Mount ')
      .replace(/^n\s+richland\s+hills\b/i, 'North Richland Hills'),
  );
}

const SCHOOL_TOKEN_NOISE = new Set(['senior', 'sr', 'junior', 'jr', 'campus']);

function meaningfulTokens(value: string) {
  return cleanName(value)
    .split(' ')
    .filter((token) => token && !SCHOOL_TOKEN_NOISE.has(token));
}

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(field.trim());
      field = '';
    } else if (char === '\n') {
      row.push(field.trim().replace(/\r$/, ''));
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (field.length || row.length) {
    row.push(field.trim());
    rows.push(row);
  }
  return rows;
}

function findColumn(headers: string[], candidates: string[]) {
  const normalized = headers.map(normalizeHeader);
  for (const candidate of candidates) {
    const exact = normalized.indexOf(candidate);
    if (exact >= 0) return exact;
  }
  for (const candidate of candidates) {
    const partial = normalized.findIndex((header) => header.includes(candidate));
    if (partial >= 0) return partial;
  }
  return -1;
}

function parseTeaDirectory(text: string): TeaSchoolDirectoryRecord[] {
  const parsed = parseCsv(text);
  const headers = parsed.shift();
  if (!headers) return [];

  const schoolIndex = findColumn(headers, ['schoolname', 'campusname']);
  const districtIndex = findColumn(headers, ['districtname', 'leaname']);
  const countyIndex = findColumn(headers, ['countyname', 'county']);
  const cityIndex = findColumn(headers, ['sitecity', 'schoolcity', 'city']);
  const schoolNumberIndex = findColumn(headers, ['schoolnumber', 'campusnumber', 'campusid', 'schoolid']);
  const districtNumberIndex = findColumn(headers, ['districtnumber', 'districtid', 'leanumber', 'leaid']);
  const schoolWebsiteIndex = findColumn(headers, ['schoolwebsite', 'campuswebsite', 'schoolwebaddress', 'campuswebaddress']);
  const districtWebsiteIndex = findColumn(headers, ['districtwebsite', 'districtwebaddress', 'leawebsite']);

  if (schoolIndex < 0 || districtIndex < 0) {
    throw new Error('AskTED school and district columns were not found.');
  }

  return parsed
    .map((row) => ({
      schoolName: row[schoolIndex]?.trim() ?? '',
      districtName: row[districtIndex]?.trim() ?? '',
      countyName: countyIndex >= 0 ? (row[countyIndex]?.trim() ?? '') : '',
      city: cityIndex >= 0 ? (row[cityIndex]?.trim() ?? '') : '',
      schoolNumber: schoolNumberIndex >= 0 ? normalizeTeaId(row[schoolNumberIndex], 9) : undefined,
      districtNumber: districtNumberIndex >= 0 ? normalizeTeaId(row[districtNumberIndex], 6) : undefined,
      schoolWebsite: schoolWebsiteIndex >= 0 ? normalizeOfficialUrl(row[schoolWebsiteIndex]) : undefined,
      districtWebsite: districtWebsiteIndex >= 0 ? normalizeOfficialUrl(row[districtWebsiteIndex]) : undefined,
    }))
    .filter((row) => row.schoolName && row.districtName);
}

export async function loadTeaSchoolDirectory() {
  if (directoryCache && Date.now() - directoryCache.loadedAt < CACHE_TTL_MS) return directoryCache.rows;

  if (directoryInFlight) return directoryInFlight;
  directoryInFlight = (async (): Promise<TeaSchoolDirectoryRecord[]> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);
    try {
      const response = await fetch(TEA_DIRECTORY_URL, {
        headers: { accept: 'text/csv,text/plain;q=0.9,*/*;q=0.1' },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`AskTED returned ${response.status}`);
      const rows = parseTeaDirectory(await response.text());
      if (!rows.length) throw new Error('AskTED returned no school rows.');
      directoryCache = { loadedAt: Date.now(), rows };
      return rows;
    } finally {
      clearTimeout(timeout);
    }
  })();
  try {
    return await directoryInFlight;
  } finally {
    directoryInFlight = null;
  }
}

type PreparedTeaDirectoryRecord = {
  record: TeaSchoolDirectoryRecord;
  schoolKey: string;
  districtSchool: string;
  citySchool: string;
  schoolTokens: string[];
  schoolMatchTokens: ReadonlySet<string>;
  contextMatchTokens: ReadonlySet<string>;
};

type TeaDirectoryMatcher = {
  rows: PreparedTeaDirectoryRecord[];
  byDistrictSchool: Map<string, PreparedTeaDirectoryRecord[]>;
  byCitySchool: Map<string, PreparedTeaDirectoryRecord[]>;
  bySchool: Map<string, PreparedTeaDirectoryRecord[]>;
  bySchoolToken: Map<string, PreparedTeaDirectoryRecord[]>;
};

function addDirectoryIndex(
  index: Map<string, PreparedTeaDirectoryRecord[]>,
  key: string,
  row: PreparedTeaDirectoryRecord,
) {
  if (!key) return;
  const current = index.get(key);
  if (current) current.push(row);
  else index.set(key, [row]);
}

function buildDirectoryMatcher(rows: TeaSchoolDirectoryRecord[]): TeaDirectoryMatcher {
  const prepared = rows.map((record) => {
    const schoolKey = cleanName(record.schoolName);
    const districtKey = cleanName(record.districtName);
    const cityKey = cleanName(record.city);
    const schoolMatchTokens = new Set(meaningfulTokens(record.schoolName));
    const contextMatchTokens = new Set([
      ...schoolMatchTokens, ...meaningfulTokens(record.city), ...meaningfulTokens(record.districtName),
    ]);
    return {
      record,
      schoolKey,
      districtSchool: cleanName(`${districtKey} ${schoolKey}`),
      citySchool: cleanName(`${cityKey} ${schoolKey}`),
      schoolTokens: schoolKey.split(' ').filter(Boolean),
      schoolMatchTokens,
      contextMatchTokens,
    } satisfies PreparedTeaDirectoryRecord;
  });

  const byDistrictSchool = new Map<string, PreparedTeaDirectoryRecord[]>();
  const byCitySchool = new Map<string, PreparedTeaDirectoryRecord[]>();
  const bySchool = new Map<string, PreparedTeaDirectoryRecord[]>();
  const bySchoolToken = new Map<string, PreparedTeaDirectoryRecord[]>();

  for (const row of prepared) {
    addDirectoryIndex(byDistrictSchool, row.districtSchool, row);
    addDirectoryIndex(byCitySchool, row.citySchool, row);
    addDirectoryIndex(bySchool, row.schoolKey, row);
    for (const token of row.schoolMatchTokens) addDirectoryIndex(bySchoolToken, token, row);
  }

  return { rows: prepared, byDistrictSchool, byCitySchool, bySchool, bySchoolToken };
}

function contextualMatchScore(programTokens: readonly string[], row: PreparedTeaDirectoryRecord) {
  if (!programTokens.length) return 0;
  const schoolOverlap = programTokens.filter((token) => row.schoolMatchTokens.has(token));
  if (!schoolOverlap.length) return 0;
  if (!programTokens.every((token) => row.contextMatchTokens.has(token))) return 0;

  // A single-token UIL name must be on the actual campus, not just its city or ISD.
  if (programTokens.length === 1 && !row.schoolMatchTokens.has(programTokens[0])) return 0;

  return 90 + Math.min(schoolOverlap.length, 6);
}

function bestDirectoryMatch(program: UilFootballProgram, matcher: TeaDirectoryMatcher) {
  const programKey = normalizeUilProgramName(program.schoolName);
  if (!programKey) return null;

  const districtExact = matcher.byDistrictSchool.get(programKey);
  if (districtExact?.length === 1) return districtExact[0].record;

  const cityExact = matcher.byCitySchool.get(programKey);
  if (cityExact?.length === 1) return cityExact[0].record;

  const schoolExact = matcher.bySchool.get(programKey);
  if (schoolExact?.length === 1) return schoolExact[0].record;
  if ((schoolExact?.length ?? 0) > 1) return null;

  // Any contextual match must share at least one UIL name token with
  // the TEA campus name. The inverted index is therefore a lossless
  // candidate set versus rescoring *every* AskTED campus for 1,268 programs.
  const programTokens = programKey.split(' ').filter(Boolean);
  const candidates = new Set<PreparedTeaDirectoryRecord>();
  for (const token of programTokens) {
    for (const row of matcher.bySchoolToken.get(token) ?? []) candidates.add(row);
  }

  let best: PreparedTeaDirectoryRecord | null = null;
  let bestScore = 89;
  let tied = false;
  for (const row of candidates) {
    const score = contextualMatchScore(programTokens, row);
    if (score > bestScore) {
      best = row;
      bestScore = score;
      tied = false;
    } else if (score >= 90 && score === bestScore) {
      tied = true;
    }
  }
  return best && !tied ? best.record : null;
}

function withDirectory(program: UilFootballProgram, matcher: TeaDirectoryMatcher): FootballProgramDirectoryResult {
  const record = bestDirectoryMatch(program, matcher);
  const exactEnrollment = UIL_FOOTBALL_EXACT_ENROLLMENTS_2026_28[program.sourceSchoolName];
  const statusSource = footballProgramProfilePath(program.schoolName) === '/texas-high-school-football-teams/pawnee' ? { sourceUrl: B039_PAWNEE_REVISED_ALIGNMENT } : {};
  const exactFields = exactEnrollment ? {
    uilEnrollment: exactEnrollment.enrollment,
    uilSubmittedConference: exactEnrollment.submittedConference,
  } : {};
  return record ? {
    ...program,
    ...statusSource,
    ...exactFields,
    profilePath: footballProgramProfilePath(program.schoolName),
    officialSchoolName: record.schoolName,
    districtName: record.districtName,
    isdProfilePath: footballIsdProfilePath(record.districtName),
    countyName: record.countyName,
    city: record.city,
    teaSchoolNumber: record.schoolNumber,
    teaDistrictNumber: record.districtNumber,
    teaSchoolProfileUrl: teaSchoolProfileUrl(record.schoolNumber),
    teaDistrictProfileUrl: teaDistrictProfileUrl(record.districtNumber),
    schoolWebsite: record.schoolWebsite,
    districtWebsite: record.districtWebsite,
  } : {
    ...program,
    ...statusSource,
    ...exactFields,
    profilePath: footballProgramProfilePath(program.schoolName),
  };
}

function includesQuery(value: string, query: string) {
  const normalizedValue = cleanName(value);
  return normalizedValue.includes(query) || cleanName(expandSearchName(value)).includes(query);
}

function suppressDuplicateTeaAssignments(programs: FootballProgramDirectoryResult[]) {
  const counts = new Map<string, number>();
  for (const program of programs) {
    if (program.teaSchoolNumber) counts.set(program.teaSchoolNumber, (counts.get(program.teaSchoolNumber) ?? 0) + 1);
  }

  return programs.map((program) => {
    if (!program.teaSchoolNumber || (counts.get(program.teaSchoolNumber) ?? 0) === 1) return program;
    const {
      officialSchoolName: _officialSchoolName,
      districtName: _districtName,
      isdProfilePath: _isdProfilePath,
      countyName: _countyName,
      city: _city,
      teaSchoolNumber: _teaSchoolNumber,
      teaDistrictNumber: _teaDistrictNumber,
      teaSchoolProfileUrl: _teaSchoolProfileUrl,
      teaDistrictProfileUrl: _teaDistrictProfileUrl,
      schoolWebsite: _schoolWebsite,
      districtWebsite: _districtWebsite,
      ...uilOnly
    } = program;
    return uilOnly;
  });
}

export async function loadAllFootballProgramsWithDirectory() {
  if (allProgramDirectoryCache && Date.now() - allProgramDirectoryCache.loadedAt < CACHE_TTL_MS) {
    return allProgramDirectoryCache.programs;
  }
  if (allProgramDirectoryInFlight) return allProgramDirectoryInFlight;
  allProgramDirectoryInFlight = (async (): Promise<FootballProgramDirectoryResult[]> => {
    const directory = await loadTeaSchoolDirectory();
    const directoryMatcher = buildDirectoryMatcher(directory);
    const programs = suppressDuplicateTeaAssignments(
      UIL_FOOTBALL_PROGRAMS_2026.map((program) => withDirectory(program, directoryMatcher)),
    ).sort((a, b) => {
        const classDiff = Number(b.classification[0]) - Number(a.classification[0]);
        if (classDiff) return classDiff;
        if ((a.division ?? 0) !== (b.division ?? 0)) return (a.division ?? 0) - (b.division ?? 0);
        return a.schoolName.localeCompare(b.schoolName);
      });
  
    allProgramDirectoryCache = { loadedAt: Date.now(), programs };
    return programs;
  })();
  try {
    return await allProgramDirectoryInFlight;
  } finally {
    allProgramDirectoryInFlight = null;
  }
}

export async function searchFootballPrograms(options: {
  query?: string;
  county?: string;
  district?: string;
  limit?: number;
  // Detail-page SSR must not depend on cold external AskTED/UIL archive connections.
  // Directory searches retain all external enrichment by default.
  loadRemoteSources?: boolean;
}) {
  const query = cleanName(options.query ?? '');
  const county = cleanName(options.county ?? '').replace(/\bcounty\b/g, '').trim();
  const district = cleanName(options.district ?? '');
  const limit = Math.min(Math.max(options.limit ?? 50, 1), 500);

  const [directoryResult, historyResult, allTimeHistoryResult] = options.loadRemoteSources === false
    ? [null, null, null] as const
    : await Promise.allSettled([
      loadTeaSchoolDirectory(),
      // ISD pages never need UIL championship archives. Import these only
      // for explicit football directory searches, not for every ISD SSR.
      import('./uil-football-recent-history.server').then(async (module) => ({
        history: await module.loadUilRecentFootballHistory(),
        resolve: module.recentFootballHistoryFromLoaded,
      })),
      import('./uil-football-all-time-history.server').then(async (module) => ({
        history: await module.loadUilAllTimeFootballHistory(),
        resolve: module.allTimeFootballHistoryFromLoaded,
      })),
    ]);

  const directoryAvailable = directoryResult?.status === 'fulfilled';
  const historyAvailable = historyResult?.status === 'fulfilled';
  const allTimeHistoryAvailable = allTimeHistoryResult?.status === 'fulfilled';
  const directory: TeaSchoolDirectoryRecord[] = directoryAvailable ? directoryResult.value : [];
  const recentHistory = historyAvailable ? historyResult.value : null;
  const allTimeHistory = allTimeHistoryAvailable ? allTimeHistoryResult.value : null;

  let relevantDirectory = directory;
  if (county) {
    relevantDirectory = relevantDirectory.filter((record) => cleanName(record.countyName).replace(/\bcounty\b/g, '').trim() === county);
  }
  if (district) {
    relevantDirectory = relevantDirectory.filter((record) => cleanName(record.districtName).includes(district));
  }

  let candidates: readonly UilFootballProgram[] = UIL_FOOTBALL_PROGRAMS_2026.filter(
    (program) => footballProgramProfilePath(program.schoolName).split('/').at(-1) !== MESQUITE_PTAA_FOOTBALL_SLUG && !isB039PathwayRemovedSlug(footballProgramProfilePath(program.schoolName).split('/').at(-1)) && !isB050NotCurrentUil(footballProgramProfilePath(program.schoolName).split('/').at(-1)),
  );

  if (county || district) {
    if (!directoryAvailable) {
      return {
        programs: [] as FootballProgramDirectoryResult[],
        directoryAvailable,
        historyAvailable,
        allTimeHistoryAvailable,
        matchedTotal: 0,
      };
    }
    const relevantMatcher = buildDirectoryMatcher(relevantDirectory);
    candidates = candidates.filter((program) => bestDirectoryMatch(program, relevantMatcher));
  } else if (query) {
    const direct = candidates.filter((program) => includesQuery(program.schoolName, query));
    if (directoryAvailable) {
      const queryRows = directory.filter((record) =>
        includesQuery(record.schoolName, query)
        || includesQuery(record.districtName, query)
        || includesQuery(record.countyName, query)
        || includesQuery(record.city, query),
      );
      const queryMatcher = queryRows.length ? buildDirectoryMatcher(queryRows) : null;
      const fromDirectory = queryMatcher
        ? candidates.filter((program) => bestDirectoryMatch(program, queryMatcher))
        : [];
      candidates = [...new Map([...direct, ...fromDirectory].map((program) => [
        `${program.classification}:${program.division ?? 'x'}:${program.district}:${program.schoolName}`,
        program,
      ])).values()];
    } else {
      candidates = direct;
    }
  }

  const directoryMatcher = buildDirectoryMatcher(directoryAvailable ? directory : []);
  const enriched = suppressDuplicateTeaAssignments(
    candidates.map((program) => {
      const base = withDirectory(program, directoryMatcher);
      const history = recentHistory
        ? recentHistory.resolve(recentHistory.history, base.schoolName, base.officialSchoolName)
        : null;
      const allTime = allTimeHistory
        ? allTimeHistory.resolve(allTimeHistory.history, history, base.schoolName, base.officialSchoolName)
        : null;
      return {
        ...base,
        ...(history ? { recentHistory: history } : {}),
        ...(allTime ? { allTimeHistory: allTime } : {}),
      };
    }),
  ).sort((a, b) => {
      const classDiff = Number(b.classification[0]) - Number(a.classification[0]);
      if (classDiff) return classDiff;
      if ((a.division ?? 0) !== (b.division ?? 0)) return (a.division ?? 0) - (b.division ?? 0);
      return a.schoolName.localeCompare(b.schoolName);
    });

  return {
    programs: enriched.slice(0, limit),
    directoryAvailable,
    historyAvailable,
    allTimeHistoryAvailable,
    matchedTotal: enriched.length,
  };
}

export const FOOTBALL_DIRECTORY_SOURCES = {
  uil: 'https://realignment.uiltexas.org/',
  tea: TEA_DIRECTORY_URL,
  uilRecentHistory: 'https://www.uiltexas.org/football/archives',
  uilAllTimeHistory: 'https://www.uiltexas.org/football/all-time-appearances',
} as const;
