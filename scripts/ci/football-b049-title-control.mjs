import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B049_EXPECTED_TITLES=Object.freeze({"texarkana-liberty-eylau":"Texarkana Liberty-Eylau Leopards Football: Schedule & UIL Guide","texarkana-pleasant-grove":"Texarkana Pleasant Grove Hawks Football: Schedule & UIL Guide","texarkana-texas":"Texarkana Texas High Tigers Football: Schedule & UIL Guide","texas-city":"Texas City Stingarees Football: Schedule & UIL Guide | Texas Defined","texas-wind-waco":"Texas Wind Waco Skyhawks Football: Schedule & TAIAO Guide","thorndale":"Thorndale Bulldogs Football: Schedule & UIL Guide | Texas Defined","thrall":"Thrall Tigers Football: Schedule & UIL Guide | Texas Defined","three-rivers":"Three Rivers Bulldogs Football: Schedule & UIL Guide | Texas Defined","three-way-school":"Three Way School Braves Football: Schedule & UIL Guide","throckmorton":"Throckmorton Greyhounds Football: Schedule & UIL Guide","timpson":"Timpson Bears Football: Schedule & UIL Guide | Texas Defined","tioga":"Tioga Bulldogs Football: Schedule & UIL Guide | Texas Defined","tmi-episcopal":"TMI Episcopal Panthers Football: Schedule & SPC Guide","tolar":"Tolar Rattlers Football: Schedule & UIL Guide | Texas Defined","tom-bean":"Tom Bean Tomcats Football: Schedule & UIL Guide | Texas Defined","tomball":"Tomball Cougars Football: Schedule & UIL Guide | Texas Defined","tomball-memorial":"Tomball Memorial Wildcats Football: Schedule & UIL Guide","trent":"Trent Gorillas Football: Schedule & UIL Guide | Texas Defined","trenton":"Trenton Tigers Football: Schedule & UIL Guide | Texas Defined","trinidad":"Trinidad Trojans Football: Schedule & UIL Guide | Texas Defined","trinity":"Trinity Tigers Football: Schedule & UIL Guide | Texas Defined","trinity-leadership-cedar-hill":"Trinity Leadership Cedar Hill Football: Official Schedule","troup":"Troup Tigers Football: Schedule & UIL Guide | Texas Defined","troy":"Troy Trojans Football: Schedule & UIL Guide | Texas Defined","tulia":"Tulia Hornets Football: Schedule & UIL Guide | Texas Defined"});
const publisher=' | Texas Defined';
export function batch049ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch049 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch049SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch049 search/social title');
}
