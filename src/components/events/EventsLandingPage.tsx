import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import bluebonnets from "@/assets/bluebonnets.jpg";
import calendarBluebonnets640 from "@/assets/bluebonnets-calendar-v1-640.webp";
import calendarBluebonnets800 from "@/assets/bluebonnets-calendar-v2-800.webp";
import calendarBluebonnets960 from "@/assets/bluebonnets-calendar-v2-960.webp";
import calendarBluebonnets1280 from "@/assets/bluebonnets-calendar-v1-1280.webp";
import calendarBluebonnets1600 from "@/assets/bluebonnets-calendar-v1-1600.webp";
import { EventTicketCta } from "@/components/events/EventTicketCta";
import { lazy, Suspense, useEffect } from "react";
const CalendarBookingDiscovery = lazy(() => import("@/components/events/CalendarBookingDiscovery").then((m) => ({default:m.CalendarBookingDiscovery})));
import { Section, SectionHeader } from "@/components/editorial/SectionHeader";
import { TexasEventCarousel } from "@/components/editorial/TexasEventCarousel";
import { Container } from "@/components/layout/Container";
import type { ResolvedEventTicketCta } from "@/data/events/ticketing";
import type { TexasEvent } from "@/data/types";
import { countyGuidePath } from "@/data/discovery/canonical-links";

const routeDescription = "Rodeos, wildflower weekends, barbecue throwdowns, dance halls and county fairs — a curated calendar of what’s worth showing up for across Texas.";
// Generic ticket-provider text repeats the title/venue hundreds of times without
// providing an independent event description. Preserve real editorial summaries.
const isGenericTicketingEventSummary = (summary: string) => /Check Ticketmaster for current ticket availability and event details\.?$/i.test(summary.trim());
const EVENT_LABELS: Record<TexasEvent["category"], string> = { music: "Live Music", food: "Food & Drink", rodeo: "Rodeo", seasonal: "Seasonal", sport: "Sports", culture: "Arts & Culture" };

export type EventSearch = { featured: string; location: string; start: string; end: string; category: string; venue: string };
type CalendarView = {
  monthLabel: string; totalCount: number; occurrenceCount: number; dateSummary: string; resultsHeading: string; truncated: boolean; showClearDates: boolean;
  previousHref: string; todayHref: string; nextWeekHref: string; nextHref: string; clearDatesHref: string; nextEventHref: string;
  categories: TexasEvent["category"][]; cityOptions: string[]; countyOptions: Array<[string, string]>; venueOptions: Array<[string, string]>;
  calendarDays: Array<{ date: string; dayNumber: number; count: number; inMonth: boolean; selected: boolean; href: string; ariaLabel: string }>;
  ticketDiscovery: Array<{ id: string; title: string; city: string; venueName?: string; dateLabel: string; officialEventUrl: string; ticketCta: ResolvedEventTicketCta }>;
  results: Array<{ id: string; category: TexasEvent["category"]; guidePath: string; title: string; city: string; countyName?: string; venueName?: string; venuePath?: string; summary: string; officialEventUrl: string; dateLabel: string; additionalDates: string[]; additionalDateCount: number; lastVerifiedLabel: string; statusLabel: string; ticketCta: ResolvedEventTicketCta | null }>;
};
type DiscoveryLink = { href: string; title: string; description: string };
type MajorEventGuide = { slug: string; href: string; name: string; detail: string };
type Region = { id: string; name: string };
type FeaturedVenueGuide = { href: string; venueName: string } | null | undefined;
type CarouselEvents = Parameters<typeof TexasEventCarousel>[0]["events"];

export interface EventsLandingData {
  events: TexasEvent[]; regions: Region[]; majorEventGuides: MajorEventGuide[]; eventTimingLinks: DiscoveryLink[]; eventTopicLinks: DiscoveryLink[]; eventRegionLinks: DiscoveryLink[];
  featuredVenueGuide: FeaturedVenueGuide; featuredDateLabel: string; upcomingEventRecords: CarouselEvents; calendarView: CalendarView;
}

