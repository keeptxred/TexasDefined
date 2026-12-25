import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B047_HISTORICAL_EXPECTED_TITLES=Object.freeze({
  "silsbee": "Silsbee Tigers Football: Schedule & UIL Guide | Texas Defined",
  "silverton": "Silverton Owls Football: Schedule & UIL Guide | Texas Defined",
  "simms-bowie": "Simms Bowie Pirates Football: Schedule & UIL Guide | Texas Defined",
  "sinton": "Sinton Pirates Football: Schedule & UIL Guide | Texas Defined",
  "skidmore-tynan": "Skidmore-Tynan Bobcats Football: Schedule & UIL Guide",
  "slaton": "Slaton Tigers Football: Schedule & UIL Guide | Texas Defined",
  "smithville": "Smithville Tigers Football: Schedule & UIL Guide | Texas Defined",
  "smyer": "Smyer Bobcats Football: Schedule & UIL Guide | Texas Defined",
  "snook": "Snook Bluejays Football: Schedule & UIL Guide | Texas Defined",
  "snyder": "Snyder Tigers Football: Schedule & UIL Guide | Texas Defined",
  "somerset": "Somerset Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "somerville": "Somerville Yeguas Football: Schedule & UIL Guide | Texas Defined",
  "sonora": "Sonora Broncos Football: Schedule & UIL Guide | Texas Defined",
  "south-garland": "South Garland Titans Football: Schedule & UIL Guide | Texas Defined",
  "south-grand-prairie": "South Grand Prairie Warriors Football: Schedule & UIL Guide",
  "south-san-antonio": "South San Antonio Bobcats Football: Schedule & UIL Guide",
  "southland": "Southland Eagles Football: Schedule & UIL Guide | Texas Defined",
  "southwest-legacy": "Southwest Legacy Titans Football: Schedule & UIL Guide",
  "spearman": "Spearman Lynx Football: Schedule & UIL Guide | Texas Defined",
  "splendora": "Splendora Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "spring": "Spring Lions Football: Schedule & UIL Guide | Texas Defined",
  "spring-dekaney": "Dekaney Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "spring-westfield": "Westfield Mustangs Football: Schedule & UIL Guide | Texas Defined",
  "springtown": "Springtown Porcupines Football: Schedule & UIL Guide | Texas Defined",
  "spur": "Spur Bulldogs Football: Schedule & UIL Guide | Texas Defined"
});
// Preserve the original B047 audited title table; the later final-held reader
// correction changes only the current authored Southwest Legacy title.
export const B047_EXPECTED_TITLES=Object.freeze({...B047_HISTORICAL_EXPECTED_TITLES,
  "southwest-legacy": "Southwest Legacy Titans Football: UIL & Schedule | Texas Defined"
});
const publisher=' | Texas Defined';
export function batch047ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch047 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch047SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch047 search/social title');
}
