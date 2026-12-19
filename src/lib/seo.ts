import type { BrandConfig } from "@/brand/types";
import { texasEventDateKey } from "@/data/event-occurrence-lifecycle";
import { resolveEventSnippet } from "@/data/event-snippet-lifecycle";
import { cleanMetaDescription } from "@/lib/seo-snippet-trim";

/** Brand-agnostic head/meta and schema builders. */

export interface PageSeo {
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageType?: string;
  type?: "website" | "article";
  canonicalPath?: string;
  robots?: string;
  publishedTime?: string;
  modifiedTime?: string;
  /** Latest documented event occurrence end date (Texas-local YYYY-MM-DD). */
  eventOccurrenceEndDate?: string | null;
  eventName?: string;
}

interface EditorialCollectionItem {
  name: string;
  url: string;
  image?: string;
  description?: string;
  type: "Article" | "TouristAttraction";
}

interface EditorialCollectionSeo extends PageSeo {
  canonicalPath: string;
  collectionName: string;
  breadcrumbParentName?: string;
  breadcrumbParentPath?: string;
  items: EditorialCollectionItem[];
  // Include only independently verified rights for the exact collection hero.
  imageRights?: {
    creator: { "@type": "Person" | "Organization"; name: string };
    creditText: string;
    copyrightNotice: string;
    license: string;
    isBasedOn: string;
  };
}

const DEFAULT_INDEX_ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
const META_DESCRIPTION_MAX_LENGTH = 160;

type TechnicalSeoOverride = { title: string; description?: string };

// Exact same path-specific title/description overrides, represented positionally
// to avoid repeating object-property names 107 times in every visitor's main JS.
// The @ prefix encodes /article/ only in this private lookup; public URLs,
// route titles, and server/client metadata remain unchanged.
// Individually rewritten titles from the 2026-10-12 production crawl retain
// their long-form page headings and distinct search-result intent.
// Seasonal editorial search titles are deliberately separate from the audited
// fixed 107-entry Phase 7 technical override cohort. Keep the historic cohort
// invariant intact, while giving the newly published November 2026 articles
// concise titles without truncating the visitor-facing H1.
const TEXASDEFINED_THANKSGIVING_SEO_OVERRIDES: Record<string, TechnicalSeoOverride> = {
  "/article/texas-thanksgiving-turkey-frying-safety": { title: "Turkey Fryer Safety: Texas Thanksgiving Guide" },
  "/article/texas-thanksgiving-recipes": { title: "Texas Thanksgiving Recipes: Turkey, Dressing & Pie" },
  "/article/texas-thanksgiving-traditions": { title: "Texas Thanksgiving Traditions: Food & Football" },
  "/article/texas-thanksgiving-parades-2026": { title: "Texas Thanksgiving Parades 2026: Dates & Cities" },
};

