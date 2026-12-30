(() => {
  const CHOICE_ID = "td-stay-affiliate-options";
  const OWNER_ID = "td-vrbo-owner-referral";
  const EXPEDIA_SURFACE_ID = "expedia-travel-surface";
  const STAY_SLOT_SELECTOR = "[data-stay-nearby-slot]";
  const CJ_PUBLISHER_ID = "101876465";
  // Generated from src/data/cj-account-verified-links.json; checked by the canonical account-link test.
  const CJ_VERIFIED_STAY_LINKS = {"rvshare":{"advertiserId":"5126501","linkId":"15734916","base":"https://www.kqzyfj.com/click-101876465-15734916","destination":"https://rvshare.com/","deepLink":true,"includeDestination":true,"allowedDestinations":["https://rvshare.com/"]},"orbitz":{"advertiserId":"4861280","linkId":"15734579","base":"https://www.tkqlhce.com/click-101876465-15734579","destination":"https://www.orbitz.com/","deepLink":true,"includeDestination":true,"allowedDestinations":["https://www.orbitz.com/"]},"travelocity":{"advertiserId":"1549809","linkId":"15230459","base":"https://www.kqzyfj.com/click-101876465-15230459","destination":"https://www.travelocity.com/","deepLink":true,"includeDestination":false,"allowedDestinations":["https://www.travelocity.com/"]},"vrbo":{"advertiserId":"2691607","linkId":"10697641","base":"https://www.tkqlhce.com/click-101876465-10697641","destination":"https://www.vrbo.com/","deepLink":true,"includeDestination":false,"allowedDestinations":["https://www.vrbo.com/","https://www.vrbo.com/vacation-rentals/usa/texas/waco/waco-convention-center"]},"vrbo-owner":{"advertiserId":"2691607","linkId":"10697642","base":"https://www.dpbolvw.net/click-101876465-10697642","destination":"https://www.vrbo.com/en-us/list/lead","deepLink":true,"includeDestination":true,"allowedDestinations":["https://www.vrbo.com/en-us/list/lead"]}};
  // CJ-generated Hotels.com Evergreen click: preserve link AID and partner-specific SID.
  const CJ_HOTELS_EVERGREEN_BASE = "https://www.anrdoezrs.net/click-101876465-15734399";
  const HOTELS_DESTINATION = "https://www.hotels.com/";
  // Verified Palestine destination directory for the Polar Express booking guide.
  const PALESTINE_HOTELS_DESTINATION = "https://www.hotels.com/de1634643/hotels-palestine-texas/";
  // Independently verified 2026-10-26 Hotels.com city directories, not room inventory.
  const MCALLEN_HOTELS_DESTINATION = "https://www.hotels.com/de1644308/hotels-mcallen-and-vicinity-texas/";
  const SOUTH_PADRE_HOTELS_DESTINATION = "https://www.hotels.com/de1644316/hotels-south-padre-island-and-vicinity-texas/";
  // Approved standard Motel 6 CJ creative; PID 101876465 is not account CID 8062457.
  const MOTEL6_STANDARD_AID = "17198227";
  const MOTEL6_PATH = /^\/(?:article\/(?:fredericksburg-history-weekend-guide|goliad-history-weekend-guide|washington-on-the-brazos-weekend-guide)(?:\/|$)|explore\/(?:road-trips(?:\/|$)|weekend-getaways(?:\/|$)|near\/[a-z0-9-]+\/day-trips(?:\/|$))|texas-tailgating-guide(?:\/|$)|texas-roadside-oddities(?:\/|$)|event\/[a-z0-9-]*(?:halloween|haunted|ghost|pumpkin|trick-or-treat)[a-z0-9-]*(?:\/|$))/;
  function motel6Eligible(pathname = window.location.pathname) {
    return MOTEL6_PATH.test(String(pathname || "").replace(/\/+$/, ""));
  }
  function buildMotel6Link(aid, pathname = window.location.pathname) {
    if (aid === MOTEL6_STANDARD_AID) return "https://www.tkqlhce.com/click-" + CJ_PUBLISHER_ID + "-" + aid + "?sid=" + encodeURIComponent(hotelsComPageSid(pathname));
    throw new Error("Unreviewed Motel 6 CJ link ID");
  }

  const ORBITZ_DESTINATION = "https://www.orbitz.com/";
  const TRAVELOCITY_DESTINATION = "https://www.travelocity.com/";
  const VRBO_DESTINATION = "https://www.vrbo.com/";
  const RVSHARE_DESTINATION = "https://rvshare.com/";
  const VRBO_OWNER_DESTINATION = "https://www.vrbo.com/en-us/list/lead";
  const VERIFIED_PROPERTY_DESTINATIONS = new Map([
    ["Courtyard Fort Worth University Drive", "https://www.hotels.com/ho122433/courtyard-by-marriott-fort-worth-university-drive-fort-worth-united-states-of-america/"],
    ["Hilton Garden Inn Fort Worth Medical Center", "https://www.hotels.com/ho403739/hilton-garden-inn-fort-worth-medical-center-fort-worth-united-states-of-america/"],
    ["Homewood Suites by Hilton Fort Worth Medical Center", "https://www.hotels.com/ho434078/homewood-suites-by-hilton-fort-worth-medical-center-tx-fort-worth-united-states-of-america/"],
    ["Graduate by Hilton Dallas", "https://www.hotels.com/ho214111/the-lumen-dallas-united-states-of-america/"],
    ["The Highland Dallas, Curio Collection by Hilton", "https://www.hotels.com/ho239327/the-highland-dallas-curio-collection-by-hilton-dallas-united-states-of-america/"],
    ["Hotel Mockingbird, Dallas, a Tribute Portfolio Hotel", "https://www.hotels.com/ho129054/the-beeman-hotel-dallas-united-states-of-america/"],
    ["Live! by Loews – Arlington, TX", "https://www.hotels.com/ho1066640416/live-by-loews-arlington-tx-arlington-united-states-of-america/"],
    ["Loews Arlington Hotel", "https://www.hotels.com/ho2949850752/loews-arlington-arlington-united-states-of-america/"],
    ["Drury Plaza Hotel Dallas Arlington", "https://www.hotels.com/ho3155976672/drury-plaza-hotel-dallas-arlington-arlington-united-states-of-america/"],
    ["W Dallas", "https://www.hotels.com/ho241720/w-dallas-victory-dallas-united-states-of-america/"],
    ["Homewood Suites by Hilton Dallas Downtown, TX", "https://www.hotels.com/ho433692/homewood-suites-by-hilton-dallas-downtown-tx-dallas-united-states-of-america/"],
    ["Hilton Anatole", "https://www.hotels.com/ho115100/hilton-anatole-dallas-united-states-of-america/"],
    ["Tru by Hilton Northlake Fort Worth", "https://www.hotels.com/ho1830497920/tru-by-hilton-northlake-fort-worth-tx-roanoke-united-states-of-america/"],
    ["Home2 Suites by Hilton Fort Worth Northlake", "https://www.hotels.com/ho599143232/home2-suites-by-hilton-fort-worth-northlake-roanoke-united-states-of-america/"],
    ["Holiday Inn Express & Suites Fort Worth North - Northlake", "https://www.hotels.com/ho929311744/holiday-inn-express-suites-fort-worth-north-northlake-an-ihg-hotel-roanoke-united-states-of-america/"],
    ["Albert Hotel", "https://www.hotels.com/ho3489929696/albert-hotel/"],
    ["Fredericksburg Inn & Suites", "https://www.hotels.com/ho109548/fredericksburg-inn-suites-fredericksburg-united-states-of-america/"],
    ["Hoffman Haus", "https://www.hotels.com/ho243589/hoffman-haus-fredericksburg-united-states-of-america/"],
    ["Grand Galvez", "https://www.hotels.com/ho145347/hotel-galvez-spa-galveston-united-states-of-america/"],
    ["The Tremont House", "https://www.hotels.com/ho145366/the-tremont-house-galveston-united-states-of-america/"],
    ["Harbor House Hotel & Marina at Pier 21", "https://www.hotels.com/ho132202/harbor-house-at-pier-21-galveston-united-states-of-america/"],
    ["Courtyard by Marriott Waco", "https://www.hotels.com/ho116039/courtyard-by-marriott-waco-waco-united-states-of-america/"],
    ["Hilton Waco", "https://www.hotels.com/ho112972/hilton-waco-waco-united-states-of-america/"],
    ["Hotel 1928", "https://www.hotels.com/ho3586848288/hotel-1928/"],
    ["Best Western Johnson City Inn", "https://www.hotels.com/ho494047/best-western-johnson-city-inn-johnson-city-united-states-of-america/"],
    ["Carter Creek Winery Resort & Spa", "https://www.hotels.com/ho1266792032/carter-creek-winery-resort-spa-johnson-city-united-states-of-america/"],
    ["Walden Retreats", "https://www.hotels.com/ho2462492672/walden-retreats-johnson-city-united-states-of-america/"],
    ["Best Western Plus Sweetwater Inn & Suites", "https://www.hotels.com/ho506095/best-western-plus-sweetwater-inn-suites-sweetwater-united-states-of-america/"],
    ["La Quinta Inn & Suites by Wyndham Sweetwater East", "https://www.hotels.com/ho636049152/la-quinta-inn-suites-by-wyndham-sweetwater-east-sweetwater-united-states-of-america/"],
    ["Microtel Inn & Suites by Wyndham Sweetwater", "https://www.hotels.com/ho532248/microtel-inn-and-suites-by-wyndham-sweetwater-sweetwater-united-states-of-america/"],
  ]);
  // Exact property listings are verified on Hotels.com and tied to official venue sources.
  // Use the existing CJ deep-link gate and click telemetry; do not store prices or dates.
  // No offering is published for the unfinished Leggett resort or legal explainer.
  const CASINO_HOTEL_CHOICES = new Map([
    ["/explore/casinos/kickapoo-lucky-eagle", Object.freeze([
      { name: "Kickapoo Lucky Eagle Casino Hotel", destination: "https://www.hotels.com/ho440446/kickapoo-lucky-eagle-casino-hotel-eagle-pass-united-states-of-america/", sourceUrl: "https://luckyeagletexas.com/", context: "Hotel at the Eagle Pass gaming property" },
    ])],
    ["/explore/casinos/near-houston", Object.freeze([
      { name: "Golden Nugget Lake Charles", destination: "https://www.hotels.com/ho483104/golden-nugget-lake-charles-lake-charles-united-states-of-america/", sourceUrl: "https://www.goldennugget.com/lake-charles/hotel/", context: "Louisiana resort hotel across the state line" },
      { name: "L'Auberge Casino Resort Lake Charles", destination: "https://www.hotels.com/ho268798/l-auberge-casino-resort-lake-charles-lake-charles-united-states-of-america/", sourceUrl: "https://www.llakecharles.com/visit", context: "Lake Charles resort stay in Louisiana" },
    ])],
    ["/explore/casinos/near-dallas-fort-worth", Object.freeze([
      { name: "Choctaw Casino & Resort Durant", destination: "https://www.hotels.com/ho576680/choctaw-casino-resort-durant-durant-united-states-of-america/", sourceUrl: "https://www.choctawcasinos.com/durant/", context: "Resort hotel in Durant, Oklahoma" },
    ])],
  ]);
  function casinoHotelChoices(pathname = window.location.pathname) {
    const normalized = String(pathname || "/").replace(/\/+$/, "") || "/";
    return CASINO_HOTEL_CHOICES.get(normalized) || [];
  }

  const FEATURED_GOLF_STAYS = new Map([
    ["/sports-venue/pga-frisco-fields-ranch", Object.freeze({
      name: "Omni PGA Frisco Resort & Spa",
      destination: "https://www.hotels.com/ho2796737888/omni-pga-frisco-resort-frisco-united-states-of-america/",
      sourceUrl: "https://www.omnihotels.com/hotels/pga-frisco",
      verifiedAt: "2026-09-23",
      context: "Omni PGA Frisco Resort & Spa is part of the PGA Frisco destination, with Fields Ranch golf and PGA District amenities on site.",
    })],
    ["/sports-venue/tpc-san-antonio", Object.freeze({
      name: "JW Marriott San Antonio Hill Country Resort & Spa",
      destination: "https://www.hotels.com/ho325236/jw-marriott-san-antonio-hill-country-resort-spa-san-antonio-united-states-of-america/",
      sourceUrl: "https://www.marriott.com/en-us/hotels/satjw-jw-marriott-san-antonio-hill-country-resort-and-spa/overview/",
      verifiedAt: "2026-09-23",
      context: "Marriott identifies TPC San Antonio as an on-site resort golf experience and says eligible resort guests can access its two championship courses.",
    })],
    ["/sports-venue/memorial-park-golf-course", Object.freeze({
      name: "Holiday Inn Express & Suites Houston - Memorial Park Area",
      destination: "https://www.hotels.com/ho211068/holiday-inn-express-suites-houston-memorial-park-area-an-ihg-hotel-houston-united-states-of-america/",
      sourceUrl: "https://www.ihg.com/holidayinnexpress/hotels/us/en/houston/houqr/hoteldetail",
      verifiedAt: "2026-09-23",
      context: "IHG lists Memorial Park golf and tennis about two miles from this hotel, making it a practical lodging option for a Memorial Park Golf Course visit.",
    })],
  ]);
  // Exact verified Hotels.com hotel listing, restricted to the matching authority page.
  // Reuse only TexasDefined's existing CJ deep-link builder and disclosure; no assumed commission.
  const HOTEL_PASO_EXACT_STAY = Object.freeze({
    name: "Hotel Paso Del Norte, Autograph Collection",
    destination: "https://www.hotels.com/ho114680/hotel-paso-del-norte-autograph-collection-el-paso-united-states-of-america/",
    sourceUrl: "https://www.hotelpdn.com/location",
    verifiedAt: "2026-10-17",
  });
  function hotelPasoStay(pathname = window.location.pathname) {
    const normalized = String(pathname || "/").replace(/\/+$/, "") || "/";
    return normalized === "/destination/hotel-paso-del-norte" ? HOTEL_PASO_EXACT_STAY : null;
  }

  const HOTEL_FIRST_PATH = /^\/(?:sports\/teams\/|event\/|events(?:\/|$)|sports-venue\/|horse-racing\/gillespie-county-fairgrounds(?:\/|$)|sports-venues(?:\/|$)|texas-state-fair(?:\/|$))/;
  const BOTH_PATH = /^\/(?:article\/chip-and-joanna-gaines-magnolia-waco(?:\/|$)|destination\/|explore(?:\/|$)|city\/|county\/|best-places-to-go-camping-in-texas(?:\/|$)|texas-college-towns(?:\/|$)|texas-tailgating-guide(?:\/|$)|texas-unique-lodging(?:\/|$)|texas-music-venues(?:\/|$)|texas-roadside-oddities(?:\/|$))/;
  const RVSHARE_PATH = /^\/(?:best-places-to-go-camping-in-texas(?:\/|$)|explore\/(?:rv-parks|state-parks|road-trips|outdoors)(?:\/|$))/;
  const OWNER_PATH = /^\/real-estate\/?$/;
  const TRAVEL_SECTION = /\b(?:travel|lodging|road trips?|weekend getaways?|events?)\b/i;
  const OWNER_SECTION = /\b(?:real estate|vacation rentals?|short[- ]term rentals?|property investment)\b/i;
  const PLACEMENT_HEADING = /\b(?:where to stay|stay nearby|plan(?:ning)? (?:a |your )?(?:visit|trip)|what to know before you go|know before you go|getting there|visitor guide|trip planning)\b/i;
  let scheduled = false;
  let observer;

  function walkArticleSections(value, pattern) {
    if (!value || typeof value !== "object") return false;
    const section = value.articleSection;
    const sections = Array.isArray(section) ? section : [section];
    if (sections.some((item) => typeof item === "string" && pattern.test(item))) return true;
    return Object.values(value).some((nested) => walkArticleSections(nested, pattern));
  }

  function pageHasSection(pattern) {
    return Array.from(document.querySelectorAll('script[type="application/ld+json"]')).some((script) => {
      try {
        return walkArticleSections(JSON.parse(script.textContent || ""), pattern);
      } catch {
        return false;
      }
    });
  }

  function hotelsComPageSid(pathname = window.location.pathname) {
    const path = "/" + String(pathname).split("?")[0].replace(/^\/+|\/+$/g, "").toLowerCase();
    if (path === "/event/polar-express-palestine") return "td_polar_palestine";
    const key = path.slice(1).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "home";
    if (key.length <= 53) return "td_" + key;
    let hash = 2166136261;
    for (const char of path) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
    return "td_" + key.slice(0, 47) + "_" + hash.toString(36).padStart(7, "0");
  }

  function buildCjDeepLink(destination, pathname = window.location.pathname) {
    const parsed = new URL(destination);
    if (!["www.hotels.com", "www.orbitz.com", "www.travelocity.com", "www.vrbo.com", "rvshare.com"].includes(parsed.hostname)) {
      throw new Error(`Unsupported stay affiliate destination: ${parsed.hostname}`);
    }
    if (parsed.hostname === "www.hotels.com") {
      if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.hash || parsed.port) throw new Error("Unsafe Hotels.com target");
      const sid = hotelsComPageSid(pathname);
      if (!/^td_[a-z0-9_]{1,60}$/.test(sid) || sid.length > 64) throw new Error("Invalid CJ Hotels.com SID");
      return `${CJ_HOTELS_EVERGREEN_BASE}?sid=${encodeURIComponent(sid)}&url=${encodeURIComponent(parsed.toString())}`;
    }
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.hash || parsed.port) throw new Error('Unsafe CJ destination');
    const target = parsed.toString();
    const program = target === VRBO_OWNER_DESTINATION ? 'vrbo-owner'
      : ({ 'www.orbitz.com': 'orbitz', 'www.travelocity.com': 'travelocity', 'www.vrbo.com': 'vrbo', 'rvshare.com': 'rvshare' })[parsed.hostname];
    const entry = CJ_VERIFIED_STAY_LINKS[program];
    if (!entry || !entry.allowedDestinations.includes(target)) throw new Error('Unverified advertiser destination');
    const click = new URL(entry.base);
    click.searchParams.set('sid', hotelsComPageSid(pathname));
    if (entry.includeDestination || target !== entry.destination) click.searchParams.set('url', target);
    return click.toString();
  }

  function exactPropertyDestination(name) {
    return VERIFIED_PROPERTY_DESTINATIONS.get(String(name || "").trim()) || null;
  }

  function featuredGolfStay(pathname = window.location.pathname) {
    const normalized = String(pathname || "/").replace(/\/+$/, "") || "/";
    return FEATURED_GOLF_STAYS.get(normalized) || null;
  }

  function partnerName(destination) {
    const hostname = new URL(destination).hostname;
    if (hostname === "www.hotels.com") return "hotels.com";
    if (hostname === "www.orbitz.com") return "orbitz";
    if (hostname === "www.travelocity.com") return "travelocity";
    if (hostname === "www.vrbo.com") return "vrbo";
    if (hostname === "rvshare.com") return "rvshare";
    return hostname;
  }

  function trackAffiliateClick({ destination, label, placement }) {
    const detail = {
      event: "affiliate_click",
      affiliate_partner: partnerName(destination),
      affiliate_label: label,
      affiliate_placement: placement,
      page_path: window.location.pathname,
    };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(detail);
    window.dispatchEvent(new CustomEvent("texasdefined:affiliate-click", { detail }));
  }

  function createTrackedLink({ destination, label, variant = "secondary", ariaLabel, placement = "stay-nearby" }) {
    const link = document.createElement("a");
    link.href = buildCjDeepLink(destination);
    link.target = "_blank";
    link.rel = "sponsored nofollow noopener noreferrer";
    link.className = `td-stay-affiliate-button td-stay-affiliate-button--${variant}`;
    link.textContent = label;
    link.dataset.affiliatePartner = partnerName(destination);
    link.dataset.affiliatePlacement = placement;
    link.dataset.commercialPartner = partnerName(destination);
    link.dataset.commercialPlacement = placement;
    if (ariaLabel) link.setAttribute("aria-label", ariaLabel);
    link.addEventListener("click", () => trackAffiliateClick({ destination, label, placement }));
    return link;
  }

  function createMotel6Link() {
    const link = document.createElement("a");
    const label = "Explore Motel 6 budget stays";
    link.href = buildMotel6Link(MOTEL6_STANDARD_AID);
    link.target = "_blank";
    link.rel = "sponsored nofollow noopener noreferrer";
    link.className = "td-stay-affiliate-button td-stay-affiliate-button--secondary";
    link.textContent = label;
    link.dataset.affiliatePartner = "motel6";
    link.dataset.affiliatePlacement = "motel6-budget-travel";
    link.dataset.commercialPartner = "motel6";
    link.dataset.commercialPlacement = link.dataset.affiliatePlacement;
    link.addEventListener("click", () => {
      const detail = {
        event: "affiliate_click",
        affiliate_partner: "motel6",
        affiliate_label: label,
        affiliate_placement: link.dataset.affiliatePlacement,
        page_path: window.location.pathname,
      };
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(detail);
      window.dispatchEvent(new CustomEvent("texasdefined:affiliate-click", { detail }));
    });
    return link;
  }

  function addStyles(target) {
    if (document.getElementById("td-stay-affiliate-styles")) return;
    const style = document.createElement("style");
    style.id = "td-stay-affiliate-styles";
    style.textContent = `
      .td-stay-affiliate-options,.td-vrbo-owner-referral{box-sizing:border-box;margin:0 auto;max-width:80rem;padding:0 1.25rem 1.75rem}
      .td-stay-affiliate-panel,.td-vrbo-owner-panel{border:1px solid var(--border);background:var(--background);padding:1.25rem}
      .td-stay-affiliate-eyebrow{margin:0 0 .35rem;font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--primary)}
      .td-stay-affiliate-title{margin:0;font-family:inherit;font-size:clamp(1.35rem,2vw,1.75rem);font-weight:700;line-height:1.15;color:var(--foreground)}
      .td-stay-affiliate-copy{margin:.65rem 0 0;max-width:56rem;font-size:.95rem;line-height:1.6;color:var(--muted-foreground)}
      .td-stay-affiliate-actions{display:flex;flex-wrap:wrap;gap:.75rem;margin-top:1rem}
      .td-stay-affiliate-actions--fort-mckavett{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
      .td-stay-affiliate-button,.td-stay-affiliate-jump{display:inline-flex;min-height:2.75rem;align-items:center;justify-content:center;padding:.7rem 1rem;border:1px solid var(--border);font-size:.9rem;font-weight:700;text-decoration:none;transition:opacity .15s ease,background .15s ease}
      .td-stay-affiliate-button:hover,.td-stay-affiliate-jump:hover{opacity:.88}
      .td-stay-affiliate-button:focus-visible,.td-stay-affiliate-jump:focus-visible{outline:2px solid var(--foreground);outline-offset:3px}
      .td-stay-affiliate-button--primary,.td-stay-affiliate-jump{border-color:var(--primary);background:var(--primary);color:var(--primary-foreground)}
      .td-stay-affiliate-button--secondary{background:var(--background);color:var(--foreground)}
      .td-stay-affiliate-jump{flex:0 0 auto;cursor:pointer}
      .td-stay-affiliate-disclosure,.td-stay-affiliate-source{margin:.85rem 0 0;font-size:.75rem;line-height:1.45;color:var(--muted-foreground)}
      .td-stay-affiliate-source a{color:var(--foreground);text-underline-offset:2px}
      .td-vrbo-owner-referral{padding-top:1.75rem;padding-bottom:2.5rem}
      @media (max-width:767px){.td-stay-nearby .td-stay-heading-row{align-items:stretch;flex-direction:column}.td-stay-affiliate-jump{width:100%}}
      @media (max-width:640px){.td-stay-affiliate-actions{display:grid;grid-template-columns:1fr}.td-stay-affiliate-button{width:100%}.td-stay-affiliate-actions--fort-mckavett{grid-template-columns:1fr}}
      @media (prefers-reduced-motion:reduce){.td-stay-affiliate-button,.td-stay-affiliate-jump{transition:none}}
    `;
    (target || document.head || document.documentElement).appendChild(style);
  }

  function bookingIntent(pathname = window.location.pathname) {
    if (HOTEL_FIRST_PATH.test(pathname)) return "hotel-first";
    if (BOTH_PATH.test(pathname) || pageHasSection(TRAVEL_SECTION)) return "both";
    return "hotel-first";
  }

  function comparisonHotelDestination(intent) {
    return intent === "both" ? TRAVELOCITY_DESTINATION : ORBITZ_DESTINATION;
  }

  function rvshareEligible(pathname = window.location.pathname) {
    return RVSHARE_PATH.test(pathname);
  }

  function createBookingChoice(intent, exactPropertyFirst = false) {
    const featuredStay = exactPropertyFirst ? null : featuredGolfStay();
    const hotelPasoExact = exactPropertyFirst ? null : hotelPasoStay();
    const casinoStays = exactPropertyFirst ? [] : casinoHotelChoices();
    const showRvshare = rvshareEligible();
    const isPalestinePolarExpress = window.location.pathname.replace(/\/+$/, "") === "/event/polar-express-palestine";
    const isMcAllenDayTrips = window.location.pathname.replace(/\/+$/, "") === "/explore/near/mcallen/day-trips";
    const isWacoDayTrips = window.location.pathname.replace(/\/+$/, "") === "/explore/near/waco/day-trips";
    const wrapper = document.createElement("aside");
    wrapper.id = CHOICE_ID;
    wrapper.className = "td-stay-affiliate-options";
    wrapper.setAttribute("aria-label", showRvshare ? "Hotel and RV rental booking options" : "Hotel and vacation rental booking options");

    const panel = document.createElement("div");
    panel.className = "td-stay-affiliate-panel";

    const eyebrow = document.createElement("p");
    eyebrow.className = "td-stay-affiliate-eyebrow";
    eyebrow.textContent = "Where to stay";

    const heading = document.createElement("h2");
    heading.className = "td-stay-affiliate-title";
    heading.textContent = hotelPasoExact ? "Compare Hotel Paso del Norte booking options" : casinoStays.length ? "Compare hotels for this trip" : featuredStay ? "A venue-linked stay to consider" : (exactPropertyFirst ? "More places to stay nearby" : (intent === "hotel-first" ? "Find places to stay near this event or venue" : "Find places to stay nearby"));

    const copy = document.createElement("p");
    copy.className = "td-stay-affiliate-copy";
    copy.textContent = hotelPasoExact
      ? "Hotels.com has a verified listing for this exact hotel. Compare its current rates, fees and cancellation rules with the hotel operator\u2019s direct booking option above; no price or availability is guaranteed."
      : featuredStay
      ? `${featuredStay.context} Compare that exact property or use the broader hotel choices below.`
      : (exactPropertyFirst
        ? (intent === "hotel-first"
          ? "Start with the recommended stays above. If none fit, compare additional hotel availability nearby on Hotels.com or Orbitz."
          : "Start with the recommended stays above. If none fit, compare more hotels on Hotels.com or Travelocity, or browse vacation rentals for a different lodging setup.")
        : (intent === "hotel-first"
          ? "Compare hotel availability close to the event or venue on Hotels.com or Orbitz. Broader leisure and destination guides also include vacation-rental options when they fit the trip."
          : "Compare hotel options on Hotels.com or Travelocity, or choose a vacation rental when extra space, a kitchen, or a group-friendly setup fits the trip better."));
    if (isMcAllenDayTrips) {
      eyebrow.textContent = "Compare lodging providers";
      heading.textContent = "Stay in McAllen, or turn the coast into a weekend";
      copy.textContent = "If McAllen is your day-trip base, compare lodging in the Valley. For a longer South Padre Island outing, consider an island overnight rather than a late return. These are area listings—not verified rooms or rates. Check dates, driving time and cancellation terms with the provider.";
    }
    if (isWacoDayTrips) {
      heading.textContent = "Turn a Waco-area outing into a weekend";
      copy.textContent = "Waco can make a convenient overnight base for Lake Whitney, Mother Neff or a museum weekend. These named properties have independently verified Hotels.com listings, but no room price, opening or availability is guaranteed.";
    }
    if (casinoStays.length) copy.textContent = "These specific properties have verified hotel listings. Compare dates, cancellation terms, fees and current availability directly with the booking provider. Other lodging options are available below.";
    if (isPalestinePolarExpress) {
      heading.textContent = "Palestine hotels for the train ride";
      copy.textContent = "Start with hotels in Palestine, not a generic nationwide search. Choose your exact train date first, then compare room costs, cancellation policies and driving time to the Palestine Depot.";
    }
    if (showRvshare) copy.textContent += " For camping and road-trip planning, RVshare is the primary rental option when taking your lodging with you fits the trip.";
    if (window.location.pathname.replace(new RegExp("/+$"), "") === "/best-places-to-go-camping-in-texas") {
      eyebrow.textContent = "Plan your overnight stay";
      heading.textContent = "RV rentals and nearby stays";
      copy.textContent = "For campsites, use the official booking links in the campground finder above. Need an RV rental or a hotel before or after your camping trip? Compare the providers below, then check the campsite\u2019s vehicle limits and the provider\u2019s current terms.";
    }

    const actions = document.createElement("div");
    actions.className = "td-stay-affiliate-actions";
    const choicePlacement = exactPropertyFirst ? "stay-nearby-choice-after-exact" : "stay-nearby-choice";
    if (hotelPasoExact) {
      actions.appendChild(createTrackedLink({
        destination: hotelPasoExact.destination,
        label: "Check Hotel Paso del Norte on Hotels.com",
        variant: "primary",
        ariaLabel: "Compare current Hotel Paso del Norte rooms and rates on Hotels.com in a new tab",
        placement: "hotel-paso-exact-hotel-stay",
      }));
    }
    if (featuredStay) {
      actions.appendChild(createTrackedLink({
        destination: featuredStay.destination,
        label: `View ${featuredStay.name} on Hotels.com`,
        variant: "primary",
        ariaLabel: `View ${featuredStay.name} on Hotels.com in a new tab`,
        placement: "stay-nearby-featured-golf",
      }));
    }
    casinoStays.forEach((stay, index) => {
      const slug = window.location.pathname.split("/").filter(Boolean).pop() || "casinos";
      actions.appendChild(createTrackedLink({
        destination: stay.destination,
        label: `Check rooms: ${stay.name} on Hotels.com`,
        variant: index === 0 ? "primary" : "secondary",
        ariaLabel: `Check current rooms at ${stay.name} on Hotels.com in a new tab`,
        placement: `casino-stay-${slug}-${index + 1}`,
      }));
    });
    const isMagnoliaWacoGuide = window.location.pathname.replace(/\/+$/, "") === "/article/chip-and-joanna-gaines-magnolia-waco";
    if (isMagnoliaWacoGuide) {
      heading.textContent = "Waco hotels and rentals near Magnolia";
      copy.textContent = "Choose a real Waco hotel listing or browse Waco vacation rentals. These independent booking links are not official Magnolia reservations. Check dates, price, location and cancellation rules on each provider.";
      for (const name of ["Hotel 1928", "Hilton Waco", "Courtyard by Marriott Waco"]) {
        actions.appendChild(createTrackedLink({
          destination: VERIFIED_PROPERTY_DESTINATIONS.get(name),
          label: `View ${name} on Hotels.com`,
          variant: name === "Hotel 1928" ? "primary" : "secondary",
          placement: "magnolia-waco-exact-hotel"
        }));
      }
      actions.appendChild(createTrackedLink({
        destination: "https://www.vrbo.com/vacation-rentals/usa/texas/waco/waco-convention-center",
        label: "Browse rentals near Waco Convention Center on Vrbo",
        variant: "secondary",
        placement: "magnolia-waco-vrbo-rentals"
      }));
    } else {
    if (isMcAllenDayTrips) {
      actions.appendChild(createTrackedLink({
        destination: MCALLEN_HOTELS_DESTINATION,
        label: "Compare McAllen-area hotels",
        variant: "primary",
        placement: "mcallen-day-trips-base-hotels",
      }));
      actions.appendChild(createTrackedLink({
        destination: SOUTH_PADRE_HOTELS_DESTINATION,
        label: "Turn South Padre Island into a weekend",
        variant: "secondary",
        placement: "mcallen-day-trips-coastal-weekend",
      }));
    } else if (isWacoDayTrips) {
      for (const name of ["Hotel 1928", "Hilton Waco", "Courtyard by Marriott Waco"]) {
        const destination = exactPropertyDestination(name);
        if (!destination) continue;
        actions.appendChild(createTrackedLink({
          destination,
          label: `Compare ${name} on Hotels.com`,
          variant: name === "Hilton Waco" ? "primary" : "secondary",
          placement: "waco-day-trips-weekend-stay",
        }));
      }
    } else actions.appendChild(createTrackedLink({
      destination: isPalestinePolarExpress ? PALESTINE_HOTELS_DESTINATION : HOTELS_DESTINATION,
      label: isPalestinePolarExpress ? "Compare Palestine hotels on Hotels.com" : exactPropertyFirst ? "Compare more hotels on Hotels.com" : "Find hotels on Hotels.com",
      variant: featuredStay || hotelPasoExact || showRvshare ? "secondary" : "primary",
      ariaLabel: exactPropertyFirst ? "Compare more hotels on Hotels.com in a new tab" : "Find hotels on Hotels.com in a new tab",
      placement: choicePlacement,
    }));
    const comparisonDestination = comparisonHotelDestination(intent);
    actions.appendChild(createTrackedLink({
      destination: comparisonDestination,
      label: comparisonDestination === TRAVELOCITY_DESTINATION
        ? (exactPropertyFirst ? "Compare more hotels on Travelocity" : "Compare hotels on Travelocity")
        : (exactPropertyFirst ? "Compare more hotels on Orbitz" : "Compare hotels on Orbitz"),
      variant: "secondary",
      ariaLabel: comparisonDestination === TRAVELOCITY_DESTINATION
        ? (exactPropertyFirst ? "Compare more hotels on Travelocity in a new tab" : "Compare hotels on Travelocity in a new tab")
        : (exactPropertyFirst ? "Compare more hotels on Orbitz in a new tab" : "Compare hotels on Orbitz in a new tab"),
      placement: choicePlacement,
    }));
    if (intent === "both" && !showRvshare) {
      actions.appendChild(createTrackedLink({
        destination: VRBO_DESTINATION,
        label: exactPropertyFirst ? "Browse vacation rentals on Vrbo" : "Find vacation rentals on Vrbo",
        variant: "secondary",
        ariaLabel: exactPropertyFirst ? "Browse vacation rentals on Vrbo in a new tab" : "Find vacation rentals on Vrbo in a new tab",
        placement: choicePlacement,
      }));
    }

    }
    if (motel6Eligible()) actions.appendChild(createMotel6Link());
    if (showRvshare) {
      actions.appendChild(createTrackedLink({
        destination: RVSHARE_DESTINATION,
        label: "Rent an RV on RVshare",
        variant: "primary",
        ariaLabel: "Compare RV rentals on RVshare in a new tab",
        placement: `${choicePlacement}-rvshare`,
      }));
    }

    const disclosure = document.createElement("p");
    disclosure.className = "td-stay-affiliate-disclosure";
    disclosure.textContent = intent === "both"
      ? (showRvshare
        ? "Affiliate disclosure: TexasDefined may earn a commission from qualifying Hotels.com, Travelocity or RVshare activity, at no additional cost to you. Availability, rates and booking terms are provided by the booking service."
        : "Affiliate disclosure: TexasDefined may earn a commission from qualifying Hotels.com, Travelocity or Vrbo activity, at no additional cost to you. Availability, rates and booking terms are provided by the booking service.")
      : "Affiliate disclosure: TexasDefined may earn a commission from qualifying Hotels.com or Orbitz activity, at no additional cost to you. Availability, rates and booking terms are provided by the booking service.";

    if (motel6Eligible()) disclosure.textContent += " Motel 6 is an additional sponsored budget-stay option; TexasDefined may earn a commission on qualifying reservations.";
    panel.append(eyebrow, heading, copy, actions, disclosure);
    if (hotelPasoExact) {
      const sourceNote = document.createElement("p");
      sourceNote.className = "td-stay-affiliate-source";
      sourceNote.append("Exact-property listing verified on Hotels.com; operator identity checked against ");
      const operator = document.createElement("a");
      operator.href = hotelPasoExact.sourceUrl;
      operator.target = "_blank";
      operator.rel = "noopener noreferrer";
      operator.textContent = "the hotel\u2019s official site ↗";
      sourceNote.append(operator, ` · reviewed ${hotelPasoExact.verifiedAt}`);
      panel.appendChild(sourceNote);
    }
    if (featuredStay) {
      const sourceNote = document.createElement("p");
      sourceNote.className = "td-stay-affiliate-source";
      sourceNote.append("Venue relationship verified against ");
      const sourceLink = document.createElement("a");
      sourceLink.href = featuredStay.sourceUrl;
      sourceLink.target = "_blank";
      sourceLink.rel = "noopener noreferrer";
      sourceLink.textContent = "the hotel’s official site ↗";
      sourceNote.append(sourceLink, ` · reviewed ${featuredStay.verifiedAt}`);
      panel.appendChild(sourceNote);
    }
    if (casinoStays.length) {
      const reference = document.createElement("p");
      reference.className = "td-stay-affiliate-source";
      reference.append("Property identities checked against ");
      casinoStays.forEach((stay, index) => {
        if (index) reference.append(" · ");
        const link = document.createElement("a");
        link.href = stay.sourceUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = stay.name + " official site ↗";
        reference.appendChild(link);
      });
      panel.appendChild(reference);
    }
    wrapper.appendChild(panel);
    return wrapper;
  }

  function ownerEligible(pathname = window.location.pathname) {
    return OWNER_PATH.test(pathname) || pageHasSection(OWNER_SECTION);
  }

  function createOwnerReferral() {
    const wrapper = document.createElement("aside");
    wrapper.id = OWNER_ID;
    wrapper.className = "td-vrbo-owner-referral";
    wrapper.setAttribute("aria-label", "Vrbo property owner referral");

    const panel = document.createElement("div");
    panel.className = "td-vrbo-owner-panel";

    const eyebrow = document.createElement("p");
    eyebrow.className = "td-stay-affiliate-eyebrow";
    eyebrow.textContent = "For property owners";

    const heading = document.createElement("h2");
    heading.className = "td-stay-affiliate-title";
    heading.textContent = "Considering a vacation-rental listing?";

    const copy = document.createElement("p");
    copy.className = "td-stay-affiliate-copy";
    copy.textContent = "Vrbo lets eligible property owners start a new listing online. Review local rules, taxes, insurance and operating costs before deciding whether short-term renting fits your property.";

    const actions = document.createElement("div");
    actions.className = "td-stay-affiliate-actions";
    actions.appendChild(createTrackedLink({
      destination: VRBO_OWNER_DESTINATION,
      label: "List a property on Vrbo",
      variant: "secondary",
      ariaLabel: "Start a new Vrbo property listing in a new tab",
      placement: "owner-referral",
    }));

    const disclosure = document.createElement("p");
    disclosure.className = "td-stay-affiliate-disclosure";
    disclosure.textContent = "Affiliate disclosure: TexasDefined may earn a referral commission when an eligible new Vrbo property listing goes live. Vrbo controls listing approval and program terms.";

    panel.append(eyebrow, heading, copy, actions, disclosure);
    wrapper.appendChild(panel);
    return wrapper;
  }

  function contextualPlacementAnchor(surface) {
    if (document.querySelector(STAY_SLOT_SELECTOR)) return null;
    const main = document.getElementById("main") || document.querySelector("main");
    if (!main || !main.contains(surface)) return null;

    const headings = Array.from(main.querySelectorAll("h2, h3"))
      .filter((heading) => !surface.contains(heading));
    const preferred = headings.find((heading) => PLACEMENT_HEADING.test(heading.textContent || ""));
    if (preferred) return preferred.closest("section") || preferred;

    const article = main.querySelector("article");
    const firstArticleHeading = article
      ? Array.from(article.querySelectorAll("h2, h3")).find((heading) => !surface.contains(heading))
      : null;
    return firstArticleHeading || null;
  }

  function promoteStaySurface(surface) {
    if (!surface || document.querySelector(STAY_SLOT_SELECTOR)) return;
    const anchor = contextualPlacementAnchor(surface);
    if (!anchor || !anchor.parentNode || surface === anchor) return;
    if (anchor.previousElementSibling === surface) {
      surface.dataset.prominentPlacement = "contextual";
      return;
    }
    anchor.parentNode.insertBefore(surface, anchor);
    surface.dataset.prominentPlacement = "contextual";
  }

  const EXACT_PROPERTY_AFFILIATE_SELECTOR = 'a[data-commercial-partner="hotels.com"][data-commercial-placement="stay-nearby-card"], a[data-commercial-partner="hotels.com"][data-commercial-placement="stay-nearby-card-exact"]';

  function firstExactPropertyAffiliate(surface) {
    return surface?.querySelector(EXACT_PROPERTY_AFFILIATE_SELECTOR) || null;
  }

  function hasExactPropertyAffiliate(surface) {
    return Boolean(firstExactPropertyAffiliate(surface));
  }

  function activateExistingStaySearch(surface) {
    const exactPropertyAffiliate = firstExactPropertyAffiliate(surface);
    if (exactPropertyAffiliate) {
      const behavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      exactPropertyAffiliate.scrollIntoView({ behavior, block: "nearest" });
      exactPropertyAffiliate.focus({ preventScroll: true });
      return;
    }

    const searchButton = Array.from(surface.querySelectorAll("button")).find((button) => {
      const text = button.textContent || "";
      return /Search all nearby stays|Search Expedia stays/i.test(text);
    });
    if (searchButton) {
      searchButton.click();
      return;
    }
    const firstAffiliate = surface.querySelector(`#${CHOICE_ID} .td-stay-affiliate-button`);
    if (firstAffiliate) firstAffiliate.focus();
  }

  function ensureProminentStayCta(surface) {
    if (!surface || surface.dataset.surfaceType !== "curated") return;
    const headingRow = surface.querySelector(".td-stay-heading-row");
    if (!headingRow || headingRow.querySelector(".td-stay-affiliate-jump")) return;
    const exactPropertyFirst = hasExactPropertyAffiliate(surface);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "td-stay-affiliate-jump";
    button.textContent = exactPropertyFirst ? "View recommended stays" : "Find places to stay";
    button.setAttribute("aria-label", exactPropertyFirst ? "View recommended stays near this destination" : "Find places to stay near this destination");
    button.addEventListener("click", () => activateExistingStaySearch(surface));
    headingRow.appendChild(button);
  }

  function placeBookingChoice(surface, choice, exactPropertyFirst) {
    choice.dataset.priority = exactPropertyFirst ? "exact-property-first" : "broad-search-first";
    // One coherent overnight section on McAllen: preserve all affiliate choices
    // but place them inside the existing Expedia container, not as a second section.
    if (window.location.pathname.replace(/\/+$/, "") === "/explore/near/mcallen/day-trips") {
      const parent = surface.querySelector(":scope > .mx-auto");
      if (parent) {
        if (choice.parentElement !== parent || choice !== parent.lastElementChild) parent.appendChild(choice);
        if (surface.dataset.stayConsolidated !== "true") surface.dataset.stayConsolidated = "true";
        return;
      }
    }
    if (exactPropertyFirst) {
      const scopedStyle = Array.from(surface.children).find((child) => child.tagName === "STYLE");
      if (scopedStyle) {
        if (choice.parentElement === surface && choice.nextElementSibling === scopedStyle) return;
        surface.insertBefore(choice, scopedStyle);
      } else {
        if (choice.parentElement === surface && choice === surface.lastElementChild) return;
        surface.appendChild(choice);
      }
      return;
    }
    if (choice.parentElement === surface && choice === surface.firstElementChild) return;
    surface.prepend(choice);
  }

  function unifyFortMcKavettBookingActions(surface, choice) {
    // The two booking integrations share one real panel on this historic-site
    // route. Move the original Expedia button (including its existing click
    // handler), NOT a clone or new unaudited affiliate link.
    if (!["/destination/fort-mckavett", "/destination/mount-bonnell"].includes(window.location.pathname.replace(/\/+$/, ""))) return;
    const panel = choice.querySelector(".td-stay-affiliate-panel");
    const actions = panel?.querySelector(".td-stay-affiliate-actions");
    const vrbo = Array.from(actions?.querySelectorAll("a") || [])
      .find((link) => link.dataset.affiliatePartner === "vrbo");
    const expediaButton = surface.querySelector('button[data-expedia-stays-search="true"]');
    if (!panel || !actions || !vrbo || !expediaButton) return;
    actions.classList.add("td-stay-affiliate-actions--fort-mckavett");

    if (!expediaButton.classList.contains("td-stay-affiliate-button")) {
      expediaButton.className = "td-stay-affiliate-button td-stay-affiliate-button--secondary";
      expediaButton.textContent = "Search Expedia stays";
      expediaButton.setAttribute("aria-label", "Search Expedia stays on this page");
    }
    if (expediaButton.parentElement !== actions || expediaButton.nextElementSibling !== vrbo)
      actions.insertBefore(expediaButton, vrbo);

    // Reveal Expedia's real deferred search inside the same booking box.
    const widgetHost = surface.querySelector(".td-stay-widget-host");
    if (widgetHost && widgetHost.parentElement !== panel) panel.appendChild(widgetHost);

    const disclosure = panel.querySelector(".td-stay-affiliate-disclosure");
    if (disclosure) {
      const fullDisclosure = "Affiliate disclosure: TexasDefined may earn a commission from qualifying Hotels.com, Travelocity, Vrbo or Expedia bookings, at no additional cost to you. Availability, rates and booking terms are provided by each booking service.";
      if (disclosure.textContent !== fullDisclosure) disclosure.textContent = fullDisclosure;
    }
    // One disclosure and one bordered box. The Expedia host is preserved
    // until a visitor chooses to search; no vendor library loads automatically.
    surface.querySelector('[data-expedia-disclosure="true"]')?.remove();
    const emptyFallback = surface.querySelector(":scope > .mx-auto");
    if (emptyFallback && !emptyFallback.children.length) emptyFallback.remove();
  }

  function unifyCampingBookingActions(surface, choice) {
    // The campground guide has a SINGLE trip-planning affiliate box.
    // Keep the original intent-loaded Expedia button and analytics handler,
    // but move that same node into the CJ choices, never clone/recreate it.
    if (window.location.pathname.replace(new RegExp("/+$"), "") !== "/best-places-to-go-camping-in-texas") return;
    if (surface.dataset.surfaceType !== "generic") return;
    const panel = choice.querySelector(".td-stay-affiliate-panel");
    const actions = panel?.querySelector(".td-stay-affiliate-actions");
    const expediaButton = surface.querySelector('button[data-expedia-stays-search="true"]');
    if (!panel || !actions || !expediaButton) return;

    const buttonClass = "td-stay-affiliate-button td-stay-affiliate-button--secondary";
    if (expediaButton.className !== buttonClass) expediaButton.className = buttonClass;
    // Setting unchanged textContent still produces a childList mutation.
    if (expediaButton.textContent !== "Search Expedia stays") expediaButton.textContent = "Search Expedia stays";
    const buttonLabel = "Search for hotel stays on Expedia without leaving this camping guide";
    if (expediaButton.getAttribute("aria-label") !== buttonLabel) expediaButton.setAttribute("aria-label", buttonLabel);
    if (expediaButton.parentElement !== actions || expediaButton !== actions.lastElementChild)
      actions.appendChild(expediaButton);

    // The existing Expedia widget host stays inside the same bordered panel,
    // so activating search never produces a second lodging section.
    const widgetHost = surface.querySelector(".td-stay-widget-host");
    if (widgetHost && widgetHost.parentElement !== panel) panel.appendChild(widgetHost);

    const disclosure = panel.querySelector(".td-stay-affiliate-disclosure");
    if (disclosure) {
      const unifiedDisclosure = "Affiliate disclosure: TexasDefined may earn a commission from qualifying RVshare, Hotels.com, Travelocity or Expedia activity, at no additional cost to you. Availability, rates and booking terms come from each provider.";
      if (disclosure.textContent !== unifiedDisclosure) disclosure.textContent = unifiedDisclosure;
    }
    surface.querySelector('[data-expedia-disclosure="true"]')?.remove();
    const emptyExpediaContainer = surface.querySelector(":scope > .mx-auto");
    if (emptyExpediaContainer && !emptyExpediaContainer.children.length) emptyExpediaContainer.remove();
    surface.dataset.stayConsolidated = "camping";
  }

  function upgradeExactPropertyCards(surface) {
    if (!surface || surface.dataset.surfaceType !== "curated") return;
    for (const card of surface.querySelectorAll(".td-stay-card")) {
      const heading = card.querySelector("h3");
      const destination = exactPropertyDestination(heading?.textContent);
      if (!destination) continue;
      const fallback = Array.from(card.querySelectorAll("button")).find((button) => /Search Expedia stays/i.test(button.textContent || ""));
      if (!fallback?.parentElement) continue;
      const propertyName = String(heading.textContent || "").trim();
      const link = createTrackedLink({
        destination,
        label: "View on Hotels.com",
        variant: "primary",
        ariaLabel: `View ${propertyName} on Hotels.com in a new tab`,
        placement: "stay-nearby-card-exact",
      });
      link.dataset.exactProperty = propertyName;
      fallback.parentElement.replaceChildren(link);
    }
  }

  function syncBookingChoice() {
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    const expediaSurface = document.getElementById(EXPEDIA_SURFACE_ID);
    const existing = document.getElementById(CHOICE_ID);
    // Expedia owns this surface and the indexability/route eligibility policy.
    // Do not attach current-route links to a retained previous-route surface.
    if (!expediaSurface || expediaSurface.dataset.stayPath !== path || !window.TexasDefinedStayNearby?.isMonetizationEligible?.()) {
      existing?.remove();
      return;
    }

    upgradeExactPropertyCards(expediaSurface);
    const exactPropertyFirst = hasExactPropertyAffiliate(expediaSurface);
    const intent = bookingIntent();
    const choiceMode = exactPropertyFirst ? "after-exact" : "broad";
    const motel6Mode = motel6Eligible() ? "standard" : "none";
    const resolvedChoiceMode = !exactPropertyFirst && casinoHotelChoices().length
      ? `casino:${path}`
      : (!exactPropertyFirst && hotelPasoStay() ? "hotel-paso-exact" : choiceMode);
    let choice = existing;
    // McAllen intentionally nests the choice inside the Expedia container. The
    // placement helper below owns its exact position and can move an existing node.
    if (!(choice?.dataset.stayPath === path && choice?.dataset.intent === intent && choice?.dataset.mode === resolvedChoiceMode && choice?.dataset.motel6Mode === motel6Mode && expediaSurface.contains(choice))) {
      choice?.remove();
      choice = createBookingChoice(intent, exactPropertyFirst);
      choice.dataset.stayPath = path;
      choice.dataset.intent = intent;
      choice.dataset.motel6Mode = motel6Mode;
      choice.dataset.mode = choiceMode;
      if (resolvedChoiceMode !== choiceMode) choice.dataset.mode = resolvedChoiceMode;
    }
    placeBookingChoice(expediaSurface, choice, exactPropertyFirst);
    unifyFortMcKavettBookingActions(expediaSurface, choice);
    unifyCampingBookingActions(expediaSurface, choice);

    promoteStaySurface(expediaSurface);
    ensureProminentStayCta(expediaSurface);
  }

  function syncOwnerReferral() {
    const existing = document.getElementById(OWNER_ID);
    if (!ownerEligible()) {
      existing?.remove();
      return;
    }
    const main = document.getElementById("main");
    if (!main) return;
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    if (existing?.dataset.stayPath === path && existing.parentElement === main) return;
    existing?.remove();
    const referral = createOwnerReferral();
    referral.dataset.stayPath = path;
    main.appendChild(referral);
  }

  // Preserve the linked Van Zandt, Hill, Fort Bend and Jeff Davis County React trees.
  // The named county pages signal readiness before first-party affiliate DOM writes.
  function waitingForFootballCountyHydration() {
    const path = window.location.pathname.replace(/\/+$/, "");
    // All county and city authority routes have a React hydration readiness
    // signal; defer affiliate DOM changes until their route mounts.
    const guardedRoute = /^\/(?:county|city)\/[a-z0-9-]+$/.test(path);
    // The RootShell signal alone does not protect this lazy article from
    // React #418 if booking DOM is inserted before its own hydration.
    if (path === "/explore/tierra-blanca-creek" &&
        document.documentElement.dataset.tdTierraBlancaHydrated !== "1") return true;
    if (/^\/texas-state-fair\/?$/.test(path)) return document.documentElement.dataset.tdStateFairHydrated !== "1";
    // Do not mutate the first curated article or stay slot before the lazy
    // metro outlet has hydrated. A root-level ready event alone is too early.
    // Apply this to all metros: Chrome production QA observed React #418
    // on multiple non-McAllen day-trip guides after early affiliate writes.
    // Preserve the earlier independently verified McAllen readiness contract
    // while guarding every metro against lazy-outlet hydration races.
    if (path === "/explore/near/mcallen/day-trips" &&
        document.documentElement.dataset.tdMcAllenDayTripsHydrated !== "1") return true;
    if (/^\/explore\/near\/dallas\/small-towns-[123]-hours?$/.test(path)) {
      return document.documentElement.dataset.tdDallasRoadGuideHydrated !== "1";
    }
    if (/^\/explore\/near\/[a-z0-9-]+\/day-trips$/.test(path)) {
      return document.documentElement.dataset.tdMetroDayTripsHydrated !== "1";
    }
    // BB-35's lazy article must commit before booking options alter #main.
    if (path === "/article/battleship-texas-bb-35-history-restoration") {
      return document.documentElement.dataset.tdBattleshipArticleHydrated !== "1";
    }
    return guardedRoute && document.documentElement.dataset.tdFootballCountyHydrated !== "1";
  }

  function campingOutletPending() {
    return window.location.pathname.replace(/\/+$/, "") === "/best-places-to-go-camping-in-texas" &&
      !document.querySelector('[data-td-camping-guide-hydrated="1"]');
  }

  function sync() {
    scheduled = false;
    // Never mutate the booking DOM before the lazy camping finder commits.
    if (campingOutletPending()) return;
    if (window.location.pathname.replace(/\/+$/, "") === "/events" && document.documentElement.dataset.tdEventsLandingHydrated !== "1") return;
    if (/^\/sports\/teams\/[a-z0-9-]+\/?$/.test(window.location.pathname) && !document.querySelector('[data-pro-team-hydrated="true"]')) return;
    if (waitingForFootballCountyHydration()) return;
    addStyles();
    syncBookingChoice();
    syncOwnerReferral();
  }

  function scheduleSync() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(sync);
  }

  function install() {
    scheduleSync();
    const main = document.getElementById("main") || document.body;
    observer = new MutationObserver(scheduleSync);
    observer.observe(main, { childList: true, subtree: true });
    window.addEventListener("popstate", scheduleSync);
    window.addEventListener("texasdefined:events-landing-hydrated", scheduleSync);
    window.addEventListener("texasdefined:county-hydrated", scheduleSync);
    window.addEventListener("texasdefined:state-fair-hydrated", scheduleSync);
    window.addEventListener("texasdefined:metro-day-trips-hydrated", scheduleSync);
    window.addEventListener("texasdefined:dallas-road-guide-hydrated", scheduleSync);
    window.addEventListener("texasdefined:mcallen-day-trips-hydrated", scheduleSync);
    window.addEventListener("texasdefined:battleship-article-hydrated", scheduleSync);
    window.addEventListener("texasdefined:tierra-blanca-hydrated", scheduleSync);
    window.addEventListener("texasdefined:camping-guide-hydrated", scheduleSync);
  }

  window.TexasDefinedStayAffiliateOptions = {
    buildMotel6Link,
    motel6Eligible,
    buildCjDeepLink,
    bookingIntent,
    comparisonHotelDestination,
    exactPropertyDestination,
    featuredGolfStay,
    hotelPasoStay,
    casinoHotelChoices,
    ownerEligible,
    rvshareEligible,
    promoteStaySurface,
    sync: scheduleSync,
  };

  function installWhenHydrated() {
    if (document.documentElement.dataset.tdRootHydrated === "1") {
      install();
    } else {
      window.addEventListener("texasdefined:root-hydrated", install, { once: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", installWhenHydrated, { once: true });
  } else {
    installWhenHydrated();
  }
})();
