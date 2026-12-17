// Exact isolated B037 reservation and independently pinned physical campuses.
export const BATCH037_SOURCE_ROSTER = [
  {
    "slug": "newton",
    "association": "UIL",
    "classification": "3A",
    "division": 2,
    "district": 12,
    "format": "11-Man"
  },
  {
    "slug": "nixon-smiley",
    "association": "UIL",
    "classification": "3A",
    "division": 2,
    "district": 15,
    "format": "11-Man"
  },
  {
    "slug": "nocona",
    "association": "UIL",
    "classification": "2A",
    "division": 1,
    "district": 6,
    "format": "11-Man"
  },
  {
    "slug": "normangee",
    "association": "UIL",
    "classification": "2A",
    "division": 1,
    "district": 14,
    "format": "11-Man"
  },
  {
    "slug": "north-crowley",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 11,
    "format": "11-Man"
  },
  {
    "slug": "north-dallas",
    "association": "UIL",
    "classification": "4A",
    "division": 1,
    "district": 6,
    "format": "11-Man"
  },
  {
    "slug": "north-forney",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 10,
    "format": "11-Man"
  },
  {
    "slug": "north-garland",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 9,
    "format": "11-Man"
  },
  {
    "slug": "north-mesquite",
    "association": "UIL",
    "classification": "5A",
    "division": 1,
    "district": 7,
    "format": "11-Man"
  },
  {
    "slug": "north-richland-hills-birdville",
    "association": "UIL",
    "classification": "5A",
    "division": 1,
    "district": 6,
    "format": "11-Man"
  },
  {
    "slug": "north-richland-hills-richland",
    "association": "UIL",
    "classification": "5A",
    "division": 1,
    "district": 6,
    "format": "11-Man"
  },
  {
    "slug": "northside-brandeis",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 28,
    "format": "11-Man"
  },
  {
    "slug": "northside-brennan",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 29,
    "format": "11-Man"
  },
  {
    "slug": "northside-clark",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 28,
    "format": "11-Man"
  },
  {
    "slug": "northside-harlan",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 29,
    "format": "11-Man"
  },
  {
    "slug": "northside-holmes",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 29,
    "format": "11-Man"
  },
  {
    "slug": "northside-jay",
    "association": "UIL",
    "classification": "5A",
    "division": 1,
    "district": 14,
    "format": "11-Man"
  },
  {
    "slug": "northside-marshall",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 29,
    "format": "11-Man"
  },
  {
    "slug": "northside-oconnor",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 29,
    "format": "11-Man"
  },
  {
    "slug": "northside-sotomayor",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 29,
    "format": "11-Man"
  },
  {
    "slug": "northside-stevens",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 29,
    "format": "11-Man"
  },
  {
    "slug": "northside-taft",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 29,
    "format": "11-Man"
  },
  {
    "slug": "northside-warren",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 29,
    "format": "11-Man"
  },
  {
    "slug": "northwest",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 4,
    "format": "11-Man"
  },
  {
    "slug": "northwest-eaton",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 4,
    "format": "11-Man"
  }
] as const;

export const BATCH037_CAMPUS_COUNTY_EVIDENCE = [
  {
    "slug": "newton",
    "county": "newton",
    "address": "2812 HWY 190 E",
    "nces": "483273003615",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88910?f=pjson"
  },
  {
    "slug": "nixon-smiley",
    "county": "gonzales",
    "address": "800 RANCHO RD",
    "nces": "483274003618",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88913?f=pjson"
  },
  {
    "slug": "nocona",
    "county": "montague",
    "address": "1012 CLAY",
    "nces": "483279003620",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88917?f=pjson"
  },
  {
    "slug": "normangee",
    "county": "leon",
    "address": "116 SPUR 3",
    "nces": "483291003626",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88922?f=pjson"
  },
  {
    "slug": "north-crowley",
    "county": "tarrant",
    "address": "9100 S HULEN",
    "nces": "481591008040",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/84702?f=pjson"
  },
  {
    "slug": "north-dallas",
    "county": "dallas",
    "address": "3120 N HASKELL AVE",
    "nces": "481623001324",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/84920?f=pjson"
  },
  {
    "slug": "north-forney",
    "county": "kaufman",
    "address": "6170 FALCON WAY",
    "nces": "481956010867",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/85800?f=pjson"
  },
  {
    "slug": "north-garland",
    "county": "dallas",
    "address": "2109 W BUCKINGHAM RD",
    "nces": "482034002036",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/86263?f=pjson"
  },
  {
    "slug": "north-mesquite",
    "county": "dallas",
    "address": "18201 LBJ FWY",
    "nces": "483039003413",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88577?f=pjson"
  },
  {
    "slug": "north-richland-hills-birdville",
    "county": "tarrant",
    "address": "9100 MID CITIES BLVD",
    "nces": "481023008368",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/83683?f=pjson"
  },
  {
    "slug": "north-richland-hills-richland",
    "county": "tarrant",
    "address": "5201 HOLIDAY LN E",
    "nces": "481023000495",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/83667?f=pjson"
  },
  {
    "slug": "northside-brandeis",
    "county": "bexar",
    "address": "13011 KYLE SEALE PKWY",
    "nces": "483312011431",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89095?f=pjson"
  },
  {
    "slug": "northside-brennan",
    "county": "bexar",
    "address": "2400 COTTONWOOD WAY",
    "nces": "483312012347",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89110?f=pjson"
  },
  {
    "slug": "northside-clark",
    "county": "bexar",
    "address": "5150 DE ZAVALA RD",
    "nces": "483312003722",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89043?f=pjson"
  },
  {
    "slug": "northside-harlan",
    "county": "bexar",
    "address": "14350 CULEBRA RD",
    "nces": "483312012985",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89121?f=pjson"
  },
  {
    "slug": "northside-holmes",
    "county": "bexar",
    "address": "6500 INGRAM RD",
    "nces": "483312003701",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89025?f=pjson"
  },
  {
    "slug": "northside-jay",
    "county": "bexar",
    "address": "7611 MARBACH RD",
    "nces": "483312003706",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89028?f=pjson"
  },
  {
    "slug": "northside-marshall",
    "county": "bexar",
    "address": "8000 LOBO LN",
    "nces": "483312003711",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89032?f=pjson"
  },
  {
    "slug": "northside-oconnor",
    "county": "bexar",
    "address": "12221 LESLIE RD",
    "nces": "483312007808",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89070?f=pjson"
  },
  {
    "slug": "northside-sotomayor",
    "county": "bexar",
    "address": "12801 TALL TIMBER LN",
    "nces": "483312013905",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89132?f=pjson"
  },
  {
    "slug": "northside-stevens",
    "county": "bexar",
    "address": "600 ELLISON N",
    "nces": "483312010437",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89085?f=pjson"
  },
  {
    "slug": "northside-taft",
    "county": "bexar",
    "address": "11600 CULEBRA RD",
    "nces": "483312006148",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89055?f=pjson"
  },
  {
    "slug": "northside-warren",
    "county": "bexar",
    "address": "9411 MILITARY DR W",
    "nces": "483312009134",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89077?f=pjson"
  },
  {
    "slug": "northwest",
    "county": "denton",
    "address": "2301 TEXAN DR",
    "nces": "483318003732",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89141?f=pjson"
  },
  {
    "slug": "northwest-eaton",
    "county": "tarrant",
    "address": "1350 EAGLE DR",
    "nces": "483318013139",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89166?f=pjson"
  }
] as const;
