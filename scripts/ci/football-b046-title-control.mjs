import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B046_EXPECTED_TITLES=Object.freeze({
  "santa-gertrudis-acad": "Santa Gertrudis Academy Lions Football: Schedule & UIL Guide",
  "santa-maria": "Santa Maria Cougars Football: Schedule & UIL Guide | Texas Defined",
  "santa-rosa": "Santa Rosa Warriors Football: Schedule & UIL Guide | Texas Defined",
  "santo": "Santo Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "saratoga-west-hardin": "West Hardin Oilers Football: Schedule & UIL Guide | Texas Defined",
  "savoy": "Savoy Cardinals Football: Schedule & UIL Guide | Texas Defined",
  "schertz-clemens": "Schertz Clemens Buffaloes Football: Schedule & UIL Guide",
  "schertz-john-paul-ii": "Schertz John Paul II Guardians Football: Schedule & TAPPS Guide",
  "schulenburg": "Schulenburg Shorthorns Football: Schedule & UIL Guide",
  "scurry-rosser": "Scurry-Rosser Wildcats Football: Schedule & UIL Guide",
  "seagraves": "Seagraves Eagles Football: Schedule & UIL Guide | Texas Defined",
  "sealy": "Sealy Tigers Football: Schedule & UIL Guide | Texas Defined",
  "seguin": "Seguin Matadors Football: Schedule & UIL Guide | Texas Defined",
  "seminole": "Seminole Indians Football: Schedule & UIL Guide | Texas Defined",
  "seymour": "Seymour Panthers Football: Schedule & UIL Guide | Texas Defined",
  "shallowater": "Shallowater Mustangs Football: Schedule & UIL Guide | Texas Defined",
  "shamrock": "Shamrock Fighting Irish Football: Schedule & UIL Guide",
  "sharyland-pioneer": "Sharyland Pioneer Diamondbacks Football: Schedule & UIL Guide",
  "shelbyville": "Shelbyville Dragons Football: Schedule & UIL Guide | Texas Defined",
  "sheldon-king": "Sheldon C.E. King Panthers Football: Schedule & UIL Guide",
  "shepherd": "Shepherd Pirates Football: Schedule & UIL Guide | Texas Defined",
  "sherman": "Sherman Bearcats Football: Schedule & UIL Guide | Texas Defined",
  "shiner": "Shiner Comanches Football: Schedule & UIL Guide | Texas Defined",
  "sidney": "Sidney Eagles Football: Schedule & UIL Guide | Texas Defined",
  "sierra-blanca": "Sierra Blanca Vaqueros Football: Schedule & UIL Guide"
});
const publisher=' | Texas Defined';
export function batch046ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch046 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch046SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch046 search/social title');
}
