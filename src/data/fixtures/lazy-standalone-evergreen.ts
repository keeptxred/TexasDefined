import houstonSpectatorHero from "@/assets/houston-marathon-spectator-plan.svg?no-inline";
import rodeoHero from "@/assets/rodeo-101-hero-photo.jpg";
import footballHero from "@/assets/high-school-football-hero.jpg";
import kolacheHero from "@/assets/kolache-klobasnek-hero-photo.jpg";
import orderingBbqHero from "@/assets/ordering-bbq-hero-photo.jpg";
import sixFlagsHero from "@/assets/six-flags-hero-photo.jpg";
import type { Article } from "../types";
import { USS_LEXINGTON_CV16_READING_MINUTES } from "./uss-lexington-reading-time.generated.ts";

const houstonMarathonSpectatorPlanStub: Article = {
  "id": "authority-houston-marathon-spectator-plan",
  "brandId": "texasdefined",
  "slug": "houston-marathon-spectator-plan",
  "title": "How to Watch the Houston Marathon Without Chasing Road Closures",
  "dek": "Choose where to see a full- or half-marathon runner on January 17, 2027, read Houston’s closure table, and agree on a meeting point that does not depend on crossing the course.",
  "category": "sports",
  "hero": {
    "src": houstonSpectatorHero,
    "alt": "Conceptual diagram of one spectator viewing point and two possible routes; not a map of the Houston Marathon course",
    "width": 1600,
    "height": 900
  },
  "authorId": "a-marisol",
  "publishedAt": "2026-12-19",
  "readingMinutes": 4,
  "tags": [
    "Houston Marathon spectator planning",
    "road race spectating",
    "Houston sports",
    "Texas running events"
  ],
  "featured": true,
  "sourceName": "Chevron Houston Marathon and Houston METRO",
  "sourceUrl": "https://www.chevronhoustonmarathon.com/spectators/",
  "relatedCollections": [],
  "relatedDestinations": [],
  "body": []
};

const texasSportsWeekendCalendarGuideStub: Article = {
  id: "authority-texas-sports-weekend-calendar-guide", brandId: "texasdefined", slug: "texas-sports-weekend-calendar-guide",
  title: "Texas Sports Weekends: The Calendar Check Before You Buy Tickets",
  dek: "UIL football playoffs, college games, the NBA, RODEOHOUSTON and COTA each publish different kinds of schedules. Here is the practical way to check the right event, location and admission before committing to a Texas sports trip.",
  category: "sports",
  hero: { src: footballHero, alt: "Editorial illustration of Texas high school football players walking toward a stadium under the lights; not a real matchup or current event photograph", width: 1600, height: 900 },
  authorId: "a-marisol", publishedAt: "2026-11-14", readingMinutes: 10,
  tags: ["texas sports weekends", "2026 uil playoffs", "college football travel", "nba texas teams", "rodeo calendar", "cota events", "game day planning"],
  featured: true, sourceName: "UIL, NCAA, NBA, RODEOHOUSTON and Circuit of The Americas",
  sourceUrl: "https://www.uiltexas.org/football/playoff-brackets",
  body: [], relatedCollections: [], relatedDestinations: [],
};

const rodeo101Stub: Article = {
  id: "evergreen-rodeo-101", brandId: "texasdefined", slug: "rodeo-101-guide-events-rules-traditions",
  title: "Rodeo 101: A Texan’s Guide to the Events, Rules and Traditions",
  dek: "From bronc riding and bull riding to barrels and roping, here is what you are actually watching when the chute opens.",
  category: "sports", hero: { src: rodeoHero, alt: "A cowboy riding a bucking bronc in a dusty Texas rodeo arena at dusk", width: 1600, height: 900 },
  authorId: "a-marisol", publishedAt: "2026-08-07", readingMinutes: 11,
  tags: ["texas rodeo", "bull riding", "barrel racing", "bronc riding", "texas culture", "rodeo guide"], featured: true,
  body: [], relatedCollections: [], relatedDestinations: [],
};

const texasHighSchoolFootballClassificationsStub: Article = {
  id: "evergreen-texas-high-school-football-classifications", brandId: "texasdefined", slug: "texas-high-school-football-classifications-1a-6a",
  title: "What Do 1A, 2A, 3A, 4A, 5A and 6A Mean in Texas High School Football?",
  dek: "Texas high school football classifications are based on school enrollment, not team strength. Here is how UIL classes, divisions, districts and media rankings fit together for 2026–28.",
  category: "sports",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Celina_High_School%2C_Friday_Night_Football.jpg?width=2042", alt: "Celina High School football field under the Friday night lights in Celina, Texas", width: 2042, height: 719, credit: "Heidi Knapp · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-18", readingMinutes: 13,
  tags: ["texas high school football", "uil classifications", "texas football rankings", "6A football", "5A football", "six-man football"], featured: false,
  sourceName: "University Interscholastic League", sourceUrl: "https://www.uiltexas.org/athletics/conference-cutoffs",
  body: [], relatedCollections: [], relatedDestinations: [],
};

const texasSixManFootballExplainedStub: Article = {
  id: "evergreen-texas-six-man-football-explained", brandId: "texasdefined", slug: "texas-six-man-football-rules-explained",
  title: "Texas Six-Man Football: Rules, Scoring & How It Works",
  dek: "A visual guide to Texas six-man football: the 80-yard field, 15-yard first downs, exchange rule, scoring, 45-point rule, UIL divisions and where to find a team.",
  category: "sports",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Bart_Coan_Field_from_west.jpg?width=1600", alt: "Six-man football game at Bart Coan Field on the Fort Davis High School campus in Fort Davis, Texas", width: 1600, height: 1200, credit: "Fortguy · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-19", updatedAt: "2026-10-02", readingMinutes: 11,
  tags: ["texas six-man football", "six player football rules", "1A football Texas", "45 point rule", "UIL football", "small town Texas football"], featured: false,
  sourceName: "University Interscholastic League", sourceUrl: "https://www.uiltexas.org/football/rules-guidelines",
  body: [], relatedCollections: [], relatedDestinations: [],
};

