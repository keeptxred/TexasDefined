import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import test from "node:test";
import { imageRightsFor } from "./image-rights.ts";
import { movingHubHero } from "./moving-hub-hero.ts";
import { verifiedLocalParkCredit } from "./verified-local-state-park-photo-credits.ts";
import { stateParkHeroMap } from "./state-park-hero-map.ts";

// Photo identity, copyright and reuse terms checked against the *individual*
// Commons file pages. The URLs below are the published hero asset addresses,
// not arbitrary photos of the same locations.
const CC_BY_SA_4 = "https://creativecommons.org/licenses/by-sa/4.0/";
const photos = [
  {
    page: "texas-high-school-football-playoffs-explained",
    src: "https://upload.wikimedia.org/wikipedia/commons/8/8f/Celina_High_School%2C_Friday_Night_Football.jpg",
    file: "Celina_High_School,_Friday_Night_Football.jpg",
    creator: "Heidi Knapp",
    fixture: "src/data/fixtures/texas-high-school-football-playoffs.ts",
  },
  {
    page: "texas-six-man-football-rules-explained",
    src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/Bart_Coan_Field_from_west.jpg?width=1600",
    file: "Bart_Coan_Field_from_west.jpg",
    creator: "Fortguy",
    fixture: "src/data/fixtures/texas-six-man-football-explained.ts",
  },
  {
    page: "texas-cultural-regions-explained",
    src: "https://upload.wikimedia.org/wikipedia/commons/f/f8/Panna_Maria_%281_of_1%29.jpg",
    file: "Panna_Maria_(1_of_1).jpg",
    creator: "Renelibrary",
    fixture: "src/data/fixtures/texas-cultural-regions-explained.ts",
  },
  {
    page: "texas-major-cities-regional-differences",
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Houston_texas_usa_skyline.jpg/1280px-Houston_texas_usa_skyline.jpg",
    file: "Houston_texas_usa_skyline.jpg",
    creator: "Leeannoneal",
    fixture: "src/data/fixtures/texas-life-split-source.ts",
  },
  {
    page: "south-padre-island",
    src: "https://commons.wikimedia.org/wiki/Special:Redirect/file/South_Padre_Island_beach_panorama.jpg?width=1600",
    file: "South_Padre_Island_beach_panorama.jpg",
    creator: "Spheroidite",
    fixture: "src/data/coastal-heritage-authority.ts",
  },
] as const;

test("Big Bend Ranch original Commons photo rights require exact local file, author and CC BY-SA 3.0", () => {
  const hero = stateParkHeroMap["big-bend-ranch-state-park"];
  assert.equal(hero.src, "/images/state-parks/big-bend-ranch-state-park.jpg");
  assert.equal(hero.width, 1600);
  assert.equal(hero.height, 960);
  const rights = verifiedLocalParkCredit(hero);
  assert.ok(rights);
  assert.equal(rights.author, "Jcllorca");
  assert.equal(rights.licenseUrl, "https://creativecommons.org/licenses/by-sa/3.0/");
  assert.equal(rights.fileUrl, "https://commons.wikimedia.org/wiki/File:Harvest_moon_in_Big_Bend_Ranch_State_Park.JPG");
  assert.equal(verifiedLocalParkCredit({ ...hero, src: "/images/other.jpg" }), null);
  assert.equal(verifiedLocalParkCredit({ ...hero, credit: "Unknown · CC BY-SA 3.0" }), null);
  assert.equal(verifiedLocalParkCredit({ ...hero, credit: "Jcllorca · all rights reserved" }), null);
  const route = readFileSync("src/routes/destination.$slug.tsx", "utf8");
  assert.ok(route.includes("verifiedLocalParkCredit(destination.hero)"));
  assert.ok(route.includes("...localParkImageRights"));
  assert.ok(route.includes("creator: { \"@type\": \"Person\" as const, name: verifiedParkPhoto.author }"));
  assert.ok(route.includes("acquireLicensePage: verifiedParkPhoto.fileUrl"));
});

