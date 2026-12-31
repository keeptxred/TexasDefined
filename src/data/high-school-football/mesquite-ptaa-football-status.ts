export const MESQUITE_PTAA_FOOTBALL_SLUG = 'mesquite-ptaa';
export const MESQUITE_PTAA_FOOTBALL_STATUS = {
  title: 'Mesquite PTAA Football: 2026 Varsity Status',
  description: 'UIL’s April 1 football revision omits Mesquite PTAA from District 6. See its verified campus and why a 2026 varsity record remains unconfirmed.',
  originalAlignment: 'https://realignment.uiltexas.org/alignments/2026/3AD2FB2026.pdf',
  alignmentRevisionIndex: 'https://www.uiltexas.org/football/alignments/archives',
  alignmentRevisionDate: '2026-04-01',
  schoolDirectory: 'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=480145113251&Search=1',
  revisedAlignment: 'https://www.uiltexas.org/files/alignments/3AD2FB_Rvsd3-31.pdf',
  schoolSource: 'https://texas.ptaa.org/mesquite/',
  campusContact: 'https://texas.ptaa.org/mesquite/contact/',
  physicalEducation: 'https://texas.ptaa.org/physical-education/',
  reporting: 'https://sports.yahoo.com/articles/big-spring-pathway-cancels-football-205240857.html',
  volleyballBracket: 'https://www.uiltexas.org/volleyball/playoff-brackets/3AD2',
  volleyballResults: 'https://www.maxpreps.com/tournament/Wet2EvHY7kuzRRfcpS_Qtg/xoh2weerS0e0ZZfiRyD5tA/volleyball-26/2026-uil-texas-volleyball-state-championships-2026-volleyball-conference-3a-d2.htm',
  boardArchive: 'https://texas.ptaa.org/about-us/board-of-trustees/',
} as const;

/** Do not serialize the original UIL row as a current-program fallback. */
export function getHeldMesquitePtaaProfile(slug: string) {
  if (slug !== MESQUITE_PTAA_FOOTBALL_SLUG) return null;
  return {
    slug: MESQUITE_PTAA_FOOTBALL_SLUG,
    displayName: 'Mesquite PTAA',
    program: null,
    identity: null,
    enrollmentLink: null,
    districtPeers: [],
    districtPath: null,
    venueLinks: [],
    privateAlignment: null,
    privateAdmissions: null,
    editorial: null,
    profileSummary: MESQUITE_PTAA_FOOTBALL_STATUS.description,
    quickFacts: [],
    faq: [],
  };
}
