// Isolated Batch030 preparation. Never infer stadium or route acceptance from campus parcel.
export const BATCH030_COUNTY_EVIDENCE = [
  {
    "slug": "lamesa-klondike",
    "county": "dawson",
    "address": "2911 County Road H",
    "source": "https://www.tdlr.texas.gov/TABS/Projects/EABPRJB0804096"
  },
  {
    "slug": "league-city-clear-creek",
    "county": "galveston",
    "address": "2305 E Main St",
    "source": "https://www.tdlr.texas.gov/TABS/Projects/TABS2027003179"
  },
  {
    "slug": "league-city-clear-falls",
    "county": "galveston",
    "address": "4380 Village Way",
    "source": "https://www.tdlr.texas.gov/TABS/Projects/EABPRJB1813957"
  },
  {
    "slug": "league-city-clear-springs",
    "county": "galveston",
    "address": "501 Palomino Lane",
    "source": "https://www.tdlr.texas.gov/TABS/Projects/EABPRJB4808100"
  },
  {
    "slug": "leander",
    "county": "williamson",
    "address": "3301 South Bagdad Rd",
    "source": "https://www.tdlr.texas.gov/TABS/Projects/TABS2025000923"
  }
] as const;
