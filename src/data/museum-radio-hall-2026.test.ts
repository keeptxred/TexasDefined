import { additionalBroadcastArchiveImages, reviewedBroadcastArchiveRights } from "./broadcast-museum-archive";
import { broadcastMuseumEditorialIllustration, broadcastMuseumBuildingRendering } from "./broadcast-museum-editorial-illustration";
import { describe, expect, it } from "vitest";
import { museumAuthorityDossiers } from "./museum-authority-network";
import { museumVisitorFaqs } from "./museum-visitor-faqs";
import { statewideMuseumExpansionWave4Destinations } from "./museum-expansion-statewide-wave4";

describe("Texas Broadcast Museum original 2026 radio heritage", () => {
  it("distinguishes the current entrance, announced expansion and verified visitor policy", () => {
    const slug = "texas-broadcast-museum-kilgore";
    const dossier = museumAuthorityDossiers[slug];
    const faqs = museumVisitorFaqs[slug];
    expect(dossier.reviewed).toBe("2026-12-07");
    expect(dossier.visitorStrategy).toContain("416 E Main Street");
    expect(dossier.visitorStrategy).toContain("500 E Main Street");
    expect(dossier.visitorStrategy).toContain("not confirmed");
    expect(dossier.familiesAndGroups).toContain("under 12");
    expect(faqs).toHaveLength(11);
    expect(faqs.every(faq => faq.questionOrigin === "editorial-research")).toBe(true);
    expect(faqs.find(faq => faq.question.includes("Oswald"))?.answer).toContain("does not establish");
    expect(dossier.connections.map(link => link.href)).toContain("/explore/region/piney-woods");
  });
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
  it("provides substantial, artifact-specific history with independently attributable evidence", () => {
    const museum = statewideMuseumExpansionWave4Destinations.find((entry) => entry.slug === "texas-broadcast-museum-kilgore")!;
    const story = museum.body.join(" ");
    expect(story.split(/\\s+/).length).toBeGreaterThan(1200);
    expect(Object.values(museum.bodyHeadings ?? {})).toHaveLength(8);
    expect(Object.keys(museum.bodyReferences ?? {})).toHaveLength(museum.body.length);
    for (let i = 0; i < museum.body.length; i++) {
      expect(museum.bodyReferences?.[i]?.some(ref => ref.href.startsWith("https://"))).toBe(true);
    }
    const references = Object.values(museum.bodyReferences ?? {}).flat().map(ref => ref.href);
    expect(new Set(references).size).toBeGreaterThanOrEqual(25);
    for (const term of ["Tom Potter", "WBAP-TV", "number 101", "1972", "1960s electronics", "J. D. Tippit", "2022.031.0001", "does not establish", "Studio 8", "Syracuse University", "Will Heierman", "unit 327", "Jerry Whitaker"]) expect(story).toContain(term);
    expect(references).toContain("https://emuseum.jfk.org/objects/73556/krldtv-camera-3-and-tripod-1-used-the-weekend-of-november");
    expect(references).toContain("https://www.tshaonline.org/handbook/entries/wfaa");
    expect(references).toContain("https://www.loc.gov/collections/edison-company-motion-pictures-and-sound-recordings/articles-and-essays/history-of-edison-sound-recordings/history-of-the-cylinder-phonograph/");
    expect(museumAuthorityDossiers[museum.slug].connections.some(link => link.href === "/destination/sixth-floor-museum-at-dealey-plaza")).toBe(true);
    expect(museumAuthorityDossiers["sixth-floor-museum-at-dealey-plaza"].connections.some(link => link.href === "/destination/texas-broadcast-museum-kilgore")).toBe(true);
  });
  it("keeps the supplemental AI illustration separate from documentary evidence", () => {
    const museum = statewideMuseumExpansionWave4Destinations.find(entry => entry.slug === "texas-broadcast-museum-kilgore")!;
    expect(broadcastMuseumEditorialIllustration).toEqual({
        "src": "/images/texas-broadcast-museum-editorial-illustration.webp",
        "width": 1280,
        "height": 853,
        "alt": "Illustration of a vintage tabletop radio, television, microphone, studio camera and control console.",
        "caption": "AI-generated editorial illustration of vintage broadcasting equipment; not a photograph of the Texas Broadcast Museum or its collection.",
        "credit": "Texas Defined · AI-generated editorial illustration"
    });
    expect(museum.hero.src).not.toContain(broadcastMuseumEditorialIllustration.src);
    expect(museum.gallery?.some(item => item.image.src.includes(broadcastMuseumEditorialIllustration.src))).toBe(false);
    expect(museum.gallery).toHaveLength(6);
    expect(additionalBroadcastArchiveImages).toHaveLength(4);
    expect(broadcastMuseumEditorialIllustration).not.toHaveProperty("license");
    expect(broadcastMuseumEditorialIllustration).not.toHaveProperty("creator");
    expect(broadcastMuseumBuildingRendering).toEqual({
        "src": "/images/texas-broadcast-museum-building-rendering.webp",
        "width": 1279,
        "height": 853,
        "alt": "AI-generated architectural rendering of the Texas Broadcast Museum’s original building at 416 E Main Street in Kilgore.",
        "caption": "AI-generated architectural approximation of the Texas Broadcast Museum’s original building at 416 E Main Street, based on reference imagery published in Radio World on December 13, 2024. Not a documentary photograph, current exterior verification, or a wayfinding image.",
        "credit": "Texas Defined · AI-generated architectural rendering",
        "referenceUrl": "https://www.radioworld.com/news-and-business/texas-broadcast-museum-launches-email-magazine",
        "referenceLabel": "2024 architectural reference: Radio World"
    });
    expect(broadcastMuseumBuildingRendering.src).not.toBe(broadcastMuseumEditorialIllustration.src);
    expect(museum.hero.src).not.toContain(broadcastMuseumBuildingRendering.src);
    expect(museum.gallery?.some(item => item.image.src.includes(broadcastMuseumBuildingRendering.src))).toBe(false);
    expect(broadcastMuseumBuildingRendering).not.toHaveProperty("license");
    expect(broadcastMuseumBuildingRendering).not.toHaveProperty("creator");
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
      "https://commons.wikimedia.org/wiki/File:OriginalKBTVandWFAAstationsite.jpg",
      "https://commons.wikimedia.org/wiki/File:Thomas_Edison%2C_full-length_portrait%2C_seated%2C_facing_front%2C_with_phonograph_LCCN89714876.jpg",
      "https://commons.wikimedia.org/wiki/File:Edison's_phonograph%2C_Experimental_Dept.%2C_Orange%2C_N.J_LCCN2003665156.jpg",
      "https://commons.wikimedia.org/wiki/File:Kilgore_May_2016_13_(Main_Street).jpg",
    ]);
    expect(additionalBroadcastArchiveImages).toHaveLength(4);
    for (const item of additionalBroadcastArchiveImages) {
      expect(reviewedBroadcastArchiveRights(item)?.license).toMatch(/creativecommons\.org\//);
      expect(reviewedBroadcastArchiveRights({ ...item, image: { ...item.image, src: "https://example.com/unverified.jpg" } })).toBeUndefined();
      expect(item.caption).toMatch(/not (the Texas Broadcast Museum|an identified photograph)|neither the machine|does not depict/);
    }
    expect(museum.gallery?.[0]?.caption).toContain("not verified as that individual vehicle");
    expect(museum.gallery?.[1]?.caption).toContain("not the public museum entrance");
    expect(museum.gallery?.[1]?.image.credit).toContain("CC BY-SA 3.0");
  });
});
