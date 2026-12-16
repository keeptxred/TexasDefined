import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { reviewedDeliveryCandidates, matchesReviewedDelivery } from "./railroad-reviewed-delivery.mjs";
const records = JSON.parse(readFileSync(new URL("../../src/data/palestine-railroad-reviewed-images.json",import.meta.url),"utf8"));
const photo = records.find(r => r.file === "Locomotive_125_Texas_State_Railroad_2024.jpg");
const origin = "https://texasdefined.com";
const candidates = reviewedDeliveryCandidates(photo);
const srcset = candidates.map(d => d.path + " " + d.width + "w").join(", ");
const observed = { src: origin + candidates[0].path, srcset };

test("replays mobile 480w selection and all exact reviewed responsive locomotive renditions", () => {
  assert.equal(candidates[0].width, 480);
  assert.equal(photo.derivatives.some(d => d.path === candidates[0].path), false);
  assert.deepEqual(candidates.map(d => d.width), [480,640,768,960,1120,1280]);
  for (const d of candidates) assert.equal(matchesReviewedDelivery(photo,{...observed,src:origin+d.path},origin),true);
});

test("other reviewed photos use their legacy/base candidates when no delivery override exists", () => {
  for (const record of records) {
    const variants = record.deliveryDerivatives ?? record.derivatives;
    assert.deepEqual(reviewedDeliveryCandidates(record), variants);
    const all = variants.map(d => origin+d.path+" "+d.width+"w").join(", ");
    for (const d of variants) assert.equal(matchesReviewedDelivery(record,{src:origin+d.path,srcset:all},origin),true);
  }
});

test("rejects unreviewed selected images, incomplete/extra sets, incorrect descriptors, duplicates and URL lookalikes", () => {
  for (const image of [
    {...observed,src:origin+candidates[0].path+"?other=1"},
    {...observed,src:"https://unreviewed.invalid"+candidates[0].path},
    {...observed,src:origin+candidates[0].path.replace("480","481")},
    {...observed,srcset:photo.derivatives.map(d=>d.path+" "+d.width+"w").join(", ")},
    {...observed,srcset:srcset+", /unreviewed.webp 1920w"},
    {...observed,srcset:srcset.replace("480w","481w")},
    {...observed,srcset:srcset.replace(candidates[1].path+" 640w",candidates[0].path+" 480w")},
    {...observed,srcset:srcset.replace(candidates[0].path,"https://unreviewed.invalid"+candidates[0].path)},
    {...observed,srcset:srcset.replace(candidates[0].path,candidates[0].path+".fake")},
    {...observed,srcset:""},
  ]) assert.equal(matchesReviewedDelivery(photo,image,origin),false,JSON.stringify(image));
});

test("malformed manifest fails closed", () => {
  assert.throws(()=>reviewedDeliveryCandidates({...photo,deliveryDerivatives:[]}));
  assert.throws(()=>reviewedDeliveryCandidates({...photo,deliveryDerivatives:[candidates[0],candidates[0]]}));
  assert.throws(()=>reviewedDeliveryCandidates({...photo,deliveryDerivatives:[{...candidates[0],width:0}]}));
});