test("five licensed Commons hero images emit creator, real ownership, license and acquisition page", () => {
  for (const photo of photos) {
    const rights = imageRightsFor(photo.src);
    assert.ok(rights, photo.page);
    assert.equal(rights.creator.name, photo.creator, photo.page);
    assert.equal(rights.creator["@type"], "Person", photo.page);
    assert.equal(rights.copyrightNotice, `© ${photo.creator}`, photo.page);
    assert.equal(rights.license, CC_BY_SA_4, photo.page);
    assert.equal(rights.acquireLicensePage, `https://commons.wikimedia.org/wiki/File:${photo.file}`, photo.page);
    const fixture = readFileSync(photo.fixture, "utf8");
    // Prevent replacing a photo without updating its verified attribution.
    assert.ok(fixture.includes(photo.creator), photo.fixture);
    assert.ok(fixture.includes(photo.file.split(",")[0].split("(")[0]), photo.fixture);
  }
});

test("delivered /remote proxy and nested percent encoding keep verified Commons provenance", () => {
  for (const photo of photos) {
    const proxied = "/remote?url=" + encodeURIComponent(photo.src);
    const twiceProxied = "/remote?url=" + encodeURIComponent(proxied);
    for (const src of [proxied, twiceProxied]) {
      assert.deepEqual(imageRightsFor(src), imageRightsFor(photo.src), photo.page);
    }
  }
});

test("Blue Bell factory photo uses verified 2008 photographer rights on exact Commons source only", () => {
  const file = "Modern_Blue_Bell_Creameries_factory_located_in_Brenham,_Texas.jpg";
  const src = `https://commons.wikimedia.org/wiki/Special:Redirect/file/${file}`;
  const expected = {
    license: "https://creativecommons.org/licenses/by/4.0/",
    creator: { "@type": "Person", name: "Larry D. Moore" },
    copyrightNotice: "© 2008 Larry D. Moore",
    acquireLicensePage: `https://commons.wikimedia.org/wiki/File:${file}`,
  };
  for (const candidate of [
    src,
    src + "?width=1600",
    "/media/remote?url=" + encodeURIComponent(src),
    "/remote?url=" + encodeURIComponent("/media/remote?url=" + encodeURIComponent(src)),
  ]) assert.deepEqual(imageRightsFor(candidate), expected, candidate);
  for (const candidate of [
    `https://example.com/wiki/Special:Redirect/file/${file}`,
    `https://commons.wikimedia.org/wiki/Special:Redirect/file/replaced-${file}`,
    `https://commons.wikimedia.org/wiki/File:${file}`,
    `/media/remote?url=${encodeURIComponent("https://example.com/" + file)}`,
  ]) assert.equal(imageRightsFor(candidate), null, candidate);
  const route = readFileSync("src/routes/article.$slug.tsx", "utf8");
  assert.ok(route.includes("Modern_Blue_Bell_Creameries_factory_located_in_Brenham"));
  assert.ok(route.includes("...(imageRights ?? {})"));
  const ledger = readFileSync("src/data/heritage-photo-license-links.ts", "utf8");
  assert.ok(ledger.includes("File:Modern_Blue_Bell_Creameries_factory_located_in_Brenham,_Texas.jpg"));
});

test("1836 Edmund Francis Lee map uses public-domain mark, not private copyright", () => {
  const file = "Lee_Map_of_Texas_1836_UTA.jpg";
  const src = "https://commons.wikimedia.org/wiki/Special:Redirect/file/" + file + "?width=1600";
  const expected = {
    license: "https://creativecommons.org/publicdomain/mark/1.0/",
    creator: { "@type": "Person", name: "Edmund Francis Lee" },
    copyrightNotice: "Public domain — 1836 map by Edmund Francis Lee; no copyright claim",
    acquireLicensePage: "https://commons.wikimedia.org/wiki/File:" + file,
  };
  for (const candidate of [src, "/remote?url=" + encodeURIComponent(src)]) {
    assert.deepEqual(imageRightsFor(candidate), expected, candidate);
  }
  assert.equal(imageRightsFor("https://example.com/wiki/Special:Redirect/file/" + file), null);
  assert.equal(imageRightsFor("https://commons.wikimedia.org/wiki/Special:Redirect/file/replaced-" + file), null);
  assert.ok(readFileSync("src/routes/article.$slug.tsx", "utf8").includes("Lee_Map_of_Texas_1836_UTA"));
});

