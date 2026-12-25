import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B051_EXPECTED_TITLES=Object.freeze({"waco":"Waco Lions Football: Schedule & School Guide | Texas Defined","waco-connally":"Waco Connally Cadets Football: Schedule & School Guide","waco-la-vega":"Waco La Vega Pirates Football: Schedule & School Guide","waco-midway":"Waco Midway Panthers Football: Schedule & School Guide","waco-university":"Waco University Trojans Football: Schedule & School Guide","wall":"Wall Hawks Football: Schedule & School Guide | Texas Defined","waller":"Waller Bulldogs Football: Schedule & School Guide | Texas Defined","wallis-brazos":"Wallis Brazos Cougars Football: Schedule & School Guide","walnut-springs":"Walnut Springs Hornets Football: Schedule & School Guide","warren":"Warren Warriors Football: Schedule & School Guide | Texas Defined","waskom":"Waskom Wildcats Football: Schedule & School Guide | Texas Defined","water-valley":"Water Valley Wildcats Football: Schedule & School Guide","waxahachie":"Waxahachie Indians Football: Schedule & School Guide | Texas Defined","waxahachie-life":"Life Waxahachie Mustangs Football: Schedule & School Guide","weatherford":"Weatherford Kangaroos Football: Schedule & School Guide","weimar":"Weimar Wildcats Football: Schedule & School Guide | Texas Defined","welch-dawson":"Welch Dawson Dragons Football: Schedule & School Guide","wellington":"Wellington Skyrockets Football: Schedule & School Guide","wellman-union":"Wellman-Union Wildcats Football: Schedule & School Guide","weslaco":"Weslaco Panthers Football: Schedule & School Guide | Texas Defined","weslaco-east":"Weslaco East Wildcats Football: Schedule & School Guide","west":"West Trojans Football: Schedule & School Guide | Texas Defined","west-columbia-columbia":"Columbia Roughnecks Football: Schedule & School Guide","west-mesquite":"West Mesquite Wranglers Football: Schedule & School Guide","west-orange-stark":"West Orange-Stark Mustangs Football: Schedule & School Guide"});
const publisher=' | Texas Defined';
export function batch051ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch051 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch051SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch051 search/social title');
}
