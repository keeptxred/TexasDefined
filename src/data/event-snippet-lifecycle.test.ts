import assert from "node:assert/strict";
import test from "node:test";
import { resolveEventSnippet } from "./event-snippet-lifecycle.ts";
import { cleanMetaDescription } from "../lib/seo-snippet-trim.ts";

const heart = {
  canonicalPath: "/event/heart-o-texas-fair-rodeo",
  title: "Heart O' Texas Fair & Rodeo 2026: Dates, Schedule & Tickets",
  description: "The 2026 Heart O' Texas Fair & Rodeo runs Oct. 8-18 in Waco.",
  eventName: "Heart O' Texas Fair & Rodeo",
  eventOccurrenceEndDate: "2026-10-18",
};

test("confirmed end date remains current through Texas-local final event day", () => {
  assert.deepEqual(resolveEventSnippet(heart, "2026-10-18"), {
    title: heart.title,
    description: heart.description,
  });
});

test("expired event edition is not advertised as upcoming", () => {
  const result = resolveEventSnippet(heart, "2026-10-19");
  assert.equal(result.title, "Heart O' Texas Fair & Rodeo: Visitor Guide & Next Dates");
  assert.doesNotMatch(result.description, /2026|Oct\. 8-18/);
  assert.match(result.description, /confirm the next schedule/);
});

test("already-ended Floresville multi-window edition loses the 2026 ticket claim", () => {
  const source = {
    canonicalPath: "/event/floresville-peanut-festival",
    title: "Floresville Peanut Festival 2026: Dates, Schedule & Tickets",
    description: "Plan the 2026 Floresville Peanut Festival with tickets.",
    eventName: "Floresville Peanut Festival",
    eventOccurrenceEndDate: "2026-10-10",
  };
  const snippet = resolveEventSnippet(source, "2026-10-14");
  assert.equal(snippet.title, "Floresville Peanut Festival: Visitor Guide & Next Dates");
  assert.doesNotMatch(snippet.description, /2026|tickets/i);
});

test("a documented future edition retains its current year and description", () => {
  const future = {
    ...heart,
    title: "Heart O' Texas Fair & Rodeo 2027: Dates & Guide",
    description: "The 2027 edition has organizer-confirmed dates.",
    eventOccurrenceEndDate: "2027-10-17",
  };
  assert.deepEqual(resolveEventSnippet(future, "2026-10-19"), {
    title: future.title, description: future.description,
  });
});

test("projected next-year wording survives an expired previous occurrence", () => {
  const projected = {
    ...heart,
    title: "Heart O' Texas Fair & Rodeo 2027: Projected Dates & Guide",
    description: "The projected 2027 planning window is not confirmed.",
  };
  assert.deepEqual(resolveEventSnippet(projected, "2026-10-19"), {
    title: projected.title, description: projected.description,
  });
});

test("non-event editorial pages and events without known end dates are untouched", () => {
  const editorial = { ...heart, canonicalPath: "/article/texas-rivers-explained" };
  const missingDate = { ...heart, eventOccurrenceEndDate: null };
  assert.deepEqual(resolveEventSnippet(editorial, "2026-10-19"), { title: heart.title, description: heart.description });
  assert.deepEqual(resolveEventSnippet(missingDate, "2026-10-19"), { title: heart.title, description: heart.description });
});

test("State Fair standalone route retains officially published 2027 dates until the final day", () => {
  const stateFair = {
    canonicalPath: "/texas-state-fair",
    title: "State Fair of Texas 2027: Dates & Visitor Guide",
    description: "The official ticket portal lists Sept. 24–Oct. 17, 2027 at Fair Park, Dallas.",
  };
  for (const day of ["2026-10-19", "2026-12-30", "2027-10-17"]) assert.deepEqual(resolveEventSnippet(stateFair, day), {
    title: stateFair.title, description: stateFair.description,
  });
  const ended = resolveEventSnippet(stateFair, "2027-10-18");
  assert.equal(ended.title, "State Fair of Texas: Visitor Guide & Next Dates");
  assert.doesNotMatch(ended.description, /2027|Sept\. 24/);
});