test("Big Tex, Magoffin Home and Fredericksburg Marktplatz use exact source-verified rights", () => {
  const cases = [
    ["State_Fair_of_Texas_September_2019_13_(Big_Tex).jpg", "Michael Barera",
      "https://creativecommons.org/licenses/by-sa/4.0/", "© Michael Barera"],
    ["Magoffin_home_2009.jpg", "Larry D. Moore",
      "https://creativecommons.org/licenses/by/4.0/", "© 2009 Larry D. Moore"],
    ["Fredericksburg July 2017 5 (Marktplatz).jpg", "Michael Barera",
      "https://creativecommons.org/licenses/by-sa/4.0/", "© Michael Barera"],
  ];
  for (const [file, creator, license, copyrightNotice] of cases) {
    const src = "https://commons.wikimedia.org/wiki/Special:Redirect/file/" + encodeURIComponent(file);
    const expected = {
      license, creator: { "@type": "Person", name: creator },
      copyrightNotice,
      acquireLicensePage: "https://commons.wikimedia.org/wiki/File:" + file.replaceAll(" ", "_"),
    };
    for (const candidate of [
      src, "/remote?url=" + encodeURIComponent(src),
      "/media/remote?url=" + encodeURIComponent(src),
    ]) assert.deepEqual(imageRightsFor(candidate), expected, candidate);
    for (const candidate of [
      "https://example.com/wiki/Special:Redirect/file/" + encodeURIComponent(file),
      "https://commons.wikimedia.org/wiki/Special:Redirect/file/replaced-" + encodeURIComponent(file),
    ]) assert.equal(imageRightsFor(candidate), null, candidate);
  }
  const route = readFileSync("src/routes/article.$slug.tsx", "utf8");
  for (const marker of ["State_Fair_of_Texas_September_2019_13", "Magoffin_home_2009", "Fredericksburg(?:%2520|%20| )July"]) {
    assert.ok(route.includes(marker), marker);
  }
});

test("Ocho Restaurant cafe-table photo uses independently sourced Nan Palmero CC BY 2.0 rights", () => {
  const file = "Cafe_Table_at_Ocho_Restaurant,_San_Antonio,_Texas_(2014-12-10_16.51.3_by_Nan_Palmero).jpg";
  const source = "https://commons.wikimedia.org/wiki/Special:Redirect/file/" + file;
  const expected = {
    license: "https://creativecommons.org/licenses/by/2.0/",
    creator: { "@type": "Person", name: "Nan Palmero" },
    copyrightNotice: "© Nan Palmero",
    acquireLicensePage: "https://commons.wikimedia.org/wiki/File:" + file,
  };
  for (const candidate of [
    source,
    source + "?width=1600",
    "/remote?url=" + encodeURIComponent(source),
    "/media/remote?url=" + encodeURIComponent(source),
    "/remote?url=" + encodeURIComponent("/media/remote?url=" + encodeURIComponent(source)),
  ]) assert.deepEqual(imageRightsFor(candidate), expected, candidate);
  for (const candidate of [
    "https://example.com/wiki/Special:Redirect/file/" + file,
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/replaced-" + file,
    "https://commons.wikimedia.org/wiki/File:" + file,
    "/remote?url=" + encodeURIComponent("https://example.com/" + file),
  ]) assert.equal(imageRightsFor(candidate), null, candidate);
  const route = readFileSync("src/routes/article.$slug.tsx", "utf8");
  assert.ok(route.includes("Cafe_Table_at_Ocho_Restaurant"));
  assert.ok(route.includes("...(imageRights ?? {})"));
});

test("Britten USA hero photo uses exact Commons-verified Dustin Moore CC BY 2.0 provenance", () => {
  const source = "https://commons.wikimedia.org/wiki/Special:Redirect/file/Britten%20USA.jpg?width=1600";
  const expected = {
    license: "https://creativecommons.org/licenses/by/2.0/",
    creator: { "@type": "Person", name: "Dustin Moore" },
    copyrightNotice: "© Dustin Moore",
    acquireLicensePage: "https://commons.wikimedia.org/wiki/File:Britten_USA.jpg",
  };
  for (const candidate of [
    source,
    "/remote?url=" + encodeURIComponent(source),
    "/media/remote?url=" + encodeURIComponent(source),
    "/remote?url=" + encodeURIComponent("/media/remote?url=" + encodeURIComponent(source)),
  ]) assert.deepEqual(imageRightsFor(candidate), expected, candidate);
  for (const candidate of [
    "https://example.com/wiki/Special:Redirect/file/Britten%20USA.jpg",
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/replaced-Britten%20USA.jpg",
    "https://commons.wikimedia.org/wiki/File:Britten_USA.jpg",
    "/remote?url=" + encodeURIComponent("https://example.com/Britten%20USA.jpg"),
  ]) assert.equal(imageRightsFor(candidate), null, candidate);
  const route = readFileSync("src/routes/article.$slug.tsx", "utf8");
  assert.ok(route.includes("Britten(?:%2520|%20| )USA"),
    "The loader must recognize double-encoded Commons filenames in /media/remote");
  const doubleEncoded = "https://texasdefined.com/media/remote?url=" + encodeURIComponent(source);
  const loaderGate = /Britten(?:%2520|%20| )USA/;
  assert.ok(loaderGate.test(doubleEncoded), "The previously missed live source must load the exact-rights module");
  assert.deepEqual(imageRightsFor(doubleEncoded), expected);
  assert.ok(!loaderGate.test("https://commons.wikimedia.org/wiki/Special:Redirect/file/Unrelated.jpg"));
  assert.ok(route.includes("...(imageRights ?? {})"));
});

