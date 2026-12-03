import type { FootballProgramEditorial } from './program-editorial';

/**
 * Frisco Lone Star: school-specific, first-party historical and visitor facts.
 * The separate score/win-loss/standings integration is intentionally deferred.
 * Do not convert the district's fixture calendar into results or an inferred record.
 */
const editorial: FootballProgramEditorial = {
  slug: 'frisco-lone-star',
  intro: 'Frisco Lone Star Rangers football represents Lone Star High School in Frisco ISD. The Rangers reached the UIL state championship game in both 2015 and 2025, and the district documented 14 consecutive winning seasons through 2025. For 2026–28, Lone Star competes in 5A Division I District 5. Find the official district schedule, campus details and sourced program history below; current results and standings are deliberately not inferred from a calendar.',
  theme: {
    accentHex: '#0C2340',
    label: 'Original TexasDefined typography using Frisco ISD’s published Lone Star navy color; no school emblem, player photograph or licensed mark reproduced.',
  },
  seo: {
    title: 'Frisco Lone Star Rangers Football | History & 2026 District 5',
    description: 'Frisco Lone Star Rangers football: 2015 and 2025 state-final appearances, Nick Bolton, official Frisco ISD schedule, school details and 2026 UIL 5A Division I District 5.',
  },
  coach: {
    name: 'Jeff Rayburn',
    title: '2026 head coach according to dated UIL partner team staff',
    sourceUrl: 'https://www.maxpreps.com/tx/frisco/lone-star-rangers/football/staff/',
    sourceLabel: 'UIL partner MaxPreps varsity staff listing, updated September 2026',
    verifiedAt: '2026-10-29',
  },
  campus: {
    address: '2606 Panther Creek Parkway, Frisco, TX 75033 — school campus, not a guaranteed football-game entrance',
    sourceUrl: 'https://www.friscoisd.org/o/lshs',
    sourceLabel: 'Lone Star High School official Frisco ISD campus and contact page',
    verifiedAt: '2026-10-29',
  },
  notice: {
    title: 'Denton County campus and archived finalist record',
    body: 'NCES places Lone Star High School in Denton County; the district campus page lists ZIP 75033 while the federal directory lists 75034. UIL’s archived 2025 team dossier shows the pre-final 15–0 record, not the eventual runner-up finish. Confirm the individual varsity event with its host.',
    sourceUrl: 'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?DistrictID=4820010&ID=482001012473&SchoolPageNum=3&Search=1',
    sourceLabel: 'NCES physical school county and district campus address',
    verifiedAt: '2026-12-02',
  },
  schedule: {
    label: 'View Frisco ISD 2026 varsity football schedule (PDF)',
    sourceUrl: 'https://files-backend.assets.thrillshare.com/documents/asset/uploaded_file/5799/Fisd/4e4f782e-9f60-4246-aa9a-6854740f2f4c/2026-Fball-Schedule-8-21.pdf?disposition=inline',
    sourceLabel: 'Frisco ISD official 2026 district-wide varsity football schedule',
    verifiedAt: '2026-10-29',
    officialScheduleUrl: 'https://files-backend.assets.thrillshare.com/documents/asset/uploaded_file/5799/Fisd/4e4f782e-9f60-4246-aa9a-6854740f2f4c/2026-Fball-Schedule-8-21.pdf?disposition=inline',
  },
  development: {
    title: 'Why the Lone Star Rangers program stands out',
    body: 'Frisco ISD identifies Lone Star as the 2015 Class 5A Division II and 2025 Class 5A Division I state runner-up. Its September 2026 historical account also describes the 2025 season as the program’s 14th consecutive winning season. These are historical accomplishments, not a claim about the Rangers’ eventual 2026 record.',
    sourceUrl: 'https://www.friscoisd.org/article/3120877',
    sourceLabel: 'Frisco ISD Athletics: football program facts and achievements, September 9, 2026',
    verifiedAt: '2026-10-29',
  },
  milestones: [
    {
      date: '2010',
      title: 'Lone Star High School opens',
      body: 'Frisco ISD’s 2014 real-property inventory dates the campus opening to 2010.',
      sourceUrl: 'https://www.friscoisd.org/docs/default-source/finance/fs-10_final_frisco_isd_2014_board_signed.pdf#page=123',
      sourceLabel: 'Frisco ISD 2014 annual financial report, school building inventory',
    },
    {
      date: '2015',
      title: 'First documented UIL state-final appearance',
      body: 'Lone Star finished as the Class 5A Division II state runner-up. The 2015 competition division is historical and is not the Rangers’ present 2026 classification.',
      sourceUrl: 'https://www.friscoisd.org/article/3120877',
      sourceLabel: 'Frisco ISD 2026 football program history',
    },
    {
      date: '2024',
      title: 'Nick Bolton enters the Frisco ISD Athletics Hall of Honor',
      body: 'Lone Star alumnus and Kansas City Chiefs linebacker Nick Bolton (Class of 2018) was inducted into the district’s Athletics Hall of Honor in 2024.',
      sourceUrl: 'https://www.friscoisd.org/article/3120877',
      sourceLabel: 'Frisco ISD 2026 football program history and alumnus record',
    },
    {
      date: '2025',
      title: 'Second state-final appearance and sustained winning tradition',
      body: 'The Rangers were the Class 5A Division I state runner-up. Frisco ISD also identifies 2025 as Lone Star’s 14th consecutive winning season; neither fact establishes a 2026 outcome.',
      sourceUrl: 'https://www.friscoisd.org/article/3120877',
      sourceLabel: 'Frisco ISD 2026 retrospective of Lone Star football',
    },
    {
      date: '2026–28',
      title: 'UIL 5A Division I District 5 realignment',
      body: 'UIL assigns Lone Star to District 5 alongside Frisco Centennial, Heritage, Lebanon Trail, Liberty, Reedy, McKinney North and Melissa. This alignment is distinct from scores, rankings and district standings.',
      sourceUrl: 'https://realignment.uiltexas.org/alignments/2026/5AD1FB2026.pdf',
      sourceLabel: 'UIL official 2026–28 5A Division I football alignment',
    },
  ],
  overview: [
    'The Lone Star Rangers are a Frisco ISD high-school football program rather than a professional team or a generic Frisco-area sports listing. UIL places the school in 5A Division I District 5 for 2026–28; readers can use the district guide on this page to explore each current district peer.',
    'The program reached two UIL state championship games in different divisions: Class 5A Division II in 2015 and Class 5A Division I in 2025. Frisco ISD’s September 9, 2026 program history also records 14 straight winning seasons through 2025. Those dated accomplishments should not be mistaken for a live 2026 win–loss record.',
    'A notable Lone Star football graduate is Nick Bolton, Class of 2018, who went on to play linebacker for the Kansas City Chiefs. Frisco ISD says it inducted Bolton into its Athletics Hall of Honor in 2024.',
    'The September 2026 UIL-partner team staff listing identifies Jeff Rayburn as Lone Star’s head football coach. This is a dated staff reference, not a guarantee that personnel will remain unchanged; confirm staff updates with Lone Star athletics.',
    'For game-day planning, start with the official 2026 Frisco ISD varsity football schedule (https://www.friscoisd.org/article/3120877), which links to the original 2026 schedule PDF, and the district’s ticket information (https://tickets.friscoisd.org). Frisco ISD uses shared sports venues; Lone Star High School’s address is a campus contact location, not proof of a particular game’s venue, stadium entrance, parking arrangement, accessibility route, ticket availability or admission terms.',
    'This independent profile links to the official school (https://www.friscoisd.org/o/lshs) and Frisco ISD source material. No school logo or student photograph is reproduced, and no 2026 scores, records or standings are generated while TexasDefined’s separate authorized data integration is deferred.',
  ],
  faq: [
    {
      question: 'How many UIL state championship games has Frisco Lone Star reached?',
      answer: 'Frisco ISD documents two state runner-up finishes: 2015 in Class 5A Division II and 2025 in Class 5A Division I. These are historical divisions, not two current district memberships.',
    },
    {
      question: 'Which NFL player attended Frisco Lone Star High School?',
      answer: 'Kansas City Chiefs linebacker Nick Bolton is a Lone Star Class of 2018 alumnus. Frisco ISD reports that he entered its Athletics Hall of Honor in 2024.',
    },
    {
      question: 'Who is Frisco Lone Star’s football head coach in 2026?',
      answer: 'The September 2026 UIL-partner varsity staff listing identifies Jeff Rayburn as Lone Star’s head coach. Coaching assignments can change; recheck the school or team staff listing.',
    },
    {
      question: 'Where is Lone Star High School?',
      answer: 'The official school campus is at 2606 Panther Creek Parkway, Frisco, TX 75033. Football games can take place at shared venues, so confirm the actual fixture location with Frisco ISD rather than assuming the campus is the stadium.',
    },
    {
      question: 'Where can I find the official 2026 Lone Star football schedule?',
      answer: 'Use Frisco ISD’s district-wide varsity football schedule PDF linked from https://www.friscoisd.org/article/3120877. Verify the matchup, venue and kickoff with the school before traveling.',
    },
    {
      question: 'Where do I buy tickets for Frisco ISD varsity football games?',
      answer: 'Frisco ISD directs fans to https://tickets.friscoisd.org for its athletics ticketing. Availability, prices and admission rules vary by event; TexasDefined does not sell or guarantee school tickets.',
    },
    {
      question: 'Does TexasDefined publish the Rangers’ current 2026 record or district standings?',
      answer: 'Not on this profile while the independently authorized scores, win–loss and standings integration is deferred. The official varsity schedule is a fixture source, not evidence that a game was completed or won.',
    },
  ],
};

export function getFriscoLoneStarEditorial(): FootballProgramEditorial {
  return editorial;
}
