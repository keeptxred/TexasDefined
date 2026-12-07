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
