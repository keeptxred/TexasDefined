import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B052_EXPECTED_TITLES=Object.freeze({"west-sabine":"West Sabine Tigers Football: Schedule & School Guide | Texas Defined","westbrook":"Westbrook Wildcats Football: Schedule & School Guide | Texas Defined","wharton":"Wharton Tigers Football: Schedule & School Guide | Texas Defined","wheeler":"Wheeler Mustangs Football: Schedule & School Guide | Texas Defined","white-deer":"White Deer Bucks Football: Schedule & School Guide | Texas Defined","white-oak":"White Oak Roughnecks Football: Schedule & School Guide","white-settlement-brewer":"White Settlement Brewer Football: Schedule & School Guide","whiteface":"Whiteface Antelopes Football: Schedule & School Guide","whitehouse":"Whitehouse Wildcats Football: Schedule & School Guide","whitesboro":"Whitesboro Bearcats Football: Schedule & School Guide","whitewright":"Whitewright Tigers Football: Schedule & School Guide | Texas Defined","whitharral":"Whitharral Panthers Football: Schedule & School Guide","whitney":"Whitney Wildcats Football: Schedule & School Guide | Texas Defined","wichita-falls-city-view":"City View Mustangs Football: Schedule & School Guide | Texas Defined","wichita-falls-legacy":"Wichita Falls Legacy Leopards Football: Schedule & School Guide","wichita-falls-memorial":"Wichita Falls Memorial Mavericks Football: School & Schedule","wildorado":"Wildorado Mustangs Football: Schedule & School Guide | Texas Defined","willis":"Willis Wildkats Football: Schedule & School Guide | Texas Defined","wilson":"Wilson Football: 2026 Varsity Status | Texas Defined","wimberley":"Wimberley Texans Football: Schedule & School Guide | Texas Defined","windthorst":"Windthorst Trojans Football: Schedule & School Guide | Texas Defined","wink":"Wink Wildcats Football: Schedule & School Guide | Texas Defined","winnsboro":"Winnsboro Red Raiders Football: Schedule & School Guide","winona":"Winona Wildcats Football: Schedule & School Guide | Texas Defined","winters":"Winters Blizzards Football: Schedule & School Guide | Texas Defined"});
const publisher=' | Texas Defined';
export function batch052ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch052 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch052SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch052 search/social title');
}
