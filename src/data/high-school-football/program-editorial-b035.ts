import { BATCH035_AUTHORITY_FIRST_FIVE } from './batch035-authority-first-five.ts';
import { BATCH035_AUTHORITY_SECOND_FIVE } from './batch035-authority-second-five.ts';
import { BATCH035_AUTHORITY_THIRD_FIVE } from './batch035-authority-third-five.ts';
import { BATCH035_AUTHORITY_FOURTH_FIVE } from './batch035-authority-fourth-five.ts';
import { BATCH035_AUTHORITY_FIFTH_FIVE } from './batch035-authority-fifth-five.ts';
import { BATCH035_RUNTIME } from './batch035-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH035_AUTHORITY_FIRST_FIVE, ...BATCH035_AUTHORITY_SECOND_FIVE, ...BATCH035_AUTHORITY_THIRD_FIVE, ...BATCH035_AUTHORITY_FOURTH_FIVE, ...BATCH035_AUTHORITY_FIFTH_FIVE };
const profiles = new Map<string, FootballProgramEditorial>();
for (const row of BATCH035_RUNTIME) {
 const guide = authored[row.slug];
 if (!guide || guide.watch !== row.schedule) throw new Error(`Missing Batch035 source record: ${row.slug}`);
 profiles.set(row.slug, {slug: row.slug, intro: guide.overview[0], seo: {...guide.seo},
   schedule: { label: `Check ${row.name} varsity football schedule and updates`, sourceUrl: guide.watch,
     sourceLabel: 'Official school, district, or athletics source', verifiedAt: '2026-12-17' },
   overview: [...guide.overview], faq: guide.faq.map(item=>({...item})), milestones: guide.milestones.map(item=>({...item}))});
}
export function getBatch035FootballEditorial(slug: string) { return profiles.get(slug); }
