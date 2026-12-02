import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = path => readFile(path, "utf8");
const catalog = JSON.parse(await read("src/data/generated/tpwd-events.json"));

test("TPWD snapshot contains uniquely dated, source-linked short facts only", () => {
  assert.equal(catalog.sourceUrl, "https://tpwd.texas.gov/calendar");
  assert.ok(Number.isFinite(Date.parse(catalog.generatedAt)));
  assert.ok(Array.isArray(catalog.events));
  const urls = new Set();
  for (const event of catalog.events) {
    assert.match(event.startDate, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(event.officialUrl, /^https:\/\/tpwd\.texas\.gov\/calendar\/[a-z0-9-]+\/[^/?#]+\/\d{4}-\d{2}-\d{2}$/);
    assert.equal(event.startDate, event.officialUrl.slice(-10));
    assert.doesNotMatch(event.title, /cancelled|canceled|postponed|rescheduled/i);
    assert.ok(!urls.has(event.officialUrl), "duplicate official URL: " + event.officialUrl);
    urls.add(event.officialUrl);
    assert.deepEqual(Object.keys(event).sort(), ["officialUrl", "parkKey", "startDate", "title"].sort(),
      "No copied TPWD descriptions, imagery or unsupported fields");
  }
});

test("county/city park records retain official TPWD identifiers and render only lazy local activities", async () => {
  const source = await read("src/data/state-park-county-index.ts");
  assert.ok(source.includes("officialUrl: park.officialUrl"), "county index must preserve TPWD source URL");
  assert.ok(source.includes("officialUrl: park.officialUrl }"), "city index must preserve TPWD source URL");

  const component = await read("src/components/content/CountyStateParks.tsx");
  assert.match(component, /lazy\(\(\) => import\("\.\/CountyTpwdActivities"\)/);
  assert.match(component, /<CountyTpwdActivities parks=\{parks\}/);
  assert.doesNotMatch(component, /import \{ getTpwdActivitiesForDestination \}/);

  const local = await read("src/components/content/CountyTpwdActivities.tsx");
  assert.match(local, /getTpwdActivitiesForDestination\(park, \{ limit: 10 \}\)/);
  assert.match(local, /\/events\?category=tpwd#calendar/);
  assert.match(local, /event\.officialUrl/);
  assert.doesNotMatch(local, /\/event\/\$slug|ImageObject|itemprop|<img/);
});

test("TPWD date and identity utilities remain governed by source freshness", async () => {
  const source = await read("src/data/tpwd-calendar.ts");
  assert.match(source, /getTpwdActivitiesForDestination/);
  assert.match(source, /isTpwdCalendarFresh\(now\)/);
  assert.match(source, /matchesTpwdPark\(destination, event\.parkKey\)/);
  assert.match(source, /event\.startDate >= today/);
});