test("public-domain Army Corps image does not falsely claim a private copyright owner", () => {
  const path = "/images/explore/lakes-rivers/ray-roberts-lake-isle-du-bois-unit.jpg";
  for (const src of [path, `https://texasdefined.com${path}`]) {
    const rights = imageRightsFor(src);
    assert.ok(rights);
    assert.equal(rights.creator["@type"], "Organization");
    assert.equal(rights.creator.name, "U.S. Army Corps of Engineers");
    assert.match(rights.copyrightNotice, /public domain/i);
    assert.match(rights.copyrightNotice, /no copyright claim/i);
    assert.equal(rights.license, "https://commons.wikimedia.org/wiki/File:USACE_Ray_Roberts_Lake_and_Dam.jpg");
    assert.equal(rights.acquireLicensePage, rights.license);
  }
  const article = readFileSync("src/data/fixtures/texas-lakes-reservoirs-explained.ts", "utf8");
  const ledger = readFileSync("src/data/fishing/lake-photo-governance.ts", "utf8");
  assert.ok(article.includes(path));
  assert.ok(ledger.includes("USACE Ray Roberts Lake and Dam.jpg"));
  assert.ok(ledger.includes(path));
});

test("unrelated, replaced or spoofed photos never inherit another creator's rights", () => {
  for (const src of [
    "https://example.com/images/Celina_High_School,_Friday_Night_Football.jpg",
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/unverified-photo.jpg",
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/%E0%A4%A",
    "/images/explore/lakes-rivers/replacement.jpg",
    "/remote?url=https%3A%2F%2Fexample.com%2FCelina_High_School%2C_Friday_Night_Football.jpg",
    "",
  ]) assert.equal(imageRightsFor(src), null, src);
});

test("historically verified fall photos keep their existing rights", () => {
  const rights = imageRightsFor("https://upload.wikimedia.org/wikipedia/commons/Daingerfield_sp_reflection.jpg");
  assert.ok(rights);
  assert.equal(rights.creator.name, "Larry D. Moore");
  assert.equal(rights.license, "https://creativecommons.org/licenses/by/4.0/");
});

test("both SEO head routes attach the verified data to the published ImageObject", () => {
  const article = readFileSync("src/routes/article.$slug.tsx", "utf8");
  const destination = readFileSync("src/routes/destination.$slug.tsx", "utf8");
  assert.ok(article.includes("imageRightsFor(article.hero.src)"));
  assert.ok(article.includes("...(imageRights ?? {})"));
  assert.ok(article.includes("ray-roberts-lake-isle-du-bois-unit"));
  for (const photo of photos.slice(0, 4)) {
    assert.ok(article.includes(photo.file.split("_")[0]), photo.page);
  }
  assert.ok(article.includes("href={imageRights.acquireLicensePage}"),
    "Readers must receive the image's original source and reuse information");
  assert.ok(article.includes("href={imageRights.license}"),
    "Creative Commons licensing link must be visible next to attribution");
  assert.ok(destination.includes("imageRightsFor(destination.hero.src)"));
  assert.ok(destination.includes("...magoffinImageRights, ...moodyGardensImageRights"),
    "Existing one-off verified rights must not be removed");
});


