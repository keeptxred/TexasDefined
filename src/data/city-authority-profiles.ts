import { friscoCityAuthorityProfile, mckinneyCityAuthorityProfile } from './frisco-mckinney-city-authority-profiles';
import { bryanCityAuthorityProfile } from './bryan-city-authority-profile';
import { vernonCityAuthorityProfile } from './vernon-city-authority-profile';
import { vanCityAuthorityProfile } from './van-city-authority-profile';

export type CityAuthoritySystem = {
  title: string;
  summary: string;
  links: ReadonlyArray<{ label: string; href: string }>;
};

export type CityAuthorityFeature = {
  title: string;
  summary: string;
  href: string;
  eyebrow?: string;
  image?: {
    src: string;
    alt: string;
  };
};

export type CityAuthorityProfile = {
  updatedAt?: string;
  editorial?: { headline: string; intro: readonly string[]; faqs: readonly { question: string; answer: string; href: string }[] };
  population2020: number;
  censusUrl: string;
  populationEstimate?: {
    value: number;
    year: number;
    asOf: string;
  };
  jurisdiction?: {
    primaryCounty: string;
    counties: ReadonlyArray<string>;
    note: string;
    sourceUrl?: string;
  };
  hero?: {
    src: string;
    alt: string;
    sourceUrl?: string;
    credit?: string;
  };
  supportingPhoto?: { src: string; alt: string; width: number; height: number; sourceUrl: string; credit: string; licenseUrl: string; license: string };
  districts?: ReadonlyArray<{
    name: string;
    summary: string;
  }>;
  featured?: ReadonlyArray<CityAuthorityFeature>;
  tripPlanning?: {
    firstTime: ReadonlyArray<{ title: string; summary: string; href?: string }>;
    stayAreas: ReadonlyArray<{ title: string; summary: string }>;
    freeThings: ReadonlyArray<{ title: string; summary: string; href?: string }>;
    family: ReadonlyArray<{ title: string; summary: string; href?: string }>;
    gettingAround: ReadonlyArray<{ title: string; summary: string }>;
    shoppingEntertainment: ReadonlyArray<{ title: string; summary: string; href?: string }>;
  };
  systems: ReadonlyArray<CityAuthoritySystem>;
};

