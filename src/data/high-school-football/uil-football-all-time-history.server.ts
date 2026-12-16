import type { UilRecentFootballHistory } from './uil-football-recent-history.server';

const UIL_FOOTBALL_ALL_TIME_APPEARANCES_URL = 'https://www.uiltexas.org/football/all-time-appearances';
const UIL_FOOTBALL_ALL_TIME_FALLBACK_URL = 'https://wwwprod.uiltexas.org/football/all-time-appearances';
const ALL_TIME_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

type UilAllTimeAppearanceRow = {
  schoolName: string;
  stateTitles: number;
  stateFinalAppearances: number;
  appearanceYears: string;
};

export type UilAllTimeFootballHistory = {
  stateTitles: number;
  stateFinalAppearances: number;
  appearanceYears: string;
  publishedThroughYear: number;
  supplementedFinals: Array<{
    season: string;
    conference: string;
    result: 'Champion' | 'Runner-Up';
    opponent: string;
  }>;
  sourceUrl: string;
  recentArchiveSourceUrl?: string;
  matchMethod: 'exact-normalized-uil-name';
  documentedCorrection?: { note: string; sourceUrl: string };
};

let allTimeHistoryCache: {
  loadedAt: number;
  publishedThroughYear: number;
  rows: UilAllTimeAppearanceRow[];
  bySchool: Map<string, UilAllTimeAppearanceRow>;
} | null = null;

function decodeHtml(value: string) {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&ndash;|&#8211;/gi, '–')
    .replace(/&mdash;|&#8212;/gi, '—')
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)));
}

function cellText(value: string) {
  return decodeHtml(
    value
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  ).replace(/\s+/g, ' ').trim();
}

