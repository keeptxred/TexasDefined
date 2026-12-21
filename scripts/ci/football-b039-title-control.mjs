import assert from 'node:assert/strict';
export const B039_EXPECTED_TITLES=Object.freeze({
  "pampa": "Pampa Harvesters Football: Schedule & UIL Guide | Texas Defined",
  "panhandle": "Panhandle Panthers Football: Schedule & UIL Guide | Texas Defined",
  "paradise": "Paradise Panthers Football: Schedule & UIL Guide | Texas Defined",
  "paris": "Paris Wildcats Football: Schedule & UIL Guide | Texas Defined",
  "paris-chisum": "Chisum Mustangs Football: Schedule & UIL Guide | Texas Defined",
  "paris-north-lamar": "North Lamar Panthers Football: Schedule & UIL Guide | Texas Defined",
  "parish-episcopal": "Parish Episcopal Panthers Football: TAPPS Guide | Texas Defined",
  "pasadena": "Pasadena Eagles Football: Schedule & UIL Guide | Texas Defined",
  "pasadena-dobie": "Dobie Longhorns Football: Schedule & UIL Guide | Texas Defined",
  "pasadena-memorial": "Pasadena Memorial Mavericks Football: Schedule & UIL Guide",
  "pasadena-rayburn": "Sam Rayburn Texans Football: Schedule & UIL Guide | Texas Defined",
  "pasadena-south-houston": "South Houston Trojans Football: Schedule & UIL Guide | Texas Defined",
  "pattonville-prairiland": "Prairiland Patriots Football: Schedule & UIL Guide | Texas Defined",
  "pearland": "Pearland Oilers Football: Schedule & UIL Guide | Texas Defined",
  "pearland-dawson": "Dawson Eagles Football: Schedule & UIL Guide | Texas Defined",
  "pearsall": "Pearsall Mavericks Football: Schedule & UIL Guide | Texas Defined",
  "peaster": "Peaster Greyhounds Football: Schedule & UIL Guide | Texas Defined",
  "pecos": "Pecos Eagles Football: Schedule & UIL Guide | Texas Defined",
  "penelope": "Penelope Wolverines Football: Schedule & UIL Guide | Texas Defined",
  "perrin-whitt": "Perrin-Whitt Pirates Football: Schedule & UIL Guide | Texas Defined",
  "perryton": "Perryton Rangers Football: Schedule & UIL Guide | Texas Defined",
  "petersburg": "Petersburg Buffaloes Football: Schedule & UIL Guide | Texas Defined",
  "petrolia": "Petrolia Pirates Football: Schedule & UIL Guide | Texas Defined"
});
const publisher=' | Texas Defined';
export function batch039ExpectedFromAuthored(title){assert.equal(typeof title,'string');assert.ok(title.trim()===title&&title.length>0&&!/\s{2,}|[\r\n]|\|/.test(title));assert.ok(title.length<=68);return title.length+publisher.length<=68?title+publisher:title;}
export function assertBatch039SearchTitle(actual,expected){assert.equal(actual,expected,'exact governed B039 search/social title');}
