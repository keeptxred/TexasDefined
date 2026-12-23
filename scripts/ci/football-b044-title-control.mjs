import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B044_EXPECTED_TITLES=Object.freeze({
  "saginaw": "Saginaw Rough Riders Football: Schedule & UIL Guide | Texas Defined",
  "saint-jo": "Saint Jo Panthers Football: Schedule & UIL Guide | Texas Defined",
  "salado": "Salado Eagles Football: Schedule & UIL Guide | Texas Defined",
  "san-angelo-central": "San Angelo Central Bobcats Football: Schedule & UIL Guide",
  "san-angelo-grape-creek": "Grape Creek Eagles Football: Schedule & UIL Guide | Texas Defined",
  "san-angelo-lake-view": "Lake View Chiefs Football: Schedule & UIL Guide | Texas Defined",
  "san-angelo-texas-leadership": "Texas Leadership San Angelo Eagles Football: Schedule & UIL Guide",
  "san-antonio-alamo-heights": "Alamo Heights Mules Football: Schedule & UIL Guide | Texas Defined",
  "san-antonio-antonian": "Antonian Apaches Football: Schedule & TAPPS Guide | Texas Defined",
  "san-antonio-brackenridge": "Brackenridge Eagles Football: Schedule & UIL Guide | Texas Defined",
  "san-antonio-burbank": "Burbank Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "san-antonio-central-catholic": "Central Catholic Buttons Football: Schedule & TAPPS Guide",
  "san-antonio-christian": "San Antonio Christian Lions Football: Schedule & TAPPS Guide",
  "san-antonio-churchill": "Churchill Chargers Football: Schedule & UIL Guide | Texas Defined",
  "san-antonio-cole": "Cole Cougars Football: Schedule & UIL Guide | Texas Defined",
  "san-antonio-e-central": "East Central Hornets Football: Schedule & UIL Guide | Texas Defined",
  "san-antonio-edison": "Edison Golden Bears Football: Schedule & UIL Guide | Texas Defined",
  "san-antonio-harlandale": "Harlandale Indians Football: Schedule & UIL Guide | Texas Defined",
  "san-antonio-highlands": "Highlands Owls Football: Schedule & UIL Guide | Texas Defined",
  "san-antonio-holy-cross": "Holy Cross Knights Football: Schedule & TAPPS Guide | Texas Defined",
  "san-antonio-houston": "San Antonio Houston Hurricanes Football: Schedule & UIL Guide",
  "san-antonio-jefferson": "San Antonio Jefferson Mustangs Football: Schedule & UIL Guide",
  "san-antonio-johnson": "San Antonio Johnson Jaguars Football: Schedule & UIL Guide",
  "san-antonio-kennedy": "San Antonio Kennedy Rockets Football: Schedule & UIL Guide",
  "san-antonio-lanier": "San Antonio Lanier Voks Football: Schedule & UIL Guide"
});
const publisher=' | Texas Defined';
export function batch044ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch044 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch044SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch044 search/social title');
}