const TEXASDEFINED_TECHNICAL_SEO_OVERRIDES: Record<string, TechnicalSeoOverride> = Object.fromEntries(
  ([
    ["@adopting-a-dog-in-texas", "Adopting a Dog in Texas: Shelters, Rabies & Matching Tips"],
    ["@audie-murphy-texas-war-hero-actor", "Audie Murphy: Texas WWII Hero, Soldier & Actor"],
    ["@hiking-texas-trails-with-your-dog", "Hiking Texas Trails With Your Dog: Heat & Leash Rules"],
    ["@hogg-foundation-mental-health-texas-history", "Hogg Foundation for Mental Health: Texas History & Mission"],
    ["@ima-hogg-texas-legacy", "Ima Hogg: Texas Philanthropist, Art & Public Legacy"],
    ["@juan-seguin-tejano-texas-revolution", "Juan Seguín: Tejano Revolutionary Leader & Texas Exile"],
    ["@mirabeau-b-lamar-president-republic-texas", "Mirabeau B. Lamar: President of the Republic of Texas"],
    ["@sallie-hogg-texas-legacy", "Sallie Hogg: Texas First Lady & Public-Service Legacy"],
    ["@san-antonio-spurs-texas-basketball-culture", "San Antonio Spurs: Team Culture & Basketball History"],
    ["@san-antonio-stock-show-rodeo-history-guide", "San Antonio Stock Show & Rodeo: History & Scholarships"],
    ["@texas-backup-power-generator-guide", "Texas Backup Power Guide: Generators & Transfer Switches"],
    ["@texas-borderlands-historic-sites-guide", "Texas Borderlands History: Missions & Tejano Heritage"],
    ["@texas-cold-war-military-history", "Cold War Texas: Bombers, Missile Silos & Pantex"],
    ["@texas-dog-friendly-patios-law", "Texas Dog-Friendly Patios: Rules & State Law Guide"],
    ["@texas-dog-lake-river-safety", "Texas Dog Water Safety: Lakes, Rivers & Algae"],
    ["@texas-gulf-coast-erosion-shoreline-retreat-guide", "Texas Gulf Coast Erosion: Shoreline Retreat & Risk"],
    ["@texas-homeowner-field-manual", "Texas Homeowner Field Manual: Weather, Utilities & Insurance"],
    ["@texas-household-pests-guide", "Texas Household Pests: Termites, Ants, Roaches & Control"],
    ["@texas-military-museums-historic-sites-guide", "Texas Military Museums & Historic Sites: Visitor Guide"],
    ["@texas-pecos-river-guide", "Pecos River Texas: Canyons, Fishing & Public Access"],
    ["@texas-pool-owner-guide", "Texas Pool Owner Guide: Chemistry, Pumps & Freeze Protection"],
    ["@texas-spanish-american-war-guide", "Texas in the Spanish-American War: Rough Riders & History"],
    ["@texas-trees-around-home-guide", "Texas Trees Near Homes: Storms, Roots & Oak Wilt"],
    ["@texas-us-mexican-war-palo-alto-guide", "Texas in the Mexican-American War: Palo Alto & Border"],
    ["@texas-world-war-i-history-guide", "Texas in World War I: Border, Camps & Military History"],
    ["@texas-world-war-ii-bases-pow-camps", "Texas WWII Bases, Training Camps & POW Camps"],
    ["@texas-world-war-ii-historic-sites-guide", "Texas World War II Historic Sites: Five Places to Visit"],
    ["@toledo-bend-water-system-guide", "Toledo Bend Reservoir: Texas Water System Guide"],
    ["/explore/painted-churches/guides/dubina-texas-population", "Dubina Texas: Population, History & Painted Church"],
    ["/explore/painted-churches/guides/praha-texas-czech-heritage", "Praha Texas: Czech Heritage & Painted Church"],
    ["/explore/painted-churches/guides/st-stanislaus-plantersville", "St. Stanislaus Church Plantersville: Location & History"],
    ["/news/most-popular-dog-breeds-in-texas-chihuahua-data", "Is the Chihuahua Texas's Most Popular Dog? Data Explained"],
    ["@bluebonnet-animal-preservation-athens", "Bluebonnet Animal Preservation Athens: Pet Aftercare Guide", "Explore Bluebonnet Animal Preservation in Athens, Texas, including pet cremation and freeze-dry preservation options for companion animals."],
    ["@fort-worth-stockyards-history-cattle-culture", "Fort Worth Stockyards: Cattle Trade, Railroads & History", "Explore the cattle trade, railroads and meatpacking history that made Fort Worth famous and shaped its surviving Stockyards district."],
    ["@historic-san-antonio-heritage-road-trip", "Historic San Antonio Road Trip: Missions, Alamo & King William", "Plan a two-day San Antonio history route through National Park Service missions, the Alamo, Spanish plazas, Tejano heritage and King William."],
    ["@how-to-choose-electricity-plan-texas", "Choose a Texas Electricity Plan: Rates, Fees & EFL", "Learn to read the Electricity Facts Label, compare Texas plans at your actual usage and check bill credits, minimums and fees before signing."],
    ["@mexican-texas-military-history", "Military in Mexican Texas: Presidios, Anahuac & Revolution", "Follow Mexican-era Texas military history from presidio garrisons and militias to Anahuac and the tensions preceding the Texas Revolution."],
    ["@muds-pids-hoas-special-districts-texas", "Texas MUDs, PIDs & HOAs: Homebuyer Taxes & Fees", "Understand Texas MUD, PID and HOA assessments and how special districts can affect neighborhood costs beyond a mortgage and city taxes."],
    ["@republic-of-texas-government-trail", "Republic of Texas Government Trail: San Felipe to Austin", "Trace Texas government from San Felipe and Washington-on-the-Brazos through Columbia and Austin with heritage stops and historical context."],
    ["@texas-bucket-list-by-season", "Texas Bucket List by Season: Spring Through Winter", "Plan Texas trips by season, from spring wildflowers and summer swimming to fall football, festivals and winter desert hiking."],
    ["@texas-civil-war-sites-guide", "Texas Civil War Sites: Battlefields, Emancipation & Memory", "Explore Texas Civil War and Reconstruction sites, from Gulf Coast fighting and Palmito Ranch to Juneteenth, emancipation and historic memory."],
    ["@texas-historic-travel-transportation-guide", "Historic Texas Travel: Stagecoaches, Wagon Roads & Trains", "Explore travel before Texas highways through Fanthorp Inn, Landmark Inn and the Slaton Harvey House, from stage roads to railroads."],
    ["@texas-oil-boom-wichita-falls-west-texas-rigs", "Texas Oil Boom: Wichita Falls, Permian Basin & Legacy", "How oil development in Wichita Falls and West Texas transformed drilling, communities, employment and Texas landscapes."],
    ["@texas-wildfire-home-protection-guide", "Texas Wildfire Home Protection: Embers, Roofs & Evacuation", "Learn how to assess Texas wildfire risk, harden roofs and vents, manage defensible space, protect rural property and plan evacuation."],
    ["@women-in-texas-military-history", "Women in Texas Military History: Nurses, WASP & Service", "Explore women’s military service in Texas, from Army nurses and Oveta Culp Hobby to WASP pilots and modern military careers."],
    ["/texas-capital-designations", "Official Texas Capital Designations: Cities & Counties", "Learn how Texas law recognizes special capital designations for cities and counties, including Cowboy, Fishing, Pie, Garden and Peanut."],
    ["@texas-high-school-football-2026-season-calendar", "Texas High School Football 2026: UIL Season & Playoff Calendar", "See the UIL 2026 high school football calendar, from preseason practice and Week 1 to district certification, playoff rounds and the state finals."],
    ["@texas-llano-river-guide", "Llano River Texas: Fishing, Paddling & Camping Guide", "Explore the Llano and South Llano rivers, with Junction, Castell, fishing, paddling, camping and source-backed visitor information."],
    ["@texas-red-river-war-guide", "Red River War in Texas: Adobe Walls & Palo Duro Canyon", "Learn how the 1874–75 Red River War unfolded across the Texas Panhandle, from Adobe Walls to Palo Duro Canyon and the forced removal of Plains peoples."],
    ["/destination/george-washington-carver-museum-austin", "George Washington Carver Museum Austin: Visitor Guide", "Visit Austin's George Washington Carver Museum, Cultural and Genealogy Center, focused on African American history, art and community life."],
    ["/event/bands-of-america-san-antonio-super-regional", "Bands of America San Antonio Super Regional 2026: Nov. 6–7", "Bands of America San Antonio runs Nov. 6–7, 2026 at the Alamodome. Check prelims and finals schedules, ticket options, parking and official event links."],
    ["/fishing/lakes/cedar-lake-cleburne-state-park", "Cedar Lake at Cleburne State Park: Fishing Guide", "Plan Cedar Lake fishing at Cleburne State Park with source-backed fish species, access, regulations, fishing reports and local guidance."],
    ["@fredericksburg-johnson-city-historic-road-trip", "Fredericksburg to Johnson City Historic Road Trip | Texas", "Plan Fredericksburg, Fort Martin Scott, LBJ Ranch, Sauer-Beckmann Farm, Hye and Johnson City with stops, costs, accessibility and 2026 closures."],
    ["/destination/fredericksburg-art-guild", "Fredericksburg Art Guild: Gallery, Art Shows & Hours", "Explore Fredericksburg Art Guild, founded in 1971: member shows, history, public gallery hours and visitor details across from the Pacific War Museum."],
    ["/destination/luckenbach", "Luckenbach Texas Dance Hall: Live Music, Events & Guide", "Plan Luckenbach's historic dance hall, general store and music visit with official event schedules, tickets, history and Fredericksburg travel tips."],
    ["/destination/stonewall", "Stonewall Texas: LBJ Ranch, Sauer-Beckmann & Visitor Guide", "Plan historic Stonewall, the LBJ Ranch driving permit, Sauer-Beckmann Farm, peach country and what remains open during Texas White House repairs."],
    ["/destination/fort-martin-scott", "Fort Martin Scott: Tickets, Hours, Tours & History", "Visit Fredericksburg's 1848 frontier fort. See THC admission prices, guided tours, original versus reconstructed buildings and current hours."],
    ["@king-ranch-texas-history-cattle-legacy", "King Ranch History: Cattle, Land & South Texas Legacy"],
    ["@lake-travis-water-system-guide", "Lake Travis Water System: Dams, Levels & Colorado River"],
    ["@newmans-castle-bellville-texas", "Newman's Castle Bellville: Tours, History & Visitor Guide"],
    ["@texas-health-safety-daily-living", "Texas Health & Safety: Emergency, Weather & Daily Life"],
    ["@will-hogg-texas-legacy", "Will Hogg: Texas Oil, Philanthropy & Public Service"],
    ["/destination/old-hidalgo-pumphouse-museum", "Old Hidalgo Pumphouse Museum: History & Visitor Guide"],
    ["/event/bill-pickett-rodeo-fort-worth", "Bill Pickett Rodeo Fort Worth: Dates & Visitor Guide"],
    ["/explore/painted-churches/guides/st-john-the-baptist-la-grange", "St. John the Baptist Church La Grange: History & Visit"],
    ["/fishing/lakes/falcon-international-reservoir", "Falcon Reservoir Fishing: Species, Access & Rules"],
    ["/food/cattlemans-steakhouse-fabens", "Cattleman's Steakhouse Fabens: Dining & Visitor Guide"],
    ["/texas-high-school-football-teams/allen", "Allen Eagles Football: UIL District & Team Guide"],
    ["/texas-high-school-football-teams/alto", "Alto Football: UIL District & Team Guide"],
    ["/texas-high-school-football-teams/anson", "Anson Football: UIL District & Team Guide"],
    ["/texas-high-school-football-teams/san-antonio-young-mens-leadership", "San Antonio Young Men's Leadership Football Guide"],
    ["/county/bexar", "Bexar County, Texas Guide"],
    ["/explore", "Explore Texas: Places, Road Trips & Outdoors"],
    ["/explore/top-attractions", "Top 25 Texas Attractions"],
    ["/explore/road-trips", "Texas Road Trips & Scenic Drives", "Plan Texas road trips with scenic drives, regional routes, stop-by-stop itineraries, parks, small towns and practical trip-planning details."],
    ["/explore/landscapes/where-does-texas-turn-into-desert", "Where Does Texas Turn Into Desert? Texas Regions Explained", "See where Texas shifts from plains and Hill Country into Chihuahuan Desert landscapes, and how elevation, rainfall and geography define the transition."],
    ["/texas-history", "Texas History: People, Places & Stories"],
    ["/texas-explained", "Texas Explained: How the State Works"],
    ["/texas-closing-cost-calculator", "Texas Closing Cost Calculator"],
    ["/texas-property-tax-estimator", "Texas Property Tax Estimator"],
    ["/texas-home-equity-calculator", "Texas Home Equity Calculator"],
    ["/texas-moving-cost-calculator", "Texas Moving Cost Calculator: Move Budget", "Estimate the full cost of moving to or within Texas, including transportation, packing, travel, deposits, setup costs and a contingency for the unexpected."],
    ["/property-tax-calculators", "Texas Property Tax Calculators"],
    ["/fishing", "Texas Fishing Guide | Lakes & Species"],
    ["/sports-venues", "Texas Stadiums & Sports Venues"],
    ["/events", "Texas Events & Festivals"],
    ["/destination/palo-duro-canyon-state-park", "Palo Duro Canyon State Park Guide"],
    ["/destination/hye", "Hye, Texas: Post Office, Wineries & Hill Country Guide", "Explore Hye, Texas with the historic post office, Garrison Brothers, William Chris, Hye Meadow, LBJ country and the U.S. 290 Hill Country corridor."],
    ["/destination/suti-craft-distillery", "SuTi Craft Distillery, Kennedale: Tours, Hours & History", "Plan a visit to SuTi Craft Distillery in Kennedale, Texas: free tours and tastings, hours, Vietnamese rice spirits, founder history and visitor tips."],
    ["/destination/garrison-brothers-distillery-hye", "Garrison Brothers Distillery: Tours, Tastings & Hye Guide", "Plan Garrison Brothers Distillery in Hye with current tour prices, hours, reserve tastings, Whiskey Shack food, U.S. 290 context and official booking links."],
    ["/destination/william-chris-vineyards-hye", "William Chris Vineyards Hye: Tastings, Hours & Guide", "Plan William Chris Vineyards in Hye with current tasting prices, hours, Chef's Table details, Texas-grown vineyard context and U.S. 290 trip planning."],
    ["/destination/lyndon-b-johnson-state-park-historic-site", "LBJ State Park & Sauer-Beckmann Farm: Hours & Guide", "Plan LBJ State Park near Stonewall with free admission, current Sauer-Beckmann Farm hours, closures, longhorns, bison, trails and LBJ Ranch connections."],
    ["/destination/lbj-boyhood-home-johnson-city", "LBJ Boyhood Home Johnson City: Tours, Times & Visitor Guide", "Plan the LBJ Boyhood Home in Johnson City with current free NPS tour times, visitor-center meeting point, summer heat limits, history and nearby LBJ sites."],
    ["/destination/lyndon-b-johnson-national-historical-park", "LBJ National Historical Park: Ranch Drive, Hours & Guide", "Plan LBJ National Historical Park with Johnson City hours, free ranch driving permit, open ranch stops, Texas White House closure and two-district trip tips."],
    ["/destination/pecan-street-brewing-johnson-city", "Pecan Street Brewing Johnson City: Beer, Food & Live Music", "Plan Pecan Street Brewing in Johnson City with current hours, house-brewed beer, food, live music, Gears & Beers and historic-square visitor details."],
    ["/destination/real-ale-brewing-company-blanco", "Real Ale Brewing Blanco: Taproom, Tours & Hours", "Plan Real Ale Brewing in Blanco with current taproom hours, 16+ taps, free Friday tours, beer garden, pizza, live music and Real Spirits details."],
    ["/destination/old-blanco-county-courthouse", "Old Blanco County Courthouse: Hours, History & Guide", "Visit Blanco's 1886 Old Blanco County Courthouse with current museum hours, courthouse history, Market Day details and links to Blanco State Park and Johnson City."],
    ["/destination/buggy-barn-museum-blanco", "Buggy Barn Museum Blanco: Hours, Admission & Film History", "Plan Buggy Barn Museum in Blanco with current hours, suggested admission, 250+ historic vehicles, Pine Moore Old West Studio and Texas film connections."],
    ["/destination/twin-sisters-dance-hall-blanco", "Twin Sisters Dance Hall Blanco: Dances, History & Guide", "Plan Twin Sisters Dance Hall south of Blanco with current first-Saturday dance guidance, historic Texas dance-hall context, event rules and nearby Blanco stops."],
    ["/texas-vs/california", "Texas vs California: Cost & Living"],
    ["@texas-wildlife-guide", "Texas Wildlife Guide: Animals & Habitats"],
    ["@texas-regions-explained", "Texas Landforms & Regions: Mountains, Plains, Coast & More", "Explore Texas landforms and regions, from the Hill Country and Piney Woods to the Gulf Coast, High Plains, Big Bend mountains, basins and South Texas."],
    ["@texas-farm-to-market-roads-explained", "Texas Farm-to-Market Roads Explained"],
    ["@beginners-guide-ordering-texas-barbecue", "How to Order Texas Barbecue"],
    ["@texas-septic-systems-homeowner-guide", "Texas Septic System Design & OSSF Guide", "Texas septic system design guide covering OSSF site evaluation, permits, conventional and aerobic systems, drainfields, approved plans and homeowner maintenance."],
    ["@texas-rio-grande-river-guide", "Rio Grande in Texas: Basin, Border, Reservoirs & River Guide", "Guide to the Rio Grande in Texas, from desert canyons and the border to Amistad, Falcon, water treaties, irrigation and the river's Gulf outlet."],
    ["@texas-major-cities-regional-differences", "Major Texas Cities Compared: Houston, DFW, Austin & San Antonio", "Compare Houston, Dallas-Fort Worth, Austin, San Antonio and Texas regions on climate, culture, jobs, driving and daily life before choosing where to live."],
    ["@texas-national-parks-big-bend-guadalupe-guide", "Big Bend & Guadalupe Mountains National Parks: Texas Guide", "Compare Big Bend National Park and Guadalupe Mountains National Park in Texas, including landscapes, hiking, access, seasons and which park fits your trip."],
  ] as readonly (readonly [string, string, string?])[]).map(([path, title, description]) => [
    path.startsWith("@") ? "/article/" + path.slice(1) : path,
    { title, description },
  ]),
);

