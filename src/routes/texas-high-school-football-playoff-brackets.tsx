import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildMeta, canonicalLink } from '@/lib/seo';
const canonicalPath = '/texas-high-school-football-playoff-brackets';

export const Route = createFileRoute(canonicalPath)({
  head: () => ({
    meta: buildMeta(texasDefinedBrand, {
      canonicalPath,
      title: '2026 Texas High School Football Playoff Brackets | 1A–6A',
      description: 'Find all twelve official 2026 UIL Texas high school football playoff brackets for 1A–6A, Division I and II, with direct MaxPreps-powered source links.',
    }),
    links: [canonicalLink(texasDefinedBrand, canonicalPath)],
  }),
});

