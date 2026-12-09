/**
 * Nine source-checked, lake-specific contrasts for the published fishing
 * technique guides. TPWD reports the reservoir facts; decisions and "don't
 * infer" cautions are Texas Defined editorial analysis, not firsthand tests
 * or reports of today's fishing. Keep source titles and slugs exact.
 */
export const TECHNIQUE_RESEARCH_REVIEWED_AT = "2026-11-13" as const;

export type ReservoirComparison = {
  reviewedAt?: string;
  headline: string;
  intro: string;
  first: { lake: string; lakePath: string; sourceUrl: string; fact: string; implication: string };
  second: { lake: string; lakePath: string; sourceUrl: string; fact: string; implication: string };
  choice: string;
  limit: string;
};
export const techniqueReservoirComparisons: Record<string, ReservoirComparison> = {
  "soft-plastics": {
    headline: "A worm on Rayburn is not the same job as a worm on Canyon",
    intro: "Both reservoirs support soft-plastic presentations, but the structure and water clarity lead to different first casts.",
    first: {
      lake: "Sam Rayburn Reservoir",
      lakePath: "/fishing/lakes/sam-rayburn-reservoir",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/sam_rayburn/",
      fact: "TPWD places many summer bass around vegetation edges, man-made brush, deeper ledges and creek channels. It lists plastic worms and Carolina rigs among the usual tactics.",
      implication: "Start with a protected-hook worm around vegetation or brush; consider a Carolina rig to cover an open ledge after locating fish.",
    },
    second: {
      lake: "Canyon Lake",
      lakePath: "/fishing/lakes/canyon-lake",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/canyon/",
      fact: "TPWD describes a mostly rocky, clear-to-slightly-stained highland reservoir with no aquatic vegetation listed. Soft-plastic worms, grubs and soft jerkbaits are popular; light spinning tackle is suggested for clear main-lake water.",
      implication: "Consider a smaller, more controlled finesse presentation around a point or rocky drop instead of automatically using a heavy grass rig.",
    },
    choice: "Ask which cover you need to pass through, and whether the fish are near the bottom or suspended. Rig choice follows that answer—not the brand or color of the plastic.",
    limit: "Neither TPWD lake profile verifies a present-day bite, an exact lure weight or the success of any particular cast.",
  },
  crankbaits: {
    headline: "Rocky shoreline or offshore structure? Change the running depth",
    intro: "The same lure category serves two different parts of a reservoir. The depth you can repeatedly reach matters more than a one-size-fits-all crankbait.",
    first: {
      lake: "Lake Texoma",
      lakePath: "/fishing/lakes/lake-texoma",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/texoma/",
      fact: "TPWD recommends working crankbaits near brush and rocky shorelines in fall for largemouth and spotted bass. When bass move offshore as water warms, deeper-diving crankbaits are one option near submerged structure.",
      implication: "Start shallower when contacting a rocky bank in fall, then select a suitable deeper runner only after identifying an offshore target.",
    },
    second: {
      lake: "Canyon Lake",
      lakePath: "/fishing/lakes/canyon-lake",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/canyon/",
      fact: "TPWD names main-lake points, rocky shores and flooded timber as places where anglers work crankbaits on Canyon Lake.",
      implication: "Cast along a point or rock transition, but change line angle or choose another presentation before a deep-diving bait repeatedly hangs in timber.",
    },
    choice: "Match the lure's actual running zone to the target; note where it first contacts cover and whether that contact is useful or only fouling the hooks.",
    limit: "TPWD does not supply a universal diving-depth chart. Cast length, line and lure design alter the depth you actually reach.",
  },
  spinnerbaits: {
    headline: "Lake Fork and Sam Rayburn: two reasons to cover shallow water",
    intro: "The fishing window is more specific than the name of the bait. Cover position and season determine whether a moving spinnerbait is a sensible first search lure.",
    first: {
      lake: "Lake Fork",
      lakePath: "/fishing/lakes/lake-fork",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/fork/",
      fact: "TPWD includes spinnerbaits with shoreline lures used for largemouth bass during the spring spawning period, approximately mid-February through April.",
      implication: "Work identifiable shoreline cover with a lure that runs cleanly beside it; a wider, slow-turning blade can help keep track of the bait in stained water.",
    },
    second: {
      lake: "Sam Rayburn Reservoir",
      lakePath: "/fishing/lakes/sam-rayburn-reservoir",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/sam_rayburn/",
      fact: "TPWD says bass are generally more active for longer periods and nearer shallow water during fall, winter and spring, with spinnerbaits and crankbaits common choices.",
      implication: "Use the bait to test a shallow cover line, then switch position or presentation when fish retreat to vegetation, brush or deeper edges.",
    },
    choice: "Change one variable—blade lift, overall weight or retrieve speed—so the spinnerbait stays close to the cover you intended to fish.",
    limit: "These TPWD lake examples are not proof that every spinnerbait species listed elsewhere occurs in either reservoir or that bass are actively chasing today.",
  },
  topwater: {
    headline: "Canyon's open rock and Rayburn's cover change the surface plan",
    intro: "A surface strike is an opportunity, not a year-round guarantee. Start with light, cover and visible feeding rather than a fixed topwater schedule.",
    first: {
      lake: "Canyon Lake",
      lakePath: "/fishing/lakes/canyon-lake",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/canyon/",
      fact: "TPWD describes early-morning and evening topwater fishing for largemouth bass, with the possibility of longer surface activity on cloudy days. The lake has no aquatic vegetation listed.",
      implication: "Try a walking bait along a rocky point or a popper held near an isolated target when fish can see the surface presentation.",
    },
    second: {
      lake: "Sam Rayburn Reservoir",
      lakePath: "/fishing/lakes/sam-rayburn-reservoir",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/sam_rayburn/",
      fact: "TPWD highlights summer low-light topwater opportunities; after sunrise, bass often move toward vegetation edges, brush piles, deeper ledges and channels.",
      implication: "Fish a reachable edge at first light, then change depth or use a weedless presentation instead of continuing a surface retrieve over inactive water.",
    },
    choice: "When fish miss the bait, pause and try a changed cadence once. When surface feeding stops, inspect the next depth band before swapping colors.",
    limit: "Cloud cover and low light are habitat clues, not current conditions. Canyon Lake's TPWD profile also carries a fish-consumption advisory and zebra-mussel warning: check those notices separately.",
  },
  trolling: {
    headline: "Conroe hybrids and Texoma stripers require different searches",
    intro: "Open-water trolling works only when the target species and the lure's actual running depth agree. These two fisheries illustrate why the target comes first.",
    first: {
      lake: "Lake Conroe",
      lakePath: "/fishing/lakes/lake-conroe",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/conroe/",
      fact: "TPWD identifies trolling open water as a common way anglers target hybrid striped bass; the upper river has standing timber that can become a navigation hazard.",
      implication: "Look for open-water bait and fish before setting a repeatable, modest lure spread. Avoid treating an upper-river timber route as a normal open-water trolling lane.",
    },
    second: {
      lake: "Lake Texoma",
      lakePath: "/fishing/lakes/lake-texoma",
      sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/texoma/",
      fact: "TPWD notes that striped bass can be caught by trolling deep-running lures near main-lake river-channel flats after their spring spawning run.",
      implication: "Use channel proximity and marked fish to choose a pass, then change one variable at a time: speed, line length or lure depth.",
    },
    choice: "Write down the first successful or unsuccessful pass as boat speed, line length, approximate target depth and location. Repeat it before changing several variables together.",
    limit: "Hybrid striped bass at Conroe and striped bass at Texoma are different targets. This is not a live fish location or permission to ignore boating, gear or water-specific restrictions.",
  },
  "vertical-jigging": {
    headline:  "Amistad river runs versus Tawakoni's deep schools",
    intro:  "Select the depth band and position before choosing the spoon or slab; a migrating white bass run is not the same as a main-lake school.",
    first:  {
      lake:  "Amistad Reservoir",
      lakePath:  "/fishing/lakes/amistad-reservoir",
      sourceUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/amistad/",
      fact:  "TPWD describes white bass migrating up the rivers during the late-January-to-March spawning run, with jigging spoons among suitable lures.",
      implication:  "Locate a legal, reachable river or channel target. Use a controlled fall through the fish rather than assuming the main-lake bottom is the target."
    },
    second:  {
      lake:  "Lake Tawakoni",
      lakePath:  "/fishing/lakes/lake-tawakoni",
      sourceUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/tawakoni/",
      fact:  "TPWD advises vertical jigging with slabs or spoons off the bottom when surface-feeding striped, hybrid and white bass schools are not visible.",
      implication:  "When surface activity disappears, locate fish or structure, then work a short depth-controlled lift and fall. Move if marks disappear instead of guessing the depth."
    },
    choice:  "Start with a reachable river-run target at Amistad or a marked main-lake school at Tawakoni; record depth and drift, then change lure weight only enough to stay in the strike zone.",
    limit:  "The documented seasonal patterns are not live fish locations, measured catch rates or proof that fish always hold on the bottom.",
    reviewedAt:  "2026-12-09"
  },
  "jigs-and-minnows": {
    headline:  "Bridge crappie at Fork or vegetation and brush at Toledo Bend?",
    intro:  "Both lakes support crappie jigs and minnows, but the documented seasonal cover tells you which presentation to begin with.",
    first:  {
      lake:  "Lake Fork",
      lakePath:  "/fishing/lakes/lake-fork",
      sourceUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/fork/",
      fact:  "TPWD describes winter crappie fishing near the dam and common late-spring and early-fall fishing beneath bridges; live minnows and crappie jigs are popular.",
      implication:  "Start by finding the holding depth at an accessible bridge or winter deep-water target. Keep a jig or lawful minnow above the school, not in the timber."
    },
    second:  {
      lake:  "Toledo Bend Reservoir",
      lakePath:  "/fishing/lakes/toledo-bend-reservoir",
      sourceUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/toledo_bend/",
      fact:  "TPWD reports year-round crappie fishing with jigs and minnows, with shallow vegetation during the spring spawn and deeper brush or channels at other times.",
      implication:  "Fish the outer vegetation edge with a float or light jig in shallow conditions; search brush and channel depth before dropping vertically later in the year."
    },
    choice:  "Decide between a bridge or dam-depth target and a vegetation or brush target. Set the presentation to that depth, and confirm license, waterbody limits and lawful minnow transport before fishing.",
    limit:  "TPWD's examples are historical fishery guidance, not current bridge access or proof one bait outperforms the other. Toledo Bend has shared boundary-water rules.",
    reviewedAt:  "2026-12-09"
  },
  "live-bait": {
    headline:  "Whitney's suspended stripers versus Possum Kingdom's surface schools",
    intro:  "Even when legal live shad is appropriate, the fish's position and bait origin determine whether to suspend, free-line or change to an artificial.",
    first:  {
      lake:  "Lake Whitney",
      lakePath:  "/fishing/lakes/lake-whitney",
      sourceUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/whitney/",
      fact:  "TPWD describes summer stratification and suspended striped bass in the middle and lower lake; drift fishing or trolling with live bait is among the documented choices.",
      implication:  "Find the occupied band instead of dropping a shad automatically to the bottom. Reduce spread when drift or boat traffic prevents a controlled presentation."
    },
    second:  {
      lake:  "Possum Kingdom Reservoir",
      lakePath:  "/fishing/lakes/possum-kingdom-reservoir",
      sourceUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/possum_kingdom/",
      fact:  "TPWD advises watching for birds over surface-feeding striped bass schools and identifies live shad or artificial bait as options.",
      implication:  "Observe the school from a safe distance, then present legal forage at the fish's actual depth; use an artificial when bait sourcing or transport is impractical."
    },
    choice:  "Start with fish position, then verify bait source and transport before deciding on a weighted suspended rig or a near-surface presentation.",
    limit:  "Do not infer that live shad may be transported from one lake to another, or that feeding birds prove a safe or lasting school location.",
    reviewedAt:  "2026-12-09"
  },
  "cut-bait": {
    headline:  "Tawakoni drift routes versus upstream Possum Kingdom catfish water",
    intro:  "Source-documented locations and available current matter more than a universal cut-bait size.",
    first:  {
      lake:  "Lake Tawakoni",
      lakePath:  "/fishing/lakes/lake-tawakoni",
      sourceUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/tawakoni/",
      fact:  "TPWD identifies cut bait among catfish options and describes bank fishing, drifting and trotlining; winter trophy blue catfish are noted in its fishery description.",
      implication:  "For a lawful rod-and-line drift, choose a bait piece and sinker that maintain bottom contact without constantly fouling. On a bank trip, use a stationary rig within reachable water."
    },
    second:  {
      lake:  "Possum Kingdom Reservoir",
      lakePath:  "/fishing/lakes/possum-kingdom-reservoir",
      sourceUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/possum_kingdom/",
      fact:  "TPWD identifies the Costello Island area and upstream as potential catfish water and lists cut bait among several options.",
      implication:  "Check access and current before selecting a stationary or controlled drift presentation. Keep the hook point exposed rather than adding a larger chunk by default."
    },
    choice:  "Use the target fish and legal forage source, then decide whether to hold a channel edge or search a drift route; compare results by location and bait condition before changing bait size.",
    limit:  "These agency descriptions do not establish today’s current, boat access, a trophy catch or permission to use otherwise prohibited bait or devices.",
    reviewedAt:  "2026-12-09"
  },
};

