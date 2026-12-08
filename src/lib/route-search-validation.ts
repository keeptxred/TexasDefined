import type { SearchSchemaInput } from '@tanstack/react-router';

// These two public search routes only accept strings. Keeping their tiny
// validators independent of Zod avoids eagerly importing a full schema runtime
// into every route; server inputs and complex form schemas still use Zod.
export type GlobalSearch = { q?: string };
const exploreKeys = ['q', 'category', 'region', 'season', 'accessible', 'origin', 'radius'] as const;
export type ExploreSearch = Record<(typeof exploreKeys)[number], string>;

function assertSearchObject(input: unknown): asserts input is Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new Error('Invalid search parameters');
  }
}

export function parseGlobalSearch(input: GlobalSearch & SearchSchemaInput): GlobalSearch {
  assertSearchObject(input);
  if (input.q !== undefined && typeof input.q !== 'string') throw new Error('Invalid search query');
  return 'q' in input ? { q: input.q } : {};
}

export function parseExploreSearch(input: Partial<ExploreSearch> & SearchSchemaInput): ExploreSearch {
  assertSearchObject(input);
  const text = (key: keyof ExploreSearch) => typeof input[key] === 'string' ? input[key] : '';
  return Object.fromEntries(exploreKeys.map(key => [key, text(key)])) as ExploreSearch;
}
