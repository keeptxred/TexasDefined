/** Rights data is pinned to the *exact* source image, never inferred from a topic or publisher.
 * All five CC BY-SA photographs have individual Wikimedia Commons file records.
 * The Ray Roberts local image is the USACE public-domain work documented in
 * src/data/fishing/lake-photo-governance.ts and on its Wikimedia file page.
 */
const COMMONS_CC_BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";
const commonsRights = [
  { file: "Celina_High_School,_Friday_Night_Football.jpg", creator: "Heidi Knapp" },
  { file: "Bart_Coan_Field_from_west.jpg", creator: "Fortguy" },
  { file: "Panna_Maria_(1_of_1).jpg", creator: "Renelibrary" },
  { file: "Houston_texas_usa_skyline.jpg", creator: "Leeannoneal" },
  { file: "South_Padre_Island_beach_panorama.jpg", creator: "Spheroidite" },
] as const;

const REVIEWED_ATTRACTION_IMAGE_RIGHTS = [
  {"file":"South_Congress_Avenue_-_Austin_(36426710105).jpg","creator":"formulanone","license":"https://creativecommons.org/licenses/by-sa/2.0/","copyrightNotice":"© formulanone"},
  {"file":"The_Shaw_cabin_and_gristmill_at_Log_Cabin_Village,_a_living-history_museum_complex_in_Fort_Worth,_Texas,_owned_and_operated_by_the_City_of_Fort_Worth_LCCN2015630832.tif","creator":"Carol M. Highsmith","license":"https://creativecommons.org/publicdomain/mark/1.0/","copyrightNotice":"Public domain — Carol M. Highsmith Archive, Library of Congress"},
  {"file":"El_Paso_Scenic_Drive_Overlook.jpg","creator":"Nick Amoscato","license":"https://creativecommons.org/licenses/by/2.0/","copyrightNotice":"© Nick Amoscato"},
  {"file":"San_Antonio's_Historic_Market_Square_in_2024.jpg","creator":"Jumpy542","license":"https://creativecommons.org/publicdomain/zero/1.0/","copyrightNotice":"CC0 1.0 dedication by Jumpy542"},
  {"file":"Dallas_Skyline_with_Arts_District.jpg","creator":"Gattacal","license":"https://creativecommons.org/licenses/by-sa/4.0/","copyrightNotice":"© Gattacal"},
  {"file":"Market_Square_Park.jpg","creator":"Brian Reading","license":"https://creativecommons.org/licenses/by-sa/3.0/","copyrightNotice":"© Brian Reading"},
  { file: "Retail_Stores_San_Augustine_(1_of_1).jpg", creator: "Renelibrary", license: "https://creativecommons.org/licenses/by-sa/4.0/", copyrightNotice: "© Renelibrary, July 2019" },
  { file: "Mission_Nuestra_Senora_de_los_Dolores_de_los_Ais_Site_(1_of_1).jpg", creator: "Renelibrary", license: "https://creativecommons.org/licenses/by-sa/4.0/", copyrightNotice: "© Renelibrary, February 2016" },
  { file: "San_augustine_county_tx_courthouse_2015.jpg", creator: "Larry D. Moore", license: "https://creativecommons.org/licenses/by/4.0/", copyrightNotice: "© 2015 Larry D. Moore" },
  { file: "Nacogdoches downtown.jpg", creator: "Chris Litherland (Photolitherland)", license: "https://creativecommons.org/licenses/by/3.0/", copyrightNotice: "© Chris Litherland, March 2009" },
  { file: "Red_River_Valley_Museum,_Vernon,_TX_Picture_2202.jpg", creator: "Billy Hathorn", license: "https://creativecommons.org/licenses/by-sa/3.0/", copyrightNotice: "© Billy Hathorn" },
  { file: "Downtown_Vernon,_TX_Picture_2209.jpg", creator: "Billy Hathorn", license: "https://creativecommons.org/licenses/by-sa/3.0/", copyrightNotice: "© Billy Hathorn, July 2008" },
  { file: "Congress_Avenue_Bats.jpg", creator: "Jerry Stratton (Capvideo)", license: "https://creativecommons.org/licenses/by-sa/4.0/", copyrightNotice: "© Jerry Stratton (Capvideo)" },
  { file: "Texas_Governors_Mansion_Highsmith.jpg", creator: "Carol M. Highsmith", license: "https://commons.wikimedia.org/wiki/File:Texas_Governors_Mansion_Highsmith.jpg#Licensing", copyrightNotice: "Public domain dedication; Library of Congress, Carol M. Highsmith Archive" },
  { file: "Driskill_Hotel_(54986346667).jpg", creator: "ajay_suresh", license: "https://creativecommons.org/licenses/by/4.0/", copyrightNotice: "© ajay_suresh" },
  { file: "Mount_Bonnell_2008.jpg", creator: "Leaflet", license: "https://commons.wikimedia.org/wiki/File:Mount_Bonnell_2008.jpg#Licensing", copyrightNotice: "Public domain dedication by Leaflet; no copyright claim" },
  { file: "Locomotive_125_Texas_State_Railroad_2024.jpg", creator: "Larry D. Moore", license: "https://creativecommons.org/licenses/by/4.0/", copyrightNotice: "© 2024 Larry D. Moore" },
  { file: "Southern_Pine_Lumber_Co._No._28_at_Rusk_station_on_the_Texas_State_Rail_Road_-_October_2004.jpg", creator: "gnomonic", license: "https://creativecommons.org/licenses/by/2.0/", copyrightNotice: "© gnomonic" },
  { file: "San_Antonio_Japanese_Tea_Garden_2022.jpg", creator: "Jouaienttoi", license: "https://creativecommons.org/licenses/by-sa/4.0/", copyrightNotice: "© Jouaienttoi" },
  { file: "Fort_Worth_Water_Gardens_01.jpg", creator: "Farragutful", license: "https://creativecommons.org/licenses/by-sa/4.0/", copyrightNotice: "© Farragutful" },
  { file: "Houston_Botanic_Garden.jpg", creator: "WhisperToMe", license: "https://creativecommons.org/publicdomain/zero/1.0/", copyrightNotice: "CC0 1.0 public-domain dedication by WhisperToMe; no copyright claim" },
] as const;