test("three reviewed attraction heroes use exact-source verified Commons rights", () => {
  const verified = [
    ["san-antonio-japanese-tea-garden", "San_Antonio_Japanese_Tea_Garden_2022.jpg", "Jouaienttoi", "https://creativecommons.org/licenses/by-sa/4.0/"],
    ["fort-worth-water-gardens", "Fort_Worth_Water_Gardens_01.jpg", "Farragutful", "https://creativecommons.org/licenses/by-sa/4.0/"],
    ["houston-botanic-garden", "Houston_Botanic_Garden.jpg", "WhisperToMe", "https://creativecommons.org/publicdomain/zero/1.0/"],
  ];
  const route = readFileSync("src/routes/destination.$slug.tsx", "utf8");
  // Verify the real destination loader selects the source-specific rights
  // registry; testing imageRightsFor alone misses SSR ImageObject omissions.
  for (const token of ["San_Antonio_Japanese_Tea_Garden_2022", "Fort_Worth_Water_Gardens_01", "Houston_Botanic_Garden"]) {
    assert.ok(route.includes(token), "Destination loader excludes licensed hero " + token);
  }
  assert.ok(route.includes("...(imageRights ?? {})"), "ImageObject must spread exact-source verified rights");
  const records = readFileSync("src/data/reviewed-attraction-authorities.ts", "utf8");
  for (const [slug, file, photographer, license] of verified) {
    const source = "https://commons.wikimedia.org/wiki/Special:Redirect/file/" + file + "?width=1280";
    const expected = imageRightsFor(source);
    assert.ok(expected, slug);
    assert.equal(expected.creator.name, photographer);
    assert.equal(expected.license, license);
    assert.equal(expected.acquireLicensePage, "https://commons.wikimedia.org/wiki/File:" + file);
    assert.ok(records.includes('"slug": "' + slug + '"'));
    assert.ok(records.includes(file));
    assert.ok(records.includes(photographer));
    assert.ok(records.includes('"src": "' + source + '"'));
    assert.match(records, /"width": 1280,\s*"height": 960/);
    for (const candidate of [
      "/remote?url=" + encodeURIComponent(source),
      "/media/remote?url=" + encodeURIComponent(source),
      "/remote?url=" + encodeURIComponent("/media/remote?url=" + encodeURIComponent(source)),
    ]) assert.deepEqual(imageRightsFor(candidate), expected, slug);
    for (const unverified of [
      "https://example.com/wiki/Special:Redirect/file/" + file,
      "https://commons.wikimedia.org/wiki/Special:Redirect/file/unrelated-" + file,
      "https://commons.wikimedia.org/wiki/File:" + file,
      "/remote?url=" + encodeURIComponent("https://example.com/?filename=" + file),
    ]) assert.equal(imageRightsFor(unverified), null, unverified);
  }
  assert.match(imageRightsFor("https://commons.wikimedia.org/wiki/Special:Redirect/file/Houston_Botanic_Garden.jpg")?.copyrightNotice ?? "", /no copyright claim/);
});

test("Vernon exact original upload and archival map rights survive delivery and route schema", () => {
  const direct = "https://upload.wikimedia.org/wikipedia/commons/5/55/Red_River_Valley_Museum%2C_Vernon%2C_TX_Picture_2202.jpg";
  const expected = imageRightsFor("https://commons.wikimedia.org/wiki/Special:Redirect/file/Red_River_Valley_Museum,_Vernon,_TX_Picture_2202.jpg");
  assert.ok(expected);
  assert.equal(expected.creator.name, "Billy Hathorn");
  assert.equal(expected.license, "https://creativecommons.org/licenses/by-sa/3.0/");
  for (const candidate of [direct, direct.replaceAll("%2C", ","), "/media/remote?url=" + encodeURIComponent(direct)]) assert.deepEqual(imageRightsFor(candidate),expected);
  assert.equal(imageRightsFor(direct.replace("/5/55/","/9/99/")), null);
  assert.equal(imageRightsFor(direct.replace("upload.wikimedia.org","example.com")), null);
  assert.equal(imageRightsFor(direct.replace("2202.jpg","2203.jpg")), null);
  const map = imageRightsFor("/images/vernon-county-jail-sanborn-1920.webp");
  assert.equal(map?.creator["@"+"type"],"Organization");
  assert.equal(map?.license,"https://creativecommons.org/publicdomain/mark/1.0/");
  assert.ok(map?.copyrightNotice.includes("cropped excerpt"));
  assert.equal(imageRightsFor("/images/unrelated-vernon-county-jail-sanborn-1920.webp"),null);
  const route = readFileSync("src/routes/destination.$slug.tsx", "utf8");
  assert.ok(route.includes("vernon-county-jail-sanborn-1920[.]webp/.test(destination.hero.src)"));
  assert.ok(route.includes("...(imageRights ?? {})"));
});


