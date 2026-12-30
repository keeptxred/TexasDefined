// Deterministic, offline childList/RAF harness. Runs the actual production bootstraps.
// This models only their DOM operations; no browser, partner requests, real clicks, or telemetry writes.
import assert from "node:assert/strict";
import vm from "node:vm";

function fixture(expediaSource, affiliateSource, initialPath, registry, options = {}) {
  const frames = [], observers = [], emitted = [], fetches = [], listeners = new Map();
  const dataKey = (name) => name.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  let createdChoices = 0;
  function touch(target) {
    for (const observer of observers) if (observer.root?.contains(target)) observer.pending = true;
  }
  class Node {
    constructor(tag = "#text", value = "") {
      this.tagName = tag.toUpperCase(); this.parentElement = null; this.children = [];
      this.dataset = {}; this.attrs = {}; this.id = ""; this.className = ""; this.value = value;
      this.classList = {
        contains: (c) => this.className.split(/\s+/).includes(c),
        add: (c) => { if (!this.classList.contains(c)) this.className += " " + c; },
      };
    }
    get parentNode() { return this.parentElement; }
    get firstElementChild() { return this.children.find((n) => n.tagName !== "#TEXT") || null; }
    get lastElementChild() { return this.children.filter((n) => n.tagName !== "#TEXT").at(-1) || null; }
    get nextElementSibling() {
      const items = this.parentElement?.children || [];
      return items.slice(items.indexOf(this) + 1).find((n) => n.tagName !== "#TEXT") || null;
    }
    get previousElementSibling() {
      const items = this.parentElement?.children || [];
      return items.slice(0, items.indexOf(this)).filter((n) => n.tagName !== "#TEXT").at(-1) || null;
    }
    get textContent() { return this.value + this.children.map((n) => n.textContent).join(""); }
    set textContent(value) {
      // A real DOM textContent write replaces children, even when text is unchanged.
      const changed = this.children.length || this.value || String(value);
      for (const child of this.children) child.parentElement = null;
      this.children = []; this.value = String(value);
      if (changed) touch(this);
    }
    contains(node) { return node != null && (node === this || this.children.some((n) => n.contains(node))); }
    remove() {
      if (!this.parentElement) return;
      const parent = this.parentElement;
      parent.children.splice(parent.children.indexOf(this), 1);
      this.parentElement = null; touch(parent);
    }
    insertBefore(node, before) {
      if (node === before) return node;
      node.remove();
      const index = before == null ? this.children.length : this.children.indexOf(before);
      assert.ok(index >= 0, "insertBefore anchor belongs to parent");
      this.children.splice(index, 0, node); node.parentElement = this; touch(this);
      if (node.id === "td-stay-affiliate-options") createdChoices++;
      return node;
    }
    appendChild(node) { return this.insertBefore(node, null); }
    prepend(node) { return this.insertBefore(node, this.children[0] || null); }
    append(...nodes) { for (const node of nodes) this.appendChild(typeof node === "string" ? new Node("#text", node) : node); }
    replaceChildren(...nodes) { for (const n of [...this.children]) n.remove(); this.append(...nodes); }
    addEventListener() {} // No user click or provider activation is performed.
    setAttribute(name, value) {
      if (name.startsWith("data-")) this.dataset[dataKey(name)] = String(value);
      else if (name === "id") this.id = String(value);
      else if (name === "class") this.className = String(value);
      else this.attrs[name] = String(value);
    }
    getAttribute(name) {
      if (name.startsWith("data-")) return this.dataset[dataKey(name)] ?? null;
      if (name === "id") return this.id || null;
      if (name === "class") return this.className || null;
      return this.attrs[name] ?? (name === "href" ? this.href : null) ?? null;
    }
    matches(selector) {
      let t = selector.trim();
      const checks = [];
      t = t.replace(/\[([\w-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]\s]+)))?(?:\s+(i))?\]/g, (_, name, a, b, c, insensitive) => {
        const expected = a ?? b ?? c;
        const actual = this.getAttribute(name);
        checks.push(actual != null && (expected === undefined || (insensitive ? String(actual).toLowerCase() === expected.toLowerCase() : actual === expected)));
        return "";
      });
      t = t.replace(/#([\w-]+)/g, (_, id) => { checks.push(this.id === id); return ""; });
      t = t.replace(/\.([\w-]+)/g, (_, cls) => { checks.push(this.classList.contains(cls)); return ""; });
      if (t) checks.push(this.tagName === t.toUpperCase());
      return checks.every(Boolean);
    }
    descendants() { return this.children.flatMap((n) => [n, ...n.descendants()]); }
    querySelectorAll(selector) {
      const out = [];
      for (let part of selector.split(",")) {
        part = part.trim();
        if (part.startsWith(":scope > ")) {
          out.push(...this.children.filter((n) => n.matches(part.slice(9).trim())));
          continue;
        }
        // All exercised production selectors are single-node selectors except :scope.
        out.push(...this.descendants().filter((n) => n.matches(part)));
      }
      return [...new Set(out)];
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  }
  const html = new Node("html"), head = new Node("head"), body = new Node("body"), main = new Node("main");
  main.id = "main"; html.append(head, body); body.appendChild(main);
  const slot = new Node("div"); slot.setAttribute("data-stay-nearby-slot", ""); main.appendChild(slot);
  const camping = new Node("div"); camping.setAttribute("data-td-camping-guide-hydrated", "1"); main.appendChild(camping);
  Object.assign(html.dataset, { tdRootHydrated: "1", tdMetroDayTripsHydrated: "1", tdMcAllenDayTripsHydrated: "1", tdFootballCountyHydrated: "1" });
  const canonical = new Node("link"); canonical.setAttribute("rel", "canonical"); head.appendChild(canonical);
  const origin = "https://texasdefined.com";
  const robots = new Node("meta"); robots.setAttribute("name", "robots"); robots.setAttribute("content", "index, follow"); head.appendChild(robots);
  const document = {
    documentElement: html, head, body, readyState: "complete",
    createElement: (tag) => new Node(tag),
    getElementById: (id) => html.descendants().find((n) => n.id === id) || null,
    querySelector: (selector) => html.querySelector(selector),
    querySelectorAll: (selector) => html.querySelectorAll(selector),
    addEventListener() {},
  };
  const window = {
    location: { origin, pathname: initialPath }, dataLayer: [],
    requestAnimationFrame: (fn) => frames.push(fn),
    addEventListener: (name, fn) => { const group = listeners.get(name) || []; group.push(fn); listeners.set(name, group); },
    dispatchEvent: (e) => { emitted.push(e.detail); for (const fn of listeners.get(e.type) || []) fn(e); },
  };
  const history = {
    pushState(_state, _title, path) {
      window.location.pathname = new URL(path, origin).pathname;
      canonical.setAttribute("href", origin + window.location.pathname);
    },
    replaceState(state, title, path) { this.pushState(state, title, path); },
  };
  canonical.setAttribute("href", origin + initialPath);
  const sandbox = {
    document, window, history, URL, console,
    MutationObserver: class {
      constructor(fn) { this.fn = fn; this.pending = false; observers.push(this); }
      observe(root) { this.root = root; }
      disconnect() { this.root = null; this.pending = false; }
    },
    CustomEvent: class { constructor(type, opts) { this.type = type; this.detail = opts?.detail; } },
    fetch: async (path) => {
      fetches.push(path);
      assert.ok(options.allowRegistry && ["/stay-nearby-hotels.json", "/stay-nearby-destination-hotels.json"].includes(path), "no external network or unapproved fetch");
      return { ok: true, json: async () => path === "/stay-nearby-hotels.json" ? registry : { properties: [] } };
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(expediaSource, sandbox);
  vm.runInContext(affiliateSource, sandbox);
  function drain(max = 12) {
    for (let frame = 0; frame < max; frame++) {
      for (const observer of observers) if (observer.pending) { observer.pending = false; observer.fn(); }
      if (!frames.length) return true;
      for (const fn of frames.splice(0)) fn();
    }
    return !frames.length && !observers.some((o) => o.pending);
  }
  return {
    window, document, slot, main, head, robots, canonical, history, drain, emitted, fetches,
    make: (tag) => new Node(tag), createdChoices: () => createdChoices,
    surface: () => document.getElementById("expedia-travel-surface"),
    choice: () => document.getElementById("td-stay-affiliate-options"),
    assertNoConversions() {
      assert.equal(window.dataLayer.filter((x) => x.event !== "affiliate_surface_impression").length, 0);
      assert.equal(emitted.filter((x) => x && x.event !== "affiliate_surface_impression").length, 0);
    },
  };
}

export async function runStayAffiliateRouteOwnershipTests(expedia, affiliate, registry) {
  const mcallen = "/explore/near/mcallen/day-trips", waco = "/explore/near/waco/day-trips";
  const dallas = "/explore/near/dallas/day-trips";
  const f = fixture(expedia, affiliate, mcallen, registry);
  assert.ok(f.drain(), "McAllen nested booking choices must reach a childList/RAF fixed point");
  const choice = f.choice(), surface = f.surface(), created = f.createdChoices();
  assert.ok(choice && surface, "eligible existing McAllen surface and panel must remain available");
  assert.equal(choice.parentElement, surface.querySelector(":scope > .mx-auto"));
  assert.equal(choice.parentElement.lastElementChild, choice);
  assert.equal(f.document.querySelectorAll("#td-stay-affiliate-options").length, 1);
  const originalLink = choice.querySelector("a");
  assert.match(originalLink.href, /sid=td_explore_near_mcallen_day_trips(?:&|$)/);
  assert.match(new URL(originalLink.href).searchParams.get("url"), /hotels-mcallen/);
  assert.equal(originalLink.rel, "sponsored nofollow noopener noreferrer");
  const originalSearch = surface.querySelector("button");
  const originalWidget = surface.querySelector(".td-stay-widget-host");
  assert.equal(originalWidget.hidden, true, "widget still requires user intent");
  // External DOM change and explicit bridge must reuse the exact node/listeners.
  f.main.appendChild(f.make("p"));
  f.window.TexasDefinedStayAffiliateOptions.sync();
  assert.ok(f.drain());
  assert.equal(f.choice(), choice);
  assert.equal(f.surface(), surface);
  assert.equal(f.createdChoices(), created);
  assert.equal(f.surface().querySelector("button"), originalSearch);
  assert.equal(f.surface().querySelector(".td-stay-widget-host"), originalWidget);

  f.history.pushState({}, "", waco);
  assert.ok(f.drain(), "McAllen -> Waco SPA navigation must quiesce");
  assert.notEqual(f.surface(), surface, "new route must own a new Expedia surface");
  assert.notEqual(f.choice(), choice);
  assert.equal(f.choice().parentElement, f.surface());
  assert.match(f.choice().textContent, /Turn a Waco-area outing into a weekend/);
  assert.doesNotMatch(f.choice().textContent, /McAllen-area hotels|South Padre Island/);
  assert.match(f.choice().querySelector("a").href, /sid=td_explore_near_waco_day_trips(?:&|$)/);
  const wacoChoice = f.choice(), wacoSurface = f.surface();
  f.history.replaceState({}, "", waco + "/?example=1");
  assert.ok(f.drain(), "same canonical path and query changes must remain idempotent");
  assert.equal(f.choice(), wacoChoice);
  assert.equal(f.surface(), wacoSurface);
  assert.equal(f.document.querySelectorAll("#td-stay-affiliate-options").length, 1);
  assert.equal(f.fetches.length, 0);
  f.assertNoConversions();

  // A same-mode generic transition must refresh route-specific text and SIDs even
  // when the previous choice did not use McAllen's nested parent.
  const g = fixture(expedia, affiliate, dallas, registry);
  assert.ok(g.drain()); const oldDallasChoice = g.choice();
  assert.match(oldDallasChoice.querySelector("a").href, /sid=td_explore_near_dallas_day_trips(?:&|$)/);
  g.history.pushState({}, "", waco); assert.ok(g.drain());
  assert.notEqual(g.choice(), oldDallasChoice);
  assert.match(g.choice().textContent, /Turn a Waco-area outing into a weekend/);
  assert.match(g.choice().querySelector("a").href, /sid=td_explore_near_waco_day_trips(?:&|$)/);

  // Existing camping consolidation previously rewrote identical textContent
  // each callback; preserve the actual original deferred search after settling.
  const c = fixture(expedia, affiliate, "/best-places-to-go-camping-in-texas", registry);
  assert.ok(c.drain(), "camping consolidation must reach a childList/RAF fixed point");
  const cChoice = c.choice(), cSurface = c.surface();
  const button = cChoice.querySelector('button[data-expedia-stays-search="true"]');
  const widget = cChoice.querySelector(".td-stay-widget-host");
  assert.ok(button && widget && widget.hidden);
  assert.match(cChoice.textContent, /RV rentals and nearby stays/);
  c.window.TexasDefinedStayAffiliateOptions.sync(); assert.ok(c.drain());
  assert.equal(c.choice(), cChoice);
  assert.equal(c.surface(), cSurface);
  assert.equal(c.choice().querySelector('button[data-expedia-stays-search="true"]'), button);
  assert.equal(c.choice().querySelector(".td-stay-widget-host"), widget);
  assert.equal(c.fetches.length, 0);
  c.assertNoConversions();

  // Existing Expedia route and indexability decisions remain decisive.
  for (const [path, policy] of [[waco, "noindex"], [waco, "canonical"], ["/destination/davis-hill-state-park", "ineligible"]]) {
    const n = fixture(expedia, affiliate, dallas, registry);
    assert.ok(n.drain());
    n.history.pushState({}, "", path);
    if (policy === "noindex") n.robots.setAttribute("content", "noindex, follow");
    if (policy === "canonical") n.canonical.setAttribute("href", "https://texasdefined.com/different");
    assert.ok(n.drain());
    assert.equal(n.surface(), null);
    assert.equal(n.choice(), null);
    n.assertNoConversions();
  }

  // Owner-referral eligibility is unchanged; no recreation on the same route.
  const o = fixture(expedia, affiliate, "/real-estate", registry);
  assert.ok(o.drain()); const owner = o.document.getElementById("td-vrbo-owner-referral");
  assert.ok(owner); assert.match(owner.querySelector("a").href, /sid=td_real_estate(?:&|$)/);
  o.window.TexasDefinedStayAffiliateOptions.sync(); assert.ok(o.drain());
  assert.equal(o.document.getElementById("td-vrbo-owner-referral"), owner);
  const section = o.make("script"); section.setAttribute("type", "application/ld+json");
  section.textContent = JSON.stringify({ articleSection: "real estate" }); o.head.appendChild(section);
  o.history.pushState({}, "", "/article/texas-home-property"); assert.ok(o.drain());
  const secondOwner = o.document.getElementById("td-vrbo-owner-referral");
  assert.ok(secondOwner && secondOwner !== owner, "another already eligible owner route needs its own SID");
  assert.match(secondOwner.querySelector("a").href, /sid=td_article_texas_home_property(?:&|$)/);
  section.remove();
  o.history.pushState({}, "", dallas); assert.ok(o.drain());
  assert.equal(o.document.getElementById("td-vrbo-owner-referral"), null);
  o.assertNoConversions();

  // Use actual governed offline registry data, not a live vendor request.
  const a = fixture(expedia, affiliate, dallas, registry, { allowRegistry: true });
  assert.ok(a.drain());
  const context = { kind: "venue", key: "globe-life-field" };
  assert.ok((await a.window.TexasDefinedStayNearby.select(context)).length > 0, "existing exact approved registry fixture must have a real choice");
  const pending = a.window.TexasDefinedStayNearby.mount(context, a.slot);
  a.history.pushState({}, "", waco);
  assert.equal(await pending, false, "an explicit pending old-route mount must not write after a route change");
  assert.ok(a.drain());
  assert.match(a.choice().textContent, /Waco-area outing/);
  assert.deepEqual(a.fetches, ["/stay-nearby-hotels.json", "/stay-nearby-destination-hotels.json"]);
  a.assertNoConversions();
}
