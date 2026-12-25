import { BATCH052_AUTHORITY_FIRST_FIVE } from './batch052-authority-first-five.ts';
import { BATCH052_AUTHORITY_SECOND_FIVE } from './batch052-authority-second-five.ts';
import { BATCH052_AUTHORITY_THIRD_FIVE } from './batch052-authority-third-five.ts';
import { BATCH052_AUTHORITY_FOURTH_FIVE } from './batch052-authority-fourth-five.ts';
import { BATCH052_AUTHORITY_FIFTH_FIVE } from './batch052-authority-fifth-five.ts';
import { BATCH052_RUNTIME } from './batch052-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH052_AUTHORITY_FIRST_FIVE, ...BATCH052_AUTHORITY_SECOND_FIVE, ...BATCH052_AUTHORITY_THIRD_FIVE, ...BATCH052_AUTHORITY_FOURTH_FIVE, ...BATCH052_AUTHORITY_FIFTH_FIVE };
const profiles = new Map<string, FootballProgramEditorial>();
for (const row of BATCH052_RUNTIME) {
 if (String(row.slug) === 'wilson') throw new Error('Do not activate the Wilson current-varsity participation hold');
 const guide = authored[row.slug];
 if (!guide || guide.watch !== row.schedule) throw new Error(`Missing Batch052 source record: ${row.slug}`);
 profiles.set(row.slug, {slug: row.slug, intro: guide.overview[0], seo: {...guide.seo},
   schedule: { ...guide.schedule },
   overview: [...guide.overview], faq: guide.faq.map(item=>({...item})), milestones: guide.milestones.map(item=>({...item}))});
}
export function getBatch052FootballEditorial(slug: string) { return profiles.get(slug); }
