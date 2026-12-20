import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B035_EXPECTED_TITLES=Object.freeze({
  "midland-greenwood": "Greenwood Rangers Football: Schedule & History | Texas Defined",
  "midland-lee": "Midland Lee Rebels Football: Guide & History | Texas Defined",
  "midlothian": "Midlothian Panthers Football: Schedule & Stadium | Texas Defined",
  "midlothian-heritage": "Midlothian Heritage Football: Jaguars Guide | Texas Defined",
  "milano": "Milano Eagles Football: Schedule & Travel | Texas Defined",
  "mildred": "Mildred Eagles Football: Schedule & State Final | Texas Defined",
  "miles": "Miles Bulldogs Football: Schedule & Venue Guide | Texas Defined",
  "milford": "Milford Bulldogs Six-Man Football Guide | Texas Defined",
  "millsap": "Millsap Bulldogs Football: Schedule & District | Texas Defined",
  "mineola": "Mineola Yellowjackets Football: Schedule & Titles | Texas Defined",
  "mineral-wells": "Mineral Wells Rams Football: Venues & Schedule | Texas Defined",
  "mission": "Mission Eagles Football: Battle of Conway Guide | Texas Defined",
  "mission-sharyland": "Sharyland Rattlers Football: Schedule & Stadium | Texas Defined",
  "mission-veterans-memorial": "Mission Veterans Memorial Patriots Football Guide | Texas Defined",
  "monahans": "Monahans Loboes Football: Schedule & UIL History | Texas Defined",
  "mont-belvieu-barbers-hill": "Barbers Hill Eagles Football: UIL History & Schedule | Texas Defined",
  "monte-alto": "Monte Alto Blue Devils Football: Varsity Schedule Guide",
  "montgomery": "Montgomery Bears Football: Schedule & Mo-Town Showdown",
  "montgomery-lake-creek": "Lake Creek Lions Football: Schedule & Montgomery Rivalry",
  "moody": "Moody Bearcats Football: UIL District & Varsity Dates",
  "moran": "Moran Bulldogs Football: Six-Man & UIL District Guide",
  "morgan": "Morgan Eagles Football: Six-Man Schedule & Homecoming",
  "morton": "Morton Indians Football: UIL District & 2023 Playoffs",
  "mount-calm": "Mount Calm Panthers Football: Six-Man & 2026 Playoffs",
  "mount-enterprise": "Mount Enterprise Wildcats Football: Schedule & UIL Playoffs"
});
const publisher=' | Texas Defined';
export function batch035ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch035 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch035SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch035 search/social title');
}
