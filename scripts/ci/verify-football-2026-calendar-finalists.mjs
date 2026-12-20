import assert from 'node:assert/strict';
import {test} from 'node:test';
import {texasHighSchoolFootball2026CalendarArticle as article} from '../../src/data/fixtures/texas-high-school-football-2026-calendar.ts';

test('2026 UIL calendar distinguishes the 24 finalists from 12 championship games', () => {
  const source = "https://www.uiltexas.org/football/state";
  const serialized = JSON.stringify(article);
  assert.ok(serialized.includes(source), 'Preserve first-party UIL championship schedule');
  assert.ok(serialized.includes("Five playoff rounds narrow the field to 24 teams, two in each of the 12 state championship games at AT&T Stadium in Arlington, December 16–19."), 'Preserve venue, dates and exactly two teams per game');
  assert.doesNotMatch(serialized, /(?:twelve|12) finalists/i);
  const slots = [...serialized.matchAll(/\b([1-6]A Division II?) at /g)].map(match => match[1]);
  assert.equal(slots.length, 12);
  assert.equal(new Set(slots).size, 12);
});
