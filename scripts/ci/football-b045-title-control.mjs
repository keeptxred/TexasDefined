import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B045_EXPECTED_TITLES=Object.freeze({"san-antonio-lee":"San Antonio LEE Volunteers Football: Schedule & UIL Guide","san-antonio-macarthur":"San Antonio MacArthur Brahmas Football: Schedule & UIL Guide","san-antonio-madison":"San Antonio Madison Mavericks Football: Schedule & UIL Guide","san-antonio-mccollum":"San Antonio McCollum Cowboys Football: Schedule & UIL Guide","san-antonio-memorial":"San Antonio Memorial Minutemen Football: Schedule & UIL Guide","san-antonio-reagan":"San Antonio Reagan Rattlers Football: Schedule & UIL Guide","san-antonio-roosevelt":"San Antonio Roosevelt Rough Riders Football: Schedule & UIL Guide","san-antonio-southside":"San Antonio Southside Cardinals Football: Schedule & UIL Guide","san-antonio-southwest":"San Antonio Southwest Dragons Football: Schedule & UIL Guide","san-antonio-veterans-memorial":"Judson Veterans Memorial Patriots Football: Schedule & UIL Guide","san-antonio-wagner":"San Antonio Wagner Thunderbirds Football: Schedule & UIL Guide","san-antonio-young-mens-leadership":"San Antonio YMLA Lions Football: Schedule & UIL Guide","san-augustine":"San Augustine Wolves Football: Schedule & UIL Guide | Texas Defined","san-benito":"San Benito Greyhounds Football: Schedule & UIL Guide | Texas Defined","san-diego":"San Diego Vaqueros Football: Schedule & UIL Guide | Texas Defined","san-elizario":"San Elizario Eagles Football: Schedule & UIL Guide | Texas Defined","san-marcos":"San Marcos Rattlers Football: Schedule & UIL Guide | Texas Defined","san-saba":"San Saba Armadillos Football: Schedule & UIL Guide | Texas Defined","sanderson":"Sanderson Eagles Football: Schedule & UIL Guide | Texas Defined","sanford-fritch":"Sanford-Fritch Eagles Football: Schedule & UIL Guide | Texas Defined","sanger":"Sanger Indians Football: Schedule & UIL Guide | Texas Defined","santa-anna":"Santa Anna Mountaineers Football: Schedule & UIL Guide","santa-fe":"Santa Fe Indians Football: Schedule & UIL Guide | Texas Defined"});
const publisher=' | Texas Defined';
export function batch045ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch045 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch045SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch045 search/social title');
}
