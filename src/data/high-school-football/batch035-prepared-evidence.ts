// Isolated Batch035 operational reservation and physical county evidence only.
export const BATCH035_SOURCE_ROSTER = [
  {
    "slug": "midland-greenwood",
    "association": "UIL",
    "classification": "4A",
    "division": 1,
    "district": 3,
    "format": "11-Man"
  },
  {
    "slug": "midland-lee",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 2,
    "format": "11-Man"
  },
  {
    "slug": "midlothian",
    "association": "UIL",
    "classification": "5A",
    "division": 1,
    "district": 8,
    "format": "11-Man"
  },
  {
    "slug": "midlothian-heritage",
    "association": "UIL",
    "classification": "5A",
    "division": 2,
    "district": 7,
    "format": "11-Man"
  },
  {
    "slug": "milano",
    "association": "UIL",
    "classification": "2A",
    "division": 2,
    "district": 13,
    "format": "11-Man"
  },
  {
    "slug": "mildred",
    "association": "UIL",
    "classification": "3A",
    "division": 2,
    "district": 11,
    "format": "11-Man"
  },
  {
    "slug": "miles",
    "association": "UIL",
    "classification": "2A",
    "division": 2,
    "district": 7,
    "format": "11-Man"
  },
  {
    "slug": "milford",
    "association": "UIL",
    "classification": "1A",
    "division": 1,
    "district": 11,
    "format": "6-Man"
  },
  {
    "slug": "millsap",
    "association": "UIL",
    "classification": "3A",
    "division": 2,
    "district": 5,
    "format": "11-Man"
  },
  {
    "slug": "mineola",
    "association": "UIL",
    "classification": "3A",
    "division": 1,
    "district": 7,
    "format": "11-Man"
  },
  {
    "slug": "mineral-wells",
    "association": "UIL",
    "classification": "4A",
    "division": 2,
    "district": 4,
    "format": "11-Man"
  },
  {
    "slug": "mission",
    "association": "UIL",
    "classification": "5A",
    "division": 1,
    "district": 16,
    "format": "11-Man"
  },
  {
    "slug": "mission-sharyland",
    "association": "UIL",
    "classification": "5A",
    "division": 2,
    "district": 16,
    "format": "11-Man"
  },
  {
    "slug": "mission-veterans-memorial",
    "association": "UIL",
    "classification": "5A",
    "division": 2,
    "district": 16,
    "format": "11-Man"
  },
  {
    "slug": "monahans",
    "association": "UIL",
    "classification": "4A",
    "division": 2,
    "district": 2,
    "format": "11-Man"
  },
  {
    "slug": "mont-belvieu-barbers-hill",
    "association": "UIL",
    "classification": "6A",
    "division": null,
    "district": 18,
    "format": "11-Man"
  },
  {
    "slug": "monte-alto",
    "association": "UIL",
    "classification": "2A",
    "division": 1,
    "district": 16,
    "format": "11-Man"
  },
  {
    "slug": "montgomery",
    "association": "UIL",
    "classification": "5A",
    "division": 2,
    "district": 9,
    "format": "11-Man"
  },
  {
    "slug": "montgomery-lake-creek",
    "association": "UIL",
    "classification": "5A",
    "division": 2,
    "district": 9,
    "format": "11-Man"
  },
  {
    "slug": "moody",
    "association": "UIL",
    "classification": "2A",
    "division": 1,
    "district": 13,
    "format": "11-Man"
  },
  {
    "slug": "moran",
    "association": "UIL",
    "classification": "1A",
    "division": 2,
    "district": 11,
    "format": "6-Man"
  },
  {
    "slug": "morgan",
    "association": "UIL",
    "classification": "1A",
    "division": 2,
    "district": 13,
    "format": "6-Man"
  },
  {
    "slug": "morton",
    "association": "UIL",
    "classification": "2A",
    "division": 2,
    "district": 2,
    "format": "11-Man"
  },
  {
    "slug": "mount-calm",
    "association": "UIL",
    "classification": "1A",
    "division": 2,
    "district": 14,
    "format": "6-Man"
  },
  {
    "slug": "mount-enterprise",
    "association": "UIL",
    "classification": "2A",
    "division": 2,
    "district": 11,
    "format": "11-Man"
  }
] as const;

