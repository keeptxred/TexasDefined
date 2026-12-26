import { describe, expect, it } from "vitest";
import { somervilleClosureNotices, SOMERVILLE_GATE_ANSWER } from "./lake-somerville-closure-notices";

import { applyFiveParkAuthorityAlerts } from "./state-park-five-alert-authority";
import { STATE_PARK_MULTICOUNTY } from "./state-park-official-counties";
import type { Destination } from "./types";

const exact = { destinationSlug: "lake-somerville-state-park", status: "confirmed", sourceUrl: "https://tpwd.texas.gov/state-parks/lake-somerville/alert", notice: "TPWD lists separate Birch Creek, Nails Creek and Trailway wildlife-management hunt closures. Confirm the exact unit, dated window, Trailway exceptions and reopening with the official park before traveling." };
describe("Lake Somerville official dated closures", () => {
  const expected = [
    ["2027-01-05T21:59:59.999Z", ["birch","trailway","nails"], "upcoming"],
    ["2027-01-05T22:00:00Z", ["birch","trailway","nails"], "within-posted-window"],
    ["2027-01-08T17:59:59.999Z", ["birch","trailway","nails"], "within-posted-window"],
    ["2027-01-08T18:00:00Z", ["trailway","nails"], "upcoming"],
    ["2027-01-08T22:00:00Z", ["trailway","nails"], "within-posted-window"],
    ["2027-01-10T23:00:00Z", ["nails"], "upcoming"],
    ["2027-01-12T22:00:00Z", ["nails"], "within-posted-window"],
    ["2027-01-15T18:00:00Z", ["nails"], "within-posted-window"],
    ["2027-01-15T22:59:59.999Z", ["nails"], "within-posted-window"],
    ["2027-01-15T23:00:00Z", [], undefined],
    ["2028-01-05T22:00:00Z", [], undefined],
  ] as const;
  for (const [iso, ids, phase] of expected) it(iso, () => {
    const result = somervilleClosureNotices(Date.parse(iso),[exact]);
    expect(result.windows.map(x=>x.id)).toEqual(ids);
    expect(result.windows[0]?.phase).toBe(phase);
  });
  it("suppresses stale dates on missing, changed, duplicate or unconfirmed source snapshot", () => {
    for(const snapshot of [[],[{...exact,status:"needs-review"}],[{...exact,notice:"different"}],[{...exact,sourceUrl:"https://example.com"}],[exact,exact]]) {
      expect(somervilleClosureNotices(Date.parse("2027-01-05"),snapshot)).toEqual({status:"needs-review",windows:[]});
    }
  });
  it("does not assume either reopening or conflate unit scope", () => {
    const windows = somervilleClosureNotices(Date.parse("2027-01-01"),[exact]).windows;
    expect(windows[1].detail).toContain("first bridge");
    expect(windows[1].detail).toContain("Wolf Pond");
    expect(windows[2].detail).toContain("5 p.m. Central");
    expect(windows[2].detail).toContain("noon");
    expect(windows[2].detail).toContain("979-289-2392");
    expect(windows[2].detail).toContain("Do not plan on either as a guaranteed reopening");
    expect(SOMERVILLE_GATE_ANSWER).toContain("14222 Park Road 57");
    expect(SOMERVILLE_GATE_ANSWER).toContain("6280 FM 180");
    expect(STATE_PARK_MULTICOUNTY["lake-somerville-state-park"]).toEqual(["burleson","lee"]);
  });
  it("replaces active stale fire assertion while retaining historical caution", () => {
    const updated = applyFiveParkAuthorityAlerts({slug:"lake-somerville-state-park",officialUrl:"https://tpwd.texas.gov/state-parks/lake-somerville",body:[],visitorFaqs:[]} as unknown as Destination);
    const text = [updated.entryNote,...(updated.body??[]),...(updated.visitorFaqs??[]).map(x=>x.answer)].join(" ");
    expect(text).not.toContain("wood-only burn ban; charcoal");
    expect(text).toContain("does not establish permission");
    expect(updated.sourceCheckedAt).toBe("2026-10-17");
  });
});
