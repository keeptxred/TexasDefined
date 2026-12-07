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
