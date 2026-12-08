import assert from "node:assert/strict";
import test from "node:test";
import { PINNED_PHOTO_PATHS, pinnedRemoteImageVariant } from "./pinned-remote-image-variants.ts";

test("only the exact two approved licensed Wikimedia photographs map to pinned photos", () => {
  assert.equal(pinnedRemoteImageVariant(new URL("https://upload.wikimedia.org/wikipedia/commons/4/40/Tenth_Street_Historic_District_Freedmen%27s_Town_TxHM_%2829573143580%29.jpg")), PINNED_PHOTO_PATHS[0]);
  assert.equal(pinnedRemoteImageVariant(new URL("https://commons.wikimedia.org/wiki/Special:Redirect/file/Dallas_Holocaust_%26_Human_Rights_Museum_Photo.png?width=1600")), PINNED_PHOTO_PATHS[1]);
  assert.equal(pinnedRemoteImageVariant(new URL("https://commons.wikimedia.org/wiki/Special:Redirect/file/Dallas_Holocaust_%26_Human_Rights_Museum_Photo.png")), PINNED_PHOTO_PATHS[1]);
});

test("foreign hosts, HTTP, different photos and extra query strings never reuse pinned assets", () => {
  for (const source of [
    "http://upload.wikimedia.org/wikipedia/commons/4/40/Tenth_Street_Historic_District_Freedmen%27s_Town_TxHM_%2829573143580%29.jpg",
    "https://upload.wikimedia.org.evil.invalid/wikipedia/commons/4/40/Tenth_Street_Historic_District_Freedmen%27s_Town_TxHM_%2829573143580%29.jpg",
    "https://upload.wikimedia.org/wikipedia/commons/4/40/Tenth_Street_Historic_District_Freedmen%27s_Town_TxHM_%2829573143580%29.jpg?foo=bar",
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/Other_Photograph.png?width=1600",
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/Dallas_Holocaust_%26_Human_Rights_Museum_Photo.png?file=other.png",
  ]) {
    assert.equal(pinnedRemoteImageVariant(new URL(source)), null, source);
  }
});

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import records from '../data/palestine-railroad-reviewed-images.json' with { type: 'json' };
import { reviewedPalestineRailroadImage } from './palestine-railroad-reviewed-images.ts';

test('Palestine and railroad renditions retain exact original identities, license, bytes and responsive dimensions', () => {
  assert.equal(records.length, 10);
  for (const r of records) {
    const source = `https://commons.wikimedia.org/wiki/Special:Redirect/file/${encodeURIComponent(r.file)}?width=1600`;
    const reviewed = reviewedPalestineRailroadImage(source);
    assert.ok(reviewed);
    assert.deepEqual(reviewed, reviewedPalestineRailroadImage('/media/remote?url=' + encodeURIComponent(source)));
    assert.equal(reviewed.author, r.author);
    assert.equal(reviewed.licenseUrl, r.licenseUrl);
    assert.equal(reviewed.width, 1280);
    assert.equal(reviewed.src, r.derivatives[1].path);
    assert.equal(reviewed.srcSet, r.derivatives.map(d => `${d.path} ${d.width}w`).join(', '));
    assert.equal(reviewedPalestineRailroadImage(source + '&foreign=1'), undefined);
    assert.equal(reviewedPalestineRailroadImage(source.replace('commons.wikimedia.org', 'commons.wikimedia.org.evil.test')), undefined);
    assert.equal(reviewedPalestineRailroadImage(source.replace('https:', 'http:')), undefined);
    for (const d of r.derivatives) {
      const bytes = readFileSync('public' + d.path);
      assert.equal(bytes.length, d.bytes);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), d.sha256);
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ');
      assert.equal(bytes.readUInt16LE(26) & 0x3fff, d.width);
      assert.equal(bytes.readUInt16LE(28) & 0x3fff, d.height);
      assert.ok(d.bytes < r.originalRenditionBytes, d.path);
    }
  }
  assert.equal(reviewedPalestineRailroadImage('https://commons.wikimedia.org/wiki/Special:Redirect/file/unknown.jpg?width=1600'), undefined);
});

import calendarPhotos from '../data/calendar-reviewed-rail-images.json' with { type: 'json' };
import { reviewedCalendarRailImage } from './calendar-reviewed-rail-images.ts';
import { loadCountyProfile } from '../data/county-profile.ts';
import { loadLocalGovernmentProfile } from '../data/local-government-profile.ts';

