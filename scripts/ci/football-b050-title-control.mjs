import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B050_EXPECTED_TITLES=Object.freeze({"turkey-valley":"Turkey Valley Patriots Football: Schedule & UIL Guide","tuscola-jim-ned":"Jim Ned Indians Football: Schedule & UIL Guide | Texas Defined","tyler":"Tyler Lions Football: Schedule & UIL Guide | Texas Defined","tyler-chapel-hill":"Tyler Chapel Hill Bulldogs Football: Schedule & UIL Guide","tyler-legacy":"Tyler Legacy Red Raiders Football: Schedule & UIL Guide","universal-city-randolph":"Randolph Ro-Hawks Football: Schedule & UIL Guide | Texas Defined","uplift-hampton-prep":"Uplift Hampton Prep Football: 2026 TCSAAL Varsity | Texas Defined","utopia":"Utopia Football: 2026 UIL Assignment Status | Texas Defined","uvalde":"Uvalde Coyotes Football: Schedule & UIL Guide | Texas Defined","valera-panther-creek":"Panther Creek Panthers Football: Schedule & UIL Guide","valley-mills":"Valley Mills Eagles Football: Schedule & Source Guide","valley-view":"Valley View Eagles Football: Schedule & Source Guide | Texas Defined","van":"Van Vandals Football: Schedule & Source Guide | Texas Defined","van-alstyne":"Van Alstyne Panthers Football: Schedule & Source Guide","van-horn":"Van Horn Eagles Football: UIL District & Schedule | Texas Defined","van-vleck":"Van Vleck Leopards Football: Schedule & Source Guide | Texas Defined","vanderbilt-industrial":"Industrial Cobras Football: Schedule & Source Guide | Texas Defined","vega":"Vega Longhorns Football: Schedule & Source Guide | Texas Defined","venus":"Venus Bulldogs Football: Schedule & Source Guide | Texas Defined","veribest":"Veribest Falcons Football: Schedule & Source Guide | Texas Defined","vernon":"Vernon Lions Football: Schedule & Source Guide | Texas Defined","vernon-northside":"Northside Indians Football: Schedule & Source Guide | Texas Defined","victoria-east":"Victoria East Titans Football: Schedule & Source Guide","victoria-west":"Victoria West Warriors Football: Schedule & Source Guide","vidor":"Vidor Pirates Football: Schedule & Source Guide | Texas Defined"});
const publisher=' | Texas Defined';
export function batch050ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch050 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch050SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch050 search/social title');
}
