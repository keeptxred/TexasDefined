import type { Destination } from "./types";
/** Five operator-source-grounded visitor guides checked 2026-10-17. No duplicate destinations or automatic authority certification. */
const FIVE_PARKS: Readonly<Record<string, { entryNote: string; body: string[]; visitorFaqs: NonNullable<Destination["visitorFaqs"]> }>> = {
  "bastrop-state-park": {
  "entryNote": "No wood or charcoal fires under 2026 TPWD burn ban; containerized fuel stoves for cooking permitted. Main lake reopened but not stocked—use Lake Mina for fishing.",
  "body": [
    "Bastrop State Park offers the historic Civilian Conservation Corps pine-forest park experience near Bastrop, where scenic Park Road 1C links the broader Lost Pines landscape to Buescher State Park. Choosing the actual campsite loop matters: Piney Hill has full-hookup RV sites but prohibits tents, Copperas Creek accepts different equipment, and Deer Run and Creekside involve tent-only or walk-in camping with separate parking rules.",
    "TPWD's August 2026 burn restriction rules out BOTH wood and charcoal fires, while containerized cooking-fuel stoves are allowed. The main lake has reopened after work but TPWD warns that it is not stocked, so anglers should not treat 'lake open' as 'stocked fishing.' The agency directs fishing visitors to Lake Mina. Check the current alert and water conditions before planning a lake-focused trip."
  ],
  "visitorFaqs": [
    {
      "question": "Can I use charcoal at Bastrop State Park?",
      "answer": "No. TPWD's 2026 burn-ban notice forbids wood and charcoal fires while permitting containerized cooking-fuel stoves.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/bastrop/alert/"
    },
    {
      "question": "Can I fish the main lake at Bastrop?",
      "answer": "The main lake is open but was not stocked under the checked notice. TPWD identifies Lake Mina as the fishing alternative; verify conditions before travel.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/bastrop/alert/"
    }
  ]
},
  "cedar-hill-state-park": {
  "entryNote": "TPWD advises advance day-use reservations, weather- and maintenance-dependent trail openings, and campsite preparation for non-stinging Argentine ants.",
  "body": [
    "Cedar Hill State Park sits on Joe Pool Lake in the Dallas–Fort Worth area and combines prairie remnants, limestone hills, water recreation and the Penn Farm historic landscape. That variety makes a one-day plan possible, but a Penn Farm walking visit, a DORBA mountain-bike outing, a Shoreline Trail walk and overnight primitive camping have different maps, surfaces and equipment needs. TPWD provides separate recreational trail and interpretive maps, including the farm self-guided material.",
    "TPWD advises reservations during busy weekends and holidays. Trails may close during wet weather or maintenance to protect the landscape; an older dated 'all trails open' banner should never override the latest trail-status feed. Argentine ants have been found in some campsites. TPWD says they do not sting, but campers should inspect and protect their gear and vehicles, and avoid applying indiscriminate treatments that harm the park's natural resources."
  ],
  "visitorFaqs": [
    {
      "question": "Are Cedar Hill's trails always open?",
      "answer": "No. TPWD closes trails for wet weather and maintenance; check the current trail-status notice even if an earlier posting said all trails were open.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/cedar-hill/alert"
    },
    {
      "question": "What should campers know about Argentine ants?",
      "answer": "TPWD reports non-stinging invasive Argentine ants in some campsites and advises precautions around camping equipment and vehicles.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/cedar-hill/alert"
    }
  ]
},
  "lake-livingston-state-park": {
  "entryNote": "Lake Livingston boat ramp water very low, with exposed trees/stumps. Campsite improvements may cause temporary closures through December 2026. Confirm your booked loop and launch.",
  "body": [
    "Lake Livingston State Park is a Pineywoods reservoir destination north of Houston that pairs boating, fishing and swimming with wooded campsites and park trails. A campground booking and a boating plan are not the same decision: Piney Shores, Red Oak, Yaupon, Pin Oak, Hercules and Briar have different RV, electric, tent and minimum-stay rules. In particular, Briar's water-only sites prohibit RVs and generators. Follow the exact reserved loop rather than a broad 'lake campsite' description.",
    "TPWD's August 26, 2026 alert says water at the boat ramp is very low, creating a hazard from exposed trees and stumps. It does not guarantee that launching a boat is safe simply because lake recreation is still listed. The September 9 construction notice also anticipates temporary campsite closures through December 2026. Travelers should reconfirm the named site and ramp conditions before setting off, especially with a large trailer or an itinerary built around fishing from a boat."
  ],
  "visitorFaqs": [
    {
      "question": "Is the Lake Livingston boat ramp safe to use?",
      "answer": "TPWD warns of very low ramp water and exposed trees and stumps. Inspect current official conditions and avoid assuming normal launch access.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/lake-livingston/alert"
    },
    {
      "question": "Will all Lake Livingston campsites be available in late 2026?",
      "answer": "Not necessarily. TPWD announced construction and temporary campsite closures through December 2026, so confirm the exact reserved site.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/lake-livingston/alert"
    }
  ]
},
  "lake-mineral-wells-state-park": {
  "entryNote": "TPWD's December 16, 2026 status, rechecked December 25, lists NO BURN BAN, primitive camping, Cross Timber Trails and the Trailway open. Check the current park panel before cooking or travel; primitive sites separately prohibit ground fires.",
  "body": [
    "Lake Mineral Wells State Park and its Trailway present different experiences: the lake and park campsites are clustered around the developed recreation area, while the longer linear former-railway corridor serves riders, hikers and cyclists beyond the ordinary park loop. TPWD lists Live Oak and Plateau electric camps, Post Oak water-only sites, a Cross Timbers equestrian campground and remote primitive camps that require a significant walk. Do not confuse a trailway destination with the campground's main entrance or assume every camping area has drinking water.",
    "The earlier August 30, 2026 park fire restriction must not be presented as a permanent or currently effective prohibition. TPWD's official December 16, 2026 park status panel, rechecked December 25, lists NO BURN BAN and primitive camping, Cross Timber Trails and Trailway open. The December 4–11 scheduled hunt closure shown on the alert page has elapsed; neither notice guarantees current access or reservation availability. Verify the latest on-page conditions on the day of travel before using wood, charcoal or contained-fuel stoves. Primitive campsites separately prohibit ground fires regardless of a parkwide burn-ban notice."
  ],
  "visitorFaqs": [
    {
      "question": "Are propane stoves, charcoal, or campfires currently permitted at Lake Mineral Wells?",
      "answer": "TPWD's December 16, 2026 park status, rechecked December 25, showed NO BURN BAN. Restrictions can change without notice; check the current official park panel before cooking. Primitive sites prohibit ground fires independently.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/lake-mineral-wells"
    },
    {
      "question": "Are the park camping loops and Trailway the same entrance?",
      "answer": "No. The main lake campsites and linear Trailway have different approaches and trailheads. Use the official maps to reach the intended site.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/lake-mineral-wells"
    }
  ]
},
  "lake-somerville-state-park": {
  "entryNote": "Choose your unit and check TPWD’s posted closures, campsite availability and current fire rules before travel. Birch Creek pavilion and fishing-pier closures remain listed; partial waterfowl-season trail restrictions and separate hunting closures require unit-specific planning.",
  "body": [
    "Lake Somerville is a two-unit park complex with Birch Creek and Nails Creek located on different approaches to the reservoir, linked by a long Trailway. The named entrance dictates where the campsites, equestrian facilities, trail access and lakeside recreation can actually be found. TPWD distinguishes Birch Creek's developed camps from Nails Creek's equestrian sites and remote primitive Trailway camping; water and restroom availability vary accordingly.",
    "The September 2026 Birch Creek wood-fire restriction is historical; the December 23, 2026 alert review no longer listed that rule. This does not establish permission for wood, charcoal or fuel stoves at either unit. Confirm current park and campsite fire restrictions before cooking. The Birch Creek pavilions are closed and the fishing pier remains out of service. Flag Pond and Waldo's Loop areas may close from sunrise to noon during named duck and other waterfowl hunt seasons, but those partial trail restrictions are not a statement that both whole park units close for the day."
  ],
  "visitorFaqs": [
    {
      "question": "Is charcoal allowed at the Birch Creek Unit?",
      "answer": "Do not assume charcoal, wood fires or fuel stoves are allowed. The prior September notice was absent from the December 23 alert review, which does not establish that any fire is permitted. Check current unit and campsite rules.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/lake-somerville/alert"
    },
    {
      "question": "Are all Lake Somerville trails closed during waterfowl hunts?",
      "answer": "No. TPWD identifies specific Flag Pond and Waldo's Loop areas with sunrise-to-noon restrictions during designated seasons; that recurring notice does not close both units. Separate posted hunting closures may affect a whole unit or much of the Trailway; check their dates and exceptions.",
      "sourceUrl": "https://tpwd.texas.gov/state-parks/lake-somerville/alert"
    }
  ]
},
};
export function applyFiveParkAuthorityAlerts(destination: Destination): Destination {
  const facts = FIVE_PARKS[destination.slug];
  if (!facts || !/^https:\/\/tpwd\.texas\.gov\/state-parks\//.test(destination.officialUrl ?? "")) return destination;
  const previous = (destination.body ?? []).join(" ");
  return {
    ...destination,
    entryNote: facts.entryNote,
    body: [...(destination.body ?? []), ...facts.body.filter(p=>!previous.includes(p.slice(0,85)))],
    visitorFaqs: [
      ...(destination.visitorFaqs ?? []).filter(q=>!facts.visitorFaqs.some(f=>f.question===q.question)),
      ...facts.visitorFaqs
    ],
    sourceCheckedAt: destination.slug === "lake-mineral-wells-state-park" ? "2026-11-02" : "2026-10-17"
  };
}
