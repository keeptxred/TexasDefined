import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

/** Focused authority release guard: five editorial hubs, no site-wide crawl.
 * The optional production mode verifies actual deployed HTML, not Google rankings. */
const paths = {
  dogs: "src/components/dogs/DogsHubPage.tsx",
  breed: "src/components/dogs/DogBreedPage.tsx",
  breedData: "src/data/texas-dogs-breed-care.ts",
  dogSlugs: "src/data/texas-dogs.ts",
  dogServer: "src/data/texas-dogs.server.ts",
  sports: "src/routes/sports.lazy.tsx",
  category: "src/components/editorial/CategoryPage.tsx",
  football: "src/routes/sports.friday-night-lights.lazy.tsx",
  hunt: "src/components/hunting/HuntingPublicAccessPlanner.tsx",
  huntingHub: "src/components/hunting/HuntingAuthority.tsx",
  tailgate: "src/routes/texas-tailgating-guide.lazy.tsx",
  tailgateHead: "src/routes/texas-tailgating-guide.tsx",
};
const source = Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([key, file]) => [key, await readFile(file, "utf8")])));
const includesAll = (key, markers) => {
  for (const marker of markers) assert.ok(source[key].includes(marker), `${paths[key]} missing required authority contract: ${marker}`);
};
includesAll("dogs", ["navigation-texas-dogs.svg?no-inline", "Texas Dogs Defined editorial illustration", "Pick the outing before you pack for the dog", "https://www.dshs.texas.gov/notifiable-conditions/zoonosis-control/zoonosis-control-diseases-and-conditions/rabies", "https://www.cdc.gov/harmful-algal-blooms/prevention/preventing-pet-and-livestock-illnesses.html", "Texas dog life: parks, heat, travel and breeds", "Plan a safe Texas dog outing in four checks", "texas-dog-heat-safety", "adopting-a-dog-in-texas", "Texas dog life: useful first, funny when it fits"]);
assert.ok(source.dogs.indexOf("From the Dog Desk") < source.dogs.indexOf("Choosing a breed"), "Dog care must lead breed catalog");
includesAll("dogs", ['style={{ listStyleType: "decimal", listStylePosition: "inside" }}', "<strong>Heat and pavement.", "<strong>Actual pet access.", "<strong>Wildlife and water.", "<strong>Backup plan."]);
assert.ok(!/<strong>[1-4]\. (Heat and pavement|Actual pet access|Wildlife and water|Backup plan)\./.test(source.dogs), "Do not duplicate numbers inside semantic ordered list");
assert.ok(!source.dogs.includes("is built to grow into"), "Do not substitute aspirational editorial filler for current coverage");
assert.ok(source.dogs.indexOf("Choosing a breed") < source.dogs.indexOf("Creative ideas · separate from care guidance"), "Shirt concepts must not lead care");
includesAll("breed", ["breed.care.movement", "breed.care.coatAndHome", "breed.care.texasPlan", "breed.care.sourceUrl", "Texas heat-safety guide"]);
includesAll("dogServer", ["care: DOG_BREED_CARE[breed.slug]", "Texas Dogs Guide: Heat Safety, Parks, Travel & Breeds"]);
const slugs = [...source.dogSlugs.matchAll(/^  "([a-z-]+)",$/gm)].map(x => x[1]);
assert.equal(slugs.length, 12, "Expected the governed twelve breeds");
for (const slug of slugs) assert.ok(source.breedData.includes('"' + slug + '": { movement:'), "Missing original care entry for " + slug);
assert.equal((source.breedData.match(/sourceUrl: "https:\/\/www.akc.org\/dog-breeds\//g) ?? []).length, slugs.length);
includesAll("category", ["showDestinations = true", "showDestinations && destinations.length > 0", "beforeStories?: ReactNode", "{beforeStories}", "title={featuredTitle}"]);
assert.ok(source.category.indexOf("{beforeStories}") < source.category.indexOf("{lead &&"), "Discovery content must precede featured story");
includesAll("sports", ["https://www.ncaa.com/scoreboard/football/fbs", "https://www.nba.com/schedule", "https://www.rodeohouston.com/event-calendar/", "https://circuitoftheamericas.com/events/", "showDestinations={false}", "What are you planning to follow or visit?", "/sports-venues/college-sports", "/sports-venues/motorsports", "/sports/softball", "beforeStories={sportFirstNavigation}", 'featuredTitle="Featured from the sports desk"']);
includesAll("football", ["high-school-football-hero.jpg", "not documentary photography of a specific team", "Why the playoff path changes by classification", "6A, Divisions I and II", "Curated matchups & documented scores (not a live statewide scoreboard)", "Don't mistake a curated matchup archive", "https://www.uiltexas.org/football/playoff-brackets"]);
includesAll("hunt", ["Four checks before you treat an area as available", "Match legal game and dates", "Confirm the exact boundaries"]);
assert.ok(!source.huntingHub.includes("return <main>") && !source.huntingHub.includes("</main>"),
  "Hunting hub/topic components must not add nested main landmarks under the app shell");
includesAll("tailgate", ["Three trips, three very different packing decisions", "A comparison that changes your packing list", "AT&amp;T Stadium · Arlington", "9 feet wide by 12 feet deep", "arlington-tailgate-diagram-desc", "Original TexasDefined dimensional diagram", "Houston Texans · NRG Stadium", "FoodSafety.gov", "https://www.foodsafety.gov/blog/game-day-food-safety-tips", "40°F or below", "one hour when outside temperatures exceed 90°F"]);
// The visible, scoped review note is part of the page. Keep it aligned with
// the source ledger, without equating every later editorial change with a fact review.
const refreshLedger = JSON.parse(await readFile("ops/editorial/five-authority-refresh-groups.json", "utf8"));
const tailgateReviews = refreshLedger.groups.filter(group => group.path === "/texas-tailgating-guide");
assert.equal(tailgateReviews.length, 1, "Tailgating needs one source-ledger entry");
const today = new Date().toISOString().slice(0, 10);
const assertDate = (value, label) => {
  assert.match(value ?? "", /^\d{4}-\d{2}-\d{2}$/, label + " must be an ISO date");
  const day = new Date(value + "T00:00:00Z");
  assert.ok(Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value && value <= today,
    label + " must be a real, non-future date");
  return day;
};
const ledgerDate = tailgateReviews[0].lastFactReviewAt;
const reviewed = assertDate(ledgerDate, "Tailgating ledger review");
const displayDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC", month: "long", day: "numeric", year: "numeric",
}).format(reviewed);
includesAll("tailgate", ["AT&T Stadium parking, Texas A&M general tailgating rules and federal game-day food safety were reviewed " + displayDate + "; other venue references retain their earlier checks."]);
const publishedDates = [...source.tailgateHead.matchAll(/\bdateModified\s*:/g)];
assert.equal(publishedDates.length, 1, "Tailgating structured metadata needs one dateModified");
const modified = /^dateModified\s*:\s*["'](\d{4}-\d{2}-\d{2})["']\s*,/.exec(source.tailgateHead.slice(publishedDates[0].index))?.[1];
assertDate(modified, "Tailgating dateModified");
assert.ok(modified >= ledgerDate, "Tailgating dateModified must cover the visible review update");
console.log("PASS five-hub focused authority content, source and topical-scope guards");

if (process.argv.includes("--production")) {
  const checks = [
    ["/hunting", ["Texas", "TPWD"]],
    ["/dogs", ["Texas dog life", "parks"]],
    ["/sports", ["Texas sports", "Choose the sport first"]],
    ["/sports/friday-night-lights", ["Friday Night Lights", "Curated matchups"]],
    ["/texas-tailgating-guide", ["Tailgating in Texas", "AT&T Stadium"]],
  ];
  const failed = [];
  for (const [path, needles] of checks) {
    try {
      const response = await fetch("https://texasdefined.com" + path, {
        headers: { "User-Agent": "TexasDefined-Five-Hub-Authority-Monitor/1.0" },
        signal: AbortSignal.timeout(25000),
      });
      assert.equal(response.status, 200, `${path} HTTP ${response.status}`);
      const html = await response.text();
      assert.ok(html.length > 800, `${path} unexpectedly empty`);
      assert.ok(html.includes('rel="canonical"') || html.includes('rel=\"canonical\"'), `${path} missing canonical`);
      for (const needle of needles) assert.ok(html.includes(needle), `${path} missing deployed marker ${needle}`);
      if (path === "/sports") {
        const discoveryAt = html.indexOf("What are you planning to follow or visit?");
        const featuredAt = html.indexOf("Featured from the sports desk");
        const archivedAt = html.indexOf("Archive, not current results");
        assert.ok(discoveryAt >= 0 && ((featuredAt > discoveryAt) || (archivedAt > discoveryAt)), "Sport-first navigation must precede current stories or a clearly labeled historical archive");
        assert.ok(html.includes("Find the authoritative schedule, then plan the trip"), "Sports must lead with official schedule and topical source comparisons");
        assert.ok(!html.includes("This month’s selection"), "Sports cannot present old articles as this month's selection");
      }
      if (path === "/dogs") {
        assert.ok(/<ol[^>]*style=["'][^"']*list-style-type:\s*decimal/i.test(html), "Dog outing checklist must render visible semantic decimal numbering");
        assert.ok(!html.includes("<strong>1. Heat and pavement."), "Dog outing checklist must not duplicate list numbering");
      }
      if (path === "/texas-tailgating-guide") {
        assert.ok(html.includes("https://www.foodsafety.gov/blog/game-day-food-safety-tips"), "Tailgating must link to current official game-day food safety");
        assert.ok(html.includes("9 feet wide by 12 feet deep"), "Tailgating guide must retain official 9-by-12-foot AT&T Stadium setup dimensions");
        assert.ok(html.includes("arlington-tailgate-diagram-desc") && html.includes("10 ft wide"), "Tailgating guide must render accessible dimension comparison");
        assert.ok(!html.includes("https://ask.fsis.usda.gov/article/What-is-the-Danger-Zone"), "Tailgating must not retain an intermittently inaccessible source URL");
      }
      assert.ok(!/<meta[^>]*name=["']robots["'][^>]*noindex/i.test(html), `${path} is noindex`);
      console.log("LIVE PASS " + path);
    } catch (error) {
      failed.push(`${path}: ${error.message}`);
    }
  }
  if (failed.length) throw new Error("Five-hub live verification failed:\n" + failed.join("\n"));
}
