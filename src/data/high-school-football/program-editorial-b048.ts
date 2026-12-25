import { BATCH048_AUTHORITY_FIRST_FIVE } from './batch048-authority-first-five.ts';
import { BATCH048_AUTHORITY_SECOND_FIVE } from './batch048-authority-second-five.ts';
import { BATCH048_AUTHORITY_THIRD_FIVE } from './batch048-authority-third-five.ts';
import { BATCH048_AUTHORITY_FOURTH_FIVE } from './batch048-authority-fourth-five.ts';
import { BATCH048_AUTHORITY_FIFTH_FIVE } from './batch048-authority-fifth-five.ts';
import { BATCH048_RUNTIME } from './batch048-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH048_AUTHORITY_FIRST_FIVE, ...BATCH048_AUTHORITY_SECOND_FIVE, ...BATCH048_AUTHORITY_THIRD_FIVE, ...BATCH048_AUTHORITY_FOURTH_FIVE, ...BATCH048_AUTHORITY_FIFTH_FIVE };
const profiles = new Map<string, FootballProgramEditorial>();
for (const row of BATCH048_RUNTIME) {
 const guide = authored[row.slug];
 if (!guide || guide.watch !== row.schedule || guide.schedule.sourceUrl !== row.schedule || guide.schedule.verifiedAt !== row.scheduleVerifiedAt) throw new Error(`Missing Batch048 source record: ${row.slug}`);
 profiles.set(row.slug,{slug:row.slug,intro:guide.overview[0],seo:{...guide.seo},schedule:{...guide.schedule},overview:[...guide.overview],faq:guide.faq.map(item=>({...item})),milestones:guide.milestones.map(item=>({...item}))});
}
export function getBatch048FootballEditorial(slug: string) { return profiles.get(slug); }

export function getBatch048OfficialPrivateAlignment(slug:string) {if(slug!=='st-joseph-victoria')return undefined;return {slug,association:'TAPPS' as const,divisionLabel:'Division II',districtLabel:'District 4',seasonLabel:'2026–27',sourceUrl:'https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3',sourceLabel:'TAPPS 2026–27 Football alignment',sourceKind:'official-association' as const, verifiedAt:'2026-12-23',officialRowLabel:'St. Joseph High School-Victoria',finalAnnouncement:'https://tapps.biz/2026-28-alignment-final/'};}