/** Rights are licensed per exact Commons file, never by attraction slug or image search. */
function reviewedAttractionImageRights(src: string) {
  let candidate = src;
  for (let depth = 0; depth < 4; depth += 1) {
    let parsed: URL;
    try { parsed = new URL(candidate, "https://texasdefined.com"); }
    catch { return null; }
    if (parsed.origin === "https://texasdefined.com" && parsed.pathname === "/images/heritage-center-cherokee-county-rusk-station-2004.jpg") {
      candidate = "https://commons.wikimedia.org/wiki/Special:Redirect/file/Southern_Pine_Lumber_Co._No._28_at_Rusk_station_on_the_Texas_State_Rail_Road_-_October_2004.jpg";
      continue;
    }
    // The Vernon museum uses its verified original upload URL, not the Commons
    // Special:Redirect endpoint. Exact origin and hashed path prevent unrelated
    // files from inheriting this photographer's license.
    if (parsed.origin === "https://upload.wikimedia.org" && parsed.pathname.replace(/%2c/gi, ",") === "/wikipedia/commons/5/55/Red_River_Valley_Museum,_Vernon,_TX_Picture_2202.jpg") {
      candidate = "https://commons.wikimedia.org/wiki/Special:Redirect/file/Red_River_Valley_Museum,_Vernon,_TX_Picture_2202.jpg";
      continue;
    }
    if (parsed.origin === "https://upload.wikimedia.org" && parsed.pathname.replace(/%2c/gi, ",") === "/wikipedia/commons/b/ba/Downtown_Vernon,_TX_Picture_2209.jpg") {
      candidate = "https://commons.wikimedia.org/wiki/Special:Redirect/file/Downtown_Vernon,_TX_Picture_2209.jpg";
      continue;
    }
    if (parsed.hostname === "commons.wikimedia.org") {
      const prefix = "/wiki/Special:Redirect/file/";
      // Malformed unrelated Commons URLs must not crash SSR or receive photo rights.
      let decodedPath: string;
      try { decodedPath = decodeURIComponent(parsed.pathname); }
      catch { return null; }
      const name = decodedPath.startsWith(prefix)
        ? decodedPath.slice(prefix.length) : "";
      const verified = REVIEWED_ATTRACTION_IMAGE_RIGHTS.find((image) => image.file === name);
      return verified ? {
        license: verified.license,
        creator: { "@type": "Person" as const, name: verified.creator },
        copyrightNotice: verified.copyrightNotice,
        acquireLicensePage: "https://commons.wikimedia.org/wiki/File:" + verified.file,
      } : null;
    }
    if (parsed.hostname !== "texasdefined.com" || !/^\/(?:media\/)?remote$/.test(parsed.pathname)) return null;
    const nested = parsed.searchParams.get("url");
    if (!nested) return null;
    candidate = nested;
  }
  return null;
}

