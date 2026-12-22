import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B042_EXPECTED_TITLES=Object.freeze({
  "rice": "Rice Bulldogs Football: Schedule & UIL Guide | Texas Defined",
  "richardson": "Richardson Eagles Football: Schedule & UIL Guide | Texas Defined",
  "richardson-berkner": "Richardson Berkner Rams Football: Schedule & UIL Guide",
  "richardson-lake-highlands": "Lake Highlands Wildcats Football: Schedule & UIL Guide",
  "richardson-pearce": "J.J. Pearce Mustangs Football: Schedule & UIL Guide | Texas Defined",
  "richland-springs": "Richland Springs Coyotes Football: Schedule & UIL Guide",
  "richmond-foster": "Foster Falcons Football: Schedule & UIL Guide | Texas Defined",
  "richmond-george-ranch": "George Ranch Longhorns Football: Schedule & UIL Guide",
  "richmond-randle": "Randle Lions Football: Schedule & UIL Guide | Texas Defined",
  "richmond-tomas": "Tomas Gators Football: Schedule & UIL Guide | Texas Defined",
  "riesel": "Riesel Indians Football: Schedule & UIL Guide | Texas Defined",
  "rio-grande-city": "Rio Grande City Rattlers Football: Schedule & UIL Guide",
  "rio-grande-city-grulla": "Grulla Gators Football: Schedule & UIL Guide | Texas Defined",
  "rio-hondo": "Rio Hondo Bobcats Football: Schedule & UIL Guide | Texas Defined",
  "rio-vista": "Rio Vista Eagles Football: Schedule & UIL Guide | Texas Defined",
  "rising-star": "Rising Star Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "river-oaks-castleberry": "Castleberry Lions Football: Schedule & UIL Guide | Texas Defined",
  "riviera-kaufer": "Kaufer Seahawks Football: Schedule & UIL Guide | Texas Defined",
  "robert-lee": "Robert Lee Steers Football: Schedule & UIL Guide | Texas Defined",
  "robinson": "Robinson Rockets Football: Schedule & UIL Guide | Texas Defined",
  "robstown": "Robstown Cotton Pickers Football: Schedule & UIL Guide",
  "roby": "Roby Lions Football: Schedule & UIL Guide | Texas Defined",
  "rochelle": "Rochelle Hornets Football: Schedule & UIL Guide | Texas Defined",
  "rockdale": "Rockdale Tigers Football: Schedule & UIL Guide | Texas Defined",
  "rockport-fulton": "Rockport-Fulton Pirates Football: Schedule & UIL Guide"
});
const publisher=' | Texas Defined';
export function batch042ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch042 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch042SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch042 search/social title');
}
