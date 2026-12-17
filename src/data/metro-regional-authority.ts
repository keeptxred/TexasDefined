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
      { name: "Dallas Museum of Art", detail: "Start with the permanent collection, including work from many centuries and cultures. The museum requests an admission ticket for each visitor, including children, even when general admission is free. It lists Wednesday through Sunday opening from 11 a.m. to 5 p.m.; paid exhibitions have their own ticket rules.", sourceLabel: "DMA admission and opening days", sourceUrl: "https://dma.org/visit" },
      { name: "Nasher Sculpture Center", detail: "Choose the sculpture galleries and garden if you want a more focused second visit. Adult general admission is $10, children younger than 12 are free, and people presenting a DART ticket qualify for an $8 rate. Its usual opening days are Wednesday through Sunday, 11 a.m. to 5 p.m.", sourceLabel: "Nasher hours and admission", sourceUrl: "https://www.nashersculpturecenter.org/visit/plan-a-visit/hours-admission" },
    ],
    plan: "Suggested order: reserve the DMA ticket first, leave time for a lunch break, then visit the Nasher in the afternoon. On Mondays or Tuesdays, choose another anchor attraction rather than trying this pair. Check special exhibitions, holiday closures and garden access before setting out.",
  },
  {
    path: "killeen-temple/things-to-do",
    checkedAt,
    heading: "Choose an outdoor Killeen outing or a Temple museum day",
    answer: "Lions Club Park in Killeen makes sense for a flexible walking outing, while Temple's railroad museum gives the day a specific indoor history focus. These are distinct anchors on opposite sides of the market: start from whichever city you are already in rather than driving back and forth across the area.",
    choices: [
      { name: "Lions Club Park, Killeen", detail: "Killeen's facility information lists a 1.4-mile walking trail. Plan a loop or shorter out-and-back before adding other activities; the recreation and aquatic facilities have separate schedules and rules.", sourceLabel: "City of Killeen park details", sourceUrl: "https://www.killeentexas.gov/Facilities/Facility/Details/Lions-Club-Park-4" },
      { name: "Temple Railroad & Heritage Museum", detail: "The visitor bureau lists exhibits in the Santa Fe depot, normal opening Tuesday–Saturday from 10 a.m. until 4 p.m., and standard admission of $4 for ages 13–59, $3 for age 60 or older, $2 for ages 5–12, and free admission for younger children. Active-duty military admission is free with identification. A family of two adults and two children ages 5–12 can budget $12 for ordinary admission.", sourceLabel: "Discover Temple museum visitor information", sourceUrl: "https://www.discovertemple.com/things-to-do/attractions/museums/temple-railroad-and-heritage-museum/" },
    ],
    plan: "For a museum day, choose Temple as the main stop and plan lunch there; for a flexible short outing, start at Lions Club Park before the hottest part of the day. If you combine them, verify the museum hours and actual road route first. Do not treat the park trail and the museum as one walkable district.",
  },
  {
    path: "lubbock/small-towns-2-hours",
    checkedAt,
    heading: "Pick a South Plains direction, not six towns in one day",
    answer: "The middle geographic band includes different South Plains stories. Post looks toward the Caprock and its founder's planned settlement; Floydada and Tulia are courthouse towns; Brownfield, Lamesa and Muleshoe reveal different agricultural and ranch-country histories. Choose one direction and one main town to make time for exploring.",
    choices: [
      { name: "Post for industrial and settlement history", detail: "The courthouse lawn offers a starting point for the story of founder Charles W. Post. The local chamber also identifies the old sanitarium as the building housing the Garza County Historical Museum; verify indoor hours separately before making it the reason for the trip.", sourceLabel: "Post Chamber of Commerce attractions", sourceUrl: "https://postcitytexas.com/things-to-do/" },
      { name: "Floydada for a courthouse-square stop", detail: "The state marker by the west entrance of the county courthouse relates how the county seat developed. This is a compact outdoor heritage stop, not a promise of a staffed museum or access inside government buildings.", sourceLabel: "Texas Historical Commission Floydada marker", sourceUrl: "https://atlas.thc.texas.gov/Details/5153003867" },
    ],
    plan: "Suggested day: choose Post southeastward or Floydada northeastward, then spend time on the local heritage anchor and lunch. The longer northwestern trips to Muleshoe and Tulia deserve a separate outing. Use the route links below for current mileage and actual travel time; these bands do not represent two-hour driving guarantees.",
  },
  {
    path: "tyler/small-towns-1-hour",
    checkedAt,
    heading: "Railroad heritage or East Texas oil history?",
    answer: "Mineola is a natural first choice for downtown and railroad heritage; Gladewater and Van are alternatives when the oil-boom story matters more. Henderson offers a different county-seat history. The most useful choice depends on the day of the week and whether you want an indoor museum or an outdoor historic marker.",
    choices: [
      { name: "Gladewater Museum", detail: "The museum's FAQ lists ordinary admission as free and opens on Friday and Saturday from 10 a.m. until 4 p.m., with other visits by appointment. It makes a stronger planned museum trip on those days; confirm holiday changes directly.", sourceLabel: "Gladewater Museum visitor FAQ", sourceUrl: "https://www.gladewatermuseum.org/faq" },
      { name: "Van discovery-well history", detail: "The Texas Historical Commission identifies the Jarman discovery-well marker near Walnut and Ohio streets, documenting the October 1929 discovery. Treat this as a short heritage stop and do not assume access to oilfield property or museum interiors from the marker listing.", sourceLabel: "Texas Historical Commission discovery-well record", sourceUrl: "https://atlas.thc.texas.gov/Details/5467011422" },
    ],
    plan: "On Friday or Saturday, choose Gladewater if you want museum time; on a different day, pick a town with a confirmed open attraction instead. A morning spent in one town is more useful than driving a multi-town checklist. Tyler's ring distances are approximate geographic screening, not promised drive times.",
  },
  {
    path: "abilene/small-towns-1-hour",
    checkedAt,
    heading: "Two different Big Country heritage drives",
    answer: "Clyde and Baird share the eastbound railroad corridor, while Anson and Albany make sense for courthouse and county-seat history to the north and northeast. Choose the Clyde–Baird pair for a compact railroad-themed outing or make Albany the separate main destination for an architectural stop.",
    choices: [
      { name: "Baird's former railroad depot", detail: "The state historical record identifies the former Texas & Pacific railway depot as a two-story brick structure dating to 1911. Start with the exterior and the marker; confirm any interior access separately.", sourceLabel: "Texas Historical Commission Baird depot record", sourceUrl: "https://atlas.thc.texas.gov/Details/5059005241" },
      { name: "Albany's historic courthouse", detail: "The state atlas documents the stone courthouse constructed in 1883–84. It gives an architecture-focused visitor a concrete square to explore instead of an unspecified town drive. Public government functions do not guarantee interior visitor access.", sourceLabel: "Texas Historical Commission Shackelford County courthouse record", sourceUrl: "https://atlas.thc.texas.gov/Details/5417004649" },
    ],
    plan: "Start in Clyde and continue to Baird for the eastbound railroad-themed route; set time aside for a meal and return without pushing farther just to add stops. Alternatively, allow Albany a slower visit. Check the live driving links for current roads, and call any intended museum before making an indoor stop central to the plan.",
  },
];

export function getMetroRegionalAuthority(metroSlug: string, collectionSlug: string) {
  return REGIONAL_AUTHORITY_GUIDES.find((guide) => guide.path === `${metroSlug}/${collectionSlug}`) ?? null;
}
