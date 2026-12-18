/**
 * Regional planning comparisons. Only the selected collection's entry is sent
 * to its route loader. Dates cover these specific facts, not an entire place
 * catalog or a claim of an in-person visit.
 */
export interface RegionalAuthorityGuide {
  path: string;
  checkedAt: string;
  heading: string;
  answer: string;
  choices: readonly {
    name: string;
    detail: string;
    mapDestination: string;
    sourceLabel: string;
    sourceUrl: string;
  }[];
  plan: string;
}

const checkedAt = "2026-12-17";

export const REGIONAL_AUTHORITY_GUIDES: readonly RegionalAuthorityGuide[] = [
  {
    path: "dallas/things-to-do",
    checkedAt,
    heading: "An Arts District day on a realistic budget",
    answer: "For two adults who want an indoor-and-outdoor art day, the Dallas Museum of Art and Nasher Sculpture Center are a compatible pair: the DMA's ordinary collection admission is free and the Nasher's standard adult rate is $10. A pair of adults can therefore budget $20 for these standard admissions, before transit, parking, food or paid exhibitions.",
    choices: [
      { name: "Dallas Museum of Art", detail: "Start with the permanent collection, including work from many centuries and cultures. The museum requests an admission ticket for each visitor, including children, even when general admission is free. It lists Wednesday through Sunday opening from 11 a.m. to 5 p.m.; paid exhibitions have their own ticket rules.", mapDestination: "Dallas Museum of Art, Dallas, Texas", sourceLabel: "DMA admission and opening days", sourceUrl: "https://dma.org/visit" },
      { name: "Nasher Sculpture Center", detail: "Choose the sculpture galleries and garden if you want a more focused second visit. Adult general admission is $10, children younger than 12 are free, and people presenting a DART ticket qualify for an $8 rate. Its usual opening days are Wednesday through Sunday, 11 a.m. to 5 p.m.", mapDestination: "Nasher Sculpture Center, Dallas, Texas", sourceLabel: "Nasher hours and admission", sourceUrl: "https://www.nashersculpturecenter.org/visit/plan-a-visit/hours-admission" },
    ],
    plan: "Suggested order: reserve the DMA ticket first, leave time for a lunch break, then visit the Nasher in the afternoon. On Mondays or Tuesdays, choose another anchor attraction rather than trying this pair. Check special exhibitions, holiday closures and garden access before setting out.",
  },
  {
    path: "killeen-temple/things-to-do",
    checkedAt,
    heading: "Choose an outdoor Killeen outing or a Temple museum day",
    answer: "Lions Club Park in Killeen makes sense for a flexible walking outing, while Temple's railroad museum gives the day a specific indoor history focus. These are distinct anchors on opposite sides of the market: start from whichever city you are already in rather than driving back and forth across the area.",
    choices: [
      { name: "Lions Club Park, Killeen", detail: "Killeen's facility information lists a 1.4-mile walking trail. Plan a loop or shorter out-and-back before adding other activities; the recreation and aquatic facilities have separate schedules and rules.", mapDestination: "Lions Club Park, Killeen, Texas", sourceLabel: "City of Killeen park details", sourceUrl: "https://www.killeentexas.gov/Facilities/Facility/Details/Lions-Club-Park-4" },
      { name: "Temple Railroad & Heritage Museum", detail: "The visitor bureau lists exhibits in the Santa Fe depot, normal opening Tuesday–Saturday from 10 a.m. until 4 p.m., and standard admission of $4 for ages 13–59, $3 for age 60 or older, $2 for ages 5–12, and free admission for younger children. Active-duty military admission is free with identification. A family of two adults and two children ages 5–12 can budget $12 for ordinary admission.", mapDestination: "Temple Railroad and Heritage Museum, Temple, Texas", sourceLabel: "Discover Temple museum visitor information", sourceUrl: "https://www.discovertemple.com/things-to-do/attractions/museums/temple-railroad-and-heritage-museum/" },
    ],
    plan: "For a museum day, choose Temple as the main stop and plan lunch there; for a flexible short outing, start at Lions Club Park before the hottest part of the day. If you combine them, verify the museum hours and actual road route first. Do not treat the park trail and the museum as one walkable district.",
  },
  {
    path: "lubbock/small-towns-2-hours",
    checkedAt,
    heading: "Pick a South Plains direction, not six towns in one day",
    answer: "The middle geographic band includes different South Plains stories. Post looks toward the Caprock and its founder's planned settlement; Floydada and Tulia are courthouse towns; Brownfield, Lamesa and Muleshoe reveal different agricultural and ranch-country histories. Choose one direction and one main town to make time for exploring.",
    choices: [
      { name: "Post for industrial and settlement history", detail: "The courthouse lawn offers a starting point for the story of founder Charles W. Post. The local chamber also identifies the old sanitarium as the building housing the Garza County Historical Museum; verify indoor hours separately before making it the reason for the trip.", mapDestination: "Garza County Courthouse, Post, Texas", sourceLabel: "Post Chamber of Commerce attractions", sourceUrl: "https://postcitytexas.com/things-to-do/" },
      { name: "Floydada for a courthouse-square stop", detail: "The state marker by the west entrance of the county courthouse relates how the county seat developed. This is a compact outdoor heritage stop, not a promise of a staffed museum or access inside government buildings.", mapDestination: "Floyd County Courthouse, Floydada, Texas", sourceLabel: "Texas Historical Commission Floydada marker", sourceUrl: "https://atlas.thc.texas.gov/Details/5153003867" },
    ],
    plan: "Suggested day: choose Post southeastward or Floydada northeastward, then spend time on the local heritage anchor and lunch. The longer northwestern trips to Muleshoe and Tulia deserve a separate outing. Use the route links below for current mileage and actual travel time; these bands do not represent two-hour driving guarantees.",
  },
  {
    path: "tyler/small-towns-1-hour",
    checkedAt,
    heading: "Railroad heritage or East Texas oil history?",
    answer: "Mineola is a natural first choice for downtown and railroad heritage; Gladewater and Van are alternatives when the oil-boom story matters more. Henderson offers a different county-seat history. The most useful choice depends on the day of the week and whether you want an indoor museum or an outdoor historic marker.",
    choices: [
      { name: "Gladewater Museum", detail: "The museum's FAQ lists ordinary admission as free and opens on Friday and Saturday from 10 a.m. until 4 p.m., with other visits by appointment. It makes a stronger planned museum trip on those days; confirm holiday changes directly.", mapDestination: "Gladewater Museum, Gladewater, Texas", sourceLabel: "Gladewater Museum visitor FAQ", sourceUrl: "https://www.gladewatermuseum.org/faq" },
      { name: "Van discovery-well history", detail: "The Texas Historical Commission identifies the Jarman discovery-well marker near Walnut and Ohio streets, documenting the October 1929 discovery. Treat this as a short heritage stop and do not assume access to oilfield property or museum interiors from the marker listing.", mapDestination: "Walnut Street and Ohio Street, Van, Texas", sourceLabel: "Texas Historical Commission discovery-well record", sourceUrl: "https://atlas.thc.texas.gov/Details/5467011422" },
    ],
    plan: "On Friday or Saturday, choose Gladewater if you want museum time; on a different day, pick a town with a confirmed open attraction instead. A morning spent in one town is more useful than driving a multi-town checklist. Tyler's ring distances are approximate geographic screening, not promised drive times.",
  },
  {
    path: "abilene/small-towns-1-hour",
    checkedAt,
    heading: "Two different Big Country heritage drives",
    answer: "Clyde and Baird share the eastbound railroad corridor, while Anson and Albany make sense for courthouse and county-seat history to the north and northeast. Choose the Clyde–Baird pair for a compact railroad-themed outing or make Albany the separate main destination for an architectural stop.",
    choices: [
      { name: "Baird's former railroad depot", detail: "The state historical record identifies the former Texas & Pacific railway depot as a two-story brick structure dating to 1911. Start with the exterior and the marker; confirm any interior access separately.", mapDestination: "Texas and Pacific Railroad Depot, Baird, Texas", sourceLabel: "Texas Historical Commission Baird depot record", sourceUrl: "https://atlas.thc.texas.gov/Details/5059005241" },
      { name: "Albany's historic courthouse", detail: "The state atlas documents the stone courthouse constructed in 1883–84. It gives an architecture-focused visitor a concrete square to explore instead of an unspecified town drive. Public government functions do not guarantee interior visitor access.", mapDestination: "Shackelford County Courthouse, Albany, Texas", sourceLabel: "Texas Historical Commission Shackelford County courthouse record", sourceUrl: "https://atlas.thc.texas.gov/Details/5417004649" },
    ],
    plan: "Start in Clyde and continue to Baird for the eastbound railroad-themed route; set time aside for a meal and return without pushing farther just to add stops. Alternatively, allow Albany a slower visit. Check the live driving links for current roads, and call any intended museum before making an indoor stop central to the plan.",
  },
  {
    path: "waco/things-to-do",
    checkedAt,
    heading: "Spend a Waco morning outside or indoors",
    answer: "On a mild day, Cameron Park's extensive trail system is a better fit for an active morning than trying to rush through multiple paid attractions. For a history-focused day or less favorable weather, start at the Texas Ranger Hall of Fame and Museum, and build the rest of the visit around its opening time.",
    choices: [
      { name: "Cameron Park trails", detail: "The city describes about 26 miles of multi-use trails; that is the total network, not a suggested walk. Check the trail map and surface conditions, choose a route that matches your group's experience, and share paths with mountain bikers where allowed.", mapDestination: "Cameron Park, Waco, Texas", sourceLabel: "City of Waco trail rules and map", sourceUrl: "https://www.waco-texas.com/Departments/Parks-Recreation/Cameron-Park/Cameron-Park-Trail-System-Rules?lang_update=639325011547834362" },
      { name: "Texas Ranger Hall of Fame and Museum", detail: "The visitor page lists ordinary admission of $10.50 for an adult and $4 for ages 6–12, with free admission below age six. It normally admits guests from 9 a.m. until 4:30 p.m. and closes at 5 p.m. Two adults and two children ages 6–12 therefore budget $29 for entrance, before extras.", mapDestination: "Texas Ranger Hall of Fame and Museum, Waco, Texas", sourceLabel: "Museum visitor prices and opening information", sourceUrl: "https://www.texasranger.org/Visit" },
    ],
    plan: "Choose a single morning anchor: Cameron Park for movement and scenery, or the museum for indoor interpretation. If the weather suits, add a short outdoor walk after lunch. The trail network and downtown attractions aren't all within one walking route; use the destination map below.",
  },
  {
    path: "austin/small-towns-1-hour",
    checkedAt,
    heading: "A courthouse square or a river-town walk",
    answer: "For a shorter break from Austin, compare Georgetown's courthouse-centered historic district with Bastrop's downtown river-crossing history. The northerly and easterly drives have different traffic patterns, so choose your direction based on your starting neighborhood rather than assuming identical road times.",
    choices: [
      { name: "Georgetown", detail: "Preservation Georgetown offers historic tours and identifies QR-coded buildings where you can read architectural stories. Start at the Williamson County courthouse square and use the tour resources to choose a compact walk rather than treating the entire city's outer attractions as one stop.", mapDestination: "Williamson County Courthouse, Georgetown, Texas", sourceLabel: "Preservation Georgetown self-guided tours", sourceUrl: "https://www.preservationgeorgetown.org/explore-georgetown" },
      { name: "Bastrop", detail: "The National Park Service identifies the Main Street Bastrop County Museum and Visitor Center as a partner interpreting El Camino Real de los Tejas. A downtown visit adds context to the historic Colorado River crossing; verify museum hours before leaving.", mapDestination: "Bastrop County Museum and Visitor Center, Bastrop, Texas", sourceLabel: "National Park Service Bastrop visitor-center listing", sourceUrl: "https://home.nps.gov/places/bastrop-museum-visitor-center.htm" },
    ],
    plan: "Choose Georgetown for architecture and a square-centered stroll, or Bastrop if river and historic-trail interpretation interest you. Plan one town before lunch and leave extra time for the return drive rather than crossing Austin to combine both.",
  },
  {
    path: "corpus-christi/small-towns",
    checkedAt,
    heading: "Choose coastal architecture or a wildlife walk",
    answer: "Rockport–Fulton and Port Aransas both offer coastal character, but the first is a useful choice for Victorian architecture and the latter for habitat and birding. The ferry, bridges and seasonal coastal demand can affect the actual journey from Corpus Christi.",
    choices: [
      { name: "Fulton Mansion, Rockport–Fulton", detail: "The Texas Historical Commission describes a self-guided mansion visit starting at the education center and taking about 45 minutes on ordinary tour days. The mansion dates to 1877, interpreting the Fulton family and the engineering of their home; verify the day's admission, accessibility and closing time.", mapDestination: "Fulton Mansion State Historic Site, Fulton, Texas", sourceLabel: "THC mansion visit information", sourceUrl: "https://thc.texas.gov/state-historic-sites/fulton-mansion/plan-your-visit-fulton-mansion" },
      { name: "Port Aransas Nature Preserve", detail: "The city's preserve contains four distinct sites, including Charlie's Pasture and the Leonabelle Turnbull Birding Center. Choose the site that suits your walking plans, check closures, and remember the preserve prohibits pets, collecting and camping.", mapDestination: "Port Aransas Nature Preserve at Charlie's Pasture, Port Aransas, Texas", sourceLabel: "City preserve sites and regulations", sourceUrl: "https://cityofportaransas.org/departments/parks-and-recreation/nature-preserve/" },
    ],
    plan: "For an architectural day use Fulton as the anchor; for a nature day choose Port Aransas and check boardwalk status and weather. Do not automatically combine island and mainland stops when ferry traffic could consume your available visit time.",
  },
  {
    path: "san-angelo/small-towns-1-hour",
    checkedAt,
    heading: "Compare the Concho Valley's east and west drives",
    answer: "Miles suits a short eastbound heritage excursion, while Mertzon provides a spring-creek setting and a small county-seat destination west of San Angelo. Both are better treated as slower individual visits than a checklist of everything along the Concho Valley.",
    choices: [
      { name: "Miles", detail: "The city's own visitor introduction describes its rural identity and recognition by the Texas Film Commission as a Film Friendly Texas community. Use the city information to identify local activity and any events; a designation is not a guarantee of a staffed attraction or filming activity.", mapDestination: "Miles, Texas", sourceLabel: "City of Miles visitor information", sourceUrl: "https://milestexas.com/" },
      { name: "Mertzon", detail: "The city identifies itself as the Irion County seat, situated by Spring Creek with live oaks and parks. Make this a relaxed outdoor and civic-center stop; consult the city for the specific park access instead of assuming private creek frontage is public.", mapDestination: "Mertzon, Texas", sourceLabel: "City of Mertzon local information", sourceUrl: "https://www.mertzontexas.com/" },
    ],
    plan: "Travel east for Miles or west for Mertzon rather than driving both sides of San Angelo. Confirm intended indoor stops with local operators, especially on a quiet weekday, and keep the actual route duration separate from the geographic ring shown below.",
  },
  {
    path: "texarkana/small-towns",
    checkedAt,
    heading: "A smaller railroad town or a longer historic riverport visit",
    answer: "Atlanta offers a shorter southbound stop with railroad heritage; Jefferson is a more substantial outing for riverport history, architecture and time in the historic center. Pick the town according to how much of a day you have rather than using the distance list as a ranking of historical importance.",
    choices: [
      { name: "Atlanta's historic depot", detail: "The federal Advisory Council on Historic Preservation describes the old depot's rehabilitation as a local history museum and welcome center, including a display about Atlanta-born aviator Bessie Coleman. Call ahead for current museum and welcome-center opening because the preservation record is not an operating-hours listing.", mapDestination: "Atlanta Historical Museum, Atlanta, Texas", sourceLabel: "Federal historic-preservation community record", sourceUrl: "https://www.achp.gov/preserve-america/community/atlanta-texas" },
      { name: "Jefferson's historic center", detail: "The state's heritage-travel program points visitors to the historic streets, art and antiques businesses, and Marion County courthouse dating to 1912. Give this outing enough time for a walking visit and one confirmed indoor attraction.", mapDestination: "Marion County Courthouse, Jefferson, Texas", sourceLabel: "Texas Historical Commission heritage-travel guide", sourceUrl: "https://texastimetravel.com/cities/jefferson/" },
    ],
    plan: "If you have only a morning, start with Atlanta and confirm the depot operation. If you have most of a day, choose Jefferson; park once near the historic core and add a separately confirmed tour or museum. Neither requires checking off every town along the road.",
  },
  {
    path: "victoria/small-towns",
    checkedAt,
    heading: "An inland museum town or mission-era history",
    answer: "From Victoria, Cuero provides a compact set of town-history and heritage museums; Goliad is the choice for deeper mission-era interpretation and historic architecture. Distinguish the town centers from separately operated state historic properties when budgeting time or admissions.",
    choices: [
      { name: "Cuero", detail: "The chamber describes five museums with different themes, including the Chisholm Trail, local heritage and pharmacy history. Choose the one that matches your interests and check its own current hours instead of assuming every site follows the same schedule.", mapDestination: "Cuero, Texas", sourceLabel: "Cuero Chamber of Commerce museum listings", sourceUrl: "https://cuero.org/museums/" },
      { name: "Goliad", detail: "Goliad State Park and Historic Site interprets Mission Espíritu Santo and includes outdoor recreation opportunities. A town visit can focus on its historic center, but the park is an additional destination with its own operating and entry conditions.", mapDestination: "Goliad State Park and Historic Site, Goliad, Texas", sourceLabel: "Texas Parks and Wildlife Goliad State Park", sourceUrl: "https://tpwd.texas.gov/state-parks/goliad/" },
    ],
    plan: "For Cuero, choose one museum and the downtown architecture; for Goliad, allocate more of the day to the historic site and confirm entry procedures. Select one direction for a relaxed day instead of assuming you'll cover both towns and multiple museum interiors.",
  },
  {
    path: "mcallen/lakes-rivers",
    checkedAt,
    heading: "Match the water outing to your equipment and time",
    answer: "A local paddle or fishing outing has different logistical demands from Falcon Reservoir. For residents starting in McAllen itself, Town Lake is a close-to-home comparison; Falcon is the larger reservoir option requiring a separate drive and a check of actual ramp access.",
    choices: [
      { name: "Town Lake at Firemen's Park", detail: "McAllen Parks describes this local recreation lake and lists park hours from 6 a.m. to 11 p.m. Its H2O Hut and fishing activities have separate conditions; verify rental availability and current fishing-license rules rather than assuming park entry covers equipment or permission to fish.", mapDestination: "Town Lake at Firemen's Park, McAllen, Texas", sourceLabel: "McAllen Parks Town Lake details", sourceUrl: "https://mcallenparks.net/town-lake-at-firemens-park/" },
      { name: "Falcon Reservoir", detail: "The state reservoir-access page identifies the park's boat ramp and camping facilities. Water levels and access can affect launching, so confirm the chosen ramp and park alert before towing equipment. The reservoir outing is not equivalent to a local urban paddle.", mapDestination: "Falcon State Park, Falcon Heights, Texas", sourceLabel: "TPWD Falcon public access points", sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/falcon/access.phtml" },
      { name: "Anzalduas County Park", detail: "Hidalgo County lists this park at Anzalduas Dam Road in Mission, with normal opening from 8 a.m. to 5 p.m. Visit McAllen describes river views and picnic areas. Confirm current public park access; a riverside setting does not mean unrestricted entry to the dam or permission to cross into other areas.", mapDestination: "Anzalduas Park, Mission, Texas", sourceLabel: "Hidalgo County parks directory", sourceUrl: "https://www.hidalgocounty.us/280/Parks" },
      { name: "Edinburg Scenic Wetlands", detail: "This wildlife center identifies two large wetland ponds as part of its habitat features. Choose it for waterbird observation and interpretation rather than expecting a swimming, boating or general-purpose fishing lake. Consult the operator for current admission and site hours.", mapDestination: "Edinburg Scenic Wetlands and World Birding Center, Edinburg, Texas", sourceLabel: "Edinburg Wetlands habitat and visitor context", sourceUrl: "https://edinburgwbc.org/about-us" },
      { name: "Lake Casa Blanca International State Park", detail: "The state access page describes a three-lane boat ramp and accessible fishing pier near Laredo. This is a substantial regional excursion rather than a quick McAllen-area lake stop; verify the actual road route, day-use admission, park alerts and current launch conditions.", mapDestination: "Lake Casa Blanca International State Park, Laredo, Texas", sourceLabel: "TPWD Lake Casa Blanca public access", sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/casa_blanca/access.phtml" },
    ],
    plan: "Use Town Lake for a short city outing, Anzalduas for a river-view picnic, or Edinburg for birds rather than swimming. Falcon and Casa Blanca require a fuller day and current conditions for the intended activity. These are primary-source planning leads; they are not yet fully catalogued TexasDefined lake destinations and do not change the index-readiness gate.",
  },
  {
    path: "san-angelo/small-towns-2-hours",
    checkedAt,
    heading: "Two ranch-country county seats with different directions",
    answer: "Sterling City and Eldorado make useful choices for a fuller ranch-country excursion from San Angelo. Both are county seats with public civic heritage anchors; choose one based on direction and a confirmed local visit, not an assumption that courthouse interiors are visitor museums.",
    choices: [
      { name: "Sterling City", detail: "The state marker on the Sterling County courthouse grounds explains the county's creation and selection of Sterling City as its seat. Use this as a northwestern architecture and community-history stop, checking any intended indoor attractions separately.", mapDestination: "Sterling County Courthouse, Sterling City, Texas", sourceLabel: "Texas Historical Commission Sterling County record", sourceUrl: "https://atlas.thc.texas.gov/Details/5431005113/print" },
      { name: "Eldorado", detail: "The Schleicher County courthouse has an official recorded-landmark entry, providing a concrete historic asset for a southbound town visit. The county's operating facilities are not guaranteed public tour space; plan exterior interpretation and verify availability before visiting indoors.", mapDestination: "Schleicher County Courthouse, Eldorado, Texas", sourceLabel: "Texas Historical Commission Schleicher County courthouse", sourceUrl: "https://atlas.thc.texas.gov/Details/5413004406" },
    ],
    plan: "Take the northwestern Sterling City route or the southern Eldorado route as a single anchor. Leave room for a meal and fuel and confirm current roadway conditions; if adding an independently operated historic site, check its operating window before committing to a longer loop.",
  },
  {
    path: "texarkana/lakes",
    checkedAt,
    heading: "Compare a public beach with a reservoir state park",
    answer: "Wright Patman Lake's North Shore Park is a useful choice for a designated beach when open, while Lake Bob Sandlin State Park is an alternative for a larger state-park outing. Their different fee units matter: one is a vehicle day-use charge and one is charged per eligible visitor.",
    choices: [
      { name: "Wright Patman Lake", detail: "The Army Corps of Engineers identifies North Shore Park as the public swimming beach and lists a $5 charge per vehicle per day. Check current park and beach status before arrival. The listing identifies the public beach; it does not certify water conditions elsewhere on the reservoir.", mapDestination: "North Shore Park, Wright Patman Lake, Texarkana, Texas", sourceLabel: "USACE Wright Patman swimming access", sourceUrl: "https://www.swf-wc.usace.army.mil/wrightpatman/Recreation/Swimming.shtml" },
      { name: "Lake Bob Sandlin State Park", detail: "TPWD lists daily admission of $5 per visitor age 13 and over; ages 12 and younger are free. Two adults with younger children therefore budget $10 in park admission. Campsites and other facilities have separate charges; check day-pass availability first.", mapDestination: "Lake Bob Sandlin State Park, Pittsburg, Texas", sourceLabel: "TPWD Lake Bob Sandlin entrance fees", sourceUrl: "https://tpwd.texas.gov/state-parks/lake-bob-sandlin/fees-facilities/entrance-fees" },
      { name: "Caddo Lake State Park", detail: "Texas Parks and Wildlife lists the standard day fee at $4 for age 13 and older and free entrance for younger visitors. Choose it for cypress-water scenery and a specific paddling or fishing plan; confirm rental availability, weather and launch conditions separately.", mapDestination: "Caddo Lake State Park, Karnack, Texas", sourceLabel: "TPWD Caddo Lake admission", sourceUrl: "https://tpwd.texas.gov/state-parks/caddo-lake/fees-facilities/entrance-fees" },
      { name: "Lake O' the Pines", detail: "The Corps identifies several day-use boat ramps with their own access fees. The official table lists Pine Hill Day Use Boat Ramp as free but several others at $5; confirm the exact ramp and current status rather than assuming all reservoir ramps share a single price.", mapDestination: "Pine Hill Day Use Park, Lake O' the Pines, Texas", sourceLabel: "USACE Lake O' the Pines boat ramp table", sourceUrl: "https://www.swf-wc.usace.army.mil/lakeopines/Recreation/Boating/Boatramps.shtml" },
      { name: "Lake Cypress Springs", detail: "TPWD's access listing identifies Franklin County Water District's Overlook Park on the north shore, with a ramp accommodating varied boat sizes. Use the published access information and confirm current fees and conditions before towing a boat.", mapDestination: "Overlook Park, Lake Cypress Springs, Texas", sourceLabel: "TPWD Lake Cypress Springs access points", sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/cypress_springs/access.phtml" },
    ],
    plan: "Choose North Shore if the public beach is open, Bob Sandlin for a full state-park visit, Caddo for cypress-water paddling, or Lake O’ the Pines and Cypress Springs for ramp-based trips. Check official alerts, water conditions and weather; a fee listing is not proof of swimming availability. These are primary-source planning leads, not fully catalogued TexasDefined lake destinations, and do not change index readiness.",
  },
  {
    path: "austin/historic-sites",
    checkedAt,
    heading: "A diplomatic house or the state's modern government landmarks",
    answer: "For a history-focused central Austin visit, the French Legation interprets the Republic-era diplomatic relationship with France; the Governor's Mansion is a separately controlled historic site with reservations required. The latter is not a substitute for a spontaneous walk-in museum visit.",
    choices: [
      { name: "French Legation State Historic Site", detail: "The Texas Historical Commission describes this 1841 residence as a diplomatic outpost of the Republic era. The museum usually operates Tuesday–Saturday, 11 a.m.–4:30 p.m., with final admission at 4:15 p.m. Verify current admission, tours and accessibility before you go.", mapDestination: "French Legation State Historic Site, Austin, Texas", sourceLabel: "THC French Legation visitor page", sourceUrl: "https://thc.texas.gov/historic-sites/french-legation" },
      { name: "Texas Governor's Mansion", detail: "The State Preservation Board specifically states that Mansion tours require advance reservation at least a week ahead; walk-up tours are not offered. Choose an available confirmed tour or a different historic attraction instead of assuming entrance from the sidewalk.", mapDestination: "Texas Governor's Mansion, Austin, Texas", sourceLabel: "State Preservation Board hours and directions", sourceUrl: "https://tspb.texas.gov/plan/hours/hours.html" },
    ],
    plan: "Confirm the Mansion booking first if it is your main destination. Otherwise, make the Legation a defined historic stop and then choose another nearby site from the map and collection below. These are city-centered visitor choices, distinct from longer historic-site drives in Central Texas.",
  },
  {
    path: "austin/small-towns-2-hours",
    checkedAt,
    heading: "One Hill Country town, two very different full-day themes",
    answer: "In this middle-distance collection, Llano is a courthouse-and-river choice, while Fredericksburg can support a substantial museum-centered visit. The point is to spend enough time at an anchor, not to fit all of the Hill Country into an arbitrary driving-time band.",
    choices: [
      { name: "Llano", detail: "The county visitor guide describes the Llano River passing through town and independent shops and restaurants clustered around the courthouse. This creates a flexible downtown-and-river outing. Confirm public river access instead of assuming every riverbank is available.", mapDestination: "Llano County Courthouse, Llano, Texas", sourceLabel: "Visit Llano County town guide", sourceUrl: "https://visitllanocounty.com/llano/" },
      { name: "Fredericksburg", detail: "The National Museum of the Pacific War lists ordinary hours as 9 a.m.–5 p.m. Wednesday through Monday, closed Tuesdays. Its general admission tickets cover the museum's campus on the selected admission day; check current exhibition availability and admission before purchasing.", mapDestination: "National Museum of the Pacific War, Fredericksburg, Texas", sourceLabel: "National Museum of the Pacific War visitor information", sourceUrl: "https://www.pacificwarmuseum.org/visit/" },
    ],
    plan: "For a flexible river-and-square outing choose Llano; for a museum-focused day choose Fredericksburg on an operating day. Allocate time beyond the highway drive for parking, lunch and the main activity. This supplements the existing Austin day-trip guide rather than redefining its range.",
  },
  {
    path: "austin/small-towns-3-hours",
    checkedAt,
    heading: "An extended Hill Country park outing or an eastward arts trip",
    answer: "San Saba and Brenham reward different extended routes from Austin. San Saba is the western parks-and-pecan-country choice, while Brenham offers murals and a compact historic downtown eastward. Plan for at least a full day; do not assume both can be combined in a single relaxed trip.",
    choices: [
      { name: "San Saba", detail: "The city's recreation page describes Mill Pond Park with footbridges, a pond, stream and picnic facilities, and a separate river nature park with walking and birding resources. Check feature availability, seasonal conditions and park notices before the trip.", mapDestination: "Mill Pond Park, San Saba, Texas", sourceLabel: "City of San Saba parks and recreation", sourceUrl: "https://sansabatexas.com/about-san-saba/local-parks-recreation/" },
      { name: "Brenham", detail: "The tourism office's downtown mural page identifies artwork tied to local culture and the Texas Arts & Music Festival. Plan a self-directed exterior walk and a meal or café stop; verify hours only for any separately selected shops or indoor attractions.", mapDestination: "Downtown Brenham, Texas", sourceLabel: "Visit Brenham's mural information", sourceUrl: "https://visitbrenhamtexas.com/accounts/downtown-brenham-murals/" },
    ],
    plan: "Pick San Saba if outdoor park time is the goal or Brenham for an arts-centered downtown day. Leave early enough for a meaningful visit and consider an overnight if adding a second attraction. The outer geographic ring is a discovery screen, not a precise two-to-three-hour road estimate.",
  },
  {
    path: "killeen-temple/historic-sites",
    checkedAt,
    heading: "A county-history museum or a historic roadside landmark",
    answer: "Belton's county museum offers an interpreted indoor visit; Salado's Stagecoach Inn provides a different historic thread connected to the town's early travel and lodging history. Distinguish the museum's admission hours from exterior architectural stops and private hospitality operations.",
    choices: [
      { name: "Bell County Museum, Belton", detail: "The museum's directions page gives Tuesday–Friday hours of noon to 5 p.m., Saturday 10 a.m.–5 p.m., and closure on Sunday and Monday. It is a useful afternoon anchor on weekdays; consult the museum FAQ for current admission and visitor policies.", mapDestination: "Bell County Museum, Belton, Texas", sourceLabel: "Bell County Museum operating hours", sourceUrl: "https://www.bellcountymuseum.org/directions.aspx" },
      { name: "Stagecoach Inn, Salado", detail: "The state marker describes a structure built in the 1860s, known under several hotel names before the Stagecoach Inn name was adopted in 1943. Use this as an architectural and travel-history point rather than implying any right to enter hotel premises or guest spaces.", mapDestination: "Stagecoach Inn, Salado, Texas", sourceLabel: "THC Stagecoach Inn historical record", sourceUrl: "https://atlas.thc.texas.gov/Details?atlasnumber=5027005091&fn=print" },
    ],
    plan: "For interpreted exhibits, visit Belton during its opening window and spend time on the historic center. Alternatively, build a self-directed Salado exterior heritage walk. Check current business or tour access if an indoor Salado stop is important to you.",
  },
  {
    path: "killeen-temple/small-towns-2-hours",
    checkedAt,
    heading: "A mineral-springs town or Bosque County heritage",
    answer: "Compare Lampasas's courthouse-centered and spring-country outings with Clifton's Norwegian heritage and downtown arts. These routes run in different directions from the Killeen–Temple midpoint; choose one town with a specific anchor rather than forcing a long multi-town loop.",
    choices: [
      { name: "Lampasas", detail: "The chamber identifies the refurbished courthouse square, nearby Campbell and Cooper Springs parks, and local historic attractions. Make the downtown and park setting the core visit; do not assume the seasonal municipal pool or each individual facility is available.", mapDestination: "Lampasas County Courthouse, Lampasas, Texas", sourceLabel: "Lampasas Chamber attraction listings", sourceUrl: "https://www.lampasaschamber.org/attractions/" },
      { name: "Clifton", detail: "Visit Clifton highlights the Bosque Museum, whose exhibits have a particular focus on Norwegian-Texan heritage. Choose this if the museum's current schedule fits your day; combine it with the historic downtown rather than adding unrelated stops in another direction.", mapDestination: "Bosque Museum, Clifton, Texas", sourceLabel: "Clifton visitor guide to the Bosque Museum", sourceUrl: "https://visitclifton.org/things-to-do/attractions/bosque-museum/" },
    ],
    plan: "Head west for a Lampasas square-and-park visit or north for Clifton's cultural history. Confirm the main stop's schedule before leaving, especially when setting out from the farther side of the Killeen–Temple market. Actual driving time depends on your origin.",
  },
  {
    path: "tyler/small-towns-2-hours",
    checkedAt,
    heading: "Market weekend or a smaller arts-centered visit",
    answer: "Canton is a fundamentally different outing during First Monday Trade Days than on an ordinary weekday. Winnsboro is an alternative when you value local arts and historic depot interpretation over a large outdoor market. Their useful comparison is travel purpose and schedule, not an arbitrary two-hour claim.",
    choices: [
      { name: "Canton First Monday Trade Days", detail: "The official market's own visitor article explains that the monthly market normally operates on Thursday through Sunday before the first Monday. Do not travel on the first Monday expecting the market to be open; verify the dates and access for the upcoming event.", mapDestination: "First Monday Trade Days, Canton, Texas", sourceLabel: "Official First Monday market schedule explanation", sourceUrl: "https://www.firstmondaycanton.com/post/a-texas-sized-holiday-tradition-christmas-at-first-monday" },
      { name: "Winnsboro", detail: "The local Center for the Arts operates a multidisciplinary arts facility on the Bowery in the cultural district. Check the calendar before making an exhibition, workshop or performance your anchor; otherwise explore the district as a self-directed town visit.", mapDestination: "Winnsboro Center for the Arts, Winnsboro, Texas", sourceLabel: "Winnsboro Center for the Arts", sourceUrl: "https://winnsborocenterforthearts.com/our-center/" },
    ],
    plan: "Reserve your Canton trip for the actual market dates if shopping is your reason for going. On another day, choose Winnsboro when its arts programming or town center appeals to you, confirm the individual venue and make a slower full-day excursion.",
  },
  {
    path: "tyler/things-to-do",
    checkedAt,
    heading: "A free garden visit or a paid wildlife outing",
    answer: "The Tyler Municipal Rose Garden is a flexible free-admission city outing, while the Caldwell Zoo is a paid attraction requiring more time and walking. Both involve outdoor conditions, making the choice more useful than grouping the entire local collection by distance alone.",
    choices: [
      { name: "Tyler Municipal Rose Garden", detail: "The city's visitor bureau lists the garden's usual opening from dawn until dark each day and free admission. Seasonal blooms vary; choose it for an outdoor garden visit, not a guarantee of peak roses. Special programs or adjacent museum visits may have separate conditions.", mapDestination: "Tyler Municipal Rose Garden, Tyler, Texas", sourceLabel: "Visit Tyler municipal garden information", sourceUrl: "https://www.visittyler.com/business/tylerrosegarden" },
      { name: "Caldwell Zoo", detail: "The zoo lists the standard admission rate for ages 13–54 as $20 and free admission for children two and younger. That is $40 for two adults in the standard age bracket before additional purchases. Check current timed-entry or advance-ticket information and weather before departure.", mapDestination: "Caldwell Zoo, Tyler, Texas", sourceLabel: "Zoo operating information and admission", sourceUrl: "https://caldwellzoo.org/plan-your-visit/" },
    ],
    plan: "Start at the garden for a short flexible outing without a standard admission bill, or devote a larger block of the day to the zoo. If you choose to do both, allow for the drive between sites and share the walking workload across the day.",
  },
  {
    path: "victoria/historic-sites",
    checkedAt,
    heading: "Regional museum interpretation or a mission-era site visit",
    answer: "The Museum of the Coastal Bend offers regional cultural interpretation in Victoria itself; Presidio La Bahía in Goliad is a longer heritage drive with distinct colonial and Texas Revolution stories. Start with one interpreted attraction and plan around its actual access rather than treating this history collection as interchangeable markers.",
    choices: [
      { name: "Museum of the Coastal Bend", detail: "The museum on the Victoria College campus lists ordinary hours of 10 a.m.–4 p.m., Tuesday through Saturday, with major holiday closures. Its visitor information says admission is pay-what-you-want. Confirm current exhibition availability for a short indoor visit.", mapDestination: "Museum of the Coastal Bend, Victoria, Texas", sourceLabel: "Museum visitor hours and location", sourceUrl: "https://www.museumofthecoastalbend.org/contact-us" },
      { name: "Presidio La Bahía State Historic Site", detail: "The Texas Historical Commission visitor page identifies the presidio's Spanish colonial and revolution-era roles. Its December 2026 sponsored free-admission promotion is explicitly time-limited, so use the operator's current entry information instead of budgeting a permanent free visit.", mapDestination: "Presidio La Bahía State Historic Site, Goliad, Texas", sourceLabel: "THC Presidio La Bahía current visitor information", sourceUrl: "https://thc.texas.gov/historic-sites/presidio-la-bahia" },
    ],
    plan: "On an ordinary museum operating day, use Victoria's museum for a closer indoor history stop. For deeper Goliad interpretation, devote a separate outing to the presidio and verify current admission and access. Do not assume the nearby state park and presidio charge one combined entrance fee.",
  },
  {
    path: "victoria/small-towns-2-hours",
    checkedAt,
    heading: "A working bay town or an inland heritage stop",
    answer: "Palacios offers a coastal small-town experience along Tres Palacios Bay; Shiner offers inland heritage and the industrial history of a longstanding local producer. The best trip depends on whether you want outdoor waterfront time or a planned tour and small-town streets.",
    choices: [
      { name: "Palacios", detail: "The county economic development organization describes Main Street as within walking distance of both eastern and southern waterfront areas. Plan a town-and-bay visit, check weather and public access locally, and don't treat working commercial waterfront spaces as universal public access.", mapDestination: "Downtown Palacios, Texas", sourceLabel: "Matagorda County EDC Palacios overview", sourceUrl: "https://mcedc.net/about-us/palacios/" },
      { name: "Shiner", detail: "The hometown producer describes its tours as guided visitor experiences covering its history and operation. Check availability, age-related policies and the schedule directly before making the tour your main activity; the town itself can be an independent stop.", mapDestination: "Shiner, Texas", sourceLabel: "Shiner visitor and tour information", sourceUrl: "https://shiner.com/visit/" },
    ],
    plan: "Choose eastward Palacios for shore scenery and a walk in suitable weather, or take an inland route toward Shiner with tour availability verified in advance. A driving-time check from your origin is essential; these are geographic mid-range candidates, not guaranteed road times.",
  },
  {
    path: "victoria/small-towns-3-hours",
    checkedAt,
    heading: "Spend a longer day on historic downtown architecture or murals",
    answer: "Lockhart and Brenham both offer concentrated town-center visits on longer routes from Victoria, but with different aims. Choose Lockhart for its notable courthouse and downtown character, or Brenham for a mural walk and historic commercial blocks. Avoid spending the day crossing between the two.",
    choices: [
      { name: "Lockhart", detail: "Caldwell County's official courthouse page identifies the historic courthouse in Lockhart. Use the exterior architecture as the anchor of a central-square visit; government offices and public tour arrangements are different, so check permitted interior access before assuming it.", mapDestination: "Caldwell County Courthouse, Lockhart, Texas", sourceLabel: "Caldwell County courthouse record", sourceUrl: "https://caldwellcounty.texas.gov/locations/county-courthouse" },
      { name: "Brenham", detail: "The city's visitor office lists downtown murals depicting community heritage and culture. Combine several exterior artworks with a meal or independently confirmed attraction; the walk is not dependent on buying an admission to every storefront.", mapDestination: "Downtown Brenham, Texas", sourceLabel: "Visit Brenham downtown mural listing", sourceUrl: "https://visitbrenhamtexas.com/accounts/downtown-brenham-murals/" },
    ],
    plan: "Pick Lockhart for architecture and food or Brenham for a self-directed arts walk. Leave a substantial block of time for the main town before driving back; consider an overnight when adding a second destination to either route instead of promising travel within a three-hour threshold.",
  },
  {
    path: "waco/lakes-rivers",
    checkedAt,
    heading: "A close-to-Waco shore outing or a full state-park day",
    answer: "Waco Lake has several separately managed day-use areas near town, while Lake Whitney State Park is a useful longer outing with standard per-person park admission. Pick the actual access area before setting out instead of assuming that a reservoir name tells you the current fee, parking or access conditions.",
    choices: [
      { name: "Waco Lake day-use areas", detail: "The Corps' recreation page identifies six named facilities and says Bosque, Flat Rock, Koehne and Lacy Point generally offer free access under normal conditions, while Twin Bridges and Airport Beach require separate day-use arrangements. Confirm the specific site and current closure status.", mapDestination: "Waco Lake, Waco, Texas", sourceLabel: "USACE Waco Lake park facilities", sourceUrl: "https://www.swf-wc.usace.army.mil/waco/recreation/parks/" },
      { name: "Lake Whitney State Park", detail: "The park lists $5 daily admission per adult and free entry for children 12 and younger. It also warns that capacity can be reached and recommends advance reservations. A family with two adults and two younger children budgets $10 for entry before other facility costs.", mapDestination: "Lake Whitney State Park, Whitney, Texas", sourceLabel: "TPWD Lake Whitney visitor information", sourceUrl: "https://tpwd.texas.gov/state-parks/lake-whitney" },
    ],
    plan: "If you have a short window, choose one open Waco Lake facility based on the intended activity. For a full day, reserve access at Whitney before departure and verify weather, lake conditions and any facility alerts. Neither the fee nor the lake name guarantees swimming availability.",
  },
];

export function getMetroRegionalAuthority(metroSlug: string, collectionSlug: string) {
  return REGIONAL_AUTHORITY_GUIDES.find((guide) => guide.path === `${metroSlug}/${collectionSlug}`) ?? null;
}
