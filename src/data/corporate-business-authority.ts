/** Employer planning guidance, distinct from the industry guides' dated economic statistics. */
export const BUSINESS_PLANNING_REVIEWED_ON = "2026-12-17";
export const BUSINESS_PLANNING_REVIEW_DUE = "2027-03-17";

type Source = { label: string; url: string };
type Scenario = { title: string; evidence: string };
type SectorPlanningGuide = {
  title: string;
  answer: string;
  scenarios: readonly Scenario[];
  decision: string;
  sources: readonly Source[];
};

const permits = { label: "Texas Business Permit Office", url: "https://gov.texas.gov/business/page/business-permits-office" };
const environmental = { label: "TCEQ environmental guidance by business type", url: "https://www.tceq.texas.gov/assistance/resources/business_type.html" };
const licensing = { label: "Texas Department of Licensing and Regulation programs", url: "https://www.tdlr.texas.gov/licenses.htm" };
const freight = { label: "TxDOT Texas Freight Mobility Plan", url: "https://www.txdot.gov/projects/planning/freight-planning/texas-freight-mobility-plan.html" };

export const BUSINESS_SITE_SELECTION: Readonly<Partial<Record<string, SectorPlanningGuide>>> = {
  "corporate-professional-services": {
    title: "What should a corporate or professional-services employer verify before choosing a Texas office?",
    answer: "Compare office locations by the occupations the operation actually needs and the activities each office will perform. A headquarters, shared-service center and regulated professional practice can face very different workforce and authorization requirements.",
    scenarios: [
      { title: "Headquarters or shared services", evidence: "List each job family and required seniority. Compare occupation-level labor data and employer recruiting evidence, then model actual office attendance and the corresponding commute shed. A nearby airport is useful only if employees and visiting teams can reach the site." },
      { title: "Regulated practice or staffing service", evidence: "Identify the service you will provide, which entity contracts with clients, and whether particular personnel or businesses need credentials. Confirm the responsible regulator and applicable licenses before promising a first-client date; generic entity registration is not permission to practice." },
    ],
    decision: "Sample decision gate: send both finalist sites the same hiring plan, office footprint and proposed service list. Ask HR for written recruitment assumptions and the relevant agency or counsel for any licensing determination. Keep unconfirmed items visible rather than assigning them a zero cost.",
    sources: [licensing, permits, { label: "TWC labor-market information", url: "https://lmi.twc.texas.gov/" }],
  },
  "advanced-manufacturing": {
    title: "How should manufacturers compare possible Texas facilities?",
    answer: "Screen a facility against its particular production process before comparing rent. Electrical service, industrial water, wastewater, emissions, waste handling, truck access and local land-use approvals may determine whether a site can operate at all.",
    scenarios: [
      { title: "Assembly and fulfillment", evidence: "Request a utility-capacity letter for the actual equipment load, a layout showing receiving and dispatch, and a fire/building review for the proposed use. Check the material flow and the amount of space occupied by work-in-progress, not just the building area." },
      { title: "Coating, finishing or process-intensive production", evidence: "Describe materials, chemicals, process exhaust, wastewater and waste streams to the appropriate agencies. TCEQ organizes environmental assistance by business activity, including operations such as metal finishing and surface coating. Document applicable approvals and lead times before committing to a start date." },
    ],
    decision: "Use a pass/fail gate for adequate utilities, lawful use and any required permits, then compare operating cost and staffing. An industrial shell's advertised availability does not establish that the intended process can be installed or permitted.",
    sources: [environmental, permits, { label: "TCEQ small business and local government assistance", url: "https://www.tceq.texas.gov/assistance/sblga.html" }],
  },
  "trade-transportation-logistics": {
    title: "How should logistics companies compare Texas distribution sites?",
    answer: "Compare distribution sites around actual freight lanes, shipment types, service promises and loading requirements. Proximity to a highway, border crossing, rail line or port alone cannot establish delivered cost or reliable transit time.",
    scenarios: [
      { title: "Regional parcel or truck distribution", evidence: "Build a common lane sheet with origin, destination, weekly loads and appointment windows. Ask carriers to quote the same lanes and access conditions, including dock hours, detention and alternate routing where applicable." },
      { title: "Port, rail or cross-border-dependent operations", evidence: "Identify the actual transfer facilities, intermodal access, handling arrangements and any agency requirements for the commodity being moved. Verify present-day routes and facility access; planned network improvements should be modeled as a separate future scenario." },
    ],
    decision: "Use the TxDOT statewide freight plan as context for infrastructure priorities, not a promise that a project is completed. A comparison is ready for executive review only when a proposed site has lane-specific carrier evidence, practical loading access and a workable disruption alternative.",
    sources: [freight, { label: "TxDOT truck route and lane guidance", url: "https://www.txdot.gov/manuals/trf/smk/regulatory_signs/truck_routes-i1008510.html" }, permits],
  },
  "technology-semiconductors": {
    title: "What should semiconductor and technology companies verify before relocating to Texas?",
    answer: "Distinguish design or software offices from fabrication, packaging and test facilities. A location that works for a design team may not meet the utility reliability, process permits or supply requirements of physical manufacturing.",
    scenarios: [
      { title: "Design, engineering or software", evidence: "Map the engineering disciplines and experience needed to the candidate labor markets. Verify hiring assumptions and any research or university relationships directly; do not count a university's proximity as committed access to graduates or facilities." },
      { title: "Fabrication, packaging or testing", evidence: "Request process-specific power, water, wastewater and resilience information from utilities and facility operators. Identify environmental approvals, qualification lead times and supplier continuity requirements. Compare base operating assumptions without a speculative incentive." },
    ],
    decision: "The Texas Semiconductor Innovation Fund has a specific program scope and application process. Keep a documented incentive scenario separate from the operating base case; never record an expected award as cash received or assume a project qualifies.",
    sources: [{ label: "Texas Semiconductor Innovation Fund", url: "https://gov.texas.gov/business/page/tsif" }, environmental, permits],
  },
  "aerospace-aviation-defense": {
    title: "What should aerospace and aviation employers establish before a Texas facility move?",
    answer: "Start with the activities permitted at the new site: administration, engineering, repair, testing or production. Different business functions create different facility, workforce and regulatory needs; a general industrial listing does not demonstrate approval for the intended use.",
    scenarios: [
      { title: "Engineering or administrative office", evidence: "Separate ordinary office requirements from any contract-specific information or access obligations. Confirm staffing and space needs without publishing sensitive program, equipment or facility details in a general site comparison." },
      { title: "Repair, testing or regulated manufacturing", evidence: "Confirm the facility and activity requirements with the responsible authorities and contractual counterparts before budgeting a launch. Export classification is activity- and item-specific; the U.S. Bureau of Industry and Security explains the classification starting point, which is different from a customs tariff classification." },
    ],
    decision: "Require a responsible compliance owner to sign off on activity, site authorization and applicable export or contractual obligations. The regional aerospace cluster is a research lead, not proof that a particular business or location is authorized.",
    sources: [{ label: "U.S. BIS export classification guidance", url: "https://www.bis.gov/licensing/classify-your-item" }, { label: "FAA repair station certification resources", url: "https://www.faa.gov/aircraft/repair" }, permits],
  },
  "hospitality-tourism-culture": {
    title: "What should hospitality and corporate-event operators compare before choosing a Texas location?",
    answer: "Define the activity and customer mix first: lodging, meetings, food service and entertainment can have different space, cost, permitting and tax requirements. Compare the same guest volume and operating dates, then test seasonality using actual evidence rather than a destination's reputation.",
    scenarios: [
      { title: "Hotel or lodging operator", evidence: "Confirm the address, room inventory and local requirements before modeling occupancy and room revenue. Texas Comptroller hotel occupancy tax guidance distinguishes state rules from local hotel taxes; verify the applicable jurisdiction and charge, not just the city name." },
      { title: "Meeting or event operator", evidence: "Request a layout-specific capacity, complete quote, cancellation terms and any catering or equipment restrictions. The Comptroller's local hotel occupancy tax publication distinguishes sleeping-room charges from other hotel space; have the operator establish exactly what taxes apply to each quote line." },
    ],
    decision: "For a venue-based relocation, compare equivalent event plans and separate meeting space, food, transport, room blocks and local approvals. Use the corporate events finder for independent venue discovery, not confirmed availability or contracted rates.",
    sources: [{ label: "Texas Comptroller hotel occupancy tax", url: "https://comptroller.texas.gov/taxes/hotel/" }, { label: "Texas Comptroller local hotel occupancy tax guidance", url: "https://comptroller.texas.gov/taxes/publications/96-224.php" }, permits],
  },
  "financial-services": {
    title: "What should financial services companies verify before choosing a Texas location?",
    answer: "Separate office and workforce needs from the activities the business is authorized to carry out. Opening an office, serving customers, handling client assets or giving regulated advice may involve different requirements.",
    scenarios: [
      { title: "Back-office or technology operations", evidence: "Identify required occupations, secure workspace needs, continuity planning and whether client-facing activities are excluded from the proposed site. Ask recruitment and operations teams to document the same staffing and resilience assumptions for each candidate." },
      { title: "Customer-facing or regulated financial activity", evidence: "Identify the legal entity, exact service and responsible regulator. The Texas Department of Banking oversees specified state-chartered and licensed activities; the SEC's investment-adviser guidance explains how regulatory treatment depends on the activity and other criteria. Confirm the particular path with qualified advisers." },
    ],
    decision: "Do not treat an ordinary business registration, existing out-of-state authorization or office lease as permission to offer a regulated financial product. Set a separate documented regulatory gate before accepting business from customers.",
    sources: [{ label: "Texas Department of Banking", url: "https://dob.texas.gov/" }, { label: "SEC investment advisers guidance", url: "https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks/investment-advisers" }, permits],
  },
};

