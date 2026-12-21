// Isolated preparation; exact roster and physical campus point evidence only.
export const BATCH038_SOURCE_ROSTER = [
  {
    "slug": "northwest-nelson",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 4,
    "format": "11-Man"
  },
  {
    "slug": "oakridge-arlington",
    "association": "NON_UIL_UNVERIFIED",
    "classification": null,
    "division": null,
    "district": null,
    "format": null
  },
  {
    "slug": "oakwood",
    "association": "UIL",
    "classification": "1A",
    "division": 2,
    "district": 14,
    "format": "6-Man"
  },
  {
    "slug": "odem",
    "association": "UIL",
    "classification": "3A",
    "division": 2,
    "district": 16,
    "format": "11-Man"
  },
  {
    "slug": "odessa",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 2,
    "format": "11-Man"
  },
  {
    "slug": "odessa-compass-academy",
    "association": "UIL",
    "classification": "3A",
    "division": 1,
    "district": 2,
    "format": "11-Man"
  },
  {
    "slug": "odessa-permian",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 2,
    "format": "11-Man"
  },
  {
    "slug": "odonnell",
    "association": "UIL",
    "classification": "1A",
    "division": 1,
    "district": 5,
    "format": "6-Man"
  },
  {
    "slug": "oglesby",
    "association": "UIL",
    "classification": "1A",
    "division": 1,
    "district": 15,
    "format": "6-Man"
  },
  {
    "slug": "olfen",
    "association": "UIL",
    "classification": "1A",
    "division": 2,
    "district": 7,
    "format": "6-Man"
  },
  {
    "slug": "olney",
    "association": "UIL",
    "classification": "2A",
    "division": 1,
    "district": 6,
    "format": "11-Man"
  },
  {
    "slug": "olton",
    "association": "UIL",
    "classification": "2A",
    "division": 1,
    "district": 2,
    "format": "11-Man"
  },
  {
    "slug": "omaha-pewitt",
    "association": "UIL",
    "classification": "2A",
    "division": 1,
    "district": 11,
    "format": "11-Man"
  },
  {
    "slug": "orange-grove",
    "association": "UIL",
    "classification": "3A",
    "division": 1,
    "district": 15,
    "format": "11-Man"
  },
  {
    "slug": "orange-little-cypress-mauriceville",
    "association": "UIL",
    "classification": "4A",
    "division": 1,
    "district": 9,
    "format": "11-Man"
  },
  {
    "slug": "orangefield",
    "association": "UIL",
    "classification": "3A",
    "division": 1,
    "district": 10,
    "format": "11-Man"
  },
  {
    "slug": "ore-city",
    "association": "UIL",
    "classification": "2A",
    "division": 1,
    "district": 11,
    "format": "11-Man"
  },
  {
    "slug": "overton",
    "association": "UIL",
    "classification": "2A",
    "division": 2,
    "district": 11,
    "format": "11-Man"
  },
  {
    "slug": "ozona",
    "association": "UIL",
    "classification": "2A",
    "division": 1,
    "district": 4,
    "format": "11-Man"
  },
  {
    "slug": "paducah",
    "association": "UIL",
    "classification": "1A",
    "division": 2,
    "district": 2,
    "format": "6-Man"
  },
  {
    "slug": "paint-rock",
    "association": "UIL",
    "classification": "1A",
    "division": 1,
    "district": 7,
    "format": "6-Man"
  },
  {
    "slug": "palacios",
    "association": "UIL",
    "classification": "3A",
    "division": 1,
    "district": 11,
    "format": "11-Man"
  },
  {
    "slug": "palestine",
    "association": "UIL",
    "classification": "4A",
    "division": 1,
    "district": 8,
    "format": "11-Man"
  },
  {
    "slug": "palestine-westwood",
    "association": "UIL",
    "classification": "3A",
    "division": 1,
    "district": 9,
    "format": "11-Man"
  },
  {
    "slug": "palmer",
    "association": "UIL",
    "classification": "3A",
    "division": 1,
    "district": 6,
    "format": "11-Man"
  }
] as const;

