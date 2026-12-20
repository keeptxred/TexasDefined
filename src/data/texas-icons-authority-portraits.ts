import type { CassMusicPortrait } from "./texas-icons-cass-photography";

// Identity, archive provenance, displayed thumbnail dimensions and rights record checked
// 2026-12-17. Use the cited Commons file as displayed; no local manipulation.
// The two federal-work files served locally are unaltered, byte-for-byte copies
// of the 500px preview from the credited Commons file page (verified JPEGs).
const PUBLIC_DOMAIN = "https://creativecommons.org/publicdomain/mark/1.0/";
export const authorityPortraits: Readonly<Record<string, CassMusicPortrait>> = {
  "rick-perry": {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Rick_Perry_official_portrait.jpg?width=960",
    width: 960, height: 1242,
    alt: "Official portrait of Rick Perry as United States secretary of energy, 2017",
    caption: "Rick Perry in his federal Cabinet role in 2017, after his Texas governorship.",
    credit: "Ken Shipp / U.S. Department of Energy",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Rick_Perry_official_portrait.jpg",
    license: "U.S. public domain (federal government work)",
    licenseUrl: PUBLIC_DOMAIN,
  },
  "lyndon-b-johnson": {
    src: "https://texasdefined.com/images/editorial/texas-icons/lyndon-b-johnson-1964.jpg",
    width: 500, height: 734,
    alt: "Official White House portrait of President Lyndon B. Johnson in June 1964",
    caption: "Johnson’s June 1964 White House portrait, during his presidency.",
    credit: "Executive Office of the President / Library of Congress",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Lyndon_B._Johnson_-_Official_White_House_Portrait.jpg",
    license: "U.S. public domain (federal government work)",
    licenseUrl: PUBLIC_DOMAIN,
  },
  "adina-de-zavala": {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Adina_Emilia_De_Zavala%2C_1910.jpg?width=960",
    width: 960, height: 1420,
    alt: "Formal photograph of Alamo preservationist Adina Emilia De Zavala from 1910",
    caption: "De Zavala in a historical portrait dated 1910.",
    credit: "Unknown photographer, 1910 · historical archive via Wikimedia Commons",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Adina_Emilia_De_Zavala,_1910.jpg",
    license: "U.S. public domain (pre-1931 publication)",
    licenseUrl: PUBLIC_DOMAIN,
  },
  "david-robinson": {
    src: "https://texasdefined.com/images/editorial/texas-icons/david-robinson-1986.jpg",
    width: 500, height: 666,
    alt: "U.S. Naval Academy midshipman David Robinson posing for a Navy photograph in October 1986",
    caption: "Robinson photographed in 1986 during his Naval Academy years, before joining the Spurs. Archival crop from the linked source.",
    credit: "Jeff Hilton / U.S. Navy, via National Archives",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Midshipman_David_Robinson_in_1986_(cropped).jpg",
    license: "U.S. public domain (federal government work)",
    licenseUrl: PUBLIC_DOMAIN,
  },
  "babe-didrikson-zaharias": {
    src: "https://commons.wikimedia.org/wiki/Special:FilePath/Babe_Didrikson_Zaharias_1945.jpg?width=960",
    width: 960, height: 1237,
    alt: "Historical photograph of golfer Babe Didrikson Zaharias in 1945",
    caption: "Zaharias in a 1945 photograph published in the Los Angeles Daily News, during her golf career.",
    credit: "Unknown photographer / Los Angeles Daily News, 1945",
    sourcePage: "https://commons.wikimedia.org/wiki/File:Babe_Didrikson_Zaharias_1945.jpg",
    license: "U.S. public domain (published without copyright notice)",
    licenseUrl: PUBLIC_DOMAIN,
  },
};