export const EVENT_PLANNING_SOURCES = [
  { label: "George R. Brown Convention Center floor plans", url: "https://www.grbhouston.com/planners/floor-plans/" },
  { label: "George R. Brown Convention Center event inquiry", url: "https://www.grbhouston.com/planners/book-an-event/" },
  { label: "Kay Bailey Hutchison Convention Center facility floor plans", url: "https://www.dallasconventioncenter.com/planner/facility-floor-plans" },
  { label: "Kay Bailey Hutchison Convention Center event RFP", url: "https://www.dallasconventioncenter.com/planners/submit-rfp" },
] as const;

export const BUSINESS_STARTUP_PLANNING_SOURCES = [
  { label: "Texas Governor — start a business and current resource guide", url: "https://gov.texas.gov/business/page/start-a-business" },
  permits,
  licensing,
  { label: "Texas Comptroller — sales tax permits", url: "https://comptroller.texas.gov/taxes/permit/" },
  { label: "Texas SOS Form 205 instructions and fee", url: "https://www.sos.texas.gov/business/form-205-instructions" },
  { label: "Texas SOS business startup guidance", url: "https://www.sos.texas.gov/business/start-a-texas-business" },
  { label: "Texas Comptroller franchise tax thresholds", url: "https://comptroller.texas.gov/taxes/franchise/" },
  { label: "FinCEN beneficial ownership reporting", url: "https://www.fincen.gov/boi" },
  { label: "IRS employer identification number", url: "https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number" },
  { label: "TWC new-hire reporting laws", url: "https://efte.twc.texas.gov/new_hire_reporting_laws.html" },
] as const;

export const BUSINESS_RELOCATION_PLANNING_SOURCES = [
  { label: "Texas Governor — moving a business to Texas", url: "https://gov.texas.gov/business/page/moving-business-to-texas" },
  { label: "Texas economic development incentives", url: "https://gov.texas.gov/business/page/incentives" },
  { label: "IRS Publication 15-B employer guidance", url: "https://www.irs.gov/publications/p15b" },
  permits,
] as const;

export const BUSINESS_PLANNING_URLS = [
  "/corporate-events",
  "/article/corporate-relocation-to-texas",
  "/start-a-business-in-texas",
  ...Object.keys(BUSINESS_SITE_SELECTION).map((slug) => "/texas-industries/" + slug),
] as const;