const profiles: Record<string, CityAuthorityProfile> = {
  frisco: friscoCityAuthorityProfile,
  mckinney: mckinneyCityAuthorityProfile,
  bryan: { ...bryanCityAuthorityProfile },
  van: { ...vanCityAuthorityProfile },
  vernon: { ...vernonCityAuthorityProfile },
  alvin: {
    population2020: 27_098,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/alvincitytexas/PST045225',
    populationEstimate: { value: 30_115, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Brazoria County',
      counties: ['Brazoria County'],
      note: 'Alvin is in Brazoria County. Its municipal boundary, Alvin ISD attendance boundaries, postal addresses, drainage responsibilities and taxing jurisdictions are not interchangeable. Verify an individual address before choosing schools, tax offices, insurance or utility providers.',
      sourceUrl: 'https://www.alvin.gov/',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Former_alvin_tx_post_office.jpg?width=1600',
      alt: 'Alvin Historical Museum in the former 1940 U.S. Post Office at 300 West Sealy Street',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Former_alvin_tx_post_office.jpg',
      credit: 'Larry D. Moore · CC BY 4.0 · Wikimedia Commons',
    },
    supportingPhoto: {
      src: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Alvin_RR_Depot_%285822129305%29.jpg',
      alt: 'Red-trimmed entrance of the restored Alvin railroad depot in June 2011',
      width: 720, height: 576,
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Alvin_RR_Depot_(5822129305).jpg',
      credit: 'BFS Man (Mike Fisher) · Wikimedia Commons',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/',
      license: 'CC BY 2.0',
    },
    districts: [
      { name: 'Historic downtown and the railroad depot', summary: 'The restored 1910 Gulf, Colorado and Santa Fe railway depot and National Oak Park form a compact railroad-history stop. The depot is used as a historic venue, not an active passenger station.' },
      { name: 'Mustang Bayou and the Maury Maverick Bridge', summary: 'A preserved 1932 Warren pony-truss bridge was moved from its original San Antonio River crossing in Karnes County to span Mustang Bayou in Alvin’s National Oak Park in 2003. The pedestrian crossing connects to the Tom Blakeney Jr. Hike and Bike Trail.' },
      { name: 'West Sealy museum district', summary: 'The Alvin Historical Museum occupies the former 1940 post office. The Nolan Ryan exhibit, restored post-office mural and regional-history displays make this a distinct destination from the separately booked Slover–Rogers Cottage.' },
      { name: 'Highway 6 farm corridor', summary: 'Froberg’s Farm, 3601 West Highway 6, offers seasonal pick-your-own produce and family events. Fields, crop availability, festival dates and admission may change.' },
      { name: 'South Alvin parks', summary: 'Bob Briscoe Park, 3625 Briscoe Drive, provides an inclusive playground, dog park, pavilion facilities and a lighted 18-hole disc-golf course with walking-trail access.' },
    ],
    featured: [
      { title: 'Alvin Historical Museum', eyebrow: 'Local history', href: '/destination/alvin-historical-museum', summary: 'Former 1940 post office at 300 W Sealy with a Nolan Ryan collection, restored mural and exhibits on local railroad and agricultural life.' },
      { title: 'Alvin Train Depot', eyebrow: 'Railroad heritage', href: 'https://www.visitalvin.com/business/alvin-train-depot', summary: 'Restored 1910 passenger depot beside National Oak Park; verify public access and event rentals with Visit Alvin.' },
      { title: 'Maury Maverick Bridge and National Oak Park', eyebrow: 'Historic pedestrian bridge', href: 'https://www.alvin.gov/Facilities/Facility/Details/National-Oak-Park-8', summary: 'See the restored 1932 truss bridge over Mustang Bayou on the Tom Blakeney Jr. Hike and Bike Trail. Moved to Alvin in 2003 from Karnes County; not the historic Brazoria Bridge near Brazoria.' },
      { title: 'Froberg’s Farm', eyebrow: 'Seasonal agriculture', href: 'https://frobergsfarm.com/', summary: 'Fourth-generation farm market and strawberry picking when the fields are open, with separate seasonal festivals.' },
      { title: 'Bob Briscoe Park', eyebrow: 'Parks and recreation', href: 'https://www.alvin.gov/Facilities/Facility/Details/Bob-Briscoe-Park-3', summary: 'Inclusive play space, dog park and an 18-hole lighted disc-golf course; confirm park rules and any pavilion reservations.' },
      { title: 'Nolan Ryan’s Texas story', eyebrow: 'Baseball heritage', href: '/texas-icons/nolan-ryan', summary: 'Connect Ryan’s childhood in Alvin with his wider Major League career and the local museum exhibit.' },
      { title: 'Brazoria County guide', eyebrow: 'Regional history', href: '/county/brazoria', summary: 'Follow the county story beyond Alvin to Angleton, West Columbia, the Brazos, historic Brazoria and the Gulf.' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Start in historic downtown', summary: 'See the 1910 depot and National Oak Park, then visit the Alvin Historical Museum at 300 West Sealy during verified opening hours.', href: '/destination/alvin-historical-museum' },
        { title: 'Walk the relocated Maury Maverick Bridge', summary: 'Begin at National Oak Park, 118 S. Magnolia Street; the city also identifies a Sidnor Street parking area used to reach the pedestrian bridge and nature area. The bridge originally crossed the San Antonio River in Karnes County before moving here in 2003. Check current trail and parking notices.', href: 'https://www.alvin.gov/Facilities/Facility/Details/National-Oak-Park-8' },
        { title: 'Plan strawberries around the farm', summary: 'Froberg’s U-pick dates, harvest conditions and festival admission are seasonal; check the operator before making a special trip.', href: 'https://frobergsfarm.com/' },
        { title: 'Separate Alvin from the Brazoria Bridge', summary: 'The National Register-listed Brazoria Bridge is near the town of Brazoria, not in downtown Alvin. Save it for a different county route.', href: '/county/brazoria' },
      ],
      stayAreas: [
        { title: 'Historic downtown', summary: 'Choose this area for the former post office museum at 300 W. Sealy and the depot at 200 Depot Centre Boulevard. Schedule the museum for its Tuesday–Saturday public hours; the outdoor park is a separate stop. Check actual lodging availability rather than assuming there is a hotel beside the depot.' },
        { title: 'Highway 6 corridor', summary: 'Choose a Highway 6 base if the seasonal fields and market at Froberg’s Farm (3601 West Highway 6) are the priority. Confirm field opening before booking around strawberry picking; a downtown museum or cottage visit needs its own schedule.' },
      ],
      freeThings: [
        { title: 'National Oak Park and depot exterior', summary: 'Enjoy the outdoor setting beside the depot; interior access depends on rentals and events.', href: 'https://www.visitalvin.com/business/alvin-train-depot' },
        { title: 'Briscoe Park outdoors', summary: 'Use the city park and walking paths, observing posted regulations and any facility-specific reservations.', href: 'https://www.alvin.gov/252/Park-Location-Information' },
      ],
      family: [
        { title: 'Bob Briscoe Park', summary: 'Inclusive playground, dog park and disc golf provide an option outside the historic district.', href: 'https://www.alvin.gov/Facilities/Facility/Details/Bob-Briscoe-Park-3' },
        { title: 'Froberg’s Farm', summary: 'Pick-your-own strawberries and family festival activities depend on season and weather.', href: 'https://frobergsfarm.com/' },
        { title: 'Nolan Ryan memorabilia', summary: 'The museum has its own 2021 exhibit; do not visit Alvin Community College expecting the older Nolan Ryan Center collection.', href: '/destination/alvin-historical-museum' },
      ],
      gettingAround: [
        { title: 'Historic core', summary: 'Start at National Oak Park (118 S. Magnolia), where designated parking serves the picnic area and trail. Visit the depot at 200 Depot Centre Boulevard and the museum at 300 W. Sealy as separate stops if walking conditions are unsuitable. City park rules list hours of 6:30 a.m. to 10:30 p.m.; use designated parking and check temporary closures. Museum and depot interior access have separate schedules.', href: 'https://www.alvin.gov/482/Park-Rules' },
        { title: 'Farm and park stops', summary: 'For the farm, navigate to 3601 West Highway 6; for Bob Briscoe Park, use 3625 Briscoe Drive. Neither is part of the downtown depot and museum walking circuit. Check crop status for the farm and city park hours for Briscoe before leaving.' },
      ],
      shoppingEntertainment: [
        { title: 'Farm market and festivals', summary: 'The produce market, Strawberry Festival and fall events have distinct opening schedules; confirm the latest operator calendar.', href: 'https://frobergsfarm.com/about_us/' },
        { title: 'Historic venues', summary: 'The depot is a renovated event venue. Public interior access is not equivalent to museum-style daily opening hours.', href: 'https://www.visitalvin.com/business/alvin-train-depot' },
      ],
    },
    systems: [
      {
        title: 'Why Alvin was first called Morgan',
        summary: 'Railroad employee Alvin Morgan moved a boxcar into service as the settlement’s post office. Residents initially chose Morgan but adopted his first name because another Morgan, Texas already existed. Alvin’s incorporation came in 1893; the earlier settlement and name story should not be misdated to that year.',
        links: [{ label: 'City of Alvin historical account', href: 'https://www.alvin.gov/342/History-of-Alvin' }, { label: 'Texas State Historical Association', href: 'https://www.tshaonline.org/handbook/entries/alvin-tx' }],
      },
      {
        title: '1910 railroad depot and downtown',
        summary: 'The National Register nomination dates construction to March 1910 and public opening to October 25, 1910, citing contemporary newspaper accounts. City visitor information gives 1907; the documented construction and opening chronology is stronger evidence for the surviving building. Listed March 6, 2019, the depot reflects the agricultural and transport economy and retained segregated waiting-room layout of its era. The historic building at 200 Depot Centre Boulevard now hosts events beside National Oak Park; it is not an operating passenger railway depot. The city lists rental inquiries at 281-388-4299.',
        links: [{ label: 'City depot and trail information', href: 'https://www.alvin.gov/Facilities/Facility/Details/Historic-Depot-Centre-and-Tom-Blakeney-J-1' }, { label: 'Visit Alvin depot guide', href: 'https://www.visitalvin.com/business/alvin-train-depot' }, { label: 'National Register nomination', href: 'https://atlas.thc.texas.gov/NR/pdfs/100003467/100003467.pdf' }, { label: 'Texas Historical Commission listing', href: 'https://atlas.thc.texas.gov/Details/2100003467' }],
      },
      {
        title: 'Maury Maverick Bridge: a relocated 1932 truss',
        summary: 'Alvin acquired the decommissioned Maury Maverick Bridge through a state historic-bridge program in 2000. Its approximately 116-foot center span, originally used on County Road 207 over the San Antonio River in Karnes County, was rehabilitated and moved to National Oak Park in 2003, where it crosses Mustang Bayou for pedestrians and cyclists. The city reported replacement decking and railings in 2018; confirm present trail conditions before a visit. Do not confuse the relocated Alvin bridge with the separate historic Brazoria Bridge near the town of Brazoria.',
        links: [{ label: 'National Oak Park official visitor location', href: 'https://www.alvin.gov/Facilities/Facility/Details/National-Oak-Park-8' }, { label: 'City of Alvin adopted comprehensive plan: park history', href: 'https://www.alvin.gov/DocumentCenter/View/358/Comprehensive-Master-Plan-2035-PDF' }, { label: 'City of Alvin: historic pedestrian bridge 2018 improvements', href: 'https://www.alvin.gov/Archive/ViewFile/Item/59' }, { label: '2026 city park improvements identify Sidnor Street parking for bridge access', href: 'https://www.alvin.gov/AgendaCenter/ViewFile/Agenda/_02192026-422' }],
      },
      {
        title: 'Nolan Ryan and the old post office museum',
        summary: 'Alvin Historical Museum’s 2021 Nolan Ryan exhibit honors the pitcher who grew up here. The original Alvin Community College exhibit’s collection moved to Waco in 2016. The museum preserves the 1940 post office and Loren Mozley’s 1942 mural, Emigrants at Nightfall, restored in 2015. Visit Alvin’s Art Trail also includes outdoor murals such as Anat Ronen’s 2022 Stanton’s History Mural at 219 N Taylor Street. The indoor mural requires museum access.',
        links: [{ label: 'Official Alvin Art Trail', href: 'https://www.visitalvin.com/business/alvin-art-trail' }, { label: 'Museum mural history', href: 'https://alvinmuseum.org/tour-18_emigrants-at-nightfall-mural/' }, { label: 'Museum’s official exhibits', href: 'https://alvinmuseum.org/alvin-musuem/' }, { label: 'Texas Defined museum guide', href: '/destination/alvin-historical-museum' }, { label: 'Nolan Ryan profile', href: '/texas-icons/nolan-ryan' }],
      },
      {
        title: 'Froberg’s Farm and Bob Briscoe Park',
        summary: 'Froberg’s Farm connects today’s visitors with Alvin’s agricultural history through seasonal strawberry picking and family events. The farm describes January through late May as the usual strawberry season, with picking subject to crop and weather conditions. Its market operates separately from field access. Bob Briscoe Park provides the city’s inclusive playground, dog park, and disc-golf and walking amenities. These are separate venues with separately verified access rules.',
        links: [{ label: 'Froberg’s official calendar', href: 'https://frobergsfarm.com/' }, { label: 'City park information', href: 'https://www.alvin.gov/Facilities/Facility/Details/Bob-Briscoe-Park-3' }],
      },
      {
        title: 'Schools, utilities and property research',
        summary: 'Alvin’s municipal and Brazoria County identities do not establish an individual property’s school assignment, tax units or utility provider. Research a particular address with the official city and Texas Defined jurisdiction tools.',
        links: [{ label: 'City of Alvin', href: 'https://www.alvin.gov/' }, { label: 'School-district lookup', href: '/find-my-school-district' }, { label: 'Brazoria County guide', href: '/county/brazoria' }],
      },
    ],
  },
  houston: {
    population2020: 2_304_580,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/houstoncitytexas/PST045225',
    populationEstimate: { value: 2_397_315, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Harris County',
      counties: ['Harris County', 'Fort Bend County', 'Montgomery County'],
      note: 'Most full-purpose incorporated Houston addresses are in Harris County; full-purpose city limits also extend into Fort Bend and Montgomery counties. The city maps limited-purpose annexation territory separately from full-purpose city limits and from its extraterritorial jurisdiction (ETJ). An October 2026 comparison of city GIS and Census county polygons found a small Waller County overlap in the limited-purpose layer that still needs legal-boundary review; the ETJ also extends into Waller. Neither an ETJ label nor a limited-purpose GIS overlap alone proves full city services, voting status, tax jurisdiction or residency for a particular address. Verify the exact parcel and annexation record before relying on appraisal, school, election, court or utility boundaries.',
      sourceUrl: 'https://mycity2.houstontx.gov/gisweb02/rest/services/HoustonMap/Administrative_Boundary/MapServer',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Houston_texas_usa_skyline.jpg?width=1600',
      alt: 'Houston skyline viewed across the city',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Houston_texas_usa_skyline.jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Downtown', summary: 'The convention, theater, sports and central-business core, connected to surrounding districts by METRORail and a walkable street grid.' },
      { name: 'Museum District & Hermann Park', summary: 'A dense cultural and family-visitor cluster around major museums, Houston Zoo, Rice University and one of the city’s signature urban parks.' },
      { name: 'Montrose', summary: 'A close-in neighborhood known for restaurants, galleries, historic homes and an independent cultural identity west of downtown.' },
      { name: 'The Heights', summary: 'An older northwest inner-loop district where bungalow neighborhoods, trails and commercial streets create a different pace from downtown.' },
      { name: 'EaDo & East End', summary: 'Stadium access, murals, restaurants, light rail and historic East End neighborhoods make the east side useful for event and culture itineraries.' },
      { name: 'Uptown & the Galleria', summary: 'A major shopping, hotel and employment center west of the Loop with its own traffic and trip-planning logic.' },
      { name: 'Texas Medical Center', summary: 'A major employment and institutional district beside the Museum District whose hospitals, research campuses and transit patterns shape nearby housing and commuting.' },
    ],
    featured: [
      {"eyebrow":"Downtown history","title":"Market Square Park, Houston","summary":"Visit the city’s founding-era civic square, public art and Lauren’s Garden; check current park events.","href":"/destination/houston-market-square-park"},
      { eyebrow: 'Garden & ecology', title: 'Houston Botanic Garden', summary: 'Plan a ticketed visit to plant collections, coastal prairie and wetlands near Sims Bayou; use the operator for current admission and closures.', href: '/destination/houston-botanic-garden' },
      { eyebrow: 'Space & science', title: 'Space Center Houston', summary: 'Plan a visit to the official visitor center for NASA Johnson Space Center and connect the city trip to Houston’s human-spaceflight history.', href: '/destination/space-center-houston' },
      { eyebrow: 'Family', title: 'Houston Zoo', summary: 'Use the dedicated Hermann Park zoo guide for one of the strongest family anchors in the Museum District.', href: '/destination/houston-zoo' },
      { eyebrow: 'Nearby trips', title: 'Explore near Houston', summary: 'Build lake, small-town, state-park and weekend-trip ideas around the Gulf Coast metro.', href: '/explore/near/houston' },
      { eyebrow: 'Moving', title: 'Houston address checklist', summary: 'Compare flood exposure, taxing units, utilities, insurance and commute at the address level before choosing a home.', href: '/article/moving-to-houston-address-checklist' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Museum District + Hermann Park', summary: 'Keep a first day compact by pairing one or two museums with the zoo, park or nearby Rice campus instead of crossing the metro repeatedly.', href: '/destination/houston-zoo' },
        { title: 'Downtown + Buffalo Bayou', summary: 'Use downtown as an urban-history and architecture stop, then add the bayou trail system for outdoor time close to the core.' },
        { title: 'NASA day', summary: 'Treat Space Center Houston as a dedicated half- or full-day anchor because it sits well southeast of central Houston.', href: '/destination/space-center-houston' },
      ],
      stayAreas: [
        { title: 'Downtown', summary: 'Best when conventions, theater, stadium events or METRORail access are the trip anchors.' },
        { title: 'Museum District / Medical Center', summary: 'Useful for museums, Hermann Park, Rice University and medical-center visits with less cross-town driving.' },
        { title: 'Uptown / Galleria', summary: 'Practical for west-side shopping, business travel and access to the Loop, but less convenient for some east-side attractions.' },
      ],
      freeThings: [
        { title: 'Hermann Park', summary: 'Walk the public park, gardens and reflection spaces around the Museum District; individual attractions inside the district may charge admission.' },
        { title: 'Buffalo Bayou Park', summary: 'Use the trails, skyline views and public green space along Buffalo Bayou for a no-ticket urban outing.' },
        { title: 'Discovery Green', summary: 'Downtown public space offers lawns, public art and changing free programming; verify the calendar for event-specific details.' },
      ],
      family: [
        { title: 'Hermann Park + Houston Zoo', summary: 'Keep a family day compact around the park, zoo and nearby museums so children spend more time exploring and less time in Houston traffic.', href: '/destination/houston-zoo' },
        { title: 'Space Center Houston', summary: 'Treat NASA as its own major family outing and allow enough time for exhibits, tram experiences and the drive southeast of the urban core.', href: '/destination/space-center-houston' },
        { title: 'Bayou and discovery parks', summary: 'Mix ticketed attractions with playground, trail and open-space time at Buffalo Bayou Park or Discovery Green, especially in cooler parts of the day.' },
      ],
      gettingAround: [
        { title: 'Use METRORail for the central corridor', summary: 'Downtown, the Museum District, Hermann Park, the Texas Medical Center and other central stops can be easier to connect by rail than by repeatedly parking.' },
        { title: 'Expect to drive across the wider metro', summary: 'Space Center Houston, Uptown and many neighborhood destinations sit well outside the compact rail corridor, so group those stops geographically.' },
        { title: 'Plan around traffic, heat and event parking', summary: 'Houston distances can look short on a map but become slow at rush hour or during major events. Leave buffer time and avoid moving the car for every central stop.' },
      ],
      shoppingEntertainment: [
        { title: 'Uptown / Galleria', summary: 'Use the Galleria area for destination-scale shopping, dining and indoor entertainment, especially when weather makes outdoor plans less appealing.' },
        { title: 'The Heights', summary: 'Pair independent shops, restaurants and neighborhood streets along Heights-area commercial corridors with nearby trails and historic residential blocks.' },
        { title: 'Downtown, EaDo & Montrose', summary: 'Choose the district that matches the evening: sports and concerts downtown/EaDo, or smaller restaurants, galleries and nightlife in Montrose.' },
      ],
    },
    systems: [
      {
        title: 'Water & city utilities',
        summary: 'Houston Public Works operates core municipal infrastructure, including drinking-water and wastewater services. Electricity arrangements can vary by address, so verify the actual service territory and account rather than assuming the city is the electric utility.',
        links: [{ label: 'Houston Public Works', href: 'https://www.houstonpublicworks.org/' }],
      },
      {
        title: 'Public transportation',
        summary: 'METRO is the regional public-transit system serving Houston-area riders through bus, rail, Park & Ride and other mobility services. Use the live agency site for routes, schedules and service changes.',
        links: [{ label: 'METRO', href: 'https://www.ridemetro.org/' }],
      },
      {
        title: 'Airports',
        summary: 'Houston Airports is the City of Houston aviation department. Its system includes George Bush Intercontinental Airport (IAH), William P. Hobby Airport (HOU) and Ellington Airport (EFD).',
        links: [{ label: 'Houston Airports', href: 'https://www.fly2houston.com/' }],
      },
      {
        title: 'Schools',
        summary: 'Houston ISD is a major public-school district serving the city, but a Houston mailing address does not guarantee Houston ISD. Confirm the district for the exact address before making a school or home decision.',
        links: [{ label: 'Houston ISD', href: 'https://www.houstonisd.org/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
  dallas: {
    population2020: 1_304_379,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/dallascitytexas/PST045225',
    populationEstimate: { value: 1_329_491, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Dallas County',
      counties: ['Dallas County', 'Collin County', 'Denton County', 'Kaufman County', 'Rockwall County'],
      note: 'Dallas is primarily in Dallas County, but official city information identifies portions of the municipality in Collin, Denton, Kaufman and Rockwall counties. Address-level county verification matters for elections, appraisal districts, courts, schools and records.',
      sourceUrl: 'https://gis.dallascityhall.com/arcgis/rest/services/Pbw_public/ROWMSReferenceLayers/MapServer/2',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Dallas_Texas_Skyline.jpg?width=1600',
      alt: 'Dallas skyline viewed across the Trinity River corridor',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dallas_Texas_Skyline.jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Downtown & Arts District', summary: 'The civic, museum, performing-arts and office core, with rail access and several major visitor stops within a relatively compact area.' },
      { name: 'Deep Ellum', summary: 'An east-of-downtown music, nightlife and mural district with a long entertainment history and direct rail access.' },
      { name: 'Bishop Arts & Oak Cliff', summary: 'A walkable restaurant, retail and neighborhood destination southwest of downtown with a strong local identity.' },
      { name: 'Uptown', summary: 'A dense residential, dining and hotel district north of downtown that works well for visitors who want an urban base.' },
      { name: 'Design District', summary: 'Galleries, showrooms, restaurants and newer development sit northwest of downtown along the Trinity corridor.' },
      { name: 'Lower Greenville', summary: 'A restaurant, neighborhood and nightlife corridor northeast of downtown that feels distinct from the central business district.' },
    ],
    featured: [
      {"eyebrow":"Arts & architecture","title":"Dallas Arts District","summary":"Compare independently ticketed museums, sculpture, performing arts and public architecture in one downtown district.","href":"/destination/dallas-arts-district"},
      { eyebrow: 'Heritage', title: 'Dallas Black History: Eight Landmark Places', summary: 'Research local Freedmen’s Towns, civil-rights organizing, Deep Ellum, the museum, a school, church and historic neighborhoods.', href: '/dallas-black-history' },
      { eyebrow: 'History', title: 'The Sixth Floor Museum at Dealey Plaza', summary: 'Use the dedicated destination guide to place the Kennedy assassination site within downtown Dallas history.', href: '/destination/sixth-floor-museum-at-dealey-plaza' },
      { eyebrow: 'Family', title: 'Dallas World Aquarium', summary: 'Plan the downtown aquarium-and-rainforest experience as an indoor anchor that can pair with nearby central-city stops.', href: '/destination/dallas-world-aquarium' },
      { eyebrow: 'Seasonal', title: 'State Fair of Texas', summary: 'Use the current State Fair guide for dates, planning, Fair Park context and event-specific details.', href: '/texas-state-fair' },
      { eyebrow: 'Nearby trips', title: 'Explore near Dallas', summary: 'Build small-town, lake, park and weekend-trip ideas around North Texas.', href: '/explore/near/dallas' },
      { eyebrow: 'Moving', title: 'Moving to Dallas–Fort Worth', summary: 'Choose the work corridor first, then compare tolls, local jurisdictions, schools, utilities and housing costs.', href: '/article/moving-to-dallas-fort-worth-guide' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Downtown + Arts District', summary: 'Combine Dealey Plaza with one museum or arts stop and keep the first day geographically tight.', href: '/destination/sixth-floor-museum-at-dealey-plaza' },
        { title: 'Fair Park or White Rock Lake', summary: 'Use a second day for east-side architecture, museums, lake trails or the State Fair when it is in season.', href: '/texas-state-fair' },
        { title: 'Choose one evening district', summary: 'Deep Ellum, Bishop Arts and Lower Greenville are separate destinations; pick one rather than turning dinner into a cross-city driving tour.' },
      ],
      stayAreas: [
        { title: 'Downtown / Arts District', summary: 'Best for central museums, events, rail access and a first visit focused on the urban core.' },
        { title: 'Uptown', summary: 'A restaurant- and hotel-rich base with easy access to downtown and the Katy Trail.' },
        { title: 'Market Center / Design District', summary: 'Useful for business travel, convention access and trips split between central Dallas and North Texas highways.' },
      ],
      freeThings: [
        { title: 'Klyde Warren Park', summary: 'Use the public deck park between downtown and Uptown for lawns, skyline views and changing programming.' },
        { title: 'Dallas Arts District walk', summary: 'Architecture, public space and outdoor art can be explored without buying a museum ticket.' },
        { title: 'White Rock Lake trails', summary: 'The lake and surrounding trail system provide a large public outdoor escape inside the city.' },
      ],
      family: [
        { title: 'Dallas World Aquarium + downtown', summary: 'Use the aquarium as an indoor family anchor, then add one nearby downtown or Arts District stop instead of crossing the city repeatedly.', href: '/destination/dallas-world-aquarium' },
        { title: 'Klyde Warren Park + Arts District', summary: 'Balance museums with outdoor play, food trucks and public space between downtown and Uptown.' },
        { title: 'White Rock Lake or Fair Park', summary: 'Choose one east-side family block for trails, open space, museums or seasonal State Fair activities rather than stacking several distant districts.' },
      ],
      gettingAround: [
        { title: 'DART works best on rail-connected trips', summary: 'Downtown, the Arts District, Uptown connections, Fair Park and airport transfers can fit a transit-first plan when the stops line up with rail or streetcar service.' },
        { title: 'Keep neighborhood evenings local', summary: 'Deep Ellum, Bishop Arts, Lower Greenville and the Design District are separate clusters. Pick one for dinner and entertainment rather than driving between all of them.' },
        { title: 'Use the car strategically', summary: 'A car remains useful for White Rock Lake and many outer neighborhoods, but central parking and event traffic can make rail, streetcar or rideshare simpler for selected trips.' },
      ],
      shoppingEntertainment: [
        { title: 'Bishop Arts', summary: 'A walkable Oak Cliff cluster of independent shops, restaurants and small-scale nightlife that feels different from downtown.' },
        { title: 'Deep Ellum', summary: 'Use Deep Ellum for live music, murals, restaurants and nightlife, with event nights requiring extra parking or rail planning.' },
        { title: 'Uptown & Design District', summary: 'Uptown works well for dining and urban nightlife, while the nearby Design District adds galleries, showrooms and destination restaurants.' },
      ],
    },
    systems: [
      {
        title: 'Water & city utilities',
        summary: 'Dallas Water Utilities provides city and regional water, wastewater, stormwater and flood-control services. Electric service is not a one-size-fits-all city utility arrangement, so verify the provider and service territory for the property itself.',
        links: [{ label: 'Dallas Water Utilities', href: 'https://dallascityhall.com/departments/waterutilities/Pages/default.aspx' }],
      },
      {
        title: 'Public transportation',
        summary: 'Dallas Area Rapid Transit (DART) provides bus, rail, GoLink, streetcar and paratransit services across Dallas and other member cities in North Texas.',
        links: [{ label: 'DART', href: 'https://www.dart.org/' }],
      },
      {
        title: 'Airports',
        summary: 'Dallas Love Field (DAL) is the city airport closest to central Dallas, while Dallas Fort Worth International Airport (DFW) is the region’s major international airport. Check the specific airport before planning ground transportation.',
        links: [{ label: 'Dallas Love Field', href: 'https://www.dallas-lovefield.com/' }, { label: 'DFW International', href: 'https://www.dfwairport.com/' }],
      },
      {
        title: 'Schools',
        summary: 'Dallas ISD is the primary large district associated with Dallas, but school-district boundaries do not simply follow the city line. Verify the district and attendance zone for the exact address.',
        links: [{ label: 'Dallas ISD', href: 'https://www.dallasisd.org/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
  'fort-worth': {
    population2020: 918_915,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/fortworthcitytexas/PST045225',
    populationEstimate: {
      value: 1_028_117,
      year: 2025,
      asOf: 'July 1, 2025',
    },
    jurisdiction: {
      primaryCounty: 'Tarrant County',
      counties: ['Tarrant County', 'Denton County', 'Parker County', 'Johnson County', 'Wise County'],
      note: 'Most of Fort Worth is in Tarrant County, but the incorporated city also extends into Denton, Parker, Johnson and Wise counties. Property taxes, appraisal districts, schools, records and some services therefore depend on the exact address rather than the city name alone.',
      sourceUrl: 'https://www.fortworthtexas.gov/files/assets/public/v/1/city-manager/documents/planning/comprehensive-planning/adopted/25-intergovernmental-cooperation-final-2023.pdf',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Fort_Worth_Stock_Yards_Entrance_Wiki_(1_of_1).jpg?width=1600',
      alt: 'Entrance sign and historic buildings in the Fort Worth Stockyards',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fort_Worth_Stock_Yards_Entrance_Wiki_(1_of_1).jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Fort Worth Stockyards', summary: 'The city’s best-known Western-heritage district, built around livestock history, the cattle-drive tradition, museums, music, rodeo culture and visitor attractions.' },
      { name: 'Downtown & Sundance Square', summary: 'The central business, hotel, theater and dining district, useful as a city-center base between the Stockyards and the Cultural District.' },
      { name: 'Cultural District', summary: 'A museum-rich district anchored by the Kimbell Art Museum, Amon Carter Museum of American Art, Modern Art Museum of Fort Worth and nearby family attractions.' },
      { name: 'Near Southside', summary: 'A close-in district south of downtown known for independent restaurants, creative businesses, neighborhood nightlife and the Magnolia Avenue corridor.' },
      { name: 'TCU, Zoo & Clearfork', summary: 'Southwest Fort Worth combines Texas Christian University, the Fort Worth Zoo, Trinity River access, shopping and residential districts that feel distinct from downtown.' },
      { name: 'West 7th', summary: 'A dense corridor between downtown and the Cultural District where restaurants, nightlife and mixed-use development create a bridge between two major visitor zones.' },
      { name: 'Camp Bowie', summary: 'A long west-side boulevard lined with established neighborhoods, local businesses and historic commercial nodes extending toward Ridglea.' },
      { name: 'Panther Island & Trinity River', summary: 'River trails, event space and long-term redevelopment north of downtown connect the central city to the Trinity’s recreation network.' },
    ],
    featured: [
      {"eyebrow":"Living history","title":"Log Cabin Village","summary":"Visit Fort Worth’s municipal living-history museum: relocated nineteenth-century homes, a gristmill, blacksmith shop and schoolhouse, with admission, accessibility and closure guidance.","href":"/destination/log-cabin-village-fort-worth"},
      { eyebrow: 'Western heritage', title: 'Fort Worth Stockyards', summary: 'Start with the city’s signature cattle, rail and Western-history district, then use the destination guide for current planning details.', href: '/destination/fort-worth-stockyards', image: { src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Fort_Worth_Stock_Yards_Entrance_Wiki_(1_of_1).jpg?width=1200', alt: 'Fort Worth Stockyards entrance and historic district' } },
      { eyebrow: 'Art & architecture', title: 'Kimbell Art Museum', summary: 'Connect the city page directly to one of the Cultural District’s nationally significant museums and architectural landmarks.', href: '/destination/kimbell-art-museum-fort-worth', image: { src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Kimbell_Art_Museum_Fort_Worth_01.jpg?width=1200', alt: 'Kimbell Art Museum in Fort Worth' } },
      { eyebrow: 'Family', title: 'Fort Worth Zoo', summary: 'Use the dedicated zoo guide for a major family attraction south of downtown.', href: '/destination/fort-worth-zoo', image: { src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Museum%20of%20Living%20Art%20Fort%20Worth%20Zoo%2C%20March%202026.jpg?width=1200', alt: 'Fort Worth Zoo habitat complex' } },
      { eyebrow: 'Events & sports', title: 'Dickies Arena', summary: 'Plan around rodeos, concerts, sports and major touring events in the Cultural District.', href: '/sports-venue/dickies-arena', image: { src: '/api/sports-venue-hero?slug=dickies-arena', alt: 'Dickies Arena in Fort Worth' } },
      { eyebrow: 'Nearby trips', title: 'Explore near Fort Worth', summary: 'Continue into lakes, small towns, road trips and other day-trip ideas around the western side of the Metroplex.', href: '/explore/near/fort-worth' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Stockyards + Western heritage', summary: 'Give the Stockyards a dedicated block rather than squeezing it between downtown museums and a night event.', href: '/destination/fort-worth-stockyards' },
        { title: 'Cultural District + zoo or gardens', summary: 'Use a second day for museums, Dickies Arena-area attractions and the zoo without repeatedly crossing downtown.', href: '/destination/kimbell-art-museum-fort-worth' },
        { title: 'Downtown + Trinity', summary: 'Pair Sundance Square and central architecture with river trails or Panther Island for a compact urban-and-outdoor day.' },
      ],
      stayAreas: [
        { title: 'Downtown / Sundance Square', summary: 'Best for a first visit centered on central dining, rail access and easy trips north to the Stockyards or west to museums.' },
        { title: 'Stockyards', summary: 'Best when Western heritage, rodeo, music and nightlife are the primary reasons for the trip.' },
        { title: 'Cultural District / West 7th', summary: 'Useful for museums, Dickies Arena, restaurants and west-side access while staying close to downtown.' },
      ],
      freeThings: [
        { title: 'Fort Worth Water Gardens', summary: 'Explore the free downtown architectural landscape and its three pools; check city construction notices and do not enter the water.', href: '/destination/fort-worth-water-gardens' },
        { title: 'Trinity Trails', summary: 'Walk or bike the public river trail system for skyline, park and neighborhood connections.' },
        { title: 'Sundance Square & downtown walk', summary: 'Use central plazas, architecture and public spaces as a no-ticket orientation to the city center.' },
      ],
      family: [
        { title: 'Fort Worth Zoo day', summary: 'Give the zoo its own substantial block and pair it only with nearby gardens or one Cultural District stop rather than forcing a citywide loop.' },
        { title: 'Stockyards with kids', summary: 'Use the cattle-drive tradition, museums and pedestrian core as the family anchor, then add only age-appropriate rodeo or evening activities.', href: '/destination/fort-worth-stockyards' },
        { title: 'Museums + open space', summary: 'Mix a Cultural District museum with Trinity Park or river-trail time to balance indoor attention spans and outdoor movement.' },
      ],
      gettingAround: [
        { title: 'Treat the Stockyards and Cultural District as separate clusters', summary: 'They are not one walkable visitor zone. Plan each as a dedicated block and avoid unnecessary back-and-forth through downtown.' },
        { title: 'Use rail for selected regional trips', summary: 'TEXRail and Trinity Railway Express can simplify airport or Dallas-area connections, while local buses and rideshare cover only part of a typical visitor itinerary.' },
        { title: 'Expect event-day parking pressure', summary: 'Dickies Arena, Stockyards events and downtown conventions can change traffic patterns quickly. Check the event calendar before choosing where to park or stay.' },
      ],
      shoppingEntertainment: [
        { title: 'Stockyards', summary: 'Western shops, live music, dining and rodeo-oriented entertainment make this the strongest themed visitor district.' },
        { title: 'West 7th', summary: 'Restaurants, bars and entertainment sit between downtown and the Cultural District, making it useful after a museum day.' },
        { title: 'Camp Bowie & Near Southside', summary: 'Use these corridors for independent restaurants, local retail, galleries and neighborhood-scale nightlife beyond the main tourist zones.' },
      ],
    },
    systems: [
      {
        title: 'Water & city utilities',
        summary: 'Fort Worth Water provides water, wastewater and reclaimed-water services in Fort Worth and to surrounding communities. For electricity, verify the service territory and retail arrangement tied to the exact property.',
        links: [{ label: 'Fort Worth Water', href: 'https://www.fortworthtexas.gov/departments/water' }],
      },
      {
        title: 'Public transportation',
        summary: 'Trinity Metro is a regional transportation authority rather than a Fort Worth city department. Its services include buses, TEXRail, on-demand service, paratransit and connections with Trinity Railway Express.',
        links: [{ label: 'Trinity Metro', href: 'https://ridetrinitymetro.org/' }],
      },
      {
        title: 'Airports & regional connections',
        summary: 'Dallas Fort Worth International Airport is the region’s principal international airport and is linked to Fort Worth by TEXRail. Local general-aviation airports serve additional aviation needs.',
        links: [{ label: 'DFW International', href: 'https://www.dfwairport.com/' }, { label: 'Fort Worth aviation', href: 'https://www.fortworthtexas.gov/departments/aviation' }],
      },
      {
        title: 'Schools',
        summary: 'Fort Worth ISD serves a large share of the city, but multiple school districts cross the broader Fort Worth area. Confirm the district for the property address rather than relying on the city name.',
        links: [{ label: 'Fort Worth ISD', href: 'https://www.fwisd.org/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
  austin: {
    population2020: 961_855,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/austincitytexas/PST045225',
    populationEstimate: { value: 1_002_632, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Travis County',
      counties: ['Travis County', 'Williamson County', 'Hays County'],
      note: 'Austin lies primarily in Travis County, with incorporated city limits extending into Williamson and Hays counties. County, school, appraisal and utility boundaries should be verified for the exact address.',
      sourceUrl: 'https://data.austintexas.gov/Locations-and-Maps/Jurisdiction-Austin/3pzb-6mbr/about',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Austin%2C_TX_skyline_2026.jpg?width=1600',
      alt: 'Austin skyline in 2026',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Austin,_TX_skyline_2026.jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Downtown & Capitol', summary: 'The state-government, convention, entertainment and central business core, with the Capitol and several museums within a compact area.' },
      { name: 'South Congress', summary: 'A walkable retail, restaurant and live-music corridor south of Lady Bird Lake with postcard views back toward downtown.' },
      { name: 'East Austin', summary: 'Historic neighborhoods, restaurants, music venues and newer development create one of the city’s most rapidly changing close-in areas.' },
      { name: 'Mueller', summary: 'A mixed-use district on the former airport site with parks, housing, retail and family attractions north of the central core.' },
      { name: 'The Domain & North Burnet', summary: 'A major north-Austin employment, shopping, dining and hotel cluster that operates almost like a second urban center.' },
      { name: 'West Austin & Hill Country edge', summary: 'Lake, greenbelt and limestone-hill landscapes begin to dominate west of the core, changing both recreation and commute patterns.' },
    ],
    featured: [
      {"eyebrow":"Neighborhood culture","title":"South Congress Avenue, Austin","summary":"Walk Austin’s SoCo district with a practical guide to independent shops, roadside history, live music, parking, transit and how to combine the neighborhood with Lady Bird Lake.","href":"/destination/south-congress-avenue-austin"},
      { eyebrow: 'Texas history', title: 'Texas State Capitol', summary: 'Start with the Capitol and nearby state-history corridor for the clearest introduction to Austin’s civic role.', href: '/destination/texas-state-capitol' },
      { eyebrow: 'Architecture', title: 'Texas Governor’s Mansion', summary: 'Compare executive residence architecture with the Capitol; free tours require advance confirmation.', href: '/destination/texas-governors-mansion' },
      { eyebrow: 'Historic hotel', title: 'The Driskill', summary: 'Explore the Romanesque hotel exterior and history; confirm non-guest access with the operator.', href: '/destination/historic-driskill-hotel' },
      { eyebrow: 'Urban wildlife', title: 'Congress Avenue Bridge bats', summary: 'Check seasonal emergence and public viewing options before a Lady Bird Lake evening.', href: '/destination/congress-avenue-bridge-bats' },
      { eyebrow: 'Art', title: 'Blanton Museum of Art', summary: 'Use the UT campus museum as part of a compact Capitol-and-university cultural day.', href: '/destination/blanton-museum-of-art-austin' },
      { eyebrow: 'Nearby trips', title: 'Explore near Austin', summary: 'Continue into swimming holes, state parks, Hill Country towns and day trips.', href: '/explore/near/austin' },
      { eyebrow: 'Moving', title: 'Moving to Austin & Central Texas', summary: 'Compare total monthly cost, municipal limits, utility territories, schools and real commute patterns.', href: '/article/moving-to-austin-guide' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Capitol + UT museum corridor', summary: 'Walk the Capitol, Bullock and Blanton area rather than moving the car between central-city stops.', href: '/destination/texas-state-capitol' },
        { title: 'Lady Bird Lake + South Congress', summary: 'Pair the trail or waterfront with South Congress for a compact outdoor-and-neighborhood half day.' },
        { title: 'Choose one Hill Country extension', summary: 'Use a separate day for a swimming hole, state park or small town instead of squeezing a long regional drive into a downtown itinerary.', href: '/explore/near/austin' },
      ],
      stayAreas: [
        { title: 'Downtown', summary: 'Strong for first-time sightseeing, conferences, nightlife and walking access to the lake and Capitol.' },
        { title: 'South Congress / South Central', summary: 'Good for neighborhood character, restaurants and quick access across the river to downtown.' },
        { title: 'The Domain / North Austin', summary: 'Makes sense when north-side employment, events or suburban access matter more than walking to central attractions.' },
      ],
      freeThings: [
        { title: 'Texas State Capitol grounds', summary: 'Explore the grounds and public civic setting; confirm current tour and building-access procedures before visiting.', href: '/destination/texas-state-capitol' },
        { title: 'Ann and Roy Butler Hike-and-Bike Trail', summary: 'Walk or bike the public Lady Bird Lake trail for skyline and waterfront views.' },
        { title: 'Mount Bonnell overlook', summary: 'A short, steep climb reaches a free historic overlook above Lake Austin; the trail is not ADA accessible.', href: '/destination/mount-bonnell' },
      ],
      family: [
        { title: 'Zilker + Barton Springs area', summary: 'Build a family outdoor day around the park, trail and swimming-area corridor, with heat and water-safety planning in warmer months.' },
        { title: 'Capitol + museum corridor', summary: 'Pair the Texas State Capitol with one nearby museum so history and indoor time share the same central-city block.', href: '/destination/texas-state-capitol' },
        { title: 'Lady Bird Lake + South Congress', summary: 'Use the trail, bridges and neighborhood stops for a flexible family half day without stacking several long drives.' },
      ],
      gettingAround: [
        { title: 'Walk the central clusters', summary: 'Downtown, the Capitol area, Lady Bird Lake and parts of South Congress are easiest when parked once or reached by transit and explored on foot.' },
        { title: 'Use CapMetro where routes match the trip', summary: 'Frequent bus corridors and rail can reduce parking needs for selected central and north-side trips, but they do not replace a car for every Hill Country or outer-neighborhood stop.' },
        { title: 'Expect event and festival disruption', summary: 'Football, festivals and downtown events can materially change parking, street access and travel time. Build the day around the event rather than assuming normal traffic.' },
      ],
      shoppingEntertainment: [
        { title: 'South Congress', summary: 'Boutiques, restaurants, music and street life make this one of the easiest shopping-and-entertainment districts to combine with central sightseeing.' },
        { title: 'Downtown entertainment districts', summary: 'Choose among 2nd Street, Sixth Street and Rainey-area nightlife based on the trip rather than treating downtown as one uniform evening zone.' },
        { title: 'The Domain / North Burnet', summary: 'Use north Austin for destination shopping, restaurants and entertainment when the trip already includes north-side hotels, offices or events.' },
      ],
    },
    systems: [
      {
        title: 'Water & electric utilities',
        summary: 'Austin Water provides municipal water and wastewater services, while Austin Energy is the City of Austin’s electric utility. The utility service boundaries need not follow Austin mailing-city lines; Austin Water offers service-availability letters for individual tracts of land, so confirm the actual address before committing to a property.',
        links: [{ label: 'Austin Water', href: 'https://www.austintexas.gov/water' }, { label: 'Austin Water service availability', href: 'https://www.austintexas.gov/water/programs/service-extension' }, { label: 'Austin Energy', href: 'https://austinenergy.com/' }],
      },
      {
        title: 'Public transportation',
        summary: 'CapMetro operates Austin bus and commuter-rail service. Its Rapid 800 Pleasant Valley and Rapid 837 Expo Center bus corridors reached full frequency on June 7, 2026, improving connections east of I-35. Austin Light Rail is a future project, not an operating service; verify current routes, transfers, airport service and construction impacts with CapMetro’s live trip planner.',
        links: [{ label: 'CapMetro', href: 'https://www.capmetro.org/' }],
      },
      {
        title: 'Airport',
        summary: 'Austin-Bergstrom International Airport (AUS) is Austin’s primary commercial airport. The City of Austin maintains the official airport information and travel notices.',
        links: [{ label: 'Austin-Bergstrom International', href: 'https://www.flyaustin.com/' }],
      },
      {
        title: 'Schools',
        summary: 'Austin ISD is the central city’s major school district, but the Austin area includes several districts and boundaries do not match city or mailing-address lines. Verify the district for the exact address.',
        links: [{ label: 'Austin ISD', href: 'https://www.austinisd.org/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
  'san-antonio': {
    population2020: 1_434_625,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/sanantoniocitytexas/PST045225',
    populationEstimate: { value: 1_548_422, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Bexar County',
      counties: ['Bexar County', 'Comal County', 'Medina County'],
      note: 'San Antonio is primarily in Bexar County, with incorporated portions reaching into Comal and Medina counties. Verify the exact address before relying on county, school, appraisal, election or service boundaries.',
      sourceUrl: 'https://www.sanantonio.gov/GIS/GISData',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/San_Antonio_Skyline_2026.jpg?width=1600',
      alt: 'San Antonio skyline in 2026',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:San_Antonio_Skyline_2026.jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Downtown & River Walk', summary: 'The Alamo, river, convention district, historic plazas and central visitor infrastructure form the city’s most concentrated first-time destination.' },
      { name: 'Pearl & Museum Reach', summary: 'Restaurants, public space and the northern River Walk connect the Pearl area with museums and downtown.' },
      { name: 'King William & Southtown', summary: 'Historic homes, galleries, restaurants and walkable streets sit just south of downtown along the river.' },
      { name: 'Alamo Heights & Broadway', summary: 'Museums, parks, established neighborhoods and the Broadway corridor create a cultural district north of downtown.' },
      { name: 'Mission Reach & Southside', summary: 'The river trail links restored habitat and the Spanish colonial mission landscape south of the urban core.' },
      { name: 'Northwest & Medical Center', summary: 'Major health-care, university and suburban employment districts make northwest San Antonio a practical but car-oriented base.' },
    ],
    featured: [
      {"eyebrow":"Market culture","title":"Historic Market Square, San Antonio","summary":"Explore two indoor markets, independent merchants, plaza traditions and free events; check holiday hours.","href":"/destination/san-antonio-historic-market-square"},
      { eyebrow: 'Free gardens', title: 'Japanese Tea Garden', summary: 'See the former limestone quarry, koi ponds and stone bridges at Brackenridge Park; the lower garden requires stairs.', href: '/destination/san-antonio-japanese-tea-garden' },
      { eyebrow: 'Texas history', title: 'The Alamo', summary: 'Start with the former mission and battle site, then connect it to the wider Spanish colonial mission story.', href: '/destination/the-alamo' },
      { eyebrow: 'Historic itinerary', title: 'Two-day San Antonio heritage route', summary: 'Plan the downtown Spanish plazas, José Antonio Navarro’s home, King William and all four NPS missions with verified access caveats.', href: '/article/historic-san-antonio-heritage-road-trip' },
      { eyebrow: 'World Heritage', title: 'Four NPS missions', summary: 'Compare Concepción, San José, San Juan and Espada, including ranger programs, access conditions and the Indigenous/colonial landscape.', href: '/destination/san-antonio-missions-national-historical-park' },
      { eyebrow: 'Tejano heritage', title: 'Casa Navarro', summary: 'Visit the preserved adobe home of José Antonio Navarro to explore Tejano history beyond the Alamo narrative.', href: '/destination/casa-navarro' },
      { eyebrow: 'City icon', title: 'San Antonio River Walk', summary: 'Use the river corridor to connect downtown, Museum Reach, Pearl and the Mission Reach landscape.', href: '/destination/san-antonio-river-walk' },
      { eyebrow: 'Nearby trips', title: 'Explore near San Antonio', summary: 'Build Hill Country, river, cavern and small-town extensions around the city.', href: '/explore/near/san-antonio' },
      { eyebrow: 'Moving', title: 'Moving to San Antonio', summary: 'Compare Bexar-area commutes, city boundaries, school districts and utility systems before choosing an address.', href: '/article/moving-to-san-antonio-guide' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Alamo + downtown River Walk', summary: 'Start with the historic core and river level on the same day rather than driving between distant attractions.', href: '/destination/the-alamo' },
        { title: 'Pearl + Museum Reach', summary: 'Follow the river north for food, public space and museums without treating Pearl as a separate cross-town trip.', href: '/destination/san-antonio-river-walk' },
        { title: 'Missions day', summary: 'Reserve a separate block for the southern mission corridor and Mission Reach so the World Heritage landscape is not reduced to a quick drive-by.', href: '/destination/san-antonio-missions-national-historical-park' },
      ],
      stayAreas: [
        { title: 'Downtown / River Walk', summary: 'Best for a first leisure visit centered on historic sites, river walks, conventions and central dining.' },
        { title: 'Pearl / Broadway', summary: 'Useful for restaurants, Museum Reach and north-central cultural attractions while staying close to downtown.' },
        { title: 'Northwest / Medical Center', summary: 'Practical for medical, university and north-side trips where highway access matters more than walking tourism.' },
      ],
      freeThings: [
        { title: 'River Walk public paths', summary: 'Walking the public river corridor costs nothing; cruises, attractions and dining are separate purchases.', href: '/destination/san-antonio-river-walk' },
        { title: 'San Antonio Missions landscape', summary: 'The national historical park’s mission grounds and river corridor can anchor a low-cost history day; confirm current NPS access details.', href: '/destination/san-antonio-missions-national-historical-park' },
        { title: 'Historic plazas & Market Square area', summary: 'Explore downtown plazas, public art and the market district without requiring a ticketed attraction.' },
      ],
      family: [
        { title: 'Alamo + River Walk', summary: 'Keep the first family history day compact by pairing the Alamo with the downtown river rather than adding a long cross-city attraction.', href: '/destination/the-alamo' },
        { title: 'Mission corridor', summary: 'Use one or two missions plus Mission Reach as a slower history-and-outdoors day, with water, shade and heat planning for younger visitors.', href: '/destination/san-antonio-missions-national-historical-park' },
        { title: 'Pearl + Museum Reach', summary: 'Combine public space, food, river walking and nearby museums in a single north-of-downtown cluster.', href: '/destination/san-antonio-river-walk' },
      ],
      gettingAround: [
        { title: 'Walk the downtown core', summary: 'The Alamo, central River Walk, convention district and major downtown plazas fit a mostly pedestrian plan once the car is parked.' },
        { title: 'Use VIA for selected city trips', summary: 'VIA bus service can support central and corridor travel, but mission, theme-park and far-north itineraries usually require more deliberate transfer or driving plans.' },
        { title: 'Separate downtown from outer attractions', summary: 'The mission chain, northwest attractions and far-north neighborhoods are not extensions of one walkable visitor zone. Build those as separate blocks.' },
      ],
      shoppingEntertainment: [
        { title: 'Pearl', summary: 'Use Pearl for restaurants, shops, public space and river access in a compact district that can continue naturally into Museum Reach.' },
        { title: 'Market Square', summary: 'Downtown-adjacent shops, food and cultural programming make Market Square a natural companion to the historic core.' },
        { title: 'River Walk evening', summary: 'The central river corridor concentrates dining and entertainment, while quieter Museum Reach and Mission Reach sections provide a different experience.' },
      ],
    },
    systems: [
      {
        title: 'Water, electric & gas utilities',
        summary: 'The City of San Antonio owns its electric and gas utilities through CPS Energy and its water and sewer utilities through San Antonio Water System (SAWS). Verify service availability for the exact address, especially near municipal boundaries.',
        links: [{ label: 'City utility overview', href: 'https://www.sa.gov/Directory/Departments/Finance/About/Divisions/Public-Utilities' }, { label: 'CPS Energy', href: 'https://www.cpsenergy.com/' }, { label: 'SAWS', href: 'https://www.saws.org/' }],
      },
      {
        title: 'Public transportation',
        summary: 'VIA Metropolitan Transit is the regional public-transportation provider for the San Antonio area. Consult VIA directly for current routes, service levels and trip planning.',
        links: [{ label: 'VIA Metropolitan Transit', href: 'https://www.viainfo.net/' }],
      },
      {
        title: 'Airport',
        summary: 'San Antonio International Airport (SAT) is the city’s primary commercial airport. Use the official airport site for airline, parking, terminal and ground-transportation information.',
        links: [{ label: 'San Antonio International', href: 'https://flysanantonio.com/' }],
      },
      {
        title: 'Schools',
        summary: 'San Antonio ISD serves the urban core, but the city and metro contain numerous independent school districts. Always verify the district and attendance zone for the exact address.',
        links: [{ label: 'San Antonio ISD', href: 'https://schools.saisd.net/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
  'el-paso': {
    population2020: 678_815,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/elpasocitytexas/PST045225',
    populationEstimate: { value: 683_012, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'El Paso County',
      counties: ['El Paso County'],
      note: 'El Paso is an El Paso County municipality. City, school, utility and special-district boundaries still differ, so use the exact address for local-service and property decisions.',
      sourceUrl: 'https://gis.elpasotexas.gov/accela/rest/services/311/CityLimits/FeatureServer/0',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/El_Paso_skyline.jpg?width=1600',
      alt: 'El Paso skyline beneath the Franklin Mountains',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:El_Paso_skyline.jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Downtown', summary: 'Historic architecture, civic spaces, museums and the border-city commercial core sit beneath the Franklin Mountains.' },
      { name: 'Segundo Barrio & Chihuahuita', summary: 'Historic border neighborhoods south of downtown preserve layers of Mexican American, immigration and railroad history.' },
      { name: 'UTEP & Kern Place', summary: 'The university, restaurants and west-central neighborhoods sit between downtown and the mountain foothills.' },
      { name: 'Northeast & Fort Bliss', summary: 'Military activity and residential districts north and east of the mountains shape a large share of daily travel.' },
      { name: 'East Side', summary: 'Fast-growing residential, retail and employment corridors stretch east from central El Paso toward the county line.' },
      { name: 'Upper Valley', summary: 'The Rio Grande, irrigated land and lower-density neighborhoods give northwest El Paso a different landscape from the desert east side.' },
    ],
    featured: [
      {"eyebrow":"Mountain viewpoint","title":"Scenic Drive, El Paso","summary":"Plan El Paso’s mountain-side Scenic Drive and Murchison Park overlook: views of two cities, road access, Sunday car-free periods, weather and safe viewpoint planning.","href":"/destination/el-paso-scenic-drive"},
      { eyebrow: 'Outdoors', title: 'Franklin Mountains State Park', summary: 'Use the mountain park to understand the geography that physically divides and defines El Paso.', href: '/destination/franklin-mountains-state-park' },
      { eyebrow: 'Living Tigua history', title: 'Ysleta del Sur Pueblo Cultural Center Museum', summary: 'Visit the Pueblo-operated museum for Tigua history and culture before following the nearby Mission Trail; check museum hours and public programs directly.', href: '/destination/ysleta-del-sur-pueblo-cultural-center-museum-el-paso' },
      { eyebrow: 'Historic hotel', title: 'Hotel Paso del Norte', summary: 'Explore Trost’s 1912 hotel, stained-glass dome, National Register history, restored interiors and today’s downtown lodging choices.', href: '/destination/hotel-paso-del-norte' },
      { eyebrow: 'Nearby trips', title: 'Explore near El Paso', summary: 'Build desert, mountain, history and weekend-trip ideas around Far West Texas.', href: '/explore/near/el-paso' },
      { eyebrow: 'Road trips', title: 'Road trips from El Paso', summary: 'Build longer Far West Texas drives around desert scenery, mountain corridors, historic stops and realistic distances from El Paso.', href: '/explore/near/el-paso/road-trips' },
      { eyebrow: 'Moving', title: 'Moving to El Paso', summary: 'Compare mountain crossings, military access, desert utilities and address-level local systems before choosing a home.', href: '/article/moving-to-el-paso-guide' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Downtown + border history', summary: 'Start with downtown museums and historic streets to understand the city before driving to the mountain or outer neighborhoods.' },
        { title: 'Franklin Mountains', summary: 'Give the state park and mountain overlooks their own weather-aware block rather than treating them as a roadside photo stop.', href: '/destination/franklin-mountains-state-park' },
        { title: 'West Side or Mission Valley extension', summary: 'Choose one corridor for a second day; the mountain makes cross-city driving more consequential than the map first suggests.' },
      ],
      stayAreas: [
        { title: 'Downtown', summary: 'Best for museums, historic architecture and a walkable introduction to the city center.' },
        { title: 'West Side / UTEP', summary: 'Useful for university visits, mountain access and west-side restaurants while remaining close to downtown.' },
        { title: 'East Side / airport corridor', summary: 'Practical for highway access, airport trips and east-side business or family travel.' },
      ],
      freeThings: [
        { title: 'Scenic Drive overlook', summary: 'Use the public overlook for a broad view of El Paso, the Rio Grande valley and Ciudad Juárez; check road access before departure.' },
        { title: 'Downtown public art & architecture', summary: 'Walk central streets and plazas for murals, historic buildings and civic spaces without a ticket.' },
        { title: 'UTEP campus architecture', summary: 'The university’s distinctive Bhutanese-influenced architecture creates a free self-guided walking stop when campus access permits.' },
      ],
      family: [
        { title: 'El Paso Zoo + central museums', summary: 'Use one major family attraction and one nearby indoor stop to avoid spending the day crossing the mountain from side to side.' },
        { title: 'Franklin Mountains', summary: 'Choose age-appropriate trails or overlooks and plan around heat, wind, elevation and water needs.', href: '/destination/franklin-mountains-state-park' },
        { title: 'Downtown + streetcar', summary: 'Pair public art, historic architecture and a streetcar ride for a lower-driving family introduction to the city center.' },
      ],
      gettingAround: [
        { title: 'The mountain shapes every cross-city trip', summary: 'Franklin Mountains divide the urban area, so west-side, northeast and east-side stops can require longer drives than straight-line distance suggests.' },
        { title: 'Use the streetcar downtown when it fits', summary: 'The El Paso Streetcar can connect downtown, UTEP and nearby central districts without repeated parking.' },
        { title: 'Drive for mountain and outer-corridor days', summary: 'Franklin Mountains access, Mission Valley and many east-side destinations are easier to treat as separate driving blocks.' },
      ],
      shoppingEntertainment: [
        { title: 'Downtown', summary: 'Historic streets, museums, theaters, public art and restaurants make downtown the strongest all-purpose evening cluster.' },
        { title: 'Kern Place / Cincinnati corridor', summary: 'Use the UTEP-adjacent area for restaurants, bars and a younger nightlife scene close to west-side hotels.' },
        { title: 'East Side retail', summary: 'Major shopping centers and newer dining clusters on the east side are most practical when the day is already focused east of the mountains.' },
      ],
    },
    systems: [
      {
        title: 'Water & city utilities',
        summary: 'El Paso Water is a municipally owned water utility serving the city. Electric and other utility arrangements still need to be verified for the exact address rather than inferred from the city name.',
        links: [{ label: 'El Paso Water', href: 'https://www.epwater.org/' }],
      },
      {
        title: 'Public transportation',
        summary: 'Sun Metro is El Paso’s public-transit system. Use its live trip-planning, route and alert tools for current service rather than relying on static schedules in a city guide.',
        links: [{ label: 'Sun Metro', href: 'https://sunmetro.net/' }],
      },
      {
        title: 'Airport',
        summary: 'El Paso International Airport (ELP) is the city’s primary commercial airport and a regional gateway for West Texas, southern New Mexico and northern Mexico.',
        links: [{ label: 'El Paso International', href: 'https://www.elpasointernationalairport.com/' }],
      },
      {
        title: 'Schools',
        summary: 'El Paso ISD is a major district serving the city and Fort Bliss area, but El Paso includes multiple school-district jurisdictions. Verify the district for the exact address.',
        links: [{ label: 'El Paso ISD', href: 'https://www.episd.org/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
  arlington: {
    population2020: 394_266,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/arlingtoncitytexas/PST045225',
    populationEstimate: { value: 402_134, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Tarrant County',
      counties: ['Tarrant County'],
      note: 'Arlington is in Tarrant County. School districts, utilities and special districts still have their own boundaries, so city residency does not replace address-level verification.',
      sourceUrl: 'https://gis2.arlingtontx.gov/agsext2/rest/services/OpenData/OD_PoliticalBoundary/MapServer/1',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Arlington_Texas_Entertainment_District.jpg?width=1600',
      alt: 'Arlington entertainment district in Texas',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Arlington_Texas_Entertainment_District.jpg',
      credit: 'City of Arlington via Wikimedia Commons',
    },
    districts: [
      { name: 'Entertainment District', summary: 'AT&T Stadium, Globe Life Field, Texas Live! and major attractions create a high-traffic visitor district with event-driven planning needs.' },
      { name: 'Downtown & UTA', summary: 'The civic core and University of Texas at Arlington bring restaurants, arts, college activity and a more walkable local center.' },
      { name: 'North Arlington', summary: 'Mature neighborhoods, parks and easy access to the entertainment district define the northern part of the city.' },
      { name: 'South Arlington', summary: 'Large residential areas, retail corridors and highway access make the south side important for everyday living rather than stadium tourism.' },
      { name: 'Viridian & River Legacy', summary: 'Master-planned neighborhoods and the Trinity River greenbelt connect northeast Arlington with trails and nature-oriented recreation.' },
    ],
    featured: [
      { eyebrow: 'NFL & events', title: 'AT&T Stadium', summary: 'Plan parking, event-day timing and the wider Arlington entertainment district around the Cowboys’ home venue.', href: '/sports-venue/att-stadium' },
      { eyebrow: 'Baseball', title: 'Globe Life Field', summary: 'Use the Rangers ballpark guide for event planning and nearby entertainment-district context.', href: '/sports-venue/globe-life-field' },
      { eyebrow: 'DFW trips', title: 'Explore near Fort Worth', summary: 'Use the western Metroplex hub for lakes, towns, parks and side trips that pair naturally with Arlington.', href: '/explore/near/fort-worth' },
      { eyebrow: 'Moving', title: 'Moving to Texas', summary: 'Use the statewide moving tools, then verify Arlington-specific schools, utilities, property taxes and commute corridors.', href: '/moving-to-texas' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Build around the event calendar', summary: 'Stadium and theme-park traffic can dominate the area, so choose the main event first and add nearby stops rather than crossing DFW repeatedly.', href: '/sports-venue/att-stadium' },
        { title: 'Pair the two stadiums', summary: 'AT&T Stadium and Globe Life Field sit in the same entertainment district, making them easier to combine than most major DFW venues.', href: '/sports-venue/globe-life-field' },
        { title: 'Add River Legacy for contrast', summary: 'Use park and Trinity River time when the trip needs a quieter outdoor block away from event crowds.' },
      ],
      stayAreas: [
        { title: 'Entertainment District', summary: 'Best for games, concerts and attractions when minimizing event-day driving is the priority.' },
        { title: 'Downtown / UTA', summary: 'Useful for university trips, local restaurants and a more civic/neighborhood-focused Arlington stay.' },
        { title: 'I-20 / South Arlington', summary: 'Practical for road trips and trips split between Arlington, Fort Worth and southern Metroplex destinations.' },
      ],
      freeThings: [
        { title: 'River Legacy Parks', summary: 'Use the Trinity River greenbelt, trails and public park space for a no-ticket outdoor outing.' },
        { title: 'Downtown public art walk', summary: 'Explore civic spaces, murals and the UTA-area streets without buying an attraction ticket.' },
        { title: 'Entertainment District exterior walk', summary: 'On non-event days, the public streetscape around the stadiums offers architecture and photo stops; respect event-day access controls.' },
      ],
      family: [
        { title: 'Theme-park or stadium day', summary: 'Choose the primary ticketed attraction first and build the rest of the day around its opening time, parking plan and energy demands.' },
        { title: 'River Legacy Parks', summary: 'Use the park and Trinity River greenbelt for trails, nature and a lower-cost family break away from event crowds.' },
        { title: 'Downtown / UTA', summary: 'Mix a civic or university-area stop with local dining when the family trip needs a quieter half day outside the Entertainment District.' },
      ],
      gettingAround: [
        { title: 'Plan the last mile before an event', summary: 'Arlington’s stadium and theme-park district requires a deliberate driving, rideshare or local on-demand plan; do not assume regional rail will drop you at the venue.' },
        { title: 'Treat the Entertainment District as one parking decision', summary: 'AT&T Stadium, Globe Life Field and nearby attractions sit close together, but event controls can make moving the car between them inefficient.' },
        { title: 'Leave Metroplex transfer time', summary: 'Dallas, Fort Worth and DFW Airport may look close on a regional map, but freeway congestion and event traffic can materially change arrival times.' },
      ],
      shoppingEntertainment: [
        { title: 'Entertainment District', summary: 'Stadiums, theme parks, concerts and event-oriented restaurants make this the city’s dominant visitor entertainment cluster.' },
        { title: 'Downtown Arlington', summary: 'Use downtown for smaller venues, local restaurants, public art and UTA-area activity beyond the stadium corridor.' },
        { title: 'Arlington Highlands / south Arlington', summary: 'A separate retail, dining and movie-entertainment cluster that works best when the trip already uses I-20 or south Arlington hotels.' },
      ],
    },
    systems: [
      {
        title: 'Water & city utilities',
        summary: 'Arlington Water Utilities manages municipal water and sewer accounts. Electric service and other utility territories should be verified for the property itself, especially in the wider Metroplex.',
        links: [{ label: 'Arlington Water Utilities', href: 'https://waterbilling.arlingtontx.gov/' }],
      },
      {
        title: 'Public transportation',
        summary: 'Arlington On-Demand operates shared rides through the Arlington Transportation app, not a conventional fixed-route city bus network. The service connects Arlington with CentrePort TRE Station and the Eastchase area in Fort Worth for regional transfers; the city lists Monday–Saturday service, with no regular Sunday rides. Verify the service area, current hours, fares and pickup location directly before planning a trip.',
        links: [{ label: 'Arlington On-Demand', href: 'https://www.arlingtontx.gov/City-Services/Transportation-Streets-Traffic/Arlington-On-Demand' }],
      },
      {
        title: 'Airports & regional connections',
        summary: 'Dallas Fort Worth International Airport is the principal commercial airport for the Mid-Cities area. Arlington’s transportation planning also connects into regional rail and transit through nearby transfer points.',
        links: [{ label: 'DFW International', href: 'https://www.dfwairport.com/' }, { label: 'Arlington Transportation', href: 'https://www.arlingtontx.gov/Government/Departments/Department-Directory/Transportation' }],
      },
      {
        title: 'Schools',
        summary: 'Arlington ISD is the city’s major school district, but district and municipal boundaries are not identical. Verify the serving district and attendance zone for the exact address.',
        links: [{ label: 'Arlington ISD', href: 'https://www.aisd.net/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
  hurst: {
    population2020: 40_413,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/hurstcitytexas/PST045225',
    populationEstimate: { value: 38_974, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Tarrant County',
      counties: ['Tarrant County'],
      note: 'Hurst is in Tarrant County. School-district, utility and service boundaries still need to be checked at the exact address, especially in the tightly connected Mid-Cities area.',
      sourceUrl: 'https://mms.hursttx.gov/arcgis/rest/services/EnerGov_Basemap/MapServer/2',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Cityhallathurst.jpg?width=1600',
      alt: 'Hurst City Hall in Hurst, Texas',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cityhallathurst.jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Hurst Town Center', summary: 'City Hall, library and civic facilities form the municipal center and a useful orientation point for the community.' },
      { name: 'Bell Station & Loop 820', summary: 'Regional rail and highway access make the western side of Hurst especially useful for Metroplex commuters and visitors.' },
      { name: 'North East Mall & SH 121', summary: 'Retail and major-road access shape the northeast side and connect Hurst directly to the broader Mid-Cities corridor.' },
      { name: 'Chisholm Park & north Hurst', summary: 'Parks, schools and established residential neighborhoods give the northern part of Hurst a family-recreation focus.' },
      { name: 'Mid-Cities corridor', summary: 'Hurst blends directly into Bedford, Euless and neighboring communities, so many practical trips work at a multi-city scale even when local services remain separate.' },
    ],
    featured: [
      { eyebrow: 'Indoor activity', title: 'WhirlyBall Hurst', summary: 'Use the dedicated guide for the unusual bumper-car team sport and indoor family/group activity.', href: '/destination/whirlyball-hurst' },
      { eyebrow: 'Nearby trips', title: 'Explore near Fort Worth', summary: 'Build western Metroplex day trips, lakes, towns and attractions around a Hurst base.', href: '/explore/near/fort-worth' },
      { eyebrow: 'Moving', title: 'Moving to Texas', summary: 'Use statewide relocation tools, then confirm Hurst-specific school, utility, tax and commute details by address.', href: '/moving-to-texas' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Use Hurst as a Mid-Cities base', summary: 'The city is compact; its value is easy access to Fort Worth, Arlington, DFW Airport and neighboring Mid-Cities rather than a long checklist of tourist landmarks.' },
        { title: 'Add one local activity', summary: 'Pair a Metroplex day with WhirlyBall, Chisholm Park or another Hurst stop so the city is more than a hotel or highway exit.', href: '/destination/whirlyball-hurst' },
        { title: 'Use rail when it fits', summary: 'Bell Station can simplify selected regional trips; check live TRE schedules before building the day around rail.' },
      ],
      stayAreas: [
        { title: 'Loop 820 / Bell area', summary: 'Useful for Fort Worth access and regional rail connections.' },
        { title: 'SH 121 / North East Mall area', summary: 'Practical for DFW Airport, Grapevine and Mid-Cities driving.' },
        { title: 'Central Hurst', summary: 'A quieter residential/civic base when local family visits matter more than immediate highway access.' },
      ],
      freeThings: [
        { title: 'Chisholm Park', summary: 'Use the city’s largest park for trails, playgrounds, open space and the fishing pond.' },
        { title: 'Hurst public parks', summary: 'The municipal park system gives families several no-ticket recreation options; check city rules for specific facilities.' },
        { title: 'Bell Station rail-watching / orientation', summary: 'The station area is a useful public orientation point for understanding Hurst’s place on the regional rail corridor; fares apply to train rides.' },
      ],
      family: [
        { title: 'WhirlyBall Hurst', summary: 'Use the dedicated guide for an indoor family or group activity that works well as a Mid-Cities add-on.', href: '/destination/whirlyball-hurst' },
        { title: 'Chisholm Park', summary: 'Build in playground, trail and open-space time when a regional Dallas–Fort Worth trip needs a simple local reset.' },
        { title: 'Short local day + regional attraction', summary: 'Hurst is compact, so families can pair one Hurst stop with Fort Worth, Arlington or Grapevine without needing a full tourist checklist in the city.' },
      ],
      gettingAround: [
        { title: 'Use Hurst as a regional base', summary: 'Loop 820 and SH 121 make driving to Fort Worth, Arlington and DFW Airport practical, but peak traffic can erase the apparent advantage of a central location.' },
        { title: 'Bell Station can replace selected car trips', summary: 'Trinity Railway Express provides a useful regional rail option for trips aligned with its corridor; check the current schedule before depending on it.' },
        { title: 'Local errands are still car-oriented', summary: 'Most Hurst shopping, parks and family visits are easier by car, so choose a hotel area that matches the highway or regional destination you will use most.' },
      ],
      shoppingEntertainment: [
        { title: 'North East Mall area', summary: 'The city’s largest retail cluster combines shopping, dining and indoor entertainment close to SH 121.' },
        { title: 'WhirlyBall + Mid-Cities evening', summary: 'Use WhirlyBall as the activity anchor, then choose dining in Hurst or neighboring Mid-Cities rather than adding a long Metroplex drive.', href: '/destination/whirlyball-hurst' },
        { title: 'Hurst Town Center / local corridors', summary: 'Smaller retail and restaurant clusters offer a more practical neighborhood option for visitors staying locally.' },
      ],
    },
    systems: [
      {
        title: 'Water & city services',
        summary: 'City of Hurst Public Works operates local drinking-water distribution and wastewater collection, while Utility Billing manages city customer accounts. Fort Worth Water separately lists Hurst as a wholesale drinking-water and wastewater customer; that upstream supply contract does not establish which provider serves a particular address. Verify the property and electric service separately.',
        links: [{ label: 'Hurst water & sewer', href: 'https://www.hursttx.gov/residents/city-services/water-and-sewer' }, { label: 'Fort Worth wholesale water customers', href: 'https://www.fortworthtexas.gov/departments/water/wholesale' }],
      },
      {
        title: 'Regional rail & airport access',
        summary: 'Bell Station on the Trinity Railway Express is in Hurst and provides regional rail connections across the Dallas-Fort Worth corridor. DFW International is the principal commercial airport for the Mid-Cities area; check live rail and airport information before travel.',
        links: [{ label: 'Trinity Metro stations', href: 'https://ridetrinitymetro.org/stations/' }, { label: 'DFW International', href: 'https://www.dfwairport.com/' }],
      },
      {
        title: 'Schools',
        summary: 'Hurst-Euless-Bedford ISD serves much of Hurst, while Birdville ISD also serves part of the city. School-district and attendance boundaries do not simply follow municipal lines, so verify the district for the exact address.',
        links: [{ label: 'HEB ISD', href: 'https://www.hebisd.edu/' }, { label: 'Birdville ISD', href: 'https://www.birdvilleschools.net/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
      {
        title: 'Parks & recreation',
        summary: 'Hurst Parks & Recreation manages the city park system, recreation programs, aquatics and athletic facilities. Chisholm Park is the city’s largest park and includes trails, playgrounds, a fishing pond, athletic fields and other family recreation.',
        links: [{ label: 'Hurst Parks & Recreation', href: 'https://www.hursttx.gov/about-us/departments/parks-recreation' }, { label: 'Chisholm Park', href: 'https://www.hursttx.gov/Home/Components/FacilityDirectory/FacilityDirectory/32/' }],
      },
      {
        title: 'Local trip planning',
        summary: 'Use Hurst as a Mid-Cities base for indoor family recreation and broader Tarrant County travel. TexasDefined connects the city directly to WhirlyBall Hurst, the county guide and nearby DFW attractions instead of treating every Metroplex stop as either Dallas or Fort Worth.',
        links: [{ label: 'WhirlyBall Hurst guide', href: '/destination/whirlyball-hurst' }, { label: 'Tarrant County guide', href: '/county/tarrant' }, { label: 'Texas Sports', href: '/sports' }],
      },
    ],
  },
  'del-rio': {
    population2020: 34_673,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/delriocitytexas/PST045225',
    populationEstimate: { value: 34_496, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Val Verde County',
      counties: ['Val Verde County'],
      note: 'Del Rio is the Val Verde County seat and lies across the Rio Grande from Ciudad Acuña, Mexico. A Del Rio mailing address is not enough to decide whether a parcel is within incorporated city limits, a particular school attendance zone or a city utility service area. Verify those boundaries and any border-crossing requirements against the actual address and current government information.',
      sourceUrl: 'https://www.cityofdelrio.com/',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Brown_Plaza.jpg?width=1600',
      alt: 'Brown Plaza historic public square in Del Rio, Texas',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Brown_Plaza.jpg',
      credit: 'JherreraCODR · CC BY-SA 4.0 · Wikimedia Commons',
    },
    districts: [
      { name: 'Downtown and historic South Main', summary: 'City Hall at 109 West Broadway, community institutions and the Whitehead Memorial Museum at 1308 South Main make this the most practical cultural and history district to explore without driving out toward the lake.' },
      { name: 'San Felipe Creek and San Felipe neighborhood', summary: 'Spring-fed San Felipe Creek passes through the city. Local parks and creek corridors offer a different experience from the large Amistad reservoir; use posted city rules, water advisories and designated public access points rather than assuming every bank is a swimming area.' },
      { name: 'US 90 west and Amistad approach', summary: 'The highway west leads to the National Park Service visitor center at 10477 Highway 90 West and then different reservoir access points. The lake is not a single downtown waterfront, and boat ramps can be affected by changing water levels.' },
      { name: 'US 90 and US 277 connections', summary: 'US 90 connects Del Rio toward San Antonio and west toward the Pecos crossing, while US 277 carries north–south regional travel. Distances, travel times and services between towns deserve more planning than they do in a large metro.' },
      { name: 'Laughlin Air Force Base area', summary: 'The base is a major local aviation employer southeast of the city, but an active military installation is not an ordinary public tourist attraction. Visitor access is controlled and should be confirmed with the installation.' },
    ],
    featured: [
      { eyebrow: 'Reservoir & archaeology', title: 'Amistad National Recreation Area', summary: 'Plan from the National Park Service visitor center and check current lake levels, access-point closures, boating permits and separate camping requirements before choosing a shore or ramp.', href: '/destination/amistad-national-recreation-area' },
      { eyebrow: 'Borderlands history', title: 'Whitehead Memorial Museum', summary: 'Visit the outdoor museum campus at 1308 South Main for Del Rio and Val Verde history; check admission, weather closures and the museum’s one-way approach to South Main.', href: '/destination/whitehead-memorial-museum-del-rio' },
      { eyebrow: 'River communities', title: 'Val Verde County', summary: 'Put Del Rio in the larger county context, including Amistad, the Devils River watershed and borderland roads; the city and county are not interchangeable jurisdictions.', href: '/county/val-verde' },
      { eyebrow: 'Historic region', title: 'Lower Pecos and San Felipe settlements', summary: 'Pair local museum history with the National Park Service’s Lower Pecos cultural interpretation; early river and spring settlement predates the modern border city.', href: '/county/val-verde#the-lower-pecos-holds-one-of-texas-s-deepest-human-records' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Start in downtown Del Rio', summary: 'Use City Hall and the Main Street district to get oriented, then visit the Whitehead Memorial Museum for an account of Val Verde County’s borderlands, community and early trade. A museum visit is best planned during staffed hours, not as an unannounced evening stop.', href: '/destination/whitehead-memorial-museum-del-rio' },
        { title: 'Give Amistad a separate outing', summary: 'The National Park Service visitor center is west of Del Rio at 10477 US 90. Start there to select a suitable boat launch, overlook or short stop; water levels and facilities are variable and the reservoir is spread across multiple sites.', href: '/destination/amistad-national-recreation-area' },
        { title: 'See the spring-fed city side', summary: 'Walk an officially accessible San Felipe Creek park segment during cooler hours. The spring ecosystem and local creek parks are not the same as Amistad’s open-water boat ramps, and individual recreation rules vary.' },
        { title: 'Build the itinerary around your reason for visiting', summary: 'A history-focused visit can stay mostly downtown; a fishing or boating trip should start with NPS current conditions and the correct launch; a family or military visit may need more time across the east side of town.' },
      ],
      stayAreas: [
        { title: 'Downtown and South Main', summary: 'Practical for museum, civic and heritage stops; verify parking and operating times, particularly at the Whitehead Museum campus.' },
        { title: 'US 90 west', summary: 'Better aligned with the NPS visitor center and lake access routes than the historic downtown streets, but check which ramp or day-use point you actually need.' },
        { title: 'Near major US 90 / US 277 connections', summary: 'Useful when a stay involves regional driving, Laughlin AFB appointments or quick departure, though individual hotels and neighborhoods have different road access.' },
      ],
      freeThings: [
        { title: 'Public San Felipe Creek corridors', summary: 'Enjoy a designated public creekside park or walking area while observing the city’s park rules and any posted water-access restrictions. Do not assume a creek swimming hole is supervised or always open.' },
        { title: 'Downtown architecture', summary: 'A self-guided walk around the civic and Main Street streetscapes costs no admission; historic museums and private attractions may charge their own fees.' },
        { title: 'National Park Service orientation', summary: 'Amistad National Recreation Area does not charge a general entrance fee, and the visitor center has maps and exhibits. Motorboat-use passes, camping and special activities may cost extra.', href: '/destination/amistad-national-recreation-area' },
      ],
      family: [
        { title: 'Whitehead Memorial Museum', summary: 'The museum uses historic buildings and grounds rather than one indoor gallery. Check the museum’s admission schedule, summer heat and any special-event closure before taking children.', href: '/destination/whitehead-memorial-museum-del-rio' },
        { title: 'Amistad visitor center', summary: 'Use the NPS orientation displays, ranger advice and Junior Ranger resources before choosing a family-accessible lakeshore area. Check water levels and swimming conditions separately.', href: '/destination/amistad-national-recreation-area' },
        { title: 'Municipal parks', summary: 'Pick a maintained Del Rio public park for a low-key outing and follow posted operating hours; the municipal parks department publishes local recreation and pool information.' },
      ],
      gettingAround: [
        { title: 'Expect to drive between the city and lake', summary: 'The Amistad NPS visitor center is around ten miles west of Del Rio’s center; individual boat launches and picnic spots are farther apart. Do not rely on a single map pin to represent the recreation area.' },
        { title: 'Use Del Rio city transportation when eligible and practical', summary: 'The city operates a fixed-route bus service and advance-booked curb-to-curb transport within Val Verde County. Check updated schedules, eligibility and reservations at the city department; it is not a substitute for visiting remote lake access roads.' },
        { title: 'Verify the Del Rio airport’s airline status', summary: 'Del Rio International Airport is city-managed, but the nearby Laughlin AFB installation’s current guidance says ordinary scheduled commercial airline service is not available. Confirm current options rather than assuming a terminal listing means bookable passenger flights.' },
        { title: 'Allow for long borderland distances', summary: 'US 90 and US 277 connect this area, but fuel, cellular coverage, lake conditions and weather become more important when heading west or north. Carry maps and water when the trip leaves the city.' },
      ],
      shoppingEntertainment: [
        { title: 'Historic downtown', summary: 'Look for local food, civic arts and downtown businesses rather than treating the US 90 retail strip as the whole city. Consult City Main Street listings for current business openings.' },
        { title: 'Cultural institutions', summary: 'The city lists the Council for the Arts, Casa de la Cultura and local theater alongside the Whitehead Museum. Check each operator’s current program instead of inventing a year-round festival calendar.' },
        { title: 'Museum and history afternoon', summary: 'Schedule Whitehead Memorial Museum before closing and leave an outdoor walking window for South Main. Its exhibit campus has an entry charge rather than free general admission.', href: '/destination/whitehead-memorial-museum-del-rio' },
      ],
    },
    systems: [
      {
        title: 'City government and jurisdiction',
        summary: 'Del Rio City Hall is at 109 West Broadway. Municipal water, sewer, city parks and streets differ from services provided by Val Verde County or agencies at the international border. Before relying on taxes, utility service or school assignment, confirm the exact address and city limits.',
        links: [{ label: 'City of Del Rio', href: 'https://www.cityofdelrio.com/' }, { label: 'City visitor resources', href: 'https://www.cityofdelrio.com/community/visiting' }, { label: 'Val Verde County guide', href: '/county/val-verde' }],
      },
      {
        title: 'Water, gas and wastewater',
        summary: 'Del Rio’s municipal Utility Billing department handles city water, sewer and gas billing and account setup; it publishes different service rates and tools for locations inside and outside city limits. Do not confuse those city water and gas accounts with a separate electric provider or assume every property is in the municipal service area.',
        links: [{ label: 'City utility billing, official rates and new accounts', href: 'https://www.cityofdelrio.com/government/departments/utility-billing' }, { label: 'Utility operations and water-conservation notices', href: 'https://www.cityofdelrio.com/government/departments/utilities-department' }],
      },
      {
        title: 'Public transportation',
        summary: 'The City of Del Rio Transportation Program operates within Val Verde County. The city describes fixed-route stops around medical, civic and retail destinations plus curb-to-curb demand-response trips scheduled in advance; fare and operating details differ by program. Call 830-774-8690 or check the city timetable before relying on a route or medical trip.',
        links: [{ label: 'Del Rio Transportation Department', href: 'https://www.cityofdelrio.com/government/departments/transportation' }, { label: 'TxDOT Texas transit agency register', href: 'https://www.txdot.gov/discover/texas-transit-agencies.html' }],
      },
      {
        title: 'Schools and enrollment',
        summary: 'San Felipe–Del Rio CISD is the main local public-school district; the Texas Education Agency reports district ID 233901 and publishes current performance and enrollment. A Del Rio mailing address does not prove a particular school attendance boundary. Verify your address with the district before a move.',
        links: [{ label: 'San Felipe–Del Rio CISD', href: 'https://www.sfdr-cisd.org/' }, { label: 'Texas Education Agency district profile', href: 'https://txschools.gov/?id=233901&view=district' }, { label: 'TexasDefined school-district lookup', href: '/find-my-school-district' }],
      },
      {
        title: 'Visitor history and museums',
        summary: 'The Whitehead Memorial Museum preserves a campus of historic buildings and exhibits about the city, county and border region at 1308 South Main. Its own plan-your-visit page gives admission, hours and weather or event closures; the city separately lists local arts organizations. A museum admission should not be inferred from free public park access.',
        links: [{ label: 'Whitehead Museum visitor information', href: 'https://whiteheadmuseum.org/plan-your-visit.html' }, { label: 'Texas Historical Commission Pecos Trail region', href: 'https://www.thc.texas.gov/public/upload/publications/pecos.pdf' }, { label: 'City visitor listings', href: 'https://www.cityofdelrio.com/community/visiting' }],
      },
      {
        title: 'Amistad recreation and access',
        summary: 'The National Park Service administers Amistad National Recreation Area west of town. It has a separate visitor center at 10477 Highway 90 West and multiple boat and day-use locations. No general entrance fee is required, but boating and camping permits have separate rules, and water-level changes can affect ramp and shoreline access. Check NPS alerts before a lake trip.',
        links: [{ label: 'NPS Amistad visitor guide', href: 'https://www.nps.gov/amis/planyourvisit/basicinfo.htm' }, { label: 'NPS current conditions and closures', href: 'https://www.nps.gov/amis/planyourvisit/conditions.htm' }, { label: 'TexasDefined Amistad guide', href: '/destination/amistad-national-recreation-area' }],
      },
      {
        title: 'Airport and Laughlin Air Force Base',
        summary: 'The city manages Del Rio International Airport; Laughlin Air Force Base is a separate federal installation with access controls. Do not treat airport certification as evidence of a current scheduled airline, or treat the military base as an open tourist site. Use the city airport and military installation pages for current passenger and visitor information.',
        links: [{ label: 'City of Del Rio Airport', href: 'https://www.cityofdelrio.com/government/departments/international-airport' }, { label: 'Laughlin AFB visitor and check-in details', href: 'https://installations.militaryonesource.mil/military-installation/laughlin-afb/base-essentials/check-in-procedures' }],
      },
    ],
  },
  'corpus-christi': {
    population2020: 317_863,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/corpuschristicitytexas/PST045225',
    populationEstimate: { value: 317_247, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Nueces County',
      counties: ['Nueces County', 'San Patricio County', 'Kleberg County', 'Aransas County'],
      note: 'Corpus Christi is centered in Nueces County, while current municipal and Census place geography includes smaller portions across San Patricio, Kleberg and Aransas counties. Coastal and barrier-island boundaries make exact-address and parcel verification especially important.',
      sourceUrl: 'https://ccpublicgis.cctexas.com/server01/rest/services/CC_GENERAL_SERVICES/CC_GENERAL_SERVICES/MapServer/2',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Corpus_Christi_skyline.jpg?width=1600',
      alt: 'Corpus Christi skyline and waterfront',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Corpus_Christi_skyline.jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Downtown & Bayfront', summary: 'The seawall, marina, museums, civic buildings and waterfront parks create the most concentrated urban visitor district.' },
      { name: 'North Beach', summary: 'USS Lexington, Texas State Aquarium and bayfront beach access make this a distinct family and maritime destination across the harbor.' },
      { name: 'Southside', summary: 'Large residential, shopping and health-care corridors make the south side central to daily life and many relocation decisions.' },
      { name: 'Padre Island', summary: 'Barrier-island neighborhoods and beach access shift the city from urban bayfront to Gulf-oriented recreation and storm-aware planning.' },
      { name: 'Flour Bluff', summary: 'A mainland-to-island gateway shaped by naval aviation, Laguna Madre access and residential communities.' },
      { name: 'Calallen & northwest Corpus Christi', summary: 'Highway access, schools and lower-density development give northwest Corpus Christi a distinct suburban and regional-gateway role.' },
    ],
    featured: [
      { eyebrow: 'Maritime history', title: 'USS Lexington Museum', summary: 'Walk the preserved aircraft carrier on North Beach and connect Corpus Christi to Texas military and naval-aviation history.', href: '/destination/uss-lexington-museum-corpus-christi' },
      { eyebrow: 'Gulf wildlife', title: 'Texas State Aquarium', summary: 'Use the North Beach aquarium as a family anchor for Gulf Coast wildlife and conservation.', href: '/destination/texas-state-aquarium' },
      { eyebrow: 'Nearby trips', title: 'Explore near Corpus Christi', summary: 'Build beaches, wildlife, state parks and Coastal Bend day trips around the city.', href: '/explore/near/corpus-christi' },
      { eyebrow: 'Moving', title: 'Moving to Texas', summary: 'Use statewide relocation tools, then check coastal insurance, storm exposure, utilities, schools and taxes for the exact Corpus Christi address.', href: '/moving-to-texas' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'North Beach day', summary: 'Pair USS Lexington and the Texas State Aquarium so the two major attractions share one parking-and-driving block.', href: '/destination/uss-lexington-museum-corpus-christi' },
        { title: 'Downtown + Bayfront', summary: 'Use the seawall, marina and central museums for a separate half day close to the urban core.' },
        { title: 'Choose bay or Gulf beach time', summary: 'North Beach, city bayfront beaches and Padre Island offer different water experiences; check surf, weather and current access before driving.' },
      ],
      stayAreas: [
        { title: 'Downtown / Bayfront', summary: 'Best for urban waterfront walks, museums, marina views and central dining.' },
        { title: 'North Beach', summary: 'Useful for families centering the aquarium and USS Lexington, with a distinct bayfront setting.' },
        { title: 'Padre Island', summary: 'Best when Gulf beach access, fishing and island time matter more than quick downtown access.' },
      ],
      freeThings: [
        { title: 'Bayfront seawall', summary: 'Walk the waterfront, marina and public bayfront spaces without an attraction ticket.' },
        { title: 'Cole Park', summary: 'Use the public bayfront park, trail and open space for a low-cost outdoor stop.' },
        { title: 'McGee Beach', summary: 'Central bayfront beach access offers an easy public shoreline stop; confirm current swimming and safety conditions.' },
      ],
      family: [
        { title: 'North Beach two-attraction day', summary: 'Pair USS Lexington with the Texas State Aquarium and keep the rest of the day nearby so parking and bridge crossings stay simple.', href: '/destination/uss-lexington-museum-corpus-christi' },
        { title: 'Bayfront + beach break', summary: 'Mix museums or downtown walking with Cole Park or a central bayfront beach for a flexible lower-cost family block.' },
        { title: 'Padre Island nature day', summary: 'Treat Gulf beach, wildlife and national-seashore time as a separate weather-dependent day with sun, surf and water-safety planning.', href: '/destination/padre-island-national-seashore' },
      ],
      gettingAround: [
        { title: 'Group North Beach stops together', summary: 'USS Lexington and the Texas State Aquarium share the same visitor area, making one parking decision more efficient than multiple bridge crossings.' },
        { title: 'Use CCRTA for selected urban trips', summary: 'Regional bus service can support some city travel, while beach, island and outer-neighborhood plans usually remain easier by car.' },
        { title: 'Padre Island is a separate driving block', summary: 'Downtown and North Beach are not interchangeable with Gulf-beach time. Allow for causeway travel, weather and seasonal beach traffic.' },
      ],
      shoppingEntertainment: [
        { title: 'Downtown & Bayfront', summary: 'Use central Corpus Christi for restaurants, festivals, marina walks, museums and event venues in the most urban visitor cluster.' },
        { title: 'Padre Island', summary: 'Island restaurants, fishing-oriented businesses and beach nightlife work best when the trip is already based near the Gulf.' },
        { title: 'Southside / La Palmera area', summary: 'Major shopping, dining and indoor entertainment are concentrated inland on the south side, useful during heat or poor beach weather.' },
      ],
    },
    systems: [
      {
        title: 'Water & city utilities',
        summary: 'Corpus Christi Water manages the city water and wastewater systems, and Corpus Christi Gas is a separate municipal natural-gas service. These service areas and electric service do not necessarily match a mailing-city boundary; confirm utility availability and any city account for the exact property.',
        links: [{ label: 'City utility services: water and gas', href: 'https://www.corpuschristitx.gov/living-in-our-community/utilities/' }, { label: 'Corpus Christi Water', href: 'https://www.corpuschristitx.gov/department-directory/corpus-christi-water' }],
      },
      {
        title: 'Public transportation',
        summary: 'Corpus Christi Regional Transportation Authority is the regional public-transit operator for Corpus Christi, Nueces County and parts of San Patricio County.',
        links: [{ label: 'CCRTA', href: 'https://www.ccrta.org/' }],
      },
      {
        title: 'Airport',
        summary: 'Corpus Christi International Airport (CRP) is the city’s primary commercial airport. Use the airport’s live site for airline, parking and ground-transportation details.',
        links: [{ label: 'Corpus Christi International', href: 'https://corpuschristiairport.com/' }],
      },
      {
        title: 'Schools',
        summary: 'Corpus Christi ISD serves much of the city, but school-district boundaries should be verified for the exact address rather than assumed from the Corpus Christi mailing label.',
        links: [{ label: 'Corpus Christi ISD', href: 'https://www.ccisd.us/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
  plano: {
    population2020: 285_494,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/planocitytexas/PST045225',
    populationEstimate: { value: 293_028, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Collin County',
      counties: ['Collin County', 'Denton County'],
      note: 'Most of Plano is in Collin County, with part of the city in Denton County. The city’s own tax tools distinguish the two county contexts, so property, school and appraisal records should be checked against the exact address.',
      sourceUrl: 'https://maps.planogis.org/arcgiswad/rest/services/OpenData/MunicipalBoundary/MapServer/0',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Hdr_plano.jpg?width=1600',
      alt: 'Historic downtown Plano streetscape',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hdr_plano.jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Downtown Plano', summary: 'Historic commercial buildings, restaurants, rail access and public spaces give the old town center a walkable identity distinct from newer corporate districts.' },
      { name: 'Legacy & Legacy West', summary: 'Corporate campuses, hotels, restaurants, retail and dense mixed-use development form a major employment and visitor cluster in west Plano.' },
      { name: 'Granite Park', summary: 'Office, dining and hotel development near the Dallas North Tollway creates another west-side business and entertainment center.' },
      { name: 'Willow Bend', summary: 'Established west-Plano neighborhoods and retail corridors sit between the Tollway and the city’s residential interior.' },
      { name: 'East Plano & Oak Point', summary: 'Older neighborhoods, large parkland and trails give east Plano a more open-space-oriented identity.' },
    ],
    featured: [
      { eyebrow: 'North Texas trips', title: 'Explore near Dallas', summary: 'Use the Dallas-area hub for museums, lakes, towns and day trips that pair naturally with a Plano base.', href: '/explore/near/dallas' },
      { eyebrow: 'Moving', title: 'Moving to Texas', summary: 'Compare county, school, utility, commute and housing systems for the exact Plano address.', href: '/moving-to-texas' },
      { eyebrow: 'Schools', title: 'Find my school district', summary: 'Verify the serving district by address rather than assuming Plano ISD from the city name.', href: '/find-my-school-district' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Downtown Plano', summary: 'Start with the historic core and rail-connected commercial streets for the city’s most walkable local identity.' },
        { title: 'Legacy / Legacy West', summary: 'Use west Plano for restaurants, corporate-campus context and a contrasting modern mixed-use district.' },
        { title: 'Add a park block', summary: 'Oak Point or Arbor Hills provides the outdoor counterpoint to Plano’s office and residential corridors.' },
      ],
      stayAreas: [
        { title: 'Legacy / Dallas North Tollway', summary: 'Best for business travel, restaurants and trips split among Plano, Frisco and north Dallas.' },
        { title: 'Downtown / US 75 corridor', summary: 'Useful for DART access and trips focused on the historic core or east-central Plano.' },
        { title: 'West Plano', summary: 'Practical for Tollway access, shopping and visits that extend into neighboring North Texas employment centers.' },
      ],
      freeThings: [
        { title: 'Historic Downtown Plano walk', summary: 'Explore the old commercial district, public art and streetscape without a ticket.' },
        { title: 'Oak Point Park & Nature Preserve', summary: 'Use the large public park and trail network for walking, cycling and open-space time.' },
        { title: 'Arbor Hills Nature Preserve', summary: 'Trails and natural areas provide a free outdoor stop on Plano’s western side.' },
      ],
      family: [
        { title: 'Oak Point Park', summary: 'Use the large trail and open-space system as a flexible outdoor family anchor before adding a more structured attraction.' },
        { title: 'Downtown Plano', summary: 'Combine the historic district with railroad history, public art and an easy meal in the city’s most walkable older center.' },
        { title: 'Legacy district family block', summary: 'Use Legacy-area dining, shops and entertainment as an evening or weather-proof complement to parks and museums.' },
      ],
      gettingAround: [
        { title: 'DART works best along the east-central rail corridor', summary: 'Downtown Plano, Parker Road and CityLine/Bush connections can support a transit-first trip when the itinerary stays near rail and feeder services.' },
        { title: 'West Plano is more car-oriented', summary: 'Legacy, Legacy West and Dallas North Tollway destinations are separated from the historic downtown rail corridor, so driving or rideshare is often simpler.' },
        { title: 'Use live DART planning for regional rail', summary: 'Airport and regional rail options are changing faster than the street grid. Check the current DART trip planner instead of assuming a static route or transfer pattern.' },
      ],
      shoppingEntertainment: [
        { title: 'Legacy West', summary: 'Destination shopping, restaurants, hotels and entertainment form one of Plano’s strongest all-in-one visitor districts.' },
        { title: 'The Shops at Legacy', summary: 'A separate walkable mixed-use cluster adds restaurants, retail and evening activity near the Tollway.' },
        { title: 'Downtown Plano', summary: 'Historic storefronts, local restaurants, events and small businesses provide a more local-scale alternative to west Plano shopping districts.' },
      ],
    },
    systems: [
      {
        title: 'Water & city utilities',
        summary: 'Plano Customer & Utility Services manages city water, sewer and trash accounts, with current water resources and service-rate notices published by Plano. Electricity is a separate service-territory question; verify the exact address and current city rates rather than assuming one utility account covers every service.',
        links: [{ label: 'Plano Customer & Utility Services', href: 'https://cus.plano.gov/' }, { label: 'Plano Water Resources and rate updates', href: 'https://www.plano.gov/plano-water-resources' }],
      },
      {
        title: 'Public transportation',
        summary: 'Plano is served by DART rail, bus and on-demand GoLink. DART expanded Plano GoLink zones on October 5, 2026, including a new Southwest Plano zone and connections with the Silver Line and major transit centers. GoLink is organized by service zone, not one unrestricted citywide ride area; check the exact address, operating hours, transfer rules and current DART trip planner before traveling.',
        links: [{ label: 'DART', href: 'https://www.dart.org/' }],
      },
      {
        title: 'Airports',
        summary: 'Plano has no large commercial airport of its own; DFW International and Dallas Love Field are the major commercial airports used across the North Texas region.',
        links: [{ label: 'DFW International', href: 'https://www.dfwairport.com/' }, { label: 'Dallas Love Field', href: 'https://www.dallas-lovefield.com/' }],
      },
      {
        title: 'Schools',
        summary: 'Plano ISD is the primary district associated with Plano, but attendance boundaries and nearby municipal lines still require address-level verification.',
        links: [{ label: 'Plano ISD', href: 'https://www.pisd.edu/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
  lubbock: {
    population2020: 257_141,
    censusUrl: 'https://www.census.gov/quickfacts/fact/table/lubbockcitytexas/PST045225',
    populationEstimate: { value: 273_071, year: 2025, asOf: 'July 1, 2025' },
    jurisdiction: {
      primaryCounty: 'Lubbock County',
      counties: ['Lubbock County'],
      note: 'Lubbock is in Lubbock County. Municipal, school, utility and special-district boundaries still differ, so use the exact address for household and property decisions.',
      sourceUrl: 'https://pubgis.ci.lubbock.tx.us/server/rest/services/Layers/ParcelMap/MapServer/13',
    },
    hero: {
      src: 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Lubbock%2C_Texas_skyline.jpg?width=1600',
      alt: 'Lubbock skyline on the South Plains',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lubbock,_Texas_skyline.jpg',
      credit: 'Wikimedia Commons',
    },
    districts: [
      { name: 'Downtown & Depot District', summary: 'Civic buildings, live music, the Buddy Holly story and entertainment venues anchor the historic center.' },
      { name: 'Texas Tech & Overton', summary: 'The university, student-oriented housing, restaurants and athletics create a major activity center west of downtown.' },
      { name: 'Medical District', summary: 'Hospitals, clinics and health-related employment form an important central-western economic corridor.' },
      { name: 'South Lubbock', summary: 'Fast-growing residential, retail and restaurant corridors define much of the city’s newer suburban expansion.' },
      { name: 'Mackenzie Park & Canyon Lakes', summary: 'Parks, lakes and the Yellow House Draw corridor provide a greener recreational landscape near the urban core.' },
      { name: 'West Lubbock', summary: 'New housing, retail and Loop 289 access make the west side central to current growth and commuting patterns.' },
    ],
    featured: [
      { eyebrow: 'Military history', title: 'Silent Wings Museum', summary: 'See Lubbock’s World War II glider-pilot history at the former South Plains Army Air Field.', href: '/destination/silent-wings-museum-lubbock' },
      { eyebrow: 'Nearby trips', title: 'Explore near Lubbock', summary: 'Build canyon, small-town, state-park and South Plains road trips around the Hub City.', href: '/explore/near/lubbock' },
      { eyebrow: 'Moving', title: 'Moving to Texas', summary: 'Use statewide relocation tools, then verify Lubbock-specific schools, utilities, taxes and commute patterns.', href: '/moving-to-texas' },
    ],
    tripPlanning: {
      firstTime: [
        { title: 'Downtown + Buddy Holly corridor', summary: 'Start in the historic core and Depot District to understand the music and railroad-era city before heading to the university.' },
        { title: 'Texas Tech + ranching history', summary: 'Use the campus area for university, museum and regional-history context rather than treating Tech only as a football stop.' },
        { title: 'Aviation or outdoor extension', summary: 'Choose Silent Wings Museum or the Canyon Lakes/Mackenzie Park system for a focused second half-day.', href: '/destination/silent-wings-museum-lubbock' },
      ],
      stayAreas: [
        { title: 'Downtown / Depot District', summary: 'Best for music, civic events and a more urban introduction to Lubbock.' },
        { title: 'Texas Tech / Overton', summary: 'Useful for university visits, games and access to central restaurants and museums.' },
        { title: 'South or west Lubbock', summary: 'Practical for newer hotels, retail and road-trip access around Loop 289.' },
      ],
      freeThings: [
        { title: 'West Texas Walk of Fame & Buddy Holly Plaza area', summary: 'Explore the outdoor music-history markers and Depot District streets without buying a museum ticket.' },
        { title: 'Mackenzie Park', summary: 'Use public parkland and the Canyon Lakes system for outdoor time close to the city center.' },
        { title: 'Texas Tech public art & campus walk', summary: 'The campus offers architecture and outdoor art that can be explored on foot when public access allows.' },
      ],
      family: [
        { title: 'Texas Tech + museum day', summary: 'Use the university area for museums, campus landmarks and indoor time, especially when West Texas weather makes long outdoor stops less comfortable.' },
        { title: 'Mackenzie Park + Canyon Lakes', summary: 'Build in playground, trail and open-space time close to the city center for a lower-cost family block.' },
        { title: 'Aviation history', summary: 'Silent Wings Museum can anchor a focused indoor family history stop near the airport.', href: '/destination/silent-wings-museum-lubbock' },
      ],
      gettingAround: [
        { title: 'Plan on driving for most citywide trips', summary: 'Lubbock’s major visitor areas are spread across a broad street grid, and a car is usually the simplest way to connect downtown, Texas Tech, south Lubbock and airport-area stops.' },
        { title: 'Use Citibus where the route fits', summary: 'Local bus service can support selected city and university trips, but it is better treated as one option than as a complete visitor network for every attraction.' },
        { title: 'Watch event and game traffic', summary: 'Texas Tech football, concerts and university events can change parking and travel times around campus and central corridors.' },
      ],
      shoppingEntertainment: [
        { title: 'Depot District', summary: 'Live music, nightlife, restaurants and Buddy Holly-related attractions make the downtown district the city’s strongest visitor entertainment cluster.' },
        { title: 'Broadway / Texas Tech', summary: 'Use the campus-adjacent corridor for restaurants, student-oriented nightlife and game-day activity.' },
        { title: 'South and west Lubbock', summary: 'Newer retail centers, restaurants and movie entertainment around Loop 289 are practical for visitors staying outside downtown.' },
      ],
    },
    systems: [
      {
        title: 'City utilities',
        summary: 'Lubbock Water Utilities operates municipal water supply, treatment, distribution and wastewater facilities, while City of Lubbock Utilities handles consolidated city water, wastewater, stormwater and solid-waste accounts. In the LP&L electric delivery territory, customers choose a separate retail electric provider; LP&L is not their retail electricity seller. Verify the exact property and both utility service and billing boundaries.',
        links: [{ label: 'Lubbock Water Utilities', href: 'https://www.mylubbock.us/water' }, { label: 'City of Lubbock Utility Billing', href: 'https://www.mylubbock.us/COLU' }, { label: 'Retail electric providers (City of Lubbock)', href: 'https://www.mylubbock.us/361/Retail-Providers' }],
      },
      {
        title: 'Public transportation',
        summary: 'Citibus operates Lubbock fixed-route, GoPass-bookable On-Demand and eligible CitiAccess services. New Route 205 and redesigned Routes 025, 211 and 214 entered service September 28, 2026; Texas Tech campus routes may follow academic calendars. Check Citibus current maps and GoPass rather than assuming old route numbers, uniform coverage or Sunday fixed-route service.',
        links: [{ label: 'Citibus', href: 'https://citibus.com/' }],
      },
      {
        title: 'Airport',
        summary: 'Lubbock Preston Smith International Airport (LBB) is the South Plains city’s primary commercial airport. Check current airline and passenger information directly with the airport.',
        links: [{ label: 'Lubbock airport', href: 'https://flylbb.com/' }],
      },
      {
        title: 'Schools',
        summary: 'Lubbock ISD is the largest district serving the city, but school-district boundaries still need to be checked for the specific address being considered.',
        links: [{ label: 'Lubbock ISD', href: 'https://www.lubbockisd.org/' }, { label: 'TexasDefined district lookup', href: '/find-my-school-district' }],
      },
    ],
  },
};

const TEXAS_LIFE_CITY_CONTEXT: CityAuthoritySystem = {
  title: 'Texas context',
  summary: 'Compare the city with other Texas metros and regions, then put jobs, schools, family logistics and everyday living conditions around the local systems above.',
  links: [
    { label: 'Texas cities & regions', href: '/article/texas-major-cities-regional-differences' },
    { label: 'Texas industry guide', href: '/texas-industries' },
    { label: 'Texas jobs & industries overview', href: '/article/texas-jobs-economy-industries' },
    { label: 'Texas schools & family life', href: '/article/texas-schools-family-life' },
    { label: 'Texas health & daily safety', href: '/article/texas-health-safety-daily-living' },
  ],
};

export function getCityAuthorityProfile(slug: string) {
  const profile = profiles[slug];
  if (!profile) return undefined;
  return { ...profile, systems: [...profile.systems, TEXAS_LIFE_CITY_CONTEXT] };
}
