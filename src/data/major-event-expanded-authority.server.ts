import { majorEventIndexRecords } from "./major-event-index";
import type { MajorEventAuthorityRecord, MajorEventPlanningSection, MajorEventRelatedLink, MajorEventSource } from "./major-event-authority.server";

interface ExpandedDetails {
  slug: string;
  whyItMatters: string;
  planningSections: MajorEventPlanningSection[];
  quickFacts?: Array<{ label: string; value: string }>;
  relatedLinks: MajorEventRelatedLink[];
  sources: MajorEventSource[];
}

const expandedDetails: ExpandedDetails[] = [
  {
    slug: "austin-film-festival",
    whyItMatters: "Austin Film Festival is built around both screenings and the Writers Conference, making badge choice, venue movement and downtown lodging part of the trip-planning decision.",
    planningSections: [
      { title: "Choose films, conference, or both", body: "Start with the badge or pass that matches your priorities because conference panels and film screenings overlap across the festival week." },
      { title: "Plan around multiple venues", body: "Screenings and panels use several downtown and nearby venues, so allow walking or travel time between sessions instead of stacking the schedule too tightly." },
      { title: "Recheck the daily program", body: "The official program evolves as screenings, panels and guests are finalized; use the current festival schedule before each day." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-travis", label: "Explore Travis County", description: "Build more Austin stops around the festival." }, { href: "/events", label: "Texas events calendar", description: "Compare other major cultural events." }],
    sources: [{ label: "Austin Film Festival official site", url: "https://austinfilmfestival.com/" }, { label: "Austin Film Festival festival information", url: "https://austinfilmfestival.com/festival-and-conference-aff/" }],
  },
  {
    slug: "dickens-on-the-strand",
    whyItMatters: "Dickens on The Strand is Galveston Historical Foundation's Victorian street festival in the historic downtown district. Its three-day schedule has a genuinely free Friday opening and paid Saturday/Sunday hours, so choosing the right day can substantially change a family's cost.",
    planningSections: [
      { title: "Pick the festival day and understand admission", body: "Galveston Historical Foundation lists December 3–5, 2027 for Dickens on The Strand. The following hours and prices apply to the December 4–6, 2026 festival only. Fezziwig Friday, December 4, is free from 5–9 p.m.; Saturday runs 10 a.m.–9 p.m. and Sunday noon–6 p.m. with paid admission. The organizer published initial advance general admission of $20 for adults and $13 for ages 7–12, with a $5 increase announced for November 20. That early-price window has passed; check the current official checkout before budgeting. Children age 6 and under enter free. The advertised half-price admission in Victorian costume is available at the gate, not online; special activities are separate." },
      { title: "Use the historic district and plan access", body: "The festival fills the Strand historic district and includes multiple stages, street performers and vendors. Plan substantial walking and use the organizer's current access and parking information; guests seeking accessibility assistance should contact Galveston Historical Foundation at 409-765-7834 in advance. Pets and ice chests are not permitted." },
      { title: "Separate festival tickets from special experiences", body: "The organizer also lists individually ticketed walking tours, breakfasts, concerts and evening events at historic properties. A standard festival entry does not automatically include those experiences. The organizer states that admission is rain or shine and tickets are non-refundable; compare the official event descriptions before buying." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-galveston", label: "Explore Galveston County", description: "Build a larger island itinerary." }, { href: "/events", label: "Texas events calendar", description: "Compare other holiday events." }],
    sources: [{ label: "Galveston Historical Foundation Dickens on The Strand", url: "https://www.galvestonhistory.org/events/dickens-on-the-strand" }, { label: "2026 Dickens official ticket prices, free Friday and daily hours", url: "https://www.galvestonhistory.org/events/dickens-on-the-strand/tickets" }],
  },
  {
    slug: "houston-livestock-show-rodeo",
    whyItMatters: "The Houston Livestock Show and Rodeo combines livestock exhibitions, fairgrounds activity, rodeo competition and nightly concerts, so the best plan depends on which parts of the event matter most.",
    quickFacts: [
      { label: "2027 dates", value: "March 2–21, 2027 (95th Show)" },
      { label: "Barbecue contest", value: "February 25–27, 2027 (separate pre-rodeo dates)" },
      { label: "Main area", value: "Reliant Park; rodeo and headline concerts inside Reliant Stadium" },
      { label: "Grounds admission", value: "Does not include a stadium rodeo-concert seat" },
      { label: "Concert timing", value: "Star Stage acts begin after the day's rodeo competition" },
    ],
    planningSections: [
      { title: "Grounds admission does not include Reliant Stadium performances", body: "The official 2027 grounds ticket covers many activities throughout Reliant Park but does not allow stadium admission for the rodeo or concert. Purchase the correct separate rodeo-concert ticket for the date and performer. Special days can offer free or discounted grounds access for eligible guests, while stadium tickets remain separate." },
      { title: "Understand the separate barbecue competition", body: "The World's Championship Bar-B-Que Contest runs February 25–27, 2027, ahead of the March 2–21 Rodeo season. A general barbecue-contest ticket includes public entertainment and a meal but not private team tent admission, which is invitation-controlled." },
      { title: "Know that headline concerts start after the rodeo", body: "The night's featured Star Stage entertainer performs after the final rodeo event and stage changeover. A fixed concert-start assumption can lead to poor transport timing; use the published arena start plus a buffer rather than promising an exact headliner minute." },
      { title: "Use updated Reliant Park and Reliant Stadium signage", body: "The 2027 organizer's visitor map calls the campus Reliant Park and the arena Reliant Stadium, formerly branded NRG Park and NRG Stadium. Parking, carnival, Reliant Center livestock and arena entrances differ. Use current event-specific transit, accessible drop-off and bag guidance rather than older NRG-branded maps." },
      { title: "Use 2027 special days and exact rodeo start times", body: "The organizer confirms 2027 Armed Forces Appreciation Day March 3, Black Heritage Day March 5, First Responders Day March 8, Community Day March 10 and Go Tejano Day March 14, with different grounds benefits. Rodeo sessions begin 6:45 p.m. on many weekdays or 2:45 p.m. selected weekends; check the specific day and ticket. Concert entertainers follow rodeo competition, not a fixed advertised concert-start minute." },
      { title: "Price the separate barbecue contest correctly", body: "For February 25-27, 2027, the official barbecue contest lists $30 adult admission (ages 13+), $10 for children 3-12, and free entry for children 2 and younger. Public entertainment and a barbecue plate are included, but admission does not grant access to private team tents, and carnival rides are extra. Check the organizer for current availability before buying." },
    ],
    relatedLinks: [{ href: "/county/harris", label: "Harris County guide", description: "Explore Houston beyond NRG Park." }, { href: "/event/fort-worth-stock-show-rodeo", label: "Fort Worth Stock Show and Rodeo", description: "Compare two major Texas rodeo trips." }, { href: "/browse/counties#county-harris", label: "Explore Harris County", description: "Plan more of the Houston trip." }, { href: "/events", label: "Texas events calendar", description: "Compare other major Texas rodeos." }],
    sources: [{ label: "RODEOHOUSTON 2027 arena performance schedule", url: "https://www.rodeohouston.com/rodeohouston/" }, { label: "RODEOHOUSTON 2027 barbecue contest tickets", url: "https://www.rodeohouston.com/worlds-championship-bar-b-que/" }, { label: "RODEOHOUSTON official 2027 dates and barbecue contest", url: "https://www.rodeohouston.com/the-houston-livestock-show-and-rodeo-announces-2027-dates/" }, { label: "Houston Livestock Show and Rodeo official site", url: "https://www.rodeohouston.com/" }, { label: "RODEOHOUSTON plan-your-visit guide", url: "https://www.rodeohouston.com/plan-your-visit/" }],
  },
  {
    slug: "fiesta-san-antonio",
    whyItMatters: "Fiesta is an 11-day citywide season rather than a single venue event, so visitors get more value by choosing a few priority parades, neighborhood events and traditions before booking the rest of the trip.",
    quickFacts: [
      { label: "2027 season", value: "April 15–25, 2027" },
      { label: "Texas Cavaliers River Parade", value: "April 19, 2027 (separately ticketed viewing options)" },
      { label: "Battle of Flowers Parade", value: "April 23, 2027" },
      { label: "Fiesta Flambeau Parade", value: "April 24, 2027 evening" },
      { label: "Fiesta Carnival", value: "April 15–25, 2027 at Alamodome Lot C" },
    ],
    planningSections: [
      { title: "Pick the specific Fiesta event before booking", body: "Fiesta San Antonio spans many parades, cultural celebrations, markets, carnival nights and nonprofit events across the city. Admission and reserved seating are controlled by individual organizers; a Fiesta season date is not an all-access citywide festival pass." },
      { title: "Know the three flagship parade dates", body: "For 2027, the Texas Cavaliers River Parade is April 19, the Battle of Flowers Parade is April 23 and the evening Fiesta Flambeau Parade is April 24. Verify the parade route, your particular block or seating entrance, road closure times and accessible viewing before arriving." },
      { title: "Treat Fiesta Carnival as a distinct venue", body: "The official 2027 Fiesta Carnival is scheduled April 15–25 at Alamodome Parking Lot C, 100 Montana Street. It is not on the River Walk parade route; carnival tickets and ride pricing should not be confused with river-parade seating or other festivities." },
      { title: "Plan a realistic multi-neighborhood day", body: "Fiesta venues spread across downtown and surrounding San Antonio communities. Choose no more than a couple of time-sensitive events per day, allow for closed streets and rideshare diversions, and confirm what your ticket allows if moving between sites." },
      { title: "Pair festivities with local history", body: "The Alamo, missions, Market Square and River Walk have their own schedules. A focused Fiesta itinerary can combine one major parade with nearby historic stops, but check crowd restrictions, entry reservations and traffic before assuming the attractions will be easy walk-ins." },
      { title: "Use announced start times to choose a parade", body: "The Texas Cavaliers River Parade is scheduled April 19, 2027 at 7 p.m.; Battle of Flowers is April 23 with a 9:55 a.m. vanguard and 10:30 a.m. main parade; Fiesta Flambeau is April 24 with a 7:15 p.m. vanguard and 7:45 p.m. main parade. Verify updated times, viewing sections and road closures with each parade organizer before traveling." },
      { title: "Do not plan around a suspended 2027 event", body: "The Conservation Society announced that A Night in Old San Antonio (NIOSA) is paused for 2027. Some older event listings may still show a projected NIOSA date. Verify the current Fiesta calendar and NIOSA organizer notices, and do not purchase travel or event tickets based on stale references." },
      { title: "Separate free kickoff activities from paid events", body: "Fiesta Fiesta at Travis Park on April 15 is listed as free admission, but other parades and hosted events may sell bleacher, chair or VIP tickets. Choose which experiences matter before setting a budget." },
    ],
    relatedLinks: [{ href: "/county/bexar", label: "Bexar County guide", description: "Plan attractions alongside Fiesta parades." }, { href: "/events/san-antonio-area-events", label: "San Antonio-area event calendar", description: "Compare Fiesta with other city and Hill Country events." }, { href: "/browse/counties#county-bexar", label: "Explore Bexar County", description: "Build a broader San Antonio visit." }, { href: "/events", label: "Texas events calendar", description: "Compare other major spring events." }],
    sources: [{ label: "Conservation Society NIOSA 2027 pause updates", url: "https://www.saconservation.org/niosaupdates/" }, { label: "Official 2027 parade dates and admission", url: "https://fiestasanantonio.org/parade/" }, { label: "Fiesta San Antonio official site", url: "https://fiestasanantonio.org/" }, { label: "Official Fiesta schedule", url: "https://fiestasanantonio.org/schedule/" }],
  },
  {
    slug: "scarborough-renaissance-festival",
    whyItMatters: "Scarborough runs across multiple spring weekends, giving visitors flexibility but also making themed programming and operating-day confirmation important before traveling to Waxahachie.",
    planningSections: [
      { title: "Choose the weekend", body: "Start with the current festival calendar and special programming because not every operating weekend is identical." },
      { title: "Plan for a full outdoor day", body: "Comfortable footwear, weather preparation and enough time for shows, food and artisan areas make the visit more manageable." },
      { title: "Confirm the operating calendar", body: "The published season spans many weeks but is not a continuous daily run; verify the exact operating day before departure." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-ellis", label: "Explore Ellis County", description: "Plan more stops around Waxahachie." }, { href: "/events", label: "Texas events calendar", description: "Compare other major Texas festivals." }],
    sources: [{ label: "Scarborough Renaissance Festival official site", url: "https://www.srfestival.com/" }],
  },
  {
    slug: "kerrville-folk-festival",
    whyItMatters: "The long-running festival is designed around songwriting, concerts, camping and community at Quiet Valley Ranch, making it suited to anything from a single-day visit to a multi-day Hill Country stay.",
    planningSections: [
      { title: "Choose day trip or campout", body: "Decide whether you want one concert day, a weekend, or a longer stay before selecting tickets and lodging or camping arrangements." },
      { title: "Build around the songwriter schedule", body: "Use the official daily lineup and workshop calendar to choose the performances and activities that matter most." },
      { title: "Prepare for the ranch setting", body: "Weather, footwear, water and arrival logistics matter at an outdoor multi-day festival; review current visitor and camping information before the trip." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-kerr", label: "Explore Kerr County", description: "Add more Hill Country stops around Kerrville." }, { href: "/events", label: "Texas events calendar", description: "Compare other music festivals." }],
    sources: [{ label: "Kerrville Folk Festival official site", url: "https://www.kerrvillefolkfestival.org/" }, { label: "Kerrville Folk Festival volunteer information", url: "https://www.kerrvillefolkfestival.org/volunteering/" }],
  },
  {
    slug: "wings-over-houston-airshow",
    whyItMatters: "Wings Over Houston is a large aviation event at Ellington Airport where transportation, arrival time and outdoor conditions can shape the day as much as the flying schedule.",
    planningSections: [
      { title: "Arrive with transportation settled", body: "The completed October 31–November 1, 2026 edition used shuttles because of construction and parking constraints. The organizer's homepage now identifies 2027 but has not published a dated 2027 schedule there. Do not assume last year's shuttle timetable or parking locations apply; wait for the new travel map before booking around arrival times." },
      { title: "Plan for a long outdoor day", body: "The 2026 gates and flight schedule are historical. For 2027, plan a flexible outdoor day with sun and hearing protection, comfortable shoes and a review of the new event's bag and access policies. The official current FAQ still refers to 2026 customer information, so do not use it as confirmation of 2027 ticket sales." },
      { title: "Check the performer schedule", body: "The organizer's homepage identifies 2027 and offers its email insider signup for new announcements; the separate show schedule still explicitly describes 2026. Wait for dated 2027 confirmation of performers, admission and access rather than reusing a completed lineup." },
    ],
    relatedLinks: [{ href: "/browse/counties#county-harris", label: "Explore Harris County", description: "Build more Houston stops around the airshow." }, { href: "/events/air-shows", label: "Texas air shows", description: "Compare other confirmed air-show weekends." }, { href: "/events", label: "Texas events calendar", description: "Compare other major fall events." }],
    sources: [{ label: "Wings Over Houston official site", url: "https://wingsoverhouston.com/" }, { label: "Wings Over Houston travel and parking", url: "https://wingsoverhouston.com/travel/" }, { label: "Wings Over Houston official show information (2026 archive until updated)", url: "https://wingsoverhouston.com/show-info/" }, { label: "Wings Over Houston official FAQ", url: "https://wingsoverhouston.com/faq/" }],
  },
  {
    slug: "amigo-airsho",
    whyItMatters: "El Paso's Amigo Airsho brings military aviation and high-performance flying to Biggs Army Airfield at Fort Bliss. Because it takes place on a military installation, the base-access rules, ticket type, traffic plan and arrival time are all central to the visit—not minor details.",
    quickFacts: [
      { label: "Last confirmed dates", value: "October 24–25, 2026 (completed)" },
      { label: "Airfield", value: "Biggs Army Airfield, Fort Bliss" },
      { label: "Admission / access", value: "2026 event completed; check new official entry and ticket terms" },
      { label: "2026 program (historical)", value: "Gates at 9 a.m.; aerial show approximately 11:30 a.m.–4:30 p.m., subject to change" },
    ],
    planningSections: [
      { title: "Check military-base access before purchasing or driving", body: "This show is on Fort Bliss. The organizer's archived FAQ required government-issued identification for the completed October 24–25, 2026 show. No 2027 date or visitor access plan is confirmed. Review all current entry, vehicle and prohibited-item rules and allow for security checks; admission alone is not the same thing as permission to ignore base-entry procedures." },
      { title: "Choose the exact day and ticket type", body: "The 2026 ticket page and purchase instructions are historical. Wait for a new organizer announcement and verify the dated checkout, age rules and ticket categories. Do not assume that Ticketmaster tickets or a third-party reseller are accepted." },
      { title: "Time your arrival around the aerial program", body: "For the completed 2026 edition, the official visitor FAQ listed gates opening at 9 a.m., aerial performances beginning approximately 11:30 a.m. and ending at 4:30 p.m., with the site closing at 5 p.m. All timings and demonstration aircraft can change for weather and operations." },
      { title: "Explore year-round aviation education", body: "The nonprofit organizer also runs Blueprint to Your Future, a speaker series for middle and high school students, and Fly HigHER, a mentoring and hands-on aviation initiative. The organizer states that applications for its 30-person 2026 class are closed; check directly for later opportunities rather than assuming admission is part of an airshow ticket." },
      { title: "Make an El Paso weekend of it", body: "Add nearby El Paso attractions only after allowing adequate time for installation entry and post-show traffic. Consider an overnight stay rather than attempting a long late-night return after the flying program." },
    ],
    relatedLinks: [
      { href: "/events/air-shows", label: "Texas air shows", description: "Compare verified Texas air-show dates and travel requirements." },
      { href: "/county/el-paso", label: "Explore El Paso County", description: "Plan museums, history and other stops around the show." },
      { href: "/event/texas-capital-air-show", label: "Texas Capital Air Show", description: "Compare another fall Texas air show." },
    ],
    sources: [
      { label: "Amigo Airsho 2026 official dates", url: "https://www.amigoairsho.com/home" },
      { label: "Amigo Airsho 2026 tickets", url: "https://www.amigoairsho.com/tickets" },
      { label: "Amigo Airsho archived 2026 visitor FAQ", url: "https://www.amigoairsho.com/faqs" },
      { label: "Organizer STEAM education programs", url: "https://www.amigoairsho.com/steam-initiatives" },
    ],
  },
  {
    slug: "texas-capital-air-show",
    whyItMatters: "The Texas Capital Air Show makes San Marcos a practical Central Texas aviation weekend with aerial performances and static displays. Its parking-pass rules are materially different from air shows that include parking in admission, so choosing tickets and transportation together is essential.",
    quickFacts: [
      { label: "2026 dates", value: "November 7–8" },
      { label: "Airport", value: "San Marcos Regional Airport" },
      { label: "Flying", value: "Approximately noon–4 p.m." },
      { label: "Gates", value: "9:30 a.m.–4:30 p.m. (parking opens 9 a.m.)" },
      { label: "Parking", value: "A separate advance parking pass is required for vehicles parked at the show" },
    ],
    planningSections: [
      { title: "Buy admission and parking separately", body: "The organizer states that a parking pass is required for vehicles parking at the event and must be purchased in advance; tickets alone do not include general parking. One pass is per vehicle, and general parking inventory is limited. Premium ticket packages may have different arrangements; confirm them before checkout." },
      { title: "Choose seats or general admission based on shade and comfort", body: "General admission is outdoors with limited shade; the organizer also offers reserved seating and premium hospitality. As of the official 2026 ticket page, children age 15 and under receive free general admission when accompanying a ticketed adult, but not necessarily free premium seating. Recheck the current offer before booking." },
      { title: "Use the official flying window", body: "The organizer currently lists parking opening at 9 a.m., gates at 9:30 a.m., flying approximately noon–4 p.m., and gates closing at 4:30 p.m. Performers and sequence can change. Check the official schedule and grounds map the week of the show." },
      { title: "Verify mobility and entry arrangements", body: "Accessible parking requires a general parking pass plus the appropriate placard or license plate; designated spaces are limited and first come, first served. Review the organizer's entry restrictions, venue map and accessibility guidance before arrival." },
      { title: "Extend the visit around San Marcos", body: "San Marcos makes a convenient base for Central Texas food, river and Hill Country attractions. Reserve nearby lodging if coming from outside the region, but prioritize confirmed show-day traffic and parking instructions over speculative travel-time estimates." },
    ],
    relatedLinks: [
      { href: "/events/air-shows", label: "Texas air shows", description: "Compare upcoming and recurring aviation events." },
      { href: "/county/hays", label: "Explore Hays County", description: "Build a longer San Marcos itinerary." },
      { href: "/event/amigo-airsho", label: "Amigo Airsho", description: "Compare another late-2026 aviation weekend." },
    ],
    sources: [
      { label: "Texas Capital Air Show 2026 homepage", url: "https://texascapitalairshow.com/" },
      { label: "Official ticket types and parking-pass rules", url: "https://texascapitalairshow.com/tickets/" },
      { label: "Official flying schedule", url: "https://texascapitalairshow.com/guest-information/schedule/" },
      { label: "Official accessibility rules", url: "https://texascapitalairshow.com/guest-information/accessibility/" },
    ],
  },
  {
    slug: "bluebonnet-airshow",
    whyItMatters: "Burnet's Bluebonnet Airshow combines Commemorative Air Force heritage with a concentrated Hill Country flying day. The show works well as a day trip or overnight visit, but public parking is not at the airfield, which makes transportation planning especially important.",
    quickFacts: [
      { label: "Confirmed next show", value: "Saturday, March 20, 2027" },
      { label: "Airfield", value: "Burnet Municipal Airport" },
      { label: "Gates / flying", value: "Gates 9 a.m.; flying from noon" },
      { label: "Parking", value: "No general-public airport parking; consult official offsite parking instructions" },
    ],
    planningSections: [
      { title: "Do not drive directly to airport parking", body: "The Commemorative Air Force Highland Lakes Squadron states that general-public parking is not available at the airport. Read its current parking/shuttle guidance and plan the drop-off or departure arrangement before starting your trip to Burnet." },
      { title: "Check advance tickets and age categories", body: "The linked TicketSignup page confirms the 35th annual show on March 20, 2027, but its registration step reported sales closed on November 27, 2026. Older date and admission text remains on the organizer site. Do not treat a Buy Tickets button alone as verified availability; wait for the updated 2027 checkout and age categories." },
      { title: "Weather and refunds", body: "The organizer says tickets are nonrefundable if weather prevents or interrupts the airshow." },
      { title: "Keep the flying lineup current", body: "The official website prominently recaps the 2026 aircraft and performers. Those are historical highlights, not a verified 2027 lineup. Check for a current-year flying roster as the March event approaches." },
      { title: "Plan the rest of Burnet County", body: "Tie the show to Burnet, local museums and Highland Lakes drives. If booking a hotel, compare Burnet-area availability first without claiming that any unverified property is within walking distance." },
    ],
    relatedLinks: [
      { href: "/events/air-shows", label: "Texas air shows", description: "Browse verified upcoming Texas aviation events." },
      { href: "/county/burnet", label: "Explore Burnet County", description: "Make a weekend of the Highland Lakes visit." },
      { href: "/event/wings-over-cowtown-airshow", label: "Wings Over Cowtown", description: "Compare a spring 2027 North Texas aviation weekend." },
    ],
    sources: [{ label: "Official CAF Highland Lakes Squadron Bluebonnet Airshow 2027 information", url: "https://www.bluebonnetairshow.com/" }, { label: "Organizer-linked dated 2027 registration and ticket status", url: "https://www.ticketsignup.io/TicketEvent/BluebonnetAirshow" }],
  },
  {
    slug: "wings-over-cowtown-airshow",
    whyItMatters: "Wings Over Cowtown brings military aviation to Naval Air Station Joint Reserve Base Fort Worth. The U.S. Navy's published 2027 Blue Angels schedule lists April 24–25, but host-site visitor information is still being developed, so the guide separates confirmed dates from details visitors must wait to verify.",
    quickFacts: [
      { label: "Confirmed 2027 dates", value: "April 24–25" },
      { label: "Location", value: "NAS Joint Reserve Base Fort Worth" },
      { label: "2027 performer", value: "U.S. Navy Blue Angels (on the Navy's published 2027 schedule)" },
      { label: "Tickets / gates / parking", value: "Not yet published on the host's current official event site" },
    ],
    planningSections: [
      { title: "Dates are confirmed; visitor logistics are not", body: "The U.S. Navy's 2027 demonstration-team schedule confirms the two Fort Worth show dates. The organizer's official website currently says it is being updated, so do not treat any old show hours, access gates or prices as 2027 facts." },
      { title: "Plan for a military installation", body: "Admission, ID screening, installation access, transportation and prohibited items may differ from civilian-airport shows. Check the host's official visitor information when published, especially if arriving with children or visitors without standard U.S. identification." },
      { title: "Avoid speculative tickets and resale listings", body: "We have not verified a current official admission checkout for 2027. Texas Defined should link to the host rather than presenting a fabricated ticket offer or unrelated Ticketmaster event." },
      { title: "Explore Fort Worth beyond the show", body: "Fort Worth's museum district, Stockyards and other attractions can make the weekend worthwhile even if aviation scheduling changes. Book nearby lodging only after selecting a realistic travel base and checking current base access." },
    ],
    relatedLinks: [
      { href: "/events/air-shows", label: "Texas air shows", description: "See the statewide verified aviation calendar." },
      { href: "/county/tarrant", label: "Explore Tarrant County", description: "Build a Fort Worth travel itinerary." },
      { href: "/event/bluebonnet-airshow", label: "Bluebonnet Airshow", description: "Compare another upcoming 2027 Texas show." },
    ],
    sources: [
      { label: "Official Wings Over Cowtown host website", url: "https://www.wingsovercowtown.com/" },
      { label: "Official U.S. Navy Blue Angels show schedule", url: "https://www.blueangels.navsea.cloud.navy.mil/show/" },
    ],
  },
];

const detailBySlug = new Map(expandedDetails.map((detail) => [detail.slug, detail]));
const indexBySlug = new Map(majorEventIndexRecords.map((event) => [event.slug, event]));

export function getExpandedMajorEventAuthorityServer(slug: string): MajorEventAuthorityRecord | null {
  const event = indexBySlug.get(slug);
  const detail = detailBySlug.get(slug);
  if (!event || !detail) return null;
  const { slug: _slug, ...authorityDetail } = detail;
  return { ...event, ...authorityDetail };
}