// These high-impression snippet experiments matter to server-rendered search output but are
// deliberately excluded from the browser bundle. Client navigation falls back to each page's
// existing metadata; canonical SSR output carries the GSC-aligned title/description.
const TEXASDEFINED_GSC_SSR_OVERRIDES: Record<string, TechnicalSeoOverride> = import.meta.env.SSR ? {
  "/fishing/lakes/richland-chambers-reservoir": { title: "Richland-Chambers Reservoir Fishing: Ramps & Rules" },
  "/article/texas-cultural-regions-explained": {
    // 2026-10-29 GSC: searchers use "cultural regions of Texas"; preserve the historical editorial H1.
    title: "Texas Cultural Regions: History, Migration & Communities",
    description: "Explore Texas cultural regions shaped by Indigenous, Tejano, Black, German, Czech and other communities, from settlement and migration to music and traditions.",
  },
  "/destination/magnolia-market-at-the-silos": {
    title: "Magnolia Market at the Silos Waco: Hours, Parking & Guide",
    description: "Plan a Magnolia Market at the Silos visit in Waco: location at 601 Webster Avenue, parking, shops, bakery, gardens, visitor hours and nearby attractions.",
  },
  "/destination/moody-gardens": {
    title: "Moody Gardens Galveston: Aquarium, Rainforest & Visitor Guide",
    description: "Plan Moody Gardens in Galveston: Aquarium and Rainforest Pyramids, ticket packages, parking, accessibility, seasonal attractions and practical visitor tips.",
  },
  "/article/texas-rivers-explained": {
    title: "Major Rivers in Texas: Boundary Rivers, Regions & Map",
    description: "Find Texas's major and boundary rivers by region, including the Rio Grande, Pecos, Brazos, Colorado, Trinity and Sabine, with maps and waterway context.",
  },
  "/article/texas-river-basins-guide": {
    title: "Texas River Basins: 15 Major, 8 Coastal & Watershed Map",
    description: "See Texas's 15 major and eight coastal river basins on a watershed map and learn how drainage divides connect rivers, reservoirs, cities and the Gulf.",
  },
  "/article/texas-lakes-reservoirs-explained": {
    title: "Texas Lakes & Reservoirs: Why Most Are Man-Made",
    description: "See why most familiar inland Texas lakes are reservoirs built for water supply and flood control, including Lake Travis, Texoma and Canyon Lake.",
  },
  "/article/texas-school-districts-explained": {
    title: "What Does ISD Stand For in Texas? School District Guide",
    description: "ISD stands for Independent School District in Texas. See why city limits and ZIP codes do not control school boundaries—and how to find your ISD by address.",
  },
  "/article/texas-settlement-patterns-explained": {
    title: "Texas Settlement Patterns: How Geography Shaped Towns",
    description: "See how rivers and reliable water drew early Texas settlement, while rainfall and fertile soils supported denser farm communities than drier ranch country.",
  },
  "/article/why-texas-has-254-counties": {
    title: "Why Does Texas Have 254 Counties? History & County Seats",
    description: "Texas has more counties than any other state. See how distance, settlement, county seats and 19th-century travel created the 254-county map.",
  },
  "/sports-venue/legacy-stadium-katy": {
    title: "Legacy Stadium Katy: Parking, Events & Visitor Guide",
    description: "Plan a Legacy Stadium visit in Katy with verified parking, arrival, event, official venue and map links for Katy ISD football and UIL playoff games.",
  },
  "/sports-venue/eagle-stadium-allen": {
    title: "Eagle Stadium Allen: Parking & Football Guide",
    description: "Plan Eagle Stadium in Allen with verified parking, arrival and official venue links for Allen Eagles football, UIL playoffs and game nights.",
  },
  "/sports-venue/mesquite-memorial-stadium": {
    title: "Mesquite Memorial Stadium: Parking, Tickets & Events",
    description: "Plan Mesquite Memorial Stadium with verified parking, directions, ticket and event links for Mesquite ISD football, soccer and UIL games.",
  },
  "/sports-venue/mckinney-isd-stadium": {
    title: "McKinney ISD Stadium: Parking, Events & Visitor Guide",
    description: "Plan a McKinney ISD Stadium visit with verified parking, arrival, event-day and official venue links for football and community events.",
  },
  "/event/westfest": {
    title: "Westfest Texas: Projected Dates, Parade & Visitor Guide",
    description: "Plan Westfest in West, Texas with projected date guidance, parade information, schedule and hours sources, admission details and trip-planning links.",
  },
  "/event/heart-o-texas-fair-rodeo": {
    title: "Heart O' Texas Fair & Rodeo 2026: Dates, Schedule & Tickets",
    description: "The 2026 Heart O' Texas Fair & Rodeo runs Oct. 8-18 in Waco. Check fair hours, One HOT Rodeo dates, ticket rules and official planning links.",
  },
  "/event/sweetwater-rattlesnake-roundup": {
    title: "Sweetwater Rattlesnake Roundup 2027: Projected Dates & Guide",
    description: "Sweetwater Rattlesnake Roundup 2027 projected planning window: March 12-14. The dedicated 2027 schedule is not yet published; confirm dates and hours before travel.",
  },
  "/texas-symbols": {
    title: "77 Texas State Symbols: Complete Official List & Meanings",
    description: "Browse all 77 current official Texas state symbols by category, year and legislative designation, verified against the Texas State Library's statewide list.",
  },
  "/article/republic-of-texas-navy-history": {
    title: "Republic of Texas Navy: Ships, Battles & History",
    description: "Explore the Republic of Texas Navy, its ships, commanders, Gulf operations, battles and role in defending the independent republic from 1836 to 1846.",
  },
  "/event/charro-days-fiesta": {
    title: "Charro Days Fiesta 2027: Dates, Parade & Brownsville Guide",
    description: "Charro Days Fiesta 2027 core dates are Feb. 25-27 in Brownsville. See parade and festival guidance, official sources and Rio Grande Valley trip planning.",
  },
  "/event/hidalgo-borderfest": {
    title: "BorderFest Hidalgo: Dates, Schedule & Visitor Guide",
    description: "Plan BorderFest in Hidalgo, Texas with current dates, schedule guidance, official event sources and practical Rio Grande Valley visitor information.",
  },
  "/texas-rock-rockabilly": {
    title: "Texas Rock & Rockabilly: Artists, History & Sound",
    description: "Explore Texas rock and rockabilly through the artists, scenes, venues and sounds that helped shape the state's place in American music history.",
  },
  "/article/uss-lexington-cv16-history-visitor-guide": {
    title: "USS Lexington CV-16: Blue Ghost, WWII & Museum",
    description: "Discover USS Lexington CV-16's Pacific combat, Blue Ghost story, flight-deck history and the Corpus Christi museum. Original ship photos, admissions, hours, parking and access.",
  },
    "/article/uss-texas-1895-original-battleship": {
    title: "Original USS Texas (1895): Santiago, San Marcos & Photos",
    description: "Meet the first USS Texas: a Spanish–American War battleship, veteran of Santiago de Cuba and later target ship San Marcos. Timeline, design, original archival photographs and historical sources.",
  },
  "/article/battleship-texas-bb-35-history-restoration": {
    title: "Battleship Texas (BB-35): History & Restoration",
    description: "Follow Battleship Texas BB-35 from World War I and World War II service through preservation, dry-dock work, restoration and its Texas legacy.",
  },
  "/event/floresville-peanut-festival": {
    title: "Floresville Peanut Festival: Visitor Guide & Next Dates",
    description: "Explore Floresville Peanut Festival traditions, parade guidance and Wilson County visitor information. Check organizers for the next confirmed dates.",
  },
  "/sports-venue/childrens-health-stadium-prosper": {
    title: "Children's Health Stadium Prosper: Parking & Events",
    description: "Plan a Children's Health Stadium visit in Prosper with parking, arrival, event-day and official venue links for football, soccer and community events.",
  },
  "/event/dallas-holiday-parade": {
    title: "Dallas Holiday Parade 2026: Date, Tickets & Route",
    description: "Dallas Holiday Parade is confirmed Dec. 5, 2026. Compare the official 8:30 and 9 a.m. times, free viewing, reserved seats, route and DART guidance.",
  },
  "/event/houston-thanksgiving-day-parade": {
    title: "Houston Thanksgiving Parade 2026: Date, Time & Route",
    description: "Houston's H-E-B Thanksgiving Day Parade is Nov. 26, 2026 at 9 a.m. downtown. See official route, viewing, closures and arrival-planning guidance.",
  },
  "/event/texas-rose-festival": {
    // The October 15-18, 2026 edition has passed. The parade organizer has
    // confirmed October 16, 2027 for the PARADE, not the full festival dates.
    // Avoid attributing a parade-only announcement to the full festival.
    title: "Texas Rose Festival Tyler: Parade, Coronation & Guide",
    description: "Plan the Texas Rose Festival in Tyler with the Rose Parade, Queen's Tea, coronation, gardens and official visitor sources. Verify next festival dates before travel.",
  },
  "/event/larry-joe-taylor-texas-music-festival": {
    title: "Larry Joe Taylor Festival 2027: Dates, Tickets & Camping",
    description: "LJT Fest returns to Stephenville April 19-24, 2027. Find official ticket and camping links plus Melody Mountain Ranch and Erath County planning details.",
  },
  "/event/fulton-oysterfest": {
    title: "Fulton Oysterfest 2027: Dates, Tickets & Visitor Guide",
    description: "Fulton Oysterfest runs March 4-7, 2027 at Fulton Harbor Park. Find official event information, coastal trip planning and Rockport-Fulton context.",
  },
  "/article/texas-colorado-river-guide": {
    title: "Colorado River in Texas: Lakes, Basin & Hill Country Guide",
    description: "Follow the Texas Colorado River through the Highland Lakes and Austin to the Gulf, with basin geography, reservoirs, Hill Country context and key places.",
  },
  "/article/texas-ecoregions-habitats-guide": {
    title: "Texas Ecoregions: Habitats, Landscapes & Wildlife Guide",
    description: "Explore Texas ecoregions from Piney Woods and prairies to Edwards Plateau, South Texas brush, desert and mountains, with habitats and wildlife by region.",
  },
  "/article/texas-home-architecture-regions": {
    title: "Texas Home Styles: Ranch, Hill Country, Craftsman & More",
    description: "Compare Texas home styles and regional architecture, including ranch, Hill Country, Craftsman, Spanish-influenced and Gulf Coast designs.",
  },
  "/article/texas-prairies-grasslands-guide": {
    title: "Texas Prairies & Grasslands: Regions, Plants & Wildlife",
    description: "Explore Texas prairies and grasslands, including Blackland Prairie, coastal prairie and High Plains habitats, with plants, wildlife and landscape context.",
  },
  "/article/texas-ranch-to-market-roads-explained": {
    title: "What Does RM Mean on Texas Roads? Ranch-to-Market Roads",
    description: "RM means Ranch-to-Market Road in Texas. Learn how RM roads differ from FM roads, where they are used and how TxDOT designates them.",
  },
  "/things-unique-to-texas/texas-brands": {
    title: "Famous Texas Brands: H-E-B, Buc-ee's, Whataburger & More",
    description: "Explore famous and iconic Texas brands, from H-E-B, Buc-ee's and Whataburger to retailers, food companies and businesses closely identified with Texas.",
  },
  "/sports-venues/high-school-football": {
    title: "Texas High School Football Stadiums: Best Venues & Guides",
    description: "Explore Texas high school football stadiums with venue guides, locations, parking and game-day context for notable stadiums across the state.",
  },
  "/sports-venue/whataburger-field": {
    title: "Whataburger Field Corpus Christi: Parking, Map & Events",
    description: "Plan a Whataburger Field visit in Corpus Christi with parking, map, arrival, ticket and event information for Corpus Christi Hooks baseball games.",
  },
  "/texas-food-history": {
    title: "Texas Food History: Barbecue, Tex-Mex, Chili & More",
    description: "Explore the history of Texas food through barbecue, Tex-Mex, chili, Czech and German traditions, Gulf seafood and regional dishes across the state.",
  },
  "/event/burnet-bluebonnet-festival": {
    title: "Burnet Bluebonnet Festival 2027: Dates, Schedule & Guide",
    description: "Burnet's Bluebonnet Festival runs April 9-11, 2027. See official date guidance, schedule planning, downtown Burnet details and Hill Country trip tips.",
  },
  "/event/chappell-hill-bluebonnet-festival": {
    title: "Chappell Hill Bluebonnet Festival 2027: Dates & Guide",
    description: "The Official State of Texas Bluebonnet Festival returns to Chappell Hill April 10-11, 2027. See dates, parking, schedule and Washington County planning.",
  },
  "/event/buc-days": {
    title: "Buc Days 2027: Corpus Christi Dates, Rodeo & Carnival",
    description: "Buc Days runs April 29-May 9, 2027 in Corpus Christi. Plan around Rodeo Corpus Christi, parades, carnival attractions, concerts and official schedules.",
  },
  "/event/poteet-strawberry-festival": {
    title: "Poteet Strawberry Festival 2027: Date Status & Visitor Guide",
    description: "Planning Poteet Strawberry Festival 2027? The organizer says the 80th annual dates are coming soon. Check the latest official date status and visitor guide.",
  },
  "/county/palo-pinto": {
    title: "Palo Pinto County, Texas: Population, Acres & County Guide",
    description: "Explore Palo Pinto County with population, land area, county seat, communities, geography, official links and practical local-reference information.",
  },
  "/article/lake-whitney-water-system-guide": {
    title: "Lake Whitney Texas: Brazos River Reservoir & Water Guide",
    description: "Understand Lake Whitney as a Brazos River reservoir, including flood control, water supply, recreation, dam context and how the lake fits the larger basin.",
  },
  "/article/texas-jobs-economy-industries": {
    title: "Texas Economy & Jobs: Major Industries, Regions & Growth",
    description: "Explore the Texas economy by major industries, jobs and regions, from energy and manufacturing to technology, health care, trade and agriculture.",
  },
  "/county/lamb": {
    title: "Lamb County, Texas: Population, County Seat & Local Guide",
    description: "Explore Lamb County, Texas with population, county seat, communities, land area, geography, official links and practical local-reference information.",
  },
  "/event/great-american-scrapbook-convention": {
    title: "Great American Scrapbook Convention: Mesquite Visitor Guide",
    description: "Plan the Great American Scrapbook Convention in Mesquite with event information, venue guidance, official sources and practical Dallas-area trip planning.",
  },
  "/events/big-bend-events": {
    title: "Big Bend Events & Festivals: Far West Texas Calendar Guide",
    description: "Find Big Bend and Far West Texas events with festival, community, arts and outdoor planning guidance for Alpine, Marfa, Terlingua and nearby towns.",
  },
  "/sports-venue/constellation-field": {
    title: "Constellation Field Sugar Land: Parking, Map & Events",
    description: "Plan a Constellation Field visit in Sugar Land with parking, map, arrival, ticket and event information for Space Cowboys baseball and other stadium events.",
  },
  "/sports-venue/ford-center-at-the-star": {
    title: "Ford Center at The Star: Parking, Map & Events",
    description: "Plan a Ford Center at The Star visit in Frisco with parking, map, arrival and event information for football, practices, tournaments and special events.",
  },
  "/sports-venue/houston-motorsports-park": {
    title: "Houston Motorsports Park: Racing, Schedule & Visitor Guide",
    description: "Plan a Houston Motorsports Park visit with racing, event, arrival, map and official-source guidance for the motorsports venue in the Houston area.",
  },
  "/sports-venue/texas-motorplex": {
    title: "Texas Motorplex Ennis: Drag Racing, Events & Visitor Guide",
    description: "Plan a Texas Motorplex visit in Ennis with drag-racing event, parking, map, arrival and official-source guidance for race weekends and special events.",
  },
  "/sports-venue/ufcu-stadium": {
    title: "UFCU Stadium San Marcos: Parking, Map & Events",
    description: "Plan a UFCU Stadium visit in San Marcos with parking, map, arrival and event information for Texas State football and other stadium events.",
  },
  "/sports-venues/baseball": {
    title: "Texas Baseball Stadiums & Ballparks: Venue Guides",
    description: "Explore Texas baseball stadiums and ballparks with venue guides, locations, parking and game-day planning for professional, college and other notable fields.",
  },
  "/texas-symbols/fruit": {
    title: "Texas State Fruit: Texas Red Grapefruit Facts & History",
    description: "Texas Red Grapefruit is the official state fruit. Learn when Texas adopted it, why the Rio Grande Valley matters and how grapefruit became a state symbol.",
  },
  "/texas-symbols/pepper": {
    title: "Texas State Pepper: Jalapeño Facts & State Symbol History",
    description: "The jalapeño is the official Texas state pepper. Learn when it was designated, its place in Texas food culture and how it differs from the native pepper.",
  },
  "/texas-symbols/shell": {
    title: "Texas State Shell: Lightning Whelk Facts & Gulf Coast Guide",
    description: "The lightning whelk is the official Texas state shell. Learn its designation, distinctive left-opening shell and connection to the Texas Gulf Coast.",
  },
  "/texas-vs/georgia": {
    title: "Texas vs Georgia: Cost of Living, Taxes, Climate & Lifestyle",
    description: "Compare Texas and Georgia on cost of living, taxes, housing, climate, jobs, geography and daily life using a practical side-by-side state guide.",
  },
  "/texas-vs/ohio": {
    title: "Texas vs Ohio: Cost of Living, Taxes, Climate & Lifestyle",
    description: "Compare Texas and Ohio on cost of living, taxes, housing, climate, jobs, geography and daily life with a practical side-by-side state guide.",
  },
  "/texas-vs/tennessee": {
    title: "Texas vs Tennessee: Cost of Living, Taxes & Lifestyle",
    description: "Compare Texas and Tennessee on cost of living, taxes, housing, climate, jobs, geography and daily life with a practical side-by-side state guide.",
  },
  "/events/rodeos": {
    title: "Texas Rodeos: Major Events, Calendar & Visitor Guides",
    description: "Explore Texas rodeos with major event guides, locations, seasonal planning and links to individual rodeo pages across the state.",
  },
  "/sports-venue/rice-stadium": {
    title: "Rice Stadium Houston: Parking, Map & Events",
    description: "Plan a Rice Stadium visit in Houston with parking, map, arrival and event information for Rice football and other stadium events.",
  },
  "/sports-venue/tdecu-stadium": {
    title: "TDECU Stadium Houston: Parking, Map & Events",
    description: "Plan a TDECU Stadium visit in Houston with parking, map, arrival and event information for Houston Cougars football and other stadium events.",
  },

  "/county/bowie": {
    title: "Bowie County, Texas: Population, County Seat & Local Guide",
    description: "Explore Bowie County, Texas with population, county seat, communities, land area, geography, maps, official links and practical local-reference information.",
  },
  "/county/burnet": {
    title: "Burnet County, Texas: Population, County Seat & Local Guide",
    description: "Explore Burnet County, Texas with population, county seat, communities, land area, geography, maps, official links and practical local-reference information.",
  },
  "/county/erath": {
    title: "Erath County, Texas: Population, County Seat & Local Guide",
    description: "Explore Erath County, Texas with population, county seat, communities, land area, geography, maps, official links and practical local-reference information.",
  },
  "/county/henderson": {
    title: "Henderson County, Texas: Population, County Seat & Local Guide",
    description: "Explore Henderson County, Texas with population, county seat, communities, land area, geography, maps, official links and practical local-reference information.",
  },
  "/county/jasper": {
    title: "Jasper County, Texas: Population, County Seat & Local Guide",
    description: "Explore Jasper County, Texas with population, county seat, communities, land area, geography, maps, official links and practical local-reference information.",
  },
  "/county/orange": {
    title: "Orange County, Texas: Population, County Seat & Local Guide",
    description: "Explore Orange County, Texas with population, county seat, communities, land area, geography, maps, official links and practical local-reference information.",
  },
  "/county/panola": {
    title: "Panola County, Texas: Population, County Seat & Local Guide",
    description: "Explore Panola County, Texas with population, county seat, communities, land area, geography, maps, official links and practical local-reference information.",
  },
  "/county/refugio": {
    title: "Refugio County, Texas: Population, County Seat & Local Guide",
    description: "Explore Refugio County, Texas with population, county seat, communities, land area, geography, maps, official links and practical local-reference information.",
  },
  "/explore/painted-churches/guides/painted-churches-weekend-hours": {
    title: "Painted Churches of Texas: Weekend Hours & Tour Planning",
    description: "Plan a weekend visit to Texas Painted Churches with opening-hour guidance, church-by-church stops, etiquette and official sources to check before you drive.",
  },
  "/fishing/lakes/sam-rayburn-reservoir/fish": {
    title: "Sam Rayburn Reservoir Fish Species: Bass, Crappie & More",
    description: "See common fish species in Sam Rayburn Reservoir, including largemouth bass, crappie and catfish, with practical Texas fishing and lake context.",
  },
  "/sports-venue/momentum-bank-ballpark": {
    title: "Momentum Bank Ballpark: Midland RockHounds Stadium Guide",
    description: "Plan a Momentum Bank Ballpark visit in Midland with RockHounds baseball, parking, map, arrival, ticket and event information from official sources.",
  },
  "/sports-venue/lone-star-park": {
    title: "Lone Star Park Grand Prairie: Racing, Tickets & Visitor Guide",
    description: "Plan a Lone Star Park visit in Grand Prairie with horse-racing, ticket, parking, map, arrival and event information from official venue sources.",
  },
  "/sports-venue/sun-bowl-stadium": {
    title: "Sun Bowl Stadium El Paso: Parking, Map & Events",
    description: "Plan a Sun Bowl Stadium visit in El Paso with parking, map, arrival and event information for UTEP football, the Sun Bowl and other stadium events.",
  },
  "/sports-venue/college-park-center": {
    title: "College Park Center Arlington: Parking, Map & Events",
    description: "Plan a College Park Center visit in Arlington with parking, map, arrival, ticket and event information for UT Arlington basketball and arena events.",
  },
  "/sports-venue/unt-coliseum": {
    title: "UNT Coliseum (Super Pit): Parking, Map & Events",
    description: "Plan a UNT Coliseum visit in Denton with parking, map, arrival and event information for North Texas basketball and other Super Pit events.",
  },
  "/texas-symbols/amphibian": {
    title: "Texas State Amphibian: Texas Toad Facts & History",
    description: "The Texas toad is the official state amphibian. Learn about its designation, habitat, range, identifying traits and place among Texas state symbols.",
  },
  "/texas-symbols/cobbler": {
    title: "Texas State Cobbler: Peach Cobbler Facts & History",
    description: "Peach cobbler is the official Texas state cobbler. Learn about its designation, Texas peach traditions and how the dessert became a state symbol.",
  },
  "/texas-symbols/dinosaur": {
    title: "Texas State Dinosaur: Paluxysaurus Facts & History",
    description: "Learn about the official Texas state dinosaur, Paluxysaurus, its designation, fossil history, Texas connections and place among state symbols.",
  },
  "/texas-vs/utah": {
    title: "Texas vs Utah: Cost of Living, Climate, Taxes & Lifestyle",
    description: "Compare Texas and Utah on cost of living, taxes, housing, climate, jobs, geography and daily life with a practical side-by-side state guide.",
  },
  "/texas-vs/south-carolina": {
    title: "Texas vs South Carolina: Cost, Taxes, Climate & Lifestyle",
    description: "Compare Texas and South Carolina on cost of living, taxes, housing, climate, jobs, geography and daily life with a practical side-by-side state guide.",
  },

  "/event/addison-oktoberfest": {
    title: "Addison Oktoberfest: Dates, Hours, Tickets & Parking",
    description: "Plan Addison Oktoberfest with the latest confirmed dates, festival hours, tickets, parking, hotel and official planning links while the next occurrence is pending.",
  },
  "/texas-state-fair": {
    title: "State Fair of Texas 2026: Dates, Hours, Schedule & Tickets",
    description: "State Fair of Texas 2026 runs Sept. 25-Oct. 18 at Fair Park in Dallas. Check daily hours, schedule, tickets, DART, parking, food, rides and events.",
  },
  "/article/el-paso-county-missions-rio-grande-texas": {
    title: "El Paso County Missions & Rio Grande: Borderlands History Guide",
    description: "Explore El Paso County through the Rio Grande, Ysleta Mission, borderlands history, communities and West Texas geography.",
  },
  "/article/texas-barbecue-styles-explained": {
    title: "Texas Barbecue Styles: Central, East, South & West Texas BBQ",
    description: "Compare Texas barbecue styles by region, from Central Texas brisket and East Texas barbecue to South and West Texas traditions, meats and cooking methods.",
  },
  "/article/texas-business-routes-explained": {
    title: "What Is a Business Highway? Texas Business Routes Explained",
    description: "Learn what a business highway or business route is, why older highway alignments run through towns, and how Texas business routes, loops and signs work.",
  },
  "/article/texas-culture-social-customs-newcomers": {
    title: "Texas Culture & Traditions: Newcomer Guide to Social Customs",
    description: "Understand Texas culture, traditions and everyday social customs, including regional differences, greetings, food, sports, community events and local etiquette.",
  },
  "/things-unique-to-texas": {
    title: "What Is Texas Known For? Iconic Foods, Places & Traditions",
    description: "Explore things strongly associated with Texas, including barbecue, rodeos, bluebonnets, football, ranch culture, music, iconic brands and distinctive landscapes.",
  },
  "/destination/natural-bridge-wildlife-ranch": {
    title: "Natural Bridge Wildlife Ranch: Tickets, Hours & Visitor Guide",
    description: "Plan a Natural Bridge Wildlife Ranch visit near San Antonio with ticket, hours, drive-through safari, arrival and official-site planning information.",
  },
  "/destination/exotic-resort-zoo-johnson-city": {
    title: "Exotic Resort Zoo Johnson City: Tickets, Safari & Hours",
    description: "Plan the Exotic Resort Zoo in Johnson City with guided and self-drive safari options, current ticket guidance, hours, petting zoo, cabins and official links.",
  },
  "/destination/reptilandia-johnson-city": {
    title: "Reptilandia Johnson City: Tickets, Hours & Reptile Zoo Guide",
    description: "Plan Reptilandia in Johnson City with ticket guidance, current hours, eight reptile biomes, indoor exhibits, accessibility and family trip details.",
  },
  "/destination/pedernales-river-nature-park-johnson-city": {
    title: "Pedernales River Nature Park: Swimming, Fishing & Hours",
    description: "Plan Pedernales River Nature Park in Johnson City with current LCRA hours and fees, swimming, fishing, paddling, trails, pavilions and park details.",
  },
  "/event/lone-star-cowboy-poetry-gathering-bastrop": {
    title: "Lone Star Cowboy Poetry Gathering 2027: Bastrop Dates & Guide",
    description: "The Lone Star Cowboy Poetry Gathering returns to Bastrop Sept. 3-4, 2027. Find venue, schedule, ticket and official planning links.",
  },
  "/event/schulenburg-festival": {
    title: "Schulenburg Festival 2027: Projected Dates & Visitor Guide",
    description: "Plan the Schulenburg Festival with projected Aug. 5-8, 2027 dates, recent schedule patterns, rodeo, parade, admission, family activities and Fayette County trip ideas.",
  },
  "/event/terlingua-international-chili-championship": {
    title: "Terlingua International Chili Championship: Dates & Visitor Guide",
    description: "Plan the Terlingua International Chili Championship with event, schedule, arrival, official-source and Big Bend visitor information.",
  },
  "/sports-venue/cotton-bowl-stadium": {
    title: "Cotton Bowl Stadium Dallas: Parking, Map & Events",
    description: "Plan a Cotton Bowl Stadium visit at Fair Park in Dallas with parking, map, arrival, event and official venue information.",
  },
  "/sports-venue/datcu-stadium": {
    // 2026-10-29 GSC: 451 impressions at avg. position 9.42, 0 clicks;
    // capacity variants prominent. UNT Athletics confirms 30,100 seats.
    title: "DATCU Stadium: Capacity, Parking & UNT Football",
    description: "DATCU Stadium in Denton seats 30,100 for UNT football. Find current capacity, parking, stadium map, arrival guidance and official Mean Green sources.",
  },
  "/sports-venue/jamail-texas-swimming-center": {
    title: "Lee & Joe Jamail Texas Swimming Center: Parking & Events",
    description: "Plan a Jamail Texas Swimming Center visit in Austin with parking, arrival, meet, venue and official University of Texas event information.",
  },
  "/sports-venue/tpc-san-antonio": {
    title: "TPC San Antonio: Golf Courses, Tournaments & Visitor Guide",
    description: "Explore TPC San Antonio with course, tournament, resort-area and visitor-planning information plus official golf and venue links.",
  },
  "/texas-country-outlaw": {
    title: "Texas Outlaw Country: Artists, History & Texas Country Sound",
    description: "Explore Texas outlaw country and Texas country music through influential artists, scenes, venues and the sound that grew beyond Nashville conventions.",
  },
  "/texas-vs/louisiana": {
    title: "Texas vs Louisiana: Cost of Living, Taxes, Climate & Lifestyle",
    description: "Compare Texas and Louisiana on cost of living, taxes, housing, climate, jobs, geography and daily life with a practical side-by-side state guide.",
  },
  "/texas-symbols/tree": {
    title: "Texas State Tree: Pecan Tree Facts & State Symbol History",
    description: "The pecan is the official Texas state tree. Learn its designation, history, habitat, uses and place among the official symbols of Texas.",
  },
  "/destination/mckinney-falls-state-park": {
    title: "McKinney Falls State Park: Trails, Camping & Austin Visitor Guide",
    description: "Plan McKinney Falls State Park near Austin with trails, waterfalls, camping, swimming, reservations, maps and official Texas State Parks information.",
  },

  "/event/kerrville-folk-festival": {
    title: "Kerrville Folk Festival 2027: Schedule, Tickets & Visitor Guide",
    description: "Plan the 2027 Kerrville Folk Festival at Quiet Valley Ranch with schedule, ticket, camping, arrival and official festival information.",
  },
  "/article/texas-caverns-caves-first-timers-guide": {
    title: "Caverns in Texas: Public Caves, Tours & First-Timer Guide",
    description: "Find Texas caverns and caves open to the public, compare tour experiences and plan a first visit with location, access and official-site guidance.",
  },
  "/explore/painted-churches-plan": {
    title: "Painted Churches of Texas Tour: Schulenburg Route & Trip Planner",
    description: "Plan a one-day Painted Churches of Texas self-guided route from Schulenburg through Dubina, Ammannsville, High Hill and Praha, with visitor guidance and map links.",
  },
  "/texas-disabled-veteran-property-tax-calculator": {
    title: "Texas Disabled Veteran Property Tax Calculator & Exemption Guide",
    description: "Estimate the tax effect of a verified Texas disabled-veteran property-tax exemption amount using official local taxing-unit rates that apply to the property.",
  },
  "/article/texas-highway-designations-explained": {
    title: "Texas Road Names Explained: FM, RM, SH, Loops & Spurs",
    description: "Learn what FM, RM, SH, loops, spurs and other Texas highway designations mean, how the road system is named and where each designation is used.",
  },
  "/article/possum-kingdom-water-system-guide": {
    title: "Possum Kingdom Lake: Water Level, Brazos River Authority & Guide",
    description: "Understand Possum Kingdom Lake water management, current-level resources, Brazos River Authority ownership and the reservoir system behind the lake.",
  },
  "/texas-data/school-district-tax-rates": {
    title: "Texas School District Property Tax Rates: Comptroller Data",
    description: "Compare selected Texas school-district adopted property-tax rates from the statewide Comptroller dataset, with source and year context for each figure.",
  },
  "/sports-venue/amarillo-national-center": {
    title: "Amarillo National Center: Events, Parking & Visitor Guide",
    description: "Plan an Amarillo National Center visit with event, parking, arrival, address and official venue information for the Tri-State Fairgrounds complex.",
  },
  "/sports-venue/eagles-canyon-raceway": {
    title: "Eagles Canyon Raceway: Track Map, Events & Visitor Guide",
    description: "Plan an Eagles Canyon Raceway visit with track, event, arrival, map and official motorsports information for the Decatur-area road course.",
  },
  "/sports-venue/expo-center-taylor-county": {
    title: "Taylor County Expo Center: Events, Parking & Abilene Guide",
    description: "Plan a Taylor County Expo Center visit in Abilene with event, parking, arrival, address and official venue information.",
  },
  "/texas-symbols/motto": {
    title: "Texas State Motto: Friendship Meaning, History & Facts",
    description: "Learn the official Texas state motto, what Friendship means in Texas history and how the motto fits among the state's official symbols.",
  },
  "/texas-symbols/horse": {
    title: "Texas State Horse: American Quarter Horse Facts & History",
    description: "Learn about the American Quarter Horse as an official Texas state symbol, including its designation, history and connection to Texas ranching culture.",
  },
  "/texas-vs/kentucky": {
    title: "Texas vs Kentucky: Cost of Living, Taxes, Climate & Lifestyle",
    description: "Compare Texas and Kentucky on cost of living, taxes, housing, climate, jobs, geography and day-to-day lifestyle in a practical side-by-side guide.",
  },
  "/texas-vs/west-virginia": {
    title: "Texas vs West Virginia: Cost of Living, Taxes & Lifestyle",
    description: "Compare Texas and West Virginia on cost of living, taxes, housing, climate, jobs, geography and daily life in a practical side-by-side state guide.",
  },
  "/article/texas-courthouse-architecture-guide": {
    title: "Texas Courthouse Architecture: Styles, History & Buildings Guide",
    description: "Explore Texas courthouse architecture by style and era, from Romanesque and Classical designs to regional materials, historic squares and preservation.",
  },
  "/article/texas-railroads-town-growth-explained": {
    title: "Texas Railroad Towns: How Rail Lines Shaped City Growth",
    description: "See how railroads shaped Texas town growth, depot districts, commerce and settlement patterns as rail lines redirected travel and trade across the state.",
  },
  "/event/great-texas-balloon-race": {
    title: "Great Texas Balloon Race: Dates, Tickets & Longview Guide",
    description: "Plan the Great Texas Balloon Race in Longview with the latest organizer date status, ticket information, balloon events and official planning links.",
  },
  "/sports-venue/freeman-coliseum": {
    title: "Freeman Coliseum San Antonio: Parking, Events & Visitor Guide",
    description: "Plan a Freeman Coliseum visit in San Antonio with parking, directions, event and official venue information for arena shows and community events.",
  },
  "/sports-venue/hodgetown": {
    title: "HODGETOWN Amarillo: Parking, Tickets & Sod Poodles Games",
    description: "Plan a HODGETOWN visit in Amarillo with parking, tickets, directions and event information for Amarillo Sod Poodles baseball and ballpark events.",
  },
  "/sports-venue/reckling-park": {
    title: "Reckling Park Houston: Parking, Tickets & Rice Baseball",
    description: "Plan a Reckling Park visit in Houston with parking, tickets, directions and official Rice baseball venue information.",
  },
  "/sports-venue/southwest-university-park": {
    title: "Southwest University Park El Paso: Parking, Tickets & Baseball",
    description: "Plan a Southwest University Park visit in El Paso with parking, tickets, directions and event information for El Paso Chihuahuas baseball.",
  },
  "/sports-venue/ufcu-disch-falk-field": {
    title: "UFCU Disch-Falk Field Austin: Parking, Tickets & Texas Baseball",
    description: "Plan a UFCU Disch-Falk Field visit in Austin with parking, tickets, directions and official Texas Longhorns baseball venue information.",
  },
  "/sports-venue/don-haskins-center": {
    // 2026-10-29 GSC: 229 impressions, zero clicks, position 14.80.
    // Official UTEP Athletics verifies 12,000 seats and the page already explains it.
    title: "Don Haskins Center: Capacity, Parking & UTEP Events",
    description: "Don Haskins Center in El Paso seats 12,000 for UTEP basketball. Find parking, arena entry, visitor guidance and official event and ticket information.",
  },
  "/texas-symbols/nickname": {
    title: "Texas State Nickname: Why Texas Is the Lone Star State",
    description: "Learn why Texas is called the Lone Star State, how the nickname connects to the state flag and independence, and its place among Texas symbols.",
  },
  "/texas-symbols/grass": {
    title: "Texas State Grass: Sideoats Grama Facts & History",
    description: "Learn about sideoats grama, the official Texas state grass, including its designation, range, habitat and role in Texas prairie landscapes.",
  },
  "/texas-symbols/sea-turtle": {
    title: "Texas State Sea Turtle: Kemp's Ridley Facts & History",
    description: "Learn about Kemp's ridley, the official Texas state sea turtle, including its designation, Gulf Coast habitat, nesting and conservation context.",
  },
  "/texas-vs/nebraska": {
    title: "Texas vs Nebraska: Cost of Living, Taxes, Climate & Lifestyle",
    description: "Compare Texas and Nebraska on cost of living, taxes, housing, climate, jobs, geography and daily life in a practical side-by-side state guide.",
  },
  "/article/texas-brazos-river-guide": {
    title: "Brazos River Texas: Basin, Tributaries, Lakes & Gulf Guide",
    description: "Follow the Brazos River across Texas from its upper forks to the Gulf, with major tributaries, reservoirs, basin geography and water-planning context.",
  },
  "/article/texas-guadalupe-river-guide": {
    title: "Guadalupe River Texas: Canyon Lake, Springs & Basin Guide",
    description: "Follow the Guadalupe River from the Hill Country to San Antonio Bay, including Canyon Lake, spring-fed tributaries, aquifers, access and basin geography.",
  },
  "/article/texas-trinity-river-guide": {
    title: "Trinity River Texas: Dallas-Fort Worth, Basin & Gulf Guide",
    description: "Follow the Trinity River through North Texas toward Trinity Bay, with its forks, Dallas-Fort Worth watershed, reservoirs and basin geography explained.",
  },
  "/texas-homecoming-mums": {
    title: "Texas Homecoming Mums: History, Meaning, Colors & Traditions",
    description: "Texas homecoming mums explained: history, colors, senior traditions, garters, costs, DIY construction, preservation, etiquette and modern school customs.",
  },
  "/sports-venue/jones-att-stadium": {
    title: "Jones AT&T Stadium (Now Galaxy Stadium): Texas Tech Guide",
    description: "Looking for Jones AT&T Stadium? Texas Tech's Lubbock football venue is now Galaxy Stadium. Get parking, map, arrival, events and official planning links.",
  },
  "/explore/painted-churches": {
    title: "Painted Churches of Texas: Complete Statewide Guide",
    description: "Explore the Painted Churches of Texas with verified church profiles, history, architecture, photos and visitor information, from the Schulenburg cluster to churches statewide.",
  },
} : {};