function normalizeSchoolName(value: string) {
  return value
    .toLowerCase()
    .replace(/\bde\s+soto\b/g, 'desoto')
    .replace(/\bft\.?\s+/g, 'fort ')
    .replace(/\bst\.?\s+/g, 'saint ')
    .replace(/\bcons\.?\b/g, 'consolidated')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCount(value: string) {
  const parsed = Number.parseInt(value.replace(/[^0-9-]/g, ''), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function parseAllTimeRows(html: string) {
  const rows: UilAllTimeAppearanceRow[] = [];

  for (const rowMatch of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...rowMatch[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)]
      .map((match) => cellText(match[1]));
    if (cells.length < 4) continue;

    const [schoolName, titlesText, appearancesText, appearanceYears] = cells;
    const stateTitles = parseCount(titlesText);
    const stateFinalAppearances = parseCount(appearancesText);
    if (!schoolName || stateTitles === null || stateFinalAppearances === null || !appearanceYears) continue;

    rows.push({ schoolName, stateTitles, stateFinalAppearances, appearanceYears });
  }

  return rows;
}

function inferPublishedThroughYear(rows: UilAllTimeAppearanceRow[]) {
  let latest = 0;
  for (const row of rows) {
    for (const match of row.appearanceYears.matchAll(/\b(?:19|20)\d{2}\b/g)) {
      latest = Math.max(latest, Number(match[0]));
    }
  }
  return latest;
}

export async function loadUilAllTimeFootballHistory() {
  if (allTimeHistoryCache && Date.now() - allTimeHistoryCache.loadedAt < ALL_TIME_CACHE_TTL_MS) {
    return allTimeHistoryCache;
  }

  let lastError: unknown = null;

  for (const sourceUrl of [UIL_FOOTBALL_ALL_TIME_APPEARANCES_URL, UIL_FOOTBALL_ALL_TIME_FALLBACK_URL]) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);

    try {
      const response = await fetch(sourceUrl, {
        headers: {
          accept: 'text/html,application/xhtml+xml',
          'user-agent': 'TexasDefined-Football-Research/1.0',
        },
        redirect: 'follow',
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`UIL football all-time appearances returned ${response.status} from ${sourceUrl}.`);

      const rows = parseAllTimeRows(await response.text());
      const publishedThroughYear = inferPublishedThroughYear(rows);
      if (rows.length < 300 || publishedThroughYear < 2024) {
        throw new Error(
          `UIL all-time football appearances look incomplete from ${sourceUrl}: ${rows.length} schools, latest year ${publishedThroughYear || 'unknown'}.`,
        );
      }

      allTimeHistoryCache = {
        loadedAt: Date.now(),
        publishedThroughYear,
        rows,
        bySchool: new Map(rows.map((row) => [normalizeSchoolName(row.schoolName), row])),
      };
      return allTimeHistoryCache;
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('UIL football all-time appearances could not be loaded from either official endpoint.');
}

export function allTimeFootballHistoryFromLoaded(
  history: Awaited<ReturnType<typeof loadUilAllTimeFootballHistory>>,
  recentHistory: UilRecentFootballHistory | null,
  ...schoolNames: Array<string | undefined>
): UilAllTimeFootballHistory | null {
  const keys = [...new Set(
    schoolNames
      .filter((value): value is string => Boolean(value?.trim()))
      .map(normalizeSchoolName)
      .filter(Boolean),
  )];

  let base: UilAllTimeAppearanceRow | undefined;
  for (const key of keys) {
    base = history.bySchool.get(key);
    if (base) break;
  }
  if (!base) return null;

  // The UIL's aggregated all-time row currently marks Southlake Carroll's 2003
  // title-game appearance as a championship. The UIL's own direct 2003 recap
  // documents Katy 16, Carroll 15, and Carroll ISD confirms eight titles.
  // This surgical correction changes only the demonstrably disputed row.
  // Drop the adjustment automatically if UIL corrects the upstream table.
  const isCarroll2003Typo = normalizeSchoolName(base.schoolName) === 'southlake carroll'
    && base.stateTitles === 9
    && /(?:^|[,;])03\*/.test(base.appearanceYears);
  // The original championship-year UIL archive lists Ingleside's 1962 and
  // 1964 finals as 1A. The aggregated appearances table currently labels
  // both as 3A. Correct only this exact disputed row, leaving counts intact.
  const isInglesideClassTypo = normalizeSchoolName(base.schoolName) === 'ingleside'
    && base.stateTitles === 0 && base.stateFinalAppearances === 2
    && /^3A:\s*1962,\s*(?:19)?64$/i.test(base.appearanceYears.trim());
  // Batch026: compare exact aggregate rows to championship-year UIL records.
  const normalizedName = normalizeSchoolName(base.schoolName);
  const isHullDaisettaClassTypo = normalizedName === 'hull daisetta'
    && base.stateTitles === 1 && base.stateFinalAppearances === 2
    && /^3A:\s*1961,\s*(?:19)?79\*$/i.test(base.appearanceYears.trim());
  const isIowaParkClassTypo = normalizedName === 'iowa park'
    && base.stateTitles === 2 && base.stateFinalAppearances === 2
    && /^4A:\s*1969\*,\s*(?:19)?70\*$/i.test(base.appearanceYears.trim());
  const isIraanTitleTypo = normalizedName === 'iraan'
    && base.stateTitles === 0 && base.stateFinalAppearances === 2
    && /^3A:\s*1996\s*;\s*2AD2:\s*2016$/i.test(base.appearanceYears.trim());
  // Championship-year records are authoritative for historical classes.
  // Limit these repairs to the exact conflicting aggregate rows observed.
  const isHuntsvilleClassTypo = normalizedName === 'huntsville'
    && base.stateTitles === 2 && base.stateFinalAppearances === 2
    && /^4A:\s*1953\*\s*;\s*5A:\s*1980\*$/i.test(base.appearanceYears.trim());
  const isBellClassTypo = normalizedName === 'hurst bell'
    && base.stateTitles === 0 && base.stateFinalAppearances === 1
    && /^6A:\s*1982$/i.test(base.appearanceYears.trim());
  const isHuttoClassTypo = normalizedName === 'hutto'
    && base.stateTitles === 0 && base.stateFinalAppearances === 1
    && /^4AD2:\s*2005$/i.test(base.appearanceYears.trim());
  const isIdalouClassTypo = normalizedName === 'idalou'
    && base.stateTitles === 1 && base.stateFinalAppearances === 1
    && /^3AD2:\s*2010\*$/i.test(base.appearanceYears.trim());
  const isJacksboroClassTypo = normalizedName === 'jacksboro'
    && base.stateTitles === 2 && base.stateFinalAppearances === 2
    && /^4A:\s*1962\*,\s*(?:19)?71\*$/i.test(base.appearanceYears.trim());
  const isJasperClassTypo = normalizedName === 'jasper'
    && base.stateTitles === 0 && base.stateFinalAppearances === 1
    && /^4AD2:\s*2004$/i.test(base.appearanceYears.trim());
  const isJeffersonClassTypo = normalizedName === 'jefferson'
    && base.stateTitles === 1 && base.stateFinalAppearances === 1
    && /^4A:\s*1986\*$/i.test(base.appearanceYears.trim());
  const documentedCorrection = isCarroll2003Typo ? {
    note: "UIL's summary incorrectly marks the 2003 Carroll appearance as a title. UIL's direct game recap says Katy won 16–15; Carroll ISD counts eight actual championships.",
    sourceUrl: 'https://www.uiltexas.org/100/football',
  } : isInglesideClassTypo ? {
    note: "UIL's original year-by-year championship list records both Ingleside runner-up appearances as Class 1A: Rotan 39–6 in 1962 and Archer City 13–6 in 1964. The aggregate row labels them 3A; the original classifications are displayed here.",
    sourceUrl: 'https://wwwprod.uiltexas.org/historical-archives/athletics/archives/football/champions.html',
  } : isHullDaisettaClassTypo ? {
    note: "The UIL championship-year archive identifies both Hull-Daisetta finals as Class 1A: Albany won in 1961 and Hull-Daisetta won in 1979. The aggregate row labels both 3A.",
    sourceUrl: 'https://www.uiltexas.org/historical-archives/athletics/archives/football/champions.html',
  } : isIowaParkClassTypo ? {
    note: "UIL championship-year records identify Iowa Park's 1969 outright title and 1970 shared title as Class 2A, not the aggregate row's 4A.",
    sourceUrl: 'https://www.uiltexas.org/historical-archives/athletics/archives/football/champions.html',
  } : isIraanTitleTypo ? {
    note: "UIL's championship-year records show Iraan won the 1996 Class 2A title 14–7 over Groveton and lost the 2016 Class 2A Division II final 49–28 to Bremond. The aggregate row omits the 1996 title and mislabels its classification.",
    sourceUrl: 'https://www.uiltexas.org/historical-archives/athletics/archives/football/champions.html',
  } : isHuntsvilleClassTypo ? {
    note: "UIL championship-year records identify Huntsville's 1953 title as Class 2A and 1980 title as Class 4A, rather than the aggregate row's 4A and 5A.",
    sourceUrl: 'https://www.uiltexas.org/historical-archives/athletics/archives/football/champions.html',
  } : isBellClassTypo ? {
    note: "UIL's 1982 championship-year record identifies Hurst Bell as the Class 5A runner-up to Beaumont West Brook, rather than the aggregate row's Class 6A.",
    sourceUrl: 'https://www.uiltexas.org/historical-archives/athletics/archives/football/champions.html',
  } : isHuttoClassTypo ? {
    note: "The UIL 2005 championship-year archive records Hutto as Class 3A Division II runner-up to Tatum, rather than the aggregate row's Class 4A Division II.",
    sourceUrl: 'https://www.uiltexas.org/football/archives/P240',
  } : isIdalouClassTypo ? {
    note: "The UIL 2010 championship-year archive records Idalou as Class 2A Division II champion over Lexington, rather than the aggregate row's Class 3A Division II.",
    sourceUrl: 'https://www.uiltexas.org/football/archives/P184',
  } : isJacksboroClassTypo ? {
    note: "The UIL championship-year archive places Jacksboro's 1962 and 1971 championships in Class 2A, not the aggregate row's 4A.",
    sourceUrl: 'https://www.uiltexas.org/historical-archives/athletics/archives/football/champions.html',
  } : isJasperClassTypo ? {
    note: "UIL's 2004 championship-year archive identifies Jasper as Class 3A Division II runner-up to Gilmer, not Class 4A Division II.",
    sourceUrl: 'https://www.uiltexas.org/football/archives/P248',
  } : isJeffersonClassTypo ? {
    note: "The original UIL 1986 playoff archive lists Jefferson as Class 3A champion over Cuero; the aggregate table labels the title 4A.",
    sourceUrl: 'https://www.uiltexas.org/historical-archives/athletics/archives/football/playoff_text/86at_bfb.html',
  } : undefined;

  const supplementedFinals = (recentHistory?.finals ?? [])
    .filter((final) => Number.parseInt(final.season.slice(0, 4), 10) > history.publishedThroughYear)
    .map((final) => ({
      season: final.season,
      conference: final.conference,
      result: final.result,
      opponent: final.opponent,
    }));

  return {
    stateTitles: base.stateTitles - (isCarroll2003Typo ? 1 : 0) + (isIraanTitleTypo ? 1 : 0) + supplementedFinals.filter((final) => final.result === 'Champion').length,
    stateFinalAppearances: base.stateFinalAppearances + supplementedFinals.length,
    appearanceYears: isCarroll2003Typo ? base.appearanceYears.replace(/03\*/, '03') : isInglesideClassTypo ? '1A:1962,64' : isHullDaisettaClassTypo ? '1A:1961,79*' : isIowaParkClassTypo ? '2A:1969*,70*' : isIraanTitleTypo ? '2A:1996*; 2AD2:2016' : isHuntsvilleClassTypo ? '2A:1953*; 4A:1980*' : isBellClassTypo ? '5A:1982' : isHuttoClassTypo ? '3AD2:2005' : isIdalouClassTypo ? '2AD2:2010*' : isJacksboroClassTypo ? '2A:1962*,71*' : isJasperClassTypo ? '3AD2:2004' : isJeffersonClassTypo ? '3A:1986*' : base.appearanceYears,
    documentedCorrection,
    publishedThroughYear: history.publishedThroughYear,
    supplementedFinals,
    sourceUrl: UIL_FOOTBALL_ALL_TIME_APPEARANCES_URL,
    recentArchiveSourceUrl: supplementedFinals.length ? recentHistory?.sourceUrl : undefined,
    matchMethod: 'exact-normalized-uil-name',
  };
}

export const UIL_ALL_TIME_FOOTBALL_HISTORY_SOURCE = {
  sourceUrl: UIL_FOOTBALL_ALL_TIME_APPEARANCES_URL,
  fallbackUrl: UIL_FOOTBALL_ALL_TIME_FALLBACK_URL,
  cacheTtlMs: ALL_TIME_CACHE_TTL_MS,
} as const;
