import { BATCH046_AUTHORITY_FIRST_FIVE } from './batch046-authority-first-five.ts';
import { BATCH046_AUTHORITY_SECOND_FIVE } from './batch046-authority-second-five.ts';
import { BATCH046_AUTHORITY_THIRD_FIVE } from './batch046-authority-third-five.ts';
import { BATCH046_AUTHORITY_FOURTH_FIVE } from './batch046-authority-fourth-five.ts';
import { BATCH046_AUTHORITY_FIFTH_FIVE } from './batch046-authority-fifth-five.ts';
import { BATCH046_RUNTIME } from './batch046-county-edges.ts';
import { getFootballProgramEditorial, type FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH046_AUTHORITY_FIRST_FIVE, ...BATCH046_AUTHORITY_SECOND_FIVE, ...BATCH046_AUTHORITY_THIRD_FIVE, ...BATCH046_AUTHORITY_FOURTH_FIVE, ...BATCH046_AUTHORITY_FIFTH_FIVE };
const descriptions: Record<string,string> = {
  "santa-gertrudis-acad": "Find Santa Gertrudis Academy football updates for the West Santa Gertrudis high-school campus, separate from the district office and other school.",
  "santa-maria": "Find Santa Maria Cougars football updates for the Cameron County campus. This program is separate from the Santa Rosa Warriors.",
  "santa-rosa": "Find Santa Rosa Warriors football updates and the exact Cameron County campus. Check the varsity listing for games against Santa Maria.",
  "santo": "Find Santo Wildcats football updates and distinguish a dated neutral-site playoff notice from a permanent venue or a verified game result.",
  "saratoga-west-hardin": "Find West Hardin Oilers football updates for the Saratoga campus. This Hardin County school is not the nearby Hardin Hornets program.",
  "savoy": "Find Savoy Cardinals six-man football updates and use the school’s dated varsity notices to confirm game time and venue.",
  "schertz-clemens": "Find Samuel Clemens Buffaloes football updates for the public Guadalupe County campus, separate from private John Paul II.",
  "schertz-john-paul-ii": "Find John Paul II Guardians varsity football updates for the Schertz-area Comal County campus and its TAPPS competition context.",
  "schulenburg": "Find Schulenburg Shorthorns football updates and check the school’s dated varsity listing for the opponent, kickoff and game site.",
  "scurry-rosser": "Find Scurry-Rosser Wildcats football updates for the Kaufman County campus. Use the official varsity schedule before making travel plans.",
  "seagraves": "Find Seagraves Eagles football updates for the Gaines County school and confirm the specific varsity fixture on the district’s schedule.",
  "sealy": "Find Sealy Tigers football updates for the Austin County campus. Check the dated school listing for game time and venue.",
  "seguin": "Find Seguin Matadors football updates for the Guadalupe County school. This program is separate from Arlington Seguin’s Cougars.",
  "seminole": "Find Seminole Indians football updates and the Gaines County high-school campus, distinct from other school buildings and game venues.",
  "seymour": "Find Seymour Panthers football updates for the Baylor County school at 500 Stadium Drive and check the district’s dated varsity notices.",
  "shallowater": "Find Shallowater Mustangs football updates and the high-school campus at 1009 State Champions Drive. Verify each game’s venue separately.",
  "shamrock": "Find Shamrock Fighting Irish football updates and learn why submitted enrollment does not replace the official UIL football alignment.",
  "sharyland-pioneer": "Find Sharyland Pioneer Diamondbacks football updates and distinguish the varsity program from Sharyland High School’s Rattlers.",
  "shelbyville": "Find Shelbyville Dragons football updates for the Shelby County campus and confirm the exact varsity date with the school.",
  "sheldon-king": "Find C.E. King Panthers football updates and UIL’s confirmed 41–24 state-final win over North Crowley. District 17 is a separate listing.",
  "shepherd": "Find Shepherd Pirates football updates. Check the event notice for the actual postseason game site, not just the school address.",
  "sherman": "Find Sherman Bearcats football updates and the district’s varsity venue transition to the Tommy Hudspeth complex.",
  "shiner": "Find Shiner Comanches football updates and the UIL’s confirmed 28–24 state-final loss to Muenster after a 35–13 semifinal win.",
  "sidney": "Find Sidney Eagles six-man football updates. Check the official varsity schedule and separate it from junior-high fixtures.",
  "sierra-blanca": "Find Sierra Blanca Vaqueros six-man football updates and distinguish official high-school dates from junior-high games."
};
const profiles = new Map<string, FootballProgramEditorial>();
for (const row of BATCH046_RUNTIME) {
 const guide = authored[row.slug];
 if (!guide || guide.watch !== row.schedule || !descriptions[row.slug]) throw new Error(`Missing Batch046 source record: ${row.slug}`);
 // Shamrock already has nine source-authored 2026 schedule fixtures. Keep the
 // existing season (and its dated source fields) so the strict reviewed-finals
 // overlay can reconcile all four district results without inventing a season.
 const preserved = row.slug === 'shamrock' ? getFootballProgramEditorial(row.slug) : null;
 profiles.set(row.slug, {...preserved, slug: row.slug, intro: guide.overview[0], seo: { ...guide.seo, description: descriptions[row.slug] },
   schedule: { label: `Check ${row.name} varsity football schedule and updates`, sourceUrl: guide.watch,
     sourceLabel: 'Official school, district, or athletics source', verifiedAt: guide.schedule.verifiedAt },
   overview: [...guide.overview], faq: guide.faq.map(item=>({...item})), milestones: guide.milestones.map(item=>({...item}))});
}
export function getBatch046FootballEditorial(slug: string) { return profiles.get(slug); }

export function getBatch046OfficialPrivateAlignment(slug: string) {
 if (slug !== 'schertz-john-paul-ii') return undefined;
 return {
  slug, association: 'TAPPS' as const, divisionLabel: 'Division V · Non-Aligned',
  seasonLabel: '2026–27', sourceUrl: 'https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3',
  sourceLabel: 'TAPPS 2026–27 Football alignment', sourceKind: 'official-association' as const, verifiedAt: '2026-12-23',
  officialRow: 'John Paul II Catholic High School-Schertz',
  finalAnnouncement: 'https://tapps.biz/2026-28-alignment-final/',
 };
}
