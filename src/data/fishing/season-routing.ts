import type { FishingSeason } from "./types";

export const FISHING_SEASONS_PATH = "/fishing/seasons";
// This date describes the underlying lake/species dataset; never silently restamp it.
export const FISHING_SEASONS_VERIFIED_AT = "2026-08-14";
// Page presentation and official advisory sources reviewed during this release.
export const FISHING_SEASONS_PAGE_REVIEWED_AT = "2026-11-09";
export const FISHING_SEASONS_EDITORIAL_UPDATED_AT = "2026-12-18";

// One answer set for both visible content and its structured representation.
export const FISHING_SEASONS_FAQ = [
  {
    "question": "What should I fish for in Texas this month?",
    "answer": "Pick the month and region first. The results show documented lake-and-species patterns for that season, not a forecast for the day you travel."
  },
  {
    "question": "How do I find winter fishing opportunities in Texas?",
    "answer": "Choose December, January or February to see documented winter and year-round lake patterns. For recently stocked rainbow trout, use the trout guide to check TPWD’s stocking dates separately."
  },
  {
    "question": "What does year-round mean?",
    "answer": "The source does not limit the opportunity to one named season. It does not mean water conditions, access or catch rates will be the same every month."
  },
  {
    "question": "Where do I check what is happening right now?",
    "answer": "Check the current reports section. If no fresh report is available, check weather, water levels, access and regulations directly; don’t use the seasonal calendar as a live report."
  }
] as const;
export const FISHING_SEASON_FILTERS = ["spring", "summer", "fall", "winter"] as const satisfies readonly FishingSeason[];

export type FishingSeasonFilter = (typeof FISHING_SEASON_FILTERS)[number];

export function isFishingSeasonFilter(value: unknown): value is FishingSeasonFilter {
  return typeof value === "string" && (FISHING_SEASON_FILTERS as readonly string[]).includes(value);
}
