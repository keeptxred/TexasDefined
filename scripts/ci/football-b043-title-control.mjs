import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B043_EXPECTED_TITLES=Object.freeze({
  "rocksprings": "Rocksprings Angoras Football: Schedule & UIL Guide | Texas Defined",
  "rockwall": "Rockwall Yellowjackets Football: Schedule & UIL Guide",
  "rockwall-heath": "Rockwall-Heath Hawks Football: Schedule & UIL Guide | Texas Defined",
  "rogers": "Rogers Eagles Football: Schedule & UIL Guide | Texas Defined",
  "roma": "Roma Gladiators Football: Schedule & UIL Guide | Texas Defined",
  "ropes": "Ropes Eagles Football: Schedule & UIL Guide | Texas Defined",
  "roscoe-collegiate": "Roscoe Collegiate Plowboys Football: Schedule & UIL Guide",
  "roscoe-highland": "Highland Hornets Football: Schedule & UIL Guide | Texas Defined",
  "rosebud-lott": "Rosebud-Lott Cougars Football: Schedule & UIL Guide | Texas Defined",
  "rosenberg-lamar-consolidated": "Lamar Consolidated Mustangs Football: Schedule & UIL Guide",
  "rosenberg-terry": "Terry Rangers Football: Schedule & UIL Guide | Texas Defined",
  "rotan": "Rotan Yellowhammers Football: Schedule & UIL Guide | Texas Defined",
  "round-rock": "Round Rock Dragons Football: Schedule & UIL Guide | Texas Defined",
  "round-rock-cedar-ridge": "Cedar Ridge Raiders Football: Schedule & UIL Guide | Texas Defined",
  "round-rock-mcneil": "McNeil Mavericks Football: Schedule & UIL Guide | Texas Defined",
  "round-rock-stony-pt": "Stony Point Tigers Football: Schedule & UIL Guide | Texas Defined",
  "round-rock-westwood": "Westwood Warriors Football: Schedule & UIL Guide | Texas Defined",
  "royal": "Royal Falcons Football: Schedule & UIL Guide | Texas Defined",
  "royse-city": "Royse City Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "rule": "Rule Bobcats Football: Schedule & UIL Guide | Texas Defined",
  "runge": "Runge Yellowjackets Football: Schedule & UIL Guide | Texas Defined",
  "rusk": "Rusk Eagles Football: Schedule & UIL Guide | Texas Defined",
  "sabinal": "Sabinal Yellowjackets Football: Schedule & UIL Guide | Texas Defined",
  "sabine-pass": "Sabine Pass Sharks Football: Schedule & UIL Guide | Texas Defined",
  "sadler-s-and-s-consolidated": "S&S Consolidated Rams Football: Schedule & UIL Guide | Texas Defined"
});
const publisher=' | Texas Defined';
export function batch043ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch043 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch043SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch043 search/social title');
}