// Dec 8 scoped GSC cohort: complete search descriptions without changing titles or index policy.
const TEXASDEFINED_GSC_RECOVERY_DESCRIPTIONS: Record<string, string> = import.meta.env.SSR ? {
  "/article/texas-household-pests-guide": "Identify common Texas household pests, reduce conditions that attract them, and know when to contact a licensed pest-control professional.",
  "/destination/big-bend-ranch-state-park": "Plan a Big Bend Ranch State Park trip with rugged desert roads, trails, Rio Grande access, remote camping and practical safety guidance.",
  "/property-tax/county/angelina": "Find Angelina County appraisal and property-tax resources: property search, exemptions, protests, payment offices and tax-rate information.",
  "/destination/coleman": "Explore Coleman, Texas, with its historic downtown, county courthouse, regional heritage and practical travel ideas for west-central Texas.",
  "/article/adopting-a-dog-in-texas": "Plan a Texas dog adoption with shelter research, household matching, rabies requirements and practical preparation for bringing a dog home.",
  "/destination/whirlyball-hurst": "Explore WhirlyBall Hurst, a Tarrant County indoor team game combining bumper-style vehicles, scoops and ball play. Check venue details before visiting.",
  "/destination/buffalo-lake-national-wildlife-refuge": "Explore Buffalo Lake National Wildlife Refuge near Umbarger, a largely dry former reservoir with High Plains grassland and wildlife-viewing opportunities.",
  "/destination/copper-breaks-state-park-rv-area": "Plan RV camping at Copper Breaks State Park's Comanche Camping Area, with water and electric sites, trails and reservation guidance.",
  "/article/taking-your-dog-to-texas-state-parks": "Plan a dog-friendly Texas state park trip with park-specific pet rules, leash requirements, trail access and heat and water precautions.",
  "/destination/mineola": "Explore Mineola, Texas, with a historic railroad downtown, Wood County heritage and the city's nature preserve along the Sabine River.",
  "/destination/fannin-battleground": "Explore Fannin Battleground in Goliad County, the landscape of the 1836 Battle of Coleto, with Texas Revolution history and visitor guidance.",
  "/article/texas-lighthouses-complete-guide": "Explore Texas Gulf Coast lighthouses, surviving towers, lost lights, maritime history and the visitor access available at each site.",
  "/destination/south-padre-island-sandcastle-trail": "Follow South Padre Island's sandcastle trail, with public sand sculptures and practical island trip-planning guidance.",
  "/texas-property-tax-estimator": "Estimate Texas property taxes using reported county, city, school and special-district rates. Select only rates that apply to your parcel.",
  "/texas-vs/missouri": "Compare Texas and Missouri on state income taxes, housing, jobs, climate, transportation and local living costs with official sources.",
  "/destination/houston-botanic-garden": "Plan a Houston Botanic Garden visit near Sims Bayou, with plant collections, coastal prairie, wetlands and official visitor information.",
  "/destination/big-boggy-national-wildlife-refuge": "Big Boggy National Wildlife Refuge is closed to general public recreation. Check federal rules for limited seasonal waterfowl hunting and creek fishing.",
} : {};

