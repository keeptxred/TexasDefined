import { DESTINATION_PHOTO_PLACEHOLDER } from "./explore-hero-reconciliation";
import type { Destination, ImageRef } from "./types";

const SOURCE_CHECKED_AT = "2026-08-31";

// Dated director announcement is not evidence of actual reopening. Central
// Standard Time at the announced Jan. 26 10 a.m. is 16:00 UTC.
export const GREGG_MUSEUM_PLANNED_RETURN = "2027-01-26";
const GREGG_MUSEUM_CLOSURE_START = Date.UTC(2026, 11, 23, 20);
const GREGG_MUSEUM_PLANNED_RETURN_TIME = Date.UTC(2027, 0, 26, 16);
export function greggMuseumEntryNote(now = Date.now()): string {
  const notice = !Number.isFinite(now) ? "Current access unconfirmed."
    : now < GREGG_MUSEUM_CLOSURE_START ? "A dated renovation closure was announced for 2 p.m. Dec. 23, 2026."
    : now < GREGG_MUSEUM_PLANNED_RETURN_TIME ? "Dated renovation closure: do not plan a walk-in visit."
    : "The announced return date has passed; actual reopening is unconfirmed.";
  return notice + " The museum director told KLTV on Dec. 16, 2026 that renovations close the museum from 2 p.m. Dec. 23, with Jan. 26, 2027 at 10 a.m. planned reopening. Confirm current access and accessibility with the museum; ordinary hours are not proof of access. The operator FAQ reviewed Dec. 30 lists ordinary admission of $5 adult, $2 senior and $1 child, under four free. Downtown street parking has posted time limits; the city lot at Cotton and Fredonia is a free alternative.";
}


function museumPlaceholder(name: string): ImageRef {
  return {
    src: DESTINATION_PHOTO_PLACEHOLDER,
    alt: `${name} — destination-specific photograph not yet available`,
    width: 1600,
    height: 1067,
  };
}

/**
 * Fifth statewide museum coverage wave. This group emphasizes county and
 * regional history anchors from the user's statewide museum audit so existing
 * county authority pages can point to a canonical visitor destination instead
 * of relying on generic attraction mentions.
 */
