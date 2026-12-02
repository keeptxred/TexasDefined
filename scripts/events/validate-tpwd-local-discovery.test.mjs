import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { tpwdProgramPageUrl } from "../../src/data/tpwd-calendar-url.ts";

const read = path => readFile(path, "utf8");
const catalog = JSON.parse(await read("src/data/generated/tpwd-events.json"));

test("TPWD snapshot contains uniquely dated, source-linked short facts only", () => {
  assert.equal(catalog.sourceUrl, "https://tpwd.texas.gov/calendar");
  assert.ok(Number.isFinite(Date.parse(catalog.generatedAt)));
  assert.ok(Array.isArray(catalog.events));
  const urls = new Set();
  for (const event of catalog.events) {
    assert.match(event.startDate, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(event.officialUrl, /^https:\/\/tpwd\.texas\.gov\/calendar\/[a-z0-9-]+\/(?:[^/?#]+\/){0,5}[^/?#]+\/\d{4}-\d{2}-\d{2}$/);
    assert.equal(event.startDate, event.officialUrl.slice(-10));
    assert.doesNotMatch(event.title, /cancelled|canceled|postponed|rescheduled/i);
    assert.ok(!urls.has(event.officialUrl), "duplicate official URL: " + event.officialUrl);
    urls.add(event.officialUrl);
    assert.deepEqual(Object.keys(event).sort(), ["officialUrl", "parkKey", "startDate", "title"].sort(),
      "No copied TPWD descriptions, imagery or unsupported fields");
  }
});

test("outbound TPWD links use canonical program detail pages, not recurring occurrence URLs", async () => {
  assert.equal(
    tpwdProgramPageUrl("https://tpwd.texas.gov/calendar/estero-llano-grande/bird-walk/2026-12-02"),
    "https://tpwd.texas.gov/calendar/estero-llano-grande/bird-walk",
  );
  assert.equal(
    tpwdProgramPageUrl("https://tpwd.texas.gov/calendar/lockhart/not-my-programs/copy_of_kids2019-golf-club/2026-12-01"),
    "https://tpwd.texas.gov/calendar/lockhart/not-my-programs/copy_of_kids2019-golf-club",
  );
  assert.equal(
    tpwdProgramPageUrl("https://tpwd.texas.gov/calendar/davis-mountains/copy_of_Master%20Naturalist%20Hike%20-%20Friday/2026-12-04"),
    "https://tpwd.texas.gov/calendar/davis-mountains/copy_of_Master%20Naturalist%20Hike%20-%20Friday",
  );
  for (const invalid of [
    "https://tpwd.texas.gov/calendar/estero-llano-grande/bird-walk",
    "https://tpwd.texas.gov/calendar/estero-llano-grande/bird-walk/2026-02-30",
    "https://evil.example/calendar/brazos-bend/birding-hike/2026-12-04",
    "http://tpwd.texas.gov/calendar/brazos-bend/birding-hike/2026-12-04",
  ]) assert.equal(tpwdProgramPageUrl(invalid), undefined);

  const urls = catalog.events.map(event => tpwdProgramPageUrl(event.officialUrl));
  assert.ok(urls.every(Boolean), "all imported occurrences must have a valid official program detail");
  const state = await read("src/data/events/tpwd-event-records.server.ts");
  assert.ok(state.includes("officialEventUrl: officialProgramUrl"), "calendar links must use the canonical TPWD program page");
  const contextual = await read("src/data/tpwd-calendar.ts");
  assert.ok(contextual.includes("officialUrl: tpwdProgramPageUrl(event.officialUrl)"), "park and trip links must be normalized");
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

test("TPWD visitor-center calendar records use two existing verified guides, not guessed agency geography", async () => {
  const loader = await read("src/data/events/tpwd-event-records.server.ts");
  for (const marker of [
    '"texas-freshwater-fisheries-center"',
    'name: "Texas Freshwater Fisheries Center"',
    'nearestTown: "Athens"',
    'county: "Henderson County"',
    '"sea-center"',
    'name: "Sea Center Texas"',
    'nearestTown: "Lake Jackson"',
    'county: "Brazoria County"',
  ]) assert.ok(loader.includes(marker), "Expected first-party grounded center: " + marker);
  assert.ok(loader.includes("if (matches.length > 1) return undefined;"), "Ambiguous locations must not be invented");
  const places = await read("src/data/aquarium-marine-destinations-3.ts");
  const fisheries = await read("src/data/approved-attraction-authority-drafts.ts");
  assert.ok(places.includes('slug: "sea-center-texas"'));
  assert.ok(fisheries.includes('slug: "texas-freshwater-fisheries-center"'));
});