export const BATCH035_CAMPUS_COUNTY_EVIDENCE = [
  {
    "slug": "midland-greenwood",
    "county": "midland",
    "address": "2600 FM 1379",
    "nces": "482175002195",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/86547?f=pjson",
    "schoolContactAddress": "2700 FM 1379",
    "schoolContactSource": "https://www.greenwood.esc18.net/195896_2",
    "notice": "NCES records 2600 FM 1379; school contact and current TDLR campus project publish 2700 FM 1379. Both support Midland County; neither is a stadium entrance.",
    "projectSource": "https://www.tdlr.texas.gov/TABS/Search/Print/TABS2025025037"
  },
  {
    "slug": "midland-lee",
    "county": "midland",
    "address": "3500 NEELY AVE",
    "nces": "483057003445",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88635?f=pjson",
    "schoolContactSource": "https://lhs.midlandisd.net/",
    "notice": "NCES labels campus Legacy H S; current district site calls the same program Midland Lee. No assertion that the replacement campus or football moved."
  },
  {
    "slug": "midlothian",
    "county": "ellis",
    "address": "923 S 9TH ST",
    "nces": "483060003458",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88663?f=pjson"
  },
  {
    "slug": "midlothian-heritage",
    "county": "ellis",
    "address": "4000 FM 1387",
    "nces": "483060012896",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88672?f=pjson"
  },
  {
    "slug": "milano",
    "county": "milam",
    "address": "600 N 6TH ST",
    "nces": "483069003467",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88690?f=pjson"
  },
  {
    "slug": "mildred",
    "county": "navarro",
    "address": "5475 S HWY 287",
    "nces": "483072003469",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88694?f=pjson"
  },
  {
    "slug": "miles",
    "county": "runnels",
    "address": "1001 ROBINSON",
    "nces": "483075003471",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88695?f=pjson"
  },
  {
    "slug": "milford",
    "county": "ellis",
    "address": "205 THIRD AVE",
    "nces": "483078003473",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88699?f=pjson"
  },
  {
    "slug": "millsap",
    "county": "parker",
    "address": "600 BULLDOG BLVD",
    "nces": "483087003477",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88703?f=pjson"
  },
  {
    "slug": "mineola",
    "county": "wood",
    "address": "900 W PATTEN",
    "nces": "483093003480",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88707?f=pjson"
  },
  {
    "slug": "mineral-wells",
    "county": "palo-pinto",
    "address": "3801 RAM BLVD",
    "nces": "483095003487",
    "source": "https://nces.ed.gov/ccd/schoolsearch/school_detail.asp?ID=483095003487",
    "projectSource": "https://www.tdlr.texas.gov/TABS/Search/Print/TABS2024006073"
  },
  {
    "slug": "mission",
    "county": "hidalgo",
    "address": "1802 W 18TH ST",
    "nces": "483104003496",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88718?f=pjson",
    "schoolContactAddress": "1802 Cleo Dawson",
    "schoolContactSource": "https://mhs.mcisd.net/",
    "notice": "District and Hidalgo County give 1802 Cleo Dawson, while the NCES address for the same school is 1802 W 18th Street. Campus identity only."
  },
  {
    "slug": "mission-sharyland",
    "county": "hidalgo",
    "address": "1106 N SHARY RD",
    "nces": "483993004529",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/90388?f=pjson"
  },
  {
    "slug": "mission-veterans-memorial",
    "county": "hidalgo",
    "address": "700 E TWO MILE RD",
    "nces": "483104006997",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88726?f=pjson"
  },
  {
    "slug": "monahans",
    "county": "ward",
    "address": "809 S BETTY ST",
    "nces": "483117003505",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88738?f=pjson"
  },
  {
    "slug": "mont-belvieu-barbers-hill",
    "county": "chambers",
    "address": "9696 EAGLE DR",
    "nces": "480945000403",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/83537?f=pjson"
  },
  {
    "slug": "monte-alto",
    "county": "hidalgo",
    "address": "25149 1ST ST",
    "nces": "483123012311",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88747?f=pjson"
  },
  {
    "slug": "montgomery",
    "county": "montgomery",
    "address": "22825 HWY 105 W",
    "nces": "483126003513",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88749?f=pjson"
  },
  {
    "slug": "montgomery-lake-creek",
    "county": "montgomery",
    "address": "20639 FM 2854",
    "nces": "483126013386",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88757?f=pjson"
  },
  {
    "slug": "moody",
    "county": "mclennan",
    "address": "11862 S LONESTAR PKWY",
    "nces": "483129003516",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88761?f=pjson"
  },
  {
    "slug": "moran",
    "county": "shackelford",
    "address": "900 MAIN AVE",
    "nces": "483132003518",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88765?f=pjson"
  },
  {
    "slug": "morgan",
    "county": "bosque",
    "address": "1306 CHARLES ST",
    "nces": "483138003520",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88766?f=pjson"
  },
  {
    "slug": "morton",
    "county": "cochran",
    "address": "500 CHAMPION DR",
    "nces": "483147003523",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88768?f=pjson"
  },
  {
    "slug": "mount-calm",
    "county": "hill",
    "address": "200 N COATES E",
    "nces": "483162003529",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88773?f=pjson"
  },
  {
    "slug": "mount-enterprise",
    "county": "rusk",
    "address": "301 NW 3RD ST",
    "nces": "483165003531",
    "source": "https://nces.ed.gov/opengis/rest/services/K12_School_Locations/EDGE_GEOCODE_PUBLICSCH_2425/MapServer/0/88776?f=pjson"
  }
] as const;
