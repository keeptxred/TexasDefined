import { BATCH036_AUTHORITY_FIRST_FIVE } from './batch036-authority-first-five.ts';
import { BATCH036_AUTHORITY_SECOND_FIVE } from './batch036-authority-second-five.ts';
import { BATCH036_AUTHORITY_THIRD_FIVE } from './batch036-authority-third-five.ts';
import { BATCH036_AUTHORITY_FOURTH_FIVE } from './batch036-authority-fourth-five.ts';
import { BATCH036_AUTHORITY_FIFTH_FIVE } from './batch036-authority-fifth-five.ts';
import { BATCH036_RUNTIME } from './batch036-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH036_AUTHORITY_FIRST_FIVE, ...BATCH036_AUTHORITY_SECOND_FIVE, ...BATCH036_AUTHORITY_THIRD_FIVE, ...BATCH036_AUTHORITY_FOURTH_FIVE, ...BATCH036_AUTHORITY_FIFTH_FIVE };
const profiles = new Map<string, FootballProgramEditorial>();
for (const row of BATCH036_RUNTIME) {
  const guide = authored[row.slug];
  if (!guide || guide.name !== row.name || guide.watch !== row.schedule || profiles.has(row.slug))
    throw new Error(`Missing or conflicting Batch036 source record: ${row.slug}`);
  profiles.set(row.slug, { slug: row.slug, intro: guide.overview[0], seo: {...guide.seo},
    schedule: { label: row.slug === 'new-braunfels-christian'
      ? 'Check the academy athletics schedule'
      : `Check ${row.name} varsity football schedule and updates`,
      sourceUrl: guide.watch, sourceLabel: 'Official school, district, or athletics source', verifiedAt: '2026-12-17' },
    overview: [...guide.overview], faq: guide.faq.map(item => ({...item})), milestones: guide.milestones.map(item => ({...item}))
  });
}
if (profiles.size !== 25 || Object.keys(authored).length !== 25) throw new Error('Batch036 exact runtime cohort differs from 25');
export function getBatch036FootballEditorial(slug: string) { return profiles.get(slug); }
