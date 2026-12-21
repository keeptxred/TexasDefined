import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildMeta, canonicalLink } from '@/lib/seo';
const canonicalPath = '/texas-high-school-football-matchups';

export const Route = createFileRoute(canonicalPath)({
  head: () => ({
    meta: buildMeta(texasDefinedBrand, {
      canonicalPath,
      title: 'Texas High School Football Matchups & Verified Scores | 2026',
      description: 'Follow individually sourced Texas high school football matchups, kickoff times, records and final scores, with team pages and a clear last-verified date.',
    }),
    links: [canonicalLink(texasDefinedBrand, canonicalPath)],
  }),
});

