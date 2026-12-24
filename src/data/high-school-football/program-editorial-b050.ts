import { BATCH050_AUTHORITY_FIRST_FIVE } from './batch050-authority-first-five.ts';
import { BATCH050_AUTHORITY_SECOND_FIVE } from './batch050-authority-second-five.ts';
import { BATCH050_AUTHORITY_THIRD_FIVE } from './batch050-authority-third-five.ts';
import { BATCH050_AUTHORITY_FOURTH_FIVE } from './batch050-authority-fourth-five.ts';
import { BATCH050_AUTHORITY_FIFTH_FIVE } from './batch050-authority-fifth-five.ts';
import { BATCH050_RUNTIME } from './batch050-county-edges.ts';
import { BATCH050_HOLDS, BATCH050_VAN_HORN_AUTHORITY } from './batch050-hold-evidence.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH050_AUTHORITY_FIRST_FIVE, ...BATCH050_AUTHORITY_SECOND_FIVE, ...BATCH050_AUTHORITY_THIRD_FIVE, ...BATCH050_AUTHORITY_FOURTH_FIVE, ...BATCH050_AUTHORITY_FIFTH_FIVE, 'van-horn': BATCH050_VAN_HORN_AUTHORITY };
const profiles = new Map<string, FootballProgramEditorial>();
if (BATCH050_RUNTIME.length !== 23 || new Set(BATCH050_RUNTIME.map(row=>row.slug)).size !== 23 || BATCH050_HOLDS.length !== 2 || Object.keys(authored).length !== 25) throw new Error('Invalid Batch050 isolated source-ready boundary');
const holdSlugs = new Set<string>(BATCH050_HOLDS.map(row=>row.slug));
for (const row of BATCH050_RUNTIME) {
 const guide = authored[row.slug];
 if (holdSlugs.has(row.slug) || !guide || guide.watch !== row.schedule || guide.name !== row.name || !row.name.endsWith(' '+row.mascot)) throw new Error(`Invalid Batch050 candidate: ${row.slug}`);
 profiles.set(row.slug, {slug: row.slug, intro: guide.overview[0], seo: {...guide.seo},
   schedule: { label: guide.schedule.label, sourceUrl: guide.watch, sourceLabel: guide.schedule.sourceLabel, verifiedAt: guide.schedule.verifiedAt },
   overview: [...guide.overview], faq: guide.faq.map(item=>({...item})), milestones: guide.milestones.map(item=>({...item}))});
}
export function getBatch050FootballEditorial(slug: string) { return profiles.get(slug); }

// Draft entry point: historical Van Horn candidate has no freshly accessible written mascot proof.
export function getBatch050DraftFootballEditorial(slug: string) {
 return slug === 'van-horn' ? undefined : getBatch050FootballEditorial(slug);
}
