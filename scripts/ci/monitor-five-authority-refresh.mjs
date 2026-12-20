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
const sportsLeadContracts = new Map([
  ["texas-sports-weekend-calendar-guide", {
    stub: "texasSportsWeekendCalendarGuideStub",
    fixture: "src/data/fixtures/texas-sports-weekend-calendar-guide.ts",
    module: "./texas-sports-weekend-calendar-guide",
    exported: "texasSportsWeekendCalendarGuideArticle",
    primary: "https://www.uiltexas.org/football/playoff-brackets",
    sources: [
      "https://www.uiltexas.org/football/playoff-brackets",
      "https://www.ncaa.com/scoreboard/football/fbs",
      "https://www.nba.com/schedule",
      "https://www.rodeohouston.com/event-calendar/",
      "https://circuitoftheamericas.com/events/",
    ],
    minimumParagraphs: 12,
    liveBodyMarker: "Start by deciding which calendar owns the answer",
  }],
  ["houston-marathon-spectator-plan", {
    stub: "houstonMarathonSpectatorPlanStub",
    fixture: "src/data/fixtures/houston-marathon-spectator-plan.ts",
    module: "./houston-marathon-spectator-plan",
    exported: "houstonMarathonSpectatorPlanArticle",
    primary: "https://www.chevronhoustonmarathon.com/spectators/",
    sources: [
      "https://www.chevronhoustonmarathon.com/schedule/",
      "https://www.chevronhoustonmarathon.com/spectators/",
      "https://www.chevronhoustonmarathon.com/wp-content/uploads/2026/12/2027-COURSE-OPEN-CLOSE-SCHEDULE.pdf",
      "https://www.ridemetro.org/",
    ],
    minimumParagraphs: 6,
    liveBodyMarker: "Use the closure table to reject a bad transfer",
    requiredLinks: ["/sports", "/event/chevron-houston-marathon", "/county/harris"],
  }],
]);

const issues = [];
const rows = [];
// These are changes that materially affect permit eligibility, playoff travel
// or permitted tailgate footprint. A generic HTTP 200 must never override them.
const requiredMaterialWatch = {
  "/hunting": ["TPWD APH access", "TPWD regular daily hunt"],
  "/dogs": ["TPWD pets in state parks", "CDC pet heat precautions"],
  "/sports": ["RODEOHOUSTON events", "COTA upcoming events"],
  "/sports/friday-night-lights": ["UIL 2026 schedule", "UIL division qualification", "UIL championship schedule"],
  "/texas-tailgating-guide": ["AT&T Stadium parking"],
};
for (const group of config.groups) {
  const content = await readFile(tasks[group.path], "utf8");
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
    const validateSportsLead = async (enrolled) => {
      const storySpec = sportsLeadContracts.get(enrolled.slug);
      assert.ok(storySpec, "Sports lead is not explicitly enrolled in the catalog monitor");
      const stubPrefix = "const " + storySpec.stub + ": Article = {";
      const catalogParts = catalog.split(stubPrefix);
      assert.equal(catalogParts.length, 2, "Sports current story lacks its unique catalog stub");
      const stub = catalogParts[1].split("\n};", 1)[0];
      const catalogList = catalog.split("export const standaloneEvergreenStubs: Article[] = [")[1]?.split("\n];", 1)[0];
      assert.ok(catalogList?.split("\n").some(line => line.trim() === storySpec.stub + ",") &&
        catalog.includes('if (slug === ' + storySpec.stub + '.slug) return import("' + storySpec.module +
          '").then((module) => module.' + storySpec.exported + ');'),
      "Sports current story not available through catalog and detail route");
      const story = await readFile(storySpec.fixture, "utf8");
      assert.ok(story.includes("export const " + storySpec.exported + ": Article = {"), "Sports story detail export mismatch");
      const field = (body, name, value) => new RegExp('(?:^|[\\s,{])"?' + name + '"?\\s*:\\s*' +
        JSON.stringify(value).replace(/[.*+?^$\x24{}()|[\]\\]/g, "\\$&") + '(?=\\s*[,}])', 'm').test(body);
      for (const body of [stub, story]) {
        assert.ok(field(body, "slug", enrolled.slug) && field(body, "title", enrolled.expectedLiveTitle) &&
          field(body, "category", "sports"), "Sports story identity disagrees with registry or catalog");
        assert.ok(field(body, "publishedAt", enrolled.publishedAt), "Sports story published date disagrees with registry or catalog");
        assert.ok(field(body, "sourceUrl", storySpec.primary), "Sports story missing the expected official primary source");
      }
      const sources = story.match(/(?:^|\n)\s*"?sources"?\s*:\s*\[([\s\S]+?)\n\s*\],/m)?.[1];
      assert.ok(sources, "Sports story must carry a visible primary-source registry");
      for (const url of storySpec.sources) assert.ok(field(sources, "url", url), "Sports story missing source: " + url);
      const paragraphs = story.match(/\bp\("/g)?.length ?? story.match(/"type"\s*:\s*"paragraph"/g)?.length ?? 0;
      assert.ok(paragraphs >= storySpec.minimumParagraphs, "Sports story lacks distinct analytical paragraphs");
      for (const link of storySpec.requiredLinks ?? [])
        assert.ok(field(story, "href", link), "Sports story missing a contextual link: " + link);
    };

    await validateSportsLead(lead);
    if (lead.slug !== "texas-sports-weekend-calendar-guide") {
      await validateSportsLead({
        slug: "texas-sports-weekend-calendar-guide",
        publishedAt: "2026-11-14",
        expectedLiveTitle: "Texas Sports Weekends: The Calendar Check Before You Buy Tickets",
      });
    }

    assert.equal(lead.maxLeadAgeDays, 35, "Sports registry must match the fixed 35-day archive threshold");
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
      console.log("REFRESH_LIVE_PASS " + group.path + " cache=" + status +
        " age=" + (age ?? "none") + " ray=" + (response.headers.get("cf-ray") || "unreported"));
      if (group.path === "/sports" && group.currentEditorialArticle) {
        const story = group.currentEditorialArticle;
        const storySpec = sportsLeadContracts.get(story.slug);
        const visibleHub = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
        const archiveAt = visibleHub.indexOf("Earlier reporting and explainers");
        const featuredAt = visibleHub.indexOf("Featured from the sports desk");
        const isWithinLeadWindow = Date.parse(story.publishedAt + "T00:00:00Z") >= Date.now() - story.maxLeadAgeDays * 86_400_000;
        const storyHref = 'href="/article/' + story.slug + '"';
        if (isWithinLeadWindow) {
          const featuredRegion = featuredAt < 0 ? "" : visibleHub.slice(featuredAt, archiveAt > featuredAt ? archiveAt : undefined);
          assert.ok(featuredRegion.includes(storyHref) && featuredRegion.includes(story.expectedLiveTitle),
            "Fresh sports story must lead the live hub while within the 35-day window");
        } else {
          assert.ok(archiveAt >= 0 && visibleHub.slice(archiveAt).includes(storyHref), "Expired sports story is missing from the archive");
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
          assert.ok(sh.includes('href="https://texasdefined.com/article/' + story.slug + '"'),
            "Current sports article canonical missing or mismatched");
          const visibleStory = sh.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
          assert.ok(visibleStory.includes(story.expectedLiveTitle) && visibleStory.includes(storySpec.liveBodyMarker) &&
            visibleStory.includes('href="' + storySpec.primary + '"'), "Sports article body or exact official source missing");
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
