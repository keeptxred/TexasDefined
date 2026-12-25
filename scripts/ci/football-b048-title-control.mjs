import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B048_EXPECTED_TITLES=Object.freeze({
  "st-joseph-victoria": "Victoria St. Joseph Flyers Football: Schedule & TAPPS Guide",
  "stafford": "Stafford Spartans Football: Schedule & UIL Guide | Texas Defined",
  "stamford": "Stamford Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "stanton": "Stanton Buffaloes Football: Schedule & UIL Guide | Texas Defined",
  "stephenville": "Stephenville Yellow Jackets Football: Schedule & UIL Guide",
  "sterling-city": "Sterling City Eagles Football: Schedule & UIL Guide | Texas Defined",
  "stinnett-west-texas": "Stinnett West Texas Comanches Football: Schedule & UIL Guide",
  "stockdale": "Stockdale Brahmas Football: Schedule & UIL Guide | Texas Defined",
  "stratford": "Stratford Elks Football: Schedule & UIL Guide | Texas Defined",
  "strawn": "Strawn Greyhounds Football: Schedule & UIL Guide | Texas Defined",
  "sudan": "Sudan Hornets Football: Schedule & UIL Guide | Texas Defined",
  "sulphur-springs": "Sulphur Springs Wildcats Football: Schedule & UIL Guide",
  "sundown": "Sundown Roughnecks Football: Schedule & UIL Guide | Texas Defined",
  "sunnyvale": "Sunnyvale Raiders Football: Schedule & UIL Guide | Texas Defined",
  "sunray": "Sunray Bobcats Football: Schedule & UIL Guide | Texas Defined",
  "sweeny": "Sweeny Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "sweetwater": "Sweetwater Mustangs Football: Schedule & UIL Guide | Texas Defined",
  "taft": "Taft Greyhounds Football: Schedule & UIL Guide | Texas Defined",
  "tahoka": "Tahoka Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "tatum": "Tatum Eagles Football: Schedule & UIL Guide | Texas Defined",
  "taylor": "Taylor Ducks Football: Schedule & UIL Guide | Texas Defined",
  "teague": "Teague Lions Football: Schedule & UIL Guide | Texas Defined",
  "temple": "Temple Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "tenaha": "Tenaha Tigers Football: Schedule & UIL Guide | Texas Defined",
  "terrell": "Terrell Tigers Football: Schedule & UIL Guide | Texas Defined"
});
const publisher=' | Texas Defined';
export function batch048ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch048 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch048SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch048 search/social title');
}