test("Vernon and Wilbarger exact primary image sources have scoped machine-readable rights", () => {
  const city = "https://upload.wikimedia.org/wikipedia/commons/b/ba/Downtown_Vernon%2C_TX_Picture_2209.jpg";
  const rights = imageRightsFor(city);
  assert.equal(rights?.creator.name, "Billy Hathorn");
  assert.equal(rights?.license, "https://creativecommons.org/licenses/by-sa/3.0/");
  assert.equal(rights?.acquireLicensePage, "https://commons.wikimedia.org/wiki/File:Downtown_Vernon,_TX_Picture_2209.jpg");
  for (const invalid of [city.replace("/b/ba/", "/0/00/"), city.replace("2209.jpg", "2208.jpg"), city.replace("upload.wikimedia.org", "example.com")]) assert.equal(imageRightsFor(invalid), null);
  const county = imageRightsFor("/images/wilbarger-doans-adobe-2016.webp");
  assert.equal(county?.creator.name, "Robert Mustell");
  assert.equal(county?.license, "https://creativecommons.org/licenses/by-sa/4.0/");
  assert.equal(imageRightsFor("/images/unrelated-wilbarger-doans-adobe-2016.webp"), null);
  const route = readFileSync("src/routes/$kind.$slug.lazy.tsx", "utf8");
  assert.match(route, /entity.kind === 'city' && entity.slug === 'vernon'/);
  assert.match(route, /entity.kind === 'county' && entity.slug === 'wilbarger'/);
  assert.match(route, /contentUrl: verifiedEntityHeroUrl/);
  assert.match(route, /creditText: verifiedEntityHero.credit, \.\.\.verifiedEntityHeroRights/);
  assert.match(route, /\/county\/wilbarger#entity/);
});


test("moving hub uses the exact documented Highsmith public-domain road photo across visible and structured metadata", () => {
  const bytes = readFileSync(`public${movingHubHero.src}`);
  assert.equal(createHash("sha256").update(bytes).digest("hex"), "3f93ef121da693e29e2682dd8c0c0a011c272aec577821bb9e760cbb51c947c8");
  assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  assert.equal(bytes.toString("ascii", 12, 16), "VP8 ");
  assert.equal(bytes.readUInt16LE(26) & 0x3fff, movingHubHero.width);
  assert.equal(bytes.readUInt16LE(28) & 0x3fff, movingHubHero.height);
  assert.equal(movingHubHero.width, 1440);
  assert.equal(movingHubHero.height, 961);
  assert.equal(movingHubHero.source, "https://www.loc.gov/item/2014631666/");
  assert.equal(movingHubHero.rights.creator.name, "Carol M. Highsmith");
  assert.equal(movingHubHero.rights.isBasedOn, movingHubHero.source);
  assert.equal(movingHubHero.rights.license, "https://guides.loc.gov/p-and-p-rights-and-restrictions#482_high.html");
  assert.match(movingHubHero.rights.copyrightNotice, /Public domain/);
  assert.match(movingHubHero.rights.creditText, /LC-DIG-highsm-27466/);
  assert.match(movingHubHero.alt, /Texas Farm Road 1111.*Hudspeth County/);
  const route = readFileSync("src/routes/moving-to-texas.tsx", "utf8");
  const view = readFileSync("src/routes/moving-to-texas.lazy.tsx", "utf8");
  const seo = readFileSync("src/lib/seo.ts", "utf8");
  assert.match(route, /image: movingHubHero.src/);
  assert.match(route, /imageRights: movingHubHero.rights/);
  assert.match(route, /imageAlt: movingHubHero.alt/);
  assert.match(view, /image=\{movingHubHero\} heroCredit=/);
  assert.match(view, /href=\{movingHubHero.source\}/);
  assert.match(view, /href=\{movingHubHero.rights.license\}/);
  assert.match(seo, /contentUrl: absoluteUrl\(brand, page.image\)/);
  assert.match(seo, /\.\.\.page.imageRights/);
  assert.doesNotMatch(route + view, /road-trip.jpg|AI-generated illustration/);
});
