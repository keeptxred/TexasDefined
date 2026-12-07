/** Section-specific research references, not blanket certification of editorial interpretation. */
const county = { label: "Handbook of Texas — Anderson County", url: "https://www.tshaonline.org/handbook/entries/anderson-county" };
const palestine = { label: "Handbook of Texas — Palestine", url: "https://www.tshaonline.org/handbook/entries/palestine-tx-anderson-county" };
const fort = { label: "Handbook of Texas — Fort Houston", url: "https://www.tshaonline.org/handbook/entries/fort-houston" };
const marker = { label: "Texas Historical Commission — Fort Houston marker", url: "https://atlas.thc.texas.gov/Details/5001008753" };
const courthouse = { label: "Texas Historical Commission — courthouse marker", url: "https://atlas.thc.texas.gov/Details/5001008732" };
const rail = { label: "Texas State Railroad — On the Rails", url: "https://texasstaterailroad.net/on-the-rails/" };
const dogwood = { label: "Visit Palestine — Davey Dogwood Park", url: "https://www.visitpalestine.com/business/davey-dogwood-park" };
const trails = { label: "Visit Palestine — 2027 Dogwood Trails Celebration", url: "https://www.visitpalestine.com/events/2027/89th-annual-dogwood-trails-celebration" };
const nasa = { label: "NASA — Columbia Scientific Balloon Facility", url: "https://www.nasa.gov/scientificballoons/columbia-scientific-balloon-facility/" };
const access = { label: "CSBF — access requirements", url: "https://www.csbf.nasa.gov/contact.html" };
const wma = { label: "Texas Parks and Wildlife — Gus Engeling WMA", url: "https://tpwd.texas.gov/huntwild/hunt/wma/find_a_wma/list/?id=10" };
const downtown = { label: "Visit Palestine — Main Street", url: "https://www.visitpalestine.com/mainstreet" };
export const ANDERSON_HISTORY_REFERENCES: Record<string, ReadonlyArray<{label: string; url: string}>> = {
  "Caddo homelands came first": [county],
  "The land sits between Piney Woods and river country": [county],
  "Palestine became the county's civic center": [county, palestine, courthouse],
  "Cotton, corn and livestock drove the nineteenth-century countryside": [county],
  "The railroad changed Palestine more than any nineteenth-century technology": [county, palestine],
  "Palestine became a railroad town with statewide connections": [palestine, county],
  "Palestine connected a prison railroad to the national rail network": [rail, {label: "Union Pacific — Texas & Eastern", url: "https://www.up.com/shipping/short-line/lines/tsr"}],
  "The Texas State Railroad preserves part of the rail story": [rail],
  "Timber became a major East Texas industry": [county],
  "Elkhart grew as a south-county community": [county],
  "Frankston anchors the county's northeastern corner": [county],
  "Neches and rural communities preserve the small-town pattern": [county],
  "The courthouse is one of Palestine's signature landmarks": [courthouse, palestine],
  "Industry diversified beyond farming and railroads": [county],
  "Highways replaced some railroad functions but preserved Palestine's crossroads role": [county],
  "Culture grows from history, architecture and East Texas traditions": [downtown, dogwood, trails],
  "Outdoor recreation follows forests, creeks and lakes": [county, wma],
  "Anderson County connects several East Texas regions": [county],
  "How to explore Anderson County": [downtown, rail, wma],
  "A county between the Trinity and Neches": [county],
  "Indigenous homelands came first": [county],
  "Fort Houston guarded an early settlement": [fort, marker],
  "Anderson County was created in 1846": [county, palestine],
  "The courthouse square became Palestine's anchor": [courthouse, palestine],
  "Cotton, slavery and emancipation shaped the nineteenth century": [county],
  "Railroads transformed Palestine": [county, palestine, rail],
  "The Texas State Railroad keeps rail history tangible": [rail],
  "Palestine’s contributions to sport, music and military service": [
    {label: "Texas Sports Hall of Fame — Adrian Peterson", url: "https://tshof.org/inductee/adrian-peterson/"},
    {label: "Whiskey Myers — biography", url: "https://www.whiskeymyers.com/band"},
    {label: "Satellite Touring — Blacktop Mojo", url: "https://satellitetouring.com/roster/blacktop-mojo/"},
    {label: "U.S. Air Force — Capt. Steven L. Bennett", url: "https://www.af.mil/Medal-of-Honor/Bennett/"},
  ],
  "Dogwoods give Palestine a different identity each spring": [dogwood, trails],
  "Oil diversified the local economy": [county],
  "From rail transport to high-altitude science": [nasa, access],
  "Elkhart and Frankston anchor different corners": [county],
  "Neches and the eastern woods": [county],
  "Tennessee Colony has an unusual modern role": [county],
  "Historic Palestine rewards a slower visit": [downtown, courthouse],
  "Useful outdoor stops go beyond the dogwoods": [wma, dogwood],
  "A practical base for exploring East Texas": [county, downtown, rail],
  "Why Anderson County matters": [county, palestine],
};
