import { BATCH053_AUTHORITY_FIRST_FIVE } from './batch053-authority-first-five.ts';
import { BATCH053_AUTHORITY_SECOND_FIVE } from './batch053-authority-second-five.ts';
import { BATCH053_AUTHORITY_FINAL_TWO } from './batch053-authority-final-two.ts';
import { BATCH053_RUNTIME } from './batch053-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';

const authored = { ...BATCH053_AUTHORITY_FIRST_FIVE, ...BATCH053_AUTHORITY_SECOND_FIVE, ...BATCH053_AUTHORITY_FINAL_TWO };
const profiles = new Map<string, FootballProgramEditorial>();
for (const row of BATCH053_RUNTIME) {
  const guide = authored[row.slug];
  if (!guide || guide.watch !== row.schedule || guide.name !== row.name) {
    throw new Error(`Missing or mismatched Batch053 source record: ${row.slug}`);
  }
  profiles.set(row.slug, {
    slug: row.slug,
    intro: guide.overview[0],
    seo: { ...guide.seo },
    schedule: { label: guide.schedule.label, sourceUrl: guide.schedule.sourceUrl,
      sourceLabel: 'Official school, district or athletics source', verifiedAt: guide.schedule.verifiedAt },
    overview: [...guide.overview],
    faq: guide.faq.map(item => ({ ...item })),
    milestones: guide.milestones.map(item => ({ ...item })),
  });
}

export function getBatch053FootballEditorial(slug: string) { return profiles.get(slug); }