test('only the two exact rights-reviewed event card photos map to verified local derivatives', () => {
  assert.equal(calendarPhotos.length, 2);
  for (const photo of calendarPhotos) {
    const source = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + photo.file + '?width=1600';
    const reviewed = reviewedCalendarRailImage(source, photo.sourceUrl, photo.licenseUrl);
    assert.ok(reviewed);
    assert.equal(reviewed.src, photo.derivatives[1].path);
    assert.equal(reviewed.width, 640);
    assert.equal(reviewed.srcSet, photo.derivatives.map(d => `${d.path} ${d.width}w`).join(', '));
    for (const invalid of [source + '&different=1', source.replace('https:', 'http:'), source.replace('commons.wikimedia.org', 'example.com')]) {
      assert.equal(reviewedCalendarRailImage(invalid, photo.sourceUrl, photo.licenseUrl), undefined);
    }
    assert.equal(reviewedCalendarRailImage(source, 'https://example.com/wrong', photo.licenseUrl), undefined);
    assert.equal(reviewedCalendarRailImage(source, photo.sourceUrl, undefined), undefined);
    for (const d of photo.derivatives) {
      const bytes = readFileSync('public' + d.path);
      assert.equal(bytes.length, d.bytes);
      assert.equal(createHash('sha256').update(bytes).digest('hex'), d.sha256);
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
      assert.equal(bytes.toString('ascii', 12, 16), 'VP8 ');
      assert.equal(bytes.readUInt16LE(26) & 0x3fff, d.width);
      assert.equal(bytes.readUInt16LE(28) & 0x3fff, d.height);
      assert.ok(d.bytes < photo.originalRenditionBytes / 4);
    }
  }
});

test('Anderson uses source-reviewed civic and Census snapshots with no remote fetch', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('Anderson snapshot must not fetch during SSR'); };
  try {
    const facts = await loadCountyProfile('anderson', 'Anderson County');
    const offices = await loadLocalGovernmentProfile('anderson', 'Anderson County');
    assert.equal(facts.countySeat, 'Palestine, Texas');
    assert.equal(facts.population2020, 57922);
    assert.equal(facts.population2025Estimate, 59805);
    assert.equal(facts.landAreaSquareMiles?.toFixed(2), '1062.62');
    assert.equal(facts.latitude, 31.8412614);
    assert.equal(facts.longitude, -95.6617267);
    assert.equal(offices.appraisalDistrict.phone, '903-723-2949');
    assert.equal(offices.taxOffice.phone, '903-723-7423');
    assert.equal(offices.taxOffice.directVerifiedAt, '2026-12-08');
    assert.ok(offices.sourceUrls.includes('https://comptroller.texas.gov/taxes/property-tax/county-directory/anderson.php'));
  } finally { globalThis.fetch = originalFetch; }
});

// Exact derivative of the existing bundled calendar artwork, not a replacement
// photograph. Retain its embedded IPTC synthetic-media provenance.
test('calendar hero renditions retain exact bundled original identity, dimensions and XMP provenance', () => {
  const original = readFileSync('src/assets/bluebonnets.jpg');
  assert.equal(createHash('sha256').update(original).digest('hex'), 'ab051ae63968a484bdbc19f9396f1c0fa60a62ce483475c887e17e59a2169ef0');
  const variants = [
    [640, 427, 44468, '5e81b99dc96b9b42a1aadc44fbc4d4fb7b57b5774bed1f4ba8e5b8a723b40d30'],
    [960, 640, 90800, 'b6d8f19b68faf242f49a347649cf5ad4d51d50830cada4feef886f902e553bd6'],
    [1280, 854, 153812, '75f3eb1be73a1039098fd5a3e5b02bc763effe82bdb9dd55e2204672feb42794'],
    [1600, 1067, 234188, '8401bc1e7eda0d9defc89e864d86d23571cb0d2088eda50459f6eefd70d7830c'],
  ] as const;
  for (const [width,height,bytes,sha] of variants) {
    const image=readFileSync(`src/assets/bluebonnets-calendar-v1-${width}.webp`);
    assert.equal(image.length,bytes);
    assert.equal(createHash('sha256').update(image).digest('hex'),sha);
    assert.equal(image.toString('ascii',0,4),'RIFF');
    assert.equal(image.toString('ascii',8,16),'WEBPVP8X');
    assert.equal(image.readUIntLE(24,3)+1,width);
    assert.equal(image.readUIntLE(27,3)+1,height);
    assert.ok(image.includes(Buffer.from('trainedAlgorithmicMedia')));
    assert.ok(image.length<original.length);
  }
});
