import assert from 'node:assert/strict';
// Literal, independently audited metadata expectations, in exact roster order.
// Production buildMeta preserves the full primary title without the optional
// publisher suffix when it alone fits the 68-character TexasDefined envelope.
export const B036_EXPECTED_TITLES=Object.freeze({
  "mount-pleasant": "Mount Pleasant Tigers Football: Schedule & UIL Playoffs",
  "mount-vernon": "Mount Vernon Tigers Football: UIL District & Playoff History",
  "muenster": "Muenster Hornets Football: State Titles & UIL District",
  "muleshoe": "Muleshoe Football: UIL Championship & Varsity Schedule",
  "mullin": "Mullin Bulldogs Football: UIL Six-Man District & History",
  "munday": "Munday Moguls Football: Tenaha Finals & UIL District | Texas Defined",
  "nacogdoches": "Nacogdoches Dragons Football: Schedule & District Guide",
  "natalia": "Natalia Mustangs Football: Schedule & Homecoming Guide",
  "navasota": "Navasota Rattlers Football: State Titles & UIL Schedule",
  "nazareth": "Nazareth Swifts Football: UIL Six-Man & Game Sources | Texas Defined",
  "nederland": "Nederland Bulldogs Football: 1957 Title & UIL District",
  "needville": "Needville Blue Jays Football: Campus & Varsity Schedule",
  "nevada-community": "Community Braves Football: First 5A Season & Schedule",
  "new-boston": "New Boston Lions Football: UIL History & Varsity Schedule",
  "new-braunfels": "New Braunfels Unicorns Football: Finals & District Guide",
  "new-braunfels-christian": "New Braunfels Christian Wildcats Football & TAPPS Guide",
  "new-braunfels-long-creek": "Long Creek Dragons Football: First UIL District Season",
  "new-caney": "New Caney Eagles Football: Campus, UIL District & Schedule",
  "new-caney-porter": "Porter Spartans Football: UIL Division Change & Schedule",
  "new-caney-west-fork": "West Fork Gators Football: Campus & UIL District Guide",
  "new-deal": "New Deal Lions Football: 2018 Final & Varsity Schedule",
  "new-home": "New Home Leopards Football: Schedule & Historic Six-Man",
  "new-london-west-rusk": "West Rusk Raiders Football: New London & UIL District",
  "new-waverly": "New Waverly Bulldogs Football: Schedule & UIL Playoffs",
  "newcastle": "Newcastle Bobcats Football: 1951 Final & Six-Man Guide"
});
const publisher=' | Texas Defined';
export function batch036ExpectedFromAuthored(title){
  assert.equal(typeof title,'string');
  assert.ok(title.trim()===title && title.length>0 && !/\s{2,}|[\r\n]|\|/.test(title),'expected clean unbranded authored title');
  assert.ok(title.length<=68,'Batch036 must never accept a clipped authored title');
  return title.length+publisher.length<=68 ? title+publisher : title;
}
export function assertBatch036SearchTitle(actual,expected){
  assert.equal(actual,expected,'exact governed Batch036 search/social title');
}