export function EventsLandingPage({ data, search, breadcrumb }: { data: EventsLandingData; search: EventSearch; breadcrumb: ReactNode }) {
  useEffect(() => {
    document.documentElement.dataset.tdEventsLandingHydrated = "1";
    window.dispatchEvent(new Event("texasdefined:events-landing-hydrated"));
    return () => { delete document.documentElement.dataset.tdEventsLandingHydrated; };
  }, []);
  const { events, regions, majorEventGuides, eventTimingLinks, eventTopicLinks, eventRegionLinks, featuredVenueGuide, featuredDateLabel, upcomingEventRecords, calendarView } = data;
  const regionName = (id: string) => regions.find((item) => item.id === id)?.name;
  const featured = events[0];
  const featuredBaseSlug = featured?.slug.replace(/-\d{4}-\d{2}-\d{2}$/, "");
  const featuredCanonicalSlug = featuredBaseSlug?.startsWith("houston-livestock-")
    ? "houston-livestock-show-rodeo"
    : featuredBaseSlug === "wurstfest-new-braunfels" ? "wurstfest" : featuredBaseSlug;
  const featuredGuide = majorEventGuides.find(({ slug }) => slug === featuredCanonicalSlug);
  const bryanContrast = search.location === "county:brazos";
  return <>
    <section className={bryanContrast ? "ev-hero ev-hero-brazos-contrast" : "ev-hero"}>
      <img src={calendarBluebonnets1600} srcSet={`${calendarBluebonnets640} 640w, ${calendarBluebonnets800} 800w, ${calendarBluebonnets960} 960w, ${calendarBluebonnets1280} 1280w, ${calendarBluebonnets1600} 1600w`} sizes="100vw" alt="Bluebonnets running to a fence line in a Texas spring field" width={1600} height={1067} fetchPriority="high" decoding="async" className="ev-hero-img" onError={(event) => { const img=event.currentTarget; if (img.getAttribute("src") !== bluebonnets) { img.removeAttribute("srcset"); img.src=bluebonnets; } }} />
      <div className="ev-hero-shade" />
      <Container className="ev-hero-inner">
        <div className={bryanContrast ? "ev-brazos-readable" : "contents"}>
        {breadcrumb}
        <p className="eyebrow ev-kicker">The Texas Calendar</p>
        <h1 className="ev-h1">What’s happening across Texas</h1>
        <p className="ev-intro">{routeDescription}</p>
        {featured && <div id={featured.id} className="ev-feature"><p className="eyebrow ev-feature-k">Featured event · {EVENT_LABELS[featured.category]}</p><h2>{featured.name}</h2><p className="ev-feature-copy">{featured.blurb}</p><p className="ev-feature-meta">{featuredDateLabel} · {featured.city}{regionName(featured.region) ? ` · ${regionName(featured.region)}` : ""}</p>{featuredVenueGuide && <p className="ev-venue">Venue: <a href={featuredVenueGuide.href}>{featuredVenueGuide.venueName} guide →</a></p>}<div className="ev-hero-links">{featuredGuide && <a href={featuredGuide.href} className="eyebrow ev-hero-link">Texas Defined event guide →</a>}{featured.officialUrl && <a href={featured.officialUrl} target="_blank" rel="noreferrer noopener" className="eyebrow ev-hero-link">Event details ↗</a>}{featuredVenueGuide && <a href={featuredVenueGuide.href} className="eyebrow ev-hero-link">Plan the venue →</a>}</div></div>}
        </div>
      </Container>
    </section>

    <Container className={bryanContrast ? "ev-brazos-carousel" : undefined}><TexasEventCarousel events={upcomingEventRecords} title="Upcoming events across Texas" eyebrow="Verified statewide calendar" viewAllHref="/events#calendar" /></Container>

    <Section><Container><SectionHeader eyebrow="Browse the calendar" title="Find something worth the trip" description="Choose a month or day, then narrow by location, event type or venue. Every filtered view has a shareable URL." /><GlobalEventCalendar calendarView={calendarView} regions={regions} search={search} /></Container></Section>

    <section className="ev-section ev-surface" aria-labelledby="texas-calendar-method">
      <Container><div className="ev-split">
        <div><p className="eyebrow ev-e">How to use the calendar</p><h2 id="texas-calendar-method" className="ev-title">Find Texas events by date, place and source</h2><p className="ev-copy">A statewide planning directory, not an exhaustive list or a guarantee of admission.</p></div>
        <div>
          <h3 className="font-display text-xl">What is happening this weekend?</h3>
          <p className="mt-2 mb-5 text-sm leading-7">Use the <a href="/events/this-weekend" className="underline">Texas weekend guide</a> for a Friday–Sunday selection of source-reviewed permanent event guides, or choose Next 7 days in the calendar above for a rolling seven-day view. Narrow by city, county or venue before planning a long drive.</p>
          <h3 className="font-display text-xl">How are event dates checked?</h3>
          <p className="mt-2 mb-5 text-sm leading-7">The calendar combines reviewed organizer records, qualifying ticket-provider listings and <a href="https://tpwd.texas.gov/calendar" target="_blank" rel="noopener noreferrer" className="underline">Texas Parks and Wildlife programs</a>. Each listed occurrence has its own official event link and last-verification date. Repeated park programs may be grouped; select an individual day to see sessions. Organizer changes can occur between checks. Confirm dates, location and registration with the source before travel.</p>
          <h3 className="font-display text-xl">Does a ticket link mean a seat is available?</h3>
          <p className="mt-2 text-sm leading-7">No. The ticket filter finds qualifying admission links, not a real-time seat inventory. Changed or cancelled events and ancillary-only products are excluded from primary admission offers. A free community event or park program may still require registration or an entry permit. See our <a href="/editorial-policy" className="underline">editorial policy</a> and <a href="/corrections-policy" className="underline">corrections policy</a> for source and correction practices.</p>
        </div>
      </div></Container>
    </section>
    <div role="group" data-stay-nearby-slot aria-label="Places to stay near Texas events" />
    <Suspense fallback={null}><CalendarBookingDiscovery city={search.location?.startsWith("city:") ? search.location.slice(5) : undefined} christmas={search.start?.startsWith("12-", 5) || search.end?.startsWith("12-", 5)} /></Suspense>

    <section className="ev-section"><Container><div className="ev-split"><div>
      <p className="eyebrow ev-e">For Chambers and festival organizers</p>
      <h2 className="ev-title">Keep your town's events on the Texas calendar</h2>
    </div><div>
      <p>Have an annual festival, holiday parade, county fair or community celebration that deserves statewide visibility? Chambers of Commerce, visitor bureaus and event organizers can send official schedules and updates to TexasDefined's editorial desk.</p>
      <p>Please include the event name, county, exact confirmed dates, venue, organizer website and a correction contact. Press releases, public calendar feeds and media kits are welcome; include explicit image-use and credit terms if you provide photographs. We verify details and link readers to the event organizer. Sending information does not guarantee publication or a link exchange.</p>
      <p><a href="mailto:admin@texasdefined.com?subject=TexasDefined%20community%20event%20announcement">Email community event announcements to TexasDefined</a></p>
    </div></div></Container></section>

    <section className="ev-section ev-surface"><Container><div className="ev-split"><div><p className="eyebrow ev-e">Understand the tradition</p><h2 className="ev-title">The culture behind the calendar</h2></div><div className="ev-grid4">
      <EditorialLink href="/texas-state-fair" title="State Fair of Texas" text="Dates, Fair Park, Big Tex, food, rides and practical planning for the Dallas fair." />
      <EditorialLink href="/texas-dance-halls-honky-tonks" title="Dance halls & honky-tonks" text="Two-step culture, Western swing, historic community halls and how to plan a live-music weekend." />
      <EditorialLink href="/texas-homecoming-mums" title="Texas homecoming mums" text="How a school flower became an oversized wearable tradition tied to football, clubs and homecoming week." />
      <EditorialLink href="/german-czech-texas-towns" title="German & Czech Texas heritage" text="Connect festivals and music to the towns, churches, bakeries and halls that preserve the deeper history." />
      <EditorialLink href="/event/heritage-syrup-festival" title="Heritage Syrup Festival · Henderson" text="Explore the ribbon-cane syrup demonstrations, Depot Museum history and archived 37th annual festival while awaiting new organizer-confirmed dates." />
    </div></div></Container></section>

    <DiscoverySection eyebrow="Plan by time" title="What’s happening when" description="Explore upcoming weekends, seasonal celebrations and annual favorites—with dates and organizer details to check before you go." links={eventTimingLinks} />
    <DiscoverySection eyebrow="Browse evergreen guides" title="Texas events by type" description="Find festivals, fairs, concerts and seasonal outings, then open a visitor guide for directions, dates and nearby ideas." links={eventTopicLinks} />
    <DiscoverySection eyebrow="Explore state-park activities" title="Ranger programs, nature walks and night skies" description="Our calendar includes qualifying TPWD activities at matched Texas state parks. For schedules, fees, accessibility and registration, always check the official program page. No TPWD descriptions or images are republished." links={[
      { href: "https://tpwd.texas.gov/calendar/hiking", title: "Guided hikes & nature walks", description: "Check upcoming outdoor walks directly with Texas Parks and Wildlife." },
      { href: "https://tpwd.texas.gov/calendar/stargazing", title: "Stargazing & night skies", description: "Look for telescope sessions, sky tours and park astronomy programs." },
      { href: "https://tpwd.texas.gov/calendar/birding", title: "Birding & wildlife walks", description: "Explore bird walks and wildlife watching at Texas state parks." },
    ]} />
    <DiscoverySection eyebrow="Plan by geography" title="Texas events by region" description="Compare event weekends within one part of the state before committing to long drives between cities." links={eventRegionLinks} surface />

    <section className="ev-section"><Container><div className="ev-split"><div><p className="eyebrow ev-e">Plan the anchor event</p><h2 className="ev-title">Major Texas event guides</h2><p className="ev-copy">Confirmed or clearly labeled projected dates, official sources and practical trip-planning context for events large enough to shape a Texas weekend.</p></div><div className="ev-grid4">{majorEventGuides.map(({ slug, href, name, detail }) => href === `/event/${slug}` ? <Link key={`${slug}:${href}`} to="/event/$slug" params={{ slug }} className="ev-card"><strong>{name}</strong><span className="ev-card-copy">{detail}</span><span className="ev-card-go">Plan the event →</span></Link> : <a key={`${slug}:${href}`} href={href} className="ev-card"><strong>{name}</strong><span className="ev-card-copy">{detail}</span><span className="ev-card-go">Plan the event →</span></a>)}</div></div></Container></section>

  </>;
}

