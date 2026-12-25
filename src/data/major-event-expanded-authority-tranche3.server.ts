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
    slug: "central-texas-state-fair",
    whyItMatters: "The Central Texas State Fair is one of the first major fall fair weekends on the calendar, combining carnival attractions, concerts, PBR events and family programming in Belton.",
    planningSections: [
      { title: "Choose the headline attraction first", body: "The organizer’s September 2–5, 2027 calendar lists demolition derby on Friday and PBR at 7 p.m. Saturday and Sunday. Some page labels still contain old dates; choose the dated 2027 event listing rather than an archived attraction caption." },
      { title: "Getting to the fair", body: "At 301 W Loop 121, the organizer’s 2027 carnival page lists free parking, 5 p.m.–midnight Thursday/Friday and noon–midnight on the weekend. It says carnival wristbands are day-specific and do not include grounds admission, and requires closed-toe shoes. Its older FAQ gives a different Thursday closing time; use the dated carnival page and confirm before departure." },
      { title: "Build around Belton", body: "If you are traveling into Bell County, leave enough time for meals and other local stops rather than treating the fairgrounds as the only destination." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-bell", label: "Explore Bell County", description: "Plan more of the Central Texas trip." }, { href: "/events", label: "Texas events calendar", description: "Compare other fall fairs and festivals." }],
    sources: [{ label: "Central Texas State Fair official events calendar", url: "https://www.centraltexasstatefair.com/events" }, { label: "Central Texas State Fair official ticket information", url: "https://www.centraltexasstatefair.com/p/tickets--deals" }, { label: "Official dated 2027 carnival hours and wristbands", url: "https://www.centraltexasstatefair.com/events/2027/carnival2" }, { label: "Organizer FAQ (some older-year operational terms)", url: "https://www.centraltexasstatefair.com/p/about-ctsf/faqs" }],
  },
  {
    slug: "bandera-round-up-cattle-drive",
    whyItMatters: "Bandera's Round-Up centers a real Main Street longhorn cattle drive and parade inside a broader Cowboy Capital heritage weekend, making it a strong Hill Country cultural stop.",
    planningSections: [
      { title: "September 5, 2026 parade has ended; 2027 unannounced", body: "The Bandera Chamber of Commerce's last dedicated event listing confirms a free Saturday September 5, 2026 cattle drive and parade from the Bandera County Courthouse at 500 Main Street, beginning 11 a.m. and scheduled until noon. No year-specific 2027 event announcement appears on that page. Do not use a Labor Day recurrence to invent a 2027 parade, route or road closure." },
      { title: "Treat the parade as the anchor", body: "The cattle drive itself is compact. Use it as the fixed point for a longer Bandera visit with dining, museums, music or other western-heritage stops." },
      { title: "Check day-of access", body: "Main Street activity can affect traffic and parking. Recheck local event guidance before driving into the center of town." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-bandera", label: "Explore Bandera County", description: "Build a broader Cowboy Capital itinerary." }, { href: "/events", label: "Texas events calendar", description: "Compare other Texas heritage events." }],
    sources: [{ label: "Bandera County Chamber official event listing", url: "https://www.banderachamber.com/2026/09/05/501345/bandera-round-up-longhorn-cattle-drive-parade-2/" }],
  },
  {
    slug: "addison-oktoberfest",
    whyItMatters: "Addison Oktoberfest is a four-day North Texas festival with concentrated German food, music, games and ticketed experiences at Addison Circle Park.",
    planningSections: [
      { title: "Choose the day by hours and atmosphere", body: "Thursday and Friday are evening sessions, Saturday runs from noon to midnight, and Sunday is shorter. Pick the day that fits the kind of visit you want." },
      { title: "Plan parking before arrival", body: "The festival publishes current parking and hotel-package guidance. Review that information before heading to Addison Circle Park during the busiest periods." },
      { title: "Check ticketed add-ons", body: "General festival admission and reserved tables or special packages are not the same product, so confirm what your purchase includes." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-dallas", label: "Explore Dallas County", description: "Add more North Texas stops around the festival." }, { href: "/events", label: "Texas events calendar", description: "Compare other Oktoberfest and fall events." }],
    sources: [{ label: "Addison Oktoberfest official site", url: "https://www.addisonoktoberfest.com/" }, { label: "Addison Oktoberfest plan-your-visit guide", url: "https://www.addisonoktoberfest.com/plan-your-visit" }],
  },
  {
    slug: "fort-bend-county-fair-rodeo",
    whyItMatters: "The Fort Bend County Fair & Rodeo stretches across multiple days of fairgrounds activity, ranch and PRCA rodeo programming, concerts, livestock events and a separate BBQ weekend.",
    planningSections: [
      { title: "Separate BBQ weekend from fair week", body: "The organizer lists BBQ weekend on September 18-19, while the fair and rodeo schedule begins September 24 and runs through October 4. Plan around the portion you actually want to attend." },
      { title: "Choose rodeo nights deliberately", body: "PRCA rodeo performances run October 1-4, while other roping, ranch-rodeo and livestock events occur earlier in the fair. Use the official schedule for the exact competition." },
      { title: "Confirm gate and carnival hours", body: "Opening times change by day. Check the published hours and ticket details before committing to an arrival time. For directions to the fairgrounds, use 4310 Hwy. 36 South, Rosenberg, TX 77471." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-fort-bend", label: "Explore Fort Bend County", description: "Plan more stops around Rosenberg and Fort Bend County." }, { href: "/events", label: "Texas events calendar", description: "Compare other Texas fairs and rodeos." }],
    sources: [{ label: "Fort Bend County Fair official hours", url: "https://www.fortbendcountyfair.com/directions.aspx" }, { label: "Fort Bend County Fair official rodeo schedule", url: "https://www.fortbendcountyfair.com/events/rodeo" }, { label: "Fort Bend County Fair official tickets", url: "https://www.fortbendcountyfair.com/p/tickets--deals" }],
  },
  {
    slug: "mckinney-oktoberfest",
    whyItMatters: "McKinney Oktoberfest turns the historic downtown square into a three-day festival, making the event easy to combine with a broader walkable downtown visit.",
    planningSections: [
      { title: "McKinney Main Street confirms September 24–26, 2027", body: "The city's official downtown Main Street vendor-opportunities calendar lists September 24–26, 2027, with food and Marktplatz applications expected to open in June 2027. Its older Parks Guide still shows September 25–27, 2026 and is not a current 2027 schedule. The city has not yet posted complete Friday-to-Sunday public gate, street-closure or entertainment hours; don't copy 2026 operating times." },
      { title: "Treat downtown as part of the event", body: "Historic Downtown McKinney is both the venue and a destination. Allow time for walking, dining and local shops around festival activities." },
      { title: "Recheck city event guidance", body: "Use the city's current calendar and event information before departure for any changes to hours, street access or festival operations." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-collin", label: "Explore Collin County", description: "Build more of a North Texas weekend." }, { href: "/events", label: "Texas events calendar", description: "Compare other Oktoberfest events." }],
    sources: [{ label: "McKinney Main Street confirmed 2027 dates and vendor application schedule", url: "https://downtownmckinney.com/events/event-opportunities" }],
  },
  {
    slug: "fort-worth-oktoberfest",
    whyItMatters: "Fort Worth Oktoberfest is a compact three-day festival in Trinity Park with Bavarian food, beer, live music, competitions, a dachshund race and a 5K tied to a single walkable venue.",
    planningSections: [
      { title: "Get ticketing updates", body: "The organizer offers an email signup for festival announcements and ticketing updates." },
      { title: "Plan for Trinity Park access", body: "Review current parking, transportation and entry information before arrival, especially for Friday and Saturday evening crowds." },
      { title: "Use the event schedule", body: "Entertainment, contests and special activities are distributed across the three days. Check the official program so the visit lines up with the activities you care about." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-tarrant", label: "Explore Tarrant County", description: "Add museums, dining and other Fort Worth stops." }, { href: "/events", label: "Texas events calendar", description: "Compare other North Texas fall events." }],
    sources: [{ label: "Fort Worth Oktoberfest official site", url: "https://fortworthoktoberfest.com/" }, { label: "Fort Worth Oktoberfest official tickets", url: "https://fortworthoktoberfest.com/tickets/" }],
  },
];

const detailBySlug = new Map(expandedDetails.map((detail) => [detail.slug, detail]));
const indexBySlug = new Map(majorEventIndexRecords.map((event) => [event.slug, event]));

export function getExpandedMajorEventAuthorityTranche3Server(slug: string): MajorEventAuthorityRecord | null {
  const event = indexBySlug.get(slug);
  const detail = detailBySlug.get(slug);
  if (!event || !detail) return null;
  const { slug: _slug, ...authorityDetail } = detail;
  return { ...event, ...authorityDetail };
}