function decodedImageSource(src: string): string {
  // The delivery proxy /remote?url=... and Wikimedia redirects may encode
  // filenames once or twice (%252C, %2528, etc). Decode without inventing a URL.
  let value = src;
  for (let i = 0; i < 3; i += 1) {
    try {
      const next = decodeURIComponent(value);
      if (next === value) break;
      value = next;
    } catch {
      break;
    }
  }
  return value;
}

// Cisco's published 2015 thumbnail has an individual Commons licence record.
const CISCO_HERO_SOURCE = "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Downtown_Cisco_1.jpg/1280px-Downtown_Cisco_1.jpg";
function ciscoImageRights(src: string) {
  if (!src.includes("Downtown_Cisco_1.jpg")) return null;
  let candidate = src;
  for (let depth = 0; depth < 4; depth += 1) {
    if (candidate === CISCO_HERO_SOURCE) return {
      license: COMMONS_CC_BY_SA_4,
      creator: { "@type": "Person" as const, name: "Renelibrary" },
      acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Downtown_Cisco_1.jpg",
      copyrightNotice: "© Renelibrary",
    } as const;
    let parsed: URL;
    try { parsed = new URL(candidate, "https://texasdefined.com"); }
    catch { return null; }
    if (parsed.origin !== "https://texasdefined.com" || parsed.username || parsed.password
      || !/^\/(?:media\/)?remote$/.test(parsed.pathname)) return null;
    const nested = parsed.searchParams.getAll("url");
    if (nested.length !== 1) return null;
    candidate = nested[0];
  }
  return null;
}

