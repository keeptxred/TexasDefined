import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
const dataUrl=s=>"data:text/javascript;base64,"+Buffer.from(stripTypeScriptTypes(s.replace(/^import type[^;]+;\n/m,""))).toString("base64");
const overlay=readFileSync(new URL("../../src/data/bowie-remote-editorial-correction.ts",import.meta.url),"utf8");
const seguin=readFileSync(new URL("../../src/data/seguin-remote-editorial-correction.ts",import.meta.url),"utf8");
const audie=readFileSync(new URL("../../src/data/audie-murphy-remote-editorial-correction.ts",import.meta.url),"utf8");
const fallback=readFileSync(new URL("../../src/data/remote-evergreen-source-fallbacks.ts",import.meta.url),"utf8").replace("./bowie-remote-editorial-correction",dataUrl(overlay)).replace("./seguin-remote-editorial-correction.ts",dataUrl(seguin)).replace("./audie-murphy-remote-editorial-correction.ts",dataUrl(audie));
const mapper=readFileSync(new URL("../../src/data/articles-remote.ts",import.meta.url),"utf8");
const {applyReviewedBowieRemoteCorrection,BOWIE_REVIEW_SLUG,BOWIE_REVIEWED_AT}=await import(dataUrl(overlay));
const {ensureRemoteEvergreenSourceFallback}=await import(dataUrl(fallback));
const before=[
  {
    "type": "paragraph",
    "text": "James Bowie occupies an unusual place in Texas memory. His name became attached to a style of large fighting knife, his reputation grew through frontier tales, and his death at the Alamo fixed him permanently in the pantheon of the Texas Revolution. The historical Bowie, however, was more complicated than the heroic silhouette. He was an entrepreneur and land speculator whose business career included participation in the illegal slave trade before he moved into Mexican Texas. A useful biography has room for both the legend and the difficult record."
  },
  {
    "type": "heading",
    "text": "Before Texas: business, violence and the Bowie knife"
  },
  {
    "type": "paragraph",
    "text": "Bowie was born in Kentucky in the 1790s and grew up largely in Louisiana. He and his brothers pursued a variety of frontier businesses. James became nationally known after the 1827 Sandbar Fight near Natchez, Mississippi, a violent encounter in which he survived severe wounds and used a large knife. The episode helped popularize the term 'Bowie knife,' although the exact origin and design history of the knife associated with his name is more complicated than later legend suggests."
  },
  {
    "type": "heading",
    "text": "Life in Mexican Texas"
  },
  {
    "type": "paragraph",
    "text": "Bowie moved to Texas around 1830, became a Mexican citizen and married Ursula de Veramendi, daughter of a prominent San Antonio family. He pursued land ventures and traveled widely. His 1831 expedition in search of the legendary San Saba silver mines ended in a fierce fight with a Native raiding party and added to his frontier reputation. Personal tragedy followed when his wife and other members of her family died during a cholera epidemic in 1833."
  },
  {
    "type": "heading",
    "text": "Revolution and the fight for San Antonio"
  },
  {
    "type": "paragraph",
    "text": "As tensions with the Mexican government escalated, Bowie joined the revolutionary movement. He took part in the Battle of Concepción and the siege of Béxar in late 1835. When Mexican forces returned under Santa Anna in 1836, Bowie was at the Alamo and initially shared command with William Barret Travis. The arrangement reflected a division between volunteers and the regular Texian army. Bowie’s worsening illness soon left Travis in effective command."
  },
  {
    "type": "heading",
    "text": "Bowie’s death at the Alamo"
  },
  {
    "type": "paragraph",
    "text": "By the final assault on March 6, Bowie was confined by illness, though sources do not permit certainty about its exact nature. Popular depictions show him fighting from his sickbed. Mexican and Texian accounts agree that he died inside the compound, but later retellings filled gaps with dramatic detail that cannot always be verified. As with Davy Crockett and William Travis, separating contemporary evidence from later storytelling produces a stronger—not weaker—Alamo history."
  },
  {
    "type": "heading",
    "text": "A legacy larger than one battle"
  },
  {
    "type": "paragraph",
    "text": "Bowie’s surname lives on in knives, counties, schools and popular culture. His story also offers a way to examine the rough commercial world of the early nineteenth-century Gulf South, the porous borderlands of Mexican Texas and the creation of frontier mythology. A complete account should acknowledge his involvement in slave trading and speculative schemes alongside his military service. Texas history is most useful when its famous people are treated as people rather than flawless symbols."
  },
  {
    "type": "heading",
    "text": "Following Bowie’s Texas trail"
  },
  {
    "type": "paragraph",
    "text": "San Antonio is the center of Bowie’s Texas story, especially the Alamo and the wider historic landscape around the missions and old Béxar. His life also connects to East Texas land speculation, the San Saba region and the broader Texas Revolution route. Pairing a Bowie profile with Juan Seguín, Travis, Crockett, Stephen F. Austin and Sam Houston makes it easier to see how many different kinds of Texans converged in the revolution."
  },
  {
    "type": "heading",
    "text": "Why this story still matters"
  },
  {
    "type": "paragraph",
    "text": "Bowie’s reputation illustrates how quickly a complicated historical figure can be reduced to one object or one dramatic death. The Handbook of Texas provides a broader biography that includes business, land activity, migration, and military involvement, while the Alamo’s interpretation places him inside the final San Antonio campaign. Reading both is important because the famous Bowie knife and the Alamo legend can overshadow the more difficult parts of his life and the unsettled borderlands economy in which he operated. A fuller account does not require stripping away the legend; it requires distinguishing what is well documented from what later storytelling magnified. That approach also makes the Alamo story stronger. Bowie arrived there with a history, relationships, ambitions, and controversies already attached to his name. His death made him a symbol, but understanding the person behind the symbol helps explain why different generations have remembered him in different ways."
  },
  {
    "type": "heading",
    "text": "Sources and further reading"
  },
  {
    "type": "list",
    "items": [
      "Handbook of Texas — James Bowie: https://www.tshaonline.org/handbook/entries/bowie-james",
      "The Alamo — James Bowie: https://www.thealamo.org/remember/james-bowie"
    ]
  }
];
const old=structuredClone(before);
const correction=applyReviewedBowieRemoteCorrection(BOWIE_REVIEW_SLUG,before);
assert.notEqual(correction,before);assert.deepEqual(before,old);
assert.equal(applyReviewedBowieRemoteCorrection(BOWIE_REVIEW_SLUG,correction),correction);
assert.equal(applyReviewedBowieRemoteCorrection("audie-murphy-texas-war-hero-actor",before),before);
assert.equal(applyReviewedBowieRemoteCorrection(BOWIE_REVIEW_SLUG+"-extra",before),before);
const bodyText=correction.map(x=>x.text??"").join(" ");
assert.ok(bodyText.split(/\s+/).length>=1200);
for(const marker of ["December 5–10 Battle of Béxar","not independent proof of every accusation","February 24 letter does not diagnose","82 enslaved people","We did not inspect the agreement itself","Henry McArdle’s research notebooks","not a claim of an on-site visit"])assert.ok(bodyText.includes(marker),marker);
assert.equal(correction.filter(x=>x.type==="heading"&&x.text==="Sources and further reading").length,0);
assert.equal(correction.filter(x=>x.type==="heading"&&x.text==="Read the evidence: two letters, eleven days apart").length,1);
for(const change of [
 a=>{a[a.length-1].items.push("Extra source");},
 a=>{a[a.length-2].text="Different Sources";},
 a=>{a.find(x=>x.text?.includes("He took part in the Battle of Concepción")).text="New text";},
 a=>{a.unshift(structuredClone(a.find(x=>x.text?.includes("He took part in the Battle of Concepción"))));},
 a=>{a[a.length-1].items.reverse();},
]){const a=structuredClone(before);change(a);assert.equal(applyReviewedBowieRemoteCorrection(BOWIE_REVIEW_SLUG,a),a);}
const original={slug:BOWIE_REVIEW_SLUG,body:before,updatedAt:"2026-08-27"};
const fixed=ensureRemoteEvergreenSourceFallback(original);assert.equal(fixed.updatedAt,BOWIE_REVIEWED_AT);assert.deepEqual(fixed.body,correction);assert.equal(ensureRemoteEvergreenSourceFallback(fixed),fixed);
const future={...original,updatedAt:"2027-01-01"};assert.equal(ensureRemoteEvergreenSourceFallback(future).updatedAt,future.updatedAt);
const noDate={slug:BOWIE_REVIEW_SLUG,body:before};const noDateFixed=ensureRemoteEvergreenSourceFallback(noDate);assert.equal(noDateFixed.updatedAt,BOWIE_REVIEWED_AT);assert.deepEqual(noDateFixed.body,correction);
const ordinary={slug:"sam-houston-texas-life-legacy",body:[{type:"paragraph",text:"Existing content"}]};
const ordinaryFixed=ensureRemoteEvergreenSourceFallback(ordinary);assert.ok(ordinaryFixed.sourceUrl);assert.equal(Object.hasOwn(ordinaryFixed,"updatedAt"),false);assert.equal(ensureRemoteEvergreenSourceFallback(ordinaryFixed),ordinaryFixed);
const ordinaryDate={...ordinary,updatedAt:"2026-08-27"};assert.equal(ensureRemoteEvergreenSourceFallback(ordinaryDate).updatedAt,ordinaryDate.updatedAt);
const ordinaryEmptyDate={...ordinary,updatedAt:""};assert.equal(ensureRemoteEvergreenSourceFallback(ordinaryEmptyDate).updatedAt,"");
const ungoverned={slug:"unrelated-article",body:ordinary.body};assert.equal(ensureRemoteEvergreenSourceFallback(ungoverned),ungoverned);
const drift=structuredClone(original);drift.body.at(-1).items.push("New source");const retained=ensureRemoteEvergreenSourceFallback(drift);assert.equal(retained.body,drift.body);assert.equal(retained.updatedAt,drift.updatedAt);
assert.ok(mapper.includes("const blocks = applyReviewedBowieRemoteCorrection(slug, seguinBlocks);"));assert.ok(mapper.includes("const reviewedBowie = blocks !== seguinBlocks;"));
console.log("Bowie original-reader preimage, primary evidence, source-panel and date guard, idempotence, exact scope, five changed-input negatives verified.");
