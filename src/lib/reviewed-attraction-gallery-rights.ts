/**
 * These are exact, independently verified Commons file descriptions, not
 * generic topic-based image grants. Keep each license paired with its source.
 */
const galleryRights = {
  "https://commons.wikimedia.org/wiki/File:SoCo.jpg": {"creator":"Justin Jensen","license":"https://creativecommons.org/licenses/by/2.0/","licenseLabel":"CC BY 2.0"},
  "https://commons.wikimedia.org/wiki/File:The_Parker_Cabin_at_Log_Cabin_Village,_a_house_museum_consisting_of_saved_rural_cabins_moved_to_a_central_site_in_Fort_Worth,_Texas_LCCN2015630835.tif": {"creator":"Carol M. Highsmith","license":"https://creativecommons.org/publicdomain/mark/1.0/","licenseLabel":"Public domain"},
  "https://commons.wikimedia.org/wiki/File:El_Paso_Scenic_Drive.jpg": {"creator":"Lechhansl","license":"https://creativecommons.org/licenses/by-sa/3.0/","licenseLabel":"CC BY-SA 3.0"},
  "https://commons.wikimedia.org/wiki/File:2019-10-18_Market_Square_(San_Antonio).jpg": {"creator":"H. Michael Karshis","license":"https://creativecommons.org/licenses/by/2.0/","licenseLabel":"CC BY 2.0"},
  "https://commons.wikimedia.org/wiki/File:Dallas_Skyline_with_Arts_District_at_night.jpg": {"creator":"Gattacal","license":"https://creativecommons.org/licenses/by-sa/4.0/","licenseLabel":"CC BY-SA 4.0"},
  "https://commons.wikimedia.org/wiki/File:Market_Square_Park_Houston.jpg": {"creator":"Ymblanter","license":"https://creativecommons.org/licenses/by-sa/3.0/","licenseLabel":"CC BY-SA 3.0"},
  "https://commons.wikimedia.org/wiki/File:CongressAveBridge-Jun2010.JPG": { creator: "LoneStarMike", license: "https://creativecommons.org/licenses/by-sa/3.0/", licenseLabel: "CC BY-SA 3.0" },
  "https://commons.wikimedia.org/wiki/File:Texas_governors_mansion.jpg": { creator: "Larry D. Moore", license: "https://creativecommons.org/licenses/by/4.0/", licenseLabel: "CC BY 4.0" },
  "https://commons.wikimedia.org/wiki/File:Driskill_Hotel_Exterior.jpg": { creator: "Kenneth C. Zirkel", license: "https://creativecommons.org/licenses/by-sa/3.0/", licenseLabel: "CC BY-SA 3.0" },
  "https://commons.wikimedia.org/wiki/File:Mount_Bonnell,_Austin,_Texas_Historical_Marker_(8465061347).jpg": {
    creator: "Nicolas Henderson", license: "https://creativecommons.org/licenses/by/2.0/", licenseLabel: "CC BY 2.0",
  },
  "https://commons.wikimedia.org/wiki/File:Bridge_to_the_Falls.jpg": {
    creator: "Corey Leopold", license: "https://creativecommons.org/licenses/by/2.0/", licenseLabel: "CC BY 2.0",
  },
  "https://commons.wikimedia.org/wiki/File:Fort_Worth_Water_Gardens_June_2016_2_(Quiet_Pool).jpg": {
    creator: "Michael Barera", license: "https://creativecommons.org/licenses/by-sa/4.0/", licenseLabel: "CC BY-SA 4.0",
  },
  "https://commons.wikimedia.org/wiki/File:Fort_Worth_Water_Gardens_June_2016_4_(Aerated_Pool).jpg": {
    creator: "Michael Barera", license: "https://creativecommons.org/licenses/by-sa/4.0/", licenseLabel: "CC BY-SA 4.0",
  },
} as const;

export function verifiedReviewedAttractionGalleryRights(sourceUrl: string) {
  return galleryRights[sourceUrl as keyof typeof galleryRights] ?? null;
}