type DiscoverImageOverride = {
  src: string;
  type: string;
  width: number;
  height: number;
};

// Compact allowlist keeps route-specific Discover media out of the main bundle's
// large object-literal path inventory while retaining exact route qualification.
const TEXASDEFINED_DISCOVER_IMAGE_KEYS =
  "|ev:chappell-hill-bluebonnet-festival|a:ima-hogg-texas-legacy|a:camping-in-texas-with-your-dog|a:texas-high-school-football-scores-schedules|a:best-lighthouses-to-visit-in-texas|a:texas-medal-of-honor-heroes|a:texas-red-river-war-guide|a:republic-of-texas-government-trail|a:brazoria-plantations-slavery-emancipation-history|a:texas-frontier-forts-road-trip|c:collin|c:crockett|c:dickens|d:zapata-county-museum-history|s:xtreme-raceway-park|s:freeman-coliseum|s:eagle-stadium-allen|s:mesquite-memorial-stadium|d:fossil-rim-wildlife-center|d:sea-life-san-antonio-aquarium|d:san-antonio-aquarium|d:houston-interactive-aquarium-animal-preserve|d:ut-marine-science-institute-patton-center|d:texas-hill-country-olive-co|d:brazos-bend-state-park|d:devils-river-state-natural-area|d:lake-corpus-christi-state-park|d:science-mill-johnson-city|d:southern-pacific-passenger-depot-del-rio|d:stephen-f-austin-experimental-forest|d:silent-wings-museum-lubbock|d:governor-jim-hogg-city-park-quitman|d:messina-hof-hill-country|d:blanton-museum-of-art-austin|d:umlauf-sculpture-garden-museum-austin|d:texas-science-natural-history-museum-austin|d:dr-pepper-museum-waco|d:texas-ranger-hall-of-fame-museum-waco|d:my-story-museum-crystal-city|d:gonzales|d:clifton|d:la-grange|p:high-hill-nativity-of-mary|p:dubina-saints-cyril-methodius|p:umbarger-st-marys-catholic-church|p:lindsay-st-peters-catholic-church|p:fredericksburg-st-marys-catholic-church|";

