import assert from "node:assert/strict";
import { readFile, appendFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";

const config = JSON.parse(await readFile("ops/editorial/five-authority-refresh-groups.json", "utf8"));
const expectedPaths = ["/hunting", "/dogs", "/sports", "/sports/friday-night-lights", "/texas-tailgating-guide"];
assert.equal(config.schemaVersion, 1);
assert.deepEqual(config.groups.map(group => group.path), expectedPaths,
  "All five canonical hubs must remain enrolled in exactly one refresh group");
const tasks = {
  "/hunting": "src/components/hunting/HuntingAuthority.tsx",
  "/dogs": "src/components/dogs/DogsHubPage.tsx",
  "/sports": "src/routes/sports.lazy.tsx",
  "/sports/friday-night-lights": "src/routes/sports.friday-night-lights.lazy.tsx",
  "/texas-tailgating-guide": "src/routes/texas-tailgating-guide.lazy.tsx",
};
const nowDay = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
const selected = config.groups.filter(group =>
  process.argv.includes("--all") || group.runUtcWeekdays.includes(nowDay.getUTCDay()));
const issues = [];
const rows = [];
// These are changes that materially affect permit eligibility, playoff travel
// or permitted tailgate footprint. A generic HTTP 200 must never override them.
const requiredMaterialWatch = {
  "/hunting": ["TPWD APH access", "TPWD regular daily hunt"],
  "/dogs": ["TPWD pets in state parks", "CDC pet heat precautions", "Texas DSHS pet entry"],
  "/sports": ["RODEOHOUSTON events", "COTA upcoming events"],
  "/sports/friday-night-lights": ["UIL 2026 schedule", "UIL division qualification", "UIL championship schedule"],
  "/texas-tailgating-guide": ["AT&T Stadium parking"],
};
function assertDogEntryContract(content, group) {
  const resident = "dogs and cats must receive rabies vaccination by four months of age";
  const entry = "Entering Texas is a separate rule: dogs and cats 12 weeks or older need current rabies vaccination";
  const initial = "30 days after the first rabies vaccination";
  const park = "Texas state parks separately require proof of current rabies vaccination";
  for (const claim of [resident, entry, initial, park]) {
    assert.ok(content.includes(claim), "/dogs: missing distinct rabies rule: " + claim);
  }
  const source = group.officialSources.find(item => item.name === "Texas DSHS pet entry");
  assert.equal(source?.url, "https://www.dshs.texas.gov/disease-surveillance-epidemiology-section/zoonosis-control/pets/entry");
  assert.ok(content.includes('href="' + source.url + '"'), "/dogs: missing reader-visible DSHS entry link");
  for (const marker of [initial, park]) assert.ok(group.requiredLiveMarkers.includes(marker), "/dogs: missing live rule guard");
  for (const fact of ["12 weeks of age or older", "30 days must have lapsed since the initial vaccination"]) {
    assert.ok(source.watchFacts?.includes(fact), "/dogs: missing material entry source watch: " + fact);
  }
}
function assertBigBendDogContext(dogs, destination, parkSource) {
  const parkRow = dogs.match(/<tr><th[^>]*>Big Bend Ranch State Park trail<\/th>[\s\S]*?<\/tr>/g) ?? [];
  assert.equal(parkRow.length, 1, "/dogs: duplicate/missing Big Bend Ranch context");
  const parkLink = '<Link to="/destination/big-bend-ranch-state-park" className="text-primary underline">Plan your Big Bend Ranch visit</Link>';
  const policy = 'href="https://tpwd.texas.gov/state-parks/big-bend-ranch/dog-policies/"';
  assert.equal(parkRow[0].split(parkLink).length, 2, "/dogs: contextual park link missing or duplicated");
  assert.equal(dogs.split('to="/destination/big-bend-ranch-state-park"').length, 2, "/dogs: duplicate park target");
  assert.ok(parkRow[0].includes(policy), "/dogs: official policy link missing from same row");
  const guard = 'destination.slug === "big-bend-ranch-state-park" && paragraph.includes("Dogs are permitted on only certain park trails;")';
  const fragment = destination.match(/\{destination\.slug === "big-bend-ranch-state-park" && paragraph\.includes\("Dogs are permitted on only certain park trails;"\) && <>[\s\S]*?<\/>\}/g) ?? [];
  assert.equal(fragment.length, 1, "park: targeted pet paragraph guard must appear once");
  assert.ok(fragment[0].includes(policy) && fragment[0].includes('href="/dogs"') && fragment[0].includes("Plan your dog’s heat, rabies and trail safety before this visit"), "park: contextual reciprocal and direct source missing");
  assert.equal(fragment[0].split('href="/dogs"').length, 2, "park: duplicate contextual dogs link");
  assert.ok(destination.includes('destination.bodyReferences ? paragraph : <AutoEntityLinks text={paragraph} entities={graph} maxLinks={spend(4)} policy={destinationPolicy} />'), "park: preserve governed automatic entity links");
  const park = parkSource.split('"big-bend-ranch-state-park":')[1]?.split('"franklin-mountains-state-park":')[0];
  assert.ok(park && park.split("Dogs are permitted on only certain park trails;").length === 2, "park: pinned pet paragraph missing/duplicated in governing source");
  return guard;
}
for (const group of config.groups) {
  const content = await readFile(tasks[group.path], "utf8");
  if (group.path === "/dogs") {
    assertDogEntryContract(content, group);
    const [parkDestination, parkSource] = await Promise.all([
      readFile("src/routes/destination.$slug.tsx", "utf8"),
      readFile("src/data/destination-curation-batch12.ts", "utf8"),
    ]);
    assertBigBendDogContext(content, parkDestination, parkSource);
    const contextualParkLink = '<Link to="/destination/big-bend-ranch-state-park" className="text-primary underline">Plan your Big Bend Ranch visit</Link>';
    const actualParkAnchor = '<a href="/dogs" className="text-primary underline underline-offset-4">Plan your dog’s heat, rabies and trail safety before this visit</a>';
    const guard = 'destination.slug === "big-bend-ranch-state-park" && paragraph.includes("Dogs are permitted on only certain park trails;")';
    for (const [dogText, parkText, dataText] of [
      [content.replace(contextualParkLink, "") + contextualParkLink, parkDestination, parkSource],
      [content.replace(contextualParkLink, contextualParkLink + contextualParkLink), parkDestination, parkSource],
      [content, parkDestination.replace(actualParkAnchor, "") + actualParkAnchor, parkSource],
      [content, parkDestination.replace(actualParkAnchor, actualParkAnchor + actualParkAnchor), parkSource],
      [content, parkDestination.replace(guard, 'destination.slug === "other-park"'), parkSource],
      [content, parkDestination.replace(guard, 'destination.slug === "big-bend-ranch-state-park"'), parkSource],
      [content, parkDestination, parkSource.replace("Dogs are permitted on only certain park trails;", "Check rules;")],
      [content, parkDestination.replace('href="https://tpwd.texas.gov/state-parks/big-bend-ranch/dog-policies/"', 'href="https://example.com"'), parkSource],
      [content, parkDestination.replace('destination.bodyReferences ? paragraph : <AutoEntityLinks text={paragraph} entities={graph} maxLinks={spend(4)} policy={destinationPolicy} />', 'paragraph'), parkSource]
    ]) assert.throws(() => assertBigBendDogContext(dogText, parkText, dataText), "/dogs: missing or overbroad reciprocal context must fail");
    for (const [before, after] of [
      ["by four months of age", "by 12 weeks of age"],
      ["12 weeks or older", "four months or older"],
      ["30 days after the first rabies vaccination", "one day after the first rabies vaccination"],
      ["Texas state parks separately require proof of current rabies vaccination", "Texas state parks do not require vaccination proof"],
      ['href="https://www.dshs.texas.gov/disease-surveillance-epidemiology-section/zoonosis-control/pets/entry"', 'href="https://example.com"']
    ]) {
      assert.ok(content.includes(before), "/dogs: incomplete negative-test fixture");
      assert.throws(() => assertDogEntryContract(content.replace(before, after), group), "/dogs: rejected rule mutation required");
    }
    const missingWatch = JSON.parse(JSON.stringify(group));
    const entrySource = missingWatch.officialSources.find(item => item.name === "Texas DSHS pet entry");
    entrySource.watchFacts = entrySource.watchFacts.filter(fact => !fact.startsWith("30 days"));
    assert.throws(() => assertDogEntryContract(content, missingWatch), "/dogs: missing 30-day watcher must fail");
  }
  assert.ok(group.id && group.maxReviewAgeDays >= 1 && group.maxReviewAgeDays <= 90);
  assert.ok(Array.isArray(group.runUtcWeekdays) && group.runUtcWeekdays.length > 0);
  assert.ok(Array.isArray(group.officialSources) && group.officialSources.length > 0);
  for (const name of requiredMaterialWatch[group.path] || []) {
    const source = group.officialSources.find(item => item.name === name);
    assert.ok(source?.watchFacts?.length >= 1,
      group.path + ": material official-source watch absent for " + name);
  }
  assert.ok(Array.isArray(group.requiredLiveMarkers) && group.requiredLiveMarkers.length > 0);
  for (const marker of group.requiredLiveMarkers)
    assert.ok(content.includes(marker), group.path + ": required content absent from source: " + marker);
  if (group.path === "/sports") {
    assert.ok(group.currentEditorialArticle, "Current sports story must be enrolled in recurring review");
    const lead = group.currentEditorialArticle;
    const catalog = await readFile("src/data/fixtures/lazy-standalone-evergreen.ts", "utf8");
    // The archived November contract remains checked verbatim; the current lead
    // is deliberately mapped to an allowlisted fixture, never a manifest-derived path.
    const archivedSlug = "texas-sports-weekend-calendar-guide";
    const currentSlug = "texas-december-bowl-trips-2026";
    const archived = await readFile("src/data/fixtures/texas-sports-weekend-calendar-guide.ts", "utf8");
    assert.ok(catalog.includes('slug: "' + archivedSlug + '"') &&
      catalog.includes('if (slug === texasSportsWeekendCalendarGuideStub.slug)'), "Archived sports story missing from catalog/detail");
    assert.ok(archived.includes('publishedAt: "2026-11-14"'), "Do not re-date the archived November article");
    assert.ok(archived.includes('sourceUrl: "https://www.uiltexas.org/football/playoff-brackets"'), "Archived story lost official primary source");
    assert.ok(archived.split('p("').length - 1 >= 12 && archived.includes("sources: ["), "Archived analytical body or source registry absent");
    for (const url of [
      "https://www.uiltexas.org/football/playoff-brackets",
      "https://www.ncaa.com/scoreboard/football/fbs",
      "https://www.nba.com/schedule",
      "https://www.rodeohouston.com/event-calendar/",
      "https://circuitoftheamericas.com/events/",
    ]) assert.ok(archived.includes(url), "Archived sports story missing source: " + url);

    assert.equal(lead.slug, currentSlug, "Sports lead not included in the exact editorial fixture allowlist");
    const story = await readFile("src/data/fixtures/texas-december-bowl-trips-2026.ts", "utf8");
    assert.ok(catalog.includes('slug: "' + lead.slug + '"') &&
      catalog.includes('if (slug === texasDecemberBowlTrips2026Stub.slug) return import("./texas-december-bowl-trips-2026").then((module) => module.texasDecemberBowlTrips2026Article)'), "Current sports story not available through catalog and detail route");
    const expectedTitle = "Four December 2026 Bowls in Texas: Which Trip Fits?";
    assert.equal(lead.expectedLiveTitle, expectedTitle, "Sports lead title does not match the reviewed feature");
    for (const source of [catalog, story]) {
      assert.ok(source.includes('title: ' + JSON.stringify(expectedTitle)), "Reviewed sports lead title missing");
      assert.ok(source.includes('publishedAt: "' + lead.publishedAt + '"'), "Current sports publication date disagrees with reviewed manifest");
    }
    assert.ok(story.includes('sourceUrl: ' + JSON.stringify("https://www.armedforcesbowl.com/new-and-media/utsa-and-air-force-to-meet-in-24th-annual-lockheed-martin-armed-forces-bowl")), "Current sports story missing official primary source");
    assert.equal(lead.maxLeadAgeDays, 35, "Do not extend the sports archive limit");
    assert.equal(lead.newsEndsAt, "2027-01-01T06:00:00.000Z", "Do not extend the December event coverage deadline");
    assert.ok(content.includes(JSON.stringify(currentSlug) + ': ' + JSON.stringify(lead.newsEndsAt)), "Hub archive deadline disagrees with source registry");
    const leadAnalyses = [...story.matchAll(/^    p\("(.+)"\),$/gm)].map(match => match[1]);
    assert.ok(new Set(leadAnalyses).size >= 12, "New sports story lacks distinct analytical paragraphs");
    for (const url of ["https://www.armedforcesbowl.com/new-and-media/utsa-and-air-force-to-meet-in-24th-annual-lockheed-martin-armed-forces-bowl","https://www.alamobowl.com/18-houston-to-face-17-oregon-in-2026-valero-alamo-bowl/","https://sunbowl.org/news-and-media/news/sun-bowl-association-selects-smu-and-no-15-ucla-to-play-in-the-93rd-annual-old-el-paso-sun-bowl","https://www.kinderstexasbowl.com/insider/2026-kinders-texas-bowl-team-announcement","https://www.ncaa.com/scoreboard/football/fbs"])
      assert.ok(story.includes(url), "New sports story missing its topic-specific source: " + url);
    assert.ok(story.includes("sources: ["), "Sports story must carry a visible primary-source registry");
    if (Date.now() >= Date.parse(lead.newsEndsAt))
      issues.push("The December bowl comparison has ended. Keep its original date in the archive and enroll a new independently sourced sports story.");

    const storyDay = Date.parse(lead.publishedAt + "T00:00:00Z");
    const storyAge = Math.floor((nowDay.getTime() - storyDay) / 86_400_000);
    assert.ok(Number.isFinite(storyDay) && storyDay <= nowDay.getTime(), "Sports lead date invalid or future");
    assert.ok(Number.isInteger(lead.renewalLeadDays) && lead.renewalLeadDays > 0 &&
      lead.renewalLeadDays <= 14, "Sports lead needs a bounded advance renewal notice");
    if (storyAge >= lead.maxLeadAgeDays - lead.renewalLeadDays)
      issues.push("Sports lead is " + storyAge + " days old with " +
        (lead.maxLeadAgeDays - storyAge) +
        " days before mandatory archive. Publish a NEW independently researched article before the deadline; never change the original publication date.");
    if (storyAge > lead.maxLeadAgeDays) issues.push("Sports lead is " + storyAge + " days old, over current editorial threshold " + lead.maxLeadAgeDays + ". Publish a substantively new sourced report; never re-date this piece.");
    assert.ok(content.includes("maxFeaturedAgeDays={35}"), "Sports must time-gate current news independently of archives");
    const category = await readFile("src/components/editorial/CategoryPage.tsx", "utf8");
    assert.ok(category.includes("Archive, not current results"), "Old sports stories must retain visibly archival labeling");
  }
  for (const item of group.officialSources) {
    assert.equal(new URL(item.url).protocol, "https:", group.path + ": unsafe official source URL");
    assert.ok(item.name && item.containsAny.length > 0, group.path + ": source contract incomplete");
    if (item.watchFacts) {
      assert.ok(Array.isArray(item.watchFacts) && item.watchFacts.length > 0,
        group.path + ": empty material-fact watch list");
      for (const phrase of item.watchFacts)
        assert.ok(typeof phrase === "string" && phrase.length >= 3,
          group.path + ": invalid watchFact for " + item.name);
    }
    assert.ok(content.includes(item.url) || group.path === "/sports",
      group.path + ": source not linked from page: " + item.url);
  }
  const reviewed = Date.parse(group.lastFactReviewAt + "T00:00:00Z");
  assert.ok(Number.isFinite(reviewed) && reviewed <= nowDay.getTime(),
    group.path + ": source review date invalid or in the future");
  const days = Math.floor((nowDay.getTime() - reviewed) / 86_400_000);
  rows.push({group:group.id,path:group.path,checked:group.lastFactReviewAt,days,
    maxDays:group.maxReviewAgeDays,selected:selected.includes(group)});
  if (days > group.maxReviewAgeDays)
    issues.push(group.path + ": source facts were not reverified in " + days +
      " days (max " + group.maxReviewAgeDays + "); HTTP reachability cannot advance editorial review date");
}
console.log("FIVE_REFRESH_GROUPS " + JSON.stringify(rows));
console.log("REFRESH_STATIC_PASS five page paths, source registries, review ages and required content");
if (process.argv.includes("--production")) {
  for (const group of config.groups) {
    try {
      const url = "https://texasdefined.com" + group.path +
        "?__td_refresh_proof=" + encodeURIComponent((process.env.GITHUB_RUN_ID || "local") + "-" + randomUUID());
      const response = await fetch(url, {
        headers: {"Cache-Control":"no-cache, no-store, max-age=0",Pragma:"no-cache",
          "User-Agent":"TexasDefined-Authority-Refresh-Registry/2026"},
        redirect:"follow", signal:AbortSignal.timeout(25000),
      });
      const html = await response.text();
      assert.equal(response.status, 200, "HTTP " + response.status);
      assert.ok(html.length > 3000 && response.url.includes("__td_refresh_proof="));
      assert.ok(html.includes('rel="canonical"') &&
        html.includes('href="https://texasdefined.com' + group.path + '"'), "Wrong live canonical");
      assert.ok(!/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html), "Unexpected noindex");
      const status = response.headers.get("cf-cache-status") || "unreported";
      const age = response.headers.get("age");
      assert.ok(!["HIT","STALE","UPDATING"].includes(status.toUpperCase()) &&
        (age === null || Number(age) === 0), "Cached HTML: " + status + ", Age " + age);
      for (const marker of group.requiredLiveMarkers)
        assert.ok(html.includes(marker), "Published hub missing current editorial marker " + marker);
      if (group.path === "/dogs") assert.ok(html.includes('href="/destination/big-bend-ranch-state-park"') && html.includes("Plan your Big Bend Ranch visit"), "Published Dogs hub missing contextual Big Bend Ranch route");
      console.log("REFRESH_LIVE_PASS " + group.path + " cache=" + status +
        " age=" + (age ?? "none") + " ray=" + (response.headers.get("cf-ray") || "unreported"));
      if (group.path === "/sports" && group.currentEditorialArticle) {
        const story = group.currentEditorialArticle;
        const currentWindow = Date.now() < Date.parse(story.newsEndsAt);
        const currentMarker = 'data-current-sports-lead="' + story.slug + '"';
        if (currentWindow) {
          assert.ok(html.includes(story.expectedLiveTitle) && html.includes(currentMarker),
            "Fresh sports story must be the featured live hub lead, not merely in the archive");
        } else {
          assert.ok(!html.includes(currentMarker) &&
            html.includes('data-archived-sports-story="' + story.slug + '"'),
            "Ended sports story must appear in the archive, never as current lead");
        }
        const storyUrl = "https://texasdefined.com/article/" + story.slug +
          "?__td_refresh_proof=" + encodeURIComponent((process.env.GITHUB_RUN_ID || "local") + "-" + randomUUID());
        try {
          const sr = await fetch(storyUrl, {
            headers: {"Cache-Control":"no-cache, no-store, max-age=0",Pragma:"no-cache",
              "User-Agent":"TexasDefined-Authority-Refresh-Registry/2026"},
            redirect:"follow",signal:AbortSignal.timeout(25000),
          });
          const sh = await sr.text();
          assert.equal(sr.status, 200, "Current sports story HTTP " + sr.status);
          const storyCache = (sr.headers.get("cf-cache-status") || "unreported").toUpperCase();
          const storyAge = sr.headers.get("age");
          assert.ok(sr.url.includes("__td_refresh_proof=") &&
            !["HIT","STALE","UPDATING"].includes(storyCache) &&
            (storyAge === null || Number(storyAge) === 0), "Cached or redirected live sports article");
          assert.ok(sh.includes('href="https://texasdefined.com/article/' + story.slug + '"'),
            "Current sports article canonical missing or mismatched");
          assert.ok(sh.includes(story.expectedLiveTitle) && sh.includes("NCAA"),
            "Current sports article body/source missing");
          assert.ok(!/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(sh), "Current sports story is noindex");
          console.log("REFRESH_LIVE_PASS /article/" + story.slug + " current sourced editorial detail");
        } catch (error) {
          issues.push("/article/" + story.slug + ": current source story not published or indexable: " + error.message);
        }
      }
      if (group.path === "/sports" && html.includes("Archive, not current results") &&
          !html.includes("Featured from the sports desk"))
        issues.push("/sports: No original article in the current 35-day feature window. Older articles are archived. Fresh source-backed magazine reporting remains required; do not re-date old copy.");
    } catch(error) {
      issues.push(group.path + ": live review: " + error.message);
    }
  }
  for (const group of selected) for (const source of group.officialSources) {
    try {
      const response = await fetch(source.url, {
        headers: {"Accept":"text/html,application/xhtml+xml",
          "User-Agent":"TexasDefined-Source-Review-Monitor/2026"},
        redirect:"follow", signal:AbortSignal.timeout(25000),
      });
      const body = await response.text();
      assert.equal(response.status, 200, "HTTP " + response.status);
      assert.ok(body.length > 250, "Official source unexpectedly empty");
      assert.ok(source.containsAny.some(needle => body.toLowerCase().includes(needle.toLowerCase())),
        "Expected topic text absent; source may have changed");
      if (source.watchFacts?.length) {
        // Inspect plain visible HTML rather than scripts, embedded JSON or stale
        // page metadata. A missing material claim is an editorial escalation,
        // not permission to silently rewrite a source-review timestamp.
        const plainText = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
          .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
          .replace(/<!--[^]*?-->/g, " ").replace(/<[^>]+>/g, " ")
          .replace(/&amp;/gi, "&").replace(/&nbsp;/gi, " ")
          .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
          .replace(/\s+/g, " ").toLowerCase();
        for (const fact of source.watchFacts)
          assert.ok(plainText.includes(fact.toLowerCase()),
            "Material published rule not found in official source: " + fact);
        console.log("REFRESH_MATERIAL_FACTS_PRESENT " + group.id + " " + source.name +
          " " + source.watchFacts.length + " watched claims (not editorial signoff)");
      }
      console.log("REFRESH_SOURCE_REACHABLE " + group.id + " " + source.name +
        " HTTP " + response.status + " bytes=" + Buffer.byteLength(body) +
        " (not editorial fact certification)");
    } catch(error) {
      issues.push(group.path + ": official " + source.name + " source not independently comparable: " + error.message);
    }
  }
}
if (process.env.GITHUB_STEP_SUMMARY) {
  const summary = ["## Five authority hubs — factual source refresh registry", "",
    "HTTP monitoring proves reachability, not a new editorial fact review.", "",
    "| Hub | Group | Last fact review | Age | Max | Source checks today |",
    "|---|---|---|---:|---:|---|",
    ...rows.map(x => "| " + x.path + " | " + x.group + " | " + x.checked +
      " | " + x.days + "d | " + x.maxDays + "d | " + (x.selected ? "Yes":"No") + " |"),
    "", "### Findings",
    ...(issues.length ? issues.map(x => "- " + x) : ["- No monitored regression found; this is not a Google approval or a new source signoff."]),
  ].join("\n");
  await appendFile(process.env.GITHUB_STEP_SUMMARY, summary + "\n");
}
if (issues.length) {
  for (const issue of issues) console.error("REFRESH_ACTION_REQUIRED " + issue);
  process.exitCode = 1;
} else console.log("REFRESH_SCHEDULE_PASS source watch and all five hub contracts; fact review dates unchanged");
