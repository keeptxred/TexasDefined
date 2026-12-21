import { BATCH043_AUTHORITY_FIRST_FIVE } from './batch043-authority-first-five.ts';
import { BATCH043_AUTHORITY_SECOND_FIVE } from './batch043-authority-second-five.ts';
import { BATCH043_AUTHORITY_THIRD_FIVE } from './batch043-authority-third-five.ts';
import { BATCH043_AUTHORITY_FOURTH_FIVE } from './batch043-authority-fourth-five.ts';
import { BATCH043_AUTHORITY_FIFTH_FIVE } from './batch043-authority-fifth-five.ts';
import { BATCH043_RUNTIME } from './batch043-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH043_AUTHORITY_FIRST_FIVE, ...BATCH043_AUTHORITY_SECOND_FIVE, ...BATCH043_AUTHORITY_THIRD_FIVE, ...BATCH043_AUTHORITY_FOURTH_FIVE, ...BATCH043_AUTHORITY_FIFTH_FIVE };
const descriptions: Record<string,string> = {
  "rocksprings": "Find Rocksprings Angoras football updates in Edwards County, including the difference between a varsity playoff notice and a JV schedule.",
  "rockwall": "Find Rockwall Yellowjackets football updates for the campus on Yellowjacket Lane. This is not the Rockwall-Heath varsity team.",
  "rockwall-heath": "Find Rockwall-Heath Hawks football updates for the Heath campus on Laurence Drive. Keep its results separate from Rockwall High.",
  "rogers": "Find Rogers Eagles football updates and the Bell County campus. Check the school’s varsity schedule for the specific kickoff and venue.",
  "roma": "Find Roma Gladiators varsity football updates, including how to use district travel notices without mistaking them for final scores.",
  "ropes": "Find Ropes Eagles football updates and check why a designated home game in Hereford does not establish the team’s usual home venue.",
  "roscoe-collegiate": "Find Roscoe Collegiate Plowboys football updates. This Nolan County team plays 11-man football, unlike nearby Highland.",
  "roscoe-highland": "Find Highland Hornets six-man football updates. This Nolan County campus is not the Roscoe Collegiate Plowboys program.",
  "rosebud-lott": "Find Rosebud-Lott Cougars football updates and separate the program’s historical 2A Division II title from its current Division I alignment.",
  "rosenberg-lamar-consolidated": "Find Lamar Consolidated Mustangs football updates for the Rosenberg school. Confirm which Lamar CISD team is playing before you go.",
  "rosenberg-terry": "Find Terry Rangers football updates and confirm the designated home team at shared Traylor Stadium before buying game tickets.",
  "rotan": "Find Rotan Yellowhammers football updates and learn why an original pairing against Roby is not a verified game result.",
  "round-rock": "Find Round Rock Dragons football updates for Round Rock High School. Check the exact district campus and venue rather than the city name.",
  "round-rock-cedar-ridge": "Find Cedar Ridge Raiders football updates for the Williamson County campus. Keep its games separate from Round Rock High and McNeil.",
  "round-rock-mcneil": "Find McNeil Mavericks football updates for the Travis County campus. Check the exact school and stadium on shared district schedules.",
  "round-rock-stony-pt": "Find Stony Point Tigers football updates for the Williamson County campus. Check the exact team on shared Round Rock ISD schedules.",
  "round-rock-westwood": "Find Westwood Warriors football updates. The campus is in Williamson County despite its Austin mailing address.",
  "royal": "Find Royal Falcons football updates for the Waller County campus, including the school’s dated varsity homecoming notice.",
  "royse-city": "Find Royse City Bulldogs football updates and the high school’s Hunt County location. A district office address is not the campus.",
  "rule": "Find Rule Bobcats six-man football updates and check the school’s dated varsity listing for confirmed kickoff and venue details.",
  "runge": "Find Runge Yellowjackets six-man football updates. Official planned dates do not prove that an opponent played or that a score was final.",
  "rusk": "Find Rusk Eagles football updates for the Cherokee County campus. Use the listed game venue rather than a school mailing address.",
  "sabinal": "Find Sabinal Yellowjackets football updates and distinguish this Uvalde County program from Runge and the similarly named Sabine schools.",
  "sabine-pass": "Find Sabine Pass Sharks football updates. An official varsity broadcast announcement identifies a fixture, not a final score.",
  "sadler-s-and-s-consolidated": "Find S&S Consolidated Rams football updates. Sadler and Southmayd share one high school program, based at the Sadler campus."
};
const profiles = new Map<string, FootballProgramEditorial>();
for (const row of BATCH043_RUNTIME) {
 const guide = authored[row.slug];
 if (!guide || guide.watch !== row.schedule || !descriptions[row.slug]) throw new Error(`Missing Batch043 source record: ${row.slug}`);
 profiles.set(row.slug, {slug: row.slug, intro: guide.overview[0], seo: { ...guide.seo, description: descriptions[row.slug] },
   schedule: { label: `Check ${row.name} varsity football schedule and updates`, sourceUrl: guide.watch,
     sourceLabel: 'Official school, district, or athletics source', verifiedAt: guide.schedule.verifiedAt },
   overview: [...guide.overview], faq: guide.faq.map(item=>({...item})), milestones: guide.milestones.map(item=>({...item}))});
}
export function getBatch043FootballEditorial(slug: string) { return profiles.get(slug); }
