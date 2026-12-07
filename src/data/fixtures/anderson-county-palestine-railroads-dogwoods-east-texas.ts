import type { Article, ArticleBlock } from "../types";

const p = (text: string): ArticleBlock => ({ type: "paragraph", text });
const h = (text: string): ArticleBlock => ({ type: "heading", text });

export const andersonCountyPalestineRailroadsDogwoodsEastTexasArticle: Article = {
  id: "county-anderson-palestine-railroads-dogwoods-east-texas",
  brandId: "texasdefined",
  slug: "anderson-county-palestine-railroads-dogwoods-east-texas",
  title: "Anderson County: Palestine, Railroads and the Woods Between Two Rivers",
  dek: "Anderson County stretches between the Trinity and Neches rivers, combining Palestine's railroad heritage, East Texas timberlands, dogwood country, farms, oil history and small communities with roots reaching to the Republic era.",
  category: "texas-history",
  region: "east-texas",
  hero: {
    src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Anderson%20courthouse%20tx%202010.jpg?width=1600",
    alt: "Anderson County Courthouse in Palestine, Texas",
    width: 1600,
    height: 1022,
    credit: "Larry D. Moore · Wikimedia Commons · CC BY 4.0",
  },
  authorId: "a-hollis",
  publishedAt: "2026-08-21",
  updatedAt: "2026-12-06",
  readingMinutes: 15,
  tags: ["Anderson County", "Palestine Texas", "Texas State Railroad", "Dogwood Trails", "Neches River", "Trinity River", "East Texas", "Texas counties"],
  featured: false,
  sources: [
    {label: "Wikimedia Commons — passenger car 40, March 2024", url: "https://commons.wikimedia.org/wiki/File:Car_40_Texas_State_Railroad_2024.jpg"},
    {label: "Creative Commons Attribution 4.0 license", url: "https://creativecommons.org/licenses/by/4.0/"},
    { label: "Handbook of Texas — Anderson County", url: "https://www.tshaonline.org/handbook/entries/anderson-county" },
    { label: "Texas Historical Commission — Anderson County Courthouse historical marker", url: "https://atlas.thc.texas.gov/Details/5001008732" },
    { label: "Visit Palestine — Davey Dogwood Park", url: "https://www.visitpalestine.com/business/davey-dogwood-park" },
    { label: "Visit Palestine — 2027 Dogwood Trails Celebration", url: "https://www.visitpalestine.com/events/2027/89th-annual-dogwood-trails-celebration" },
    { label: "Texas Parks and Wildlife — Gus Engeling WMA", url: "https://tpwd.texas.gov/huntwild/hunt/wma/find_a_wma/list/?id=10" },
    { label: "NASA — Columbia Scientific Balloon Facility", url: "https://www.nasa.gov/scientificballoons/columbia-scientific-balloon-facility/" },
    { label: "NASA — visitor access and security", url: "https://www.csbf.nasa.gov/contact.html" },
    { label: "Visit Palestine — Main Street District", url: "https://www.visitpalestine.com/mainstreet" },
    { label: "Handbook of Texas — Fort Houston", url: "https://www.tshaonline.org/handbook/entries/fort-houston" },
    { label: "Texas Historical Commission — Fort Houston historical marker", url: "https://atlas.thc.texas.gov/Details/5001008753" },
    { label: "Handbook of Texas — Houston, Anderson County", url: "https://www.tshaonline.org/handbook/entries/houston-tx-anderson-county" },
    { label: "Handbook of Texas — Palestine", url: "https://www.tshaonline.org/handbook/entries/palestine-tx-anderson-county" },
    { label: "Texas Historical Commission — historic Palestine development", url: "https://atlas.thc.texas.gov/NR/pdfs/64500649/64500649.pdf" },
    { label: "Texas State Railroad — On the Rails", url: "https://texasstaterailroad.net/on-the-rails/" },
    { label: "Texas Sports Hall of Fame — Adrian Peterson", url: "https://tshof.org/inductee/adrian-peterson/" },
    { label: "Texas High School Football Hall of Fame — Adrian Peterson", url: "https://www.texasfootball.com/hof-adrian-peterson" },
    { label: "Whiskey Myers — official band biography", url: "https://www.whiskeymyers.com/band" },
    { label: "AllMusic — Whiskey Myers biography", url: "https://www.allmusic.com/artist/mn0001002713" },
    { label: "Satellite Touring — Blacktop Mojo", url: "https://satellitetouring.com/roster/blacktop-mojo/" },
    { label: "U.S. Air Force — Capt. Steven L. Bennett", url: "https://www.af.mil/Medal-of-Honor/Bennett/" },
    { label: "Handbook of Texas — Steven L. Bennett", url: "https://www.tshaonline.org/handbook/entries/bennett-steven-l" },
  ],
  internalLinks: [
    { href: "/destination/palestine", label: "Palestine history and visitor guide", description: "Explore Fort Houston, the two railroad-era commercial districts and notable people connected with the city." },
    { href: "/article/texas-state-railroad-rusk-palestine-history-guide", label: "Texas State Railroad and the Rusk prison", description: "Why prison ironworks, 1909 track construction and modern freight explain the Palestine heritage railroad." },
    { href: "/destination/gus-engeling-wildlife-management-area", label: "Gus Engeling Wildlife Management Area", description: "Check habitat, managed access and current TPWD rules." },
    { href: "/explore/painted-churches/palestine-sacred-heart-catholic-church", label: "Sacred Heart Catholic Church in Palestine", description: "Explore a specific historic architectural landmark." },
    { href: "/events?location=county%3Aanderson#calendar", label: "Anderson County event calendar", description: "See source-qualified scheduled local events." },
    { href: "/browse/counties", label: "Browse Texas counties", description: "Explore all 254 Texas county references and county guides." },
    { href: "/county/cherokee", label: "Explore Cherokee County", description: "Follow the Texas State Railroad east toward Rusk and the Piney Woods." },
    { href: "/county/henderson", label: "Explore Henderson County", description: "Continue north toward Athens and the upper Neches country." },
    { href: "/county/houston", label: "Explore Houston County", description: "Travel south into another historic East Texas county." },
    { href: "/article/why-texas-has-254-counties", label: "Why Texas has 254 counties", description: "See how settlement, travel and courthouse access shaped the Texas county map." },
  ],
  relatedCollections: [],
  relatedDestinations: [],
  body: [
    p("Anderson County sits in a particularly revealing piece of East Texas. The Trinity River marks its western side, the Neches River its eastern side, and Palestine occupies the middle ground between them. The county is neither purely Piney Woods nor purely prairie. Its sandy timberlands, claypan pasture, creek bottoms, farms and wooded hills create a transition landscape that has shaped settlement and work for generations."),
    p("Palestine is the county seat and largest community, but Anderson County is broader than one city. Elkhart, Frankston, Neches, Montalba, Cayuga and Tennessee Colony each reflect different parts of the county's agricultural, railroad, energy and institutional history. Taken together, they make Anderson County a useful place to understand how transportation repeatedly remade inland East Texas."),

    h("A county between the Trinity and Neches"),
    p("Anderson County covers more than a thousand square miles between two of East Texas's defining rivers. The western side drains toward the Trinity, while the eastern side slopes toward the Neches. Between them are rolling uplands, wooded creeks, pasture and productive soils. Pine grows alongside oak, pecan, hickory and other hardwoods, giving much of the county the wooded appearance visitors associate with East Texas."),
    p("That river-to-river geography mattered before modern roads. Waterways, springs and creek crossings influenced Indigenous travel, settlement routes and later farm locations. In the modern county, U.S. highways 79, 84 and 287 converge around Palestine, repeating an old pattern: Anderson County functions as a crossroads because routes from several directions naturally meet near its center."),

    h("Indigenous homelands came first"),
    p("Long before Anderson County existed, Native peoples lived in and traveled through the Trinity-Neches country. Wichita-affiliated peoples including the Waco, Tawakoni and Kichai were among groups documented in the broader region, while Caddo influence shaped much of East Texas. Hunting grounds, river corridors and trade networks connected this country to communities far beyond today's county lines."),
    p("Nineteenth-century removal and displacement opened the region to rapidly expanding Anglo-American settlement. That history is essential context for later stories about farms, forts and towns: the landscape settlers described as a frontier was already known, used and culturally meaningful to Indigenous peoples."),

    h("Fort Houston guarded an early settlement"),
    p("The town of Houston was laid out in 1835, and Texas Rangers and residents built a defensive stockade there by 1836. Fort Houston was about two miles from modern Palestine and was abandoned around 1841. The historical marker near US 79 and FM 1990 identifies the earlier community, which was distinct from the new county seat established in 1846."),
    p("Fort Houston did not become the permanent county seat, but its site connects Anderson County directly to the Republic era. When the county was created a decade later, officials deliberately chose a more central location for government, and the new town of Palestine eclipsed the older settlement."),

    h("Anderson County was created in 1846"),
    p("The Texas Legislature created Anderson County from Houston County on March 24, 1846. It was named for Kenneth Lewis Anderson, the final vice president of the Republic of Texas. Because no established community occupied the exact central location selected for the county seat, commissioners laid out a new town."),
    p("The name Palestine came from Palestine, Illinois, the former home of members of the Parker family involved in the county's early settlement. The first county court met in 1846, and the new seat quickly accumulated the courthouse, businesses, churches and homes expected of a nineteenth-century Texas county capital."),

    h("The courthouse square became Palestine's anchor"),
    p("Anderson County's present courthouse is the fourth to serve the county. Earlier structures reflected the growth of local government, and the third courthouse was destroyed by fire in 1913. The current Classical Revival courthouse was completed in 1914 from plans by the Austin firm of Charles Page and Brother. The Texas Historical Commission marker identifies the dedication as December 20, 1914."),
    p("Its Ionic columns, prominent dome and Justice figure make it one of the most recognizable civic buildings in East Texas. The courthouse remains in active public use, so the square is not simply a preserved historic setting. It is still the governmental center of Anderson County, surrounded by the layered commercial fabric of Palestine."),

    h("Cotton, slavery and emancipation shaped the nineteenth century"),
    p("Before the Civil War, farms and plantations expanded across Anderson County, and enslaved Black Texans supplied a major share of the labor behind cotton and other agricultural production. The county's antebellum economy therefore cannot be separated from slavery or from the wealth and inequality it created."),
    p("Emancipation transformed legal status but did not erase economic inequality. Freed families built churches, schools, neighborhoods and businesses while many Black farmers worked under tenancy and sharecropping arrangements. By 1870 Black residents made up nearly half of Anderson County's population, a reminder of how central African American history is to the county's story."),

    h("Railroads transformed Palestine"),
    p("The decisive change in late-nineteenth-century Anderson County came with railroads. In July 1872 the International Railroad arrived, followed that December by the Houston and Great Northern. Their merger formed the International & Great Northern. Its offices and shops anchored a separate New Town commercial district while the courthouse remained the center of Old Town. The Handbook of Texas documents a $150,000 local bond incentive in 1875 to secure railroad offices and shops, with more than 300 railroad jobs. County population rose from 9,229 in 1870 to 17,395 in 1880. This is why the railway mattered to the county beyond the passenger station."),
    p("Palestine became a rail junction with connections toward Houston, Galveston, Laredo and North Texas. The railroad brought skilled workers, merchants, passengers and capital. It also left a physical legacy of tracks, industrial areas, depots and neighborhoods that still distinguishes Palestine from many East Texas county seats of similar size."),

    p("For deeper context, the present 25-mile visitor railroad began as prison-related industrial track near Rusk in the 1880s. Workers at the East Texas Penitentiary made iron elements for the Texas Capitol before the line reached Palestine in 1909. The former prison later became Rusk State Hospital, while the heritage excursion train and Texas & Eastern's freight interchange with Union Pacific now tell different sides of the same transportation story. See the linked dedicated railroad guide and the Texas State Library's original prison records."),
    h("The Texas State Railroad keeps rail history tangible"),
    p("One of the county's best-known visitor experiences is the Texas State Railroad, whose route links Palestine with Rusk in neighboring Cherokee County. The historic railroad landscape turns a major chapter of East Texas history into something visitors can experience directly rather than only read about."),
    p("The route also makes geographic sense as an Anderson County attraction. It crosses the wooded terrain that made rail construction so important to the region and connects two county seats with deep nineteenth-century histories. For travelers building an East Texas itinerary, Palestine and Rusk form a natural pair."),

    {type: "image", image: {src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Car%2040%20Texas%20State%20Railroad%202024.jpg?width=1280", alt: "Texas State Railroad passenger car 40 at Palestine Depot in March 2024", width: 3556, height: 2000, credit: "Larry D. Moore · CC BY 4.0 · Wikimedia Commons · resized for web"}, caption: "Passenger car 40 at Palestine Depot, photographed March 22, 2024. The photograph documents the location and rolling stock, not a guarantee of current car assignments."},

    h("Palestine’s contributions to sport, music and military service"),
    p("The county seat helped shape the career of Palestine High School athlete Adrian Peterson, later the NFL’s 2012 MVP. The musicians behind Whiskey Myers trace their early roots to Palestine, and Blacktop Mojo formed in the city in 2012. U.S. Air Force Captain Steven L. Bennett was born in Palestine in 1946 and received the Medal of Honor posthumously for his actions in Vietnam on June 29, 1972. The linked Palestine visitor guide provides deeper context and source references."),

    h("Dogwoods give Palestine a different identity each spring"),
    p("Palestine is famous across Texas for spring dogwood blooms. Wooded drives and local parks take on white blossoms as winter gives way to spring, and the seasonal Dogwood Trails tradition has become part of the city's public identity."),
    p("Davey Dogwood Park at 900 N Link Street is maintained by Anderson County. The visitor office traces the dogwood touring tradition to 1938, with woodland routes established in 1941. Its posted 2027 celebration dates are March 19–April 4; bloom timing remains weather-dependent. The appeal is more than a festival calendar entry. Dogwoods express something fundamental about Anderson County's landscape: this is a place where the woods remain close to town. Historic streets, rail heritage and civic architecture sit only minutes from forested roads and creek bottoms."),

    h("Oil diversified the local economy"),
    p("According to the Handbook of Texas county history, early exploration preceded the first commercial success: the Humble-Lizzie Smith No. 1 well in January 1928. The resulting oil activity added another layer to Anderson County's economy. Production around the county supported drilling, servicing and supply businesses, giving Palestine an energy role alongside its railroad and agricultural functions."),
    p("Oil did not erase older industries. Cattle, hay, vegetables, timber and other agricultural products continued to matter, and the county retained large areas of pasture and woodland. The result is a mixed economy more typical of inland East Texas than the refinery-dominated Gulf Coast."),

    h("From rail transport to high-altitude science"),
    p("NASA’s Columbia Scientific Balloon Facility at Palestine supports scientific balloon flights, tracking and payload recovery. Its research mission is a distinct modern chapter in the county’s transportation and technology history. The facility at 1510 FM 3224 has controlled access, and visitors must follow the current published tour notice and pre-registration requirements. Neither launch viewing nor a walk-in tour is guaranteed."),
    h("Elkhart and Frankston anchor different corners"),
    p("Elkhart lies south of Palestine along U.S. 287 and has long served surrounding farms, ranches and timber country. Its location on a major north-south route gives it a continuing connection to Palestine while preserving a distinct small-town identity."),
    p("Frankston sits near the county's northeastern edge and connects Anderson County with the upper Neches and lake country farther north. Its position illustrates how county boundaries rarely define daily life neatly; residents routinely look toward neighboring counties for work, shopping, recreation and regional services."),

    h("Neches and the eastern woods"),
    p("The community of Neches lies east of Palestine in the more heavily wooded side of the county. The landscape here points toward Cherokee County and the Neches River corridor, where timber, creeks and sandy soils become increasingly prominent."),
    p("Driving east from Palestine reveals the county's ecological transition clearly. Urban blocks and open pasture gradually give way to denser woods, and the terrain begins to feel unmistakably Piney Woods."),

    h("Tennessee Colony has an unusual modern role"),
    p("Northwestern Anderson County around Tennessee Colony has become associated with major state institutional facilities as well as ranching and rural land. That presence makes public employment and state operations unusually visible in a county otherwise known for railroads, agriculture and tourism."),
    p("The area remains rural in appearance, with long roads, pasture and woodland between communities. It is another reminder that Anderson County contains several different economic landscapes inside one set of boundaries."),

    h("Historic Palestine rewards a slower visit"),
    p("Palestine's historic core contains an unusually rich collection of late-nineteenth- and early-twentieth-century buildings. The courthouse, commercial blocks, churches, railroad-related sites and residential neighborhoods document the prosperity generated by transportation and regional trade."),
    p("A useful visit begins around the courthouse and downtown, then expands outward to the older residential districts and railroad landscape. That approach makes the city's growth legible: county government came first, railroads accelerated development, and successive periods of commerce left their own architecture behind."),

    h("Useful outdoor stops go beyond the dogwoods"),
    p("Anderson County's woods and water support birding, wildlife viewing and quiet rural drives throughout the year. The Gus Engeling Wildlife Management Area protects a substantial piece of East Texas habitat and gives visitors a chance to see the county beyond its towns."),
    p("The Palestine Community Forest and other local green spaces bring that landscape closer to the county seat. Visitors should treat these places as living habitat rather than scenery alone and check current access rules before making a special trip."),

    h("A practical base for exploring East Texas"),
    p("Palestine's highway connections make Anderson County a useful base for a wider East Texas trip. Cherokee County and Rusk lie to the east, Henderson County and Athens to the north, Houston County to the south, and the Trinity River country to the west. Those routes connect county history with rail excursions, forests, lakes and small towns."),
    p("For travelers, the strongest Anderson County itinerary mixes the courthouse and historic Palestine with the railroad landscape and at least one outdoor stop. Spring adds dogwoods, but the county's architecture, rail history and wooded terrain make it worthwhile in every season."),

    h("Why Anderson County matters"),
    p("Anderson County compresses several major Texas stories into one place. Republic-era frontier settlement, Indigenous displacement, slavery and emancipation, cotton agriculture, railroad industrialization, oil development and modern tourism all left visible marks."),
    p("Its strongest defining feature may be connection. Palestine was created at the county's center, then prospered because railroads crossed there. Highways later reinforced the same role. Between the Trinity and Neches, Anderson County has repeatedly become a meeting place—and that crossroads identity remains the clearest way to understand it today."),
  ],
};
