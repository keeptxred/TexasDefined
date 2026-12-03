import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { primaryDestinationHeroSrc, primaryDestinationHeroAlt, isMissingPrimaryDestinationHero, matchesLocalAlvinPrimaryHero } from "./museum-primary-hero.mjs";

const hero = '<div data-image-fallback-label="" aria-hidden="true" class="absolute inset-0"></div>'
  + '<img src="https://commons.wikimedia.org/wiki/Special:Redirect/file/Former_alvin_tx_post_office.jpg?width=1600&amp;source=td" alt="Exact museum exterior">';

test("primary hero remains valid when a related destination card has a missing-photo placeholder", () => {
  const html = '<html><body>' + hero
    + '<aside><img src="/texasdefined-destination-placeholder.svg" alt="Other unverified destination"></aside>'
    + '</body></html>';
  assert.equal(isMissingPrimaryDestinationHero(html), false);
  assert.match(primaryDestinationHeroSrc(html), /Former_alvin_tx_post_office\.jpg\?width=1600&source=td/);
});

test("primary placeholder cannot pass by borrowing a related museum's licensed image", () => {
  const html = '<body><div data-image-fallback-label aria-hidden="true"></div>'
    + '<img src="/texasdefined-destination-placeholder.svg">'
    + '<aside><img src="https://commons.wikimedia.org/wiki/Special:Redirect/file/Actual_Museum.jpg"></aside></body>';
  assert.equal(isMissingPrimaryDestinationHero(html), true);
});

test("missing or structurally changed primary hero fails closed", () => {
  assert.equal(isMissingPrimaryDestinationHero('<body><img src="https://example.com/unrelated.jpg"></body>'), true);
  assert.equal(isMissingPrimaryDestinationHero(''), true);
});

test("first destination hero is the only photo accepted", () => {
  const html = '<body><section>' + hero + '</section>' + hero.replace('Former_alvin_tx_post_office.jpg','Wrong_related.jpg') + '</body>';
  assert.match(primaryDestinationHeroSrc(html), /Former_alvin_tx_post_office\.jpg/);
});

test("primary alt text belongs only to the actual marked hero", () => {
  const markup = '<div data-image-fallback-label aria-hidden="true"></div>'
    + '<img alt="Museum &amp; Archive entrance&#39;s west face" src="https://example.org/museum.jpg">';
  assert.equal(primaryDestinationHeroAlt('<body>' + markup + '<aside><img alt="Wrong place"></aside></body>'),
    "Museum & Archive entrance's west face");
  assert.equal(primaryDestinationHeroAlt('<aside><img alt="Unrelated photo"></aside>'), "");
});

test("approved McNay courtyard overrides a non-placeholder legacy photo without changing other museums", () => {
  const source = readFileSync(new URL("../../src/data/museum-authority-heroes.ts", import.meta.url), "utf8");
  assert.match(source, /McNay_Art_Museum_May_2018_2_\(Courtyard\)\.jpg\?width=1600/);
  assert.match(source, /Michael Barera[^\n]*CC BY-SA 4\.0/);
  assert.match(source, /const requiresVerifiedMcNayHero = destination\.slug === "mcnay-art-museum-san-antonio"/);
  assert.match(source, /isDestinationPhotoPlaceholder\(destination\.hero\.src\) \|\| requiresVerifiedMcNayHero/);
});

test("Yoakum authored illustration has the exact primary-hero marker required by the licensed-image gate", () => {
  const source = readFileSync(new URL("../../src/components/editorial/YoakumHeritageMuseumAuthority.tsx", import.meta.url), "utf8");
  assert.match(source, /<div data-image-fallback-label aria-hidden className="absolute inset-0 bg-ink" \/>\s*<img src="\/images\/yoakum-heritage-museum-editorial\.svg"/);
  assert.match(source, /not a museum photograph/);
  const simulatedSSR = '<div data-image-fallback-label="" aria-hidden="true"></div>'
    + '<img src="/images/yoakum-heritage-museum-editorial.svg" alt="Original museum interpretive artwork; not a museum photograph">';
  assert.equal(isMissingPrimaryDestinationHero(simulatedSSR), false);
  assert.equal(primaryDestinationHeroSrc(simulatedSSR), "/images/yoakum-heritage-museum-editorial.svg");
});

test("exact local Alvin hero requires all reviewed responsive candidates and the marked primary", () => {
  const manifest = JSON.parse(readFileSync(new URL("../../src/data/alvin-museum-hero-local.json", import.meta.url), "utf8"));
  const derivatives = manifest.derivatives;
  const srcset = derivatives.map(asset => asset.path + " " + asset.width + "w").join(", ");
  const image = '<div data-image-fallback-label></div><img src="' + derivatives.at(-1).path + '" srcset="' + srcset + '" alt="Exact museum exterior">';
  assert.equal(matchesLocalAlvinPrimaryHero(image, manifest), true);
  assert.equal(matchesLocalAlvinPrimaryHero(image.replace(derivatives.at(-1).path, "/images/unrelated.webp"), manifest), false);
  assert.equal(matchesLocalAlvinPrimaryHero(image.replace("640w", "641w"), manifest), false);
  assert.equal(matchesLocalAlvinPrimaryHero(image.replace(derivatives.at(-1).path, "https://unrelated.example" + derivatives.at(-1).path), manifest), false);
  assert.equal(matchesLocalAlvinPrimaryHero(hero + image, manifest), false);
  assert.equal(matchesLocalAlvinPrimaryHero('<aside><img src="' + derivatives.at(-1).path + '"></aside>', manifest), false);
});