/** Wikimedia attribution for historically verified seasonal photos and Guadalupe River. */
export const imageRightsFor = (src: string) => {
  const ciscoRights = ciscoImageRights(src);
  if (ciscoRights) return ciscoRights;
  const reviewedRights = reviewedAttractionImageRights(src);
  if (reviewedRights) return reviewedRights;
  const source = decodedImageSource(src);
  if (source === "/images/vernon-county-jail-sanborn-1920.webp" || source === "https://texasdefined.com/images/vernon-county-jail-sanborn-1920.webp") {
    return {
      license: "https://creativecommons.org/publicdomain/mark/1.0/",
      creator: { "@type": "Organization", name: "Sanborn Map Company" },
      acquireLicensePage: "https://www.loc.gov/resource/g4034vm.g4034vm_g088001920/?sp=4",
      copyrightNotice: "Public domain; Library of Congress, Geography and Map Division, Sanborn Maps Collection; cropped excerpt of June 1920 sheet 4",
    } as const;
  }
  if (source === "/images/wilbarger-doans-adobe-2016.webp" || source === "https://texasdefined.com/images/wilbarger-doans-adobe-2016.webp") {
    return {
      license: "https://creativecommons.org/licenses/by-sa/4.0/",
      creator: { "@type": "Person", name: "Robert Mustell" },
      acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Doan%27s_Adobe_House.jpg",
      copyrightNotice: "© Robert Mustell, June 4, 2016; resized and encoded as WebP",
    } as const;
  }

  // Exact first-party derivative of the June 25, 2010 source photograph. No
  // other courthouse or similarly named image inherits this rights record.
  const vanZandtCourthousePath = "/images/van-zandt-county-courthouse-2010.webp";
  if (source === vanZandtCourthousePath || source === `https://texasdefined.com${vanZandtCourthousePath}`) {
    return {
      license: "https://creativecommons.org/licenses/by/4.0/",
      creator: { "@type": "Person", name: "Larry D. Moore" },
      acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Vanzandt_courthouse_2010.jpg",
      copyrightNotice: "© 2010 Larry D. Moore; resized and encoded as WebP",
    } as const;
  }
  // Do not reuse Commons ownership or rights for an unrelated similarly named
  // local image. Both the source host and original Commons filename must match.
  if (/\b(?:upload|thumb|commons)\.wikimedia\.org\b/i.test(source)) {
    const photoRights = commonsRights.find(({ file }) => source.includes(file));
    if (photoRights) {
      return {
        license: COMMONS_CC_BY_SA_4,
        creator: { "@type": "Person", name: photoRights.creator },
        acquireLicensePage: `https://commons.wikimedia.org/wiki/File:${photoRights.file}`,
        copyrightNotice: `© ${photoRights.creator}`,
      } as const;
    }
  }

  // Exact, source-authenticated Commons photo used on the Blue Bell history article.
  // Its 2008 copyright, photographer, and CC BY 4.0 license are verified on
  // https://commons.wikimedia.org/wiki/File:Modern_Blue_Bell_Creameries_factory_located_in_Brenham,_Texas.jpg
  // A new image must never inherit this photograph's rights from an article slug.
  const blueBellFile = "Modern_Blue_Bell_Creameries_factory_located_in_Brenham,_Texas.jpg";
  let original = source;
  for (let i = 0; i < 3; i += 1) {
    let parsed: URL;
    try { parsed = new URL(original, "https://texasdefined.com"); }
    catch { break; }
    if (parsed.hostname === "commons.wikimedia.org") {
      // Malformed percent escapes in an unrelated image URL must not crash SSR.
      let decodedPath: string;
      try { decodedPath = decodeURIComponent(parsed.pathname); }
      catch { break; }
      // Original 1836 map by Edmund Francis Lee, preserved by UTA Libraries.
      // Its individual Commons record marks the historical work public domain;
      // the archival institution is a source, not a private copyright holder.
      if (decodedPath === "/wiki/Special:Redirect/file/Lee_Map_of_Texas_1836_UTA.jpg") {
        return {
          license: "https://creativecommons.org/publicdomain/mark/1.0/",
          creator: { "@type": "Person", name: "Edmund Francis Lee" },
          copyrightNotice: "Public domain — 1836 map by Edmund Francis Lee; no copyright claim",
          acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Lee_Map_of_Texas_1836_UTA.jpg",
        } as const;
      }
      // Each of these files has its own Wikimedia Commons file page confirming
      // photographer and license; matching is by exact decoded Commons path.
      // No other Michael Barera or Larry D. Moore image inherits these rights.
      const verified = [
        {
          file: "State_Fair_of_Texas_September_2019_13_(Big_Tex).jpg",
          creator: "Michael Barera",
          license: "https://creativecommons.org/licenses/by-sa/4.0/",
          copyright: "© Michael Barera",
        },
        {
          file: "Magoffin_home_2009.jpg",
          creator: "Larry D. Moore",
          license: "https://creativecommons.org/licenses/by/4.0/",
          copyright: "© 2009 Larry D. Moore",
        },
        {
          file: "Fredericksburg July 2017 5 (Marktplatz).jpg",
          creator: "Michael Barera",
          license: "https://creativecommons.org/licenses/by-sa/4.0/",
          copyright: "© Michael Barera",
        },
      ] as const;
      const matched = verified.find(({ file }) =>
        decodedPath === `/wiki/Special:Redirect/file/${file}`);
      if (matched) {
        return {
          license: matched.license,
          creator: { "@type": "Person", name: matched.creator },
          copyrightNotice: matched.copyright,
          acquireLicensePage: `https://commons.wikimedia.org/wiki/File:${matched.file.replaceAll(" ", "_")}`,
        } as const;
      }
      // The Ocho Restaurant cafe-table photograph is individually attributed
      // to Nan Palmero with CC BY 2.0 at its original Flickr record.
      // Independent 2024 reuse identifies the exact photo, source Flickr ID
      // 15877517800 and license: https://www.oeglobal.org/event/two-conferences-cafe/
      // Do not infer rights from other photos in the same Flickr stream.
      const ochoFile = "Cafe_Table_at_Ocho_Restaurant,_San_Antonio,_Texas_(2014-12-10_16.51.3_by_Nan_Palmero).jpg";
      if (decodedPath === `/wiki/Special:Redirect/file/${ochoFile}`) {
        return {
          license: "https://creativecommons.org/licenses/by/2.0/",
          creator: { "@type": "Person", name: "Nan Palmero" },
          copyrightNotice: "© Nan Palmero",
          acquireLicensePage: `https://commons.wikimedia.org/wiki/File:${ochoFile}`,
        } as const;
      }
      // The precise Britten USA photograph used on the unusual-businesses guide.
      // Commons File:Britten_USA.jpg credits Dustin Moore, Flickr-confirmed
      // CC BY 2.0 (https://commons.wikimedia.org/wiki/File:Britten_USA.jpg).
      // Never attach these rights to other photos, even from the same creator.
      if (decodedPath === "/wiki/Special:Redirect/file/Britten USA.jpg") {
        return {
          license: "https://creativecommons.org/licenses/by/2.0/",
          creator: { "@type": "Person", name: "Dustin Moore" },
          copyrightNotice: "© Dustin Moore",
          acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Britten_USA.jpg",
        } as const;
      }
      if (parsed.pathname === `/wiki/Special:Redirect/file/${blueBellFile}`) {
        return {
          license: "https://creativecommons.org/licenses/by/4.0/",
          creator: { "@type": "Person", name: "Larry D. Moore" },
          copyrightNotice: "© 2008 Larry D. Moore",
          acquireLicensePage: `https://commons.wikimedia.org/wiki/File:${blueBellFile}`,
        } as const;
      }
      break;
    }
    if (parsed.hostname !== "texasdefined.com" || !/^\/(?:media\/)?remote$/.test(parsed.pathname)) break;
    const nested = parsed.searchParams.get("url");
    if (!nested) break;
    original = nested;
  }

  // The image is a federal work in the public domain, not a Texas Defined
  // copyrighted photograph. The copyrightNotice accurately states this status.
  // Source record: https://commons.wikimedia.org/wiki/File:USACE_Ray_Roberts_Lake_and_Dam.jpg
  const rayRobertsPath = "/images/explore/lakes-rivers/ray-roberts-lake-isle-du-bois-unit.jpg";
  if (source === rayRobertsPath || source === `https://texasdefined.com${rayRobertsPath}`) {
    const filePage = "https://commons.wikimedia.org/wiki/File:USACE_Ray_Roberts_Lake_and_Dam.jpg";
    return {
      license: filePage,
      creator: { "@type": "Organization", name: "U.S. Army Corps of Engineers" },
      acquireLicensePage: filePage,
      copyrightNotice: "Public domain — official U.S. Army Corps of Engineers federal government work; no copyright claim",
    } as const;
  }

  const photo = src.includes("29567585500") ? 1
    : src.includes("Daingerfield_sp_reflection") ? 2
    : src.endsWith("guadalupe-river-state-park.jpg") ? 3 : 0;
  if (!photo) return null;
  const name = photo === 1 ? "G. Lamar" : "Larry D. Moore";
  // Article images may be proxied as /remote?url=... after hydration.
  // Resolve the original Commons file identity, never a proxy path or query.
  const filename = photo === 1
    ? "The_Lost_Maples_State_Park_-_Fall_Colors_in_Texas_(29567585500).jpg"
    : photo === 2
      ? "Daingerfield_sp_reflection.jpg"
      : "Guadalupe_river_state_park_bluff.jpg";
  return {
    license: `https://creativecommons.org/licenses/by/${photo === 1 ? 2 : 4}.0/`,
    creator: { "@type": "Person", name },
    acquireLicensePage: `https://commons.wikimedia.org/wiki/File:${filename}`,
    copyrightNotice: `© ${photo === 1 ? 2012 : photo === 2 ? 2014 : 2009} ${name}`,
  } as const;
};
