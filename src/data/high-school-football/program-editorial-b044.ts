import { BATCH044_AUTHORITY_FIRST_FIVE } from './batch044-authority-first-five.ts';
import { BATCH044_AUTHORITY_SECOND_FIVE } from './batch044-authority-second-five.ts';
import { BATCH044_AUTHORITY_THIRD_FIVE } from './batch044-authority-third-five.ts';
import { BATCH044_AUTHORITY_FOURTH_FIVE } from './batch044-authority-fourth-five.ts';
import { BATCH044_AUTHORITY_FIFTH_FIVE } from './batch044-authority-fifth-five.ts';
import { BATCH044_RUNTIME } from './batch044-county-edges.ts';
import type { FootballProgramEditorial } from './program-editorial.ts';
const authored = { ...BATCH044_AUTHORITY_FIRST_FIVE, ...BATCH044_AUTHORITY_SECOND_FIVE, ...BATCH044_AUTHORITY_THIRD_FIVE, ...BATCH044_AUTHORITY_FOURTH_FIVE, ...BATCH044_AUTHORITY_FIFTH_FIVE };
const descriptions: Record<string,string> = {
  "saginaw": "Find Saginaw Rough Riders football updates and confirm the Eagle Mountain–Saginaw ISD campus before following a district game listing.",
  "saint-jo": "Find Saint Jo Panthers football updates and the Montague County campus. Check the school’s varsity listing for kickoff and venue.",
  "salado": "Find Salado Eagles football updates and the current high-school address on FM 2484. The high school and stadium are separate sites.",
  "san-angelo-central": "Find San Angelo Central Bobcats football updates and distinguish Central High School from Lake View and the city’s charter programs.",
  "san-angelo-grape-creek": "Find Grape Creek Eagles football updates and dates from its own school district, not a San Angelo ISD game calendar.",
  "san-angelo-lake-view": "Find Lake View Chiefs football updates and the exact San Angelo ISD school. Check the UIL division before comparing local opponents.",
  "san-angelo-texas-leadership": "Find Texas Leadership Eagles football updates for the San Angelo public charter campus and its separate UIL football alignment.",
  "san-antonio-alamo-heights": "Find Alamo Heights Mules football updates and the exact high-school location. Check the school’s posted game site before traveling.",
  "san-antonio-antonian": "Find Antonian Apaches varsity football updates and separate the private school’s TAPPS membership from a season-specific district listing.",
  "san-antonio-brackenridge": "Find Brackenridge Eagles football updates for the San Antonio ISD campus. Check that a dated school notice is for varsity.",
  "san-antonio-burbank": "Find Burbank Bulldogs football updates and the school’s documented 2024 outright district title, separate from current standings.",
  "san-antonio-central-catholic": "Find Central Catholic Buttons football updates and see how to distinguish school-verified TAPPS membership from historical football honors.",
  "san-antonio-christian": "Find San Antonio Christian Lions varsity football updates and distinguish the high school’s TAPPS program from its middle-school league.",
  "san-antonio-churchill": "Find Churchill Chargers football updates and the dated UIL District 28 alignment for the North East ISD varsity program.",
  "san-antonio-cole": "Find Cole Cougars football updates for the Fort Sam Houston ISD campus. Confirm venue and access details with the school for each game.",
  "san-antonio-e-central": "Find East Central Hornets football updates for Bexar County’s East Central High School, not another Texas school with a similar name.",
  "san-antonio-edison": "Find Edison Golden Bears football updates for San Antonio ISD. Confirm the school and varsity level in the dated listing.",
  "san-antonio-harlandale": "Find Harlandale Indians football updates and distinguish the varsity Frontier Bowl from the unrelated flag-football event.",
  "san-antonio-highlands": "Find Highlands Owls football updates for the San Antonio ISD campus. Check the school and level before using a posted game date.",
  "san-antonio-holy-cross": "Find Holy Cross Knights varsity football updates and separate confirmed TAPPS membership from season-specific football division claims.",
  "san-antonio-houston": "Find Sam Houston Hurricanes football updates for the San Antonio ISD campus. This is not a Houston-area high-school program.",
  "san-antonio-jefferson": "Find Thomas Jefferson Mustangs football updates for San Antonio ISD and check the game-specific venue in the official listing.",
  "san-antonio-johnson": "Find Johnson Jaguars football updates from North East ISD. Check the specific campus and venue before choosing a ticket listing.",
  "san-antonio-kennedy": "Find John F. Kennedy Rockets football updates for Edgewood ISD and distinguish the school from other Texas Kennedy and Rockets teams.",
  "san-antonio-lanier": "Find Sidney Lanier Voks football updates from San Antonio ISD. Use the dated official varsity listing for kickoff and game-site details."
};
const profiles = new Map<string, FootballProgramEditorial>();
for (const row of BATCH044_RUNTIME) {
 const guide = authored[row.slug];
 if (!guide || guide.watch !== row.schedule || !descriptions[row.slug]) throw new Error(`Missing Batch044 source record: ${row.slug}`);
 profiles.set(row.slug, {slug: row.slug, intro: guide.overview[0], seo: { ...guide.seo, description: descriptions[row.slug] },
   schedule: { label: `Check ${row.name} varsity football schedule and updates`, sourceUrl: guide.watch,
     sourceLabel: 'Official school, district, or athletics source', verifiedAt: guide.schedule.verifiedAt },
   overview: [...guide.overview], faq: guide.faq.map(item=>({...item})), milestones: guide.milestones.map(item=>({...item}))});
}
export function getBatch044FootballEditorial(slug: string) { return profiles.get(slug); }