test("ended Texas Rose Festival edition must not keep a 2026 search snippet", () => {
  const roseFestival2026 = {
    canonicalPath: "/event/texas-rose-festival",
    title: "Texas Rose Festival 2026: Tyler Dates, Parade & Schedule",
    description: "Plan the 2026 Texas Rose Festival in Tyler with dates and tickets.",
    eventName: "Texas Rose Festival",
    eventOccurrenceEndDate: "2026-10-18",
  };
  const expired = resolveEventSnippet(roseFestival2026, "2026-10-29");
  assert.equal(expired.title, "Texas Rose Festival: Visitor Guide & Next Dates");
  assert.doesNotMatch(expired.description, /2026|tickets/i);
  const evergreen = { ...roseFestival2026,
    title: "Texas Rose Festival Tyler: Parade, Coronation & Guide",
    description: "Plan the Texas Rose Festival and confirm the next official schedule." };
  assert.deepEqual(resolveEventSnippet(evergreen, "2026-10-29"), {
    title: evergreen.title, description: evergreen.description,
  });
});

test("Bands of America San Antonio Nov 6–7 snippet expires after the confirmed event", () => {
  const superRegional = {
    canonicalPath: "/event/bands-of-america-san-antonio-super-regional",
    title: "Bands of America San Antonio Super Regional 2026: Nov. 6–7",
    description: "Bands of America San Antonio runs Nov. 6–7, 2026 at the Alamodome. Check prelims and finals schedules, ticket options, parking and official event links.",
    eventName: "Bands of America San Antonio Super Regional Championship",
    eventOccurrenceEndDate: "2026-11-07",
  };
  assert.deepEqual(resolveEventSnippet(superRegional, "2026-11-07"), {
    title: superRegional.title,
    description: superRegional.description,
  });
  const expired = resolveEventSnippet(superRegional, "2026-11-08");
  assert.equal(expired.title, "Bands of America San Antonio Super Regional Championship: Visitor Guide & Next Dates");
  assert.doesNotMatch(expired.description, /2026|Nov\\. 6/);
  assert.match(expired.description, /confirm the next schedule/);
});

test("non-events and events without valid occurrence dates do not evaluate the Texas clock", () => {
  const clock = () => { throw new Error("unexpected date calculation"); };
  for (const canonicalPath of [undefined, "/destination/mount-bonnell", "/article/texas-events-guide"]) {
    assert.deepEqual(resolveEventSnippet({ ...heart, canonicalPath }, clock), {
      title: heart.title, description: heart.description,
    });
  }
  for (const eventOccurrenceEndDate of [undefined, "unknown"]) {
    assert.deepEqual(resolveEventSnippet({ ...heart, eventOccurrenceEndDate }, clock), {
      title: heart.title, description: heart.description,
    });
  }
});

test("dated event routes evaluate the live clock once and preserve the existing cutoff", () => {
  for (const canonicalPath of [heart.canonicalPath, "/texas-state-fair"]) {
    for (const date of ["2026-10-18", "2026-10-19"]) {
      const input = { ...heart, canonicalPath };
      let calls = 0;
      assert.deepEqual(resolveEventSnippet(input, () => { calls++; return date; }),
        resolveEventSnippet(input, date));
      assert.equal(calls, 1);
    }
  }
});

test("expired Crossroads preserves its entity title and complete archived description", () => {
  const source = {
    canonicalPath: "/event/crossroads-of-texas-country-festival",
    title: "Crossroads of Texas GO TEXAN Country Festival 2026: Date & Schedule",
    description: "The 2026 edition is October 24.",
    eventName: "Crossroads of Texas GO TEXAN Country Festival",
    eventOccurrenceEndDate: "2026-10-24",
  };
  assert.deepEqual(resolveEventSnippet(source, "2026-10-24"), {
    title: source.title,
    description: source.description,
  });
  const faded = resolveEventSnippet(source, "2026-10-25");
  assert.equal(faded.title, "Crossroads of Texas GO TEXAN Country Festival");
  assert.equal(faded.description, "The last Crossroads of Texas GO TEXAN Country Festival has ended. See the visitor guide and check the official organizer for the next schedule.");
  assert.equal(cleanMetaDescription(faded.description), faded.description);
  assert.doesNotMatch(faded.title, /:$/);
  assert.doesNotMatch(faded.description, /2026|tickets/i);
});


