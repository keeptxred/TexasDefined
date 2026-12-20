import { BATCH037_AUTHORITY_FIRST_FIVE } from './batch037-authority-first-five.ts';
import { BATCH037_AUTHORITY_SECOND_FIVE } from './batch037-authority-second-five.ts';
import { BATCH037_AUTHORITY_THIRD_FIVE } from './batch037-authority-third-five.ts';
import { BATCH037_AUTHORITY_FOURTH_FIVE } from './batch037-authority-fourth-five.ts';
import { BATCH037_AUTHORITY_FIFTH_FIVE } from './batch037-authority-fifth-five.ts';
import { BATCH037_RUNTIME } from './batch037-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH037_AUTHORITY_FIRST_FIVE, ...BATCH037_AUTHORITY_SECOND_FIVE, ...BATCH037_AUTHORITY_THIRD_FIVE, ...BATCH037_AUTHORITY_FOURTH_FIVE, ...BATCH037_AUTHORITY_FIFTH_FIVE };
const profiles = new Map<string, FootballProgramEditorial>();
if (BATCH037_RUNTIME.length !== 25 || new Set(BATCH037_RUNTIME.map(row=>row.slug)).size !== 25 || Object.keys(authored).length !== 25) throw new Error('Invalid Batch037 runtime boundary');
for (const row of BATCH037_RUNTIME) {
 const guide = authored[row.slug];
 if (!guide || guide.watch !== row.schedule || guide.name !== row.name || !row.name.endsWith(' '+row.mascot)) throw new Error(`Missing Batch037 source record: ${row.slug}`);
 profiles.set(row.slug, {slug: row.slug, intro: guide.overview[0], seo: {...guide.seo},
   schedule: { label: `Check ${row.name} varsity football schedule and updates`, sourceUrl: guide.watch,
     sourceLabel: 'Official school, district, or athletics source', verifiedAt: '2026-12-17' },
   overview: [...guide.overview], faq: guide.faq.map(item=>({...item})), milestones: guide.milestones.map(item=>({...item}))});
}
export function getBatch037FootballEditorial(slug: string) { return profiles.get(slug); }
