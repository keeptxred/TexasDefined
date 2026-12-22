import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B041_EXPECTED_TITLES=Object.freeze({
  "premont": "Premont Cowboys Football: Schedule & UIL Guide | Texas Defined",
  "price-carlisle": "Carlisle Indians Football: Schedule & UIL Guide | Texas Defined",
  "princeton": "Princeton Panthers Football: Schedule & UIL Guide | Texas Defined",
  "progreso": "Progreso Red Ants Football: Schedule & UIL Guide | Texas Defined",
  "prosper": "Prosper Eagles Football: Schedule & UIL Guide | Texas Defined",
  "prosper-richland": "Richland Raiders Football: Schedule & UIL Guide | Texas Defined",
  "prosper-rock-hill": "Rock Hill Blue Hawks Football: Schedule & UIL Guide | Texas Defined",
  "prosper-walnut-grove": "Walnut Grove Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "psja-memorial": "PSJA Memorial Wolverines Football: Schedule & UIL Guide",
  "psja-north": "PSJA North Raiders Football: Schedule & UIL Guide | Texas Defined",
  "psja-southwest": "PSJA Southwest Javelinas Football: Schedule & UIL Guide",
  "quanah": "Quanah Indians Football: Schedule & UIL Guide | Texas Defined",
  "queen-city": "Queen City Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "quinlan-boles": "Boles Hornets Football: Schedule & UIL Guide | Texas Defined",
  "quinlan-ford": "Ford Panthers Football: Schedule & UIL Guide | Texas Defined",
  "quitman": "Quitman Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "rains": "Rains Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "ralls": "Ralls Jackrabbits Football: Schedule & UIL Guide | Texas Defined",
  "ranger": "Ranger Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "rankin": "Rankin Red Devils Football: Schedule & UIL Guide | Texas Defined",
  "raymondville": "Raymondville Bearkats Football: Schedule & UIL Guide | Texas Defined",
  "red-oak": "Red Oak Hawks Football: Schedule & UIL Guide | Texas Defined",
  "redwater": "Redwater Dragons Football: Schedule & UIL Guide | Texas Defined",
  "refugio": "Refugio Bobcats Football: Schedule & UIL Guide | Texas Defined"
});
const publisher=' | Texas Defined';
export function batch041ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch041 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch041SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch041 search/social title');
}