test("exact expired event snippets retain complete source-backed cautions", () => {
  const rows = [
    {
      "canonicalPath": "/event/austin-trail-of-lights",
      "title": "Austin Trail of Lights 2026: Dates & Austin Guide",
      "description": "Austin Trail of Lights 2026 in Austin, Texas: latest confirmed dates, official sources and practical planning while the next occurrence is pending.",
      "eventName": "Austin Trail of Lights 2026",
      "eventOccurrenceEndDate": "2026-12-23",
      "expectedTitle": "Austin Trail of Lights: Visitor Guide & Next Dates",
      "expectedDescription": "Austin Trail of Lights has ended. Review Zilker Park visitor guidance and confirm the next schedule with the official organizer before traveling."
    },
    {
      "canonicalPath": "/event/bands-of-america-san-antonio-super-regional",
      "title": "Bands of America San Antonio Super Regional 2026: Nov. 6–7",
      "description": "Bands of America San Antonio runs Nov. 6–7, 2026 at the Alamodome. Check prelims and finals schedules, ticket options, parking and official event links.",
      "eventName": "Bands of America San Antonio Super Regional Championship",
      "eventOccurrenceEndDate": "2026-11-07",
      "expectedTitle": "Bands of America San Antonio Super Regional Championship: Visitor Guide & Next Dates",
      "expectedDescription": "Bands of America San Antonio Super Regional has ended. Review Alamodome visitor guidance and confirm the next schedule with the official organizer."
    },
    {
      "canonicalPath": "/event/big-12-football-championship",
      "title": "Big 12 Football Championship: Dates & Arlington Guide",
      "description": "Big 12 Football Championship in Arlington, Texas: latest confirmed dates, official sources and practical planning while the next occurrence is pending.",
      "eventName": "Big 12 Football Championship",
      "eventOccurrenceEndDate": "2026-12-04",
      "expectedTitle": "Big 12 Football Championship: Dates & Arlington Guide",
      "expectedDescription": "The Big 12 announced its final football championship in Arlington. Its published date has passed; review AT&T Stadium and historical event guidance."
    },
    {
      "canonicalPath": "/event/christmas-in-gusherville",
      "title": "Christmas in Gusherville: Gladewater Holiday Open House & Visitor Guide",
      "description": "Explore Gladewater's annual Christmas in Gusherville downtown holiday open house, 2026 event highlights, tree lighting, and how to check future dates.",
      "eventName": "Christmas in Gusherville — Gladewater Holiday Open House",
      "eventOccurrenceEndDate": "2026-11-14",
      "expectedTitle": "Christmas in Gusherville — Gladewater Holiday Open House: Visitor Guide & Next Dates",
      "expectedDescription": "Gladewater’s Christmas in Gusherville has ended. Review the downtown holiday open house and confirm the next schedule with the Chamber."
    }
  ];
  for (const row of rows) {
    const { expectedTitle, expectedDescription, ...input } = row;
    assert.deepEqual(resolveEventSnippet(input, row.eventOccurrenceEndDate), {
      title: input.title, description: input.description,
    });
    const expired = resolveEventSnippet(input, "2026-12-29");
    assert.deepEqual(expired, { title: expectedTitle, description: expectedDescription });
    assert.equal(cleanMetaDescription(expired.description), expectedDescription);
    assert.doesNotMatch(expired.description, /tickets|on sale/i);
    const future = {
      ...input,
      title: "A newly documented edition in 2027",
      description: "The official organizer has newly confirmed a future edition.",
      eventOccurrenceEndDate: "2027-06-01",
    };
    assert.deepEqual(resolveEventSnippet(future, "2026-12-29"), {
      title: future.title, description: future.description,
    });
    const otherHistoricalDate = {
      ...input,
      eventOccurrenceEndDate: "2025-12-01",
      title: input.eventName + " 2025: Dates & Guide",
      description: "The last edition was in 2025.",
    };
    assert.notEqual(resolveEventSnippet(otherHistoricalDate, "2026-12-29").description, expectedDescription);
    const missing = { ...input, eventOccurrenceEndDate: null };
    assert.deepEqual(resolveEventSnippet(missing, "2026-12-29"), {
      title: input.title, description: input.description,
    });
  }
  const finalChampionship = rows.find(row => row.canonicalPath === "/event/big-12-football-championship");
  assert.ok(finalChampionship);
  assert.doesNotMatch(resolveEventSnippet(finalChampionship, "2026-12-29").description, /next (?:schedule|occurrence)|2027/i);
});
