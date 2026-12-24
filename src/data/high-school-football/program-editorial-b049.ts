import { BATCH049_AUTHORITY_FIRST_FIVE } from './batch049-authority-first-five.ts';
import { BATCH049_AUTHORITY_SECOND_FIVE } from './batch049-authority-second-five.ts';
import { BATCH049_AUTHORITY_THIRD_FIVE } from './batch049-authority-third-five.ts';
import { BATCH049_AUTHORITY_FOURTH_FIVE } from './batch049-authority-fourth-five.ts';
import { BATCH049_AUTHORITY_FIFTH_FIVE } from './batch049-authority-fifth-five.ts';
import { BATCH049_CANDIDATES, BATCH049_RUNTIME } from './batch049-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH049_AUTHORITY_FIRST_FIVE, ...BATCH049_AUTHORITY_SECOND_FIVE, ...BATCH049_AUTHORITY_THIRD_FIVE, ...BATCH049_AUTHORITY_FOURTH_FIVE, ...BATCH049_AUTHORITY_FIFTH_FIVE };
const profiles = new Map<string, FootballProgramEditorial>();
const ready = new Set<string>(BATCH049_RUNTIME.map(x=>x.slug));
for(const row of BATCH049_CANDIDATES) {
  const guide = authored[row.slug];
  if(!guide || guide.name!==row.name || guide.watch!==row.schedule || profiles.has(row.slug)) throw new Error(`Missing or conflicting Batch049 source: ${row.slug}`);
  profiles.set(row.slug,{slug:row.slug,intro:guide.overview[0],seo:{...guide.seo},
    schedule:{label:row.slug==='texas-wind-waco'?'Check the Texas Wind Skyhawks varsity football schedule':`Check ${row.name} varsity football schedule and updates`,
      sourceUrl:guide.watch,sourceLabel:'Official school, district, or athletics source',verifiedAt:row.slug==='texas-city'?'2026-12-24':'2026-12-17'},
    overview:[...guide.overview],faq:guide.faq.map(v=>({...v})),milestones:guide.milestones.map(v=>({...v}))});
}
if(profiles.size!==25 || Object.keys(authored).length!==25 || ready.size!==23)throw new Error('Batch049 exact disposition differs from 25 candidates including 23 campus-ready');
/** Candidate lookup is for focused tests/review, not routing. */
export function getBatch049PreparedFootballEditorial(slug:string){return profiles.get(slug);}
/** The ordinary campus runtime adapter must not expose either unintegrated hold. */
export function getBatch049FootballEditorial(slug:string){return ready.has(slug)?profiles.get(slug):undefined;}