export const BATCH038_CAMPUS_COUNTY_EVIDENCE = [
  {
    "slug": "northwest-nelson",
    "county": "denton",
    "address": "2775 BOBCAT BLVD",
    "nces": "483318012019",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89157?f=pjson"
  },
  {
    "slug": "oakridge-arlington",
    "county": "tarrant",
    "address": "5900 West Pioneer Parkway",
    "nces": "A1904407",
    "source": "https://www.tdlr.texas.gov/TABS/Projects/TABS2019011616",
    "schoolContactSource": "https://resources.finalsite.net/images/v1774561539/oakridge/jdh99nqgiwhqvrcmdjax/OakridgeSchoolProfile.pdf#page=1",
    "schoolIdentitySource": "https://nces.ed.gov/surveys/pss/privateschoolsearch/school_detail.asp?ID=A1904407",
    "notice": "Exact school-issued campus/grades profile and same-address TDLR school project establish Tarrant County. The project is a school facility, not a football venue or guest gate."
  },
  {
    "slug": "oakwood",
    "county": "leon",
    "address": "631 N HOLLY ST",
    "nces": "483334003742",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89186?f=pjson"
  },
  {
    "slug": "odem",
    "county": "san-patricio",
    "address": "1 OWL SQUARE",
    "nces": "483336003744",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89188?f=pjson"
  },
  {
    "slug": "odessa",
    "county": "ector",
    "address": "1301 N DOTSY",
    "nces": "481800001587",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/85459?f=pjson"
  },
  {
    "slug": "odessa-compass-academy",
    "county": "ector",
    "address": "5530 BILLY HEXT RD",
    "nces": "480141712503",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/82661?f=pjson"
  },
  {
    "slug": "odessa-permian",
    "county": "ector",
    "address": "1800 E 42ND ST",
    "nces": "481800001589",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/85461?f=pjson"
  },
  {
    "slug": "odonnell",
    "county": "lynn",
    "address": "400 SMALL ST",
    "nces": "483339003748",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89191?f=pjson"
  },
  {
    "slug": "oglesby",
    "county": "coryell",
    "address": "125 COLLEGE AVE",
    "nces": "483342003751",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89192?f=pjson"
  },
  {
    "slug": "olfen",
    "county": "runnels",
    "address": "1122 PR 2562",
    "nces": "483357003754",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89193?f=pjson"
  },
  {
    "slug": "olney",
    "county": "young",
    "address": "704 W GROVE",
    "nces": "483363003756",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89198?f=pjson"
  },
  {
    "slug": "olton",
    "county": "lamb",
    "address": "700 AVE G",
    "nces": "483366003758",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89200?f=pjson"
  },
  {
    "slug": "omaha-pewitt",
    "county": "morris",
    "address": "1216 US HWY 67 W",
    "nces": "483480003902",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89387?f=pjson"
  },
  {
    "slug": "orange-grove",
    "county": "jim-wells",
    "address": "701 S REYNOLDS",
    "nces": "483372003763",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89206?f=pjson"
  },
  {
    "slug": "orange-little-cypress-mauriceville",
    "county": "orange",
    "address": "7327 N HWY 87",
    "nces": "482769003105",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88094?f=pjson"
  },
  {
    "slug": "orangefield",
    "county": "orange",
    "address": "10058 FM 105",
    "nces": "483378003767",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89210?f=pjson"
  },
  {
    "slug": "ore-city",
    "county": "upshur",
    "address": "100 REBEL RD",
    "nces": "483384003770",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89213?f=pjson"
  },
  {
    "slug": "overton",
    "county": "rusk",
    "address": "501 E HENDERSON",
    "nces": "483387003772",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89216?f=pjson"
  },
  {
    "slug": "ozona",
    "county": "crockett",
    "address": "605 AVE D",
    "nces": "481569001132",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/84669?f=pjson"
  },
  {
    "slug": "paducah",
    "county": "cottle",
    "address": "810 GOODWIN AVE",
    "nces": "483390003775",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89217?f=pjson"
  },
  {
    "slug": "paint-rock",
    "county": "concho",
    "address": "698 S SIMS ST",
    "nces": "483398003779",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89219?f=pjson"
  },
  {
    "slug": "palacios",
    "county": "matagorda",
    "address": "3000 SH 35 BUSINESS W",
    "nces": "483402003782",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89231?f=pjson"
  },
  {
    "slug": "palestine",
    "county": "anderson",
    "address": "1600 S LOOP 256",
    "nces": "483405003788",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89234?f=pjson"
  },
  {
    "slug": "palestine-westwood",
    "county": "anderson",
    "address": "1820 PANTHER BLVD",
    "nces": "484329004915",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/90950?f=pjson"
  },
  {
    "slug": "palmer",
    "county": "ellis",
    "address": "422 W JEFFERSON",
    "nces": "483411003794",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/89239?f=pjson"
  }
] as const;
