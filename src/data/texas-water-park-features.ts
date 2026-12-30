/** Exact primary-source feature witnesses; no promise of same-day operation. Unreviewed is unknown, not absent. */
export const WATER_PARK_FEATURES = [
  {id:"slides",label:"Water slides"},
  {id:"lazy-river",label:"Lazy or action river"},
  {id:"wave-pool",label:"Wave pool"},
  {id:"kids-water-play",label:"Children's water play"},
  {id:"surf-simulator",label:"Surf simulator"},
  {id:"inflatable-obstacle",label:"Inflatable obstacle course"},
] as const;
export type WaterParkFeature = typeof WATER_PARK_FEATURES[number]["id"];
export const WATER_PARK_FEATURE_EVIDENCE: Readonly<Record<string,{source:string;checkedAt:string;features:readonly WaterParkFeature[]}>> = {
  "hawaiian-falls-mansfield": {
    "source": "https://www.mansfieldtexas.gov/1079/Hawaiian-Falls-Mansfield",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "wave-pool",
      "kids-water-play"
    ]
  },
  "frisco-water-park": {
    "source": "https://www.friscotexas.gov/1254/Frisco-Water-Park",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "nessler-family-aquatics": {
    "source": "https://texascitytx.gov/896/Nessler-Family-Aquatics-Center",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "strawberry-water-park-pasadena": {
    "source": "https://www.pasadenatx.gov/941/Strawberry-Water-Park",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play",
      "inflatable-obstacle"
    ]
  },
  "surf-and-swim-garland": {
    "source": "https://www.garlandtx.gov/3454/Surf-Swim",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "wave-pool",
      "kids-water-play"
    ]
  },
  "rob-fleming-aquatic-center": {
    "source": "https://www.thewoodlandsparks.com/Aquatics/Pools/Pool-Locations/Rob-Fleming-Aquatic-Center",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "heights-family-richardson": {
    "source": "https://www.cor.net/departments/parks-recreation/aquatics/heights-aquatic-center",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "pharr-aquatic-center": {
    "source": "https://pharr-tx.gov/government/departments/parks-recreation/find-a-park/",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "big-spring-russ-mcewen": {
    "source": "https://www.bigspringtx.gov/facilities/facility/details/Russ-McEwen-Family-Aquatic-Center-7",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "flower-mound-cac-water-park": {
    "source": "https://www.flowermound.gov/473/Aquatics",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "euless-family-life-aquatic-park": {
    "source": "https://www.eulesstx.gov/departments/parks-and-community-services/aquatics/aquatic-park",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "great-wolf-grapevine": {
    "source": "https://www.greatwolf.com/grapevine/about-us",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "wave-pool",
      "kids-water-play"
    ]
  },
  "epic-waters-grand-prairie": {
    "source": "https://epicwatersgp.com/content/uploads/2025/02/Epic-Waters-Indoor-Waterpark-Fast-Facts.pdf",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "wave-pool",
      "kids-water-play",
      "surf-simulator"
    ]
  },
  "kalahari-round-rock": {
    "source": "https://www.kalahariresorts.com/texas-round-rock/parks-and-passes/outdoor-waterpark/bugs-burrow/",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "chisholm-aquatics-center-hurst": {
    "source": "https://swimhurst.com/chisholm-aquatics-center/",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "don-rodenbaugh-aquatics-center-allen": {
    "source": "https://visitallentexas.com/directory/don-rodenbaugh-aquatics-center/",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "mcallen-municipal-pool": {
    "source": "https://mcallenparks.net/pool-rental/",
    "checkedAt": "2026-12-28",
    "features": [
      "slides"
    ]
  },
  "leonard-park-aquatic-center-gainesville": {
    "source": "https://www.gainesville.tx.us/Facilities/Facility/Details/Leonard-Park-1",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "kids-water-play"
    ]
  },
  "angleton-recreation-center-aquatics": {
    "source": "https://angleton.tx.us/157/Angleton-Recreation-Center",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "lazy-river",
      "kids-water-play"
    ]
  },
  "landa-park-aquatic-complex": {
    "source": "https://newbraunfels.gov/3376/Landa-Park-Aquatic-Complex",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "kids-water-play"
    ]
  },
  "henderson-harbor-bryan": {
    "source": "https://www.bryantx.gov/parks-facilities/details/?facilityId=TNT-COB-00000266-7CDC2CA5-BB3C-4118-A130-CA18ACCFB1FD",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "kids-water-play"
    ]
  },
  "montopolis-pool-austin": {
    "source": "https://www.austintexas.gov/parks/parks/montopolis-recreation-and-community-center",
    "checkedAt": "2026-12-28",
    "features": [
      "slides"
    ]
  },
  "das-rec-aquatics-new-braunfels": {
    "source": "https://www.newbraunfels.gov/3762/Pools",
    "checkedAt": "2026-12-28",
    "features": [
      "slides",
      "kids-water-play"
    ]
  }
};
export function matchesWaterParkFeatures(slug:string,selected:readonly WaterParkFeature[]):boolean {
  const evidence=WATER_PARK_FEATURE_EVIDENCE[slug];
  return selected.length === 0 || !!evidence && selected.every(feature=>evidence.features.includes(feature));
}
