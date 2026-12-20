import { BATCH045_AUTHORITY_FIRST_FIVE } from './batch045-authority-first-five.ts';
import { BATCH045_AUTHORITY_SECOND_FIVE } from './batch045-authority-second-five.ts';
import { BATCH045_AUTHORITY_THIRD_FIVE } from './batch045-authority-third-five.ts';
import { BATCH045_AUTHORITY_FOURTH_FIVE } from './batch045-authority-fourth-five.ts';
import { BATCH045_AUTHORITY_FIFTH_FIVE } from './batch045-authority-fifth-five.ts';
import { BATCH045_RUNTIME } from './batch045-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH045_AUTHORITY_FIRST_FIVE, ...BATCH045_AUTHORITY_SECOND_FIVE, ...BATCH045_AUTHORITY_THIRD_FIVE, ...BATCH045_AUTHORITY_FOURTH_FIVE, ...BATCH045_AUTHORITY_FIFTH_FIVE };
const descriptions: Record<string,string> = {
  "san-antonio-lee": "Find LEE Volunteers football updates for the North East ISD school, not Southwest Legacy. Check the official varsity listing for each game.",
  "san-antonio-macarthur": "Find MacArthur Brahmas football updates for the North East ISD campus. Confirm the exact school and varsity level on dated postings.",
  "san-antonio-madison": "Find Madison Mavericks football updates for North East ISD. Check the varsity listing for the opponent, home designation and game site.",
  "san-antonio-mccollum": "Find McCollum Cowboys football updates and distinguish the varsity Harlandale ISD Frontier Bowl from the separate flag-football event.",
  "san-antonio-memorial": "Find Memorial Minutemen football updates for Edgewood ISD. This varsity program is separate from the district’s Kennedy Rockets.",
  "san-antonio-reagan": "Find Reagan Rattlers football updates for the North East ISD campus. Confirm the exact team before using a district-wide game notice.",
  "san-antonio-roosevelt": "Find Roosevelt Rough Riders football updates from North East ISD. Check the official varsity listing rather than assuming a shared stadium.",
  "san-antonio-southside": "Find Southside Cardinals football updates for Southside ISD. Keep this varsity team separate from Southwest ISD and Southwest Legacy.",
  "san-antonio-southwest": "Find Southwest Dragons football updates and the campus on Dragon Lane. This Southwest ISD team is not the Legacy Titans.",
  "san-antonio-veterans-memorial": "Find Veterans Memorial Patriots football updates for Judson ISD. Confirm the exact school before following a Veterans Memorial schedule.",
  "san-antonio-wagner": "Find Wagner Thunderbirds football updates for Judson ISD and distinguish its varsity events from the district’s other high school teams.",
  "san-antonio-young-mens-leadership": "Find San Antonio Young Men’s Leadership Academy varsity football updates and check the school’s dated 2026 team notices.",
  "san-augustine": "Find San Augustine Wolves football updates. Use the school’s official varsity posting to confirm the opposing team and game site.",
  "san-benito": "Find San Benito Greyhounds football updates for the Cameron County school and check the official varsity listing before traveling.",
  "san-diego": "Find San Diego Vaqueros football updates for the Texas school and confirm the opponent and site in the official varsity posting.",
  "san-elizario": "Find San Elizario Eagles football updates in El Paso County. Use the school's dated varsity listing to verify the opponent and venue.",
  "san-marcos": "Find San Marcos Rattlers football updates for San Marcos CISD, separate from the similarly named private academy.",
  "san-saba": "Find San Saba Armadillos football updates and check the official varsity posting for the date and exact game location.",
  "sanderson": "Find Sanderson Eagles six-man football updates, including dated school evidence for the 2026 varsity program.",
  "sanford-fritch": "Find Sanford-Fritch Eagles football updates and distinguish the campus at 538 Eagle Boulevard from the district office at 540.",
  "sanger": "Find Sanger Indians football updates and the new high-school campus at 3001 FM 455. Confirm the actual game site separately.",
  "santa-anna": "Find Santa Anna Mountaineers six-man football updates and check dated school evidence for the current varsity schedule.",
  "santa-fe": "Find Santa Fe Indians football updates for the Galveston County campus. A Hitchcock recap’s publication date does not give the kickoff date."
};
const profiles = new Map<string, FootballProgramEditorial>();
const unpublishable = new Set(['san-antonio-legacy','southwest-legacy','san-perlita']);
for (const row of BATCH045_RUNTIME) {
 if (unpublishable.has(row.slug)) throw new Error('Batch045 held/alias slug must not become runtime: '+row.slug);
 const guide = authored[row.slug];
 if (!guide || guide.watch !== row.schedule || !descriptions[row.slug]) throw new Error(`Missing Batch045 source record: ${row.slug}`);
 profiles.set(row.slug, {slug: row.slug, intro: guide.overview[0], seo: { ...guide.seo, description: descriptions[row.slug] },
   schedule: { label: `Check ${row.name} varsity football schedule and updates`, sourceUrl: guide.watch,
     sourceLabel: 'Official school, district, or athletics source', verifiedAt: guide.schedule.verifiedAt },
   overview: [...guide.overview], faq: guide.faq.map(item=>({...item})), milestones: guide.milestones.map(item=>({...item}))});
}
export function getBatch045FootballEditorial(slug: string) { return profiles.get(slug); }