function texasDefinedDiscoverImageOverride(canonicalPath?: string): DiscoverImageOverride | undefined {
  if (!canonicalPath) return undefined;
  if (canonicalPath === "/article/texas-ecoregions-habitats-guide") {
    return { src: "/images/editorial/texas-ecoregions-habitats.jpg", type: "image/jpeg", width: 1600, height: 2133 };
  }

  const firstSlash = canonicalPath.indexOf("/", 1);
  if (firstSlash < 0) return undefined;
  const root = canonicalPath.slice(1, firstSlash);
  const slug = canonicalPath.slice(canonicalPath.lastIndexOf("/") + 1);
  const prefix =
    root === "article" ? "a" :
    root === "destination" ? "d" :
    root === "event" ? "ev" :
    root === "county" ? "c" :
    root === "sports-venue" ? "s" :
    canonicalPath.startsWith("/explore/painted-churches/") ? "p" : "";
  if (!prefix || !TEXASDEFINED_DISCOVER_IMAGE_KEYS.includes(`|${prefix}:${slug}|`)) return undefined;

  const fileSlug = canonicalPath === "/county/collin" ? "collin-county" : slug;
  return { src: `/images/discover/${fileSlug}.webp`, type: "image/webp", width: 1600, height: 900 };
}

const SOCIAL_IMAGE_FALLBACKS: Partial<Record<BrandConfig["identity"]["id"], { src: string; alt: string; type: string }>> = {
  texasdefined: {
    src: "/images/state-parks/palo-duro-canyon-state-park.jpg",
    alt: "Palo Duro Canyon, one of the landscapes that define Texas",
    type: "image/jpeg",
  },
};

