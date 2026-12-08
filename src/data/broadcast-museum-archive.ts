import type { Destination } from "./types";

type ArchiveItem = NonNullable<Destination["gallery"]>[number];
type ArchiveRights = { license: string; licenseLabel: string; creator?: { "@type": "Person"; name: string }; catalog?: string };

// Individually reviewed Commons file and matching original source. Contextual images,
// never represented as photographs of the museum's visitor galleries.
const records = [
  {
    "file": "OriginalKBTVandWFAAstationsite.jpg",
    "width": 1280,
    "height": 903,
    "alt": "Original KBTV and WFAA studio and office building in Dallas, photographed in June 2017",
    "credit": "Txstateends · June 2, 2017 · CC BY-SA 4.0 · Wikimedia Commons · resized for web",
    "caption": "The Dallas building that originally housed KBTV, later WFAA, photographed in 2017. The original station purchased the Telecruiser now preserved in Kilgore. This is the historic station site, not the Texas Broadcast Museum.",
    "license": "https://creativecommons.org/licenses/by-sa/4.0/",
    "licenseLabel": "CC BY-SA 4.0",
    "creator": "Txstateends"
  },
  {
    "file": "Thomas_Edison,_full-length_portrait,_seated,_facing_front,_with_phonograph_LCCN89714876.jpg",
    "width": 960,
    "height": 1273,
    "alt": "Historical portrait of Thomas Edison seated beside his early phonograph around 1878",
    "credit": "Photographer unidentified · circa 1878 · Library of Congress, LC-USZ62-98128 · U.S. public domain; no known publication restrictions · Wikimedia Commons · resized for web",
    "caption": "Thomas Edison with an early phonograph, circa 1878. The photograph illustrates mechanical sound recording history; neither the machine nor the setting is identified as a Kilgore museum exhibit.",
    "license": "https://creativecommons.org/publicdomain/mark/1.0/",
    "licenseLabel": "Public domain mark",
    "catalog": "https://www.loc.gov/item/89714876/"
  },
  {
    "file": "Edison's_phonograph,_Experimental_Dept.,_Orange,_N.J_LCCN2003665156.jpg",
    "width": 960,
    "height": 620,
    "alt": "1892 photograph of Edison phonograph equipment at the experimental department in Orange, New Jersey",
    "credit": "W. K. Dickson (1892 copyright claimant) · September 24, 1892 · Library of Congress, LC-USZ62-15292 · U.S. public domain · Wikimedia Commons · resized for web",
    "caption": "Edison's phonograph in his experimental department at Orange, New Jersey, September 24, 1892. This historical photograph gives context to the museum’s recording machines; it does not depict a verified item in the Kilgore collection.",
    "license": "https://creativecommons.org/publicdomain/mark/1.0/",
    "licenseLabel": "Public domain mark",
    "catalog": "https://www.loc.gov/item/2003665156/"
  },
  {
    "file": "Kilgore_May_2016_13_(Main_Street).jpg",
    "width": 1280,
    "height": 853,
    "alt": "Historic downtown Kilgore storefronts along Main Street photographed May 28, 2016",
    "credit": "Michael Barera · May 28, 2016 · CC BY-SA 4.0 · Wikimedia Commons · resized for web",
    "caption": "Downtown Kilgore’s Main Street on May 28, 2016, before the broadcast museum's September opening. This is a surrounding streetscape, not an identified photograph of the museum entrance or its current buildings.",
    "license": "https://creativecommons.org/licenses/by-sa/4.0/",
    "licenseLabel": "CC BY-SA 4.0",
    "creator": "Michael Barera"
  }
] as const;

const recordsWithAssets = records.map((record) => ({
  item: {
    image: {
      src: `https://commons.wikimedia.org/wiki/Special:Redirect/file/${encodeURIComponent(record.file)}?width=${record.width}`,
      alt: record.alt, width: record.width, height: record.height, credit: record.credit,
    },
    caption: record.caption,
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(record.file)}`,
  } satisfies ArchiveItem,
  rights: {
    license: record.license,
    licenseLabel: record.licenseLabel,
    ...("creator" in record ? { creator: { "@type": "Person" as const, name: record.creator } } : {}),
    ...("catalog" in record ? { catalog: record.catalog } : {}),
  } satisfies ArchiveRights,
}));

export const additionalBroadcastArchiveImages: ArchiveItem[] = recordsWithAssets.map(({ item }) => item);

export function reviewedBroadcastArchiveRights(item: ArchiveItem): ArchiveRights | undefined {
  return recordsWithAssets.find((record) =>
    record.item.sourceUrl === item.sourceUrl &&
    record.item.image.src === item.image.src &&
    record.item.image.credit === item.image.credit
  )?.rights;
}
