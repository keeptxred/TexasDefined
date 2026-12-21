import { BATCH041_AUTHORITY_FIRST_FIVE } from './batch041-authority-first-five.ts';
import { BATCH041_AUTHORITY_SECOND_FIVE } from './batch041-authority-second-five.ts';
import { BATCH041_AUTHORITY_THIRD_FIVE } from './batch041-authority-third-five.ts';
import { BATCH041_AUTHORITY_FOURTH_FIVE } from './batch041-authority-fourth-five.ts';
import { BATCH041_AUTHORITY_FIFTH_FIVE } from './batch041-authority-fifth-five.ts';
import { BATCH041_RUNTIME } from './batch041-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH041_AUTHORITY_FIRST_FIVE, ...BATCH041_AUTHORITY_SECOND_FIVE, ...BATCH041_AUTHORITY_THIRD_FIVE, ...BATCH041_AUTHORITY_FOURTH_FIVE, ...BATCH041_AUTHORITY_FIFTH_FIVE };
const descriptions: Record<string,string> = {
  "premont": "Find Premont Cowboys varsity football updates and the Jim Wells County campus. Check the school’s dated announcements for game details.",
  "price-carlisle": "Find Carlisle Indians football updates for the Price campus and see how the UIL archive documents the team’s quarterfinal.",
  "princeton": "Find Princeton Panthers varsity football updates, the Collin County campus and which dated school announcements to check before traveling.",
  "progreso": "Find Progreso Red Ants football updates and distinguish the Hidalgo County school’s official football material from its posted game results.",
  "prosper": "Find Prosper Eagles football updates for Prosper High School. Check the campus and team name before buying tickets for shared district venues.",
  "prosper-richland": "Find Richland Raiders football updates and the current campus on Prairie Drive. Separate its independent 2025 season from 2026 UIL play.",
  "prosper-rock-hill": "Find Rock Hill Blue Hawks football updates for Prosper ISD’s Frisco-campus team. Check the exact school name when searching schedules.",
  "prosper-walnut-grove": "Find Walnut Grove Wildcats football updates and distinguish the Prosper ISD team from the district’s Eagles, Raiders and Blue Hawks.",
  "psja-memorial": "Find PSJA Memorial Wolverines football updates for the Alamo campus. Separate this varsity team from the other PSJA programs.",
  "psja-north": "Find PSJA North Raiders football updates for the Pharr campus on Nolana. Keep its varsity records separate from other PSJA schools.",
  "psja-southwest": "Find PSJA Southwest Javelinas football updates for the Javelina Drive campus. Check the exact school when comparing PSJA schedules.",
  "quanah": "Find Quanah Indians football updates and the UIL’s distinct 1961 and 1988 state-final records for the Hardeman County program.",
  "queen-city": "Find Queen City Bulldogs football updates and learn how to distinguish a placeholder from a verified final in the posted schedule.",
  "quinlan-boles": "Find Boles Hornets football updates for Boles ISD. See why these dated varsity fixtures are not Quinlan Ford Panthers games.",
  "quinlan-ford": "Find Ford Panthers football updates for Quinlan ISD. Check the official schedule and distinguish this team from Boles ISD’s Hornets.",
  "quitman": "Find Quitman Bulldogs football updates and the school’s dated 2026 varsity homecoming notice. Check the official listing before you go.",
  "rains": "Find Rains Wildcats football updates and learn which official schedule details to check when a listing still shows a placeholder.",
  "ralls": "Find Ralls Jackrabbits football updates and learn to check whether each date is a road or neutral game before leaving for the venue.",
  "ranger": "Find Ranger Bulldogs six-man football updates and distinguish the program’s historic UIL title from its current six-man alignment.",
  "rankin": "Find Rankin Red Devils football updates and distinguish the current schedule from the UIL’s archived postseason records.",
  "raymondville": "Find Raymondville Bearkats football updates for the Willacy County school. Check the exact varsity listing before making game-day plans.",
  "red-oak": "Find Red Oak Hawks football updates, the move to 6A District 11 and how to confirm whether a home game is at the temporary Lancaster venue.",
  "redwater": "Find Redwater Dragons football updates and use the district’s dated schedule version to check fixtures before traveling.",
  "refugio": "Find Refugio Bobcats football updates and the UIL’s separate state-final records. Use the dated school listing for your next game."
};
const profiles = new Map<string, FootballProgramEditorial>();
for (const row of BATCH041_RUNTIME) {
 const guide = authored[row.slug];
 if (!guide || guide.watch !== row.schedule || !descriptions[row.slug]) throw new Error(`Missing Batch041 source record: ${row.slug}`);
 profiles.set(row.slug, {slug: row.slug, intro: guide.overview[0], seo: { ...guide.seo, description: descriptions[row.slug] },
   schedule: { label: `Check ${row.name} varsity football schedule and updates`, sourceUrl: guide.watch,
     sourceLabel: 'Official school, district, or athletics source', verifiedAt: guide.schedule.verifiedAt },
   overview: [...guide.overview], faq: guide.faq.map(item=>({...item})), milestones: guide.milestones.map(item=>({...item}))});
}
export function getBatch041FootballEditorial(slug: string) { return profiles.get(slug); }
