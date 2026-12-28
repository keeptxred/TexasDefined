(() => {
  const MODULE_ID = "td-angi-home-services";
  const PARTNER = "angi";

  const services = [
    { key: "roofing", label: "Roofing", cta: "Request roofing service options", patterns: [/\broofing\b/i, /\broofers?\b/i, /\broof (?:replacement|repair|installation|installer|installers|inspection|inspector|inspectors|contractor|contractors|company|companies|cost|costs)\b/i], url: "http://request.angi.com/service-request/category/12061/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313936" },
    { key: "hvac", label: "HVAC & Air Conditioning", cta: "Request HVAC service options", patterns: [/\bhvac\b/i, /\bair conditioning\b/i, /\bac repair\b/i, /\bair conditioner\b/i], url: "http://request.angi.com/service-request/category/12002/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313937" },
    { key: "heating", label: "Heating & Furnace Systems", cta: "Request heating service options", patterns: [/\bfurnace\b/i, /\bheating system\b/i, /\bheater repair\b/i], url: "http://request.angi.com/service-request/category/12040/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313943" },
    { key: "plumbing", label: "Plumbing", cta: "Request plumbing service options", patterns: [/\bplumb(?:er|ers|ing)\b/i, /\bwater heater\b/i], url: "http://request.angi.com/service-request/category/12058/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43303139" },
    { key: "moving", label: "Moving", cta: "Request moving service options", patterns: [/\bmoving to texas\b/i, /\bmoving company\b/i, /\bmovers?\b/i, /\brelocat(?:e|ing|ion)\b/i], url: "http://request.angi.com/service-request/category/12050/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43303137" },
    { key: "foundation", label: "Foundation Services", cta: "Request foundation service options", patterns: [/\bfoundation (?:repair|company|companies|contractor|contractors|problem|problems|cost|costs)\b/i, /\bslab repair\b/i], url: "http://request.angi.com/service-request/category/12033/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=44920547" },
    { key: "remodeling", label: "Additions & Remodeling", cta: "Request remodeling service options", patterns: [/\bremodel(?:ing|er|ers)?\b/i, /\bhome renovation\b/i, /\bbathroom renovation\b/i, /\bkitchen renovation\b/i, /\bhome addition\b/i], url: "http://request.angi.com/service-request/category/12001/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313940" },
    { key: "windows", label: "Windows", cta: "Request window service options", patterns: [/\bwindow replacement\b/i, /\breplacement windows\b/i, /\bwindow installer\b/i, /\bwindow installation\b/i], url: "http://request.angi.com/service-request/category/12080/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313942" },
    { key: "fences", label: "Fences", cta: "Request fence service options", patterns: [/\bfence (?:repair|installation|installer|contractor|company|cost|costs)\b/i, /\bfencing contractor\b/i], url: "http://request.angi.com/service-request/category/12030/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313954" },
    { key: "pools", label: "Swimming Pools", cta: "Request pool service options", patterns: [/\bpool (?:builder|builders|contractor|contractors|installation|remodel|repair|resurfacing)\b/i, /\bswimming pool (?:builder|builders|contractor|contractors|installation)\b/i], url: "http://request.angi.com/service-request/category/12070/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313957" },
    { key: "landscaping", label: "Landscaping", cta: "Request landscaping service options", patterns: [/\blandscapers?\b/i, /\blandscaping (?:company|companies|contractor|contractors|service|services|installation|design|cost|costs)\b/i, /\blandscape (?:company|companies|contractor|contractors|service|services|installation|designer|designers)\b/i], url: "http://request.angi.com/service-request/category/12046/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313945" },
    { key: "concrete", label: "Concrete", cta: "Request concrete service options", patterns: [/\bconcrete (?:contractor|contractors|driveway|patio|repair|installation|cost|costs)\b/i], url: "http://request.angi.com/service-request/category/12015/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313956" },
    { key: "flooring", label: "Flooring & Carpet", cta: "Request flooring service options", patterns: [/\bflooring (?:installation|installer|installers|contractor|contractors|cost|costs)\b/i, /\bcarpet installation\b/i], url: "http://request.angi.com/service-request/category/12032/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313952" },
    { key: "painting", label: "Painting", cta: "Request painting service options", patterns: [/\bhouse paint(?:ing|er|ers)?\b/i, /\binterior painting\b/i, /\bexterior painting\b/i, /\bpainter(?:s)? cost\b/i], url: "http://request.angi.com/service-request/category/12054/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313950" },
    { key: "pest-control", label: "Pest Control", cta: "Request pest-control service options", patterns: [/\bpest control\b/i, /\bexterminator(?:s)?\b/i], url: "http://request.angi.com/service-request/category/12057/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43303140" },
    { key: "electrical", label: "Electrical", cta: "Request electrical service options", patterns: [/\belectrician(?:s)?\b/i, /\belectrical (?:repair|contractor|contractors|work|service|services)\b/i], url: "http://request.angi.com/service-request/category/12026/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313938" },
    { key: "handyman", label: "Handyman Services", cta: "Request handyman service options", patterns: [/\bhandyman\b/i, /\bhandyman services\b/i], url: "http://request.angi.com/service-request/category/12039/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43303138" },
    { key: "water-treatment", label: "Water Treatment Systems", cta: "Request water-treatment service options", patterns: [/\bwater softener\b/i, /\bwater treatment system\b/i, /\bwhole house water filter\b/i], url: "http://request.angi.com/service-request/category/12077/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=44954937" },
    { key: "siding", label: "Siding", cta: "Request siding service options", patterns: [/\bsiding (?:replacement|repair|installation|installer|contractor|cost|costs)\b/i], url: "http://request.angi.com/service-request/category/12064/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=46163723" },
    { key: "decks", label: "Decks", cta: "Request deck service options", patterns: [/\bdeck (?:builder|builders|contractor|contractors|repair|installation|cost|costs)\b/i], url: "http://request.angi.com/service-request/category/12017/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313951" },
    { key: "doors", label: "Doors", cta: "Request door service options", patterns: [/\bdoor (?:replacement|installation|installer|repair|cost|costs)\b/i], url: "http://request.angi.com/service-request/category/12024/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313944" },
    { key: "cleaning", label: "Cleaning & Maid Services", cta: "Request cleaning service options", patterns: [/\bmaid service\b/i, /\bhouse cleaning\b/i, /\bhome cleaning service\b/i], url: "http://request.angi.com/service-request/category/12014/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313939" },
    { key: "survey", label: "Land Surveyor", cta: "Request land-survey service options", patterns: [/\bland survey(?:or|ors|ing)?\b/i, /\bproperty survey(?:or|ors)?\b/i], url: "http://request.angi.com/service-request/category/12005/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=45292678" },
    { key: "paving", label: "Paving", cta: "Request paving service options", patterns: [/\bdriveway (?:paving|repaving|repair)\b/i, /\bpaving contractor\b/i], url: "http://request.angi.com/service-request/category/12055/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=46163719" },
    { key: "pressure-washing", label: "Pressure Washing", cta: "Request pressure-washing service options", patterns: [/\bpressure wash(?:ing|er|ers)?\b/i, /\bpower wash(?:ing|er|ers)?\b/i], url: "http://request.angi.com/service-request/category/14980/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=46163722" },
    { key: "custom-home", label: "Custom Home Builders", cta: "Request custom-home builder options", patterns: [/\bcustom home builder(?:s)?\b/i, /\bbuild a custom home\b/i], url: "http://request.angi.com/service-request/task/40105/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=44364980" }
  ];

  // Exact editorial overrides are intentionally narrow. They cover pages whose
  // primary service intent is clear even when the H1/meta copy avoids contractor
  // terminology. Null entries are explicit opt-outs for multi-system guides that
  // mention many service categories or use service-like words in a non-contractor
  // context and should not inherit whichever regex wins.
  const pageServiceOverrides = new Map([
    ["/article/texas-roofs-hail-wind-heat", "roofing"],
    ["/article/texas-foundation-care-clay-soil-drought", "foundation"],
    ["/article/texas-household-pests-guide", "pest-control"],
    ["/article/texas-pool-owner-guide", "pools"],
    ["/article/texas-home-maintenance-calendar", "handyman"],
    ["/article/texas-native-garden-that-survives-august", "landscaping"],
    ["/article/best-native-plants-texas-yard", "landscaping"],
    ["/article/texas-homeowner-field-manual", null],
    ["/article/true-cost-of-owning-a-home-in-texas", null],
    ["/article/texas-wildfire-home-protection-guide", null],
    ["/article/texas-home-architecture-regions", null],
    ["/article/corporate-relocation-to-texas", null],
    ["/article/health-insurance-when-moving-to-texas", null],
    ["/article/texas-vs-florida-differences", null],
    ["/moving-to-texas/data", null],
    ["/moving-to-texas/tools", null]
  ]);

  const commercialPath = /^\/(?:article|guides|texas-living|moving-to-texas|real-estate|home-garden|property-tax-guides)(?:\/|$)/i;

  function pageSignal() {
    const heading = document.querySelector("main h1")?.textContent || "";
    const description = document.querySelector('meta[name="description"]')?.getAttribute("content") || "";
    const pathname = decodeURIComponent(window.location.pathname).replace(/[-_]/g, " ");
    return `${heading} ${description} ${pathname}`.replace(/\s+/g, " ").trim();
  }

  function chooseService(signal, pathname) {
    const normalizedPathname = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    if (pageServiceOverrides.has(normalizedPathname)) {
      const overrideKey = pageServiceOverrides.get(normalizedPathname);
      return overrideKey ? services.find((service) => service.key === overrideKey) || null : null;
    }
    return services.find((service) => service.patterns.some((pattern) => pattern.test(signal))) || null;
  }

  function recordAffiliateClick(service, placement) {
    const detail = {
      event: "affiliate_click",
      affiliate_partner: PARTNER,
      affiliate_label: service.label,
      affiliate_placement: placement,
      affiliate_module: "home-services",
      page_path: window.location.pathname
    };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(detail);
    window.dispatchEvent(new CustomEvent("texasdefined:affiliate-click", { detail }));
  }

  function cjPageSid(pathname = window.location.pathname) {
    const path = "/" + String(pathname).split("?")[0].replace(/^\/+|\/+$/g, "").toLowerCase();
    if (path === "/event/polar-express-palestine") return "td_polar_palestine";
    const key = path.slice(1).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "home";
    if (key.length <= 53) return "td_" + key;
    let hash = 2166136261;
    for (const char of path) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
    return "td_" + key.slice(0, 47) + "_" + hash.toString(36).padStart(7, "0");
  }

  // Generated from the reviewed account registry; destination matching fails closed.
  const CJ_VERIFIED_ANGI_LINKS = {"roofing":{"advertiserId":"7439025","linkId":"17142826","base":"https://www.jdoqocy.com/click-101876465-17142826","destination":"http://request.angi.com/service-request/category/12061/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313936","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"hvac":{"advertiserId":"7439025","linkId":"17142830","base":"https://www.jdoqocy.com/click-101876465-17142830","destination":"http://request.angi.com/service-request/category/12002/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313937","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"heating":{"advertiserId":"7439025","linkId":"17142838","base":"https://www.dpbolvw.net/click-101876465-17142838","destination":"http://request.angi.com/service-request/category/12040/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313943","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"plumbing":{"advertiserId":"7439025","linkId":"17141194","base":"https://www.kqzyfj.com/click-101876465-17141194","destination":"http://request.angi.com/service-request/category/12058/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43303139","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"moving":{"advertiserId":"7439025","linkId":"17141190","base":"https://www.tkqlhce.com/click-101876465-17141190","destination":"http://request.angi.com/service-request/category/12050/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43303137","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"foundation":{"advertiserId":"7439025","linkId":"17252545","base":"https://www.jdoqocy.com/click-101876465-17252545","destination":"http://request.angi.com/service-request/category/12033/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=44920547","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"remodeling":{"advertiserId":"7439025","linkId":"17142833","base":"https://www.dpbolvw.net/click-101876465-17142833","destination":"http://request.angi.com/service-request/category/12001/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313940","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"windows":{"advertiserId":"7439025","linkId":"17142835","base":"https://www.anrdoezrs.net/click-101876465-17142835","destination":"http://request.angi.com/service-request/category/12080/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313942","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"fences":{"advertiserId":"7439025","linkId":"17297358","base":"https://www.dpbolvw.net/click-101876465-17297358","destination":"http://request.angi.com/service-request/category/12030/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313954","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"pools":{"advertiserId":"7439025","linkId":"17297374","base":"https://www.tkqlhce.com/click-101876465-17297374","destination":"http://request.angi.com/service-request/category/12070/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313957","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"landscaping":{"advertiserId":"7439025","linkId":"17344173","base":"https://www.jdoqocy.com/click-101876465-17344173","destination":"http://request.angi.com/service-request/category/12046/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313945","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"concrete":{"advertiserId":"7439025","linkId":"17297376","base":"https://www.tkqlhce.com/click-101876465-17297376","destination":"http://request.angi.com/service-request/category/12015/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313956","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"flooring":{"advertiserId":"7439025","linkId":"17307735","base":"https://www.tkqlhce.com/click-101876465-17307735","destination":"http://request.angi.com/service-request/category/12032/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313952","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"painting":{"advertiserId":"7439025","linkId":"17344185","base":"https://www.dpbolvw.net/click-101876465-17344185","destination":"http://request.angi.com/service-request/category/12054/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313950","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"pest-control":{"advertiserId":"7439025","linkId":"17141195","base":"https://www.kqzyfj.com/click-101876465-17141195","destination":"http://request.angi.com/service-request/category/12057/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43303140","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"electrical":{"advertiserId":"7439025","linkId":"17142831","base":"https://www.dpbolvw.net/click-101876465-17142831","destination":"http://request.angi.com/service-request/category/12026/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313938","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"handyman":{"advertiserId":"7439025","linkId":"17141193","base":"https://www.jdoqocy.com/click-101876465-17141193","destination":"http://request.angi.com/service-request/category/12039/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43303138","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"water-treatment":{"advertiserId":"7439025","linkId":"17276038","base":"https://www.jdoqocy.com/click-101876465-17276038","destination":"http://request.angi.com/service-request/category/12077/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=44954937","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"siding":{"advertiserId":"7439025","linkId":"17344214","base":"https://www.anrdoezrs.net/click-101876465-17344214","destination":"http://request.angi.com/service-request/category/12064/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=46163723","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"decks":{"advertiserId":"7439025","linkId":"17297375","base":"https://www.dpbolvw.net/click-101876465-17297375","destination":"http://request.angi.com/service-request/category/12017/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313951","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"doors":{"advertiserId":"7439025","linkId":"17142839","base":"https://www.kqzyfj.com/click-101876465-17142839","destination":"http://request.angi.com/service-request/category/12024/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313944","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"cleaning":{"advertiserId":"7439025","linkId":"17142832","base":"https://www.kqzyfj.com/click-101876465-17142832","destination":"http://request.angi.com/service-request/category/12014/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=43313939","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"survey":{"advertiserId":"7439025","linkId":"17297390","base":"https://www.dpbolvw.net/click-101876465-17297390","destination":"http://request.angi.com/service-request/category/12005/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=45292678","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"paving":{"advertiserId":"7439025","linkId":"17344204","base":"https://www.kqzyfj.com/click-101876465-17344204","destination":"http://request.angi.com/service-request/category/12055/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=46163719","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"pressure-washing":{"advertiserId":"7439025","linkId":"17344212","base":"https://www.dpbolvw.net/click-101876465-17344212","destination":"http://request.angi.com/service-request/category/14980/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=46163722","deepLink":false,"includeDestination":false,"allowedDestinations":[]},"custom-home":{"advertiserId":"7439025","linkId":"17219562","base":"https://www.dpbolvw.net/click-101876465-17219562","destination":"http://request.angi.com/service-request/task/40105/?f_flg=MPLCJ-4396-scale-next-sr-traffic-ha&f_trt=next-sr-path&aid=157319271&m=comjuncaffnet&entry_point_id=44364980","deepLink":false,"includeDestination":false,"allowedDestinations":[]}};
  function buildAngiClick(service, pathname) {
    const entry = CJ_VERIFIED_ANGI_LINKS[service.key];
    if (!entry || entry.destination !== service.url) throw new Error('Unverified Angi service destination');
    const click = new URL(entry.base);
    click.searchParams.set('sid', cjPageSid(pathname));
    return click.toString();
  }

  function buildModule(service, pathname) {
    const placement = `home-services-${service.key}-after-article`;
    const aside = document.createElement("aside");
    aside.id = MODULE_ID;
    aside.dataset.angiService = service.key;
    aside.dataset.angiPath = pathname;
    aside.setAttribute("aria-labelledby", `${MODULE_ID}-heading`);
    aside.className = "mt-12 border-y border-border bg-surface/55 py-8 sm:py-10";
    aside.innerHTML = `
      <p class="eyebrow text-primary">Home service option</p>
      <h2 id="${MODULE_ID}-heading" class="mt-3 font-display text-3xl">Need help with ${service.label.toLowerCase()}?</h2>
      <p class="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Use the guide above to understand the project first. If you are ready to contact professionals, Angi is a paid partner that can route a service request to providers for this type of work.</p>
      <div class="mt-6 max-w-2xl">
        <a class="group block border border-border bg-background p-5 transition-colors hover:border-primary/60" href="${buildAngiClick(service, pathname)}" target="_blank" rel="sponsored nofollow noopener noreferrer" data-affiliate-partner="angi" data-affiliate-placement="${placement}" data-commercial-partner="angi" data-commercial-placement="${placement}">
          <span class="font-display text-xl group-hover:text-primary">Angi · ${service.label}</span>
          <span class="mt-2 block text-sm leading-6 text-muted-foreground">Submit a service request for your project. Availability and provider coverage vary by location and project type.</span>
          <span class="mt-3 inline-block border-b border-primary pb-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary">${service.cta} ↗</span>
        </a>
      </div>
      <p class="mt-5 max-w-2xl text-xs leading-6 text-muted-foreground">Affiliate disclosure: TexasDefined may earn a commission if you submit a qualifying service request through Angi, at no additional cost to you. TexasDefined does not select, employ or endorse individual service providers.</p>`;

    const link = aside.querySelector("a");
    link?.addEventListener("click", () => recordAffiliateClick(service, placement));
    return aside;
  }

  function render() {
    const pathname = window.location.pathname;
    const normalizedPath = pathname.replace(/\/+$/, "");
    // Do not append or remove nodes inside an SSR article until its own
    // React component has committed. Root readiness and timers are insufficient.
    if (/^\/article\/[a-z0-9-]+$/.test(normalizedPath) &&
        document.documentElement.dataset.tdArticleHydratedPath !== normalizedPath) return;
    const existing = document.getElementById(MODULE_ID);

    if (!commercialPath.test(pathname)) {
      existing?.remove();
      return;
    }

    const article = document.querySelector("main article");
    if (!article) {
      existing?.remove();
      return;
    }

    const service = chooseService(pageSignal(), pathname);
    if (!service) {
      existing?.remove();
      return;
    }

    if (existing?.dataset.angiService === service.key && existing.dataset.angiPath === pathname) return;

    existing?.remove();
    const content = article.querySelector(".max-w-3xl") || article;
    content.appendChild(buildModule(service, pathname));
  }

  let timer;
  function scheduleRender() {
    window.clearTimeout(timer);
    timer = window.setTimeout(render, 120);
  }
  window.addEventListener("popstate", scheduleRender);
  window.addEventListener("texasdefined:article-hydrated", scheduleRender);
  document.addEventListener("DOMContentLoaded", scheduleRender, { once: true });
  new MutationObserver(scheduleRender).observe(document.documentElement, { childList: true, subtree: true });
  scheduleRender();
})();