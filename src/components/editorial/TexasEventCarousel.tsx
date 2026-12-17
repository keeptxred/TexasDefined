import { eventSourceLinkLabel } from "@/data/events/ticket-provider";
import { useId, useRef, type KeyboardEvent } from "react";

import { EventTicketCta } from "@/components/events/EventTicketCta";
import type { TexasEventRecord } from "@/data/events/texas-event-record";
import type { ResolvedEventTicketCta } from "@/data/events/ticketing";
import { reviewedCalendarRailImage } from "@/lib/calendar-reviewed-rail-images";
import { recoverOrHideImage } from "@/lib/image-fallback";

import "./texas-event-carousel.css";

export type TexasEventCarouselItem = TexasEventRecord & {
  categoryLabel: string;
  dateLabel: string;
  locationLabel: string;
  guideLabel: string;
  statusLabel: string;
  lastVerifiedLabel: string;
  ticketCta: ResolvedEventTicketCta | null;
};

interface TexasEventCarouselProps {
  events: readonly TexasEventCarouselItem[];
  title?: string;
  eyebrow?: string;
  viewAllHref?: string;
  emptyMessage?: string;
}

export function TexasEventCarousel({ events, title = "Upcoming events", eyebrow = "On the calendar", viewAllHref = "/events", emptyMessage = "No source-verified upcoming events are available for this view yet." }: TexasEventCarouselProps) {
  const headingId = useId();
  const viewportRef = useRef<HTMLDivElement>(null);
  const calendarHref = viewAllHref.includes("#calendar")
    ? viewAllHref
    : `${viewAllHref.replace(/#.*$/, "")}#calendar`;
  const allEventsHref = viewAllHref.replace(/#calendar$/, "");
  const scroll = (direction: -1 | 1) => viewportRef.current?.scrollBy({ left: direction * Math.max(280, viewportRef.current.clientWidth * 0.9), behavior: "smooth" });
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      scroll(event.key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      viewport.scrollTo({ left: event.key === "Home" ? 0 : viewport.scrollWidth, behavior: "smooth" });
    }
  };

  return <section className="ec" aria-labelledby={headingId}>
    <div className="ec-h"><div><p className="eyebrow ec-e">{eyebrow}</p><h2 id={headingId} className="ec-t">{title}</h2></div><div className="ec-a"><a href={allEventsHref} className="ec-l">View all events</a><a href={calendarHref} className="ec-l">View Calendar</a>{events.length > 1 && <div className="ec-c" role="group" aria-label="Event carousel controls"><button type="button" onClick={() => scroll(-1)} className="ec-b" aria-label="Previous events">←</button><button type="button" onClick={() => scroll(1)} className="ec-b" aria-label="Next events">→</button></div>}</div></div>
    {events.length ? <div ref={viewportRef} className="ec-v" tabIndex={0} role="region" aria-roledescription="carousel" aria-label={`${title} carousel`} onKeyDown={onKeyDown}>
      {events.map((event, index) => {
        const localRailPhoto = event.image && reviewedCalendarRailImage(event.image.url, event.image.sourceUrl, event.image.licenseUrl);
        return <div key={event.id} className="ec-card" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${events.length}: ${event.title}`}>
        {event.image?.displayAllowed && <><img src={localRailPhoto?.src ?? event.image.url} srcSet={localRailPhoto?.srcSet} sizes={localRailPhoto?.sizes} width={localRailPhoto?.width} height={localRailPhoto?.height} alt={event.image.alt} className="ec-img" loading="lazy" decoding="async" onError={(imageEvent) => {
          const image = imageEvent.currentTarget;
          const credit = image.nextElementSibling as HTMLElement | null;
          if (localRailPhoto) image.removeAttribute("srcset");
          recoverOrHideImage(image, localRailPhoto ? {src: event.image!.url, alt: event.image!.alt} : undefined);
          if (credit && image.style.display === "none") credit.style.display = "none";
        }} /><p className="ec-cr">Photo: {normalizePhotoCredit(event.image.credit)} · <a href={event.image.sourceUrl} target="_blank" rel="noreferrer noopener">source ↗</a>{event.image.licenseName && <> · {event.image.licenseUrl ? <a href={event.image.licenseUrl} target="_blank" rel="noreferrer noopener">{event.image.licenseName}</a> : event.image.licenseName}</>}{localRailPhoto && <> · Resized WebP; displayed cropped.</>}</p></>}
        <div className="ec-body"><p className="eyebrow ec-e">{event.categoryLabel} · {event.dateLabel}</p><h3 className="ec-name"><a href={event.guidePath}>{event.title}</a></h3><p className="ec-loc">{event.locationLabel}</p>{event.statusLabel && <p className="ec-status">{event.statusLabel}</p>}<div className="ec-links"><a href={event.guidePath} className="ec-l">{event.guideLabel}</a><EventTicketCta cta={event.ticketCta} eventId={event.id} linkClassName="ec-l" wrapperClassName="ec-ticket" disclosureClassName="ec-ticket-disclosure" /><a href={event.officialEventUrl} target="_blank" rel="noreferrer noopener" className="ec-l">{eventSourceLinkLabel(event.id)}</a>{event.venuePath && <a href={event.venuePath} className="ec-l">Venue guide</a>}</div><p className="ec-note">Last verified {event.lastVerifiedLabel}. {isDiscoveredTicketProviderEvent(event.id) ? "Confirm event-day details with the organizer or venue before traveling." : "Confirm event-day details with the official source before traveling."}</p></div>
      </div>})}
    </div> : <p className="ec-empty">{emptyMessage}</p>}
  </section>;
}

/** Credits provided by photographers can already include the label. Render it only once. */
function normalizePhotoCredit(credit?: string) {
  return (credit ?? "licensed source").replace(/^(?:(?:photo|photograph|image)\s*:\s*)+/gi, "").trim() || "licensed source";
}
