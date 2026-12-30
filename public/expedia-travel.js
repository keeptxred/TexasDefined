(() => {
  const SURFACE_ID = "expedia-travel-surface";
  const SLOT_SELECTOR = "[data-stay-nearby-slot]";
  const STAY_DATA_URL = "/stay-nearby-hotels.json";
  const DESTINATION_STAY_DATA_URL = "/stay-nearby-destination-hotels.json";
  const PAINTED_CHURCHES_STAY_DATA_URL = "/stay-nearby-painted-churches-hotels.json";
  const TRAVEL_PATH = /^\/(?:article\/chip-and-joanna-gaines-magnolia-waco(?:\/|$)|explore(?:\/|$)|destination\/|city\/|county\/|sports-venue\/|sports\/teams\/|horse-racing\/gillespie-county-fairgrounds(?:\/|$)|sports-venues\/(?!compare(?:\.csv)?(?:\/|$))|sports-venues$|event\/|events(?:\/|$)|texas-state-fair(?:\/|$)|best-places-to-go-camping-in-texas(?:\/|$)|texas-college-towns(?:\/|$)|texas-tailgating-guide(?:\/|$)|texas-unique-lodging(?:\/|$)|texas-music-venues(?:\/|$)|texas-roadside-oddities(?:\/|$))/;
  const TRAVEL_ARTICLE_SECTION = /\b(?:travel|lodging|road trips?|weekend getaways?|events?)\b/i;
  const CONTEXT_PATHS = [
    { kind: "destination", key: "texas-ranger-hall-of-fame-museum-waco", pattern: /^\/article\/chip-and-joanna-gaines-magnolia-waco\/?$/ },
    { kind: "destination", key: "painted-churches", pattern: /^\/explore\/painted-churches(?:\/|$)/ },
    { kind: "destination", key: "fredericksburg", pattern: /^\/horse-racing\/gillespie-county-fairgrounds\/?$/ },
    { kind: "venue", pattern: /^\/sports-venue\/([^/?#]+)\/?$/ },
    { kind: "event", pattern: /^\/event\/([^/?#]+)\/?$/ },
    { kind: "destination", pattern: /^\/destination\/([^/?#]+)\/?$/ },
    { kind: "city", pattern: /^\/city\/([^/?#]+)\/?$/ },
  ];
  const VENDOR_SCRIPT = "https://creator.expediagroup.com/products/widgets/assets/eg-widgets.js";
  const DISCLOSURE = "Affiliate disclosure: TexasDefined may earn a commission from qualifying Expedia bookings, at no additional cost to you.";
  const HOTELS_EXPEDIA_DISCLOSURE = "Affiliate disclosure: TexasDefined may earn a commission from qualifying Hotels.com or Expedia bookings, at no additional cost to you. Availability, rates and booking terms are provided by the booking service.";
  let observer;
  let stayDataPromise;
  let paintedChurchesStayDataPromise;
  let syncVersion = 0;
  let syncScheduled = false;
  let lastImpressionKey = "";
  let deferredStaySlot;
  let deferredStayObserver;
  let deferredStayActivated = false;

  function resetDeferredStay() {
    deferredStayObserver?.disconnect();
    deferredStayObserver = undefined;
    deferredStaySlot = undefined;
    deferredStayActivated = false;
  }

  // The Mount Bonnell panel is after the whole visitor guide. Do not fetch
  // lodging registries or construct booking DOM until readers approach it.
  // Never delay ordinary navigation, editorial content or an already visible
  // panel; unsupported observers fall back to the existing immediate mount.
  function deferredStayPending(main) {
    if (normalizePath() !== "/destination/mount-bonnell") {
      resetDeferredStay();
      return false;
    }
    const slot = main.querySelector("[data-stay-nearby-deferred][data-td-stay-slot-ready='1']");
    if (slot !== deferredStaySlot) resetDeferredStay();
    if (!slot) return true;
    if (deferredStayActivated) return false;
    if (!window.IntersectionObserver) return false;
    if (!deferredStayObserver) {
      deferredStaySlot = slot;
      deferredStayObserver = new window.IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.target === slot && entry.isIntersecting)) return;
        if (deferredStaySlot !== slot || !slot.isConnected || normalizePath() !== "/destination/mount-bonnell") return;
        deferredStayActivated = true;
        deferredStayObserver?.disconnect();
        deferredStayObserver = undefined;
        scheduleSync();
      }, { rootMargin: "800px 0px" });
      deferredStayObserver.observe(slot);
    }
    return true;
  }

  function hasTravelArticleSection(value) {
    if (!value || typeof value !== "object") return false;
    const section = value.articleSection;
    const sections = Array.isArray(section) ? section : [section];
    if (sections.some((item) => typeof item === "string" && TRAVEL_ARTICLE_SECTION.test(item))) return true;
    return Object.values(value).some(hasTravelArticleSection);
  }

  function hasTravelBookingMetadata() {
    return Array.from(document.querySelectorAll('script[type="application/ld+json"]')).some((script) => {
      try {
        return hasTravelArticleSection(JSON.parse(script.textContent || ""));
      } catch {
        return false;
      }
    });
  }

  function normalizePath(pathname = window.location.pathname) {
    const normalized = String(pathname || "/").replace(/\/+$/, "");
    return normalized || "/";
  }

  function hasNoindexDirective() {
    return Array.from(document.querySelectorAll('meta[name="robots" i],meta[name="googlebot" i],meta[name="googlebot-news" i]'))
      .some((meta) => /(?:^|[\s,])noindex(?:$|[\s,])/i.test(meta.getAttribute("content") || ""));
  }

  function canonicalPath() {
    const canonical = document.querySelector('link[rel="canonical" i]');
    const href = canonical?.getAttribute("href") || canonical?.href;
    if (!href) return null;
    try {
      const resolved = new URL(href, window.location.origin);
      if (resolved.origin !== window.location.origin) return null;
      return normalizePath(resolved.pathname);
    } catch {
      return null;
    }
  }

  function isIndexabilityEligible(pathname = window.location.pathname) {
    if (hasNoindexDirective()) return false;
    const canonical = canonicalPath();
    return canonical !== null && canonical === normalizePath(pathname);
  }

  function isTravelBookingSurface(pathname = window.location.pathname) {
    // Davis Hill is a conservation reference, not an operating travel destination.
    // Check the route before lazy hydration; never suggest lodging for an inaccessible property.
    if (normalizePath(pathname) === "/destination/davis-hill-state-park") return false;
    // A law explainer and an unbuilt resort cannot provide current lodging inventory.
    if (/^\/explore\/casinos\/(?:texas-gaming-laws|naskila-resort-leggett)\/?$/.test(pathname)) return false;
    if (pathname === window.location.pathname && TRAVEL_PATH.test(window.location.pathname)) return true;
    return TRAVEL_PATH.test(pathname) || hasTravelBookingMetadata();
  }

  function isMonetizationEligible(pathname = window.location.pathname) {
    if (document.querySelector('[data-stay-nearby-disabled="true"]')) return false;
    return isIndexabilityEligible(pathname) && isTravelBookingSurface(pathname);
  }

  function trackStayAction({ provider, label, placement, event = "affiliate_click" }) {
    const detail = {
      event,
      affiliate_partner: provider,
      affiliate_label: label,
      affiliate_placement: placement,
      affiliate_module: "stay-nearby",
      page_path: window.location.pathname,
    };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(detail);
    window.dispatchEvent(new CustomEvent("texasdefined:affiliate-click", { detail }));
  }

  function trackSurfaceImpression(surface, placement) {
    const key = `${window.location.pathname}|${surface?.dataset?.surfaceType || "unknown"}|${placement}`;
    if (lastImpressionKey === key) return;
    lastImpressionKey = key;
    trackStayAction({
      provider: "expedia",
      label: surface?.dataset?.surfaceType || "stay-surface",
      placement,
      event: "affiliate_surface_impression",
    });
  }

  function contextFromPath(pathname = window.location.pathname) {
    if (/^\/sports\/teams\/[a-z0-9-]+\/?$/.test(pathname)) {
      const key = document.querySelector("[data-pro-team-stay-venue]")?.dataset.proTeamStayVenue;
      if (key && /^[a-z0-9-]+$/.test(key)) return { kind: "venue", key };
      return null;
    }
    for (const candidate of CONTEXT_PATHS) {
      const match = pathname.match(candidate.pattern);
      if (!match) continue;
      const key = candidate.key || match[1];
      if (key) return { kind: candidate.kind, key: decodeURIComponent(key) };
    }
    return null;
  }

  async function fetchRegistry(url) {
    const response = await fetch(url, { credentials: "same-origin" });
    if (!response.ok) throw new Error(`Stay Nearby data request failed for ${url}: ${response.status}`);
    return response.json();
  }

  function loadStayData() {
    if (!stayDataPromise) {
      stayDataPromise = Promise.all([
        fetchRegistry(STAY_DATA_URL),
        fetchRegistry(DESTINATION_STAY_DATA_URL).catch(() => ({ properties: [] })),
      ])
        .then(([base, destination]) => ({
          ...base,
          properties: [
            ...(Array.isArray(base?.properties) ? base.properties : []),
            ...(Array.isArray(destination?.properties) ? destination.properties : []),
          ],
        }))
        .catch(() => null);
    }
    return stayDataPromise;
  }

  function loadPaintedChurchesStayData() {
    if (!paintedChurchesStayDataPromise) {
      paintedChurchesStayDataPromise = fetchRegistry(PAINTED_CHURCHES_STAY_DATA_URL).catch(() => null);
    }
    return paintedChurchesStayDataPromise;
  }

  function loadStayDataForContext(context) {
    if (context?.kind === "destination" && context?.key === "painted-churches") return loadPaintedChurchesStayData();
    return loadStayData();
  }

  function distanceMiles(left, right) {
    const radiusMiles = 3958.8;
    const radians = (degrees) => degrees * Math.PI / 180;
    const dLat = radians(right.latitude - left.latitude);
    const dLon = radians(right.longitude - left.longitude);
    const lat1 = radians(left.latitude);
    const lat2 = radians(right.latitude);
    const haversine = Math.sin(dLat / 2) ** 2
      + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    return radiusMiles * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  }

  function verifiedCoordinates(value) {
    return value
      && value.verified === true
      && Number.isFinite(value.latitude)
      && Number.isFinite(value.longitude);
  }

  function scoreProperty(property, context) {
    const relationship = (property.contexts || []).find((item) => item.kind === context.kind && item.key === context.key);
    if (relationship) return { property, relationship, score: relationship.rank ?? 100 };

    const allowBroadFallback = context.kind === "city" || context.allowBroadFallback === true;
    if (!allowBroadFallback) return null;

    if (context.neighborhood && (property.neighborhoods || []).includes(context.neighborhood)) {
      return { property, relationship: null, score: 300 };
    }

    if (context.city && property.city === context.city) {
      if (verifiedCoordinates(context.coordinates) && verifiedCoordinates(property.coordinates)) {
        return { property, relationship: null, score: 400 + distanceMiles(context.coordinates, property.coordinates) };
      }
      return { property, relationship: null, score: 900 };
    }

    return null;
  }

  function selectStayNearby(data, context, limit = 3) {
    if (!data || !Array.isArray(data.properties) || !context?.kind || !context?.key) return [];
    const cap = Math.min(Math.max(Number(limit) || 3, 1), data.policy?.maxCards || 3);
    return data.properties
      .filter((property) => property.status === "active")
      .map((property) => scoreProperty(property, context))
      .filter(Boolean)
      .sort((left, right) => left.score - right.score || left.property.name.localeCompare(right.property.name))
      .slice(0, cap);
  }

  function verifiedAffiliateTarget(property) {
    return (property.bookingTargets || []).find((target) =>
      target.verified === true
      && typeof target.affiliateUrl === "string"
      && /^https:\/\//.test(target.affiliateUrl));
  }

  function curatedDisclosure(selection) {
    const providers = new Set(selection
      .map(({ property }) => verifiedAffiliateTarget(property)?.provider)
      .filter(Boolean));
    return providers.has("hotels.com") ? HOTELS_EXPEDIA_DISCLOSURE : DISCLOSURE;
  }

  function permittedImage(property, affiliateTarget) {
    const image = property.image;
    if (!image?.url || !affiliateTarget) return null;
    if (image.rightsSource !== "expedia-creator-toolbox") return null;
    if (image.bookingProvider !== affiliateTarget.provider) return null;
    if (!image.url.startsWith("/")) return null;
    return image;
  }

  function ensureVendorScript() {
    if (document.querySelector(".eg-widgets-script")) return;
    const script = document.createElement("script");
    script.className = "eg-widgets-script";
    script.src = VENDOR_SCRIPT;
    script.async = true;
    document.body.appendChild(script);
  }

  function createWidgetHost() {
    const host = document.createElement("div");
    host.className = "td-stay-widget-host";
    host.hidden = true;
    host.tabIndex = -1;

    const note = document.createElement("p");
    note.className = "mb-3 text-sm text-muted-foreground";
    note.textContent = "Use Expedia to compare live availability and current rates. TexasDefined does not cache or display nightly prices.";
    host.appendChild(note);

    const widget = document.createElement("div");
    widget.className = "eg-widget";
    widget.setAttribute("data-widget", "search");
    widget.setAttribute("data-program", "us-expedia");
    widget.setAttribute("data-lobs", "stays");
    widget.setAttribute("data-network", "pz");
    widget.setAttribute("data-camref", "1110lMy6E");
    widget.setAttribute("data-pubref", "texasdefined-stays");
    host.appendChild(widget);
    return host;
  }

  function activateWidget(section) {
    const host = section.querySelector(".td-stay-widget-host");
    if (!host) return;
    host.hidden = false;
    ensureVendorScript();
    const behavior = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    host.scrollIntoView({ behavior, block: "nearest" });
    host.focus({ preventScroll: true });
  }

  function createAction(property, section) {
    const affiliateTarget = verifiedAffiliateTarget(property);
    if (affiliateTarget) {
      const link = document.createElement("a");
      const label = affiliateTarget.ctaLabel || "View stay";
      const provider = affiliateTarget.provider || "expedia";
      const placement = "stay-nearby-card";
      link.className = "inline-flex min-h-11 items-center justify-center bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90";
      link.href = affiliateTarget.affiliateUrl;
      link.target = "_blank";
      link.rel = "sponsored nofollow noopener noreferrer";
      link.dataset.affiliatePartner = provider;
      link.dataset.affiliatePlacement = placement;
      link.dataset.commercialPartner = provider;
      link.dataset.commercialPlacement = placement;
      link.textContent = label;
      link.addEventListener("click", () => trackStayAction({
        provider,
        label,
        placement,
      }));
      return link;
    }

    const button = document.createElement("button");
    button.type = "button";
    button.className = "inline-flex min-h-11 items-center justify-center border border-border px-4 py-2 text-sm font-semibold hover:bg-muted";
    button.textContent = "Search Expedia stays";
    button.addEventListener("click", () => {
      trackStayAction({ provider: "expedia", label: "Search Expedia stays", placement: "stay-nearby-card-fallback" });
      activateWidget(section);
    });
    return button;
  }

  function createHotelCard(entry, section, index, total) {
    const { property, relationship } = entry;
    const affiliateTarget = verifiedAffiliateTarget(property);
    const image = permittedImage(property, affiliateTarget);
    const article = document.createElement("article");
    article.className = "td-stay-card border border-border bg-background";
    article.setAttribute("aria-label", `${property.name}, hotel ${index + 1} of ${total}`);

    if (image) {
      const img = document.createElement("img");
      img.className = "td-stay-image";
      img.src = image.url;
      img.alt = image.alt || property.name;
      img.loading = "lazy";
      img.decoding = "async";
      article.appendChild(img);
    } else {
      const fallback = document.createElement("div");
      fallback.className = "td-stay-media bg-muted";
      const marker = document.createElement("span");
      marker.className = "eyebrow text-primary";
      marker.textContent = "Stay nearby";
      const area = document.createElement("strong");
      area.className = "mt-2 block font-display text-xl leading-tight";
      area.textContent = relationship?.geographicContext || property.area || property.city;
      fallback.append(marker, area);
      article.appendChild(fallback);
    }

    const body = document.createElement("div");
    body.className = "p-5";

    const context = document.createElement("p");
    context.className = "eyebrow text-primary";
    context.textContent = relationship?.geographicContext || property.area || property.city;

    const heading = document.createElement("h3");
    heading.className = "mt-2 font-display text-2xl leading-tight";
    heading.textContent = property.name;

    body.append(context, heading);

    if (relationship?.proximity) {
      const proximity = document.createElement("p");
      proximity.className = "mt-3 text-sm leading-6 text-foreground";
      proximity.textContent = relationship.proximity;
      body.appendChild(proximity);
    }

    if (relationship?.differentiator) {
      const differentiator = document.createElement("p");
      differentiator.className = "mt-2 text-sm leading-6 text-muted-foreground";
      differentiator.textContent = relationship.differentiator;
      body.appendChild(differentiator);
    }

    const action = document.createElement("div");
    action.className = "mt-5";
    action.appendChild(createAction(property, section));
    body.appendChild(action);
    article.appendChild(body);
    return article;
  }

  function installCarouselControls(section) {
    const track = section.querySelector(".td-stay-track");
    const previous = section.querySelector('[data-stay-direction="previous"]');
    const next = section.querySelector('[data-stay-direction="next"]');
    if (!track || !previous || !next) return;

    const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const step = () => {
      const card = track.querySelector(".td-stay-card");
      if (!card) return Math.max(track.clientWidth * 0.85, 280);
      const styles = window.getComputedStyle(track);
      const gap = Number.parseFloat(styles.columnGap || styles.gap || "0") || 0;
      return card.getBoundingClientRect().width + gap;
    };
    const move = (direction) => track.scrollBy({
      left: step() * direction,
      behavior: reducedMotion() ? "auto" : "smooth",
    });
    const update = () => {
      const remaining = track.scrollWidth - track.clientWidth - track.scrollLeft;
      previous.disabled = track.scrollLeft < 4;
      next.disabled = remaining < 4;
    };

    previous.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    track.addEventListener("scroll", update, { passive: true });
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      } else if (event.key === "Home") {
        event.preventDefault();
        track.scrollTo({ left: 0, behavior: reducedMotion() ? "auto" : "smooth" });
      } else if (event.key === "End") {
        event.preventDefault();
        track.scrollTo({ left: track.scrollWidth, behavior: reducedMotion() ? "auto" : "smooth" });
      }
    });
    window.requestAnimationFrame(update);
  }

  function addScopedStyles(section) {
    const style = document.createElement("style");
    style.textContent = `
      .td-stay-nearby .td-stay-heading-row{display:flex;align-items:end;justify-content:space-between;gap:1rem}
      .td-stay-nearby .td-stay-controls{display:flex;gap:.5rem;flex:0 0 auto}
      .td-stay-nearby .td-stay-control{width:2.75rem;height:2.75rem;border:1px solid currentColor;border-radius:9999px;font-size:1.2rem;line-height:1}
      .td-stay-nearby .td-stay-control:disabled{opacity:.3;cursor:not-allowed}
      .td-stay-nearby .td-stay-track{display:flex;gap:1rem;overflow-x:auto;scroll-snap-type:x mandatory;overscroll-behavior-inline:contain;padding:.25rem .1rem .75rem;scrollbar-width:thin}
      .td-stay-nearby .td-stay-track:focus-visible{outline:2px solid currentColor;outline-offset:4px}
      .td-stay-nearby .td-stay-card{flex:0 0 calc((100% - 2rem)/3);min-width:0;scroll-snap-align:start}
      .td-stay-nearby .td-stay-media,.td-stay-nearby .td-stay-image{width:100%;height:9.5rem}
      .td-stay-nearby .td-stay-media{display:flex;flex-direction:column;justify-content:flex-end;padding:1.25rem}
      .td-stay-nearby .td-stay-image{display:block;object-fit:cover}
      .td-stay-nearby .td-stay-widget-host{margin-top:1.5rem;border-top:1px solid currentColor;padding-top:1.5rem}
      @media (max-width:767px){
        .td-stay-nearby .td-stay-heading-row{align-items:start}
        .td-stay-nearby .td-stay-card{flex-basis:84%;min-width:min(17rem,84vw)}
      }
      @media (prefers-reduced-motion:reduce){.td-stay-nearby .td-stay-track{scroll-behavior:auto}}
    `;
    section.appendChild(style);
  }

  function contextHeading(kind) {
    if (kind === "destination") return "Useful stays near this destination";
    if (kind === "venue") return "Useful stays near this venue";
    if (kind === "city") return "Useful stays in this area";
    return "Useful stays near your event";
  }

  function buildStaySurface(context, selection) {
    const section = document.createElement("section");
    section.id = SURFACE_ID;
    section.className = "td-stay-nearby border-y border-border py-10";
    section.dataset.surfaceType = "curated";
    section.dataset.stayPath = normalizePath();
    section.dataset.stayContext = `${context.kind}:${context.key}`;
    section.dataset.monetizationEligible = "true";
    section.setAttribute("aria-labelledby", "stay-nearby-heading");

    const container = document.createElement("div");
    container.className = "mx-auto max-w-7xl px-5";

    const headingRow = document.createElement("div");
    headingRow.className = "td-stay-heading-row";
    const headingGroup = document.createElement("div");
    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow text-primary";
    eyebrow.textContent = "Stay nearby";
    const heading = document.createElement("h2");
    heading.id = "stay-nearby-heading";
    heading.className = "mt-2 font-display text-3xl";
    heading.textContent = contextHeading(context.kind);
    const intro = document.createElement("p");
    intro.className = "mt-3 max-w-3xl text-sm leading-6 text-muted-foreground";
    intro.textContent = "A short, context-first set of places to stay. We favor useful location over a long metro-wide affiliate list.";
    headingGroup.append(eyebrow, heading, intro);

    const controls = document.createElement("div");
    controls.className = "td-stay-controls";
    const previous = document.createElement("button");
    previous.type = "button";
    previous.className = "td-stay-control";
    previous.dataset.stayDirection = "previous";
    previous.setAttribute("aria-label", "Previous hotel");
    previous.textContent = "←";
    const next = document.createElement("button");
    next.type = "button";
    next.className = "td-stay-control";
    next.dataset.stayDirection = "next";
    next.setAttribute("aria-label", "Next hotel");
    next.textContent = "→";
    controls.append(previous, next);
    headingRow.append(headingGroup, controls);

    const track = document.createElement("div");
    track.className = "td-stay-track mt-7";
    track.tabIndex = 0;
    track.setAttribute("role", "region");
    track.setAttribute("aria-roledescription", "carousel");
    track.setAttribute("aria-label", "Nearby hotel choices");
    selection.forEach((entry, index) => track.appendChild(createHotelCard(entry, section, index, selection.length)));

    const footer = document.createElement("div");
    footer.className = "mt-5 flex flex-wrap items-center gap-x-5 gap-y-3";
    const search = document.createElement("button");
    search.type = "button";
    search.className = "inline-flex min-h-11 items-center bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90";
    search.textContent = "Search all nearby stays →";
    search.addEventListener("click", () => {
      trackStayAction({ provider: "expedia", label: "Search all nearby stays", placement: "stay-nearby-curated-footer" });
      activateWidget(section);
    });
    const disclosure = document.createElement("p");
    disclosure.className = "text-xs text-muted-foreground";
    disclosure.textContent = curatedDisclosure(selection);
    footer.append(search, disclosure);

    container.append(headingRow, track, footer, createWidgetHost());
    section.appendChild(container);
    addScopedStyles(section);
    installCarouselControls(section);
    return section;
  }

  function buildGenericSurface() {
    const section = document.createElement("section");
    section.id = SURFACE_ID;
    // Fort McKavett and the camping guide use a single CJ-owned lodging panel.
    // Suppress the redundant Expedia border while preserving its search widget.
    section.className = (normalizePath() === "/destination/fort-mckavett" || normalizePath() === "/destination/mount-bonnell" || normalizePath() === "/best-places-to-go-camping-in-texas")
      ? "py-2" : "border-y border-border py-8";
    section.dataset.surfaceType = "generic";
    section.dataset.stayPath = normalizePath();
    // On SPA route transitions, do not carry the camping-specific single-panel
    // layout onto unrelated travel guides (or import generic layout into camping).
    section.dataset.stayCamping = String(normalizePath() === "/best-places-to-go-camping-in-texas");
    section.dataset.monetizationEligible = "true";
    const container = document.createElement("div");
    container.className = "mx-auto max-w-7xl px-5";

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow text-primary";
    eyebrow.textContent = normalizePath() === "/explore/near/mcallen/day-trips" ? "Staying overnight?" : "Hotels & places to stay";
    const heading = document.createElement("h2");
    heading.className = "mt-2 font-display text-3xl";
    heading.textContent = normalizePath() === "/explore/near/mcallen/day-trips" ? "One stop for overnight stays" : "Find a place to stay nearby";
    const search = document.createElement("button");
    search.type = "button";
    search.className = "mt-5 inline-flex min-h-11 items-center bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90";
    search.textContent = "Search Expedia stays →";
    // The CJ integration reuses this same Expedia button on Fort McKavett,
    // preserving its intent-gated vendor widget and analytics listener.
    if (normalizePath() === "/destination/fort-mckavett" || normalizePath() === "/destination/mount-bonnell" || normalizePath() === "/best-places-to-go-camping-in-texas") search.dataset.expediaStaysSearch = "true";
    search.addEventListener("click", () => {
      trackStayAction({ provider: "expedia", label: "Search Expedia stays", placement: "stay-nearby-end-fallback" });
      activateWidget(section);
    }, { once: true });
    const disclosure = document.createElement("p");
    disclosure.className = "mt-3 text-xs text-muted-foreground";
    disclosure.textContent = DISCLOSURE;
    if (normalizePath() === "/destination/fort-mckavett" || normalizePath() === "/destination/mount-bonnell" || normalizePath() === "/best-places-to-go-camping-in-texas") disclosure.dataset.expediaDisclosure = "true";

    // The unified CJ panel owns one heading on Fort McKavett and camping.
    // Keep Expedia search and its original on-demand click handler intact.
    if (normalizePath() !== "/destination/fort-mckavett" && normalizePath() !== "/destination/mount-bonnell" && normalizePath() !== "/best-places-to-go-camping-in-texas") container.append(eyebrow, heading);
    container.append(search, createWidgetHost(), disclosure);
    section.appendChild(container);
    return section;
  }

  function placementTarget(main) {
    const slot = main.querySelector(SLOT_SELECTOR) || document.querySelector(SLOT_SELECTOR);
    return slot || main;
  }

  function placeSurface(surface, main) {
    const target = placementTarget(main);
    const placement = target.matches?.(SLOT_SELECTOR) ? "contextual-slot" : "end-of-guide-fallback";
    surface.dataset.stayPlacement = placement;
    if (target.matches?.(SLOT_SELECTOR)) target.replaceChildren(surface);
    else target.appendChild(surface);
    trackSurfaceImpression(surface, placement);
    // Expedia is the owner of this async-rendered surface. Notify the existing
    // CJ choice layer once the target actually exists; no polling or broad DOM scans.
    window.TexasDefinedStayAffiliateOptions?.sync?.();
  }

  // Preserve React SSR for individually audited football-linked counties.
  // Their lodging cards wait for route hydration; the pages still show eligible cards afterward.
  function waitingForFootballCountyHydration() {
    const path = window.location.pathname.replace(/\/+$/, "");
    // All county and city authority routes have a React hydration readiness
    // signal; defer affiliate DOM changes until their route mounts.
    const guardedRoute = /^\/(?:county|city)\/[a-z0-9-]+$/.test(path);
    return guardedRoute && document.documentElement.dataset.tdFootballCountyHydrated !== "1";
  }

  function tierraBlancaHydrationPending() {
    return normalizePath() === "/explore/tierra-blanca-creek" &&
      document.documentElement.dataset.tdTierraBlancaHydrated !== "1";
  }

  function battleshipHistoryHydrationPending() {
    // RootShell may hydrate before the lazy BB-35 article. Wait for the
    // actual article component effect before inserting the lodging surface.
    return window.location.pathname.replace(/\/+$/, "") ===
      "/article/battleship-texas-bb-35-history-restoration" &&
      document.documentElement.dataset.tdBattleshipArticleHydrated !== "1";
  }

  function dallasRoadGuideHydrationPending() {
    return /^\/explore\/near\/dallas\/small-towns-[123]-hours?$/.test(normalizePath()) &&
      document.documentElement.dataset.tdDallasRoadGuideHydrated !== "1";
  }

  function mcallenDayTripsHydrationPending() {
    return normalizePath() === "/explore/near/mcallen/day-trips" &&
      document.documentElement.dataset.tdMcAllenDayTripsHydrated !== "1";
  }

  // The server-rendered metro collection is a lazy React outlet for every
  // city. The root's ready event can precede that outlet's first hydration,
  // so Expedia must not mount or replace the lodging slot on any day-trip
  // route until the outlet has explicitly committed.
  function metroDayTripsHydrationPending() {
    return /^\/explore\/near\/[a-z0-9-]+\/day-trips$/.test(normalizePath()) &&
      document.documentElement.dataset.tdMetroDayTripsHydrated !== "1";
  }

  function stateFairSlotPending() {
    return /^\/texas-state-fair\/?$/.test(window.location.pathname) &&
      document.documentElement.dataset.tdStateFairHydrated !== "1";
  }

  function campingOutletPending() {
    return normalizePath() === "/best-places-to-go-camping-in-texas" &&
      !document.querySelector('[data-td-camping-guide-hydrated="1"]');
  }

  async function syncSurface() {
    // The camping finder is a lazy outlet; root readiness alone is too early.
    if (campingOutletPending()) return;
    // EventsLandingPage is lazy; the root-ready event can precede its hydration.
    if (normalizePath() === "/events" && document.documentElement.dataset.tdEventsLandingHydrated !== "1") return;
    if (/^\/sports\/teams\/[a-z0-9-]+\/?$/.test(window.location.pathname) && !document.querySelector('[data-pro-team-hydrated="true"]')) return;
    // React's State Fair content lazy-hydrates after RootShell. Never mutate
    // the empty affiliate slot before its owning component has committed.
    if (stateFairSlotPending()) return;
    if (mcallenDayTripsHydrationPending()) return;
    if (dallasRoadGuideHydrationPending()) return;
    if (metroDayTripsHydrationPending()) return;
    if (battleshipHistoryHydrationPending()) return;
    if (tierraBlancaHydrationPending()) return;
    if (waitingForFootballCountyHydration()) return;
    const version = ++syncVersion;
    const path = normalizePath();
    const current = document.getElementById(SURFACE_ID);

    if (!isMonetizationEligible()) {
      current?.remove();
      return;
    }

    const main = document.getElementById("main");
    if (!main) return;
    if (deferredStayPending(main)) {
      // A previously visited route's surface must never remain on this page.
      current?.remove();
      return;
    }

    const context = contextFromPath();
    const expectedContext = context ? `${context.kind}:${context.key}` : "";
    if (current?.dataset.surfaceType === "curated" && current.dataset.stayContext === expectedContext && current.dataset.stayPath === path) return;
    // When a destination has zero curated stays, keep the same generic surface.
    // Removing/replacing it on every mutation also deletes the independently
    // managed CJ booking choices nested inside it (including Hotel Paso del Norte).
    if (context && current?.dataset.surfaceType === "generic" && current.dataset.stayContext === expectedContext && current.dataset.stayPath === path) {
      // A destination can hydrate its explicit slot after the bootstrap first
      // created the fallback at #main's end. Move the existing surface rather
      // than rebuilding it (which would drop the CJ affiliate choices).
      if (normalizePath() === "/destination/fort-mckavett" || normalizePath() === "/destination/mount-bonnell") {
        const slot = main.querySelector(SLOT_SELECTOR);
        if (slot && current.parentElement !== slot) placeSurface(current, main);
      }
      return;
    }
    // Generic surfaces also have route-specific headings, widgets and CJ SIDs.
    // Reuse within the same path only, not across otherwise similar SPA routes.
    if (!context && current?.dataset.surfaceType === "generic"
        && current.dataset.stayPath === path && current.dataset.stayContext === expectedContext
        && current.dataset.stayCamping === String(normalizePath() === "/best-places-to-go-camping-in-texas")) {
      // The swimming guide can stream/hydrate after the lodging surface mounts.
      // A fallback attached to an initially empty #main must move behind the
      // now-present guide. Reuse the same node to preserve disclosures and tracking.
      if (
        normalizePath() === "/explore/swimming-holes-river-tubing"
        && main.querySelector("#texas-swimming-holes-river-tubing-guide")
        && main.lastElementChild !== current
      ) {
        main.appendChild(current);
      }
      return;
    }

    current?.remove();

    if (context) {
      const data = await loadStayDataForContext(context);
      if (version !== syncVersion || normalizePath() !== path || document.getElementById("main") !== main || !isMonetizationEligible()) return;
      const selection = selectStayNearby(data, context);
      if (selection.length) {
        placeSurface(buildStaySurface(context, selection), main);
        return;
      }
    }

    if (version !== syncVersion || normalizePath() !== path || document.getElementById("main") !== main || !isMonetizationEligible()) return;
    const fallback = buildGenericSurface();
    fallback.dataset.stayContext = expectedContext;
    placeSurface(fallback, main);
  }

  function scheduleSync() {
    if (syncScheduled) return;
    syncScheduled = true;
    window.requestAnimationFrame(() => {
      syncScheduled = false;
      void syncSurface();
    });
  }

  async function mountStayNearby(context, target) {
    if (!isMonetizationEligible()) return false;
    if (campingOutletPending()) return false;
    const path = normalizePath();
    const data = await loadStayData();
    const selection = selectStayNearby(data, context);
    if (!selection.length || !isMonetizationEligible()) return false;
    if (campingOutletPending()) return false;
    if (normalizePath() !== path) return false;
    const node = typeof target === "string" ? document.querySelector(target) : target;
    if (!node) return false;
    const surface = buildStaySurface(context, selection);
    surface.dataset.stayPlacement = "explicit-mount";
    node.replaceChildren(surface);
    trackSurfaceImpression(surface, "explicit-mount");
    window.TexasDefinedStayAffiliateOptions?.sync?.();
    return true;
  }

  function start() {
    void syncSurface();
    const main = document.getElementById("main");
    if (main) {
      observer = new MutationObserver(() => {
        // The prewarm observer already watches this hydrated Mount Bonnell slot.
        // Don't rescan an unchanged, offscreen placement on unrelated DOM updates.
        if (
          normalizePath() === "/destination/mount-bonnell" &&
          deferredStayObserver && !deferredStayActivated &&
          deferredStaySlot?.isConnected && main.contains(deferredStaySlot) &&
          deferredStaySlot.matches("[data-stay-nearby-deferred][data-td-stay-slot-ready='1']") &&
          !document.getElementById(SURFACE_ID)
        ) return;
        scheduleSync();
      });
      observer.observe(main, { childList: true, subtree: true });
    }

    window.addEventListener("popstate", scheduleSync);
    window.addEventListener("texasdefined:deferred-stay-ready", scheduleSync);
    window.addEventListener("texasdefined:events-landing-hydrated", scheduleSync);
    window.addEventListener("texasdefined:county-hydrated", scheduleSync);
    window.addEventListener("texasdefined:state-fair-hydrated", scheduleSync);
    window.addEventListener("texasdefined:metro-day-trips-hydrated", scheduleSync);
    window.addEventListener("texasdefined:dallas-road-guide-hydrated", scheduleSync);
    window.addEventListener("texasdefined:mcallen-day-trips-hydrated", scheduleSync);
    window.addEventListener("texasdefined:battleship-article-hydrated", scheduleSync);
    window.addEventListener("texasdefined:tierra-blanca-hydrated", scheduleSync);
    window.addEventListener("texasdefined:camping-guide-hydrated", scheduleSync);
    for (const method of ["pushState", "replaceState"]) {
      const original = history[method];
      history[method] = function (...args) {
        const result = original.apply(this, args);
        scheduleSync();
        // A Hotel Paso-specific Hotels.com offer must not persist when a
        // TanStack client-side route changes to another destination.
        window.TexasDefinedStayAffiliateOptions?.sync?.();
        return result;
      };
    }
  }

  window.TexasDefinedStayNearby = Object.freeze({
    select: async (context, limit = 3) => selectStayNearby(await loadStayData(), context, limit),
    mount: mountStayNearby,
    refresh: scheduleSync,
    isIndexabilityEligible,
    isMonetizationEligible,
  });

  // Loading the page does not mean React has finished hydrating. The Expedia
  // surfaces insert and replace DOM nodes inside #main, and doing so before
  // React mounts intermittently causes hydration error #418 on destination pages.
  let started = false;
  function startWhenHydrated() {
    if (document.documentElement.dataset.tdRootHydrated === "1") {
      if (started) return;
      started = true;
      start();
    } else {
      window.addEventListener("texasdefined:root-hydrated", startWhenHydrated, { once: true });
    }
  }

  if (document.readyState === "complete") startWhenHydrated();
  else window.addEventListener("load", startWhenHydrated, { once: true });
})();
