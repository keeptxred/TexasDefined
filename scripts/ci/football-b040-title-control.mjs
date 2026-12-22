import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B040_EXPECTED_TITLES=Object.freeze({
  "pettus": "Pettus Eagles Football: Schedule & UIL Guide | Texas Defined",
  "pflugerville": "Pflugerville Panthers Football: Schedule & UIL Guide | Texas Defined",
  "pflugerville-connally": "Connally Cougars Football: Schedule & UIL Guide | Texas Defined",
  "pflugerville-hendrickson": "Hendrickson Hawks Football: Schedule & UIL Guide | Texas Defined",
  "pflugerville-weiss": "Weiss Wolves Football: Schedule & UIL Guide | Texas Defined",
  "pharr-san-juan-alamo": "PSJA Battlin’ Bears Football: Schedule & UIL Guide | Texas Defined",
  "pharr-valley-view": "Valley View Tigers Football: Schedule & UIL Guide | Texas Defined",
  "pilot-point": "Pilot Point Bearcats Football: Schedule & UIL Guide | Texas Defined",
  "pittsburg": "Pittsburg Pirates Football: Schedule & UIL Guide | Texas Defined",
  "plains": "Plains Cowboys Football: Schedule & UIL Guide | Texas Defined",
  "plainview": "Plainview Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "plano": "Plano Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "plano-east": "Plano East Panthers Football: Schedule & UIL Guide | Texas Defined",
  "plano-west": "Plano West Wolves Football: Schedule & UIL Guide | Texas Defined",
  "pleasanton": "Pleasanton Eagles Football: Schedule & UIL Guide | Texas Defined",
  "ponder": "Ponder Lions Football: Schedule & UIL Guide | Texas Defined",
  "port-arthur-memorial": "Port Arthur Memorial Titans Football: Schedule & UIL Guide",
  "port-isabel": "Port Isabel Tarpons Football: Schedule & UIL Guide | Texas Defined",
  "port-lavaca-calhoun": "Calhoun Sandcrabs Football: Schedule & UIL Guide | Texas Defined",
  "port-neches-groves": "Port Neches-Groves Indians Football: Schedule & UIL Guide",
  "post": "Post Antelopes Football: Schedule & UIL Guide | Texas Defined",
  "poteet": "Poteet Aggies Football: Schedule & UIL Guide | Texas Defined",
  "poth": "Poth Pirates Football: Schedule & UIL Guide | Texas Defined",
  "pottsboro": "Pottsboro Cardinals Football: Schedule & UIL Guide | Texas Defined",
  "prairie-lea": "Prairie Lea Indians Football: Schedule & UIL Guide | Texas Defined"
});
const publisher=' | Texas Defined';
export function batch040ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch040 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch040SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch040 search/social title');
}
