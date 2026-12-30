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
    ["@juan-seguin-tejano-texas-revolution", "Juan Seguín: Tejano Revolutionary Leader & Texas Exile", "Juan Seguín fought at San Jacinto, served the Republic of Texas and led San Antonio as mayor before anti-Tejano hostility forced him into exile."],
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
    ["@texas-high-school-football-2026-season-calendar", "Texas High School Football 2026: UIL Season & Playoff Calendar", "See the UIL 2026 high school football calendar, from preseason through playoffs, plus all 12 official state championship scores from Arlington."],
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
    ["@texas-septic-systems-homeowner-guide", "Texas Septic System Design & OSSF Guide", "Texas septic system design: OSSF site evaluation, permits, conventional and aerobic systems, drainfields, approved plans and homeowner maintenance."],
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
    description: "Explore USS Lexington CV-16’s Pacific service, Blue Ghost story and Corpus Christi museum, with original photos, hours and admission guidance.",
  },
    "/article/uss-texas-1895-original-battleship": {
    title: "Original USS Texas (1895): Santiago, San Marcos & Photos",
    description: "Explore the first USS Texas, its Spanish–American War service at Santiago de Cuba, later San Marcos identity and original archival photographs.",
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
    title: "Fulton Oysterfest 2027: Dates & Visitor Guide",
    description: "Plan Fulton Oysterfest March 4–7, 2027: daily festival hours, $2/$5 admission, cash-only food vendors and visitor tips for Fulton, Texas.",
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
  "/destination/1940-air-terminal-museum-houston": "Houston’s former 1940 Air Terminal Museum is closed to visitors. Explore its Art Deco terminal, Joseph Finger’s architecture and preservation history.",
  "/destination/20th-century-technology-museum-wharton": "Explore Wharton’s technology museum: vintage computers, arcade games, toys and aircraft. Check its separate opening schedule before visiting.",
  "/destination/abilene-state-park": "Plan Abilene State Park camping, wooded trails, CCC stonework and pool visits. Check separate Lake Abilene day-use access and low-water restrictions.",
  "/destination/african-american-museum-dallas-fair-park": "Visit Dallas’s African American Museum at Fair Park for Black art and cultural history. Check current hours, Gate 5 access and event-day parking.",
  "/destination/alley-log-cabin-museum-columbus": "Explore the 1836 Alley Log Cabin and early Colorado County tools in Columbus. Arrange a visit in advance; daily walk-in hours are not verified.",
  "/destination/amarillo-museum-of-art": "Explore the Amarillo Museum of Art on the Amarillo College campus: changing exhibitions, American and international art, and Texas Panhandle context.",
  "/destination/american-quarter-horse-hall-of-fame-museum-amarillo": "Explore Amarillo’s American Quarter Horse Hall of Fame & Museum, the breed’s history, ranching, racing, showing and western traditions.",
  "/destination/amistad-national-recreation-area": "Plan Amistad National Recreation Area near Del Rio: boating, fishing, paddling and rock-art access. Check NPS water levels and launch conditions.",
  "/destination/amon-carter-museum-american-art-fort-worth": "Explore Fort Worth’s free Amon Carter Museum of American Art: American painting, sculpture, photography and works on paper.",
  "/destination/angelina-national-forest": "Explore Angelina National Forest in East Texas: Piney Woods trails, Sam Rayburn shorelines, wildlife, local history and distinct recreation areas.",
  "/destination/aransas-national-wildlife-refuge": "Explore Aransas National Wildlife Refuge on the Texas Coast for whooping cranes, coastal wildlife and visitor planning near Austwell.",
  "/destination/arlington-museum-of-art": "Plan Arlington Museum of Art visits in the Entertainment District: rotating ticketed exhibitions, accessible galleries and parking. Verify current hours.",
  "/destination/armstrong-browning-library-museum-waco": "Explore Baylor’s free Armstrong Browning Library & Museum in Waco: Victorian poetry, rare books, manuscripts and literary-themed stained glass.",
  "/destination/art-museum-south-texas-corpus-christi": "Explore Corpus Christi’s Art Museum of South Texas: art of the Americas, rotating exhibitions and landmark architecture overlooking Corpus Christi Bay.",
  "/destination/art-museum-southeast-texas-beaumont": "Explore Beaumont’s Art Museum of Southeast Texas: modern American art, Texas and regional artists, folk-art traditions and rotating exhibitions.",
  "/destination/artpace-san-antonio": "Visit Artpace in downtown San Antonio: a free contemporary art center with artist residencies and rotating exhibitions by local and international artists.",
  "/destination/atlanta-state-park-rv-loop": "Compare Atlanta State Park RV camping on Wright Patman Lake, including full hookups, water and electric sites, and 30- and 50-amp options.",
  "/destination/audie-murphy-american-cotton-museum-greenville": "Visit Greenville’s Audie Murphy/American Cotton Museum for military history, cotton machinery, the Ende-Gaillard House and family visitor guidance.",
  "/destination/austin-county-jail-museum-bellville": "Explore Bellville’s 1896 Austin County Jail Museum, original jail cells and local history. Confirm the volunteer-led Saturday visiting schedule.",
  "/destination/austin-history-center-austin": "Explore Austin History Center’s local records, neighborhood photographs, maps and public exhibits at the John Henry Faulk Building.",
  "/destination/austin-nature-and-science-center": "Visit Austin’s free Nature & Science Center in Zilker Park for fossil digging, wildlife ambassadors, family trails and practical visitor tips.",
  "/destination/babe-didrikson-zaharias-museum-beaumont": "Explore Beaumont’s Babe Didrikson Zaharias Museum, Olympic and golf memorabilia, and the champion’s legacy. Confirm conflicting Saturday hours.",
  "/destination/babes-beach": "Plan a visit to Galveston’s Babe’s Beach west of the central seawall, with restored shoreline, beach access and current parking and surf guidance.",
  "/destination/bailey-county-courthouse": "Explore Muleshoe’s 1925 Bailey County Courthouse, a working Classical Revival building tied to county government and Texas High Plains history.",
  "/destination/balmorhea-state-park": "Plan a Balmorhea State Park visit to the San Solomon Springs swimming pool and historic CCC-era park. Check day passes and current swimming alerts.",
  "/destination/balmorhea-state-park-rv-area": "Plan RV camping at Balmorhea State Park near San Solomon Springs, with electric RV sites, spring-fed swimming and West Texas route planning.",
  "/destination/bandera": "Explore Bandera on the Medina River, with ranching heritage, rodeo, trail riding, frontier museums and nearby Hill Country outdoor recreation.",
  "/destination/barton-creek-greenbelt": "Explore Austin’s Barton Creek Greenbelt for limestone trails, climbing and swimming holes when water flows. Check trailheads and current conditions.",
  "/destination/barton-springs-pool": "Plan an Austin Barton Springs Pool visit in Zilker Park: spring-fed swimming, water temperature, admission and current city access schedules.",
  "/destination/bastrop": "Explore Bastrop east of Austin: its historic downtown, Old Iron Bridge, Colorado River and Lost Pines forest, with practical visitor planning.",
  "/destination/bastrop-state-park": "Explore Bastrop State Park’s Lost Pines, CCC stonework, hiking and camping. Learn about wildfire recovery and the scenic road to Buescher State Park.",
  "/destination/battleship-texas": "Explore the history of USS Texas (BB-35) in Galveston. Regular tours remain closed during restoration; check current public viewing and reopening updates.",
  "/destination/bayou-bend-collection-gardens": "Visit Ima Hogg’s former Houston home, now an MFAH museum of American decorative arts and paintings, with 14 acres of gardens along Buffalo Bayou.",
  "/destination/baytown-historical-museum": "Discover Baytown’s free history museum in the former Goose Creek Post Office, from Karankawa history and the oil era to the city’s formation.",
  "/destination/becker-vineyards": "Explore Becker Vineyards near Stonewall: the Hill Country estate vineyard, production tours, Texas-grown wines and the separate downtown tasting room.",
  "/destination/bell-county-museum-belton": "Explore Belton’s Bell County Museum in the 1904 Carnegie Library: the Gault Site, archaeology, settlement, ranching and local history exhibits.",
  "/destination/bentsen-rio-grande-valley-state-park": "Visit the World Birding Center headquarters near Mission for Lower Rio Grande Valley birding, wildlife viewing and car-free trails.",
  "/destination/big-bend-national-park": "Plan a Big Bend National Park visit across the Chihuahuan Desert, Chisos Mountains and Rio Grande. Explore canyon drives, hikes and remote-trip planning.",
  "/destination/big-bend-national-park-rio-grande-village-rv-park": "Plan Rio Grande Village RV camping in Big Bend National Park: 25 full-hookup back-in sites, a 38-foot RV limit and concessioner reservations.",
  "/destination/big-thicket-national-preserve": "Explore Big Thicket National Preserve near Kountze: East Texas bayous, pine savannas, hardwood forests and wetlands, with hiking and paddling guidance.",
  "/destination/blackwell-school-national-historic-site": "Visit Marfa’s Blackwell School National Historic Site for Mexican American students’ stories of segregation, education and community preservation.",
  "/destination/blanco": "Explore Blanco in the Hill Country: its limestone courthouse square, museums, craft traditions and Blanco State Park along the river.",
  "/destination/blanco-state-park": "Plan a Blanco State Park visit for Hill Country river swimming, fishing, paddling, limestone dams and shaded picnics near downtown Blanco.",
  "/destination/blanco-state-park-rv-area": "Plan Blanco State Park RV camping beside the Blanco River, with full-hookup and water-and-electric sites near the Hill Country town square.",
  "/destination/blanton-museum-of-art-austin": "Explore UT Austin’s Blanton Museum of Art: European, Latin American, American and contemporary art, major installations and outdoor museum grounds.",
  "/destination/blue-hole-wimberley": "Plan a Blue Hole Regional Park visit in Wimberley: spring-fed Cypress Creek swimming under cypress trees. Check seasonal swim reservations.",
  "/destination/bonham-state-park": "Explore Bonham State Park’s small North Texas lake, wooded trails, paddling, fishing and historic Civilian Conservation Corps buildings.",
  "/destination/bonham-state-park-rv-loop": "Plan Bonham State Park RV camping near its 65-acre lake, with two full-hookup sites, 12 electric sites, historic park grounds and trail access.",
  "/destination/booker-t-washington-high-school-dallas": "Explore the history of Dallas’s 1922 Black high school, its 1976 arts magnet transformation and responsible visits for public performances.",
  "/destination/bosque-river-bridge-meridian": "Discover Meridian’s 1940 Bosque River Bridge, a New Deal steel I-beam crossing listed in the National Register in 2025 for its engineering history.",
  "/destination/brady": "Explore Brady, the McCulloch County seat, for its historic courthouse, Central Texas ranching heritage, downtown and recreation at Brady Lake.",
  "/destination/brazos-bend-state-park": "Explore Brazos Bend State Park near Needville: coastal prairie, wetlands, birding, safe alligator viewing and flat trails beside Elm and 40-Acre lakes.",
  "/destination/brazos-valley-museum-natural-history-bryan": "Explore Bryan’s Brazos Valley Museum of Natural History: fossils, wildlife, minerals, archaeology and the adjacent Boonville Heritage Park.",
  "/destination/breckenridge": "Explore Breckenridge’s oil-boom history, downtown murals, museums and Stephens County courthouse, with nearby Hubbard Creek and Possum Kingdom lakes.",
  "/destination/brenham-heritage-museum": "Discover local history, art and rotating exhibits at Brenham Heritage Museum, housed in the restored 1916 federal post office in Washington County.",
  "/destination/bryan-beach": "Plan a Bryan Beach visit south of Freeport for Gulf shore fishing, primitive camping and beach driving. Check tides, weather and sand conditions.",
  "/destination/buckhorn-saloon-museum": "Discover San Antonio’s historic Buckhorn Saloon and Museum, its horn-and-antler collection dating to 1881 and the adjoining Texas Ranger Museum.",
  "/destination/buffalo-bayou-park-cistern": "Explore Houston’s restored 1926 underground drinking-water reservoir at Buffalo Bayou Park, now a space for tours and immersive art installations.",
  "/destination/buffalo-soldiers-national-museum-houston": "Explore Houston’s Buffalo Soldiers National Museum and Black military history. Renovation closure recorded October 2026; check official reopening news.",
  "/destination/bullock-texas-state-history-museum": "Explore Austin’s Bullock Texas State History Museum through artifacts, galleries, films and exhibits on Indigenous Texas, revolution and modern life.",
  "/destination/caddo-lake": "Explore Caddo Lake’s bald-cypress bayous and Spanish moss on the Texas–Louisiana border, with paddling through a distinctive wetland landscape.",
  "/destination/caddo-lake-national-wildlife-refuge": "Explore Caddo Lake National Wildlife Refuge near Karnack: wetland forests, wildlife viewing, trails and the former Longhorn Army Ammunition Plant.",
  "/destination/caddo-lake-state-park": "Plan a Caddo Lake State Park visit for East Texas cypress bayous, Spanish moss, paddling, fishing and historic Civilian Conservation Corps cabins.",
  "/destination/cadillac-ranch": "See Amarillo’s Cadillac Ranch, Ant Farm’s 1974 roadside art of ten buried Cadillacs, with visitor-applied paint and a Route 66 road-trip setting.",
  "/destination/cameron-park-waco": "Explore Waco’s Cameron Park for limestone bluffs, Brazos and Bosque river overlooks, Jacob’s Ladder, picnic stops and multi-use trails.",
  "/destination/cameron-park-zoo": "Plan a Cameron Park Zoo visit in Waco for natural-habitat wildlife exhibits and walking paths, separately from the free municipal park.",
  "/destination/canadian": "Explore Canadian in Hemphill County for its cultural district, museums, historic Main Street, restored wagon bridge and Panhandle river scenery.",
  "/destination/canton": "Explore Canton in Van Zandt County for First Monday Trade Days, the courthouse square, parks, local history and nearby East Texas lakes.",
  "/destination/caprock-canyons-state-park": "Explore Caprock Canyons State Park in the Panhandle for red-rock canyons, the Texas State Bison Herd, Lake Theo, and trails along the escarpment.",
  "/destination/caprock-canyons-state-park-rv-loop": "Plan RV camping at Caprock Canyons State Park’s Honey Flat area, with 35 electric campsites. Compare 30- and 50-amp service and check park alerts.",
  "/destination/casa-navarro": "Explore Casa Navarro in San Antonio through José Antonio Navarro’s 1850s adobe home, Tejano political history and the historic Laredito district.",
  "/destination/cascade-caverns": "Visit Cascade Caverns near Boerne for guided limestone cave tours, the Cathedral Room and above-ground nature trails. Check current tour conditions.",
  "/destination/castro-county-courthouse": "Discover Dimmitt’s active 1939 Castro County Courthouse, its Moderne Classical architecture, New Deal history and 2026 National Register listing.",
  "/destination/castroville": "Explore Castroville west of San Antonio for Alsatian heritage, preserved nineteenth-century buildings, Landmark Inn and Medina River parks.",
  "/destination/cave-without-a-name": "Explore Cave Without a Name near Boerne, a National Natural Landmark with six decorated cave rooms, guided tours and underground concerts.",
  "/destination/caverns-of-sonora": "Visit the Caverns of Sonora for guided underground tours through crystal-rich limestone passages and distinctive calcite formations.",
  "/destination/cedar-hill-state-park": "Plan Cedar Hill State Park on Joe Pool Lake for hiking, mountain biking, fishing, swimming and the preserved Penn Farm agricultural landscape.",
  "/destination/center": "Explore Center, the Shelby County seat in East Texas, for its distinctive historic courthouse, downtown square, civic history and nearby lakes.",
  "/destination/chamizal-national-memorial": "Explore El Paso’s Chamizal National Memorial to learn how the shifting Rio Grande shaped a U.S.–Mexico boundary dispute and its diplomatic resolution.",
  "/destination/childrens-aquarium-dallas-fair-park": "Visit Children’s Aquarium at Dallas Fair Park for eye-level exhibits, touch experiences and approachable marine-life learning for young visitors.",
  "/destination/childrens-museum-houston": "Explore Children’s Museum Houston in the Museum District for hands-on science, engineering, civic life, creativity and early-learning exhibits.",
  "/destination/choke-canyon-state-park": "Compare Choke Canyon State Park’s Calliham camping and park facilities with South Shore’s day-use boating, fishing and birding in South Texas.",
  "/destination/clarksville": "Explore Clarksville in Red River County for its 1885 courthouse, downtown square, Old Jail Museum, historic creek walk and nearby nature stops.",
  "/destination/clifton": "Explore Clifton in Bosque County for Norwegian-American heritage, the Bosque Museum, a restored 1916 theater, walkable Main Street and river scenery.",
  "/destination/clifton-whipple-truss-bridge": "Discover Clifton’s 1884 Whipple Truss Bridge over the North Bosque River, a Recorded Texas Historic Landmark. The old span is not a public walking bridge.",
  "/destination/cole-park-beach": "Explore Cole Park in Corpus Christi for bayfront park paths, promenade views and shoreline access. It is not a formal open-Gulf swimming beach.",
  "/destination/colorado-bend-state-park": "Explore Colorado Bend State Park for 70-foot Gorman Falls, Colorado River country, spring-fed pools, cave tours and more than 35 miles of trails.",
  "/destination/columbus": "Visit Columbus west of Houston for the 1890 Colorado County Courthouse, Stafford Opera House, historic homes and Colorado River heritage.",
  "/destination/comanche-county-historical-museum": "Free Comanche County Historical Museum: Thursday–Saturday hours, fourteen exhibit rooms, original saloon mirror, blacksmith tools and audio walking tour.",
  "/destination/comfort": "Explore Comfort for preserved German-Texan limestone buildings, walkable High Street, freethinker history, local shops and Guadalupe River scenery.",
  "/destination/contemporary-arts-museum-houston": "Visit Contemporary Arts Museum Houston in the Museum District for free admission, rotating contemporary art exhibitions, installations and public programs.",
  "/destination/cooper-lake-state-park-rv-loops": "Compare Cooper Lake State Park RV camping at Doctors Creek and South Sulphur, with 111 electric sites in 30- and 50-amp classes across both units.",
  "/destination/copper-breaks-state-park": "Explore Copper Breaks State Park near Quanah for dark skies, red-earth breaks, Lake Copper Breaks, prairie trails and Texas Longhorn history.",
  "/destination/corpus-christi-museum-science-history": "Visit Corpus Christi Museum of Science and History for South Texas culture, coastal ecology, archaeology and hands-on science near the harbor.",
  "/destination/cottonland-castle": "Discover Waco’s historic Cottonland Castle, begun in 1890 and restored by Chip and Joanna Gaines. Interior visits require separately ticketed tours.",
  "/destination/crockett": "Explore Crockett’s Art Deco courthouse and historic downtown along El Camino Real de los Tejas, with Davy Crockett National Forest nearby.",
  "/destination/crow-museum-asian-art-dallas": "Visit the free Crow Museum of Asian Art in downtown Dallas for exhibitions, accessibility, parking and family visits; distinguish its Richardson location.",
  "/destination/crystal-beach": "Plan Crystal Beach on Bolivar Peninsula for drive-on Gulf shoreline, public access and fishing. Most vehicles parked on sand require a county sticker.",
  "/destination/cuero": "Explore Cuero’s historic Main Street, DeWitt County courthouse, Chisholm Trail heritage, Turkeyfest traditions, museums and Guadalupe River country.",
  "/destination/czech-heritage-museum-genealogy-center-temple": "Visit Temple’s Czech Heritage Museum and Genealogy Center for Czech-Texan immigration history, folk culture, artifacts and family research resources.",
  "/destination/daingerfield-state-park": "Explore Daingerfield State Park’s 80-acre lake, East Texas pine and hardwood forests, CCC heritage, paddling and fishing. Check swimming status.",
  "/destination/dallas-arboretum-and-botanical-garden": "Visit Dallas Arboretum on White Rock Lake for 66 acres of formal gardens, seasonal blooms, the Children’s Adventure Garden and advance planning tips.",
  "/destination/dallas-holocaust-human-rights-museum": "Visit Dallas Holocaust and Human Rights Museum in the West End for Holocaust history, survivor testimony, human-rights exhibits and theater experiences.",
  "/destination/dallas-museum-of-art": "Explore Dallas Museum of Art for global collections, free general admission, changing exhibitions and public programs in the Dallas Arts District.",
  "/destination/dallas-world-aquarium": "Visit the Dallas World Aquarium downtown for marine exhibits, rainforest habitats, birds and other wildlife. Check current tickets and accessibility.",
  "/destination/dallas-zoo": "Explore Dallas Zoo’s 106 acres, African habitats, family areas, conservation and education programs. Check current admission and reservation rules.",
  "/destination/davis-mountains-state-park": "Explore Davis Mountains State Park above Fort Davis for Skyline Drive, CCC history, mountain hiking, birding and historic Indian Lodge.",
  "/destination/davis-mountains-state-park-rv-loop": "Compare Davis Mountains State Park RV camping near Fort Davis: 26 full-hookup sites, 34 water-and-electric sites, trails and scenic high-desert views.",
  "/destination/deep-ellum": "Explore Dallas’s Deep Ellum for live music, murals, local businesses, railroad heritage and the district’s historic Black musical legacy.",
  "/destination/devils-river-state-natural-area": "Plan Devils River State Natural Area near Del Rio: two reservation-only units, rugged limestone canyons, primitive camping and permit-managed paddling.",
  "/destination/devils-sinkhole-state-natural-area": "Visit Devil’s Sinkhole near Rocksprings only on reserved guided tours. Check in at the downtown visitor center for seasonal bat viewing and access.",
  "/destination/dinosaur-valley-state-park": "Explore Dinosaur Valley State Park near Glen Rose for Paluxy River dinosaur tracks and more than 20 miles of trails. Track visibility depends on water.",
  "/destination/dr-pepper-museum-waco": "Visit Waco’s Dr Pepper Museum in a historic bottling plant for Texas soft-drink history, advertising, soda-fountain culture and hands-on experiences.",
  "/destination/east-beach-galveston": "Plan East Beach in Galveston for Gulf shoreline, ship-channel views, pavilion and seasonal amenities. Check vehicle admission and event schedules.",
  "/destination/east-texas-oil-museum-kilgore": "Visit East Texas Oil Museum at Kilgore College for the 1930s oil boom, period streetscapes, drilling artifacts and East Texas Oil Field history.",
  "/destination/eisenhower-state-park-rv-loop": "Compare Eisenhower State Park RV camping on Lake Texoma near Denison: 50 full-hookup and 45 electric sites, bluff trails, fishing and OHV access.",
  "/destination/el-paso-museum-of-archaeology": "Visit the free El Paso Museum of Archaeology for Southwestern and Indigenous history, desert trails and guided groups. Check parking-gate timing.",
  "/destination/el-paso-museum-of-art": "Plan a free visit to El Paso Museum of Art downtown for permanent and temporary galleries, family classes, wheelchair access and parking tips.",
  "/destination/el-paso-scenic-drive": "Explore El Paso’s Scenic Drive and Murchison Park overlook for views of two cities. Check Sunday vehicle restrictions, road conditions and weather.",
  "/destination/elisabet-ney-museum-austin": "Austin’s Elisabet Ney Museum is closed for renovation, with spring 2027 reopening anticipated. Explore her sculpture, online exhibits and city events.",
  "/destination/enchanted-rock-state-natural-area": "Plan Enchanted Rock near Fredericksburg for the granite summit, hiking, climbing and dark skies. Reserve entry and check weather-related trail closures.",
  "/destination/estero-llano-grande-state-park": "Visit Estero Llano Grande State Park near Weslaco for Rio Grande Valley birding, accessible wetland decks, Indigo Nature Blind and alligator habitat.",
  "/destination/falcon-state-park": "Explore Falcon State Park for reservoir fishing, camping, brush-country birding and butterfly habitat. Check lake levels and ramp access before travel.",
  "/destination/fire-museum-of-texas-beaumont": "Visit the free Fire Museum of Texas in downtown Beaumont for historic fire engines, firefighting equipment, fire-safety exhibits and weekday visits.",
  "/destination/first-capitol-of-texas": "First Capitol of Texas in West Columbia is not open for visits. Explore the Republic’s early capital, Sam Houston’s 1836 inauguration and replica history.",
  "/destination/flat-creek-estate": "Explore Flat Creek Estate near Lake Travis for its Hill Country vineyard, winery tasting room, Bistro, pavilion, walking trails and 18-hole disc golf.",
  "/destination/fort-davis-national-historic-site": "Visit Fort Davis National Historic Site for restored military buildings, Buffalo Soldiers history, NPS visitor-center exhibits and connecting trails.",
  "/destination/fort-leaton-state-historic-site": "Explore Fort Leaton near Presidio, a fortified 1848 adobe trading post and Big Bend Ranch State Park’s western visitor-information and permit gateway.",
  "/destination/fort-parker-state-park": "Plan Fort Parker State Park near Mexia for CCC history, camping and lake fishing. Check low-water ramp warnings, pier closures and construction.",
  "/destination/fort-richardson-state-park-state-historic-site": "Explore Fort Richardson in Jacksboro for restored frontier Army buildings, camping and the Lost Creek Reservoir State Trailway. Check tour hours.",
  "/destination/fort-worth-museum-science-history": "Visit Fort Worth Museum of Science and History for science, regional history, children's exhibits and planetarium shows. Omni films require separate tickets.",
  "/destination/fort-worth-stockyards": "Explore the Fort Worth Stockyards for historic livestock streets, the Fort Worth Herd, rodeo, Western museums and Mule Alley. Check event schedules.",
  "/destination/fort-worth-water-gardens": "Visit Fort Worth Water Gardens for its free 1974 landscape and three distinct pools. View the Active Pool from above; swimming and wading are prohibited.",
  "/destination/fort-worth-zoo": "Explore Fort Worth Zoo south of downtown for animal habitats, conservation and family exhibits. Check current admission, parking and habitat notices.",
  "/destination/fossil-rim-wildlife-center": "Plan Fossil Rim Wildlife Center near Glen Rose for nonprofit conservation, a 7.2-mile self-drive wildlife route and guided safaris. Reserve ahead.",
  "/destination/franklin-mountains-state-park": "Explore Franklin Mountains State Park in El Paso for Chihuahuan Desert trails, mountain biking, climbing and primitive camping. Check heat and access.",
  "/destination/fredericksburg": "Plan a Fredericksburg Hill Country weekend for German-Texan heritage, museums, Main Street dining, wineries and nearby outdoor destinations.",
  "/destination/fredericksburg-historic-district": "Walk Fredericksburg’s National Historic District along Main Street for limestone commercial buildings, German-Texan landmarks, churches and museums.",
  "/destination/freedmans-cemetery-memorial-dallas": "Visit Dallas’s Freedman's Cemetery Memorial to understand North Dallas Freedmen’s Town, burial history and archaeology. Respect public paths and graves.",
  "/destination/frontiers-of-flight-museum-dallas": "Visit Frontiers of Flight Museum at Dallas Love Field for aircraft, spacecraft, airline artifacts and North Texas aviation history.",
  "/destination/galveston-historic-red-light-district": "Explore Galveston’s former Postoffice Street red-light district, including the historic Mollie Walters House. View private properties from public streets.",
  "/destination/galveston-island-historic-pleasure-pier": "Plan Galveston’s Historic Pleasure Pier for Gulf-front thrill rides, games and coastal views. Admission is required even for walk-on visitors.",
  "/destination/galveston-island-state-park": "Explore Galveston Island State Park for Gulf beach, bay paddling, fishing, birding and coastal prairie. Reserve busy dates and check coastal alerts.",
  "/destination/galveston-island-state-park-rv-area": "Compare Galveston Island State Park RV camping for electric campsites, Gulf and bay access, shore fishing and paddling. Reserve ahead and check alerts.",
  "/destination/galveston-pocket-park-2": "Visit Galveston Pocket Park 2 on the West End for Gulf beach access, parking, restrooms and rinse-off facilities. Check current entry and services.",
  "/destination/galveston-railroad-museum": "Explore Galveston Railroad Museum at the historic Santa Fe depot near The Strand for locomotives, passenger cars and artifacts. Check train tickets.",
  "/destination/galveston-seawall": "Explore the Galveston Seawall, built after the 1900 hurricane, for coastal engineering history, Gulf views and its public walking and cycling corridor.",
  "/destination/galveston-seawall-beaches": "Plan Galveston Seawall Beaches along the urban Gulf shoreline. Choose a specific access point, check parking rules and confirm current beach conditions.",
  "/destination/garner-state-park": "Plan Garner State Park near Concan for Frio River swimming, Old Baldy hiking and summer dances. Reserve day-use or camping ahead of busy dates.",
  "/destination/garner-state-park-rv-loops": "Compare Garner State Park RV camping near Concan for Frio River access, swimming, fishing, 16 miles of trails and summer dances. Reserve ahead.",
  "/destination/george-ranch-historical-park": "Explore George Ranch Historical Park near Richmond for two centuries of Fort Bend County ranching, historic houses and working-ranch demonstrations.",
  "/destination/george-w-bush-presidential-museum-dallas": "Visit George W. Bush Presidential Museum at SMU in Dallas for presidential galleries, a full-scale Oval Office, records and adjacent Native Texas Park.",
  "/destination/go-rio-san-antonio-river-cruises": "Plan GO RIO San Antonio River Cruises for a narrated 35-minute downtown River Walk boat tour, city architecture and history. Check boarding details.",
  "/destination/goliad": "Explore Goliad’s historic courthouse square, Spanish missions, Presidio La Bahía and 1836 Texas Revolution history along the San Antonio River.",
  "/destination/goliad-state-park": "Visit Goliad State Park for restored Mission Espíritu Santo, Spanish colonial and Indigenous history, camping and San Antonio River recreation.",
  "/destination/gonzales": "Explore Gonzales for Come and Take It history, historic downtown, museums and the Guadalupe River. Pair the trip with nearby Palmetto State Park.",
  "/destination/goose-island-big-tree": "See Goose Island’s Big Tree near Rockport, a protected coastal live oak of uncertain exact age. Use the separate mainland area and respect barriers.",
  "/destination/goose-island-state-park": "Explore Goose Island State Park near Rockport for Aransas Bay fishing, birding, bayside camping and the Big Tree. Check storm and bay conditions.",
  "/destination/goose-island-state-park-rv-loop": "Compare Goose Island State Park RV camping near Rockport: 40 bayfront electric sites, 53 wooded electric sites and limited full-hookup options.",
  "/destination/gorman-cave": "View part of protected Gorman Cave from the River Trail at Colorado Bend State Park. Interior access is restricted; this is not a walk-in cave.",
  "/destination/government-canyon-state-natural-area": "Explore Government Canyon near San Antonio for dinosaur tracks, rugged hiking and biking trails and backcountry camping. Check wet-weather closures.",
  "/destination/governor-jim-hogg-city-park-quitman": "Visit Governor Jim Hogg City Park in Quitman for the Stinson House, Honeymoon Cottage, Ima Hogg Museum and arboretum. Confirm museum access.",
  "/destination/grace-museum-abilene": "Visit The Grace Museum in downtown Abilene’s historic 1909 Hotel Grace for art, regional history and family learning. Check exhibitions and hours.",
  "/destination/graham": "Explore Graham, Texas, for its downtown courthouse square, Western Trail history, public art, shops and dining. Check nearby lake access before a trip.",
  "/destination/grape-creek-vineyards": "Plan a Grape Creek Vineyards visit east of Fredericksburg for guided tastings and tours. The Main Street room is separate; check guest rules.",
  "/destination/grapevine": "Explore Grapevine, Texas, for Historic Main Street, Cotton Belt depot, vintage railroad, lakefront and festivals. TEXRail is a separate service.",
  "/destination/gruene-historic-district": "Explore Gruene Historic District in New Braunfels for Gruene Hall, riverside history, shops, restaurants and live music. Check individual venue schedules.",
  "/destination/guadalupe-mountains-national-park": "Plan Guadalupe Mountains National Park hikes at Guadalupe Peak, Pine Springs and McKittrick Canyon. Use Mountain Time and check trail and gate conditions.",
  "/destination/guadalupe-river-state-park": "Explore Guadalupe River State Park near Spring Branch for river access, paddling, hiking and camping. Check river conditions before swimming.",
  "/destination/guenther-house-san-antonio": "Visit San Antonio’s Guenther House for Pioneer Flour Mills history, a riverside restaurant and shop. Confirm museum access separately.",
  "/destination/hamilton-pool-preserve": "Explore Hamilton Pool Preserve west of Austin for its limestone grotto and rugged canyon trail. Reservations are required; check swimming restrictions.",
  "/destination/hancock-springs-park": "Visit Hancock Springs Park in Lampasas for mineral-springs history and shade. The historic spring-fed public pool is seasonal; check its schedule.",
  "/destination/harry-ransom-center-austin": "Visit UT Austin’s Harry Ransom Center for free exhibitions from its literature, photography, film and art collections. Check current exhibitions.",
  "/destination/heritage-center-cherokee-county-rusk": "Visit Rusk’s Heritage Center of Cherokee County in the Old Bonner Bank for railroad, prison ironworks, Caddo and timber history. Confirm hours.",
  "/destination/hico": "Explore Hico, Texas, for a restored historic downtown, murals, dining, music and Bosque River city-park trails. Check current events and hours.",
  "/destination/high-island-beach": "Explore High Island Beach on the Bolivar Peninsula for open Gulf access near spring-migration birding areas. Check county driving, parking and tides.",
  "/destination/hill-country-state-natural-area": "Explore Hill Country State Natural Area near Bandera for rugged hiking, equestrian trails and primitive camping. Plan water and check trail closures.",
  "/destination/historic-brownsville-museum": "Visit the Historic Brownsville Museum in the restored 1928 Southern Pacific depot for local history, railroad exhibits and the 1872 locomotive.",
  "/destination/hogg-building-houston": "See Houston’s historic 1921 Hogg Building, now The District at Hogg Palace hotel, from public streets. Confirm access to hotel interiors separately.",
  "/destination/holland-hotel": "See Alpine’s 1928 Holland Hotel, a Henry C. Trost Spanish Colonial Revival landmark and operating hotel. Confirm lodging and public interior access.",
  "/destination/holocaust-museum-houston": "Visit Holocaust Museum Houston for survivor testimony, artifacts, human-rights education and changing exhibitions. Check current hours and admission.",
  "/destination/honey-creek-state-natural-area": "Explore Honey Creek State Natural Area’s reserved public oak-savanna trails near Spring Branch. Creek access remains guided; book the appropriate visit.",
  "/destination/hotel-paso-del-norte": "Visit El Paso’s 1912 Hotel Paso del Norte for Henry C. Trost architecture and its stained-glass Dome Bar. Confirm non-guest access before visiting.",
  "/destination/houston-downtown-tunnels": "Explore Houston’s downtown pedestrian tunnels, a weekday network connecting offices, shops and dining. Check building access and operating hours.",
  "/destination/houston-museum-of-natural-science": "Visit Houston Museum of Natural Science in Hermann Park for dinosaurs, gems, energy and ancient cultures. Check separate butterfly and planetarium tickets.",
  "/destination/houston-zoo": "Plan a Houston Zoo visit in Hermann Park for modern animal habitats and conservation exhibits. Check timed admission and limited parking before travel.",
  "/destination/hueco-tanks-state-park-and-historic-site": "Explore Hueco Tanks east of El Paso for ancient pictographs and desert rock basins. Reserve permits or guided access and check orientation requirements.",
  "/destination/huntsville-state-park-rv-loop": "Plan Huntsville State Park RV camping near Lake Raven: full-hookup and electric site choices, Pineywoods trails and reservations. Check rig limits.",
  "/destination/indian-lodge": "Indian Lodge in Davis Mountains State Park is a historic CCC hotel near Fort Davis. TPWD announced closure throughout January 2027; check room availability.",
  "/destination/inks-lake-state-park": "Explore Inks Lake State Park near Burnet for pink granite, trails and Devil’s Waterhole. Reserve busy dates and check water and swimming conditions.",
  "/destination/inks-lake-state-park-rv-loop": "Plan Inks Lake State Park RV camping near Burnet for water and electric campsite choices. Check site length, generator rules and reservations.",
  "/destination/inner-space-cavern": "Explore Inner Space Cavern in Georgetown for guided limestone cave tours and fossils. Compare paved and rugged tours, and check mobility and booking rules.",
  "/destination/isla-blanca-park": "Plan Isla Blanca Park on South Padre Island for Gulf beaches, pavilions, jetties and RV facilities. Check Cameron County entry and seasonal services.",
  "/destination/jacobs-well-natural-area": "Explore Jacob’s Well near Wimberley for its artesian spring, Cypress Creek headwaters and trails. Swimming is closed until further notice; check Hays County.",
  "/destination/jamaica-beach": "Visit Jamaica Beach on Galveston Island for public Gulf shoreline and regulated vehicle access. No lifeguards; check seasonal driving restrictions.",
  "/destination/jasper": "Explore Jasper, Texas, for the historic courthouse square, murals, galleries and Piney Woods parks. Check conditions at nearby Lake Sam Rayburn.",
  "/destination/jefferson": "Explore Jefferson, Texas, for nineteenth-century architecture, brick streets, museums and Big Cypress Bayou. Check tour schedules and Caddo Lake access.",
  "/destination/jim-hogg-park-rusk": "Visit Jim Hogg Park in Rusk for the former Mountain Home Plantation, Hogg family history and wooded trails. Confirm museum access with the city.",
  "/destination/jocelyn-nungaray-national-wildlife-refuge": "Explore Jocelyn Nungaray National Wildlife Refuge east of Houston for marshes, Shoveler Pond, birding and fishing. Check unit access and seasonal rules.",
  "/destination/johnson-city": "Explore Johnson City, Texas, for LBJ history, the Blanco County courthouse, Science Mill, motorcycle museum and nearby Pedernales and wine-country stops.",
  "/destination/junction": "Explore Junction, Texas, where the North and South Llano rivers meet, for paddling, dark skies and nearby South Llano River State Park. Check river flow.",
  "/destination/k-estate-vineyards": "Plan K Estate Vineyards in Stonewall, formerly Kuhlman Cellars, for Texas wine tastings. Guests are 21+; some patios and bistro access are member-only.",
  "/destination/kemah-boardwalk": "Plan Kemah Boardwalk on Galveston Bay for waterfront rides, games and dining. District entry is free; check ride tickets and parking.",
  "/destination/kickapoo-cavern-state-park": "Explore Kickapoo Cavern State Park near Brackettville for hiking, guided cave tours and seasonal bats. Check Friday–Monday access and tour reservations.",
  "/destination/kimbell-art-museum-fort-worth": "Visit Fort Worth’s Kimbell Art Museum for its free permanent collection and Louis Kahn and Renzo Piano architecture. Check separate exhibition tickets.",
  "/destination/king-fisher-beach": "Visit King Fisher Beach in Port O’Connor for a Matagorda Bay shoreline stop, picnic amenities and nearby fishing access. Check local facilities.",
  "/destination/king-william-historic-district": "Walk San Antonio’s King William Historic District for nineteenth-century homes, riverfront architecture and Villa Finale. Respect private property.",
  "/destination/kokernot-field": "Visit Alpine’s historic 1947 Kokernot Field for West Texas baseball, local stonework and Alpine Cowboys history. Check scheduled games and access.",
  "/destination/krause-springs": "Plan Krause Springs near Spicewood for spring-fed pools, gardens and camping on private property. Check its usual winter closure and swimming access.",
  "/destination/la-grange": "Explore La Grange, Texas, for its historic courthouse square, Czech and German heritage, Quilt Museum, Monument Hill and Kreische Brewery.",
  "/destination/la-salle-odyssey-texas-coast": "Explore the La Salle Odyssey’s seven historical coastal museum stops for La Belle, Fort St. Louis and expedition history. Check current exhibits.",
  "/destination/la-villita-historic-district": "Explore San Antonio’s La Villita Historic District by the River Walk for centuries of settlement, artisans and local shops. Check hours and parking.",
  "/destination/lady-bird-johnson-wildflower-center": "Visit Austin’s Lady Bird Johnson Wildflower Center for native-plant gardens, prairie restoration, family trails and seasonal blooms. Check admission.",
  "/destination/laguna-atascosa-national-wildlife-refuge": "Explore Laguna Atascosa National Wildlife Refuge for South Texas thornscrub, wetlands and birding. Ocelot sightings are rare; check trail access.",
  "/destination/lake-arrowhead-state-park": "Explore Lake Arrowhead State Park south of Wichita Falls for fishing, boating, camping, disc golf and prairie trails. Check ramp and park conditions.",
  "/destination/lake-arrowhead-state-park-rv-loop": "Plan Lake Arrowhead State Park RV camping near Wichita Falls for water and 50-amp electric sites, lake recreation and trails. Reserve the exact site.",
  "/destination/lake-bob-sandlin-state-park": "Explore Lake Bob Sandlin State Park near Pittsburg for wooded trails, shoreline camping, fishing and paddling. Check lake and swimming conditions.",
  "/destination/lake-brownwood-state-park": "Visit Lake Brownwood State Park for historic CCC stonework, wooded shoreline, fishing, paddling and cabins. Check current lake and facility access.",
  "/destination/lake-colorado-city-state-park-rv-loop": "Plan Lake Colorado City State Park RV camping for electric and water-only site options, including limited pull-through sites. Reserve the right class.",
  "/destination/lake-livingston-state-park-rv-loops": "Plan Lake Livingston State Park RV camping north of Houston for full-hookup and electric loops, fishing and forest trails. Verify the reserved site.",
  "/destination/lake-meredith-national-recreation-area": "Explore Lake Meredith’s canyon country for NPS camping, boating and trails. Sanford-Yake has reservable electric/water sites; check launch conditions.",
  "/destination/lake-mineral-wells-state-park-rv-loop": "Plan Lake Mineral Wells State Park RV camping for 30- and 50-amp site options, lake trails and climbing nearby. Reserve and check current alerts.",
  "/destination/lake-somerville-state-park": "Compare Lake Somerville’s Birch Creek and Nails Creek units for camping, boat launches and equestrian access. Check separate maps and Trailway alerts.",
  "/destination/lake-tawakoni-state-park": "Explore Lake Tawakoni State Park near Wills Point for wooded trails, fishing, paddling and camping. Check the current park calendar and water access.",
  "/destination/lake-tawakoni-state-park-rv-area": "Plan Lake Tawakoni State Park RV camping east of Dallas for full-hookup and electric sites with different amperage. Reserve a compatible campsite.",
  "/destination/lake-whitney-state-park-rv-loop": "Plan Lake Whitney State Park RV camping for full-hookup and water-and-electric sites, lake recreation and prairie trails. Check site dimensions.",
  "/destination/lampasas": "Explore Lampasas, Texas, for its historic courthouse, mineral-springs heritage, Hancock Springs Park, sculpture garden and Sulphur Creek. Check pool hours.",
  "/destination/lbj-presidential-library-austin": "Visit Austin’s LBJ Presidential Library for civil rights, Great Society, Vietnam and 1960s exhibits. Check museum hours, admission and visitor parking.",
  "/destination/leakey": "Explore Leakey, Texas, for the Frio Canyon, historic courthouse, Frio River and nearby Garner State Park. Check road, river and park access conditions.",
  "/destination/llano": "Explore Llano, Texas, for its pink-granite courthouse, historic downtown, barbecue and Llano River. Check river flow and nearby outdoor reservations.",
  "/destination/lockhart-state-park": "Visit Lockhart State Park for its historic CCC landscape, nine-hole golf course and wooded Clear Fork Creek trails. Check course hours and park alerts.",
  "/destination/log-cabin-village-fort-worth": "Visit Fort Worth’s Log Cabin Village for relocated nineteenth-century homes, a gristmill, smithy and schoolhouse. Check admission and closure notices.",
  "/destination/lone-star-flight-museum-houston": "Visit Houston’s Lone Star Flight Museum at Ellington Airport for historic aircraft, aviation exhibits and STEM learning. Check flight bookings separately.",
  "/destination/longhorn-cavern-state-park": "Visit Longhorn Cavern State Park near Burnet for guided cave tours and 1930s CCC stonework. Day use only; check tour schedules and reservations.",
  "/destination/lost-maples-state-natural-area": "Explore Lost Maples State Natural Area for rugged Sabinal River canyon trails, rare bigtooth maples and fall color. Reserve and check trail closures.",
  "/destination/lower-rio-grande-valley-national-wildlife-refuge": "Explore the Lower Rio Grande Valley National Wildlife Refuge’s distributed thornscrub and river habitats. Choose a named FWS unit and check access.",
  "/destination/magoffin-home": "El Paso’s Magoffin Home historic house is closed through 2027; the visitor center remains open. Explore borderlands family history and check programs.",
  "/destination/malaquite-beach": "Visit vehicle-free Malaquite Beach at Padre Island National Seashore for beach access, parking, showers and restrooms. No lifeguards; check NPS alerts.",
  "/destination/marble-falls": "Explore Marble Falls, Texas, for its walkable downtown, Colorado River parks, Highland Lakes and nearby Hill Country trails. Check lake access.",
  "/destination/marfa": "Explore Marfa, Texas, for contemporary art, Presidio County history, adobe streetscapes, Marfa Lights and desert skies. Check gallery days and tours.",
  "/destination/marshall": "Explore Marshall, Texas, for its historic courthouse square, civil-rights history, boogie-woogie heritage, museums and parks. Check events and hours.",
  "/destination/martin-dies-jr-state-park": "Explore Martin Dies Jr. State Park near Jasper for cypress-lined sloughs, paddling, fishing and forest camping. Check named-unit and ramp closures.",
  "/destination/martin-dies-jr-state-park-rv-loop": "Plan Martin Dies Jr. State Park RV camping for 30- and 50-amp site options on B.A. Steinhagen Reservoir. Check exact loop access and reservations.",
  "/destination/mason": "Explore Mason, Texas, for its restored courthouse, Fort Mason history, German-Texan heritage and Hill Country dark skies. Check visitor hours.",
  "/destination/matagorda-beach": "Explore Matagorda Beach at the Colorado River mouth for Gulf shoreline, surf fishing and coastal scenery. Check tide, storm and beach-driving rules.",
  "/destination/mayborn-museum-waco": "Visit Baylor’s Mayborn Museum in Waco for natural science, fossils, hands-on discovery and its historic village. Check exhibits and access notices.",
  "/destination/mcfaddin-beach": "Explore remote McFaddin Beach near Sabine Pass for Gulf shoreline, fishing and wildlife. Services are sparse; check refuge access and road conditions.",
  "/destination/mcfaddin-national-wildlife-refuge": "Explore McFaddin National Wildlife Refuge near Sabine Pass for coastal marshes and wildlife. Check current FWS access, roads and seasonal restrictions.",
  "/destination/mcnay-art-museum-san-antonio": "Visit San Antonio’s McNay Art Museum for modern art, sculpture and a Spanish Colonial Revival estate. Check exhibition tickets and opening hours.",
  "/destination/meadows-museum-dallas": "Visit Dallas’s Meadows Museum at SMU for Spanish art from medieval works to modernism and rotating exhibitions. Check current admission and hours.",
  "/destination/menard": "Explore Menard, Texas, for San Saba River parks, frontier history, its restored Art Deco courthouse and historic irrigation ditch. Check access.",
  "/destination/mendelbaum-cellars": "Plan Mendelbaum Cellars east of Fredericksburg for Texan and Israeli wines, tastings and guest cabins. Check current hours, booking and lodging.",
  "/destination/menger-hotel-san-antonio": "See San Antonio’s historic 1859 Menger Hotel near Alamo Plaza for its architecture and Rough Riders history. Confirm non-guest access and parking.",
  "/destination/menil-collection-houston": "Visit Houston’s Menil Collection for free art galleries, Surrealism, antiquities and modern works. Confirm separate satellite venue hours.",
  "/destination/meridian-state-park": "Explore Meridian State Park northwest of Waco for its CCC-built lake, limestone-and-cedar trails, fishing and camping. Check water conditions.",
  "/destination/messina-hof-hill-country": "Plan Messina Hof Hill Country Winery near Fredericksburg for local vineyard tastings and Manor Haus cottages. Check bookings for this location.",
  "/destination/mexic-arte-museum-austin": "Visit Austin’s Mexic-Arte Museum on Congress Avenue for Mexican, Mexican American and Latin American art and changing exhibitions. Check hours and tickets.",
  "/destination/mission-concepcion-san-antonio": "Visit San Antonio’s Mission Concepción for its 1755 church, colonial frescoes and Indigenous history. Respect active parish services; NPS entry is free.",
  "/destination/mission-espada-san-antonio": "Visit San Antonio’s Mission Espada for its historic church, textile and irrigation history and nearby aqueduct. Check separate access and parish hours.",
  "/destination/mission-san-jose-san-antonio": "Visit San Antonio’s Mission San José for the Rose Window, church, gristmill and NPS visitor center. Check the compound’s 5 p.m. gate closure and services.",
  "/destination/mission-san-juan-capistrano-san-antonio": "Visit Mission San Juan in San Antonio for its historic church and acequia-fed demonstration farm. Check separate grounds hours and farm programming.",
  "/destination/mission-tejas-state-park": "Explore Mission Tejas State Park near Grapeland for its reconstructed mission, Rice Family Log Home and El Camino Real trails. Check historic-site access.",
  "/destination/mission-tejas-state-park-rv-loop": "Plan Mission Tejas State Park RV camping near Grapeland for water-and-electric and water-only sites. Reserve the correct site and check park access.",
  "/destination/modern-art-museum-fort-worth": "Visit Fort Worth’s Modern Art Museum for Tadao Ando’s galleries, reflecting pond and modern art exhibitions. Check the current collection and hours.",
  "/destination/monahans-sandhills-state-park": "Explore Monahans Sandhills State Park for wind-shaped dunes, sand discs and camping. No marked dune trails; carry water and check heat or wind alerts.",
  "/destination/monahans-sandhills-state-park-rv-area": "Plan Monahans Sandhills State Park RV camping in West Texas for water-and-electric sites beside shifting dunes. Reserve and check heat and wind alerts.",
  "/destination/moody-mansion-galveston": "Visit Moody Mansion in Galveston for its restored 1895 residence, Moody family history and turn-of-the-century architecture. Check tour availability.",
  "/destination/mother-neff-state-park": "Explore Mother Neff State Park near the Leon River for Texas state-park history, prairie, limestone bluffs and CCC stonework. Check trails and alerts.",
  "/destination/mount-vernon": "Explore Mount Vernon, Texas, for its historic courthouse square, Bankhead Highway heritage, museums and nearby Lake Cypress Springs. Check access.",
  "/destination/muleshoe-national-wildlife-refuge": "Explore Muleshoe National Wildlife Refuge for High Plains playa wetlands, native grasslands and winter sandhill crane habitat. Check remote access.",
  "/destination/museum-of-fine-arts-houston": "Visit the Museum of Fine Arts, Houston for encyclopedic art collections and separate Bayou Bend and Rienzi sites. Check venue, tickets and hours.",
  "/destination/museum-of-south-texas-history-edinburg": "Visit the Museum of South Texas History in Edinburg for borderlands archaeology, ranching, railroads and Rio Grande Valley history. Check hours.",
  "/destination/museum-of-texas-tech-university-lubbock": "Visit the Museum of Texas Tech University in Lubbock for free art, history, fossils and natural science galleries. Moody Planetarium is separate.",
  "/destination/museum-of-the-american-railroad-frisco": "Visit Frisco’s Museum of the American Railroad for historic locomotives and TrainTopia. Outdoor rolling-stock tours use separate schedules and tickets.",
  "/destination/museum-of-the-big-bend-alpine": "Visit Museum of the Big Bend in Alpine for regional archaeology, maps, art and Texas–Mexico history. Check exhibitions and Sul Ross campus access.",
  "/destination/mustang-island-state-park": "Explore Mustang Island State Park near Corpus Christi for Gulf beaches, fishing, paddling and camping. Check weather, tides and beach access.",
  "/destination/mustang-island-state-park-rv-loops": "Plan Mustang Island State Park RV camping for water and 50-amp electric sites near the Gulf. Primitive beach camping is separate; check weather.",
  "/destination/my-story-museum-crystal-city": "Visit Crystal City’s My Story Museum for Zavala County history, the 1969 student walkouts, family internment camp and local veterans. Check hours.",
  "/destination/nacogdoches": "Explore Nacogdoches, Texas, for historic brick streets, museums, gardens, university heritage and Piney Woods trails. Check current hours and events.",
  "/destination/nacogdoches-downtown-historic-district": "Walk Nacogdoches’ historic downtown for Caddo, Spanish and Mexican-era history, brick streets and landmarks. Check visitor center and museum hours.",
  "/destination/nasher-sculpture-center-dallas": "Visit Dallas’s Nasher Sculpture Center for modern sculpture, Renzo Piano galleries and an outdoor garden. Check tickets, exhibitions and hours.",
  "/destination/national-cowgirl-museum-hall-fame-fort-worth": "Visit Fort Worth’s National Cowgirl Museum and Hall of Fame for women’s ranching, rodeo, art and Western leadership. Check admission and hours.",
  "/destination/national-museum-funeral-history-houston": "Visit Houston’s National Museum of Funeral History for funeral customs, historic hearses, presidential funerals and exhibits. Check hours and tickets.",
  "/destination/national-ranching-heritage-center-lubbock": "Visit Lubbock’s National Ranching Heritage Center for the free ranching museum and outdoor historic ranch buildings. Check hours and photo rules.",
  "/destination/natural-bridge-caverns": "Explore Natural Bridge Caverns near San Antonio for guided limestone cave tours and formations. Compare tour mobility requirements and reserve ahead.",
  "/destination/navasota": "Explore Navasota, Texas, for its historic commercial district, Victorian architecture, Horlock History Center and blues heritage. Check event hours.",
  "/destination/neches-river-national-wildlife-refuge": "Explore Neches River National Wildlife Refuge near Jacksonville for bottomland forest, migratory birds and river habitat. Check FWS access and maps.",
  "/destination/neill-cochran-house-museum-austin": "Visit Austin’s 1856 Neill-Cochran House Museum for Greek Revival architecture and preserved slave quarters. Check accessible routes and current hours.",
  "/destination/o-henry-museum-austin": "Visit Austin’s O. Henry Museum in the former home of William Sidney Porter for the writer’s Texas years, short stories and artifacts. Check hours.",
  "/destination/oakwood-cemetery-austin": "Explore Austin’s Oakwood Cemetery, including the Hogg family plot and restored chapel visitor center. Use cemetery maps and self-guided history resources.",
  "/destination/old-blanco-county-courthouse": "Visit Blanco's 1886 Old Blanco County Courthouse for museum hours, courthouse history and Market Day. Pair it with Blanco State Park or Johnson City.",
  "/destination/old-hidalgo-pumphouse-museum": "Explore Hidalgo’s historic 1909 irrigation pumping station, preserved machinery, Lower Rio Grande Valley agricultural history and riverside birding trails.",
  "/destination/old-post-office-museum-art-center-graham": "Visit Graham’s Old Post Office Museum & Art Center in the preserved 1936 federal post office for Young County history and rotating art exhibits.",
  "/destination/olivewood-cemetery": "Explore Houston’s Olivewood Cemetery, incorporated in 1875, for African American history and descendant-led preservation. Check visitor access.",
  "/destination/oso-bay-coast": "Explore Oso Bay in Corpus Christi for birding, wetlands and paddling. Use designated public parks and launch points, not conventional beach swimming.",
  "/destination/padre-island-national-seashore": "Plan Padre Island National Seashore near Corpus Christi for Malaquite Beach, camping and sand driving. Check NPS surf, tide and beach conditions.",
  "/destination/padre-island-national-seashore-backcountry": "Plan Padre Island National Seashore’s remote South Beach for beach driving and primitive camping. Four-wheel drive is required south of mile 5.",
  "/destination/palacios-bay-beach": "Explore Palacios on Matagorda Bay for shoreline scenery, fishing and family recreation. Check the specific public park or shoreline access first.",
  "/destination/palmetto-state-park": "Explore Palmetto State Park near Gonzales for dwarf palmettos, San Marcos River trails, scenic wetlands and CCC history. Check park conditions.",
  "/destination/palo-alto-battlefield-national-historical-park": "Visit Palo Alto Battlefield near Brownsville for the May 8, 1846 battle and U.S. and Mexican perspectives on the war. Check visitor-center hours.",
  "/destination/palo-duro-canyon-state-park": "Explore Palo Duro Canyon State Park near Canyon for red-rock cliffs, the Lighthouse trail, canyon drives and camping. Check trail and road conditions.",
  "/destination/palo-duro-canyon-state-park-rv-loop": "Plan Palo Duro Canyon State Park RV camping near Canyon for electric-and-water sites. Reserve the exact campsite and verify rig length and road conditions.",
  "/destination/palo-pinto-mountains-state-park": "Explore Palo Pinto Mountains State Park near Strawn for Tucker Lake, Cross Timbers trails, accessible trails, camping and stargazing. Check reservations.",
  "/destination/panhandle-plains-historical-museum-canyon": "Learn about Panhandle-Plains Historical Museum in Canyon, its collections and off-site programs. Check official gallery closure and reopening updates.",
  "/destination/pecos": "Explore Pecos, a West Texas I-20 crossroads with its 1883 rodeo tradition, Reeves County Courthouse, Pecos Bill lore and downtown public art.",
  "/destination/pedernales-cellars": "Plan a visit to Pedernales Cellars near Stonewall for Texas-grown small-lot wine and Hill Country vineyard views. Check tasting reservations.",
  "/destination/pedernales-falls-state-park": "Visit Pedernales Falls State Park for Hill Country limestone falls, hiking and designated river access. No swimming in the falls area; check alerts.",
  "/destination/pedernales-falls-state-park-rv-sites": "Plan Pedernales Falls RV camping near Johnson City. Water-and-electric sites close Jan. 1, 2027 for construction; check reopening and reservations.",
  "/destination/perot-museum-nature-science-dallas": "Explore Dallas’s Perot Museum of Nature and Science for dinosaurs, energy, space and hands-on exhibits. Reserve timed entry and check exhibit availability.",
  "/destination/port-aransas": "Visit Port Aransas on Mustang Island for Gulf beaches, fishing, birding and the ship channel. Check beach permits, ferry waits and surf conditions.",
  "/destination/port-isabel-historical-museum": "Visit Port Isabel Historical Museum in the 1899 Champion Building for Laguna Madre maritime and border history and its historic fish mural.",
  "/destination/port-isabel-lighthouse": "Climb Port Isabel’s 1852 lighthouse for coastal views and the restored Fresnel lens. Expect 75 stairs and short ladders; check weather and climb rules.",
  "/destination/possum-kingdom-state-park": "Explore Possum Kingdom State Park near Caddo for lake recreation, limestone scenery and camping. Check TPWD cabin, kayak launch and access alerts.",
  "/destination/presidio": "Explore Presidio’s La Junta history, Rio Grande border culture, Fort Leaton and FM 170 River Road to Big Bend Ranch. Check road conditions.",
  "/destination/queen-city-heights-historic-district-dallas": "Explore South Dallas’s Queen City Heights history, a Reconstruction-era Black farming settlement and lived-in neighborhood. Use public sidewalks.",
  "/destination/ray-roberts-lake-state-park": "Compare Ray Roberts Lake State Park’s Isle du Bois and Johnson Branch units for camping, beaches, paddling and trails. Check Greenbelt alerts.",
  "/destination/regency-suspension-bridge": "Discover the 1939 Regency Suspension Bridge over the Colorado River, between Mills and San Saba counties. Check local traffic and weight restrictions.",
  "/destination/resaca-de-la-palma-state-park": "Explore Resaca de la Palma State Park near Brownsville for native Rio Grande Valley habitat, resaca overlooks and car-free birding. Check access alerts.",
  "/destination/retillion-road-beach-access": "Find Retillion Road’s public beach-access corridor near Bolivar Flats. Verify Galveston County’s free-parking boundary and wildlife-area rules.",
  "/destination/reunion-tower-dallas": "Visit Dallas’s Reunion Tower GeO-Deck for 360-degree skyline views and interactive displays 470 feet above downtown. Check timed-entry reservations.",
  "/destination/rockport": "Explore Rockport on Aransas Bay for fishing, birding, beaches, maritime museums and local art. Check coastal weather and attraction hours.",
  "/destination/rockport-little-bay": "Paddle or birdwatch at Little Bay beside Rockport Beach. Use established public launches, wear a life jacket and keep clear of nesting islands.",
  "/destination/rocksprings": "Visit Rocksprings on the Edwards Plateau for courthouse history and Devil’s Sinkhole bat tours. Reserve ahead; tours depart from the town square.",
  "/destination/round-top": "Explore Round Top’s antiques markets, German-Texan buildings, Henkel Square and Festival Hill concerts. Check each venue’s event dates and access.",
  "/destination/ruby-city-san-antonio": "Visit Ruby City, San Antonio’s free contemporary art center, to see the Linda Pace Foundation Collection and changing exhibitions in its crimson building.",
  "/destination/rusk-county-depot-museum-history-center-henderson": "Visit Henderson’s free Rusk County Depot Museum for the 1901 depot, historic buildings and syrup-mill history. Check festival dates and hours.",
  "/destination/sam-houston-memorial-museum-republic-texas-presidential-library-huntsville": "Explore Huntsville’s Sam Houston Memorial Museum and Republic of Texas Presidential Library, including Woodland Home and Steamboat House.",
  "/destination/san-angelo-museum-of-fine-arts": "Visit the San Angelo Museum of Fine Arts near the Concho River for free gallery admission, changing exhibitions and ceramics. Check gallery hours.",
  "/destination/san-angelo-state-park": "Explore San Angelo State Park for hiking, biking, equestrian trails and Texas State Longhorn Herd history. Check O.C. Fisher Reservoir and trail notices.",
  "/destination/san-antonio-botanical-garden": "Visit the San Antonio Botanical Garden for conservatories, Texas-native landscapes and display gardens. Check admission, hours and special exhibitions.",
  "/destination/san-antonio-japanese-tea-garden": "Explore San Antonio’s free Japanese Tea Garden for koi ponds, stone bridges and a waterfall. Upper garden has ramp access; lower paths require stairs.",
  "/destination/san-antonio-missions-national-historical-park": "Visit four free NPS Spanish colonial missions along San Antonio’s Mission Reach. The Alamo is separate; check active parish access and site hours.",
  "/destination/san-antonio-museum-of-art": "Visit San Antonio Museum of Art in the historic Lone Star Brewery, with ancient, Asian, Latin American and contemporary art. Check hours and tickets.",
  "/destination/san-antonio-river-walk": "Explore San Antonio’s 15-mile River Walk from downtown to Museum Reach and Mission Reach. Public paths are free; cruises and attractions cost extra.",
  "/destination/san-antonio-zoo": "Plan a San Antonio Zoo visit in Brackenridge Park, including the historic Friedrich Aquarium and aquatic habitats. Check current hours and exhibit notices.",
  "/destination/san-bernard-national-wildlife-refuge": "Explore San Bernard National Wildlife Refuge’s Gulf beaches, coastal marshes, prairie and bottomland forest. Choose a unit and check access notices.",
  "/destination/san-jacinto-battleground": "Visit San Jacinto Battleground near La Porte for 1836 Texas Revolution history and the monument. Verify separate battlefield, museum and elevator access.",
  "/destination/san-luis-pass-beach": "Explore San Luis Pass at western Galveston Island for coastal scenery and fishing. Beware dangerous currents; check local access rules on your side.",
  "/destination/san-marcos": "Explore San Marcos for spring-fed river tubing, paddling, downtown and Texas State University. Check river conditions and use designated public access.",
  "/destination/san-saba": "Visit San Saba for pecan heritage, historic downtown, Mill Pond Park and suspension bridges. Check current flood-related river and park closures.",
  "/destination/santa-ana-national-wildlife-refuge": "Visit Santa Ana National Wildlife Refuge near Alamo for Rio Grande Valley birding and subtropical trails. Check current trail alerts and bicycle detours.",
  "/destination/sargent-beach": "Explore Sargent Beach on the Matagorda County coast. Check shoreline conditions, public access and current beach-stabilization construction notices.",
  "/destination/schulenburg": "Discover Schulenburg’s German and Czech heritage, railroad-town history, polka traditions and Painted Churches. Check worship schedules and tour access.",
  "/destination/science-mill-johnson-city": "Visit Science Mill in Johnson City, a STEM museum in an 1880 feed mill, for hands-on engineering, ecology and technology exhibits. Check opening hours.",
  "/destination/science-spectrum-museum-aquarium": "Visit Lubbock’s Science Spectrum for hands-on science, its public aquarium with a Brazos River exhibit, and OMNI films. Check separate show schedules.",
  "/destination/sea-center-texas": "Explore Sea Center Texas in Lake Jackson for marine aquariums, Gulf fisheries education and a working hatchery. Check visitor hours and tour schedules.",
  "/destination/sea-rim-state-park": "Explore Sea Rim State Park near Sabine Pass for Gulf beach, marsh paddling, birding, fishing and primitive camping. Check tides and park alerts.",
  "/destination/sea-rim-state-park-rv-sites": "Plan Sea Rim State Park RV camping in the Piping Plover loop near Sabine Pass: 15 water-and-electric sites. Check reservations, tides and beach closures.",
  "/destination/sea-turtle-inc": "Visit Sea Turtle, Inc. on South Padre Island to learn about sea-turtle rescue, rehabilitation and Gulf conservation. Check presentations and hours.",
  "/destination/seismique-houston": "Visit Seismique in west Houston for immersive light, sound and interactive art, plus glow mini golf and arcade games. Check tickets and sensory warnings.",
  "/destination/seminole-canyon-state-park": "Visit Seminole Canyon State Park near Comstock for ancient Lower Pecos rock art, guided Fate Bell Shelter tours and desert rim trails. Reserve tours ahead.",
  "/destination/seymour": "Explore Seymour’s Permian fossil heritage, Whiteside Museum of Natural History, downtown and city park in Baylor County. Check museum and recreation hours.",
  "/destination/sheldon-lake-state-park": "Explore Sheldon Lake State Park in northeast Houston for restored wetlands, prairie, fishing, birding, trails and an observation tower. Check park hours.",
  "/destination/shiner": "Explore Shiner’s Czech and German heritage, historic downtown, Spoetzl Brewery, painted church and museums. Reserve brewery tours and verify church access.",
  "/destination/signor-vineyards": "Visit Signor Vineyards near Fredericksburg for its 200-acre estate, Texas wine and garden setting, or its downtown tasting room. Check current group rules.",
  "/destination/sixth-floor-museum-at-dealey-plaza": "Visit Dallas’s Sixth Floor Museum at Dealey Plaza for the Kennedy presidency, assassination history and investigation. Check timed admission and gallery rules.",
  "/destination/sonora": "Explore Sonora’s Sutton County courthouse, Eaton Hill trails and nearby Caverns of Sonora. Check cave-tour hours, stair requirements and outdoor weather.",
  "/destination/sour-lake-downtown-historic-district": "Walk Sour Lake’s historic downtown at Sixth and Merchant streets for 14 buildings reflecting its 1903 oil boom and brick rebuilding. Verify interior access.",
  "/destination/south-congress-avenue-austin": "Walk Austin’s South Congress district for independent shops, live music, roadside history and parking or transit tips, plus nearby Lady Bird Lake.",
  "/destination/south-llano-river-state-park": "Explore South Llano River State Park near Junction for swimming, tubing, trails, camping and turkey habitat. Check river conditions before floating.",
  "/destination/south-padre-island": "Plan South Padre Island beaches, city and county access, parking, Laguna Madre ecology and Port Isabel heritage. Check surf and access conditions.",
  "/destination/south-padre-island-beaches": "Explore South Padre Island’s Gulf beaches, city and county access points and northern drive-on areas. Check parking, lifeguards, driving rules and weather.",
  "/destination/southern-pacific-passenger-depot-del-rio": "Explore Del Rio’s 1929 Southern Pacific Passenger Depot and its rail history. Check platform-only Amtrak access and train schedules before visiting.",
  "/destination/southfork-ranch": "Visit Southfork Ranch in Parker, made famous by the TV series Dallas, for mansion tours, memorabilia and ranch grounds. Check tour calendars.",
  "/destination/space-center-houston": "Visit Space Center Houston for historic spacecraft, Independence Plaza and NASA tram tours. Check timed entry and separate Historic Mission Control tickets.",
  "/destination/spanish-governors-palace-san-antonio": "Explore the Spanish Governor’s Palace in downtown San Antonio, an eighteenth-century Spanish Colonial residence. Confirm city visitor hours and admission.",
  "/destination/spindletop-gladys-city-boomtown-museum-beaumont": "Visit Beaumont’s Spindletop-Gladys City Boomtown Museum for reconstructed oil-boom streets and the 1901 Lucas Gusher story. Check reenactment schedules.",
  "/destination/spoetzl-brewery": "Visit Shiner’s historic Spoetzl Brewery for guided tours, tastings, a distillery, gift shop and on-site food. Reserve tours and check current rules.",
  "/destination/st-paul-united-methodist-church-dallas": "Discover Dallas’s St. Paul United Methodist Church, founded in 1873, and its historic red-brick Arts District sanctuary. Confirm access before visiting.",
  "/destination/stephen-f-austin-experimental-forest": "Explore the Stephen F. Austin Experimental Forest near Nacogdoches: paved 0.8-mile Jack Creek Loop and a natural-surface trail. Check maps and closures.",
  "/destination/stephen-f-austin-state-park": "Explore Stephen F. Austin State Park at San Felipe for shaded Brazos River trails, camping and wildlife. Check weather and nearby colonial history.",
  "/destination/sterne-hoya-house-museum": "Discover Nacogdoches’s circa-1830 Sterne-Hoya House and its Texas Revolution history. Museum closure was recorded October 2026; verify reopening.",
  "/destination/steves-homestead-san-antonio": "See San Antonio’s 1876 Steves Homestead in the King William district from public sidewalks. The former house museum was sold in 2022; confirm access.",
  "/destination/stewart-beach": "Plan Galveston’s Stewart Beach for family-friendly Gulf access, parking, showers and restrooms. Check seasonal amenities, admission and lifeguard hours.",
  "/destination/stone-fort-museum-nacogdoches": "Visit Nacogdoches’s free Stone Fort Museum at SFA, a 1936 reconstruction of Antonio Gil Y’Barbo’s stone house. Check campus and holiday hours.",
  "/destination/strand-historic-district": "Walk Galveston’s Strand/Mechanic Historic District for Victorian commercial architecture, former cotton warehouses and harbor heritage. Check parking.",
  "/destination/susanna-dickinson-museum-austin": "Visit Austin’s free Susanna Dickinson Museum in her restored 1869 home for Alamo survivor history and nineteenth-century Texas women. Check hours.",
  "/destination/sycamore-creek-bridge-fort-worth": "Discover Fort Worth’s 1936 Sycamore Creek Bridge on East Rosedale Street, a historic concrete engineering landmark. No assured safe stopping or parking.",
  "/destination/sylvan-beach-park": "Plan Sylvan Beach Park in La Porte for Galveston Bay shoreline, waterfront recreation and park amenities. Check water quality and local access rules.",
  "/destination/taylor": "Explore Taylor in Williamson County for its railroad heritage, architectural walking tour, barbecue, Heritage Square and parks. Check event schedules.",
  "/destination/terlingua": "Explore Terlingua’s historic mining district, desert scenery and living ghost-town landscape near Big Bend. Plan scarce services, water and summer heat.",
  "/destination/texas-country-music-hall-of-fame-carthage": "Visit Carthage’s Texas Country Music Hall of Fame for Tex Ritter’s singing-cowboy story, Jim Reeves radio equipment and Texas artists. Check hours.",
  "/destination/texas-energy-museum-beaumont": "Visit Beaumont’s Texas Energy Museum to explore the 1901 Spindletop discovery, petroleum science, engineering and regional history. Check hours.",
  "/destination/texas-forestry-museum-lufkin": "Visit Lufkin’s free Texas Forestry Museum for sawmill, logging railroad, paper-mill and conservation exhibits, plus an outdoor interpretive trail.",
  "/destination/texas-freshwater-fisheries-center": "Visit the Texas Freshwater Fisheries Center in Athens for aquariums, beginner fishing and a wetland trail. Check seasonal hours and hatchery tours.",
  "/destination/texas-hill-country-olive-co": "Explore Texas Hill Country Olive Co. in Dripping Springs: olive oil and balsamic tastings, orchard, shop and bistro. Reserve guided tastings.",
  "/destination/texas-hills-vineyard": "Plan a Texas Hills Vineyard visit near Johnson City for Texas and Napa wines, events and lodging. Confirm current hours and reserve tastings.",
  "/destination/texas-point-national-wildlife-refuge": "Explore Texas Point National Wildlife Refuge near Sabine Pass: coastal marshes, migratory birds and waterfowl. Check access and storm conditions.",
  "/destination/texas-prison-museum-huntsville": "Visit the Texas Prison Museum in Huntsville for prison history, artifacts and reconstructed spaces. Check admission, hours and holiday closures.",
  "/destination/texas-ranger-hall-of-fame-museum-waco": "Explore the Texas Ranger Hall of Fame and Museum in Waco for agency history, museum galleries and archives. Check hours and game-day parking.",
  "/destination/texas-science-natural-history-museum-austin": "Visit Austin’s Texas Science & Natural History Museum at UT for fossils, wildlife and geology. Check closures, including football home-game dates.",
  "/destination/texas-sports-hall-of-fame-waco": "Explore Waco’s Texas Sports Hall of Fame for college, high-school and professional sports history, interactive exhibits and Southwest Conference artifacts.",
  "/destination/texas-state-aquarium": "Visit Corpus Christi’s Texas State Aquarium on North Beach for Gulf marine life, wildlife presentations and conservation. Check tickets and program times.",
  "/destination/texas-state-capitol": "Visit the Texas State Capitol in Austin for free tours, pink-granite architecture, the rotunda and legislative chambers. Check security and access.",
  "/destination/texas-transportation-museum-san-antonio": "Explore San Antonio’s Texas Transportation Museum for trains, cars, historic equipment and model railroads. Check operating train-ride schedules.",
  "/destination/the-agricultural-museum-arts-center-boerne": "Visit Boerne’s AgriCultural Museum & Arts Center for farm machinery, pioneer buildings and blacksmithing. Check Saturday openings and special events.",
  "/destination/the-alamo": "Visit the Alamo in San Antonio to explore mission and Texas Revolution history. Historic church entry is free with timed reservations; check availability.",
  "/destination/the-doseum": "Visit The DoSeum in San Antonio for hands-on science, engineering, creative learning and outdoor play for children. Check current admission and hours.",
  "/destination/the-drag-austin": "Explore Austin’s Drag on Guadalupe Street beside UT for student life, streetcar history, civil-rights heritage, murals and music. Check access changes.",
  "/destination/the-history-center-diboll": "Visit Diboll’s free History Center for lumber and railroad heritage, a stationary 1920 locomotive and 1948 caboose. Arrange Saturday visits in advance.",
  "/destination/thinkery-austin-childrens-museum": "Visit Thinkery in Austin’s Mueller neighborhood for children’s hands-on STEAM exhibits, maker activities and family learning. Check hours and tickets.",
  "/destination/tower-of-the-americas": "Visit San Antonio’s 750-foot Tower of the Americas at Hemisfair for panoramic views, observation deck and 4D theater. Check admission and hours.",
  "/destination/tyler-state-park": "Explore Tyler State Park’s spring-fed lake, CCC-era pinewoods trails, camping, paddling, fishing and swimming. Reserve ahead and check conditions.",
  "/destination/tyler-state-park-rv-loop": "Plan Tyler State Park RV camping near its spring-fed lake: full-hookup and electric campsites, swimming, fishing and trails. Confirm loop and alerts.",
  "/destination/umlauf-sculpture-garden-museum-austin": "Visit Austin’s UMLAUF Sculpture Garden + Museum for outdoor bronzes, shaded grounds, changing exhibitions and family programs. Check hours and tickets.",
  "/destination/uss-lexington-museum-corpus-christi": "Visit the USS Lexington Museum on Corpus Christi’s North Beach, a preserved World War II aircraft carrier and aviation museum. Check admission and hours.",
  "/destination/ut-marine-science-institute-patton-center": "Visit UT Marine Science Institute’s Patton Center in Port Aransas for aquaria, interactive Gulf ecology exhibits and nearby wetlands. Check hours.",
  "/destination/villa-finale-museum-gardens-san-antonio": "Explore Villa Finale Museum & Gardens in San Antonio’s King William district: historic furnishings, decorative arts and gardens. Confirm tour schedules.",
  "/destination/village-creek-state-park": "Explore Village Creek State Park near Lumberton for Big Thicket hardwoods, paddling, fishing, camping and shaded trails. Check creek levels and alerts.",
  "/destination/waco-mammoth-national-monument": "See Waco Mammoth National Monument’s Ice Age fossils in their original excavation positions. Plan the paved walk and guided Dig Shelter visit.",
  "/destination/waco-suspension-bridge": "Walk Waco’s 1870 Suspension Bridge over the Brazos River for riverfront parks, cattle-drive history and Branding the Brazos sculptures. Check access.",
  "/destination/washington-on-the-brazos": "Visit Washington-on-the-Brazos for the Texas Declaration of Independence story, Star of the Republic Museum and Barrington Living History Farm.",
  "/destination/waxahachie": "Explore Waxahachie’s 1895 courthouse, historic cotton-boom downtown, Victorian neighborhoods and Getzendaner Park. Check festival and tour dates.",
  "/destination/weatherford": "Explore Weatherford’s 1886 courthouse square, Chandor Gardens, Doss Heritage & Culture Center and Western Cross Timbers ranch culture. Check hours.",
  "/destination/westcave-preserve": "Plan Westcave Preserve near Austin for a guided canyon hike to a spring-fed grotto, waterfall and cave. Advance reservations are required.",
  "/destination/whitecap-beach": "Visit Whitecap Beach on North Padre Island for Gulf shoreline near Corpus Christi. Check pedestrian and vehicle zones, parking permits and surf rules.",
  "/destination/wimberley-downtown-square-historic-district": "Explore Wimberley’s historic Downtown Square for mill-town heritage, Cypress Creek and vernacular architecture. Check individual shop and event hours.",
  "/destination/winedale-historical-center": "Visit Winedale near Round Top for historic wooden buildings, Texas decorative arts and Ima Hogg’s preservation legacy. Confirm house-tour reservations.",
  "/destination/witte-museum": "Visit the Witte Museum in San Antonio’s Brackenridge Park for dinosaurs, Texas wildlife, science and regional history. Check special exhibits and tickets.",
  "/destination/wonder-world-cave": "Explore Wonder World Cave in San Marcos on a guided tour of a dry-formed limestone fissure along the Balcones Fault. Check ticket and tour options.",
  "/destination/yarborough-pass": "Plan Yarborough Pass on Padre Island for Laguna Madre primitive camping and small-boat access. High-clearance four-wheel drive required; check closures.",
  "/destination/young-county-museum-of-history-and-culture": "Visit Graham’s Young County Museum of History & Culture for Indigenous history, frontier artifacts, ranching, oil heritage and local archives.",
  "/destination/ysleta-del-sur-pueblo-cultural-center-museum-el-paso": "Explore El Paso’s Ysleta del Sur Pueblo Cultural Center Museum for Tigua history and exhibits. Confirm museum hours, admission and group tours.",
  "/destination/zapata-county-museum-history": "Visit Zapata County Museum of History for Old Zapata’s relocation, Falcon Dam and Rio Grande borderlands history. Check hours and admission.",
  "/destination/zion-hill-baptist-church-nacogdoches": "Visit Nacogdoches’s restored 1914 Zion Hill Baptist Church for Black congregation history, historic architecture and free tours. Confirm hours.",
  "/destination/zion-hill-historic-district-nacogdoches": "Explore Nacogdoches’s Zion Hill Historic District, a historic Black neighborhood with vernacular and shotgun houses. Respect private homes and yards.",
  "/do/homestead-exemption": "Learn who qualifies for a Texas homestead exemption, how to apply, which documents to gather and how statewide school-district exemptions changed.",
  "/dr-pepper-texas-history": "Trace Dr Pepper’s 1885 Waco origins at Morrison’s Old Corner Drug Store and its growth from a soda-fountain drink into an iconic Texas-born brand.",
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