const privateMembership = new Map([
  ['san-antonio-antonian', 'https://www.antonian.org/athletics'],
  ['san-antonio-central-catholic', 'https://www.cchs-satx.org/apps/pages/index.jsp?pREC_ID=1684810&type=d&uREC_ID=1558699'],
  ['san-antonio-christian', 'https://www.sachristian.org/athletics/'],
  ['san-antonio-holy-cross', 'https://www.holycross-sa.org/vimages/shared/vnews/stories/550ae6a9532d4/2023%20-%202024%20%20Parent_Student%20Handbook%20.pdf#page=40'],
]);
export function getBatch044TappsMembership(slug: string) {
  const sourceUrl = privateMembership.get(slug);
  const alignment = getBatch044OfficialTappsAlignment(slug);
  return sourceUrl && alignment ? { association: 'TAPPS' as const, sourceUrl, currentDivision: alignment.divisionLabel, currentDistrict: alignment.districtLabel } : undefined;
}

const officialTappsFootball = new Map<string, {slug:string; association:"TAPPS"; divisionLabel:string; districtLabel:string; seasonLabel:string; sourceUrl:string; sourceLabel:string; sourceKind:"official-association"; verifiedAt:string; officialRowLabel:string; finalAnnouncement:string}>([
  [
    "san-antonio-antonian",
    {
      "slug": "san-antonio-antonian",
      "association": "TAPPS",
      "divisionLabel": "Division I",
      "districtLabel": "District 2",
      "seasonLabel": "2026–27",
      "sourceUrl": "https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3",
      "sourceLabel": "TAPPS 2026–27 Football alignment",
      "sourceKind": "official-association",
      "verifiedAt": "2026-12-20",
      "officialRowLabel": "Antonian College Preparatory H.S.-San Antonio",
      "finalAnnouncement": "https://tapps.biz/2026-28-alignment-final/"
    }
  ],
  [
    "san-antonio-central-catholic",
    {
      "slug": "san-antonio-central-catholic",
      "association": "TAPPS",
      "divisionLabel": "Division I",
      "districtLabel": "District 2",
      "seasonLabel": "2026–27",
      "sourceUrl": "https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3",
      "sourceLabel": "TAPPS 2026–27 Football alignment",
      "sourceKind": "official-association",
      "verifiedAt": "2026-12-20",
      "officialRowLabel": "Central Catholic-San Antonio *",
      "finalAnnouncement": "https://tapps.biz/2026-28-alignment-final/"
    }
  ],
  [
    "san-antonio-christian",
    {
      "slug": "san-antonio-christian",
      "association": "TAPPS",
      "divisionLabel": "Division II",
      "districtLabel": "District 3",
      "seasonLabel": "2026–27",
      "sourceUrl": "https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3",
      "sourceLabel": "TAPPS 2026–27 Football alignment",
      "sourceKind": "official-association",
      "verifiedAt": "2026-12-20",
      "officialRowLabel": "San Antonio Christian School",
      "finalAnnouncement": "https://tapps.biz/2026-28-alignment-final/"
    }
  ],
  [
    "san-antonio-holy-cross",
    {
      "slug": "san-antonio-holy-cross",
      "association": "TAPPS",
      "divisionLabel": "Division III",
      "districtLabel": "District 3",
      "seasonLabel": "2026–27",
      "sourceUrl": "https://tms.tapps.biz/embed-code/alignments/TVE9PQ==?academicYear=3",
      "sourceLabel": "TAPPS 2026–27 Football alignment",
      "sourceKind": "official-association",
      "verifiedAt": "2026-12-20",
      "officialRowLabel": "Holy Cross of San Antonio *",
      "finalAnnouncement": "https://tapps.biz/2026-28-alignment-final/"
    }
  ]
] as const);
export function getBatch044OfficialTappsAlignment(slug: string) {
  return officialTappsFootball.get(slug);
}