const texasHighSchoolFootballPlayoffsStub: Article = {
  id: "evergreen-texas-high-school-football-playoffs", brandId: "texasdefined", slug: "texas-high-school-football-playoffs-explained",
  title: "How Do the Texas High School Football Playoffs Work?",
  dek: "From district qualification and bi-district matchups to 6A's Division I/II split, neutral sites and state championships, here is how the UIL football postseason works in 2026.",
  category: "sports",
  hero: { src: "https://upload.wikimedia.org/wikipedia/commons/8/8f/Celina_High_School%2C_Friday_Night_Football.jpg", alt: "Celina High School football field at night, with players and flags spelling Celina on the turf", width: 2042, height: 719, credit: "Heidi Knapp · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-19", updatedAt: "2026-10-20", readingMinutes: 4,
  tags: ["texas high school football playoffs", "uil football playoffs", "texas football bracket", "bi-district football", "6A football playoffs", "texas state championships"], featured: false,
  sourceName: "University Interscholastic League", sourceUrl: "https://www.uiltexas.org/football/playoff-brackets",
  body: [], relatedCollections: [], relatedDestinations: [],
};

const texasHighSchoolFootballScoresSchedulesStub: Article = {
  id: "evergreen-texas-high-school-football-scores-schedules", brandId: "texasdefined", slug: "texas-high-school-football-scores-schedules",
  title: "Texas High School Football Scores & Schedules: How to Follow the 2026 Season",
  dek: "Use the UIL Texas Scoreboard, school sources and the official playoff brackets to follow current Texas high school football schedules and results without mistaking incomplete score submissions for official district standings.",
  category: "sports",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Eagle_Stadium.jpg?width=1600", alt: "Eagle Stadium football field in Allen, Texas", width: 800, height: 499, credit: "Aerial Photography, Inc. · CC BY-SA 3.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-19", readingMinutes: 9,
  tags: ["texas high school football scores", "texas high school football schedules", "uil football scoreboard", "texas football results", "2026 texas high school football", "uil maxpreps"], featured: false,
  sourceName: "University Interscholastic League", sourceUrl: "https://www.uiltexas.org/athletics/uil-maxpreps",
  body: [], relatedCollections: [], relatedDestinations: [],
};

const texasHighSchoolFootball2026CalendarStub: Article = {
  id: "evergreen-texas-high-school-football-2026-calendar", brandId: "texasdefined", slug: "texas-high-school-football-2026-season-calendar",
  title: "Texas High School Football 2026 Calendar: Every UIL Week, Playoff Round & State Final",
  dek: "The official 2026–27 UIL football calendar runs from August practices and Week One through November district certification, five playoff weeks and 12 state championship games at AT&T Stadium.",
  category: "sports",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Arlington_June_2020_4_%28AT%26T_Stadium%29.jpg?width=1600", alt: "AT&T Stadium in Arlington, Texas, site of the 2026 UIL football state championships", width: 1600, height: 1067, credit: "Michael Barera · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-19", readingMinutes: 10,
  tags: ["texas high school football calendar", "uil football dates 2026", "texas football playoffs 2026", "texas high school football state championships", "uil football schedule", "att stadium high school football"], featured: false,
  sourceName: "University Interscholastic League", sourceUrl: "https://www.uiltexas.org/football",
  body: [], relatedCollections: [], relatedDestinations: [],
};

const highSchoolFootballNewcomersStub: Article = {
  id: "evergreen-high-school-football-newcomers", brandId: "texasdefined", slug: "texas-high-school-football-newcomers",
  title: "Texas High School Football for Newcomers: Why Friday Night Matters",
  dek: "The bands, stadium lights and rivalries are only the surface. Texas high school football is part sport, part civic ritual and part small-town calendar.",
  category: "sports", hero: { src: footballHero, alt: "Illustrated Texas high school football players walking toward a lit stadium at sunset", width: 1600, height: 900 },
  authorId: "a-marisol", publishedAt: "2026-08-07", readingMinutes: 10,
  tags: ["texas high school football", "friday night lights", "texas sports", "uil football", "texas culture"], featured: true,
  body: [], relatedCollections: [], relatedDestinations: [],
};

const kolacheOrKlobasnekStub: Article = {
  id: "evergreen-kolache-klobasnek", brandId: "texasdefined", slug: "kolache-or-klobasnek-texas-story",
  title: "Kolache or Klobasnek? The Texas Story Behind Both",
  dek: "Fruit-filled kolaches and sausage-filled klobasneks share Czech roots, but they are not the same pastry. Texas made room for both—and blurred the names along the way.",
  category: "food-bbq", hero: { src: kolacheHero, alt: "Fruit and cheese kolaches beside sausage-filled klobasniky on a Texas bakery tray", width: 1600, height: 900 },
  authorId: "a-marisol", publishedAt: "2026-08-07", readingMinutes: 9,
  tags: ["kolache", "klobasnek", "czech texas", "texas food", "west texas", "czech heritage"], featured: true,
  body: [], relatedCollections: [], relatedDestinations: [],
};

const orderingTexasBarbecueStub: Article = {
  id: "evergreen-ordering-texas-barbecue", brandId: "texasdefined", slug: "beginners-guide-ordering-texas-barbecue",
  title: "A Beginner’s Guide to Ordering Texas Barbecue",
  dek: "New to a Texas barbecue counter? Here is how to order brisket, ribs, sausage, sides and sauce without turning lunch into a vocabulary test.",
  category: "food-bbq", hero: { src: orderingBbqHero, alt: "A Texas barbecue tray with sliced brisket, sausage, pork ribs, pickles, onions and white bread", width: 1600, height: 900 },
  authorId: "a-marisol", publishedAt: "2026-08-07", readingMinutes: 9,
  tags: ["texas barbecue", "brisket", "bbq etiquette", "texas food", "barbecue guide"], featured: true,
  body: [], relatedCollections: [], relatedDestinations: [],
};

const sixFlagsOverTexasMeaningStub: Article = {
  id: "evergreen-six-flags-over-texas-meaning", brandId: "texasdefined", slug: "six-flags-over-texas-meaning",
  title: "What the Six Flags Over Texas Actually Mean",
  dek: "The six flags are more than a theme-park name. They trace the governments that claimed Texas across centuries—and explain why the phrase still carries so much weight here.",
  category: "texas-history", hero: { src: sixFlagsHero, alt: "The Texas State Capitol in Austin with flags flying on poles out front", width: 1600, height: 900 },
  authorId: "a-marisol", publishedAt: "2026-08-07", readingMinutes: 10,
  tags: ["six flags over texas", "texas history", "texas flags", "republic of texas", "texas identity"], featured: true,
  body: [], relatedCollections: [], relatedDestinations: [],
};

const texasRevolutionHistoricSitesRoadTripStub: Article = {
  id: "evergreen-texas-revolution-historic-sites-road-trip", brandId: "texasdefined", slug: "texas-revolution-historic-sites-road-trip",
  title: "Texas Revolution Road Trip: Where Independence Happened",
  dek: "Follow the Texas Revolution through the places where colonists organized, delegates declared independence, armies surrendered and the campaign ended at San Jacinto.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/San_felipe_de_austin_shs_cabin_2007.jpg?width=1600", alt: "Replica log cabin at San Felipe de Austin State Historic Site in Texas", width: 1600, height: 1067, credit: "Larry D. Moore · CC BY 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 14,
  tags: ["texas revolution", "texas independence", "texas history road trip", "san felipe de austin", "washington on the brazos", "goliad", "san jacinto"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/historic-sites",
  body: [], relatedCollections: [], relatedDestinations: ["san-felipe-de-austin", "washington-on-the-brazos", "star-of-the-republic-museum", "fannin-battleground", "presidio-la-bahia", "san-jacinto-battleground"],
};

const nacogdochesSanAugustineHistoricRoadTripStub: Article = {
  id: "evergreen-nacogdoches-san-augustine-historic-road-trip", brandId: "texasdefined", slug: "nacogdoches-san-augustine-historic-road-trip",
  title: "Historic Road Trip: Nacogdoches, Caddo Country & San Augustine",
  dek: "Explore Nacogdoches and San Augustine in two days: Caddo history, El Camino Real, Mission Dolores, historic downtowns and optional forest stops.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Nacogdoches%20downtown.jpg?width=1600", alt: "Historic downtown Nacogdoches", width: 1200, height: 804, credit: "Chris Litherland · CC BY 3.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-10-12", updatedAt: "2026-12-09", readingMinutes: 18,
  tags: ["Nacogdoches","San Augustine","Caddo Mounds","Mission Dolores","El Camino Real"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/travel/historic-road-trips",
  body: [], relatedCollections: [], relatedDestinations: ["nacogdoches","mission-dolores","caddo-mounds-state-historic-site","san-augustine"]
};

const texasFrontierFortsRoadTripStub: Article = {
  id: "evergreen-texas-frontier-forts-road-trip", brandId: "texasdefined", slug: "texas-frontier-forts-road-trip",
  title: "Texas Frontier Forts Road Trip: Four Army Posts That Explain the West",
  dek: "Fort Martin Scott, Fort Griffin, Fort McKavett and Fort Lancaster reveal how soldiers, settlers, travelers, ranchers and Native nations collided across the Texas frontier.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/0011FortGriffinTxAdminBuilding.jpg", alt: "Ruins of the administration building at Fort Griffin State Historic Site in Texas", width: 1024, height: 685, credit: "Mark Fisher · CC BY-SA 3.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 14,
  tags: ["texas frontier forts", "texas history road trip", "fort martin scott", "fort griffin", "fort mckavett", "fort lancaster", "buffalo soldiers"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/historic-sites",
  body: [], relatedCollections: [], relatedDestinations: ["fort-martin-scott", "fort-griffin", "fort-mckavett", "fort-lancaster", "official-texas-longhorn-herd"],
};

const presidentialTexasHistoricHomesStub: Article = {
  id: "evergreen-presidential-texas-historic-homes", brandId: "texasdefined", slug: "presidential-texas-historic-homes",
  title: "Presidential Texas: Historic Homes of Eisenhower, Bush and Sam Rayburn",
  dek: "Three modest Texas homes reveal how national political careers grew from railroad towns, oil-boom neighborhoods and rural North Texas rather than monumental settings.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/2022_03_26_Eisenhour_Birth_Place%2C_Denison%2C_TX_%2828%29.jpg?width=1600", alt: "Eisenhower Birthplace State Historic Site in Denison, Texas", width: 1600, height: 900, credit: "E's & D's Adventures in Life · CC BY 2.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 13,
  tags: ["texas presidents", "eisenhower birthplace", "bush family home", "sam rayburn house", "texas political history", "historic homes"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/historic-sites",
  body: [], relatedCollections: [], relatedDestinations: ["eisenhower-birthplace", "bush-family-home", "sam-rayburn-house", "casa-navarro"],
};

const brazoriaPlantationsSlaveryEmancipationHistoryStub: Article = {
  id: "evergreen-brazoria-plantations-slavery-emancipation-history", brandId: "texasdefined", slug: "brazoria-plantations-slavery-emancipation-history",
  title: "Brazoria County Plantation History: Slavery, Emancipation and Archaeology",
  dek: "Levi Jordan and Varner-Hogg preserve two difficult, essential Texas landscapes where enslaved labor, emancipation, Reconstruction, sharecropping, ranching and archaeology can be read together.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Levi_Jordan_Plantation_State_Historic_Site.jpg", alt: "Levi Jordan Plantation State Historic Site in Brazoria County, Texas", width: 960, height: 720, credit: "Texas Historical Commission · CC BY 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 15,
  tags: ["texas slavery history", "brazoria county history", "levi jordan plantation", "varner hogg plantation", "emancipation", "reconstruction", "texas archaeology"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/historic-sites",
  body: [], relatedCollections: [], relatedDestinations: ["levi-jordan-plantation", "varner-hogg-plantation", "first-capitol-of-texas", "stephen-f-austin-memorial"],
};

const sallieHoggTexasLegacyStub: Article = {
  id: "evergreen-sallie-hogg-texas-legacy", brandId: "texasdefined", slug: "sallie-hogg-texas-legacy",
  title: "Sallie Hogg: The Texas First Lady Who Shaped the Hogg Family's Public-Service Legacy",
  dek: "Sarah Ann 'Sallie' Stinson Hogg was more than the wife of Governor James Stephen Hogg: she helped shape the family's education, music, public-service ethic and social life before her death in 1895.",
  category: "texas-history", region: "piney-woods",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Sarah_Ann_Stinson_Hogg_-_Texas_governors%27_wives_%28IA_texasgovernorswi00jack%29_%28page_116_crop%29.jpg?width=1456", alt: "Historical portrait of Sarah Ann Sallie Stinson Hogg", width: 1456, height: 2349, credit: "Pearl Cashell Jackson, Texas Governors' Wives (1915) · Public domain · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-26", readingMinutes: 9,
  tags: ["Sallie Hogg", "Sarah Ann Stinson Hogg", "James Hogg", "Hogg family", "Texas first ladies", "Quitman Texas", "Texas history"], featured: false,
  sourceName: "Handbook of Texas — Sarah Ann Stinson Hogg", sourceUrl: "https://www.tshaonline.org/handbook/entries/hogg-sarah-ann-stinson-sallie",
  body: [], relatedCollections: [], relatedDestinations: ["governor-jim-hogg-city-park-quitman", "oakwood-cemetery-austin"],
};

const imaHoggTexasLegacyStub: Article = {
  id: "evergreen-ima-hogg-texas-legacy", brandId: "texasdefined", slug: "ima-hogg-texas-legacy",
  title: "Ima Hogg: The Texas Patron Who Turned Family Wealth Into Public Institutions",
  dek: "Ima Hogg helped shape Houston music, Texas mental-health philanthropy, historic preservation and American decorative-arts collecting while turning Bayou Bend and Varner-Hogg into public legacies.",
  category: "texas-history", region: "gulf-coast",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/ImaHogg.jpg?width=1200", alt: "Portrait of Ima Hogg around 1900", width: 1012, height: 1419, credit: "The Elliotts / Museum of Fine Arts, Houston Archives · Public domain · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-25", readingMinutes: 9,
  tags: ["Ima Hogg", "Hogg family", "Bayou Bend", "Houston history", "Hogg Foundation", "historic preservation", "Texas philanthropy"], featured: false,
  sourceName: "Handbook of Texas — Ima Hogg", sourceUrl: "https://www.tshaonline.org/handbook/entries/hogg-ima",
  body: [], relatedCollections: [], relatedDestinations: ["oakwood-cemetery-austin", "bayou-bend-collection-gardens", "winedale-historical-center", "varner-hogg-plantation", "museum-of-fine-arts-houston"],
};

const hoggFamilyTexasLegacyStub: Article = {
  id: "evergreen-hogg-family-texas-legacy", brandId: "texasdefined", slug: "hogg-family-texas-legacy",
  title: "The Hogg Family in Texas: Politics, Oil, Philanthropy and Preservation",
  dek: "James and Sallie Hogg and their children Will, Ima, Mike and Tom became one of Texas's most consequential civic families, linking reform-era politics, oil wealth, mental-health philanthropy, River Oaks, Bayou Bend and historic preservation.",
  category: "texas-history", region: "gulf-coast",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Varner-Hogg_Plantation_-_West_Columbia%2C_Texas_16.jpg?width=1600", alt: "Varner-Hogg Plantation State Historic Site in West Columbia, Texas", width: 1600, height: 652, credit: "Robert Gray · CC BY 2.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-25", readingMinutes: 10,
  tags: ["Hogg family", "James Hogg", "Ima Hogg", "Will Hogg", "Mike Hogg", "Varner-Hogg Plantation", "Bayou Bend", "Texas philanthropy"], featured: false,
  sourceName: "Hogg Foundation for Mental Health — Hogg History", sourceUrl: "https://hogg.utexas.edu/about/history",
  body: [], relatedCollections: [], relatedDestinations: ["governor-jim-hogg-city-park-quitman", "jim-hogg-park-rusk", "oakwood-cemetery-austin", "hogg-building-houston", "bayou-bend-collection-gardens", "winedale-historical-center", "varner-hogg-plantation", "museum-of-fine-arts-houston"],
};

const willHoggTexasLegacyStub: Article = {
  id: "evergreen-will-hogg-texas-legacy", brandId: "texasdefined", slug: "will-hogg-texas-legacy",
  title: "Will Hogg: The Businessman, Civic Planner and Philanthropist Behind a Texas Family Legacy",
  dek: "William Clifford 'Will' Hogg carried the Hogg family from reform-era public life into Houston business, city planning, River Oaks, university advocacy, arts patronage and the estate that helped create the Hogg Foundation for Mental Health.",
  category: "texas-history", region: "gulf-coast",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/BayouBendHome.JPG?width=1600", alt: "Bayou Bend estate in Houston, home of Will, Ima and Mike Hogg in the late 1920s", width: 1600, height: 1200, credit: "Postoak · Public domain · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-26", readingMinutes: 9,
  tags: ["Will Hogg", "William Clifford Hogg", "Hogg family", "River Oaks", "Bayou Bend", "Hogg Foundation", "Houston history", "University of Texas"], featured: false,
  sourceName: "Handbook of Texas — William Clifford Hogg", sourceUrl: "https://www.tshaonline.org/handbook/entries/hogg-william-clifford",
  body: [], relatedCollections: [], relatedDestinations: ["oakwood-cemetery-austin", "hogg-building-houston", "bayou-bend-collection-gardens", "varner-hogg-plantation", "museum-of-fine-arts-houston"],
};

const hoggFoundationMentalHealthHistoryStub: Article = {
  id: "evergreen-hogg-foundation-mental-health-history", brandId: "texasdefined", slug: "hogg-foundation-mental-health-texas-history",
  title: "The Hogg Foundation for Mental Health: How a Texas Family Endowment Became a Statewide Institution",
  dek: "Will Hogg's estate, Ima and Mike Hogg's decisions and The University of Texas turned one family's fortune into a statewide mental-health institution that has operated since 1940.",
  category: "texas-history", region: "hill-country",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Hogg_Building_--_Also_Called_Hogg_Palace.jpg?width=1600", alt: "Hogg Building in downtown Houston, built by Will C. Hogg in 1921", width: 3063, height: 2419, credit: "i_am_jim · CC BY-SA 3.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-26", readingMinutes: 10,
  tags: ["Hogg Foundation for Mental Health", "Ima Hogg", "Will Hogg", "Mike Hogg", "University of Texas", "Texas mental health history", "Texas philanthropy"], featured: false,
  sourceName: "Hogg Foundation for Mental Health — Hogg History", sourceUrl: "https://hogg.utexas.edu/about/history",
  body: [], relatedCollections: [], relatedDestinations: ["bayou-bend-collection-gardens", "varner-hogg-plantation"],
};

const hoggFamilyHeritageTrailTexasStub: Article = {
  id: "evergreen-hogg-family-heritage-trail-texas", brandId: "texasdefined", slug: "hogg-family-heritage-trail-texas",
  title: "Hogg Family Heritage Trail: Six Texas Places That Tell the Story",
  dek: "Follow the Hogg family from James Hogg's East Texas birthplace and marriage through Austin, Houston, oil-era Brazoria County and Ima Hogg's preservation legacy at Winedale.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Oakwood_Cemetery_%28Austin%2C_Texas%29_03.jpg?width=1600", alt: "Oakwood Cemetery in Austin, Texas, where members of the Hogg family are buried", width: 3188, height: 4252, credit: "Oleg Yunakov · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-26", readingMinutes: 11,
  tags: ["Hogg family", "James Hogg", "Sallie Hogg", "Ima Hogg", "Will Hogg", "Texas history road trip", "Bayou Bend", "Varner-Hogg Plantation", "Winedale"], featured: false,
  sourceName: "Hogg Foundation for Mental Health — Hogg History", sourceUrl: "https://hogg.utexas.edu/about/history",
  body: [], relatedCollections: [], relatedDestinations: ["jim-hogg-park-rusk", "governor-jim-hogg-city-park-quitman", "oakwood-cemetery-austin", "winedale-historical-center", "bayou-bend-collection-gardens", "hogg-building-houston", "varner-hogg-plantation"],
};

const riverOaksHoggBrothersPlanningHistoryStub: Article = {
  id: "evergreen-river-oaks-hogg-brothers-planning-history", brandId: "texasdefined", slug: "river-oaks-hogg-brothers-houston-planning-history",
  title: "River Oaks, the Hogg Brothers and the Making of Planned Houston",
  dek: "Will and Mike Hogg helped turn a wooded edge of 1920s Houston into one of the city's most influential planned communities—a model of landscape design, private controls and civic ambition that also enforced exclusion.",
  category: "texas-history", region: "gulf-coast",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/KrogerHoustonTX.JPG?width=1600", alt: "River Oaks Shopping Center along West Gray in Houston", width: 2272, height: 1704, credit: "WhisperToMe · Public domain · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-09-26", readingMinutes: 11,
  tags: ["River Oaks", "Will Hogg", "Mike Hogg", "Houston planning", "Houston history", "Hogg family", "garden suburbs", "deed restrictions"], featured: false,
  sourceName: "Handbook of Texas — River Oaks, Houston", sourceUrl: "https://www.tshaonline.org/handbook/entries/river-oaks-houston",
  body: [], relatedCollections: [], relatedDestinations: ["bayou-bend-collection-gardens", "hogg-building-houston", "museum-of-fine-arts-houston"],
};

const texasBorderlandsHistoricSitesGuideStub: Article = {
  id: "evergreen-texas-borderlands-historic-sites-guide", brandId: "texasdefined", slug: "texas-borderlands-historic-sites-guide",
  title: "Texas Borderlands Historic Sites: Missions, Tejano Politics and the Rio Grande World",
  dek: "Connect Old Socorro Mission, Magoffin Home, Casa Navarro, Lipantitlán and Mission Dolores to the Indigenous, Spanish, Mexican, Tejano and American histories that overlap across Texas borderlands.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Magoffin_home_2009.jpg?width=1600", alt: "Magoffin Home State Historic Site in El Paso, Texas", width: 1600, height: 965, credit: "Larry D. Moore · CC BY 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 13,
  tags: ["texas borderlands", "tejano history", "old socorro mission", "magoffin home", "casa navarro", "lipantitlan", "mission dolores"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/historic-sites",
  body: [], relatedCollections: [], relatedDestinations: ["old-socorro-mission", "magoffin-home", "casa-navarro", "lipantitlan", "mission-dolores"],
};

const texasWorldWarIIHistoricSitesGuideStub: Article = {
  id: "evergreen-texas-world-war-ii-historic-sites-guide", brandId: "texasdefined", slug: "texas-world-war-ii-historic-sites-guide",
  title: "Texas and World War II: Five Historic Places That Connect the State to a Global War",
  dek: "Battleship Texas, Eisenhower's Denison birthplace, the National Museum of the Pacific War, Harlingen's Iwo Jima monument and Slaton's Harvey House connect Texas to combat, command, memory and wartime mobility.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Fredericksburg_July_2017_7_%28Admiral_Nimitz_Museum%29.jpg?width=1600", alt: "Admiral Nimitz Museum, part of the National Museum of the Pacific War in Fredericksburg, Texas", width: 1600, height: 1067, credit: "Michael Barera · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 16,
  tags: ["texas world war ii", "battleship texas", "eisenhower birthplace", "national museum pacific war", "iwo jima monument harlingen", "slaton harvey house", "texas military history"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/historic-sites",
  body: [], relatedCollections: [], relatedDestinations: ["battleship-texas", "eisenhower-birthplace", "national-museum-pacific-war", "iwo-jima-museum-monument", "slaton-harvey-house"],
};

const ussLexingtonCv16HistoryVisitorGuideStub: Article = {
  id: "evergreen-uss-lexington-cv16-history-visitor-guide", brandId: "texasdefined", slug: "uss-lexington-cv16-history-visitor-guide",
  title: "USS Lexington (CV-16): The Blue Ghost, World War II Aircraft Carrier and Corpus Christi Museum",
  dek: "The complete story of USS Lexington: Pacific combat, postwar aviation, service as a Navy training carrier, and the preserved Corpus Christi museum with current visitor details and archival photos.",
  category: "texas-history", region: "gulf-coast",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/USS_Lexington_%28CV-16%29_underway_on_13_June_1944.jpg?width=1600", alt: "USS Lexington CV-16 in the Pacific on June 13, 1944", width: 5732, height: 4313, credit: "U.S. Navy 80-G-236932 · Public domain · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-10-14", updatedAt: "2026-10-14", readingMinutes: USS_LEXINGTON_CV16_READING_MINUTES,
  tags: ["USS Lexington", "CV-16", "Blue Ghost", "Corpus Christi", "WWII aircraft carrier"], featured: true,
  sourceName: "USS Lexington Museum on the Bay", sourceUrl: "https://usslexington.com/about-the-uss-lexington/the-ship/",
  body: [], relatedCollections: [], relatedDestinations: ["uss-lexington-museum-corpus-christi", "texas-state-aquarium", "battleship-texas"],
};

const ussTexas1895OriginalBattleshipStub: Article = {
  id: "evergreen-uss-texas-1895-original-battleship", brandId: "texasdefined", slug: "uss-texas-1895-original-battleship",
  title: "The First USS Texas (1895–1911): Spanish–American War Battleship and San Marcos",
  dek: "Before the surviving Battleship Texas BB-35, a different USS Texas fought at Santiago de Cuba in 1898. Discover its unusual design, people, service, renaming, gunnery-test wreck and archival images.",
  category: "texas-history", region: "gulf-coast",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/USS_Texas_%281895-1911%29.jpg?width=1280", alt: "The first USS Texas photographed before the dreadnought era", width: 740, height: 576, credit: "U.S. Navy / NHHC NH 63506 · Public domain · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-10-14", updatedAt: "2026-10-14", readingMinutes: 19,
  tags: ["original USS Texas", "USS Texas 1895", "USS San Marcos", "Spanish-American War Texas", "Battle of Santiago de Cuba"], featured: true,
  sourceName: "Naval History and Heritage Command", sourceUrl: "https://www.history.navy.mil/browse-by-topic/ships/ships-of-steam/uss-texas.html",
  body: [], relatedCollections: [], relatedDestinations: ["battleship-texas", "san-jacinto-battleground"],
};

const battleshipTexasBB35HistoryRestorationStub: Article = {
  id: "evergreen-battleship-texas-bb-35-history-restoration", brandId: "texasdefined", slug: "battleship-texas-bb-35-history-restoration",
  title: "Battleship Texas (BB-35): The Last Dreadnought and Its Return to Galveston",
  dek: "Commissioned in 1914, Battleship Texas served in both World Wars, fired on Normandy, Iwo Jima and Okinawa, became a museum ship in 1948 and is now being restored for a new permanent home at Pier 15 in Galveston.",
  category: "texas-history", region: "gulf-coast",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/USS_Texas_%28BB-35%29_underway_off_San_Pedro%2C_California_%28USA%29%2C_in_December_1944_%2880-G-288338%29.jpg?width=1600", alt: "USS Texas BB-35 underway off San Pedro, California, in December 1944", width: 1600, height: 997, credit: "U.S. Navy · Public domain · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 16,
  tags: ["Battleship Texas", "USS Texas BB-35", "Texas military history", "Texas naval history", "World War I", "World War II", "D-Day", "Galveston"], featured: true,
  sourceName: "Battleship Texas Foundation", sourceUrl: "https://battleshiptexas.org/",
  body: [], relatedCollections: [], relatedDestinations: ["battleship-texas", "galveston-island-historic-pleasure-pier", "moody-gardens", "galveston-island-state-park"],
};

const texasMilitaryHistoryTimelineStub: Article = {
  id: "evergreen-texas-military-history-timeline", brandId: "texasdefined", slug: "texas-military-history-timeline",
  title: "Texas Military History: From the Revolution to the World Wars",
  dek: "A chronological guide to the battles, frontier posts, state forces, naval history, border mobilizations and global wars that shaped Texas from 1835 into the modern era.",
  category: "texas-history",
  hero: { src: "/images/explore/historic-sites/battleship-texas.jpg", alt: "Battleship Texas, the historic battleship that served in both World Wars", width: 1600, height: 1067, credit: "Daniel Schwen · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 17,
  tags: ["texas military history", "texas revolution", "republic of texas army", "texas frontier forts", "texas civil war", "texas national guard", "texas world war ii", "battleship texas"], featured: true,
  sourceName: "Texas Military Department", sourceUrl: "https://tmd.texas.gov/texas-military-department-history",
  body: [], relatedCollections: [], relatedDestinations: ["the-alamo", "san-jacinto-battleground", "fort-martin-scott", "fort-griffin", "fort-mckavett", "fort-lancaster", "sabine-pass-battleground", "palmito-ranch-battlefield", "battleship-texas", "national-museum-pacific-war", "iwo-jima-museum-monument"],
};

const texasCivilWarSitesGuideStub: Article = {
  id: "evergreen-texas-civil-war-sites-guide", brandId: "texasdefined", slug: "texas-civil-war-sites-guide",
  title: "Texas in the Civil War: Battlefields, Emancipation, Reconstruction and Memory",
  dek: "Follow Texas from secession and Gulf Coast fighting through Palmito Ranch, Juneteenth, emancipation, Reconstruction and the later places where Texans preserved—and reshaped—the war's memory.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Richard_Dowling_Memorial_Sabine_Pass_TX.jpg?width=1600", alt: "Richard Dowling Memorial at Sabine Pass Battleground State Historic Site in Texas", width: 1600, height: 1200, credit: "Junglecat · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 16,
  tags: ["texas civil war", "reconstruction texas", "sabine pass", "palmito ranch", "juneteenth", "texas military history", "emancipation texas", "civil war memory"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/learn/military-history/texas-civil-war",
  body: [], relatedCollections: [], relatedDestinations: ["sabine-pass-battleground", "palmito-ranch-battlefield", "confederate-reunion-grounds", "sam-bell-maxey-house", "levi-jordan-plantation", "varner-hogg-plantation", "starr-family-home"],
};

const republicOfTexasGovernmentTrailStub: Article = {
  id: "evergreen-republic-of-texas-government-trail", brandId: "texasdefined", slug: "republic-of-texas-government-trail",
  title: "Republic of Texas Government Trail: San Felipe, Washington, Columbia and Austin",
  dek: "Follow Texas government from Austin's colonial capital and the provisional government through the independence convention, the Republic's first Congress, international diplomacy and the final years before statehood.",
  category: "texas-history",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/First_Capitol_of_the_Republic_of_Texas_%283967003172%29.jpg", alt: "Historic photograph of the First Capitol of the Republic of Texas in West Columbia", width: 575, height: 725, credit: "F. E. Beach / DeGolyer Library, SMU · no known copyright restrictions · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 15,
  tags: ["republic of texas", "texas capitals", "san felipe de austin", "washington on the brazos", "west columbia texas", "french legation", "texas government history", "sam houston"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/historic-sites",
  body: [], relatedCollections: [], relatedDestinations: ["san-felipe-de-austin", "washington-on-the-brazos", "star-of-the-republic-museum", "first-capitol-of-texas", "stephen-f-austin-memorial", "french-legation", "barrington-living-history-farm"],
};

const washingtonOnTheBrazosWeekendGuideStub: Article = {
  id: "evergreen-washington-on-the-brazos-weekend-guide", brandId: "texasdefined", slug: "washington-on-the-brazos-weekend-guide",
  title: "A History Weekend at Washington-on-the-Brazos",
  dek: "Plan a history-first day or overnight around Independence Hall, the Star of the Republic Museum and Barrington Living History Farm without rushing the Brazos landscape that connects them.",
  category: "road-trips",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Brazos_River_at_Washington_on_the_Brazos.jpg?width=1600", alt: "The Brazos River at Washington-on-the-Brazos State Historic Site", width: 1600, height: 900, credit: "Larry D. Moore · CC BY 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 11,
  tags: ["washington on the brazos", "texas history weekend", "star of the republic museum", "barrington living history farm", "texas road trip", "washington county"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/historic-sites/washington-brazos",
  body: [], relatedCollections: [], relatedDestinations: ["washington-on-the-brazos", "star-of-the-republic-museum", "barrington-living-history-farm", "san-felipe-de-austin", "fanthorp-inn"],
};

const goliadHistoryWeekendGuideStub: Article = {
  id: "evergreen-goliad-history-weekend-guide", brandId: "texasdefined", slug: "goliad-history-weekend-guide",
  title: "A Goliad History Weekend: Fannin Battleground to Presidio La Bahía",
  dek: "Follow the Goliad campaign in the right order—from the Coleto battlefield to Presidio La Bahía—then slow down enough to see the Spanish, Mexican and Republic-era layers around the story.",
  category: "road-trips",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Presidio_Nuestra_Senora_de_Loreto_de_la_Bahia%2C_commonly_known_as_Presidio_La_Bahia%2C_Goliad%2C_Texas.jpg?width=1600", alt: "Presidio La Bahía in Goliad, Texas", width: 1600, height: 1195, credit: "Jkulick · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 11,
  tags: ["goliad texas", "fannin battleground", "presidio la bahia", "texas revolution road trip", "goliad weekend", "texas history"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/historic-sites/presidio-la-bahia",
  body: [], relatedCollections: [], relatedDestinations: ["fannin-battleground", "presidio-la-bahia"],
};

const fredericksburgHistoryWeekendGuideStub: Article = {
  id: "evergreen-fredericksburg-history-weekend-guide", brandId: "texasdefined", slug: "fredericksburg-history-weekend-guide",
  title: "A History-First Weekend in Fredericksburg",
  dek: "Build a Fredericksburg weekend around the National Museum of the Pacific War, Fort Martin Scott and the town's German-Texas heritage instead of treating history as an afterthought to Main Street.",
  category: "road-trips",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Fort_martin_scott_2008.jpg?width=1600", alt: "Fort Martin Scott State Historic Site in Fredericksburg, Texas", width: 1600, height: 1200, credit: "Larry D. Moore · CC BY 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-08-19", readingMinutes: 12,
  tags: ["fredericksburg texas history", "national museum pacific war", "fort martin scott", "german texas", "fredericksburg weekend", "texas hill country history"], featured: true,
  sourceName: "National Museum of the Pacific War", sourceUrl: "https://www.pacificwarmuseum.org/visit",
  body: [], relatedCollections: [], relatedDestinations: ["national-museum-pacific-war", "fort-martin-scott"],
};

const historicSanAntonioHeritageRoadTripStub: Article = {
  id: "evergreen-historic-san-antonio-heritage-road-trip", brandId: "texasdefined", slug: "historic-san-antonio-heritage-road-trip",
  title: "Historic San Antonio Road Trip: Missions, King William, the Alamo and Downtown",
  dek: "A two-day heritage route with the missions, downtown plazas, King William and independently verified visitor access.",
  category: "texas-history", region: "south-texas",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Mission%20San%20Jose%20San%20Antonio%2001.jpg?width=1600", alt: "Historic stonework at Mission San José in San Antonio", width: 4608, height: 3456, credit: "Steven B Yount · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-marisol", publishedAt: "2026-10-12", updatedAt: "2026-10-12", readingMinutes: 21,
  tags: ["San Antonio history", "historic San Antonio road trip", "San Antonio Missions", "King William", "Tejano history"],
  featured: true, sourceName: "National Park Service and Texas Historical Commission", sourceUrl: "https://www.nps.gov/saan/planyourvisit/index.htm",
  body: [], relatedCollections: [], relatedDestinations: ["the-alamo", "casa-navarro", "san-antonio-missions-national-historical-park", "king-william-historic-district", "menger-hotel-san-antonio", "mission-san-jose-san-antonio"],
};

const fredericksburgJohnsonCityHistoricRoadTripStub: Article = {
  id: "evergreen-fredericksburg-johnson-city-historic-road-trip", brandId: "texasdefined", slug: "fredericksburg-johnson-city-historic-road-trip",
  title: "Fredericksburg to Johnson City: The Complete Historic Hill Country Road Trip",
  dek: "Historic Fredericksburg, Fort Martin Scott, the Pacific War museum, Stonewall, LBJ Ranch, Sauer-Beckmann Farm, Hye and Johnson City with present-day closures, costs and a Luckenbach detour.",
  category: "road-trips", region: "hill-country",
  hero: { src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Lyndon_B._Johnson_Ranch_October_2020_28_%28Texas_White_House%29.jpg?width=1600", alt: "The Texas White House at LBJ Ranch near Stonewall; exterior image, interior currently closed", width: 1600, height: 1067, credit: "Michael Barera · CC BY-SA 4.0 · Wikimedia Commons" },
  authorId: "a-dell", publishedAt: "2026-10-12", readingMinutes: 19,
  tags: ["fredericksburg to johnson city", "lbj ranch", "hill country historic sites", "stonewall", "fort martin scott", "luckenbach"], featured: true,
  sourceName: "Texas Historical Commission", sourceUrl: "https://thc.texas.gov/blog/historic-road-trip-fredericksburg-johnson-city",
  body: [], relatedCollections: [], relatedDestinations: ["fredericksburg", "fort-martin-scott", "stonewall", "hye", "johnson-city", "luckenbach"],
};

export const standaloneEvergreenStubs: Article[] = [
  historicSanAntonioHeritageRoadTripStub,
  houstonMarathonSpectatorPlanStub,
  texasSportsWeekendCalendarGuideStub,
  rodeo101Stub,
  texasHighSchoolFootballClassificationsStub,
  texasSixManFootballExplainedStub,
  texasHighSchoolFootballPlayoffsStub,
  texasHighSchoolFootballScoresSchedulesStub,
  texasHighSchoolFootball2026CalendarStub,
  highSchoolFootballNewcomersStub,
  kolacheOrKlobasnekStub,
  orderingTexasBarbecueStub,
  sixFlagsOverTexasMeaningStub,
  texasRevolutionHistoricSitesRoadTripStub,
  texasFrontierFortsRoadTripStub,
  nacogdochesSanAugustineHistoricRoadTripStub,
  presidentialTexasHistoricHomesStub,
  brazoriaPlantationsSlaveryEmancipationHistoryStub,
  sallieHoggTexasLegacyStub,
  imaHoggTexasLegacyStub,
  hoggFamilyTexasLegacyStub,
  willHoggTexasLegacyStub,
  hoggFoundationMentalHealthHistoryStub,
  hoggFamilyHeritageTrailTexasStub,
  riverOaksHoggBrothersPlanningHistoryStub,
  texasBorderlandsHistoricSitesGuideStub,
  texasWorldWarIIHistoricSitesGuideStub,
  battleshipTexasBB35HistoryRestorationStub,
  ussTexas1895OriginalBattleshipStub,
  ussLexingtonCv16HistoryVisitorGuideStub,
  texasMilitaryHistoryTimelineStub,
  texasCivilWarSitesGuideStub,
  republicOfTexasGovernmentTrailStub,
  washingtonOnTheBrazosWeekendGuideStub,
  goliadHistoryWeekendGuideStub,
  fredericksburgHistoryWeekendGuideStub,
  fredericksburgJohnsonCityHistoricRoadTripStub,
];

export async function loadStandaloneEvergreenArticle(brandId: string, slug: string): Promise<Article | null> {
  if (brandId !== "texasdefined") return null;
  if (slug === houstonMarathonSpectatorPlanStub.slug) return import("./houston-marathon-spectator-plan").then((module) => module.houstonMarathonSpectatorPlanArticle);
  if (slug === texasSportsWeekendCalendarGuideStub.slug) return import("./texas-sports-weekend-calendar-guide").then((module) => module.texasSportsWeekendCalendarGuideArticle);
  if (slug === rodeo101Stub.slug) return import("./rodeo-101").then((module) => module.rodeo101Article);
  if (slug === texasHighSchoolFootballClassificationsStub.slug) return import("./texas-high-school-football-classifications").then((module) => module.texasHighSchoolFootballClassificationsArticle);
  if (slug === texasSixManFootballExplainedStub.slug) return import("./texas-six-man-football-explained").then((module) => module.texasSixManFootballExplainedArticle);
  if (slug === texasHighSchoolFootballPlayoffsStub.slug) return import("./texas-high-school-football-playoffs").then((module) => module.texasHighSchoolFootballPlayoffsArticle);
  if (slug === texasHighSchoolFootballScoresSchedulesStub.slug) return import("./texas-high-school-football-scores-schedules").then((module) => module.texasHighSchoolFootballScoresSchedulesArticle);
  if (slug === texasHighSchoolFootball2026CalendarStub.slug) return import("./texas-high-school-football-2026-calendar").then((module) => module.texasHighSchoolFootball2026CalendarArticle);
  if (slug === highSchoolFootballNewcomersStub.slug) return import("./high-school-football-newcomers").then((module) => module.highSchoolFootballNewcomersArticle);
  if (slug === kolacheOrKlobasnekStub.slug) return import("./kolache-or-klobasnek").then((module) => module.kolacheOrKlobasnekArticle);
  if (slug === orderingTexasBarbecueStub.slug) return import("./ordering-texas-barbecue").then((module) => module.orderingTexasBarbecueArticle);
  if (slug === sixFlagsOverTexasMeaningStub.slug) return import("./six-flags-over-texas-meaning").then((module) => module.sixFlagsOverTexasMeaningArticle);
  if (slug === texasRevolutionHistoricSitesRoadTripStub.slug) return import("./texas-revolution-historic-sites-road-trip").then((module) => module.texasRevolutionHistoricSitesRoadTripArticle);
  if (slug === texasFrontierFortsRoadTripStub.slug) return import("./texas-frontier-forts-road-trip").then((module) => module.texasFrontierFortsRoadTripArticle);
  if (slug === nacogdochesSanAugustineHistoricRoadTripStub.slug) return import("./nacogdoches-san-augustine-historic-road-trip").then((module) => module.nacogdochesSanAugustineHistoricRoadTripArticle);
  if (slug === presidentialTexasHistoricHomesStub.slug) return import("./presidential-texas-historic-homes").then((module) => module.presidentialTexasHistoricHomesArticle);
  if (slug === brazoriaPlantationsSlaveryEmancipationHistoryStub.slug) return import("./brazoria-plantations-slavery-emancipation-history").then((module) => module.brazoriaPlantationsSlaveryEmancipationHistoryArticle);
  if (slug === sallieHoggTexasLegacyStub.slug) return import("./sallie-hogg-texas-legacy").then((module) => module.sallieHoggTexasLegacyArticle);
  if (slug === imaHoggTexasLegacyStub.slug) return import("./ima-hogg-texas-legacy").then((module) => module.imaHoggTexasLegacyArticle);
  if (slug === hoggFamilyTexasLegacyStub.slug) return import("./hogg-family-texas-legacy").then((module) => module.hoggFamilyTexasLegacyArticle);
  if (slug === willHoggTexasLegacyStub.slug) return import("./will-hogg-texas-legacy").then((module) => module.willHoggTexasLegacyArticle);
  if (slug === hoggFoundationMentalHealthHistoryStub.slug) return import("./hogg-foundation-mental-health-texas-history").then((module) => module.hoggFoundationMentalHealthHistoryArticle);
  if (slug === hoggFamilyHeritageTrailTexasStub.slug) return import("./hogg-family-heritage-trail-texas").then((module) => module.hoggFamilyHeritageTrailTexasArticle);
  if (slug === riverOaksHoggBrothersPlanningHistoryStub.slug) return import("./river-oaks-hogg-brothers-houston-planning-history").then((module) => module.riverOaksHoggBrothersPlanningHistoryArticle);
  if (slug === historicSanAntonioHeritageRoadTripStub.slug) return import("./historic-san-antonio-heritage-road-trip").then((module) => module.historicSanAntonioHeritageRoadTripArticle);
  if (slug === texasBorderlandsHistoricSitesGuideStub.slug) return import("./texas-borderlands-historic-sites-guide").then((module) => module.texasBorderlandsHistoricSitesGuideArticle);
  if (slug === texasWorldWarIIHistoricSitesGuideStub.slug) return import("./texas-world-war-ii-historic-sites-guide").then((module) => module.texasWorldWarIIHistoricSitesGuideArticle);
  if (slug === battleshipTexasBB35HistoryRestorationStub.slug) return import("./battleship-texas-bb-35-history-restoration").then((module) => module.battleshipTexasBB35HistoryRestorationArticle);
  if (slug === ussTexas1895OriginalBattleshipStub.slug) return import("./uss-texas-1895-original-battleship").then((module) => module.ussTexas1895OriginalBattleshipArticle);
  if (slug === ussLexingtonCv16HistoryVisitorGuideStub.slug) return import("./uss-lexington-cv16-history-visitor-guide").then((module) => module.ussLexingtonCv16HistoryVisitorGuideArticle);
  if (slug === texasMilitaryHistoryTimelineStub.slug) return import("./texas-military-history-timeline").then((module) => module.texasMilitaryHistoryTimelineArticle);
  if (slug === texasCivilWarSitesGuideStub.slug) return import("./texas-civil-war-sites-guide").then((module) => module.texasCivilWarSitesGuideArticle);
  if (slug === republicOfTexasGovernmentTrailStub.slug) return import("./republic-of-texas-government-trail").then((module) => module.republicOfTexasGovernmentTrailArticle);
  if (slug === washingtonOnTheBrazosWeekendGuideStub.slug) return import("./washington-on-the-brazos-weekend-guide").then((module) => module.washingtonOnTheBrazosWeekendGuideArticle);
  if (slug === goliadHistoryWeekendGuideStub.slug) return import("./goliad-history-weekend-guide").then((module) => module.goliadHistoryWeekendGuideArticle);
  if (slug === fredericksburgHistoryWeekendGuideStub.slug) return import("./fredericksburg-history-weekend-guide").then((module) => module.fredericksburgHistoryWeekendGuideArticle);
  if (slug === fredericksburgJohnsonCityHistoricRoadTripStub.slug) return import("./fredericksburg-johnson-city-historic-road-trip").then((module) => module.fredericksburgJohnsonCityHistoricRoadTripArticle);
  return null;
}