// Keep shareable filter URLs, but do not publish an unbounded crawlable link graph
// for every day × venue × month combination. Filters still work by keyboard and click.
function CalendarNavigationButton({ href, className, children, ariaLabel, current }: { href: string; className: string; children: ReactNode; ariaLabel?: string; current?: boolean }) {
  return <button type="button" className={className} aria-label={ariaLabel} aria-current={current ? "date" : undefined} onClick={() => window.location.assign(href)}>{children}</button>;
}

function GlobalEventCalendar({ calendarView, regions, search }: { calendarView: CalendarView; regions: Region[]; search: EventSearch }) {
  return <div id="calendar" className="ev-cal">
    <form action="/events" className="ev-filter">
      {search.start && <input type="hidden" name="start" value={search.start} />}{search.end && <input type="hidden" name="end" value={search.end} />}
      <label><span className="eyebrow ev-label">Location</span><select name="location" defaultValue={search.location} className="ev-select"><option value="">All Texas</option><optgroup label="Regions">{regions.map((region) => <option key={region.id} value={`region:${region.id}`}>{region.name}</option>)}</optgroup><optgroup label="Cities">{calendarView.cityOptions.map((city) => <option key={city} value={`city:${city}`}>{city}</option>)}</optgroup>{calendarView.countyOptions.length ? <optgroup label="Counties">{calendarView.countyOptions.map(([slug, name]) => <option key={slug} value={`county:${slug}`}>{name}</option>)}</optgroup> : null}</select></label>
      <label><span className="eyebrow ev-label">Event type</span><select name="category" defaultValue={search.category} className="ev-select"><option value="">All event types</option><option value="guides">Events with planning guides</option><option value="tickets">Events with ticket links</option><option value="tpwd">State Parks &amp; TPWD Activities</option>{calendarView.categories.map((category) => <option key={category} value={category}>{EVENT_LABELS[category]}</option>)}</select></label>
      <label><span className="eyebrow ev-label">Venue</span><select name="venue" defaultValue={search.venue} className="ev-select"><option value="">All venues</option>{calendarView.venueOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      <div className="ev-filter-actions"><button type="submit" className="eyebrow ev-filter-action">Apply filters →</button>{(search.location || search.category || search.venue || search.start || search.end) && <a href="/events#calendar" className="eyebrow ev-filter-action ev-filter-clear">Clear all</a>}</div>
    </form>
    <div className="ev-cal-layout"><div>
      <div className="ev-cal-head"><div><p className="eyebrow ev-e">Interactive calendar</p><h2 className="ev-cal-month">{calendarView.monthLabel}</h2></div><div className="ev-cal-nav"><CalendarNavigationButton href={calendarView.previousHref} className="ev-nav">← Previous</CalendarNavigationButton><CalendarNavigationButton href={calendarView.todayHref} className="ev-nav">Today</CalendarNavigationButton><CalendarNavigationButton href={calendarView.nextWeekHref} className="ev-nav">Next 7 days</CalendarNavigationButton><CalendarNavigationButton href={calendarView.nextHref} className="ev-nav">Next →</CalendarNavigationButton></div></div>
      <div className="ev-weekdays">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day} className="ev-weekday">{day}</span>)}</div>
      <div className="ev-days">{calendarView.calendarDays.map((day) => <CalendarNavigationButton key={day.date} href={day.href} current={day.selected} ariaLabel={day.ariaLabel} className={`ev-day${day.inMonth ? "" : " ev-day-dim"}${day.selected ? " ev-day-selected" : ""}`}><span className="ev-day-num">{day.dayNumber}</span>{day.count > 0 && <>{" "}<span className="ev-day-count">{day.count} {day.count === 1 ? "event" : "events"}</span></>}</CalendarNavigationButton>)}</div>
      <div className="ev-cal-tools">{calendarView.showClearDates && <CalendarNavigationButton href={calendarView.clearDatesHref} className="ev-link ev-button-link">Clear dates</CalendarNavigationButton>}{calendarView.nextEventHref && <CalendarNavigationButton href={calendarView.nextEventHref} className="ev-link ev-button-link">Jump to next event →</CalendarNavigationButton>}</div>
    </div><aside className="ev-status"><p className="eyebrow ev-e">Calendar status</p><p className="ev-status-count">{calendarView.totalCount.toLocaleString("en-US")} {calendarView.totalCount === 1 ? "event" : "events"}</p><p className="ev-status-copy">{calendarView.dateSummary}</p>{calendarView.occurrenceCount > calendarView.totalCount && <p className="ev-status-small">{calendarView.occurrenceCount.toLocaleString("en-US")} individual scheduled dates, with recurring TPWD programs grouped together.</p>}{calendarView.truncated && <p className="ev-status-small">Showing the first {calendarView.results.length}; narrow the date or filters for a shorter list.</p>}</aside></div>
    {calendarView.ticketDiscovery.length > 0 && <section className="ev-results" aria-labelledby="calendar-ticket-discovery-heading" data-calendar-ticket-discovery="true">
      <div className="ev-results-head"><div><p className="eyebrow ev-e">More events matching your filters</p><h2 id="calendar-ticket-discovery-heading" className="ev-cal-month">Upcoming events with ticket links</h2></div></div>
      <p className="ev-result-copy">These events appear later in the current calendar selection. Check the provider for current availability, prices and terms; a ticket link does not guarantee admission. To browse more, select Events with ticket links in the event type filter above.</p>
      <ul className="ev-ticket-discovery-list">{calendarView.ticketDiscovery.map((event) => <li key={event.id}><article className="ev-result"><p className="eyebrow ev-e">{event.dateLabel}</p><h3 className="ev-result-title">{event.title}</h3><p className="ev-result-meta">{event.city}{event.venueName ? ` · ${event.venueName}` : ""}</p><div className="ev-result-links"><EventTicketCta cta={event.ticketCta} eventId={event.id} linkClassName="ev-link" wrapperClassName="ev-ticket" disclosureClassName="ev-ticket-disclosure" /><a href={event.officialEventUrl} target="_blank" rel="noreferrer noopener" className="ev-link">Official event site ↗</a></div></article></li>)}</ul>
    </section>}
    <div id="calendar-results" className="ev-results"><div className="ev-results-head"><div><p className="eyebrow ev-e">Results</p><h2 className="ev-cal-month">{calendarView.resultsHeading}</h2></div><p className="ev-results-count" role="status" aria-live="polite">Showing {calendarView.results.length} of {calendarView.totalCount}</p></div>{calendarView.results.length ? <ul className="ev-results-list">{calendarView.results.map((event) => <li key={event.id} id={`calendar-event-${event.id}`}><article className="ev-result"><p className="eyebrow ev-e">{EVENT_LABELS[event.category]} · {event.dateLabel}</p><h3 className="ev-result-title">{event.guidePath?.startsWith("/events?") ? <CalendarNavigationButton href={event.guidePath} className="ev-button-link ev-event-title-button">{event.title}</CalendarNavigationButton> : <a href={event.guidePath || "/events"}>{event.title}</a>}</h3><p className="ev-result-meta">{event.city}{event.countyName ? ` · ${event.countyName}` : ""}{event.venueName ? ` · ${event.venueName}` : ""}</p>{event.additionalDates.length > 0 && <p className="ev-result-note">Also scheduled: {event.additionalDates.join(", ")}{event.additionalDateCount > event.additionalDates.length ? ` and ${event.additionalDateCount - event.additionalDates.length} more date(s)` : ""}. Select a date in the calendar for individual sessions.</p>}{!isGenericTicketingEventSummary(event.summary) && <p className="ev-result-copy">{event.summary}</p>}{event.statusLabel && <p className="ev-result-note"><strong>Event status: {event.statusLabel}.</strong> Check the organizer for updated dates and ticketing; this calendar does not present old purchase links for changed events.</p>}<div className="ev-result-links">{event.guidePath?.startsWith("/events?") ? <CalendarNavigationButton href={event.guidePath} className="ev-link ev-button-link">View date</CalendarNavigationButton> : <a href={event.guidePath || "/events"} className="ev-link">Event guide</a>}<EventTicketCta cta={event.ticketCta} eventId={event.id} linkClassName="ev-link" wrapperClassName="ev-ticket" disclosureClassName="ev-ticket-disclosure" /><a href={event.officialEventUrl} target="_blank" rel="noreferrer noopener" className="ev-link">Official event site ↗</a>{event.venuePath && <a href={event.venuePath} className="ev-link">Venue guide</a>}{countyGuidePath(event.countyName) && <a href={countyGuidePath(event.countyName)!} className="ev-link">Explore {event.countyName} →</a>}</div><p className="ev-result-note">Last verified {event.lastVerifiedLabel}. Confirm event-day details with the official source before traveling.</p></article></li>)}</ul> : <p className="ev-empty">No source-qualified events match this view. Try another date, location, type or venue.</p>}</div>
  </div>;
}

function EditorialLink({ href, title, text }: { href: string; title: string; text: string }) { return <a href={href} className="ev-card ev-card-large"><strong>{title}</strong><span className="ev-card-copy">{text}</span><span className="ev-card-go">Read the guide →</span></a>; }
function DiscoverySection({ eyebrow, title, description, links, surface = false }: { eyebrow: string; title: string; description: string; links: DiscoveryLink[]; surface?: boolean }) { return <section className={`ev-section${surface ? " ev-surface" : ""}`}><Container><div className="ev-split"><div><p className="eyebrow ev-e">{eyebrow}</p><h2 className="ev-title">{title}</h2><p className="ev-copy">{description}</p></div><div className="ev-grid3">{links.map((item) => <a key={item.href} href={item.href} className="ev-card"><strong>{item.title}</strong><span className="ev-card-copy">{item.description}</span><span className="ev-card-go">Explore →</span></a>)}</div></div></Container></section>; }
