import type { PublishedFishingTechniqueSlug } from "./technique-routing";

/**
 * TPWD-specific editorial interpretation. Source observations are paraphrases
 * of evergreen TPWD reservoir guidance, not field-tested claims or bite reports.
 */
export type FishingTechniqueSourceNote = {
  lake: string;
  officialUrl: string;
  officialFinding: string;
  interpretation: string;
  limitation: string;
};
export const fishingTechniqueSourceNotes: Partial<Record<PublishedFishingTechniqueSlug, FishingTechniqueSourceNote>> = {
  "soft-plastics": {
    lake: "Sam Rayburn Reservoir",
    officialUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/sam_rayburn/",
    officialFinding: "TPWD describes summer bass concentrating near vegetation edges, brush and deep ledges, where plastic worms and Carolina rigs are established options.",
    interpretation: "That changes the first question from 'Which color?' to 'Can this rig reach the cover without fouling?' A weedless Texas rig makes sense around vegetation; a Carolina rig can search a broader ledge.",
    limitation: "This is a seasonal habitat example, not evidence that a particular rig is producing fish there today.",
  },
  "crankbaits": {
    lake: "Lake Texoma",
    officialUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/texoma/index.phtml",
    officialFinding: "TPWD describes crankbaits along rocky shorelines in fall and deeper-diving crankbaits around offshore structure when bass move away from shore.",
    interpretation: "A shallow-running lure and a deep diver are not interchangeable just because both are called crankbaits. Choose a running range that reaches the structure without constantly hanging up.",
    limitation: "Lure labels give approximate running depth, not a measurement of where fish are on a specific trip.",
  },
  spinnerbaits: {
    lake: "Lake Fork",
    officialUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/fork/index.phtml",
    officialFinding: "TPWD identifies spinnerbaits among common spring bass lures along shoreline spawning areas at Lake Fork.",
    interpretation: "Use that as a cover-and-season clue, not an instruction to throw the same spinnerbait everywhere. Adjust blade lift and weight so the bait travels beside the cover without rising out of the strike zone.",
    limitation: "The TPWD example supports a general largemouth-bass use; it does not verify smallmouth or Guadalupe bass associations for every lake.",
  },
  topwater: {
    lake: "Canyon Lake",
    officialUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/canyon/index.phtml",
    officialFinding: "TPWD lists early morning and evening topwater opportunities for largemouth bass and notes that cloudy conditions can extend surface activity.",
    interpretation: "Start with light, shade and surface activity. A walking bait can cover open water; a popper lets you slow down beside a point or target. If fish stop rising, switch depth rather than extending a dead surface pattern.",
    limitation: "Cloud cover and time of day are clues, not guarantees; check wind, water conditions and actual fish activity.",
  },
  trolling: {
    lake: "Lake Conroe",
    officialUrl: "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/conroe/index.phtml",
    officialFinding: "TPWD describes open-water trolling as a common way Lake Conroe anglers catch hybrid striped bass.",
    interpretation: "Locate the fish and bait before selecting lure depth. A consistent line length and boat speed make repeated passes comparable; adding lines before controlling the first lure makes diagnosis harder.",
    limitation: "The documented Conroe example is for hybrid striped bass. It does not establish black-bass trolling for every reservoir or promise a current bite.",
  },
  "vertical-jigging": {
    lake:  "Amistad Reservoir",
    officialUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/amistad/",
    officialFinding:  "TPWD describes white bass migrating up the rivers during the late-January-to-March spawning run, with jigging spoons among suitable lures.",
    interpretation:  "Locate a legal, reachable river or channel target. Use a controlled fall through the fish rather than assuming the main-lake bottom is the target.",
    limitation:  "The documented seasonal patterns are not live fish locations, measured catch rates or proof that fish always hold on the bottom."
  },
  "jigs-and-minnows": {
    lake:  "Lake Fork",
    officialUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/fork/",
    officialFinding:  "TPWD describes winter crappie fishing near the dam and common late-spring and early-fall fishing beneath bridges; live minnows and crappie jigs are popular.",
    interpretation:  "Start by finding the holding depth at an accessible bridge or winter deep-water target. Keep a jig or lawful minnow above the school, not in the timber.",
    limitation:  "TPWD's examples are historical fishery guidance, not current bridge access or proof one bait outperforms the other. Toledo Bend has shared boundary-water rules."
  },
  "live-bait": {
    lake:  "Lake Whitney",
    officialUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/whitney/",
    officialFinding:  "TPWD describes summer stratification and suspended striped bass in the middle and lower lake; drift fishing or trolling with live bait is among the documented choices.",
    interpretation:  "Find the occupied band instead of dropping a shad automatically to the bottom. Reduce spread when drift or boat traffic prevents a controlled presentation.",
    limitation:  "Do not infer that live shad may be transported from one lake to another, or that feeding birds prove a safe or lasting school location."
  },
  "cut-bait": {
    lake:  "Lake Tawakoni",
    officialUrl:  "https://tpwd.texas.gov/fishboat/fish/recreational/lakes/tawakoni/",
    officialFinding:  "TPWD identifies cut bait among catfish options and describes bank fishing, drifting and trotlining; winter trophy blue catfish are noted in its fishery description.",
    interpretation:  "For a lawful rod-and-line drift, choose a bait piece and sinker that maintain bottom contact without constantly fouling. On a bank trip, use a stationary rig within reachable water.",
    limitation:  "These agency descriptions do not establish today’s current, boat access, a trophy catch or permission to use otherwise prohibited bait or devices."
  },
};