export const statewideMuseumExpansionWave5Destinations: Destination[] = [
  {
    id: "museum-statewide-wave5-fannin-county",
    brandId: "texasdefined",
    slug: "fannin-county-museum-of-history-bonham",
    name: "Fannin County Museum of History",
    summary: "The Fannin County Museum of History in Bonham occupies the historic Texas & Pacific Railway depot and preserves the county's story through pioneer artifacts, rail history, military collections, local industry and community archives.",
    category: "historic-sites",
    region: "prairies-lakes",
    nearestTown: "Bonham",
    county: "Fannin County",
    coordinates: { lat: 33.57349, lng: -96.1788 },
    hero: museumPlaceholder("Fannin County Museum of History"),
    bestSeason: "Year-round indoor museum; spring and fall are especially comfortable for pairing it with downtown Bonham, the Sam Rayburn Museum and other Fannin County heritage sites.",
    entryNote: "The museum opens Tuesday–Saturday noon–4 p.m. Adult admission $4, seniors $3, youth through age 17 and members free. The depot is three blocks south of Bonham's courthouse square; check holiday hours before travel.",
    highlights: ["Historic Texas & Pacific Railway depot", "Fannin County pioneer history", "World War I and World War II collections", "Bonham railroad heritage"],
    body: [
      "The Fannin County Museum of History gives Bonham a broad local-history anchor inside a building that already tells part of the county's transportation story. The historic Texas & Pacific depot connects the museum directly to the railroad era that helped move North Texas people, crops and goods into larger markets.",
      "Exhibits range from pioneer life and local businesses to military service and twentieth-century change, allowing visitors to understand Fannin County as more than the home of one famous political figure. Community photographs and donated artifacts give the galleries a distinctly local texture.",
      "The museum complements the Sam Rayburn Museum, making it easy to build a Bonham heritage itinerary around politics, railroads, settlement and community history."
    ],
    bodyReferences: { 0: [{"href":"https://www.fannincountymuseum.org/","label":"Operator hours, admission and courthouse-square orientation"}] },
    officialUrl: "https://www.fannincountymuseum.org/",
    managingAuthority: "Fannin County Museum of History",
    address: "1 Main St, Bonham, TX 75418",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
  {
    id: "museum-statewide-wave5-brazoria-county",
    brandId: "texasdefined",
    slug: "brazoria-county-historical-museum-angleton",
    name: "Brazoria County Historical Museum",
    summary: "The Brazoria County Historical Museum in Angleton occupies the county's historic 1897 courthouse and interprets Austin's Colony, ranching, railroads, convict leasing, Juneteenth, local communities and the diverse history of one of Texas's foundational counties.",
    category: "historic-sites",
    region: "gulf-coast",
    nearestTown: "Angleton",
    county: "Brazoria County",
    coordinates: { lat: 29.16938, lng: -95.43177 },
    hero: museumPlaceholder("Brazoria County Historical Museum"),
    bestSeason: "Year-round indoor museum; fall through spring is most comfortable for adding Columbia, Brazosport and other Brazoria County historic stops.",
    entryNote: "The museum is at 100 E Cedar Street. An older county contacts page lists weekdays 9 a.m.–5 p.m. and Saturday by appointment, while a July 2025 county announcement lists 8 a.m.–5 p.m. weekdays. The current county contacts page gives the museum number 979-864-1208 but does not confirm its hours; call before an early or weekend visit. The online collection can supplement gallery research.",
    highlights: ["Historic 1897 courthouse", "Austin's Colony and Old 300 research", "Brazoria County ranching and railroad history", "Juneteenth and community history"],
    body: [
      "Few Texas counties can connect local history to the state's beginnings as directly as Brazoria County. The museum uses artifacts, research files and exhibitions to explain settlement under Stephen F. Austin, later agricultural and industrial development, and the communities that grew along rivers, railroads and the Gulf Coast.",
      "The building adds another layer. The 1897 courthouse served the county during an important period of growth and now functions as a preserved setting for stories ranging from ranching and convict leasing to courthouse history, Juneteenth and demographic change.",
      "The museum works as a county-history hub linking Angleton with West Columbia, the Austin Colony story, coastal industry and nearby cultural sites. Its mission is specifically to preserve and explain Brazoria County itself."
    ],
    bodyReferences: { 0: [{"href":"https://www.brazoriacountytx.gov/departments/museum/contact-us","label":"Older county contacts schedule"},{"href":"https://www.brazoriacountytx.gov/Home/Components/News/News/2207/18?arch=1&npage=2","label":"July 2025 county announcement differing weekday hours"},{"href":"https://www.brazoriacountytx.gov/departments/museum/contact_us.php","label":"Current museum contact; older county schedules differ"}] },
    officialUrl: "https://www.brazoriacountytx.gov/departments/museum",
    managingAuthority: "Brazoria County",
    address: "100 E Cedar St, Angleton, TX 77515",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
  {
    id: "museum-statewide-wave5-matagorda-county",
    brandId: "texasdefined",
    slug: "matagorda-county-museum-bay-city",
    name: "Matagorda County Museum",
    summary: "The Matagorda County Museum in Bay City preserves county history inside the former 1918 federal post office, with exhibits on exploration, ranching, agriculture, community life and artifacts connected to La Salle's seventeenth-century ship La Belle.",
    category: "historic-sites",
    region: "gulf-coast",
    nearestTown: "Bay City",
    county: "Matagorda County",
    coordinates: { lat: 28.98271, lng: -95.97045 },
    hero: museumPlaceholder("Matagorda County Museum"),
    bestSeason: "Year-round indoor museum; fall through spring is most comfortable for extending the visit to Matagorda Bay, historic Bay City and coastal wildlife destinations.",
    entryNote: "The operator lists Wednesday–Saturday 1–4 p.m.; adults $5, seniors 50+ $4, children age 3+ $3. Cash, checks and cards accepted. Plan an afternoon visit at 2100 Avenue F; verify special exhibit schedules and children's museum access separately.",
    highlights: ["1918 federal post office", "La Belle shipwreck artifacts", "Matagorda County ranching and farming", "Hands-on children's history area"],
    body: [
      "The Matagorda County Museum links coastal Texas history to stories with statewide and international reach. Early exploration and La Salle's failed French venture sit beside ranching, farming and community exhibits that show how the county developed long after European powers first competed for the region.",
      "Its home in Bay City's former federal post office gives visitors another historic structure to experience. The building served the community for decades before becoming the museum, and its preservation helps tie civic architecture to the collections inside.",
      "The destination gives Bay City a cultural stop that pairs naturally with Matagorda Bay, coastal birding, ranching and La Belle-related Texas history."
    ],
    bodyReferences: { 0: [{"href":"https://matagordacounty-museum.org/About-us/","label":"Operator schedules and admission categories"}] },
    officialUrl: "https://matagordacounty-museum.org/",
    managingAuthority: "Matagorda County Museum Association",
    address: "2100 Avenue F, Bay City, TX 77414",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
  {
    id: "museum-statewide-wave5-harrison-county",
    brandId: "texasdefined",
    slug: "harrison-county-historical-museum-marshall",
    name: "Harrison County Historical Museum",
    summary: "Marshall's Harrison County Historical Museum interprets Caddo heritage, settlement, politics, education, African American history and community life from galleries inside the restored 1901 Harrison County Courthouse, with additional military and research facilities nearby.",
    category: "historic-sites",
    region: "piney-woods",
    nearestTown: "Marshall",
    county: "Harrison County",
    coordinates: { lat: 32.545, lng: -94.36722 },
    hero: museumPlaceholder("Harrison County Historical Museum"),
    bestSeason: "Year-round galleries; spring and fall are ideal for combining the museum with Marshall's historic square, Starr Family Home and other East Texas heritage sites.",
    entryNote: "Admission by donation. Courthouse galleries normally open Tuesday–Friday 10 a.m.–4 p.m., Saturday 11 a.m.–2 p.m.; the operator lists a winter break from December 24 to the first Tuesday in January (January 5 in 2027). Verify actual reopening. Service & Sacrifice is at 110 East Houston and the operator publishes conflicting weekday hours for that gallery; call 903-407-4442. Research center at 104 East Crockett: call 903-938-2680 before visiting.",
    highlights: ["Restored 1901 courthouse", "Caddo and Harrison County history", "Wiley College and African American heritage", "Service & Sacrifice military gallery"],
    body: [
      "The Harrison County Historical Museum occupies one of Marshall's defining civic landmarks, allowing county history to be interpreted inside the restored courthouse that once represented local government at the center of the square. The setting reinforces the city's unusually rich collection of nineteenth- and early-twentieth-century architecture.",
      "Exhibits range from Caddo culture and settlement through education, politics, community life and African American history. The museum's wider organization also maintains military interpretation and research collections, giving visitors and genealogists multiple ways to engage with Harrison County's past.",
      "This destination connects Marshall's courthouse square, Starr Family Home, Wiley College history and broader East Texas heritage, giving visitors a stronger county-level starting point for both trip planning and local history."
    ],
    bodyReferences: { 0: [{"href":"https://harrisoncountymuseum.org/visit-us","label":"Operator four locations, winter break and differing gallery schedules"}] },
    officialUrl: "https://harrisoncountymuseum.org/",
    managingAuthority: "Harrison County Historical Museum",
    address: "1 Peter Whetstone Square, Marshall, TX 75670",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
  {
    id: "museum-statewide-wave5-gregg-county",
    brandId: "texasdefined",
    slug: "gregg-county-historical-museum-longview",
    name: "Gregg County Historical Museum",
    summary: "The Gregg County Historical Museum in downtown Longview fills the landmark 1910 Everett Building with local history covering railroads, timber, farming, oil, business, military service and the communities that shaped Gregg County.",
    category: "historic-sites",
    region: "piney-woods",
    nearestTown: "Longview",
    county: "Gregg County",
    coordinates: { lat: 32.495405, lng: -94.738111 },
    hero: museumPlaceholder("Gregg County Historical Museum"),
    bestSeason: "Indoor museum outside dated closures; spring and fall pair well with downtown Longview walking and other Gregg County cultural stops after confirming access.",
    get entryNote() { return greggMuseumEntryNote(); },
    highlights: ["1910 Everett Building", "East Texas oil and railroad history", "Gregg County community exhibits", "Downtown Longview architecture"],
    body: [
      "Gregg County Historical Museum tells the local story from inside one of downtown Longview's most important surviving early commercial buildings. The Everett Building's original architectural details make the structure itself one of the collection's strongest artifacts.",
      "Permanent and temporary exhibits explain the forces that shaped Gregg County: railroads, timber, agriculture, oil, business, military service and everyday community life. That breadth is especially useful in Longview, where the oil boom and transportation networks changed the city rapidly during the twentieth century.",
      "Longview offers distinct stops for county history and fine art, while nearby Kilgore adds oil and broadcasting museums. Together they create a fuller Gregg County cultural itinerary rather than a set of isolated listings."
    ],
    bodyReferences: {
      1: [{ href: "https://gregghistorical.org/faqs", label: "Museum FAQ — ordinary admission, parking and group arrangements (reviewed December 30, 2026)" }, { href: "https://www.kltv.com/2026/12/16/gregg-county-historical-museum-closing-upgrades-new-exhibits/", label: "KLTV December 16, 2026 museum director interview — announced renovation closure and planned return" }],
    },
    officialUrl: "https://gregghistorical.org/",
    managingAuthority: "Gregg County Historical Museum",
    address: "214 N Fredonia St, Longview, TX 75601",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
  {
    id: "museum-statewide-wave5-smith-county",
    brandId: "texasdefined",
    slug: "smith-county-historical-society-museum-tyler",
    name: "Smith County Historical Society Museum",
    summary: "The Smith County Historical Society Museum occupies Tyler's historic 1904 Carnegie Library and uses permanent and changing exhibitions to document agriculture, roses, oil, transportation and twentieth-century change across Smith County.",
    category: "historic-sites",
    region: "piney-woods",
    nearestTown: "Tyler",
    county: "Smith County",
    coordinates: { lat: 32.34984, lng: -95.30197 },
    hero: museumPlaceholder("Smith County Historical Society Museum"),
    bestSeason: "Year-round indoor museum; spring and fall are especially useful for pairing it with Tyler's gardens, downtown and other Smith County heritage stops.",
    entryNote: "The operator's current site lists Tuesday–Friday 10 a.m.–4 p.m.; Saturday noon–4 p.m. requires calling ahead. Archives by appointment only. Confirm admission and Saturday access at 903-592-5993 before making a special trip.",
    highlights: ["1904 Carnegie Library", "Smith County twentieth-century history", "Rose and oil heritage", "Archives and research collections"],
    body: [
      "The Smith County Historical Society Museum gives Tyler a county-history institution inside a building with its own civic significance. The former Carnegie Library provides a historic setting for exhibits that trace the county's transition from agriculture into roses, oil, transportation and modern urban growth.",
      "A flexible gallery system allows temporary exhibitions to supplement the permanent county story, while archives and research services provide a deeper layer for genealogists and local-history researchers. The organization also interprets Camp Ford separately, expanding its reach beyond the museum walls.",
      "The museum complements the Tyler Museum of Art by giving visitors both a visual-arts stop and a county-history stop in the same city. Together they make a more useful Smith County cultural itinerary."
    ],
    bodyReferences: { 0: [{"href":"https://smithcountyhistoricalsociety.org/museum-store/","label":"Current operator footer museum and archive schedule"}] },
    officialUrl: "https://smithcountyhistoricalsociety.org/museum/",
    managingAuthority: "Smith County Historical Society",
    address: "125 S College Ave, Tyler, TX 75702",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
  {
    id: "museum-statewide-wave5-freestone-county",
    brandId: "texasdefined",
    slug: "freestone-county-historical-museum-fairfield",
    name: "Freestone County Historical Museum",
    summary: "The Freestone County Historical Museum in Fairfield is an eight-building heritage complex with a genealogical research library and preserved structures that interpret settlement, domestic life and community history in east-central Texas.",
    category: "historic-sites",
    region: "prairies-lakes",
    nearestTown: "Fairfield",
    county: "Freestone County",
    coordinates: { lat: 31.7266, lng: -96.163 },
    hero: museumPlaceholder("Freestone County Historical Museum"),
    bestSeason: "Spring and fall for the most comfortable time moving among the outdoor historic buildings; the research and exhibit spaces add year-round value.",
    entryNote: "Public hours Wednesday, Friday and Saturday 10 a.m.–5 p.m. For genealogical research make an appointment in advance (903-389-3738); the museum also links to its historic county newspaper collection online. It is one block from the courthouse near I-45 and US 84.",
    highlights: ["Eight-building historic complex", "1852 Potter-Watson cabin", "Genealogical research library", "Freestone County pioneer history"],
    body: [
      "Freestone County Historical Museum functions more like a small historic village than a single gallery. Preserved and relocated buildings allow visitors to encounter domestic, commercial and community spaces at full scale while artifacts explain the people who used them.",
      "The genealogical research library adds practical depth for families tracing roots in the county. That combination of buildings, collections and research makes the institution a stronger county authority destination than a generic historical marker or short local-history stop.",
      "Fairfield's position along I-45 makes the museum useful for travelers moving between Dallas and Houston as well as dedicated heritage visitors. It fits naturally with Freestone County, nearby state historic sites and east-central Texas road trips."
    ],
    bodyReferences: { 0: [{"href":"https://freestonecomuseum.com/","label":"Operator hours, research appointments and newspaper access"}] },
    officialUrl: "https://freestonecomuseum.com/",
    managingAuthority: "Freestone County Historical Museum",
    address: "302 E Main St, Fairfield, TX 75840",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
  {
    id: "museum-statewide-wave5-hopkins-county",
    brandId: "texasdefined",
    slug: "hopkins-county-museum-heritage-park-sulphur-springs",
    name: "Hopkins County Museum and Heritage Park",
    summary: "Sulphur Springs' Hopkins County Museum combines the 1910 George H. Wilson house with an 11-acre heritage park of relocated historic buildings, including homes, a blacksmith shop, store, post office, grist mill and chapel.",
    category: "historic-sites",
    region: "piney-woods",
    nearestTown: "Sulphur Springs",
    county: "Hopkins County",
    coordinates: { lat: 33.14237, lng: -95.59533 },
    hero: museumPlaceholder("Hopkins County Museum and Heritage Park"),
    bestSeason: "Spring and fall for comfortable walking through the 11-acre heritage park; museum interiors and scheduled events extend the season.",
    entryNote: "The museum currently lists Tuesday through Saturday hours from 10 a.m. to 2 p.m. Heritage-park buildings are generally opened for annual events or arranged group tours, so check the calendar before arrival.",
    highlights: ["1910 George H. Wilson house", "11-acre heritage park", "Historic blacksmith shop and grist mill", "Hopkins County artifacts"],
    body: [
      "The Hopkins County Museum and Heritage Park preserves county history at two scales. The museum house contains collections ranging from Caddo material and Civil War memorabilia to clothing and household objects, while the surrounding park lets visitors walk among relocated buildings from communities across the county.",
      "The historic structures create a small-town landscape rather than a row of display cases. A blacksmith shop, store and post office, homes, mill and chapel show how work, commerce, religion and family life fit together around the turn of the twentieth century.",
      "This destination complements the Southwest Dairy Museum already in Sulphur Springs. Cross-linking the two gives Hopkins County a broader authority cluster spanning general local history, agricultural heritage and Northeast Texas community life."
    ],
    officialUrl: "https://hopkinsmuseum.org/",
    managingAuthority: "Hopkins County Historical Society",
    address: "416 N Jackson St, Sulphur Springs, TX 75482",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
  {
    id: "museum-statewide-wave5-polk-county",
    brandId: "texasdefined",
    slug: "polk-county-memorial-museum-livingston",
    name: "Polk County Memorial Museum",
    summary: "The Polk County Memorial Museum in Livingston preserves East Texas and Polk County history through exhibits on Indigenous peoples, pioneers, the timber industry, railroads, Trinity River boats, military life and changing local communities.",
    category: "historic-sites",
    region: "piney-woods",
    nearestTown: "Livingston",
    county: "Polk County",
    coordinates: { lat: 30.71036, lng: -94.93699 },
    hero: museumPlaceholder("Polk County Memorial Museum"),
    bestSeason: "Fall through spring pairs well with Livingston and nearby Piney Woods outdoor destinations; confirm dated closure exceptions.",
    entryNote: "The operator's dated holiday notice closes the museum December 24, 2026–January 4, 2027, with normal hours planned from January 5. Confirm reopening, do not infer current access from the older remodel notice. The contact page lists free admission, Tuesday–Friday and second/fourth Saturdays 9 a.m.–5 p.m.; guided tours by appointment.",
    highlights: ["Polk County local history", "East Texas timber industry", "Railroad and Trinity River history", "Native American and pioneer exhibits"],
    body: [
      "Polk County Memorial Museum covers the forces that shaped Livingston and the surrounding Piney Woods, from Indigenous history and pioneer settlement to timber, transportation and twentieth-century community life. Its collections help explain why the county developed around forests, rivers and transportation corridors.",
      "The operator announced a year-end holiday closure with a January 5, 2027 planned return to normal hours. Confirm current access rather than relying on the previous remodel notice.",
      "When open, the museum is a useful county-level anchor linking Livingston, timber history, the Trinity River and nearby outdoor destinations. Check the operator's dated access notices before planning a visit."
    ],
    bodyReferences: { 0: [{"href":"https://www.polkcountymemorialmuseum.com/","label":"Operator dated holiday closure"},{"href":"https://www.polkcountymemorialmuseum.com/contact-us/","label":"Operator regular schedule and tour policy"}] },
    officialUrl: "https://www.polkcountymemorialmuseum.com/",
    managingAuthority: "Polk County Memorial Museum",
    address: "514 W Mill St, Livingston, TX 77351",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
  {
    id: "museum-statewide-wave5-nacogdoches-railroad",
    brandId: "texasdefined",
    slug: "nacogdoches-railroad-depot-museum",
    name: "Nacogdoches Railroad Depot",
    summary: "The City of Nacogdoches operates its restored 1911 Southern Pacific depot as a free transportation museum interpreting the passengers, workers and rail connections that transformed one of Texas's oldest cities.",
    category: "historic-sites",
    region: "piney-woods",
    nearestTown: "Nacogdoches",
    county: "Nacogdoches County",
    coordinates: { lat: 31.60514, lng: -94.65918 },
    hero: museumPlaceholder("Nacogdoches Railroad Depot"),
    bestSeason: "Year-round museum; spring and fall are ideal for adding the depot to a larger historic Nacogdoches walking and driving itinerary.",
    entryNote: "City tours run Thursday–Saturday 10 a.m.–4 p.m. and Sunday 1–4 p.m., free with donations welcome. Major holidays closed. The city provides a Spanish-language exhibit guide; ask about access before a special trip.",
    highlights: ["1911 Southern Pacific depot", "Free transportation museum", "Railroad workers and passengers", "National Register historic property"],
    body: [
      "The Nacogdoches Railroad Depot explains how rail transportation changed a city whose history began long before the railroad era. The present brick depot dates to 1911, replacing an earlier wooden building, and passenger service continued until the mid-twentieth century.",
      "Inside, the city's Historic Sites Department interprets the people who traveled and worked through the depot as well as the larger economic effect of rail connections on agriculture, business and urban growth. The preserved station keeps those stories tied to the place where they unfolded.",
      "The depot fits naturally with Nacogdoches' other historic properties, downtown sites and East Texas railroad destinations, giving visitors a coherent heritage itinerary rather than a stand-alone railroad stop."
    ],
    bodyReferences: { 0: [{"href":"https://www.nactx.us/695/Nacogdoches-Railroad-Depot","label":"Municipal tour schedule and Spanish exhibit guide"}] },
    officialUrl: "https://www.nactx.us/695/Nacogdoches-Railroad-Depot",
    managingAuthority: "City of Nacogdoches Historic Sites Department",
    address: "101 Old Tyler Rd, Nacogdoches, TX 75961",
    sourceCheckedAt: SOURCE_CHECKED_AT,
  },
];
