import { entityMapSearchQuery } from '@/lib/entity-map-search';
import { getB039StatusCountyLink } from '@/data/high-school-football/b039-held-football-status';
import { getB050StatusCountyLink } from '@/data/high-school-football/batch050-program-status';
import { getB052StatusCountyLink } from '@/data/high-school-football/batch052-program-status';
import { BATCH035_COUNTY_EDGES } from '@/data/high-school-football/batch035-county-edges';
import { BATCH036_COUNTY_EDGES } from '@/data/high-school-football/batch036-county-edges';
import { BATCH037_COUNTY_EDGES } from '@/data/high-school-football/batch037-county-edges';
import { BATCH038_COUNTY_EDGES } from '@/data/high-school-football/batch038-county-edges';
import { BATCH040_COUNTY_EDGES } from '@/data/high-school-football/batch040-county-edges';
import { BATCH041_COUNTY_EDGES } from '@/data/high-school-football/batch041-county-edges';
import { BATCH042_COUNTY_EDGES } from '@/data/high-school-football/batch042-county-edges';
import { BATCH043_COUNTY_EDGES } from '@/data/high-school-football/batch043-county-edges';
import { BATCH046_COUNTY_EDGES } from '@/data/high-school-football/batch046-county-edges';
import { BATCH047_COUNTY_EDGES } from '@/data/high-school-football/batch047-county-edges';
import { BATCH053_COUNTY_EDGES } from '@/data/high-school-football/batch053-county-edges';
import { BATCH051_COUNTY_EDGES } from '@/data/high-school-football/batch051-county-edges';
import { BATCH048_COUNTY_EDGES } from '@/data/high-school-football/batch048-county-edges';
import { BATCH049_ACCEPTED_COUNTY_EDGES } from '@/data/high-school-football/batch049-program-scope';
import { BATCH050_COUNTY_EDGES } from '@/data/high-school-football/batch050-county-edges';
import { BATCH052_COUNTY_EDGES } from '@/data/high-school-football/batch052-county-edges';
import { BATCH045_COUNTY_EDGES } from '@/data/high-school-football/batch045-county-edges';
import { BATCH044_COUNTY_EDGES } from '@/data/high-school-football/batch044-county-edges';
import { BATCH039_COUNTY_EDGES } from '@/data/high-school-football/batch039-county-edges';
import { BATCH034_COUNTY_EDGES } from '@/data/high-school-football/batch034-county-edges';
import { BATCH033_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-fifth-five-county-evidence';
import { BATCH033_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-fourth-five-county-evidence';
import { BATCH033_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-third-five-county-evidence';
import { BATCH033_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-second-five-county-evidence';
import { BATCH033_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch033-first-five-county-evidence';
import { BATCH032_PREPARED_COUNTY_EDGES } from '@/data/high-school-football/batch032-prepared-county-edges';
import { BATCH031_COUNTY_EDGES } from '@/data/high-school-football/batch031-county-edges';
import { BATCH030_COUNTY_EDGES } from '@/data/high-school-football/batch030-county-edges';
import { BATCH029_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-fifth-five-county-edges';
import { BATCH029_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-fourth-five-county-edges';
import { BATCH029_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-third-five-county-edges';
import { BATCH029_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-second-five-county-edges';
import { BATCH029_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch029-first-five-county-edges';
import { BATCH027_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-fifth-five-county-edges';
import { BATCH027_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-fourth-five-county-edges';
import { BATCH027_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-third-five-county-edges';
import { BATCH027_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-second-five-county-edges';
import { BATCH028_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-first-five-county-edges';
import { BATCH028_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-second-five-county-edges';
import { BATCH028_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-third-five-county-edges';
import { BATCH028_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-fourth-five-county-edges';
import { BATCH028_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch028-fifth-five-county-edges';
import { BATCH027_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch027-first-five-county-edges';
import { reviewedPalestineRailroadImage } from '@/lib/palestine-railroad-reviewed-images';
import { BATCH024_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-fifth-five-county-edges';
import { BATCH024_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-fourth-five-county-edges';
import { BATCH024_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-third-five-county-edges';
import { BATCH024_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-second-five-county-edges';
import { BATCH025_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-fifth-five-county-edges';
import { BATCH025_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-fourth-five-county-edges';
import { BATCH025_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-third-five-county-edges';
import { BATCH025_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-second-five-county-edges';
import { BATCH026_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-fifth-five-county-edges';
import { BATCH026_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-fourth-five-county-edges';
import { BATCH026_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-third-five-county-edges';
import { BATCH026_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-second-five-county-edges';
import { BATCH026_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch026-first-five-county-edges';
import { BATCH025_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch025-first-five-county-edges';
import { BATCH024_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch024-first-five-county-edges';
import { BATCH023_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-third-five-county-edges';
import { BATCH023_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-fourth-five-county-edges';
import { BATCH023_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-fifth-five-county-edges';
import { BATCH023_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-second-five-county-edges';
import { BATCH023_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch023-first-five-county-edges';
import { BATCH022_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-fifth-five-county-edges';
import { BATCH022_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-fourth-five-county-edges';
import { BATCH022_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-third-five-county-edges';
import { BATCH022_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-second-five-county-edges';
import { BATCH022_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch022-first-five-county-edges';
import { BATCH021_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-fifth-five-county-edges';
import { BATCH021_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-fourth-five-county-edges';
import { BATCH021_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-third-five-county-edges';
import { BATCH021_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-second-five-county-edges';
import { BATCH021_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch021-first-five-county-edges';
import lakeGuidesNearCity from "@/data/fishing/city-lake-links.generated.json";
import { lazy, Suspense, useEffect } from 'react';
import { createLazyFileRoute } from '@tanstack/react-router';
import { AutoEntityLinks } from '@/components/content/AutoEntityLinks';
import { CountyStateParks } from '@/components/content/CountyStateParks';
import { CountyCoastalPlaces } from '@/components/content/CountyCoastalPlaces';
import { CountyInlandSwimmingBeaches } from '@/components/content/CountyInlandSwimmingBeaches';
import { CountyVisitorPlaces } from '@/components/content/CountyVisitorPlaces';
import { CountyWaterParks } from '@/components/content/CountyWaterParks';
import { CountyTownAuthorityLinks } from '@/components/content/CountyTownAuthorityLinks';
import { isReviewedEmptyCountyCityMuseumNetwork } from '@/data/palestine-museum-network-policy';
import { BudaWienerDogSpotlight } from '@/components/content/BudaWienerDogSpotlight';
import { CountyGuideSections } from '@/components/content/CountyGuideSections';
import { EntityDepthSections } from '@/components/content/EntityDepthSections';
import { ElPasoMetroGuide, ElPasoAreaCrossLinks } from '@/components/content/ElPasoAreaAuthority';
import { elPasoCountyHero } from '@/data/el-paso-county-hero';
import { getCitySocialImage } from '@/data/city-social-images';
import { imageRightsFor } from '@/data/image-rights';
import { WildlifeDepthSections } from '@/components/content/WildlifeDepthSections';
import { Container } from '@/components/layout/Container';
import { CountySportsDestinations } from '@/components/sports/CountySportsDestinations';
import { BATCH016_FOOTBALL_COUNTY_EDGES } from '@/data/high-school-football/batch016-county-edges';
import { BATCH017_FOOTBALL_COUNTY_EDGES } from '@/data/high-school-football/batch017-county-edges';
import { BATCH019_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-fifth-five-county-edges';
import { BATCH019_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-fourth-five-county-edges';
import { BATCH019_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-third-five-county-edges';
import { BATCH019_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-second-five-county-edges';
import { BATCH020_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-second-five-county-edges';
import { BATCH020_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-third-five-county-edges';
import { BATCH020_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-fourth-five-county-edges';
import { BATCH020_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-fifth-five-county-edges';
import { BATCH020_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch020-first-five-county-edges';
import { BATCH019_FIRST_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch019-first-five-county-edges';
import { BATCH018_FIFTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch018-fifth-five-county-edges';
import { BATCH018_FOURTH_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch018-fourth-five-county-edges';
import { BATCH018_THIRD_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch018-third-five-county-edges';
import { BATCH018_SECOND_FIVE_COUNTY_EDGES } from '@/data/high-school-football/batch018-second-five-county-edges';
import { BATCH018_FOOTBALL_COUNTY_EDGES } from '@/data/high-school-football/batch018-county-edges';
import {
  canonicalEntityPath,
  type RankedRelatedEntity,
} from '@/data/knowledge-graph/relationships';
import type { TexasEntityRecord } from '@/data/knowledge-graph/types';

// Museum link panels are not universal; avoid shipping their statewide dossiers
// to unrelated county and city guides. Retain normal SSR for covered places.
const CountyCityMuseums = lazy(() =>
  import('@/components/content/CountyCityMuseums').then((module) => ({ default: module.CountyCityMuseums })),
);
const CityPassContextualCallout = lazy(() =>
  import('@/components/monetization/CityPassContextualCallout').then((module) => ({
    default: module.CityPassContextualCallout,
  })),
);
const EntityFoodDestinations = lazy(() =>
  import('@/components/content/EntityFoodDestinations').then((module) => ({
    default: module.EntityFoodDestinations,
  })),
);
const CountyHighSchoolFootball = lazy(() =>
  import('@/components/sports/CountyHighSchoolFootball').then((module) => ({
    default: module.CountyHighSchoolFootball,
  })),
);

// Independently sourced municipal associations for verified Batch 002 and Batch 003
// campuses with an existing canonical TexasDefined city guide.
const batch002FootballCityLinks: Record<string, { name: string; slug: string; context: string }[]> = {
  austin: [
    { name: 'Austin High Maroons', slug: 'austin', context: '1942 state champion, House Park heritage' },
    { name: 'Austin Achieve Polar Bears', slug: 'austin-achieve', context: 'Charter campus inside Austin full-purpose municipal limits, verified with TEA and city GIS' },
    { name: 'Vandegrift Vipers', slug: 'austin-vandegrift', context: 'Leander ISD campus inside Austin full-purpose municipal limits; 2024 state title' },
    { name: 'Akins Eagles', slug: 'austin-akins', context: 'Burger Stadium varsity calendar' },
    { name: 'Anderson Trojans', slug: 'austin-anderson', context: '2025 10–2 playoff season' },
    { name: 'Bowie Bulldogs', slug: 'austin-bowie', context: 'Coach Jeff Ables and Bowie traditions' },
    { name: 'Crockett Cougars', slug: 'austin-crockett', context: 'Burger Stadium home fixtures' },
    { name: 'Eastside Panthers', slug: 'austin-eastside', context: 'Eastside Early College football' },
    { name: 'LBJ Jaguars', slug: 'austin-johnson', context: '2021 4A Division I state runner-up' },
    { name: 'LASA Raptors', slug: 'austin-lasa', context: 'Raptors varsity football calendar' },
    { name: 'McCallum Knights', slug: 'austin-mccallum', context: '2025 6–4 football season' },
    { name: 'Navarro Vikings', slug: 'austin-navarro', context: '2026 homecoming and Senior Night' },
    { name: 'Northeast Raiders', slug: 'austin-northeast', context: 'Reagan-era 1967, 1968 and 1970 titles' },
    { name: 'Travis Rebels', slug: 'austin-travis', context: '2026 cross-city stadium schedule' },
  ],
  // Batch 003: current Arlington ISD school directory confirms all six city campuses.
  arlington: [
    { name: 'Arlington High Colts', slug: 'arlington', context: '1951 UIL state title and the Colts football tradition' },
    { name: 'Bowie Volunteers', slug: 'arlington-bowie', context: 'Crossing the Line tradition and Choctaw game-day guide' },
    { name: 'Sam Houston Texans', slug: 'arlington-houston', context: 'Texans football history and sourced 2026 season context' },
    { name: 'Lamar Vikings', slug: 'arlington-lamar', context: '1990 state-final run and Vikings coaches' },
    { name: 'Martin Warriors', slug: 'arlington-martin', context: 'Postseason history and Glaspie Field background' },
    { name: 'Seguin Cougars', slug: 'arlington-seguin', context: 'Separate 5A Division II program and Glaspie Field context' },
  ],
  houston: [
    { name: 'Alief Elsik Rams', slug: 'alief-elsik', context: 'Houston Alief ISD football, with sourced 2026 program and postseason history.' },
    { name: 'Alief Hastings Fighting Bears', slug: 'alief-hastings', context: 'The Houston program’s verified 1997 state-final appearance and current district context.' },
    { name: 'Alief Taylor Lions', slug: 'alief-taylor', context: 'Houston Alief ISD campus, current UIL placement and dated team results.' },
  ],
  'fort-worth': [
    { name: 'All Saints Episcopal Saints', slug: 'all-saints-fort-worth', context: 'Fort Worth school and McNair Stadium, with sourced TAPPS championship history.' },
  ],
};

// Exactly five independently researched football authority entries; campus county, not postal city or school-district footprint.
const batch001FootballCountyLinks: Record<string, { name: string; href: string; description: string; campusCountySource: string }> = {
  knox: {
    name: 'Benjamin Mustangs',
    href: '/texas-high-school-football-teams/benjamin',
    description: 'Explore Benjamin ISD\'s 2022 and 2023 six-man titles, 2026 game reports and stadium visit information.',
    campusCountySource: 'https://www.benjaminisd.net/',
  },
  'van-zandt': {
    name: 'Wills Point Tigers',
    href: '/texas-high-school-football-teams/wills-point',
    description: 'Explore the Tigers’ 1965 state championship, James Boxley coaching record and Ken Autry Davis Field.',
    campusCountySource: 'https://nces.ed.gov/globallocator/index.asp?CS=2DB804E&College=1&Library=1&PrivSchool=1&School=1&State=&city=&itemname=poi&miles=&search=1&sortby=name&zipcode=',
  },
  hill: {
    name: 'Abbott Panthers',
    href: '/texas-high-school-football-teams/abbott',
    description: 'Follow Abbott’s six-man state finals, 2015 championship and the archival football story of alumnus Willie Nelson.',
    campusCountySource: 'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=480738000006',
  },
  'fort-bend': {
    name: 'Katy Tigers',
    href: '/texas-high-school-football-teams/katy',
    description: 'Katy High School’s campus is in Fort Bend County; explore nine football state titles and verified 2026 team resources.',
    campusCountySource: 'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=482517002809',
  },
  'jeff-davis': {
    name: 'Fort Davis Indians',
    href: '/texas-high-school-football-teams/fort-davis',
    description: 'Read the 2003 six-man championship-game history and the district’s announced cancellation of its 2026 season.',
    campusCountySource: 'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?DistrictID=4820100&ID=482010001962&Search=1',
  },
  taylor: {
    name: 'Abilene High Eagles',
    href: '/texas-high-school-football-teams/abilene',
    description: 'Explore Abilene High’s seven state football titles, historic 49-game winning streak and Shotwell Stadium visitor information.',
    campusCountySource: 'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=480744000010',
  },
  nueces: {
    name: 'Agua Dulce Longhorns',
    href: '/texas-high-school-football-teams/agua-dulce',
    description: 'Read the Longhorns’ 2026 coaching, recent playoffs and state-registered football-field improvement research before planning a game-day visit.',
    campusCountySource: 'https://www.tdlr.texas.gov/TABS/Search/Print/TABS2026016320',
  },
  harris: {
    name: 'Alief Elsik Rams',
    href: '/texas-high-school-football-teams/alief-elsik',
    description: 'Explore Elsik’s 1990s UIL postseason record, 2026 coaching research and Alief district football.',
    campusCountySource: 'https://www.maxpreps.com/tx/houston/alief-elsik-rams/football/schedule/',
  },
  'jim-wells': {
    name: 'Alice Coyotes',
    href: '/texas-high-school-football-teams/alice',
    description: 'Explore Alice’s September 2026 Memorial Stadium, Joe Castellano and current district competition.',
    campusCountySource: 'https://www.tdlr.texas.gov/TABS/Search/Project/TABS2025013898',
  },
  parker: {
    name: 'Aledo Bearcats',
    href: '/texas-high-school-football-teams/aledo',
    description: 'Discover twelve UIL titles, the 2026 Class 6A transition and Tim Buchanan Stadium.',
    campusCountySource: 'https://ahs.aledoisd.org/parents-students/aledo-high-school-graduation-information/class-of-2026-graduation',
  },
  shackelford: {
    name: 'Albany Lions',
    href: '/texas-high-school-football-teams/albany',
    description: 'Research Albany’s four championships, coach Denney Faith and Robert Nail Stadium.',
    campusCountySource: 'https://rptsvr1.tea.texas.gov/cgi/sas/broker?_debug=0&_program=perfrept.perfmast.sas&_service=marykay&ccyy=2026&dds_report=D9&id=209901001&lev=C&prgopt=reports%2Facct%2Fdistinctions.sas',
  },
  wood: {
    name: 'Alba-Golden Panthers',
    href: '/texas-high-school-football-teams/alba-golden',
    description: 'Read about the Panthers’ 2023 seven-win season, Drew Webster and 2026 district.',
    campusCountySource: 'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?County=Wood+County&ID=480765000053&Search=1&State=48',
  },
  dawson: {
    name: 'Ackerly Sands Mustangs',
    href: '/texas-high-school-football-teams/ackerly-sands',
    description: 'Discover the Ackerly Sands six-man tradition, 2025 area-round heartbreak, 2026 Billy Grumbles coaching change and UIL Division I opponents.',
    campusCountySource: 'https://nces.ed.gov/ccd/districtsearch/district_detail.asp?ID2=4839120&Miles=20&Search=1&Zip=79749',
  },
  hale: {
    name: 'Abernathy Antelopes',
    href: '/texas-high-school-football-teams/abernathy',
    description: 'Explore Abernathy’s historic 1980s district-title streak, 2016 state-semifinal run and 2026 Antelopes leadership.',
    campusCountySource: 'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=480741000008',
  },
  tarrant: {
    name: 'Southlake Carroll Dragons',
    href: '/texas-high-school-football-teams/southlake-carroll',
    description: 'Research eight actual state titles, the disputed 2003 UIL summary and the Dragons’ 2026 leadership.',
    campusCountySource: 'https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=481302000791',
  },
};

// Independently researched Batch 002 and Batch 003 county links. Lists retain
// multiple teams in the same county rather than replacing an existing card.
const batch002FootballCountyLinks: Record<string, Array<{ name: string; slug: string; context: string }>> = {
  'milam': [{ name: 'Buckholts Badgers', slug: 'buckholts', context: 'Milam County six-man Buckholts: 2026 UIL 1A Division II District 15, named-opponent score ledger, current roster coaching change and placeholder-result caution' }, { name: 'Cameron Yoe Yoemen', slug: 'cameron-yoe', context: 'C.H. Yoe in Cameron: Aaron Babino, four-title history, 2026 District 12 ledger and transparent Little River Academy score-source conflict handling' }],
  'hays': [{ name: 'Hays Hawks', slug: 'buda-hays', context: 'Buda Hays: Mark Torres, 2026 return to 6A, first Buda Bowl win, 2020 regional-final context and Bob Shelton Stadium' }, { name: 'Johnson Jaguars', slug: 'buda-johnson', context: 'Buda Johnson: Sam Carlin, 2024 regional semifinal, 2026 District 26 results, inaugural Buda Bowl and shared Hays CISD football venue context' }],
  'leon': [{ name: 'Buffalo Bison', slug: 'buffalo', context: 'Leon County Buffalo ISD: 2026 District 11-3A DII start, Trent Jones athletics leadership and transparent unresolved Mildred-result handling' }, { name: 'Centerville Tigers', slug: 'centerville', context: 'Leon County 2A Division I District 14, official Kyle Hardee 2026 coaching/schedule and cash-at-gate policy' }],
  'jasper': [{ name: 'Buna Cougars', slug: 'buna', context: 'Buna ISD Cougars: Kevin Terrier, 2026 rebound from consecutive 1-9 seasons, 46-0 Tarkington win and Cougar Stadium source cautions' }],
  'wichita': [{ name: 'Burkburnett Bulldogs', slug: 'burkburnett', context: 'Burkburnett ISD Bulldogs: Jody Littleton first-party coaching source, 2026 rebound, District 4-4A DII ledger and Bulldog Stadium entrance/parking policy' }],
  'newton': [{ name: 'Burkeville Mustangs', slug: 'burkeville', context: 'Newton County six-man Burkeville: Keith Hendrix, 1986/2001 title history, 2026 District 13 results and disclosed Chester score-source discrepancy' }, { name: 'Deweyville Jr/High', slug: 'deweyville', context: 'UIL Newton County school at 171 Hwy 12 West, Orange postal city; current varsity schedule unverified' }],
  'burnet': [{ name: 'Burnet Bulldogs', slug: 'burnet', context: 'Burnet High: first-party Ben Speer coaching, Kelly Green identity, 2026 District 12 ledger and China Spring breakthrough' }],
  'hunt': [{ name: 'Caddo Mills Foxes', slug: 'caddo-mills', context: 'Hunt County Caddo Mills: Kodi Crane, 7-1 / 4-0 district start, Ferris 53-35 win and current stadium-construction transition' }, { name: 'Campbell Indians', slug: 'campbell', context: 'Hunt County Campbell six-man: Preston Compton, 2026 District 12 schedule, fragmented-source record note and verified Saint Jo district win' }],
  'hemphill': [{ name: 'Canadian Wildcats', slug: 'canadian', context: 'Hemphill County Canadian: Andy Cavalier, five-title program history, 2026 District 1-3A DII race and current Wildcats Stadium / Chris Koetting Field context' }],
  'burleson': [{ name: 'Caldwell Hornets', slug: 'caldwell', context: 'Burleson County Caldwell: Sean Witherwax, move to 3A DI, current 2026 ledger and first-party Hornet Stadium entry guidance' }],
  'cooke': [{ name: 'Callisburg Wildcats', slug: 'callisburg', context: 'Cooke County Callisburg: District 7-3A DII, first 2026 win over S&S, disclosed coach-source conflict and unresolved Blue Ridge final' }],
  'van-zandt': [{ name: 'Canton Eagles', slug: 'canton', context: 'Van Zandt County Canton: 8-0 start through Oct. 23, Heath Ragle source-qualified coaching role and 2026 District 9-4A DII schedule' }],
  'webb': [{ name: 'Bruni Badgers', slug: 'bruni', context: 'Webb CISD Bruni six-man switch from 2025 canceled 11-man season to 2026 1A DI District 16, Federico Lujan interview and current score sources' }],
  'jack': [{ name: 'Bryson Cowboys', slug: 'bryson', context: 'Jack County Bryson ISD blue-and-gold six-man Cowboys: 1995 eleven-man playoff archive, 2015–17 six-man playoff streak and source-dated October 2026 4–4 record; 2026 coaching conflict disclosed' }],
  'brazos': [{ name: 'Bryan High Vikings', slug: 'bryan', context: 'Bryan ISD Vikings: UIL 1921 all-schools football champion, new 2026 coach Blake Joseph, separate Merrill Green Stadium and school ticket rules; not Bryan Rudder' }, { name: 'Bryan Rudder Rangers', slug: 'bryan-rudder', context: 'Bryan ISD distinct Rangers program: Eric Ezar 2026 staff, reported 4–3 through Oct 16, shared Merrill Green game venue, separate Rudder campus and ticket instructions' }],
  'cameron': [{ name: 'Brownsville Hanna Golden Eagles', slug: 'brownsville-hanna', context: 'Brownsville ISD Golden Eagles: 1967 campus origin, 1974 Hanna name, Mark Guess 2026 football leadership, 5A Division I and separate Sams/Veterans Memorial venues' }, { name: 'Brownsville Lopez Lobos', slug: 'brownsville-lopez', context: 'Lopez ECHS football: seven reported postseason qualifications, 2024 playoff finish and 2026 2–5 attributed scores; Sams Stadium and district ticket guidance' }, { name: 'Brownsville Pace Vikings', slug: 'brownsville-pace', context: 'Pace ECHS green/white Vikings: 1975 campus opening, 16 football postseason berths, 2026 sourced 3–5 record and Oct23 Donna game at Sams Stadium' }, { name: 'Brownsville Porter Cowboys', slug: 'brownsville-porter', context: 'Porter BISD Cowboys 1974 founding, 2025 UIL playoff run and 2026 reported 2–6 results; separate Sams and Veterans Memorial stadium games' }, { name: 'Brownsville Rivera Raiders', slug: 'brownsville-rivera', context: '1988 Simón Rivera Jr. school origin, current Johnny Garza head coach, reported 2–5 through Oct9; future Corpus Christi Veterans venue TBA' }, { name: 'Brownsville Veterans Memorial Chargers', slug: 'brownsville-veterans-memorial', context: 'Brownsville Chargers (not Corpus Christi or Mission): 2023 5A DI state semifinal, coach JC Ramirez, 2026 6A and reported 5–2 record with disclosed Monterrey score dispute' }],
  'terry': [{ name: 'Brownfield Cubs', slug: 'brownfield', context: 'Brownfield ISD 3A Division I football: 27 historical playoff appearances, current Lawrence Johnson athletic office, Cub Stadium and 2026 reported results' }],
  'coke': [{ name: 'Bronte Longhorns', slug: 'bronte', context: 'Bronte ISD six-man football: 2025 outright district championship, new 2026 Julian Helms coach, 1A Division I District 7 and live local score guide' }],
  'parker': [{ name: 'Brock Eagles', slug: 'brock', context: 'Brock ISD football established 2011: 2015 UIL state title, four final appearances, coach Billy Mathis and 2026 first-party schedule' }],
  'orange': [{ name: 'Bridge City Cardinals', slug: 'bridge-city', context: 'Bridge City ISD Cardinals: 1965 runner-up, 1966 UIL champion, 2026 Smalley staff and first-party home game tickets' }],
  'robertson': [{ name: 'Bremond Tigers', slug: 'bremond', context: 'Bremond ISD Tigers: 1981 UIL title, Jeff Kasowski 2014–16 three-peat and dated 2026 season with first-party schedule' },
    { name: 'Calvert Trojans', slug: 'calvert', context: 'Robertson County Calvert six-man: first-party Marcus Wortham coaching, 46-45 Brazos Valley game and District 15 schedule' }],
  'washington': [{ name: 'Brenham Cubs', slug: 'brenham', context: 'Brenham High School: 2002, 2009 and 2013 UIL title-game runs, 2026 Cub Stadium varsity schedule and sources' },
    { name: 'Burton Panthers', slug: 'burton', context: 'Washington County Burton: Jason Hodde, 2022 13-1 season, 2026 District 13 race and Bremond 36-13 result' }],
  'kinney': [{ name: 'Brackett Tigers', slug: 'brackettville-brackett', context: 'Brackett ISD in Brackettville: official 2026 varsity schedule, 2025 postseason history and Tiger Stadium visitor-source cautions' }],
  'mcculloch': [{ name: 'Brady Bulldogs', slug: 'brady', context: 'Brady High School: 1956/1957 finals, unusual forfeiture-awarded 1959 UIL title and official 2026 ticket details' }],
  'stephens': [{ name: 'Breckenridge Buckaroos', slug: 'breckenridge', context: 'Breckenridge High School: six UIL title awards including two co-champion ties, and Buckaroo Stadium guide' }],
  'victoria': [{ name: 'Bloomington Bobcats', slug: 'bloomington', context: 'Victoria County Bloomington ISD; first-party Bobcat Stadium home event details' }],
  'navarro': [{ name: 'Blooming Grove Lions', slug: 'blooming-grove', context: 'Navarro County Blooming Grove ISD; official 2026 district assignment' }],
  'blanco': [{ name: 'Blanco Panthers', slug: 'blanco', context: 'Blanco ISD campus in Blanco County; 2001 UIL state championship' }],
  'nolan': [{ name: 'Blackwell Hornets', slug: 'blackwell', context: 'NCES Blackwell campus in Nolan County; six-man 2019 semifinal and disputed September 4 score' }],
  'howard': [{ name: 'Big Spring Steers', slug: 'big-spring', context: 'Howard County Big Spring ISD; documented 1953 state finalist and 2026 Seminole result' }],
  kendall: [{ name: 'Boerne Greyhounds', slug: 'boerne', context: '2022 4A Division I state runner-up and 2026 Boerne ISD Stadium guide, distinct from Champion Chargers' }, { name: 'Boerne Champion Chargers', slug: 'boerne-champion', context: '2026 Class 5A Division I District 13 Chargers, Blane Ellis, shared stadium ticket rules and 2025 playoff history' }],
  'red-river': [{ name: 'Bogata Rivercrest Rebels', slug: 'bogata-rivercrest', context: 'Rivercrest ISD Red River County guide: UIL 2A Division I District 9 and 2026 triple-overtime Wolfe City win' }, { name: 'Detroit High', slug: 'detroit', context: 'NCES physical campus 630 1st St NW, not district office 110 E Garner; verify game host' }, { name: 'Clarksville Tigers', slug: 'clarksville', context: 'Red River County Clarksville Tigers, 2026 coach Thavis Miller and dated Oct. 24 Big Sandy result' }],
  fannin: [{ name: 'Bonham Purple Warriors', slug: 'bonham', context: '2026 UIL 4A DII District 7, Aaron Ford, and online-only home ticket guidance for Bonham' }],
  wharton: [{ name: 'Boling Bulldogs', slug: 'boling', context: 'UIL 1972 Class 2A champions, 2016 state finalists and current Wharton County varsity program' }],
  lipscomb: [{ name: 'Booker Kiowas', slug: 'booker', context: 'Booker ISD Kiowas six-man UIL District 1, 2025 undefeated district and 2026 schedule' }],
  borden: [{ name: 'Borden County Coyotes', slug: 'borden-county', context: 'Five genuine six-man UIL state titles and 2026 Division I District 5 Gail football' }],
  'hutchinson': [{ name: 'Borger Bulldogs', slug: 'borger', context: '4A Division II District 3 program and dated Hutchinson County football results' }],
  'parmer': [{ name: 'Bovina Mustangs', slug: 'bovina', context: '2A Division II District 1 program and dated Parmer County football results' }],
  'montague': [{ name: 'Bowie Jackrabbits', slug: 'bowie', context: '3A Division I District 4 program and dated Montague County football results' }, { name: 'Gold-Burg Bears', slug: 'bowie-gold-burg', context: '1A Division II District 10 program and dated Montague County football results' }],
  'oldham': [{ name: 'Boys Ranch Roughriders', slug: 'boys-ranch', context: '1A Division I District 1 program and dated Oldham County football results' }],
  erath: [{ name: 'Bluff Dale Bobcats', slug: 'bluff-dale', context: '2026 UIL Division I six-man District 11, Erath County school contacts and dated football results' }],
  // Batch 005 remaining 14 researched team links, retaining prior schools per county.
  jefferson: [{ name: "Beaumont United Timberwolves", slug: 'beaumont-united', context: "2025 first winning varsity season under Drenard Williams and Beaumont Bowl" }, { name: "Beaumont West Brook Bruins", slug: 'beaumont-west-brook', context: "1982 UIL champion, 2018 6A Division II runner-up and Beaumont Bowl rivalry" }],
  'panola': [{ name: "Beckville Bearcats", slug: 'beckville', context: "Playoff football in Panola County, and a real campus-versus-stadium distinction" }, { name: 'Carthage Bulldogs', slug: 'carthage', context: 'Scott Surratt led the 2025 state champions, 2026 4A Division II District 8 and school-verified Bulldog Stadium finals' }],
  'bee': [{ name: "Beeville A. C. Jones Trojans", slug: 'beeville-jones', context: "Beeville's Trojans: the current 2026 district schedule versus stale school football pages" }],
  'grayson': [{ name: "Bells Panthers", slug: 'bells', context: "The Panther Way and real Friday-night games at Panther Stadium" }, { name: 'Collinsville Pirates', slug: 'collinsville', context: 'Texas 2A Division II District 9; Garrett Patterson on season-qualified varsity roster, not Illinois Collinsville Kahoks' }, { name: 'Denison Yellow Jackets', slug: 'denison', context: 'Denison High campus 4200 N State Hwy 91 in Grayson County; Munson Stadium is separately at 326 W Crawford' }],
  'jim-wells': [{ name: "Ben Bolt–Palito Blanco Fighting Badgers", slug: 'ben-bolt-palito-blanco', context: "Jim Wells County Fighting Badgers with a first-party 2026 game calendar" }],
  'duval': [{ name: "Benavides Eagles", slug: 'benavides', context: "Benavides Eagles: a published 2026 six-man football schedule, not eleven-man" }],
  'reagan': [{ name: "Reagan County Owls", slug: 'big-lake-reagan-co', context: "Big Lake's Reagan County Owls, 1986 Class 2A semifinals and James H. Bird Memorial Stadium" }],
  'upshur': [{ name: "Big Sandy Wildcats", slug: 'big-sandy', context: "Big Sandy's 1973–75 dynasty, 1974 co-championship tie and Lovie Smith connection" }, { name: 'Harmony Eagles', slug: 'big-sandy-harmony', context: 'Harmony ISD in Upshur County: the 2022 Class 3A Division II state semifinal and 2026 Eagle Stadium guide, distinct from Big Sandy Wildcats' }],
  austin: [{ name: 'Bellville Brahmas', slug: 'bellville', context: '1960, 1977 and 2023 UIL football state-final appearances in Austin County' }],
  // Batch 005 school-specific campus county links, distinct from away-game stadiums.
  'edwards': [{ name: "Nueces Canyon Panthers", slug: "barksdale-nueces-canyon", context: "six-man Panthers and Camp Wood stadium" }],
  'bell': [{ name: "Bartlett Bulldogs", slug: "bartlett", context: "1990, 1992 and 1999 UIL titles" }, { name: "Belton Tigers", slug: 'belton', context: "2026 Tiger Stadium guide: distinguish varsity games from JV and Lake Belton" }],
  'bastrop': [{ name: "Bastrop Bears", slug: "bastrop", context: "Bears football and shared Memorial Stadium" }, { name: "Cedar Creek Eagles", slug: "bastrop-cedar-creek", context: "Eagles football and shared Memorial Stadium" }],
  'matagorda': [{ name: "Bay City Blackcats", slug: "bay-city", context: "1983 and 2000 UIL championships" }],
  harris: [{ name: 'Channelview Falcons', slug: 'channelview', context: 'Harris County 6A District 17, Averion Hurts first-party coach and Ray Maddry Stadium visit guidance' },{ name: 'Alief Taylor Lions', slug: 'alief-taylor', context: '2026 District 20 opening streak and documented Elsik and Hastings games' }, { name: "Goose Creek Memorial Patriots", slug: 'baytown-goose-creek-memorial', context: "Patriots founded in 2008 and their 2025 playoff season" }, { name: "Baytown Lee Ganders", slug: 'baytown-lee', context: "Back-to-back 1951 and 1952 Class 4A state finalists, never champions" }, { name: "Baytown Sterling Rangers", slug: 'baytown-sterling', context: "1972 Class 4A state-final season and the school's Spirit of Sterling traditions" },
    { name: 'Bridgeland Bears', slug: 'bridgeland', context: 'CFISD Bridgeland Bears: 2020 first-playoff-win era, 2024 UIL quarterfinal, 2026 Lonnie Madison staff and specific Berry Center spectator directions' }],
  tarrant: [
    { name: 'Azle Hornets', slug: 'azle', context: 'Hornet Field visitor guide and 2026 5A Division I fixtures' },
    { name: "Fort Worth All Saints' Episcopal Saints", slug: 'all-saints-fort-worth', context: 'Back-to-back 2024–25 undefeated TAPPS Division II champions at McNair Stadium' },
    // Batch 003: campuses and Tarrant County independently corroborated by NCES.
    { name: 'Arlington High Colts', slug: 'arlington', context: '1951 UIL football state championship and program history' },
    { name: 'Arlington Bowie Volunteers', slug: 'arlington-bowie', context: 'Crossing the Line tradition and Choctaw Stadium fixtures' },
    { name: 'Arlington Lamar Vikings', slug: 'arlington-lamar', context: '1990 UIL state finalist and modern Vikings football' },
    { name: 'Arlington Martin Warriors', slug: 'arlington-martin', context: 'Warriors postseason history and Glaspie Field context' },
    { name: 'Sam Houston Texans', slug: 'arlington-houston', context: 'Texans football history and documented Choctaw Stadium fixtures' },
    { name: 'Seguin Cougars', slug: 'arlington-seguin', context: '5A Division II program and Glaspie Field home-venue history' },
  ],
  denton: [
    { name: 'Argyle Eagles', slug: 'argyle', context: '2013 and 2020 UIL football championships and current 5A Division II alignment' },
    { name: 'Aubrey Chaparrals', slug: 'aubrey', context: '2026 digital-ticket Chaparral Stadium policies and 2024 playoffs' },
    { name: 'Creekview Mustangs', slug: 'carrollton-creekview', context: 'Denton County campus on Old Denton Road, Dusty Ortiz current football coach, 2026 UIL 5A DI District 6 and district-owned Standridge Stadium travel context' },
  ],
  collin: [
    { name: 'Allen Eagles', slug: 'allen', context: 'Five UIL state titles, historic Kyler Murray era and 2026 Eagle Stadium visitor guidance' },
    { name: 'Anna Coyotes', slug: 'anna', context: '2023 Class 4A Division I state champion and current Coyotes program' },
    { name: 'Blue Ridge Tigers', slug: 'blue-ridge', context: 'Blue Ridge ISD Collin County campus and 2026 UIL alignment' },
  ],
  brewster: [{ name: 'Alpine Bucks', slug: 'alpine', context: 'Big Bend-area Bucks football, current alignment and Buck Stadium research' }],
  colorado: [{ name: 'Rice Consolidated Raiders', slug: 'altair-rice', context: 'Altair Raiders playoff tradition and 2026 District 14 games' }],
  cherokee: [{ name: 'Alto Yellowjackets', slug: 'alto', context: '2006 and 2007 consecutive UIL football state champions' },
    { name: 'Bullard Panthers', slug: 'bullard', context: 'Bullard High in Cherokee County: Colton Bradford, current 4A Division I District 8 ledger and official Panther red-white-blue identity' }],
  johnson: [{ name: 'Alvarado Indians', slug: 'alvarado', context: '2024 and 2025 playoff seasons and current District 4 football' },
    { name: 'Burleson Elks', slug: 'burleson', context: 'Johnson County Burleson High: Phillip Tanner, current District 7-5A DII results, 2021 playoff benchmark and official Elk red-white-black identity' }, { name: 'Centennial Spartans', slug: 'burleson-centennial', context: 'Separate Burleson ISD Centennial program: Blake Meyer, 5A DI District 8, 2022 12-2 benchmark and current 2026 ledger' }],
  brazoria: [
    { name: 'Alvin Yellowjackets', slug: 'alvin', context: 'Alvin High football history and 2026 Class 6A District 19' },
    { name: 'Iowa Colony Pioneers', slug: 'alvin-iowa-colony', context: 'Three consecutive twelve-win seasons from 2023 to 2025' },
    { name: 'Shadow Creek Sharks', slug: 'alvin-shadow-creek', context: '2018 state runner-up and 2019 UIL football state champions' },
    { name: 'Angleton Wildcats', slug: 'angleton', context: 'Brazoria County football history and the Wildcats’ 2024 postseason run' },
  ],
  // Batch 005 first five independently verified campuses; historical finals/official current resources.
  'runnels': [{ name: 'Ballinger Bearcats', slug: 'ballinger', context: '1953 UIL state runner-up and official 2026 reserved-ticket notice' }],
  'reeves': [{ name: 'Balmorhea Bears', slug: 'balmorhea', context: '2020-season six-man state champion, final played Jan. 2021' }],
  'bandera': [{ name: 'Bandera Bulldogs', slug: 'bandera', context: '2002 two-overtime 3A Division II state champion' }],
  'brown': [{ name: 'Brownwood Lions', slug: 'brownwood', context: 'Brownwood High 7 UIL football titles in 8 state finals; 2026 Jeryl Brixey team, official Gordon Wood Stadium and 2026 Hudl ticket guide' }, { name: 'Bangs Dragons', slug: 'bangs', context: '2002 and 2003 successive UIL state football runner-up seasons' }, { name: 'Blanket Tigers', slug: 'blanket', context: 'Blanket ISD Brown County six-man team with dated 2026 results' }, { name: 'Brookesmith Mustangs', slug: 'brookesmith', context: 'Brookesmith ISD Division II six-man football: 2026 6–2 includes Olfen forfeit and individual Richland Springs district game' }],
  'nueces': [{ name: 'Banquete Bulldogs', slug: 'banquete', context: '2026 Banquete varsity schedule and Bulldog Stadium calendar' }, { name: 'Bishop Badgers', slug: 'bishop', context: 'Bishop CISD Nueces County program; 2026 3A Division I District 16' }],
  // Batch 004 independently matched campus counties; school game sites can differ.
  smith: [{ name: 'Arp Tigers', slug: 'arp', context: '2016 semifinal and Bill Herrington Stadium history' }],
  stonewall: [{ name: 'Aspermont Hornets', slug: 'aspermont', context: '1999 11-man state final and modern six-man program' }],
  henderson: [{ name: 'Athens Hornets', slug: 'athens', context: '2025 postseason success and the 2026 team calendar' },
    { name: 'Brownsboro Bears', slug: 'brownsboro', context: 'Brownsboro ISD Bears: new 2026 coach Ryan Hood, 25 football playoff appearances, updated October results and official moved-to-Thursday Van game warning' }],
  cass: [{ name: 'Atlanta Rabbits', slug: 'atlanta', context: '2003 UIL state football title and Rabbit Stadium traditions' }],
  ellis: [{ name: 'Avalon Eagles', slug: 'avalon', context: 'Six-man football and 2024 ten-win season' }],
  mclennan: [{ name: 'Axtell Longhorns', slug: 'axtell', context: 'Three consecutive ten-win football seasons' }, { name: 'Bosqueville Bulldogs', slug: 'bosqueville', context: '2A Division I District 8 McLennan County 2026 varsity football' },
    { name: 'Bruceville-Eddy Eagles', slug: 'bruceville-eddy', context: '2026 Bruceville-Eddy Slot-T under Marcial Chapa and 39–8 district-confirmed Moody victory; seven historic playoff berths, Eagle Field visitor details' }],
  callahan: [{ name: 'Baird Bears', slug: 'baird', context: '2019 six-man transition and 2026 UIL district' }],
  travis: [
    { name: 'Vandegrift Vipers', slug: 'austin-vandegrift', context: '2024 6A Division II state title at Leander ISD campus' },
    { name: 'Austin High Maroons', slug: 'austin', context: '1942 championship and House Park football tradition' },
    { name: 'Austin Achieve Polar Bears', slug: 'austin-achieve', context: 'Northeast campus public charter football' },
    { name: 'Akins Eagles', slug: 'austin-akins', context: 'Burger Stadium calendar and visitor distinctions' },
    { name: 'Anderson Trojans', slug: 'austin-anderson', context: '2025 ten-win season and 2026 UIL schedule' },
    { name: 'Bowie Bulldogs', slug: 'austin-bowie', context: 'Jeff Ables coaching record and Austin ISD home tickets' },
    { name: 'Crockett Cougars', slug: 'austin-crockett', context: 'Burger Stadium varsity vs campus JV sites' },
    { name: 'Eastside Early College Panthers', slug: 'austin-eastside', context: 'campus football and 2026 Austin-area fixtures' },
    { name: 'Austin LBJ Jaguars', slug: 'austin-johnson', context: '2021 state runner-up and distinct LBJ campus' },
    { name: 'Lake Travis Cavaliers', slug: 'austin-lake-travis', context: 'six UIL titles and 2026 stadium reconstruction' },
    { name: 'LASA Raptors', slug: 'austin-lasa', context: 'school football calendar and Nelson Field fixtures' },
    { name: 'McCallum Knights', slug: 'austin-mccallum', context: 'UIL 5A district competition and recent results' },
    { name: 'Navarro Vikings', slug: 'austin-navarro', context: 'LASA homecoming and family football tradition' },
    { name: 'Northeast Raiders', slug: 'austin-northeast', context: 'historic Reagan titles and modern campus identity' },
    { name: 'Travis Rebels', slug: 'austin-travis', context: 'multiple Austin ISD stadiums and 2026 fixtures' },
    { name: 'Westlake Chaparrals', slug: 'austin-westlake', context: 'four football state titles and 2026 Tony Salazar coaching' },
  ],
  // Batch 003 school-specific campus links use NCES school locator county, not stadium address.
  lamb: [{ name: 'Amherst Bulldogs', slug: 'amherst', context: '1994 and 1995 UIL six-man state champions and conflicting official 1995 score records' }],
  chambers: [{ name: 'Anahuac Panthers', slug: 'anahuac', context: 'Panthers football history and 2026 classification' }],
  grimes: [{ name: 'Anderson-Shiro Fighting Owls', slug: 'anderson-shiro', context: 'School-specific recent postseason history and 2026 results' }],
  andrews: [{ name: 'Andrews Mustangs', slug: 'andrews', context: 'Mustangs program history and 2026 coaching transition' }],
  jones: [{ name: 'Anson Tigers', slug: 'anson', context: 'Anson program history and current UIL district' }],
  'el-paso': [{ name: 'Anthony Wildcats', slug: 'anthony', context: 'Anthony Texas varsity history and 2026 UIL football context' }, { name: 'Canutillo Eagles', slug: 'canutillo', context: 'Canutillo High: Scott Brooks final season, 2026 District 1-5A DII results, Lowenberg Eagles Stadium and current official schedule links' }],
  hockley: [{ name: 'Anton Bulldogs', slug: 'anton', context: 'Anton School football history and modern UIL six-man alignment' }],
  trinity: [{ name: 'Apple Springs Eagles', slug: 'apple-springs', context: 'Six-man Eagles history and UIL classification-source clarification' }],
  hill: [{ name: 'Aquilla Cougars', slug: 'aquilla', context: 'Hill County Aquilla program history and modern six-man football' }, { name: 'Blum Bobcats', slug: 'blum', context: '2019 UIL six-man Division I champion over McLean; 2026 District11 team with verified Blum ISD sources' },
    { name: 'Bynum Bulldogs', slug: 'bynum', context: 'Hill County Bynum ISD six-man Bulldogs: District 14, 2026 rebuild, Bulldog Field and qualified coach attribution' }],
  'san-patricio': [{ name: 'Aransas Pass Panthers', slug: 'aransas-pass', context: 'Aransas Pass program history and contemporary varsity schedule context' }],
  archer: [{ name: 'Archer City Wildcats', slug: 'archer-city', context: '1964 state championship and reconciled UIL historical indexing discrepancy' }],
  wise: [{ name: 'Alvord Bulldogs', slug: 'alvord', context: '2025 undefeated district run and 2026 home ticket details' }, { name: 'Boyd Yellowjackets', slug: 'boyd', context: '3A Division I District 4 Wise County 2026 varsity football' },
    { name: 'Bridgeport Bulls', slug: 'bridgeport', context: 'Bridgeport ISD Bulls 2026 official coach Aaron Cupp, 22 football playoff appearances and Bull Memorial Stadium turf notice; 1–6 reported through October 16' }, { name: 'Chico Dragons', slug: 'chico', context: 'Wise County 2026 2A Division I District 6; Texas Chico not California' }],
  randall: [
    { name: 'Amarillo High Sandies', slug: 'amarillo', context: 'Four UIL state titles and the documented Sandies–Tascosa football series' },
    { name: 'Caprock Longhorns', slug: 'amarillo-caprock', context: 'Verified Randall County campus, 2026 Longhorns history and current UIL alignment' },
    { name: 'West Plains Wolves', slug: 'canyon-west-plains', context: 'West Plains High on Arden Road: Canyon ISD Wolves program founded 2022, Jeff Lofton promoted 2026 and state semifinal run in 2024' }, { name: 'Canyon Eagles', slug: 'canyon', context: 'Randall County Canyon High: Matt Lovorn current coach source, 2026 District 2-4A DI race and Happy State Bank Stadium rivalry context' }, { name: 'Randall Raiders', slug: 'canyon-randall', context: 'Randall High Raiders: Dan Sherwood, 7-1 start through Oct. 23, Canyon rivalry win and official Randall High schedule links' }],
  potter: [
    { name: 'Amarillo Highland Park Hornets', slug: 'amarillo-highland-park', context: 'Potter County Hornets campus, 2026 UIL football alignment and school-specific program history' },
    { name: 'Palo Duro Dons', slug: 'amarillo-palo-duro', context: 'Dons football history, modern revival and UIL District 2' },
    { name: 'River Road Wildcats', slug: 'amarillo-river-road', context: 'Wildcats football history and current 3A Division II context' },
    { name: 'Tascosa Rebels', slug: 'amarillo-tascosa', context: 'Rebels program history and documented cross-city series' },
    { name: 'Bushland Falcons', slug: 'bushland', context: 'Potter County Bushland: District 1-3A DI, sustained playoff history, qualified current coach sourcing and 2026 result-source conflict handling' }],
};
// Keep previously sourced school cards from being erased by later additions
// for the same campus county. There must be no duplicate object keys in
// either map; the strict CI validator enforces this invariant.
// Batch012: verified original 25-school campus-to-county source links.
// Use each independently researched school SEO description instead of inventing
// match results, campus entrances or unsourced coaching facts. Static anchors
// are present in the initial HTML even before the county lookup API hydrates.
const batch012FootballCountyLinks: Record<string, Array<{ name: string; slug: string; context: string }>> = {
  "nueces": [
    { name: "Flour Bluff Hornets", slug: "corpus-christi-flour-bluff", context: "Independent Flour Bluff Hornets football guide with official school resources, venue caveats and source-qualified visitor information; no unlicensed scores." },
    { name: "Corpus Christi King Mustangs", slug: "corpus-christi-king", context: "Independent Corpus Christi King Mustangs football guide with official school resources, venue caveats and source-qualified visitor information; no unlicensed scores." },
    { name: "London Pirates", slug: "corpus-christi-london", context: "Independent London Pirates football guide with official school resources, venue caveats and source-qualified visitor information; no unlicensed scores." },
    { name: "Corpus Christi Miller Buccaneers", slug: "corpus-christi-miller", context: "Independent Corpus Christi Miller Buccaneers football guide with official school resources, venue caveats and source-qualified visitor information; no unlicensed scores." },
    { name: "Corpus Christi Moody Trojans", slug: "corpus-christi-moody", context: "Independent Corpus Christi Moody Trojans football guide with official school resources, venue caveats and source-qualified visitor information; no unlicensed scores." },
    { name: "W. B. Ray Fighting Texans", slug: "corpus-christi-ray", context: "Independent W. B. Ray Fighting Texans football guide: first-party athletics resources, school-specific facts, and source-qualified game-day guidance." },
    { name: "Tuloso-Midway Warriors", slug: "corpus-christi-tuloso-midway", context: "Independent Tuloso-Midway Warriors football guide: first-party athletics resources, school-specific facts, and source-qualified game-day guidance." },
    { name: "Corpus Christi Veterans Memorial Fighting Eagles", slug: "corpus-christi-veterans-memorial", context: "Independent Corpus Christi Veterans Memorial Fighting Eagles football guide: first-party athletics resources, school-specific facts, and source-qualified game-day guidance." },
    { name: "West Oso Bears", slug: "corpus-christi-west-oso", context: "Independent West Oso Bears football guide: first-party athletics resources, school-specific facts, and source-qualified game-day guidance." },
  ],
  "polk": [
    { name: "Corrigan-Camden Bulldogs", slug: "corrigan-camden", context: "Independent Corrigan-Camden Bulldogs football guide: first-party athletics resources, school-specific facts, and source-qualified game-day guidance." },
  ],
  "navarro": [
    { name: "Corsicana Tigers", slug: "corsicana", context: "Source-qualified Corsicana Tigers football guide with district athletics links, specific visitor guidance and no unlicensed score claims." },
  ],
  "hale": [
    { name: "Cotton Center Elks", slug: "cotton-center", context: "Source-qualified Cotton Center Elks football guide with district athletics links, specific visitor guidance and no unlicensed score claims." },
  ],
  "la-salle": [
    { name: "Cotulla Cowboys", slug: "cotulla", context: "Source-qualified Cotulla Cowboys football guide with district athletics links, specific visitor guidance and no unlicensed score claims." },
  ],
  "hill": [
    { name: "Covington Owls", slug: "covington", context: "Source-qualified Covington Owls football guide with district athletics links, specific visitor guidance and no unlicensed score claims." },
  ],
  "kaufman": [
    { name: "Crandall Pirates", slug: "crandall", context: "Source-qualified Crandall Pirates football guide with district athletics links, specific visitor guidance and no unlicensed score claims." },
  ],
  "crane": [
    { name: "Crane Golden Cranes", slug: "crane", context: "Independent Crane Golden Cranes football guide with school-issued sources, specific event and venue caveats and no unlicensed scores." },
  ],
  "bosque": [
    { name: "Cranfills Gap Lions", slug: "cranfills-gap", context: "Independent Cranfills Gap Lions football guide with school-issued sources, specific event and venue caveats and no unlicensed scores." },
  ],
  "mclennan": [
    { name: "Crawford Pirates", slug: "crawford", context: "Independent Crawford Pirates football guide with school-issued sources, specific event and venue caveats and no unlicensed scores." },
  ],
  "houston": [
    { name: "Crockett Bulldogs", slug: "crockett", context: "Independent Crockett Bulldogs football guide with school-issued sources, specific event and venue caveats and no unlicensed scores." },
  ],
  "harris": [
    { name: "Crosby Cougars", slug: "crosby", context: "Independent Crosby Cougars football guide with school-issued sources, specific event and venue caveats and no unlicensed scores." },
  ],
  "crosby": [
    { name: "Crosbyton Chiefs", slug: "crosbyton", context: "Independent Crosbyton Chiefs football guide: school-issued schedules, specific visitor rules and venue distinctions without unlicensed results." },
  ],
  "callahan": [
    { name: "Cross Plains Buffaloes", slug: "cross-plains", context: "Independent Cross Plains Buffaloes football guide: school-issued schedules, specific visitor rules and venue distinctions without unlicensed results." },
  ],
  "foard": [
    { name: "Crowell Wildcats", slug: "crowell", context: "Independent Crowell Wildcats football guide: school-issued schedules, specific visitor rules and venue distinctions without unlicensed results." },
  ],
  "tarrant": [
    { name: "Crowley Eagles", slug: "crowley", context: "Independent Crowley Eagles football guide: school-issued schedules, specific visitor rules and venue distinctions without unlicensed results." },
  ],
  "zavala": [
    { name: "Crystal City Javelinas", slug: "crystal-city", context: "Independent Crystal City Javelinas football guide: school-issued schedules, specific visitor rules and venue distinctions without unlicensed results." },
  ],
};

const supplementalFootballCountyLinks: Record<string, Array<{ name: string; slug: string; context: string }>> = {
  'moore': [{ name: 'Dumas Demons', slug: 'dumas', context: 'Dumas High campus 300 S Klein in Moore County; Demon Stadium and alternate venues are fixture-specific' }],
  'maverick': [{ name: 'Eagle Pass High', slug: 'eagle-pass', context: 'Eagle Pass ISD Second Street campus, separate from C.C. Winn' }, { name: 'C.C. Winn High', slug: 'eagle-pass-winn', context: 'Eagle Pass ISD Foster-Maldonado campus, distinct from Eagle Pass High' }],
  'castro': [{ name: 'Dimmitt High School', slug: 'dimmitt', context: 'Dimmitt ISD Western Circle high-school campus in Castro County; stadium gate and current fixture not inferred' }],
  'hidalgo': [{ name: 'Donna High School', slug: 'donna', context: 'Donna ISD Wood Avenue campus; distinct from Donna North and no venue assumption' }, { name: 'Donna North High School', slug: 'donna-north', context: 'Separate Donna ISD Val Verde campus; confirm game-specific stadium and tickets' }],
  'hays': [{ name: 'Dripping Springs High School', slug: 'dripping-springs', context: 'Dripping Springs ISD high-school campus on Highway 290 West; athletics field house is not necessarily the stadium entrance' }],
  'erath': [{ name: 'Dublin High School', slug: 'dublin', context: 'Dublin ISD secondary campus on East State Highway 6; calendar shorthand is not a verified football field address' }],
  'hudspeth': [{ name: 'Dell City', slug: 'dell-city', context: 'Dell City ISD contact campus 110 N Main in Hudspeth County; current varsity football fixture not independently confirmed' }],
  'denton': [{ name: 'Denton Broncos', slug: 'denton', context: 'Denton High campus 3001 Bronco Way in Denton County; C.H. Collins is a district venue, not every game host' }, { name: 'Braswell', slug: 'denton-braswell', context: 'Denton ISD Braswell campus at 26750 E University in Aubrey, not Denton city; venue unconfirmed' }, { name: 'Guyer', slug: 'denton-guyer', context: 'Guyer campus at 7501 Teasley Lane in Denton, separate from Denton High and Braswell' }, { name: 'Ryan', slug: 'denton-ryan', context: 'Ryan High at 5101 E McKinney, a separate Denton ISD campus; host stadium is fixture-specific' }],
  'wise': [{ name: 'Decatur Eagles', slug: 'decatur', context: 'Decatur High campus 750 E Eagle Summit in Wise County; football stadium separately at 608 E Shoemaker St' }],
  'val-verde': [{ name: 'Del Rio Rams', slug: 'del-rio', context: 'San Felipe Del Rio CISD high-school campus 100 Memorial Drive in Val Verde County, separate from district administration' }],
  'travis': [{ name: 'Del Valle Cardinals', slug: 'del-valle', context: 'Del Valle High campus 5201 Ross Rd Travis County, district headquarters 5301 Ross Rd; JV venue notices are not varsity policy' }],
  // Batch013 source-qualified campus-county reciprocal edges. Campus != stadium gate.
  'dewitt': [{ name: 'Cuero Gobblers', slug: 'cuero', context: 'Cuero High School campus in DeWitt County; district athletics publishes separate varsity and junior-high football schedules' }],
  'nacogdoches': [{ name: 'Cushing Bearkats', slug: 'cushing', context: 'NCES lists Cushing School campus in Nacogdoches County; current football notices are on the district athletics page' }],
  'harris': [
    { name: 'Deer Park Deer', slug: 'deer-park', context: 'Deer Park High south and north campus Harris County; district 2026 online football tickets/clear-bag notice are host-dependent' },
    { name: 'Cypress Falls Eagles', slug: 'cypress-falls', context: 'CFISD 9811 Huffmeister Rd., Houston school campus in Harris County; game-day venue and tickets require separate confirmation' },
    { name: 'Cypress Lakes Spartans', slug: 'cypress-lakes', context: 'CFISD 5750 Greenhouse Rd., Katy school campus in Harris County; game-day venue and tickets require separate confirmation' },
    { name: 'Cypress Park Tigers', slug: 'cypress-park', context: 'CFISD 7425 Westgreen Blvd., Cypress school campus in Harris County; game-day venue and tickets require separate confirmation' },
    { name: 'Cypress Ranch Mustangs', slug: 'cypress-ranch', context: 'CFISD 10700 Fry Rd., Cypress school campus in Harris County; game-day venue and tickets require separate confirmation' },
    { name: 'Cypress Ridge Rams', slug: 'cypress-ridge', context: 'CFISD 7900 N. Eldridge Pkwy., Houston school campus in Harris County; game-day venue and tickets require separate confirmation' },
    { name: 'Cypress Springs Panthers', slug: 'cypress-springs', context: 'CFISD 7909 Fry Rd., Cypress school campus in Harris County; game-day venue and tickets require separate confirmation' },
    { name: 'Cypress Woods Wildcats', slug: 'cypress-woods', context: 'CFISD 13550 Woods-Spillane Blvd., Cypress school campus in Harris County; game-day venue and tickets require separate confirmation' },
    { name: 'Cy-Fair Bobcats', slug: 'cy-fair', context: 'NCES Cy-Fair High campus in Harris County; CFISD 2026–28 realignment identifies District 16-6A' },
    { name: 'Cypress Creek Cougars', slug: 'cypress-creek', context: 'NCES Cypress Creek High campus in Harris County; CFISD athletics identifies Deveon McKinney as athletic coordinator and head football coach' },
  ],
  'nueces': [{ name: 'Calallen Wildcats', slug: 'corpus-christi-calallen', context: 'NCES Nueces County Calallen High 4001 Wildcat Drive, 4A Division I District 15; Charlie Reeve AD but 2026 HFC not school-confirmed' }, { name: 'Corpus Christi Mary Carroll Tigers', slug: 'corpus-christi-carroll', context: 'Mary Carroll 3202 Saratoga in Nueces County, Calvin Neatherlin school-confirmed athletic coordinator; not Southlake Carroll' }],
  'coryell': [{ name: 'Copperas Cove Bulldawgs', slug: 'copperas-cove', context: 'Coryell County 6A District 12 football; Cove Athletics identifies Rodney Southern current head coach, Tony Johnson is former HFC' }],
  'delta': [{ name: 'Cooper High Bulldogs', slug: 'cooper', context: 'Cooper ISD Delta County campus, 2A Division I District 9; Bruce Silman 2026 AD but head football role not school-confirmed' }],
  'limestone': [{ name: 'Coolidge Yellowjackets', slug: 'coolidge', context: 'Coolidge ISD Limestone County school, UIL 1A Division I six-man District 14; current school coach title remains unconfirmed' }],
  'hopkins': [{ name: 'Cumby Fighting Trojans', slug: 'cumby', context: 'Cumby Collegiate High School in Hopkins County; official Cumby Collegiate ISD athletics and football document library' }, { name: 'Como-Pickton Eagles', slug: 'como-pickton', context: 'Hopkins County NCES verified rural school; Jeremy Griffin athletic director with 2025 football coach history kept distinctly dated; UIL 2A Division I District 10' }],
  'montgomery': [
    { name: 'Conroe High Tigers', slug: 'conroe', context: 'Cedric Hardeman current football coach at West Davis campus; 6A District 13, distinct from Conroe ISD sister programs' },
    { name: 'Caney Creek Panthers', slug: 'conroe-caney-creek', context: 'Taylor Cobb head football coach; FM 1485 school, school-owned multi-venue ticket policies not a guarantee of the stadium for each game' },
    { name: 'Grand Oaks Grizzlies', slug: 'conroe-grand-oaks', context: 'Shaun McDowell head football coach, NCES Montgomery County Riley Fuzzel campus, 6A District 13' },
    { name: 'Oak Ridge War Eagles', slug: 'conroe-oak-ridge', context: 'Tyler Blackshire current head coach; NCES Oak Ridge Montgomery County campus and separate Shenandoah game venues' },
    { name: 'The Woodlands Highlanders', slug: 'conroe-the-woodlands', context: 'Jim/James Rapp current head football coach and campus AD; 6A District 13 separate from College Park' },
    { name: 'College Park Cavaliers', slug: 'conroe-woodlands-college-park', context: 'Michael Buro 2026 head coach, distinct high school with NCES Montgomery County campus; 6A District 13' }
  ],
  'mitchell': [{ name: 'Colorado High Wolves', slug: 'colorado-city-colorado', context: 'Colorado ISD names Daniel Mejia athletic director and head coach; Mitchell County 2A Division I District 4, not Colorado state' }],
  'colorado': [{ name: 'Columbus Cardinals', slug: 'columbus', context: 'Columbus ISD athletic director/head coach Matt Schobel; Colorado County Class 3A Division I District 11, separate from Colorado City' }],
  'comal': [
    { name: 'New Braunfels Canyon Cougars', slug: 'comal-canyon', context: 'Comal ISD athletic coordinator Sean McAuliffe, 2026 6A District 27; not Canyon ISD Panhandle' },
    { name: 'Canyon Lake Hawks', slug: 'comal-canyon-lake', context: 'Fischer Comal County campus; Lawrence (Sam) Parker campus athletics coordinator; 4A Division I District 13' },
    { name: 'Davenport Wolves', slug: 'comal-davenport', context: 'Garden Ridge-area Comal ISD school; head coach James (J.D.) Zimmerhanzel in August 2026 district bulletin; 4A Division I District 13' },
    { name: 'Smithson Valley Rangers', slug: 'comal-smithson-valley', context: 'Spring Branch Comal County Rangers; Larry Hill and 2025 championship carefully dated; 2026 UIL 5A Division I District 13' }
  ],
  'comanche': [{ name: 'De Leon Fighting Bearcats', slug: 'de-leon', context: 'De Leon High campus 200 W Manchaca in Comanche County, not district-office address; game-day venue requires separate confirmation' }, { name: 'Comanche High Indians', slug: 'comanche', context: 'Official Jake Escobar AD/head football coach, 2026 UIL 3A Division II District 5, Comanche County campus' }],
  'kendall': [{ name: 'Comfort Bobcats', slug: 'comfort', context: 'Comfort High NCES-confirmed Kendall County campus, Jay Rieken 2026 AD with separate historical 2025 head-coach report; 3A Division II District 15' }],
  'brazos': [{ name: 'College Station Cougars', slug: 'college-station', context: 'School lists Stoney Pryor as head football coach; 5A Division I District 12, separate from A&M Consolidated Tigers' }, { name: 'A&M Consolidated Tigers', slug: 'college-station-a-and-m-consolidated', context: 'School lists Brandon Schmidt as head football coach; 5A Division I District 12, distinct from College Station High Cougars' }],
  'tarrant': [{ name: 'Colleyville Heritage Panthers', slug: 'colleyville-heritage', context: 'GCISD identifies Jerry Edwards head coach; UIL 5A Division II District 3, distinguish old 2025 records' }, { name: 'Eagle Mountain Knights', slug: 'eagle-mountain', context: 'EMS ISD 3451 W Bonds Ranch high-school campus, not 1600 Mustang Rock athletics office; event venue requires confirmation' }],
  'brazoria': [{ name: 'Danbury Panthers', slug: 'danbury', context: 'Danbury High campus 5611 Panther Dr, Brazoria County; John Launius school-listed football coach and Rusty Sample athletic director, separately sourced' }, { name: 'Brazoswood Buccaneers', slug: 'clute-brazoswood', context: 'Brazosport ISD names Eric Luster football head coach; 6A District 19 and home calendar at Hopper Field in Freeport' }],
  'callahan': [{ name: 'Clyde Bulldogs', slug: 'clyde', context: '2026 3A Division I District 2 and source-qualified Danny Dudgeon coaching; older fan headings still mention District 3' }],
  'howard': [{ name: 'Coahoma Bulldogs', slug: 'coahoma', context: 'Chris Joslin district athletic director and 2026-listed head football coach; 3A Division II District 3, not Mississippi college' }],
  'san-jacinto': [{ name: 'Coldspring-Oakhurst Trojans', slug: 'coldspring-oakhurst', context: 'Chad Allen current official head coach, 2026 UIL 3A Division I District 10; dated varsity and junior schedules separate' }],
  'coleman': [{ name: 'Coleman Bluecats', slug: 'coleman', context: 'School lists Zach Edington as INTERIM head football coach, not permanent; 2A Division I District 7' }],
  'bosque': [{ name: 'Clifton Cubs', slug: 'clifton', context: 'First-party Clifton ISD head coach Brent Finney, 2026 UIL 3A Division II District 5 and school-related football history' }],
  'el-paso': [{ name: 'Clint Lions', slug: 'clint', context: 'School-listed Rosuel Martinez is Clint Lions head coach; 4A Division II District 1 and separate Alameda Avenue school' }, { name: 'Horizon Scorpions', slug: 'clint-horizon', context: 'Omar Garcia current 2026 football coach at Horizon High; 5A Division I District 1 and Horizon City campus' }, { name: 'Mountain View Lobos', slug: 'clint-mountain-view', context: 'DJ Check coaches Lobos; 4A Division II District 1 and October 23 source-dated Fabens final' }],
  'falls': [{ name: 'Chilton Pirates', slug: 'chilton', context: 'Falls County Class 2A Division II District 13, Bennie Huitt 2026 KWTX preview and Chilton ISD athletics' }],
  'mclennan': [{ name: 'China Spring Cougars', slug: 'china-spring', context: 'McLennan County 4A Division I District 12; December 2025 official Josh Gregory head-coach appointment' }],
  'tom-green': [{ name: 'Christoval Cougars', slug: 'christoval', context: 'Tom Green County 2A Division I District 4; official 2026 calendar and Tanner McLean district appointment' }],
  'guadalupe': [{ name: 'Cibolo Steele Knights', slug: 'cibolo-steele', context: 'Cibolo Guadalupe County 6A District 27; Steele ISD David Saenz current athletics and ticket guidance' }],
  'eastland': [{ name: 'Cisco Loboes', slug: 'cisco', context: 'Eastland County 2A Division I District 5; first-party Kevin Stennett and Chesley Field' }],
  'hunt': [{ name: 'Celeste Blue Devils', slug: 'celeste', context: 'Celeste ISD 2026 official Blue Devils football schedule and source-qualified Demetrius Rector coach in 2A Division II District 9' }, { name: 'Commerce Tigers', slug: 'commerce', context: 'Commerce High 2026 John McSheffery head football coach, official Tiger Stadium and schedule references; UIL 3A Division I District 7' }],
  'collin': [{ name: 'Celina Bobcats', slug: 'celina', context: 'Nine UIL football state titles through 2024, March 2026 Marc Bindel appointment and new 5A Division II District 4' }],
  'san-saba': [{ name: 'Cherokee Fighting Indians', slug: 'cherokee', context: 'San Saba County 2026 six-man Division II District 8; school-published fixture revisions' }],
  'tyler': [{ name: 'Chester Yellowjackets', slug: 'chester', context: 'Tyler County 2026 six-man Division I District 13; school-listed head coach Coleman Butter' }, { name: 'Colmesneil Bulldogs', slug: 'colmesneil', context: 'Chad Coker current director of athletics and 2026 season-listed head coach; earlier schedule still identifies predecessor Chris Hicks' }],
  'childress': [{ name: 'Childress Bobcats', slug: 'childress', context: 'Childress County 2026 3A Division II District 1; school-listed coach Bo Helm' }],
  'hardeman': [{ name: 'Chillicothe Eagles', slug: 'chillicothe', context: 'Hardeman County six-man Division II District 2; district schedule year needs updating' }],
  'shelby': [{ name: 'Center Roughriders', slug: 'center', context: 'Shelby County 4A Division II District 8, January 2026 Jack Alvarez appointment, Center ISD stadium-entry source caveats' }],
  'kerr': [{ name: 'Center Point Pirates', slug: 'center-point', context: 'Kerr County 2A Division II District 14, 2026 Pirates preseason bulletin and conflicting district athletics leadership pages' }],
  'atascosa': [{ name: 'Charlotte Trojans', slug: 'charlotte', context: 'Atascosa County 2A Division II District 15, current Timothy Williams AD, school athletic schedules and unconfirmed varsity head coaching' }],
  'dimmit': [{ name: 'Carrizo Springs Wildcats', slug: 'carrizo-springs', context: 'Dimmit County official Wildcats athletics, 2026 UIL 3A Division I District 14 and first-party Frank Carter Stadium tickets' }],
  'morris': [{ name: 'Daingerfield Tigers', slug: 'daingerfield', context: 'NCES school record places Daingerfield High at 202 Tiger Dr in Morris County; game venue and event policy require separate confirmation' }],
  'hartley': [{ name: 'Dalhart Golden Wolves', slug: 'dalhart', context: 'NCES school record places Dalhart High 2100 Spirit Trl in Hartley County, not Dallam County; game venue requires separate confirmation' }],
  'dallas': [{ name: 'DeSoto Eagles', slug: 'de-soto', context: 'DeSoto High 600 Eagle Dr campus Dallas County; special Cotton Bowl venue and host tickets checked by fixture' }, { name: 'South Oak Cliff Golden Bears', slug: 'dallas-south-oak-cliff', context: 'Dallas ISD Marsalis campus Golden Bears, separate from Life School Oak Cliff charter Lions' }, { name: 'Spruce Timberwolves', slug: 'dallas-spruce', context: 'H Grady Spruce Dallas ISD campus 9733 Old Seagoville Road; Apaches is historical mascot' }, { name: 'Sunset Bison', slug: 'dallas-sunset', context: 'Dallas ISD Sunset High 2120 W Jefferson Boulevard school campus, host stadium separately verified' }, { name: 'W. T. White Longhorns', slug: 'dallas-white', context: 'Dallas ISD W T White campus 4505 Ridgeside Drive; not Highland Park Scots' }, { name: 'Woodrow Wilson Wildcats', slug: 'dallas-wilson', context: 'Dallas ISD Woodrow Wilson campus 100 S Glasgow Drive and school athletics; no stadium gate assumption' }, { name: 'L. G. Pinkston Vikings', slug: 'dallas-pinkston', context: 'Pinkston High school 2815 Bickers St Dallas County; event host separate' }, { name: 'Dallas Roosevelt Mustangs', slug: 'dallas-roosevelt', context: 'Franklin D Roosevelt High School of Innovation campus Bonnie View Rd; not stadium entrance' }, { name: 'W. W. Samuell Spartans', slug: 'dallas-samuell', context: 'Current Samuell primary school homepage names Spartans at 7625 Hume Dr; older display copy conflicts' }, { name: 'Seagoville Dragons', slug: 'dallas-seagoville', context: 'Dallas ISD Seagoville High campus 15920 Seagoville Rd Dallas; host game field needs confirmation' }, { name: 'Skyline Raiders', slug: 'dallas-skyline', context: 'Skyline High Dallas ISD school campus 7777 Forney Rd; actual stadium varies by event' }, { name: 'Justin F. Kimball Knights', slug: 'dallas-kimball', context: 'Dallas ISD school campus at 3606 S Westmoreland Rd; verify varsity event host separately' }, { name: 'Life High School Oak Cliff', slug: 'dallas-life-oak-cliff', context: 'Life School charter high-school football at 4400 S R L Thornton; Dallas ISD schedules do not apply' }, { name: 'Lincoln High football', slug: 'dallas-lincoln', context: 'Dallas ISD Lincoln campus at 2826 Elsie Faye Heggins St; older Hatcher wording refers to same location' }, { name: 'James Madison Trojans', slug: 'dallas-madison', context: 'Dallas ISD James Madison High campus at 3000 MLK Jr Blvd; host stadium must be checked' }, { name: 'Moisés E. Molina Jaguars', slug: 'dallas-molina', context: 'Dallas ISD Molina High campus at 2355 Duncanville Rd; campus is not every varsity game venue' }, { name: 'A+ Academy Knights', slug: 'dallas-a', context: 'A+ Charter Schools official secondary campus 445 S Masters Dr, Dallas County; not the charter administrative office nor a stadium gate' }, { name: 'Bryan Adams Cougars', slug: 'dallas-adams', context: 'Dallas ISD Bryan Adams High 2101 Millmar Dr, Dallas County; not W.H. Adamson High' }, { name: 'W.H. Adamson Leopards', slug: 'dallas-adamson', context: 'Dallas ISD W.H. Adamson High at 309 E Ninth St, Dallas County; separate from Bryan Adams' }, { name: 'David W. Carter Cowboys', slug: 'dallas-carter', context: 'Dallas ISD David W Carter High at 1819 W Wheatland Rd, Dallas County; school campus not game gate' }, { name: 'Emmett J. Conrad Chargers', slug: 'dallas-conrad', context: 'Dallas ISD Emmett J Conrad High at 7502 Fair Oaks Ave, Dallas County; visitor venue requires event confirmation' }, { name: 'Gateway Charter Academy', slug: 'dallas-gateway-charter-academy', context: 'Gateway Charter Middle-High campus 1015 E. Wheatland Rd in Dallas County (NCES); charter separate from Dallas ISD; 2026 football status must be checked before travel' }, { name: 'Highland Park Scots', slug: 'dallas-highland-park', context: 'Highland Park ISD high school campus 4220 Emerson Ave in Dallas County; game venue independently published per fixture' }, { name: 'Wilmer-Hutchins Eagles', slug: 'dallas-hutchins', context: 'Dallas ISD Wilmer-Hutchins High campus 5520 Langdon Rd in Dallas County; football stadium/gate not inferred from school location' }, { name: 'Hillcrest Panthers', slug: 'dallas-hillcrest', context: 'Dallas ISD Hillcrest High campus at 9924 Hillcrest Rd., Dallas County; game venue requires host confirmation' }, { name: 'Thomas Jefferson Patriots', slug: 'dallas-jefferson', context: 'Dallas ISD Thomas Jefferson campus at 4001 Walnut Hill Ln., Dallas County; not a stadium gate' }, { name: 'Jesuit Dallas Rangers', slug: 'dallas-jesuit', context: 'Private Jesuit Dallas campus at 12345 Inwood Rd., Dallas County; event-specific venue and tickets' }, { name: 'Ranchview Wolves', slug: 'carrollton-ranchview', context: 'Ranchview High has an Irving campus in Dallas County, Richard Leonard head coach, and is 4A Division I District 4 despite its Carrollton UIL name' }, { name: 'Newman Smith Trojans', slug: 'carrollton-smith', context: 'Dallas County campus in Carrollton, 2026 school-listed Keith Houston football coach and 5A Division I District 6' }, { name: 'R. L. Turner Lions', slug: 'carrollton-turner', context: 'Dallas County school campus on Josey Lane; Michael Farda current football coach and UIL 5A Division I District 6' }, { name: 'Cedar Hill Longhorns', slug: 'cedar-hill', context: 'Three Cedar Hill ISD UIL football championships, Nicholas Ward 2026 head coach and 5A Division I District 8 transition' }, { name: 'Coppell Cowboys', slug: 'coppell', context: 'Coppell West Parkway Dallas County campus; Antonio Wiley 2026 football head coach distinct from Antonio Wiley Jr, 6A District 7' }, { name: 'Duncanville Panthers', slug: 'duncanville', context: 'Official Duncanville campus address conflict: direct school contact 900 W Camp Wisdom vs district directory 710 S Cedar Ridge; confirm event gate' }],
  'bexar': [{ name: 'Castle Hills Eagles', slug: 'castle-hills', context: 'Private TAPPS Six-Man Division I Eagles under Matt Garza; football visitors travel to Wheatley Heights Sports Complex, not the Castle Hills campus' }, { name: 'Pieper High Warriors', slug: 'comal-pieper', context: 'Comal ISD Pieper campus physically in Bexar County; 2026 Eduardo Salas coaching appointment, UIL 6A District 27' }, { name: 'Judson High Rockets', slug: 'converse-judson', context: 'Converse Bexar County Judson High, February 2026 Vernon Hughes head coach appointment, 6A District 27' }, { name: 'San Antonio Cornerstone Christian Warriors', slug: 'cornerstone-christian', context: 'Private San Antonio Bexar County school; 2026 Clayton Guillory first-party head coach, no UIL district or unverified private association' }],
  'yoakum': [{ name: 'Denver City High', slug: 'denver-city', context: 'Denver City ISD campus in Yoakum County; official DCHS at 601 Mustang Ave; verify fixture-specific Mustang Stadium entrance.' }],
  'angelina': [{ name: 'Diboll High', slug: 'diboll', context: 'Diboll ISD high-school campus in Angelina County; football game venue and visitor rules require event confirmation.' }],
  'galveston': [{ name: 'Dickinson High', slug: 'dickinson', context: 'Dickinson ISD campus in Galveston County; school/field house/stadium addresses must not be conflated.' }],
  'frio': [{ name: 'Dilley High', slug: 'dilley', context: 'Dilley ISD high-school campus in Frio County; current football venue and gate require district confirmation.' }],
  'upshur': [{ name: 'New Diana High', slug: 'diana-new-diana', context: 'TEA 2025 New Diana ISD campus 230906001 in Upshur County; game venue and current fixtures require official confirmation' }],
  'medina': [{ name: "D'Hanis School", slug: 'dhanis', context: 'TEA D Hanis ISD Medina County campus; verify individual football fixture and venue before visiting' }, { name: 'Devine High', slug: 'devine', context: 'Devine ISD high-school campus in Medina County; confirm game-specific venue from district athletics.' }, { name: 'Medina Valley Panthers', slug: 'castroville-medina-valley', context: 'Castroville Medina County campus, Andrew Britt flexbone offense, 2026 UIL 5A Division I District 14 and October 23 MacArthur result' }],
  'anderson': [{ name: 'Cayuga Wildcats', slug: 'cayuga', context: 'Anderson County school near Tennessee Colony, coach Jacob Magee and source-controlled 2026 UIL 2A Division I District 10 schedules' }],
  'williamson': [{ name: 'Cedar Park Timberwolves', slug: 'cedar-park', context: '2015 UIL 5A Division II state champion, 2026 Michael Quintero coach and Leander ISD 6A District 24' }, { name: 'Vista Ridge Rangers', slug: 'cedar-park-vista-ridge', context: 'Vista Ridge Chad Scott coaching biography and independent Cedar Park campus in 6A District 24' }],
  'donley': [{ name: 'Clarendon Broncos', slug: 'clarendon', context: 'Clarendon CISD 2026 2A Division II District 5; school-posted Whitaker staff and printable Bronco schedule' }],
  'armstrong': [{ name: 'Claude Mustangs', slug: 'claude', context: 'Armstrong County Claude ISD six-man 1A Division I District 1 schedule under Brantlee Lemons' }],
  'johnson': [{ name: 'Cleburne Yellow Jackets', slug: 'cleburne', context: 'Cleburne ISD school-reported 2026 scores, Yellow Jacket Stadium and District 8-5A Division I' }],
  'liberty': [{ name: 'Dayton Broncos', slug: 'dayton', context: 'Dayton High 3200 N Cleveland St in Liberty County; official athletics hosts 2026 varsity football details and coach Jerry Prieto' }, { name: 'Cleveland Indians', slug: 'cleveland', context: 'Cleveland ISD high-school athletics staff Ajani Sanders in Liberty County; 2026 UIL 6A District 13' }, { name: 'Tarkington Longhorns', slug: 'cleveland-tarkington', context: 'North Liberty County independent 3A Division I District 10 varsity; 2026 district-announced Coach Howard and separate A. L. Nelson Stadium home games' }],
  'navarro': [{ name: 'Dawson Bulldogs', slug: 'dawson', context: 'Dawson ISD in Navarro County, school at 199 N School Ave; distinct from Welch Dawson district; verify host event access independently' }],
  'bowie': [{ name: 'De Kalb Bears', slug: 'de-kalb', context: 'De Kalb Texas high-school campus 152 W Maple St in Bowie County; 2026 district varsity schedule differs from younger grades' }],
};

const siteUrl = 'https://texasdefined.com';
const localGovernmentKinds = new Set(['county', 'appraisal-district', 'tax-office', 'county-clerk', 'dps-office']);
const referenceKinds = new Set([...localGovernmentKinds, 'agency']);

export const Route = createLazyFileRoute('/$kind/$slug')({ component: EntityPage });

function EntityPage() {
  const { entity, related, countyProfile, localGovernment, countySeriesArticle, countySportsVenues, foodDestinations, countyStateParks, countyWaterParks, countyHistoricSites } = Route.useLoaderData();
  const openInMapsQuery = entityMapSearchQuery(entity);
  // All canonical city and county routes wait for React hydration before
  // first-party affiliate scripts modify the route's DOM. Preserve the
  // established readiness signal for backward compatibility with county QA.
  useEffect(() => {
    if (entity.kind !== 'county' && entity.kind !== 'city') return;
    document.documentElement.dataset.tdFootballCountyHydrated = '1';
    window.dispatchEvent(new Event('texasdefined:county-hydrated'));
    return () => { delete document.documentElement.dataset.tdFootballCountyHydrated; };
  }, [entity.kind, entity.slug]);
  const heldFootballLink = entity.kind === 'county' ? (getB039StatusCountyLink(entity.slug) ?? getB050StatusCountyLink(entity.slug) ?? getB052StatusCountyLink(entity.slug)) : null;
  const showMesquitePtaaCountyStatus = entity.kind === 'county' && entity.slug === 'dallas';
  const visibleRelated = relatedForDisplay(entity, related);
  const batch001FootballLink = entity.kind === 'county' ? batch001FootballCountyLinks[entity.slug] : undefined;
  // Concatenate research batches rather than choosing one map winner.
  // Distinct programs in the same campus county must all remain discoverable.
  const researchedFootballCountyLinks = entity.kind === 'county'
    ? [...(batch002FootballCountyLinks[entity.slug] ?? []), ...(supplementalFootballCountyLinks[entity.slug] ?? []), ...(batch012FootballCountyLinks[entity.slug] ?? []), ...BATCH016_FOOTBALL_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH017_FOOTBALL_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH018_FOOTBALL_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH018_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH018_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH019_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH019_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH019_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH019_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH020_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH020_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH020_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH020_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH021_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH021_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH021_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH021_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH023_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH023_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH023_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH023_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH024_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH024_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH024_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH024_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH025_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH025_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH025_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH025_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH026_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH026_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH026_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH026_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH027_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH027_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH027_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH027_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH028_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH028_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH028_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH028_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH028_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH029_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH029_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH029_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH029_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH029_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH033_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH033_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH033_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH033_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH033_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH035_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH036_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH037_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH038_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH040_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH041_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH042_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH043_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH049_ACCEPTED_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH050_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH052_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH045_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH046_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH047_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH053_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH051_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH048_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH044_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH039_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH034_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH032_PREPARED_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH031_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH030_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH027_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH026_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH025_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH024_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH023_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH022_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH022_THIRD_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH022_FOURTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH022_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH022_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH021_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH020_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH019_FIRST_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH018_FIFTH_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context })), ...BATCH018_SECOND_FIVE_COUNTY_EDGES.filter((edge) => edge.county === entity.slug).map(({ name, slug, context }) => ({ name, slug, context }))]
        // Imported county-link arrays may temporarily contain missing entries.
        // Do not let one malformed link break an otherwise valid county page.
        .filter((school) => Boolean(school?.slug && school?.name))
    : [];
  const relatedEntities = visibleRelated.map((item) => item.entity);
  const description = entity.kind === 'county' && countySeriesArticle?.dek ? countySeriesArticle.dek : pageDescription(entity);
  const canonicalPath = canonicalEntityPath(entity);
  const canonicalUrl = `${siteUrl}${canonicalPath}`;
  const incomplete = !entity.description;
  // Only these two exact, displayed hero photographs have been independently
  // reviewed for this cluster. Never apply their rights by generic city/county kind.
  const vernonCityHero = entity.kind === 'city' && entity.slug === 'vernon' ? getCitySocialImage('vernon') : undefined;
  const verifiedEntityHero = vernonCityHero
    ? { ...vernonCityHero, width: 2592, height: 1944, credit: 'Billy Hathorn · Wikimedia Commons' }
    : entity.kind === 'county' && entity.slug === 'wilbarger'
      ? { src: '/images/wilbarger-doans-adobe-2016.webp', alt: "Doan's Adobe House in rural Wilbarger County, photographed June 4, 2016", width: 1280, height: 798, credit: 'Robert Mustell · Wikimedia Commons' }
      : entity.kind === 'county' && entity.slug === 'san-augustine' && countySeriesArticle
        ? countySeriesArticle.hero : undefined;
  const andersonHero = entity.kind === 'county' && entity.slug === 'anderson' && countySeriesArticle
    ? reviewedPalestineRailroadImage(countySeriesArticle.hero.src) : undefined;
  const andersonImage = andersonHero && countySeriesArticle ? {
    '@type': 'ImageObject', '@id': `${canonicalUrl}#primaryimage`,
    url: new URL(andersonHero.src, siteUrl).href, contentUrl: new URL(andersonHero.src, siteUrl).href,
    caption: countySeriesArticle.hero.alt, width: andersonHero.width, height: andersonHero.height,
    creditText: countySeriesArticle.hero.credit, creator: { '@type': 'Person', name: andersonHero.author },
    license: andersonHero.licenseUrl, acquireLicensePage: andersonHero.sourceUrl,
    copyrightNotice: `© ${andersonHero.author}`,
  } : undefined;
  const verifiedEntityHeroRights = verifiedEntityHero && imageRightsFor(verifiedEntityHero.src);
  const verifiedEntityHeroUrl = verifiedEntityHero && new URL(verifiedEntityHero.src, siteUrl).href;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': schemaType(entity.kind),
        '@id': `${canonicalUrl}#entity`,
        name: entity.name,
        alternateName: entity.aliases.length ? entity.aliases : undefined,
        description,
        url: canonicalUrl,
        ...(verifiedEntityHero && verifiedEntityHeroRights && verifiedEntityHeroUrl ? {
          image: [{ '@type': 'ImageObject', '@id': `${canonicalUrl}#primaryimage`,
            url: verifiedEntityHeroUrl, contentUrl: verifiedEntityHeroUrl,
            caption: verifiedEntityHero.alt, width: verifiedEntityHero.width, height: verifiedEntityHero.height,
            creditText: verifiedEntityHero.credit, ...verifiedEntityHeroRights }],
        } : {}),
        ...(andersonImage ? { image: [andersonImage] } : {}),
        sameAs: entity.officialUrl ? [entity.officialUrl] : undefined,
        geo: entity.coordinates ? { '@type': 'GeoCoordinates', latitude: entity.coordinates.latitude, longitude: entity.coordinates.longitude } : undefined,
        containedInPlace: entity.kind === 'city' && entity.slug === 'vernon'
          ? { '@type': 'AdministrativeArea', '@id': `${siteUrl}/county/wilbarger#entity`, name: 'Wilbarger County' }
          : entity.kind === 'county' && entity.slug === 'wilbarger'
          ? { '@type': 'State', name: 'Texas' }
          : entity.kind === 'city'
          ? entity.region ? { '@type': 'AdministrativeArea', name: title(entity.region) } : undefined
          : entity.countySlug ? { '@type': 'AdministrativeArea', name: `${title(entity.countySlug)} County` } : entity.region ? { '@type': 'Place', name: title(entity.region) } : undefined,
        ...(entity.kind === 'county' && countyProfile ? {
          additionalProperty: [
            countyProfile.countySeat ? { '@type': 'PropertyValue', name: 'County seat', value: countyProfile.countySeat } : undefined,
            countyProfile.population2020 != null ? { '@type': 'PropertyValue', name: '2020 Census population', value: countyProfile.population2020 } : undefined,
            countyProfile.landAreaSquareMiles != null ? { '@type': 'PropertyValue', name: 'Land area (square miles)', value: Math.round(countyProfile.landAreaSquareMiles) } : undefined,
          ].filter(Boolean),
        } : {}),
      },
      ...((andersonImage || (entity.kind === 'county' && entity.slug === 'san-augustine' && verifiedEntityHeroRights)) && countySeriesArticle ? [{
        '@type': 'WebPage', '@id': `${canonicalUrl}#webpage`, url: canonicalUrl,
        name: countySeriesArticle.title, description,
        datePublished: countySeriesArticle.publishedAt, dateModified: countySeriesArticle.updatedAt,
        mainEntity: { '@id': `${canonicalUrl}#entity` },
        primaryImageOfPage: { '@id': `${canonicalUrl}#primaryimage` },
      }] : []),
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Front page', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: breadcrumbSection(entity.kind), item: `${siteUrl}/explore` },
          { '@type': 'ListItem', position: 3, name: entity.name, item: canonicalUrl },
        ],
      },
    ],
  };

  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    <Container className={entity.kind === 'county' && entity.slug === 'van-zandt' ? 'pb-4 pt-12 sm:pb-6 sm:pt-16' : 'pb-16 pt-12 sm:pb-24 sm:pt-16'}>
      <article className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="border-b border-border pb-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">
          <a href="/" className="hover:text-foreground">Front page</a>
          <span aria-hidden="true" className="mx-2">/</span>
          <a href="/explore" className="hover:text-foreground">{breadcrumbSection(entity.kind)}</a>
          <span aria-hidden="true" className="mx-2">/</span>
          <span aria-current="page" className="text-foreground">{entity.name}</span>
        </nav>

        {entity.kind === 'county' && entity.slug === 'el-paso' ? (
          <figure className="overflow-hidden border-b border-border py-8" aria-label="El Paso County hero photograph">
            <img
              src={elPasoCountyHero.src}
              alt={elPasoCountyHero.alt}
              width={elPasoCountyHero.width}
              height={elPasoCountyHero.height}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="aspect-video w-full object-cover"
            />
            <figcaption className="mt-2 text-xs leading-5 text-muted-foreground">
              Hueco Tanks East Mountain in El Paso County · Photo by{' '}
              <a href={elPasoCountyHero.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{elPasoCountyHero.creator}</a>{' '}
              (<a href={elPasoCountyHero.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">CC BY 3.0</a>).
              Locally resized and cropped for this page.
            </figcaption>
          </figure>
        ) : null}

        <header className={entity.kind === 'county' && entity.slug === 'van-zandt'
          ? 'grid gap-6 border-b border-border pb-8 pt-5 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start'
          : 'grid gap-8 border-b border-border py-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end'}>
          <div>
            <p className="eyebrow text-primary">{readerLabel(entity.kind)}</p>
            <h1 className="mt-3 max-w-4xl font-display text-5xl leading-[0.98] sm:text-7xl">{entity.kind === "city" && entity.slug === "van" ? "Van, Texas" : entity.kind === "city" && entity.slug === "vernon" ? "Vernon, Texas" : entity.kind === "county" && entity.slug === "wilbarger" ? "Wilbarger County, Texas" : entity.name}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground sm:text-xl">
              <AutoEntityLinks text={description} entities={relatedEntities} maxLinks={4} policy={{ excludedEntityIds: [entity.id] }} />
            </p>
          </div>
          <dl className="border-y border-border py-4 text-sm lg:border-y-0 lg:border-l lg:py-0 lg:pl-6">
            <Fact label={entity.kind === 'county' ? 'Guide type' : entity.kind === 'city' ? 'Primary county context' : 'County'} value={entity.kind === 'county' ? 'Texas county guide' : entity.countySlug ? `${title(entity.countySlug)} County` : undefined} />
            {entity.kind === 'county' && countyProfile?.countySeat && <Fact label="County seat" value={countyProfile.countySeat} />}
            <Fact label="Part of Texas" value={entity.region ? title(entity.region) : undefined} />
            <Fact label="Source check" value={sourceStatus(entity)} />
            {entity.sourceCheckedAt && <Fact label={entity.kind === 'county' && ['van-zandt', 'rusk', 'comanche', 'brazoria', 'anderson', 'san-augustine'].includes(entity.slug) ? 'County registry checked' : 'Last reviewed'} value={formatCheckedDate(entity.sourceCheckedAt)} />}
            {entity.kind === 'county' && ['van-zandt', 'rusk', 'comanche', 'brazoria', 'anderson', 'san-augustine'].includes(entity.slug) && countySeriesArticle?.updatedAt && <Fact label="Guide updated" value={formatCheckedDate(countySeriesArticle.updatedAt)} />}
          </dl>
        </header>

        {entity.kind === 'county' && entity.slug === 'rusk' && (
          <section aria-labelledby="rusk-syrup-heritage" className="border-b border-border py-8">
            <p className="eyebrow text-primary">Official Texas heritage designation · 2025</p>
            <h2 id="rusk-syrup-heritage" className="mt-3 font-display text-3xl">Rusk County is the Syrup Capital of Texas</h2>
            <p className="mt-4 max-w-4xl text-base leading-7 text-muted-foreground">Texas House Concurrent Resolution 83 designated Rusk County the Syrup Capital of Texas in 2025. Henderson, the county seat, celebrates the area's ribbon-cane tradition at the annual Heritage Syrup Festival. The 37th edition was held November 14, 2026, and has concluded. The date of the next edition needs confirmation from organizers.</p>
            <p className="mt-3 max-w-4xl text-base leading-7 text-muted-foreground">Visit the Rusk County Depot Museum &amp; History Center at 514 N. High Street to learn about the original syrup mill, railroad depot, local farms and the East Texas Oil Field.</p>
            <nav aria-label="Rusk County syrup history and museum resources" className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
              <a className="underline underline-offset-4 text-primary" href="/event/heritage-syrup-festival">Heritage Syrup Festival guide</a>
              <a className="underline underline-offset-4 text-primary" href="/destination/rusk-county-depot-museum-history-center-henderson">Depot Museum visitor guide</a>
              <a className="underline underline-offset-4 text-primary" href="/texas-capital-designations">Texas capital designations</a>
              <a className="underline underline-offset-4 text-primary" href="https://capitol.texas.gov/tlodocs/89R/billtext/html/HC00083F.htm" target="_blank" rel="noopener noreferrer">Official H.C.R. 83 resolution</a>
            </nav>
          </section>
        )}

        {incomplete ? <section className="grid gap-6 border-b border-border py-8 lg:grid-cols-[14rem_1fr]">
          <div>
            <p className="eyebrow text-primary">{entity.kind === 'county' ? 'County reference' : 'Verified information'}</p>
            <h2 className="mt-3 font-display text-3xl">{statusHeading(entity)}</h2>
          </div>
          <div className="max-w-2xl">
            <p className="text-base leading-7 text-muted-foreground">{statusMessage(entity)}</p>
          </div>
        </section> : null}

        <div className="flex flex-wrap gap-x-7 gap-y-3 border-b border-border py-5 text-sm font-semibold">
          {entity.officialUrl && <a className="underline decoration-primary/50 underline-offset-4 hover:text-primary" href={entity.officialUrl} target="_blank" rel="noreferrer">{officialLinkLabel(entity.kind)} ↗</a>}
          {openInMapsQuery && <a className="underline decoration-primary/50 underline-offset-4 hover:text-primary" href={`https://www.google.com/maps/search/?api=1&query=${openInMapsQuery}`} target="_blank" rel="noreferrer">Open in maps ↗</a>}
        </div>

        {entity.kind === 'county' && entity.slug === 'hays' ? <BudaWienerDogSpotlight /> : null}
        {entity.kind === 'city' && (lakeGuidesNearCity as Record<string, {slug: string; name: string}[]>)[entity.slug]?.length ? <section className="border-b border-border py-9" aria-label="Nearby lake recreation and fishing guides"><p className="eyebrow text-primary">Lakes and outdoor recreation</p><h2 className="mt-2 font-display text-3xl">Lakes to explore near {entity.name}</h2><p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">Explore source-backed TexasDefined guides connected with this city and surrounding communities. Location associations are for trip planning, not measured drive times or permission to enter privately owned shoreline. Verify public launch and camping status before travel.</p><div className="mt-5 grid gap-4 sm:grid-cols-2">{((lakeGuidesNearCity as Record<string, {slug: string; name: string}[]>)[entity.slug] ?? []).map((lake) => <a key={lake.slug} href={`/fishing/lakes/${lake.slug}`} className="border-t border-border py-4"><strong className="block font-display text-2xl hover:text-primary">{lake.name}</strong><span className="mt-2 block text-sm text-muted-foreground">Fishing, ramps, water levels and nearby public parks →</span></a>)}</div><a href="/fishing/lakes" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Compare all Texas fishing lakes →</a></section> : null}
        {entity.kind === 'city' ? <Suspense fallback={null}><CityPassContextualCallout surface="city" slug={entity.slug} /></Suspense> : null}
        {entity.kind === 'county' && countyProfile && localGovernment ? <CountyGuideSections entity={entity} profile={countyProfile} localGovernment={localGovernment} related={related} countySeriesArticle={countySeriesArticle} historicSites={countyHistoricSites ?? undefined} /> : null}
        {entity.kind === 'metro-area' && entity.slug === 'el-paso-metro' ? <ElPasoMetroGuide /> : null}
        {(entity.kind === 'city' || entity.kind === 'county') && foodDestinations.length ? <Suspense fallback={null}><EntityFoodDestinations entity={entity} destinations={foodDestinations} /></Suspense> : null}
        {(entity.kind === 'county' || entity.kind === 'city') ? <CountyTownAuthorityLinks kind={entity.kind} slug={entity.slug} name={entity.name} /> : null}
        {entity.kind === "city" && entity.slug === "vernon" && <EntityDepthSections entity={entity} related={visibleRelated} />}
        {(entity.kind === 'county' || entity.kind === 'city') &&
          !isReviewedEmptyCountyCityMuseumNetwork(entity.kind, entity.slug) &&
          <Suspense fallback={null}><CountyCityMuseums kind={entity.kind} slug={entity.slug} name={entity.name} /></Suspense>}
        {(entity.kind === 'county' || entity.kind === 'city') ? <CountyStateParks countyName={entity.name} parks={countyStateParks} scope={entity.kind} /> : null}
        {entity.kind === 'county' ? <CountyCoastalPlaces county={entity} /> : null}
        {entity.kind === 'county' ? <CountyInlandSwimmingBeaches countySlug={entity.slug} countyName={entity.name} /> : null}
        {entity.kind === 'county' ? <CountyWaterParks countySlug={entity.slug} countyName={entity.name} parks={countyWaterParks} /> : null}
        {entity.kind === 'county' ? <CountyVisitorPlaces countySlug={entity.slug} countyName={entity.name} /> : null}
        {entity.kind === 'county' ? <CountySportsDestinations county={entity} venues={countySportsVenues} /> : null}
        {entity.kind === 'county' ? <Suspense fallback={null}><CountyHighSchoolFootball county={entity} /></Suspense> : null}
        {heldFootballLink && <section aria-label="School football status" className="border-b border-border py-8"><h2 className="font-display text-2xl">School football status</h2><p className="mt-2 text-sm leading-7">{heldFootballLink.summary}</p><a href={heldFootballLink.href} className="mt-2 inline-block text-primary underline underline-offset-4">{heldFootballLink.label} →</a>{showMesquitePtaaCountyStatus && <div className="mt-5 border-t border-border pt-4"><p className="text-sm leading-7">Mesquite PTAA Oates campus: the revised UIL football alignment omits the school; current varsity participation remains unverified.</p><a className="mt-2 inline-block text-primary underline underline-offset-4" href="/texas-high-school-football-teams/mesquite-ptaa">Mesquite PTAA Oates campus football status →</a></div>}</section>}
        {entity.kind === 'county' && researchedFootballCountyLinks.length > 0 ? <section aria-label="Independent football histories from this county" className="border-b border-border py-9">
          <p className="eyebrow text-primary">Researched local football programs</p>
          <h2 className="mt-2 font-display text-3xl">Football history connected to {entity.name}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {researchedFootballCountyLinks.map((school) => <li key={school.slug} className="rounded-lg border border-border p-4">
              <a className="font-semibold text-primary underline underline-offset-4" href={`/texas-high-school-football-teams/${school.slug}`}>{school.name} football authority guide →</a>
              <p className="mt-2 text-sm text-muted-foreground">{school.context}</p>
            </li>)}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">Independent editorial guides. Game sites and district boundaries may span county lines; each listed school is linked by its campus county.</p>
        </section> : null}
        {entity.kind === 'city' && batch002FootballCityLinks[entity.slug] ? <section aria-label="Individually researched local high school football" className="border-b border-border py-9">
          <p className="eyebrow text-primary">Researched local football programs</p>
          <h2 className="mt-2 font-display text-3xl">Football history in {entity.name}</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {batch002FootballCityLinks[entity.slug].map((school) => <li key={school.slug} className="rounded-lg border border-border p-4">
              <a className="font-semibold text-primary underline underline-offset-4" href={`/texas-high-school-football-teams/${school.slug}`}>{school.name} football profile →</a>
              <p className="mt-2 text-sm text-muted-foreground">{school.context}</p>
            </li>)}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">Campus-city links do not certify game-day stadium entrances or district-wide service areas.</p>
        </section> : null}
        {batch001FootballLink ? <section aria-label="Researched high school football history from this county" className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
          <div>
            <p className="eyebrow text-primary">Local football history</p>
            <h2 className="mt-2 font-display text-3xl">A researched school program</h2>
          </div>
          <div className="max-w-3xl">
            <a href={batch001FootballLink.href} className="text-lg font-semibold text-primary underline underline-offset-4">{batch001FootballLink.name} football profile →</a>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{batch001FootballLink.description}</p>
            <p className="mt-2 text-xs text-muted-foreground">Campus county checked against <a href={batch001FootballLink.campusCountySource} target="_blank" rel="noreferrer noopener" className="underline underline-offset-4">federal school records ↗</a>. This independent football guide is not an official school website.</p>
            {entity.kind === 'county' && entity.slug === 'harris' && <div className="mt-6 border-t border-border pt-5">
              <a href="/texas-high-school-football-teams/alief-hastings" className="text-lg font-semibold text-primary underline underline-offset-4">Alief Hastings Fighting Bears football history →</a>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">Explore Hastings’ documented 1997 5A Division II state-final appearance, coach Michael Carter, 2026 District 20 and Crump Stadium visitor resources.</p>
              <p className="mt-2 text-xs text-muted-foreground">Separate Alief ISD program from neighboring Alief Elsik and Alief Taylor. <a className="underline underline-offset-4" href="https://www.uiltexas.org/historical-archives/athletics/archives/football/champions.html" target="_blank" rel="noreferrer noopener">UIL final record ↗</a></p>
            </div>}
            {entity.kind === 'county' && entity.slug === 'taylor' && <div className="mt-6 border-t border-border pt-5">
              <a href="/texas-high-school-football-teams/abilene-wylie" className="text-lg font-semibold text-primary underline underline-offset-4">Abilene Wylie Bulldogs football profile →</a>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">Follow the Bulldogs' 2004 football state title, four UIL title-game appearances, Clay Martin and Hugh Sandifer Stadium at the Wylie High campus.</p>
              <p className="mt-2 text-xs text-muted-foreground">The Wylie High campus is independently documented in Taylor County by <a href="https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=484650005293" target="_blank" rel="noreferrer noopener" className="underline underline-offset-4">NCES official 2025–26 school records ↗</a>. Independent coverage, not a school website.</p>
            </div>}
            {entity.kind === 'county' && entity.slug === 'taylor' && <div className="mt-6 border-t border-border pt-5">
              <a href="/texas-high-school-football-teams/abilene-texas-leadership" className="text-lg font-semibold text-primary underline underline-offset-4">Texas Leadership of Abilene Eagles football →</a>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">Explore Abilene's younger public-charter program, the fifth season of eleven-man football and 2026 head coach Webb Murphy.</p>
              <p className="mt-2 text-xs text-muted-foreground">The <a href="https://www.texasleadershipabilene.com/campus/secondary-campus" target="_blank" rel="noreferrer noopener" className="underline underline-offset-4">official secondary campus</a> is in Abilene, Taylor County; the network's San Angelo headquarters must not be confused with the Abilene football school.</p>
            </div>}
            {entity.kind === 'county' && entity.slug === 'taylor' && <div className="mt-6 border-t border-border pt-5">
              <a href="/texas-high-school-football-teams/abilene-cooper" className="text-lg font-semibold text-primary underline underline-offset-4">Abilene Cooper Cougars football profile →</a>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">Discover the Cougars' 1967 and 1996 state-final appearances, the 1961-origin Crosstown Showdown and 2026 head coach Scott Stewart.</p>
              <p className="mt-2 text-xs text-muted-foreground">Cooper's Taylor County campus confirmed by <a href="https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=480744000016" target="_blank" rel="noreferrer noopener" className="underline underline-offset-4">NCES school record ↗</a>. Independent editorial, not an official athletic department.</p>
            </div>}
          </div>
        </section> : null}
        {entity.kind === 'wildlife-species' ? <WildlifeDepthSections entity={entity} related={visibleRelated} /> : entity.kind !== 'county' && !(entity.kind === 'city' && entity.slug === 'vernon') && !(entity.kind === 'metro-area' && entity.slug === 'el-paso-metro') ? <EntityDepthSections entity={entity} related={visibleRelated} /> : null}
        <ElPasoAreaCrossLinks kind={entity.kind} slug={entity.slug} />

        {entity.kind !== 'county' && entity.tags?.length && !(entity.kind === 'metro-area' && entity.slug === 'el-paso-metro') ? <section className="grid gap-6 border-b border-border py-10 lg:grid-cols-[14rem_1fr]">
          <div>
            <p className="eyebrow text-primary">{notesEyebrow(entity.kind)}</p>
            <h2 className="mt-2 font-display text-3xl">{notesHeading(entity)}</h2>
          </div>
          <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {entity.tags.map((tag) => <li key={tag} className="border-t border-border py-3 text-sm font-medium">{title(tag)}</li>)}
          </ul>
        </section> : null}

      </article>
    </Container>
  </>;
}

function relatedForDisplay(entity: TexasEntityRecord, related: RankedRelatedEntity[]) {
  if (!localGovernmentKinds.has(entity.kind)) return related;
  const explicitTargets = new Set(entity.relationships.map((relationship) => relationship.targetId));
  return related.filter(({ entity: candidate }) =>
    explicitTargets.has(candidate.id)
    || candidate.relationships.some((relationship) => relationship.targetId === entity.id)
    || Boolean(entity.countySlug && (candidate.countySlug === entity.countySlug || (candidate.kind === 'county' && candidate.slug === entity.countySlug)))
    || (entity.kind === 'county' && (candidate.countySlug === entity.slug || explicitTargets.has(candidate.id))),
  ).slice(0, 6);
}

function pageDescription(entity: TexasEntityRecord) {
  if (entity.description) return entity.description;
  if (entity.kind === 'county') return `${entity.name} county guide from Texas Defined, combining verified geography, communities, Census facts and official local resources.`;
  if (entity.kind === 'appraisal-district') return `${entity.name} property appraisal reference from Texas Defined. Office details and service links are published only as they are verified against authoritative sources.`;
  if (entity.kind === 'tax-office') return `${entity.name} county tax office reference from Texas Defined. Taxpayer and vehicle-service details are published only after source verification.`;
  if (entity.kind === 'county-clerk') return `${entity.name} county clerk reference from Texas Defined. Public-service details are added after they are checked against authoritative local sources.`;
  if (entity.kind === 'dps-office') return `${entity.name} public-service reference from Texas Defined. Location and service information is added only after it is verified.`;
  return `${entity.name} is part of the Texas Defined reference guide. We are adding verified details before expanding this page into a full guide.`;
}

function statusHeading(entity: TexasEntityRecord) {
  if (entity.kind === 'county') return `About ${countyDisplayName(entity.name)}`;
  if (entity.kind === 'appraisal-district') return 'Verified appraisal-district information';
  if (entity.kind === 'tax-office') return 'Verified tax-office information';
  if (localGovernmentKinds.has(entity.kind)) return 'Verified public-service information';
  return 'What we can verify';
}

function statusMessage(entity: TexasEntityRecord) {
  if (entity.kind === 'county') return `Use this ${countyDisplayName(entity.name)} reference for the verified county facts, communities, official resources and local links currently available on Texas Defined. Additional local history and destination coverage appears only after it has been checked against reliable sources.`;
  if (entity.kind === 'appraisal-district') return `Use this ${entity.name} reference for the official contact and property-appraisal resources Texas Defined has verified. Details that cannot yet be confirmed are omitted.`;
  if (entity.kind === 'tax-office') return `Use this ${entity.name} reference for taxpayer, registration and local-service information verified against official sources. Unconfirmed details are omitted.`;
  if (localGovernmentKinds.has(entity.kind)) return `This public-service reference includes information verified against authoritative local sources. Details that have not been confirmed are intentionally left out.`;
  return `This reference includes the details Texas Defined can currently verify from reliable sources. Unverified details are intentionally omitted rather than replaced with generic information.`;
}

function countyDisplayName(value: string) {
  return / County$/i.test(value) ? value : `${value} County`;
}

function sourceStatus(entity: TexasEntityRecord) {
  if (entity.status === 'pending-source-verification') return 'Still being checked';
  if (entity.sourceConfidence === 'official') return 'Official source checked';
  if (entity.sourceConfidence === 'high') return 'Source checked';
  return 'Additional source';
}

function officialLinkLabel(kind: string) {
  if (kind === 'county') return 'Official county website';
  if (kind === 'agency') return 'Official agency website';
  if (kind === 'appraisal-district') return 'Official appraisal district';
  if (kind === 'tax-office') return 'Official tax office';
  if (kind === 'county-clerk') return 'Official county clerk';
  if (kind === 'dps-office') return 'Official DPS information';
  if (kind === 'wildlife-species') return 'TPWD species information';
  return 'Official information';
}

function notesEyebrow(kind: string) { return referenceKinds.has(kind) ? 'Guide notes' : 'Field notes'; }
function notesHeading(entity: TexasEntityRecord) {
  if (entity.kind === 'county') return 'What defines this county';
  if (entity.kind === 'agency') return 'What this agency handles';
  if (localGovernmentKinds.has(entity.kind)) return 'What this office handles';
  return `What defines ${entity.name}`;
}
function breadcrumbSection(kind: string) { return referenceKinds.has(kind) ? 'Texas reference' : 'Explore'; }

function Fact({ label, value }: { label: string; value?: string }) {
  return value ? <div className="border-b border-border py-3 last:border-b-0 lg:first:pt-0 lg:last:pb-0"><dt className="text-[0.68rem] uppercase tracking-[0.16em] text-muted-foreground">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div> : null;
}
function title(value: string) { return value.replaceAll('-', ' ').replace(/\b\w/g, (character) => character.toUpperCase()); }
function formatCheckedDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}
function readerLabel(kind: string) {
  const labels: Record<string, string> = {
    county: 'County Guide', city: 'City Guide', region: 'Around the State', 'metro-area': 'Metro Area',
    agency: 'Texas State Agency',
    'appraisal-district': 'Property Appraisal', 'tax-office': 'County Tax Office', 'county-clerk': 'County Clerk', 'dps-office': 'DPS Office',
    museum: 'Museum Guide', 'historic-site': 'Then & Now', mission: 'Texas History', battlefield: 'Texas History',
    attraction: 'Worth the Drive', fair: 'Texas Calendar', rodeo: 'Texas Calendar', festival: 'Texas Calendar',
    'holiday-event': 'Seasonal Guide', 'sporting-event': 'The Texas Game', 'wildlife-species': 'Texas Wildlife',
  };
  return labels[kind] ?? title(kind);
}
function schemaType(kind: string) {
  if (kind === 'agency') return 'GovernmentOrganization';
  if (kind === 'city') return 'City';
  if (['county','region','metro-area'].includes(kind)) return 'AdministrativeArea';
  if (kind === 'museum') return 'Museum';
  if (['historic-site','mission','battlefield','attraction'].includes(kind)) return 'TouristAttraction';
  if (kind === 'wildlife-species') return 'Taxon';
  // Generic knowledge-graph records do not carry occurrence dates/locations.
  // Reserve Schema.org Event for dedicated /event/:slug pages with verified occurrence data.
  if (['fair','rodeo','festival','holiday-event','sporting-event'].includes(kind)) return 'Thing';
  return 'Place';
}