export const texasFishingTechniqueScenarios = [
  {
    water: "Sam Rayburn Reservoir",
    sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/sam_rayburn/",
    condition: "Summer: surface activity fades after daylight",
    firstMethod: "Topwater",
    firstHref: "/fishing/techniques/topwater",
    nextMethod: "Soft plastics",
    nextHref: "/fishing/techniques/soft-plastics",
    why: "TPWD describes low-light topwater opportunities, then bass using vegetation, brush and deeper ledges after sunrise.",
  },
  {
    water: "Lake Fork",
    sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/fork/",
    condition: "Spring: largemouth along spawning shorelines",
    firstMethod: "Spinnerbaits",
    firstHref: "/fishing/techniques/spinnerbaits",
    nextMethod: "Soft plastics",
    nextHref: "/fishing/techniques/soft-plastics",
    why: "Both presentations appear in TPWD's spring tactics; use the moving lure to check reachable cover, then slow down if fish are not chasing.",
  },
  {
    water: "Canyon Lake",
    sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/canyon/",
    condition: "Rocky point: early surface window ends",
    firstMethod: "Topwater",
    firstHref: "/fishing/techniques/topwater",
    nextMethod: "Crankbaits",
    nextHref: "/fishing/techniques/crankbaits",
    why: "TPWD identifies early/late surface opportunities as well as crankbait use along rocky main-lake points.",
  },
  {
    water: "Lake Texoma",
    sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/texoma/",
    condition: "Switching from shoreline bass to open-water stripers",
    firstMethod: "Crankbaits",
    firstHref: "/fishing/techniques/crankbaits",
    nextMethod: "Trolling",
    nextHref: "/fishing/techniques/trolling",
    why: "TPWD separates shoreline/structure tactics for black bass from deep-lure trolling possibilities for striped bass after the spring run.",
  },
  {
    water: "Lake Conroe",
    sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/conroe/",
    condition: "Choosing between dock bass and open-water hybrids",
    firstMethod: "Soft plastics",
    firstHref: "/fishing/techniques/soft-plastics",
    nextMethod: "Trolling",
    nextHref: "/fishing/techniques/trolling",
    why: "TPWD describes dock-oriented bass tactics separately from trolling for hybrid striped bass in open water.",
  },
  {water: "Lake Tawakoni",sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/tawakoni/",condition: "Open-water schools stop surfacing",firstMethod: "Vertical jigging",firstHref: "/fishing/techniques/vertical-jigging",nextMethod: "Trolling",nextHref: "/fishing/techniques/trolling",why: "TPWD describes vertical spoons or slabs and trolling major points as alternatives when surface action disappears."},
  {water: "Toledo Bend Reservoir",sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/toledo_bend/",condition: "Crappie move from spring shallows to deeper brush",firstMethod: "Jigs and minnows",firstHref: "/fishing/techniques/jigs-and-minnows",nextMethod: "Vertical jigging",nextHref: "/fishing/techniques/vertical-jigging",why: "TPWD identifies shallow vegetation during spawning and deeper brush or creek channels in other seasons; choose the presentation by the actual cover and depth."},
  {water: "Lake Whitney",sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/whitney/",condition: "Summer striper schools suspend away from shore",firstMethod: "Live bait",firstHref: "/fishing/techniques/live-bait",nextMethod: "Trolling",nextHref: "/fishing/techniques/trolling",why: "TPWD describes suspended fish during summer stratification and trolling or drifting with live bait or artificial lures."},
  {water: "Possum Kingdom Reservoir",sourceUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/possum_kingdom/",condition: "Catfish near Costello Island or upstream",firstMethod: "Cut bait",firstHref: "/fishing/techniques/cut-bait",nextMethod: "Live bait",nextHref: "/fishing/techniques/live-bait",why: "TPWD lists cut bait and other natural baits for catfish around likely upstream areas; confirm the bait's legal origin and water-specific restrictions first."},
] as const;
