import { majorEventIndexRecords } from "./major-event-index";
import type { MajorEventAuthorityRecord, MajorEventPlanningSection, MajorEventRelatedLink, MajorEventSource } from "./major-event-authority.server";

interface ExpandedDetails {
  slug: string;
  whyItMatters: string;
  planningSections: MajorEventPlanningSection[];
  relatedLinks: MajorEventRelatedLink[];
  sources: MajorEventSource[];
}

const expandedDetails: ExpandedDetails[] = [
  {
    slug: "houston-auto-show",
    whyItMatters: "The Houston Auto Show is one of the region's largest annual vehicle showcases, bringing new models, specialty displays and test-drive opportunities to NRG Center during a five-day winter run.",
    planningSections: [
      { title: "Use the published January 27-31, 2027 dates", body: "The Houston Auto Show's official site lists the 2027 event for January 27 through January 31 at NRG Center. Those organizer-published dates match the discovery inventory and are the dates to use for travel planning." },
      { title: "Choose the day around show hours", body: "The organizer publishes different hours by day, with later closing times Wednesday through Saturday and an earlier Sunday close. Confirm the current daily schedule before choosing tickets or parking." },
      { title: "Expect more than static vehicle displays", body: "The show includes manufacturer exhibits and other automotive experiences, and the organizer has paired it with the Houston Boat Show in recent years. Review the current attractions list because ride-and-drive programs and special displays can change." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-harris", label: "Explore Harris County", description: "Build a broader Houston visit around the show." }, { href: "/events", label: "Texas events calendar", description: "Compare other winter Texas events." }],
    sources: [{ label: "Houston Auto Show official site", url: "https://www.houstonautoshow.com/" }, { label: "Houston Auto Show visitor information", url: "https://www.houstonautoshow.com/show-info/" }],
  },
  {
    slug: "fulton-oysterfest",
    whyItMatters: "Fulton Oysterfest is a four-day community fundraiser for the Fulton Volunteer Fire Department, centered on the Texas coast's oyster industry, local food, music, carnival activities and oyster-themed contests.",
    planningSections: [
      { title: "Confirmed March 4–7, 2027 dates and hours", body: "The organizer and Rockport-Fulton Chamber of Commerce agree on the four-day schedule: Thursday 5–10 p.m., Friday 5–11 p.m., Saturday 10 a.m.–midnight, and Sunday 10 a.m.–5 p.m. (Central time). Individual contests, music and vendor hours differ from grounds hours. Check the organizer's schedule if a particular activity is the reason for your visit." },
      { title: "Budget for admission and bring cash for food", body: "Published admission is $2 Thursday and $5 Friday through Sunday for ages 12 and older. Children younger than 12 enter free; current and retired military members have free Thursday admission only. These are the organizer's posted admission amounts, not a promise that advance tickets are on sale. Its separate ticket page still carries an unavailable-ticket notice alongside a purchase link; verify the current checkout directly before buying. The gate, beer-ticket counter and shirt sales accept cards, and most arts and crafts vendors do too; food vendors accept cash only. On-site ATMs are listed. Beer and oysters use a separate ticket system." },
      { title: "Find the festival and plan accessible arrival", body: "The festival is at Paws & Taws, Fulton Festival Grounds, 402 N Fulton Beach Road in Fulton. The organizer lists accessible parking near the front and golf-cart shuttles; it does not provide a guarantee of spaces or individual accommodation, so check directly at 361-463-9955 before traveling. The organizer asks visitors to leave pet dogs at home because of crowding; do not infer a service-animal rule from that request." },
      { title: "Choose the best day for your visit", body: "A shorter starting-day evening works if you want a quick coastal outing; Saturday provides the longest published grounds window, while Sunday has an earlier festival close. Separate oyster contests, live music and carnival activities can have their own timing or charges. Choose a day for the specific attractions you want rather than assuming the entire program operates continuously." },
      { title: "Pair the festival with a coastal stay", body: "Fulton and neighboring Rockport make a practical Aransas County weekend together. Leave time for the waterfront and local seafood outside the gates. If the festival determines your travel dates, check lodging cancellation terms and the current official program before making a nonrefundable reservation." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-aransas", label: "Explore Aransas County", description: "Add Rockport-Fulton and coastal stops." }, { href: "/events", label: "Texas events calendar", description: "Compare other Gulf Coast festivals." }],
    sources: [{ label: "Fulton Oysterfest official dates, admission and visitor FAQ", url: "https://fultonoysterfest.org/" }, { label: "Official advance ticket information", url: "https://fultonoysterfest.org/tickets/" }, { label: "Rockport-Fulton Chamber of Commerce 2027 event listing", url: "https://members.rockport-fulton.org/events/details/fulton-oysterfest-65161" }, { label: "Fulton Volunteer Fire Department festival background", url: "https://fultonoysterfest.org/oysterfest-about/" }],
  },
  {
    slug: "parker-county-peach-festival",
    whyItMatters: "Weatherford's Parker County Peach Festival is a signature North Texas summer event that fills the historic downtown area with peach-focused food, arts and crafts, entertainment, family activities and the Peach Pedal ride.",
    planningSections: [
      { title: "Use Saturday, July 10, 2027", body: "The official festival site lists the next Parker County Peach Festival for Saturday, July 10, 2027, from 8 a.m. to 4 p.m. in Historic Downtown Weatherford." },
      { title: "Arrive early for a one-day festival", body: "The festival packs hundreds of arts, crafts, food and activity booths into a single daytime window. Early arrival gives more time for peach vendors, entertainment stages and family activities before the afternoon heat and crowds peak." },
      { title: "Plan around downtown access", body: "Festival activity occupies the historic downtown core and draws substantial regional attendance. Review current parking, shuttle and street-closure guidance before driving into Weatherford." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-parker", label: "Explore Parker County", description: "Plan more of a Weatherford and Parker County visit." }, { href: "/events", label: "Texas events calendar", description: "Compare other summer Texas festivals." }],
    sources: [{ label: "Parker County Peach Festival official site", url: "https://www.parkercountypeachfestival.org/" }],
  },
];

const detailBySlug = new Map(expandedDetails.map((detail) => [detail.slug, detail]));
const indexBySlug = new Map(majorEventIndexRecords.map((event) => [event.slug, event]));

export function getExpandedMajorEventAuthorityTranche7Server(slug: string): MajorEventAuthorityRecord | null {
  const event = indexBySlug.get(slug);
  const detail = detailBySlug.get(slug);
  if (!event || !detail) return null;
  const { slug: _slug, ...authorityDetail } = detail;
  return { ...event, ...authorityDetail };
}
