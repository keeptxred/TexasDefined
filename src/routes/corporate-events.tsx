import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildMeta, canonicalLink } from '@/lib/seo';

const canonicalPath = '/corporate-events';

export const Route = createFileRoute('/corporate-events')({
  head: () => ({
    meta: buildMeta(texasDefinedBrand, {
      canonicalPath,
      title: 'Texas Corporate Events & Team Building Finder',
      description: 'Find source-backed corporate event venues across Texas. Compare group size, budget and activities in Houston, DFW, Austin, San Antonio and beyond.',
    }),
    links: [canonicalLink(texasDefinedBrand, canonicalPath)],
  }),
});
