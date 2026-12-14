import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import test from "node:test";
import sharp from "sharp";
const manifest = JSON.parse(readFileSync(new URL("../../src/data/cultural-regions-reviewed-photo.json", import.meta.url), "utf8"));
test("Panna Maria derivatives preserve provenance, exact bytes and bounded dimensions", async () => {
  assert.equal(manifest.creator, "Renelibrary");
  assert.equal(manifest.license, "https://creativecommons.org/licenses/by-sa/4.0/");
  assert.deepEqual(manifest.derivatives.map(d => d.width), [480,640,960,1280]);
  for (const d of manifest.derivatives) {
    const b = readFileSync(new URL("../../public"+d.path, import.meta.url));
    assert.equal(b.length,d.bytes);
    assert.equal(createHash("sha256").update(b).digest("hex"),d.sha256);
    const m=await sharp(b,{failOn:"error"}).metadata();
    assert.equal(m.format,"webp");
    assert.equal(m.width,d.width);
    assert.equal(m.height,d.height);
    assert.ok(b.length<manifest.sourceBytes);
    if(d.width<=640) assert.ok(b.length<30000);
  }
});
