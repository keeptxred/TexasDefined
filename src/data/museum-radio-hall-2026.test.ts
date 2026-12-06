import { describe, expect, it } from "vitest";
import { statewideMuseumExpansionWave4Destinations } from "./museum-expansion-statewide-wave4";

describe("Texas Broadcast Museum original 2026 radio heritage", () => {
  it("anchors Diane Day to a verified induction rather than inventing an exhibit", () => {
    const museum = statewideMuseumExpansionWave4Destinations.find((entry) => entry.slug === "texas-broadcast-museum-kilgore");
    expect(museum).toBeDefined();
    const story = (museum?.body ?? []).join(" ");
    expect(story).toContain("Diane Day");
    expect(story).toContain("November 7, 2026");
    expect(story).toContain("20 broadcasters");
    expect(story).toContain("not an ongoing daily show or guaranteed permanent Diane Day exhibit");
    expect(museum?.visitorFaqs?.[0]?.sourceUrl).toBe("https://www.trhof.net/texas-radio-hall-of-fame-announces-2026-inductees/");
    expect(museum?.visitorFaqs?.[0]?.answer).toContain("not a promise of regular ceremonies");
    expect(story).not.toContain("https://");
    expect(museum?.officialUrl).toBe("https://texasbroadcastmuseum.com/");
  });
  it("uses rights-cleared historical images and distinguishes them from the current museum", () => {
    const museum = statewideMuseumExpansionWave4Destinations.find((entry) => entry.slug === "texas-broadcast-museum-kilgore")!;
    expect(museum.hero.src).toContain("RCA_Indian_Head_test_pattern.png");
    expect(museum.hero.credit).toContain("U.S. public domain");
    expect(museum.hero.credit).toContain("not a museum photograph");
    expect(museum.body.join(" ")).toContain("not the museum's framed original");
    expect(museum.gallery?.map(item => item.sourceUrl)).toEqual([
      "https://commons.wikimedia.org/wiki/File:DuMont_Telecruiser_-_Early_TV_production_truck.jpg",
      "https://commons.wikimedia.org/wiki/File:Kilgore,_TX,_News_Herald_building_IMG_5919.JPG",
    ]);
    expect(museum.gallery?.[0]?.caption).toContain("not verified as that individual vehicle");
    expect(museum.gallery?.[1]?.caption).toContain("not the public museum entrance");
    expect(museum.gallery?.[1]?.image.credit).toContain("CC BY-SA 3.0");
  });
});
