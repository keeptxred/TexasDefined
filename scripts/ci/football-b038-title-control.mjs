import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B038_EXPECTED_TITLES=Object.freeze({
  "northwest-nelson": "Byron Nelson Bobcats Football: UIL District & Schedule",
  "oakridge-arlington": "Oakridge Owls Football: SPC Championship & Schedule | Texas Defined",
  "oakwood": "Oakwood Panthers Football: Six-Man & 2024 State Final",
  "odem": "Odem Owls Football: UIL History & Varsity Schedule | Texas Defined",
  "odessa": "Odessa Bronchos Football: 1946 Title & UIL Schedule | Texas Defined",
  "odessa-compass-academy": "Compass Academy Cougars Football: Odessa & UIL Guide | Texas Defined",
  "odessa-permian": "Permian Panthers Football: UIL Titles & District 2 | Texas Defined",
  "odonnell": "O’Donnell Eagles Football: Six-Man & UIL Schedule | Texas Defined",
  "oglesby": "Oglesby Tigers Football: Six-Man Final & UIL Schedule",
  "olfen": "Olfen Mustangs Six-Man Football: Current Source Guide",
  "olney": "Olney Cubs Football: Schedule & UIL Guide | Texas Defined",
  "olton": "Olton Mustangs Football: Schedule & UIL Guide | Texas Defined",
  "omaha-pewitt": "Pewitt Brahmas Football: Schedule & UIL Guide | Texas Defined",
  "orange-grove": "Orange Grove Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "orange-little-cypress-mauriceville": "Little Cypress-Mauriceville Bears Football: Schedule & UIL Guide",
  "orangefield": "Orangefield Bobcats Football: Schedule & UIL Guide | Texas Defined",
  "ore-city": "Ore City Rebels Football: Schedule & UIL Guide | Texas Defined",
  "overton": "Overton Mustangs Football: Schedule & UIL Guide | Texas Defined",
  "ozona": "Ozona Lions Football: Schedule & UIL Guide | Texas Defined",
  "paducah": "Paducah Dragons Football: Schedule & UIL Guide | Texas Defined",
  "paint-rock": "Paint Rock Indians Football: Schedule & UIL Guide | Texas Defined",
  "palacios": "Palacios Sharks Football: Schedule & UIL Guide | Texas Defined",
  "palestine": "Palestine Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "palestine-westwood": "Westwood Panthers Football: Schedule & UIL Guide | Texas Defined",
  "palmer": "Palmer Bulldogs Football: Schedule & UIL Guide | Texas Defined"
});
const publisher=' | Texas Defined';
export function batch038ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch038 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch038SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch038 search/social title');
}
