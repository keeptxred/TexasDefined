import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { sourceEvidence } from "./refresh-texas-flag-sources.mjs";

export const UNT_READER = "https://texashistory.unt.edu/ark:/67531/metapth1927584/m1/1/";
export const UNT_MANIFEST = "https://texashistory.unt.edu/ark:/67531/metapth1927584/manifest/";
export const UNT_CANVAS = "https://texashistory.unt.edu/ark:/67531/metapth1927584/m1/1/canvas/";
export const UNT_OCR = "https://texashistory.unt.edu/ark:/67531/metapth1927584/m1/1/annotations/ocr/";
export const UNT_LABEL = "Galveston Tribune. (Galveston, Tex.), Vol. 48, No. 24, Ed. 1 Friday, December 23, 1927";
export const UNT_ANCHORS = ["GALVESTON","TRIBUNE","1927","Cisco","Carmichael","Bedford"];
const sha256 = text => createHash("sha256").update(text).digest("hex");

export function validateCiscoUntManifest(manifest) {
  assert.equal(manifest?.["@id"],UNT_MANIFEST,"wrong archival manifest");
  assert.equal(manifest?.label,UNT_LABEL,"wrong archival issue");
  assert.equal(manifest?.sequences?.length,1,"ambiguous issue sequence");
  const canvases=manifest.sequences[0].canvases;
  assert.equal(canvases?.length,18,"unexpected issue page inventory");
  const canvas=canvases[0];
  assert.equal(canvas?.["@id"],UNT_CANVAS,"wrong first archival page");
  const links=canvas?.otherContent?.filter(x=>x?.["@type"]==="sc:AnnotationList"&&x?.["@id"]===UNT_OCR);
  assert.equal(links?.length,1,"exact first-page OCR annotation is not uniquely publisher-linked");
  return UNT_OCR;
}

function onExactCanvas(on) {
  if(typeof on==="string")return on===UNT_CANVAS||on.startsWith(UNT_CANVAS+"#");
  if(on&&typeof on==="object"&&!Array.isArray(on))return on.full===UNT_CANVAS||(typeof on.full==="object"&&on.full?.["@id"]===UNT_CANVAS);
  return false;
}
export function validateCiscoUntOcr(annotation) {
  assert.equal(annotation?.["@id"],UNT_OCR,"wrong archival OCR item");
  assert.equal(annotation?.["@type"],"sc:AnnotationList","wrong annotation type");
  assert.ok(Array.isArray(annotation.resources)&&annotation.resources.length>0&&annotation.resources.length<=10000,"invalid OCR annotation inventory");
  const rows=annotation.resources.map(item=>{
    assert.ok(onExactCanvas(item?.on),"OCR annotation targets another canvas");
    assert.equal(typeof item?.resource?.chars,"string","missing OCR text");
    return item.resource.chars;
  });
  const text=rows.join(" ");
  assert.ok(text.length>=1000&&text.length<=100000,"unexpected OCR text size");
  const evidence=sourceEvidence(text,UNT_ANCHORS);
  // The normalized full OCR receipt detects archive replacement. OCR drift is
  // evidence for research, never automatic factual approval.
  return {hash:sha256(text),contextHash:evidence.hash,anchors:evidence.anchors,sourceChars:text.length,resourceCount:rows.length,manifest:UNT_MANIFEST,canvas:UNT_CANVAS,annotation:UNT_OCR};
}

export async function readCiscoUntOcr(fetchImpl=fetch) {
  async function readJson(url){
    const response=await fetchImpl(url,{headers:{accept:"application/json, application/ld+json","user-agent":"TexasDefined-Source-Monitor/1.0 (+https://texasdefined.com/editorial-policy)"},redirect:"follow",signal:AbortSignal.timeout(25000)});
    if(!response.ok)throw new Error("UNT IIIF "+response.status+" for "+url);
    const raw=await response.text();
    assert.ok(raw.length<=3000000,"UNT IIIF document too large");
    return JSON.parse(raw);
  }
  const manifest=await readJson(UNT_MANIFEST);
  const annotationUrl=validateCiscoUntManifest(manifest);
  const annotation=await readJson(annotationUrl);
  return validateCiscoUntOcr(annotation);
}
