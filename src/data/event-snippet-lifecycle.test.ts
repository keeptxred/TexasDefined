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

test("State Fair standalone route remains correct after October 18", () => {
  const stateFair = {
    canonicalPath: "/texas-state-fair",
    title: "State Fair of Texas 2026: Dates, Hours, Schedule & Tickets",
    description: "State Fair of Texas 2026 runs Sept. 25-Oct. 18.",
  };
  assert.deepEqual(resolveEventSnippet(stateFair, "2026-10-18"), {
    title: stateFair.title, description: stateFair.description,
  });
  const ended = resolveEventSnippet(stateFair, "2026-10-19");
  assert.equal(ended.title, "State Fair of Texas: Visitor Guide & Next Dates");
  assert.doesNotMatch(ended.description, /2026|Sept\. 25-Oct\. 18/);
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
