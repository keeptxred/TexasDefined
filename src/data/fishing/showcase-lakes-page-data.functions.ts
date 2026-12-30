import { createServerFn } from "@tanstack/react-start";

import { loadLiveLakeLevelResilient } from "./live-lake-level-fetch.server";
import { loadShowcaseLakesPageDataServer } from "./showcase-lakes-page-data.server";

const PAGE_LIVE_LEVEL_BUDGET_MS = 1_500;
// Keep optional readings off editorial SSR for routes with observed provider failures.
const DEFERRED_LIVE_LEVEL_SLUGS = new Set(["lake-stamford", "falcon-international-reservoir", "lake-abilene"]);

async function loadPageLiveLakeLevel(sourceUrl: string) {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      loadLiveLakeLevelResilient(sourceUrl),
      new Promise<null>((resolve) => {
        timeoutId = setTimeout(() => resolve(null), PAGE_LIVE_LEVEL_BUDGET_MS);
      }),
    ]);
  } catch {
    // A provider error must not prevent a sourced lake guide from rendering.
    return null;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export const getShowcaseLakePageData = createServerFn({ method: "GET" })
  .inputValidator((data: { slug: string; section?: "reports" }) => data)
  .handler(async ({ data }) => {
    try {
      const lake = loadShowcaseLakesPageDataServer(data.slug)[data.slug];
      if (!lake) return null;
      return {
        ...lake,
        // Existing incident routes avoid the duplicate optional remote reading.
        // Weatherford's reports page received HTTP 503 / Worker error 1102
        // in the signed December 26 audit. Only that report SSR defers the
        // optional water-level reading; report loading and source rules stay
        // unchanged. LiveLakeLevelStrip calls the source after hydration.
        liveLakeLevel: DEFERRED_LIVE_LEVEL_SLUGS.has(data.slug)
          || (data.slug === "lake-weatherford" && data.section === "reports")
          ? null : await loadPageLiveLakeLevel(lake.sources.liveLevel.url),
      };
    } catch (error) {
      console.error("[fishing-lake-page-data] Unable to render lake", data.slug, error);
      throw error;
    }
  });

export const getShowcaseLakesPageData = createServerFn({ method: "GET" }).handler(async () => {
  const pageData = loadShowcaseLakesPageDataServer();
  const entries = await Promise.all(
    Object.entries(pageData).map(async ([slug, lake]) => [
      slug,
      {
        ...lake,
        liveLakeLevel: await loadLiveLakeLevelResilient(lake.sources.liveLevel.url),
      },
    ] as const),
  );
  return Object.fromEntries(entries);
});
