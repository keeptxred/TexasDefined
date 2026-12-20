import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B037_EXPECTED_TITLES=Object.freeze({
  "newton": "Newton Eagles Football: UIL Titles & Varsity Schedule",
  "nixon-smiley": "Nixon-Smiley Mustangs Football: UIL District & Schedules",
  "nocona": "Nocona Indians Football: UIL History & Varsity Schedule",
  "normangee": "Normangee Panthers Football: UIL History & Game Guide",
  "north-crowley": "North Crowley Panthers Football: UIL Titles & Schedule",
  "north-dallas": "North Dallas Bulldogs Football: School History & UIL | Texas Defined",
  "north-forney": "North Forney Falcons Football: District & Varsity Guide",
  "north-garland": "North Garland Raiders Football: UIL & Campus Schedule",
  "north-mesquite": "North Mesquite Stallions Football: UIL & Playoff History",
  "north-richland-hills-birdville": "Birdville Hawks Football: School Identity & UIL District",
  "north-richland-hills-richland": "Richland Royals Football: School Identity & UIL District",
  "northside-brandeis": "Brandeis Broncos Football: UIL District 28 & Schedule",
  "northside-brennan": "Brennan Bears Football: 2013 Final & UIL District | Texas Defined",
  "northside-clark": "Northside Clark Football: UIL & Varsity Schedule | Texas Defined",
  "northside-harlan": "Harlan Hawks Football: District 29 & Varsity Schedule",
  "northside-holmes": "Holmes Huskies Football: UIL History & Varsity Guide | Texas Defined",
  "northside-jay": "John Jay Mustangs Football: District 14 & Varsity Guide",
  "northside-marshall": "Northside Marshall Rams Football: UIL & Varsity Schedule",
  "northside-oconnor": "Northside O’Connor Panthers Football: Schedule & UIL | Texas Defined",
  "northside-sotomayor": "Sotomayor Wildcats Football: UIL & Varsity Schedule | Texas Defined",
  "northside-stevens": "Northside Stevens Falcons Football: Schedule & UIL | Texas Defined",
  "northside-taft": "Northside Taft Raiders Football: UIL Final & Schedule",
  "northside-warren": "Northside Warren Warriors Football: Varsity & UIL Guide",
  "northwest": "Northwest Texans Football: Justin Campus & UIL District",
  "northwest-eaton": "Eaton Eagles Football: Campus, Schedule & UIL District"
});
const publisher=' | Texas Defined';
export function batch037ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch037 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch037SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch037 search/social title');
}
