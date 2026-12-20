import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { commonsHeroAttribution, localCommonsHeroAttribution } from "../../src/lib/commons-hero-attribution.ts";

const photos = [
  {
    path: "/images/explore/historic-sites/fannin-battleground-obelisk.webp",
    file: "Statue_on_the_Battlefield_of_Coleto.jpg",
    credit: "Ernest Mettendorf · Public domain · Wikimedia Commons · Resized WebP",
    licenseCode: null, licenseUrl: null,
    dimensions: [960, 1280], bytes: 188374,
    sha256: "e76a5f8ac807e51535b83cf68721acb3323ccaa25e775c174763a4ba5b4e272c",
    catalog: "src/data/historic-site-remote-heroes.ts",
  },
  {
    path: "/images/editorial/optimized/dallas-holocaust-human-rights-museum-1200.webp",
    file: "Dallas_Holocaust_%26_Human_Rights_Museum_Photo.png",
    credit: "MacTheWikiman · Wikimedia Commons · CC BY-SA 4.0 · Resized WebP",
    licenseCode: "CC BY-SA 4.0", licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    dimensions: [1280, 853], bytes: 141376,
    sha256: "521ca3531eae8f5cd6b7858c37d505379035c1d04b2a79c2d8894ac85f0915a2",
    catalog: "src/data/museum-expansion-dfw.ts",
  },
  {
    path: "/images/explore/small-towns/goliad-courthouse-2008.webp",
    file: "Goliad_courthouse.jpg",
    credit: "Larry D. Moore · CC BY 4.0 · Wikimedia Commons · Resized WebP",
    licenseCode: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    dimensions: [960, 895], bytes: 216888,
    sha256: "8ca739cf240b52f91ef642d202a43bca765addc6bcab73a964df2db007f842db",
    catalog: "src/data/small-town-destinations-wave5.ts",
  },
];

for (const photo of photos) {
  test(`preserves exact local image bytes, file-specific rights and catalog dimensions: ${photo.path}`, () => {
    const data = readFileSync("public" + photo.path);
    assert.equal(data.length, photo.bytes);
    assert.equal(createHash("sha256").update(data).digest("hex"), photo.sha256);
    assert.equal(data.toString("ascii", 0, 4), "RIFF");
    assert.equal(data.toString("ascii", 8, 16), "WEBPVP8 ");
    // VP8 lossy frame stores width and height as 14-bit little-endian integers.
    assert.deepEqual([data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff], photo.dimensions);
    const expected = {
      sourceUrl: "https://commons.wikimedia.org/wiki/File:" + photo.file,
      licenseCode: photo.licenseCode,
      licenseUrl: photo.licenseUrl,
    };
    assert.deepEqual(localCommonsHeroAttribution(photo.path, photo.credit), expected);
    assert.deepEqual(commonsHeroAttribution("https://texasdefined.com" + photo.path, photo.credit), expected);
    for (const wrongPath of ["https://example.com" + photo.path, photo.path + "?other=1", photo.path.replace(".webp", "-other.webp")]) {
      assert.equal(commonsHeroAttribution(wrongPath, photo.credit), null);
    }
    assert.equal(commonsHeroAttribution(photo.path, "Different author · CC BY 4.0"), null);
    assert.equal(commonsHeroAttribution(photo.path), null);
    const catalog = readFileSync(photo.catalog, "utf8");
    const entry = catalog.split('src: "' + photo.path + '"')[1]?.split('}')[0];
    assert.ok(entry);
    assert.ok(entry.includes("width: " + photo.dimensions[0]));
    assert.ok(entry.includes("height: " + photo.dimensions[1]));
    assert.ok(entry.includes(photo.credit));
  });
}

test("card and destination heroes keep linked credits without nesting anchors", () => {
  const card = readFileSync("src/components/editorial/DestinationCard.tsx", "utf8");
  assert.ok(card.includes("localCommonsHeroAttribution(hero.src, destination.hero.credit)"));
  assert.ok(card.includes("href={localCommonsCredit.sourceUrl}"));
  assert.ok(card.includes("href={localCommonsCredit.licenseUrl}"));
  const route = readFileSync("src/routes/destination.$slug.tsx", "utf8");
  assert.ok(route.includes("commonsHeroAttribution(destination.hero.src, destination.hero.credit)"));
  assert.ok(route.includes("commonsHeroRights?.sourceUrl"));
  assert.ok(route.includes("commonsHeroRights.licenseUrl"));
});