function cleanMetaText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}


export function absoluteUrl(brand: BrandConfig, value: string) {
  if (/^https?:\/\//i.test(value)) return value;
  const path = value.startsWith("/") ? value : `/${value}`;
  return `https://${brand.identity.domain}${path}`;
}

export function buildMeta(brand: BrandConfig, page: PageSeo) {
  const technicalOverride = brand.identity.id === "texasdefined" && page.canonicalPath
    ? TEXASDEFINED_GSC_SSR_OVERRIDES[page.canonicalPath] ?? TEXASDEFINED_THANKSGIVING_SEO_OVERRIDES[page.canonicalPath] ?? TEXASDEFINED_TECHNICAL_SEO_OVERRIDES[page.canonicalPath]
    : undefined;
  const rawTitle = technicalOverride?.title ?? page.title;
  const recoveryDescription = brand.identity.id === "texasdefined" && page.canonicalPath
    ? TEXASDEFINED_GSC_RECOVERY_DESCRIPTIONS[page.canonicalPath]
    : undefined;
  const rawDescription = recoveryDescription ?? technicalOverride?.description ?? page.description;
  const governedSnippet = brand.identity.id === "texasdefined"
    ? resolveEventSnippet({
        canonicalPath: page.canonicalPath,
        title: rawTitle,
        description: rawDescription,
        eventOccurrenceEndDate: page.eventOccurrenceEndDate,
        eventName: page.eventName,
      }, () => texasEventDateKey())
    : { title: rawTitle, description: rawDescription };
  const pageTitle = cleanMetaText(governedSnippet.title);
  const description = cleanMetaDescription(governedSnippet.description, META_DESCRIPTION_MAX_LENGTH);
  // Count the literal template separator, including its leading space.
  // cleanMetaText() trims that space and can silently create 69-character titles.
  const titleTemplateOverhead = brand.seo.titleTemplate.replace("%s", "").length;
  // Bing's title-length audit found long snippets. Keep the primary subject first
  // and reserve space for the publisher suffix without changing the page H1.
  const maxPageTitleLength = brand.identity.id === "texasdefined" ? Math.max(24, 68 - titleTemplateOverhead) : Number.POSITIVE_INFINITY;
  const budgetedPageTitle = pageTitle.length > maxPageTitleLength
    ? pageTitle.slice(0, maxPageTitleLength + 1)
      .replace(/\s+\S*$/, "")
      // Never ship an automatically shortened search title ending in dangling glue.
      .replace(/(?:\s+(?:and|or|of|for|to|with|in|at|the)|\s+&)$/i, "")
      .trim()
      // No-space titles must not exceed the budget even without a word break.
      .slice(0, maxPageTitleLength)
    : pageTitle; // A short complete title like "Worth Pulling Over For" is preserved.
  // Prefer a complete, concise subject over a redundant publisher suffix.
  // A title such as "District 6-6A Football: 2026 Teams, Schedule & Tickets"
  // fits Bing's length guidance on its own, but loses "Tickets" if we reserve
  // space for "| Texas Defined". Preserve the complete subject in that case.
  const preserveCompleteTitle = brand.identity.id === "texasdefined"
    && pageTitle.length > maxPageTitleLength && pageTitle.length <= 68;
  const fullTitle = preserveCompleteTitle
    ? pageTitle
    : cleanMetaText(brand.seo.titleTemplate.replace("%s", budgetedPageTitle));
  const canonicalUrl = page.canonicalPath ? absoluteUrl(brand, page.canonicalPath) : undefined;
  const fallbackImage = SOCIAL_IMAGE_FALLBACKS[brand.identity.id];
  const discoverImage = brand.identity.id === "texasdefined"
    ? texasDefinedDiscoverImageOverride(page.canonicalPath)
    : undefined;
  const image = discoverImage
    ? { src: discoverImage.src, alt: page.imageAlt, type: discoverImage.type }
    : page.image
      ? { src: page.image, alt: page.imageAlt, type: page.imageType }
      : fallbackImage;
  const imageUrl = image ? absoluteUrl(brand, image.src) : undefined;
  const imageWidth = discoverImage?.width ?? page.imageWidth;
  const imageHeight = discoverImage?.height ?? page.imageHeight;
  const robots = page.robots ?? (page.canonicalPath ? DEFAULT_INDEX_ROBOTS : undefined);
  const meta: Array<Record<string, string>> = [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: page.type ?? "website" },
    { property: "og:site_name", content: brand.identity.name },
    { property: "og:locale", content: brand.identity.locale.replace("-", "_") },
    { name: "twitter:card", content: imageUrl ? "summary_large_image" : "summary" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
  ];
  if (canonicalUrl) meta.push({ property: "og:url", content: canonicalUrl });
  if (imageUrl) {
    meta.push(
      { property: "og:image", content: imageUrl },
      { property: "og:image:secure_url", content: imageUrl },
      { name: "twitter:image", content: imageUrl },
    );
    if (image?.alt) meta.push({ property: "og:image:alt", content: cleanMetaText(image.alt) }, { name: "twitter:image:alt", content: cleanMetaText(image.alt) });
    if (imageWidth) meta.push({ property: "og:image:width", content: String(imageWidth) });
    if (imageHeight) meta.push({ property: "og:image:height", content: String(imageHeight) });
    if (image?.type) meta.push({ property: "og:image:type", content: image.type });
  }
  if (robots) meta.push({ name: "robots", content: robots }, { name: "googlebot", content: robots });
  if (page.publishedTime) meta.push({ property: "article:published_time", content: page.publishedTime });
  if (page.modifiedTime) meta.push({ property: "article:modified_time", content: page.modifiedTime });
  if (brand.seo.twitterSite) meta.push({ name: "twitter:site", content: brand.seo.twitterSite });
  return meta;
}

export function canonicalLink(brand: BrandConfig, path: string) {
  return { rel: "canonical", href: absoluteUrl(brand, path) };
}

export function buildSeoHead(brand: BrandConfig, page: PageSeo) {
  return {
    meta: buildMeta(brand, page),
    links: page.canonicalPath ? [canonicalLink(brand, page.canonicalPath)] : [],
  };
}

export function jsonLd(data: Record<string, unknown>) {
  return {
    type: "application/ld+json",
    children: JSON.stringify(data),
  };
}

export function buildEditorialCollectionHead(brand: BrandConfig, page: EditorialCollectionSeo) {
  const pageUrl = absoluteUrl(brand, page.canonicalPath);
  const siteUrl = `https://${brand.identity.domain}`;
  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
    ...(page.breadcrumbParentName && page.breadcrumbParentPath
      ? [{
          "@type": "ListItem",
          position: 2,
          name: page.breadcrumbParentName,
          item: absoluteUrl(brand, page.breadcrumbParentPath),
        }]
      : []),
    {
      "@type": "ListItem",
      position: page.breadcrumbParentName && page.breadcrumbParentPath ? 3 : 2,
      name: page.collectionName,
      item: pageUrl,
    },
  ];
  const itemListElement = page.items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": item.type,
      name: item.name,
      url: absoluteUrl(brand, item.url),
      ...(item.description ? { description: item.description } : {}),
      ...(item.image ? { image: absoluteUrl(brand, item.image) } : {}),
    },
  }));

  return {
    meta: buildMeta(brand, page),
    links: [canonicalLink(brand, page.canonicalPath)],
    scripts: [jsonLd({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${pageUrl}#collection`,
          url: pageUrl,
          name: page.collectionName,
          description: page.description,
          ...(page.image
            ? {
                image: {
                  "@type": "ImageObject",
                  url: absoluteUrl(brand, page.image),
                  ...(page.imageAlt ? { caption: page.imageAlt } : {}),
                  ...(page.imageRights ? {
                    contentUrl: absoluteUrl(brand, page.image),
                    ...(page.imageWidth ? { width: page.imageWidth } : {}),
                    ...(page.imageHeight ? { height: page.imageHeight } : {}),
                    ...page.imageRights,
                  } : {}),
                },
              }
            : {}),
          isPartOf: { "@id": `${siteUrl}/#website` },
          mainEntity: { "@id": `${pageUrl}#items` },
          breadcrumb: { "@id": `${pageUrl}#breadcrumbs` },
        },
        {
          "@type": "ItemList",
          "@id": `${pageUrl}#items`,
          numberOfItems: itemListElement.length,
          itemListElement,
        },
        {
          "@type": "BreadcrumbList",
          "@id": `${pageUrl}#breadcrumbs`,
          itemListElement: breadcrumbItems,
        },
      ],
    })],
  };
}

export function schemaTypeForEntityKind(kind: string) {
  const normalized = kind.toLowerCase();
  if (normalized === "city" || normalized === "town") return "City";
  if (normalized === "county" || normalized === "region") return "AdministrativeArea";
  if (normalized === "lake" || normalized === "river") return "BodyOfWater";
  if (normalized === "park") return "Park";
  if (normalized === "event") return "Event";
  if (normalized === "organization" || normalized === "agency") return "Organization";
  if (normalized === "person") return "Person";
  if (normalized === "attraction" || normalized === "destination") return "TouristAttraction";
  return "Place";
}
