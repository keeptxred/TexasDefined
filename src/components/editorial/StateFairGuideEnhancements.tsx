import { Link } from "@tanstack/react-router";
import { useEffect } from "react";

import { Container } from "@/components/layout/Container";
import { editorialImageSrc } from "@/lib/editorial-image-delivery";
import { buildViatorAffiliateUrl } from "@/lib/viator-affiliate";
import { verifiedViatorMarketUrl } from "@/data/viator-destination-links";

type FairPhoto = {
  file: string;
  alt: string;
  caption: string;
  imageUrl?: string;
};

const commonsSource = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`;

const commonsImage = (file: string, width = 1200) =>
  editorialImageSrc(
    `https://commons.wikimedia.org/wiki/Special:Redirect/file/${encodeURIComponent(file)}?width=${width}`,
  );

const featuredPhotos: FairPhoto[] = [
  {
    file: "State Fair of Texas September 2019 15 (Big Tex).jpg",
    alt: "Big Tex at the State Fair of Texas in Dallas",
    caption: "Big Tex",
  },
  {
    file: "State Fair of Texas September 2019 19 (Midway).jpg",
    alt: "The Midway at the State Fair of Texas",
    caption: "The Midway",
  },
  {
    file: "State Fair of Texas September 2019 25 (Hall of State).jpg",
    alt: "Hall of State at Fair Park during the State Fair of Texas",
    caption: "Hall of State",
  },
  {
    file: "State Fair of Texas September 2019 11 (Deep Fried Nutella Custard Stuffed French Toast).jpg",
    alt: "Deep-fried fair food at the State Fair of Texas",
    caption: "State Fair food",
  },
];

const additionalPhotos: FairPhoto[] = [
  { file: "State Fair of Texas September 2019 01 (Centennial Hall).jpg", alt: "Centennial Hall at the State Fair of Texas", caption: "Centennial Hall" },
  { file: "State Fair of Texas September 2019 02 (Centennial Hall).jpg", alt: "Centennial Hall at Fair Park during the State Fair of Texas", caption: "Centennial Hall" },
  { file: "State Fair of Texas September 2019 03 (Esplanade Fountain).jpg", alt: "Esplanade Fountain at the State Fair of Texas", caption: "Esplanade Fountain" },
  { file: "State Fair of Texas September 2019 04 (Lone Star Boulevard).jpg", alt: "Lone Star Boulevard at the State Fair of Texas", caption: "Lone Star Boulevard" },
  { file: "State Fair of Texas September 2019 05 (vendors).jpg", alt: "Vendors at the State Fair of Texas", caption: "Fair vendors" },
  { file: "State Fair of Texas September 2019 06 (U.S. Marine Corps Jazz Orchestra).jpg", alt: "U.S. Marine Corps Jazz Orchestra performing at the State Fair of Texas", caption: "U.S. Marine Corps Jazz Orchestra" },
  { file: "State Fair of Texas September 2019 07 (Midway).jpg", alt: "Midway rides at the State Fair of Texas", caption: "Midway" },
  { file: "State Fair of Texas September 2019 08 (Fair Park Band Shell).jpg", alt: "Fair Park Band Shell during the State Fair of Texas", caption: "Fair Park Band Shell" },
  { file: "State Fair of Texas September 2019 09 (Dos Equis Pavilion).jpg", alt: "Dos Equis Pavilion during the State Fair of Texas", caption: "Dos Equis Pavilion" },
  { file: "State Fair of Texas September 2019 10 (Midway).jpg", alt: "State Fair of Texas Midway during the day", caption: "Midway" },
  { file: "State Fair of Texas September 2019 12 (Big Tex).jpg", alt: "Big Tex at the State Fair of Texas", caption: "Big Tex" },
  { file: "State Fair of Texas September 2019 13 (Big Tex).jpg", alt: "Big Tex viewed from the State Fair of Texas fairgrounds", caption: "Big Tex" },
  { file: "State Fair of Texas September 2019 14 (Big Tex).jpg", alt: "Big Tex at Fair Park during the State Fair of Texas", caption: "Big Tex" },
  { file: "State Fair of Texas September 2019 16 (Big Tex).jpg", alt: "Big Tex and fairgoers at the State Fair of Texas", caption: "Big Tex and fairgoers" },
  { file: "State Fair of Texas September 2019 17 (Lone Star Boulevard).jpg", alt: "Lone Star Boulevard at the State Fair of Texas", caption: "Lone Star Boulevard" },
  { file: "State Fair of Texas September 2019 18 (Crazy Mouse).jpg", alt: "Crazy Mouse ride at the State Fair of Texas", caption: "Crazy Mouse" },
  { file: "State Fair of Texas September 2019 20 (Redwood Loghouse).jpg", alt: "Redwood Loghouse at the State Fair of Texas", caption: "Redwood Loghouse" },
  { file: "State Fair of Texas September 2019 21 (vendors).jpg", alt: "State Fair of Texas vendors", caption: "Fair vendors" },
  { file: "State Fair of Texas September 2019 22 (State Fair Wine Garden).jpg", alt: "State Fair Wine Garden at Fair Park", caption: "State Fair Wine Garden" },
  { file: "State Fair of Texas September 2019 23 (vendors).jpg", alt: "Vendor booths at the State Fair of Texas", caption: "Fair vendors" },
  {
    file: "State Fair of Texas September 2019 24 (Esplanade).jpg",
    alt: "Esplanade at Fair Park during the State Fair of Texas",
    caption: "Esplanade",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/State_Fair_of_Texas_September_2019_24_%28Esplanade%29.jpg/960px-State_Fair_of_Texas_September_2019_24_%28Esplanade%29.jpg",
  },
  { file: "State Fair of Texas September 2019 26 (Hall of State).jpg", alt: "Hall of State at Fair Park during the State Fair of Texas", caption: "Hall of State" },
  { file: "State Fair of Texas September 2019 27 (Esplanade).jpg", alt: "Fair Park Esplanade during the State Fair of Texas", caption: "Esplanade" },
  { file: "State Fair of Texas September 2019 28 (Midway).jpg", alt: "State Fair of Texas Midway illuminated at night", caption: "Midway at night" },
  { file: "State Fair of Texas September 2019 29 (Hall of State).jpg", alt: "Hall of State illuminated at night during the State Fair of Texas", caption: "Hall of State at night" },
  { file: "State Fair of Texas September 2019 30 (Hall of State).jpg", alt: "Night view of the Hall of State at the State Fair of Texas", caption: "Hall of State at night" },
  { file: "State Fair of Texas September 2019 31 (Centennial Hall).jpg", alt: "Centennial Hall illuminated at night during the State Fair of Texas", caption: "Centennial Hall at night" },
];

const historicalPhotos = [...featuredPhotos, ...additionalPhotos];

function PhotoCard({ photo, eager = false }: { photo: FairPhoto; eager?: boolean }) {
  return (
    <figure className="overflow-hidden border border-border bg-background">
      <img
        src={photo.imageUrl ? editorialImageSrc(photo.imageUrl) : commonsImage(photo.file)}
        alt={photo.alt}
        className="w-full object-cover"
        style={{ aspectRatio: "4 / 3" }}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
      />
      <figcaption className="space-y-1 px-4 py-3 text-sm">
        <p className="font-semibold text-foreground">{photo.caption}</p>
        <p className="text-xs leading-5 text-muted-foreground">
          Michael Barera ·{" "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer" className="underline underline-offset-2">CC BY-SA 4.0</a>
          {" "}·{" "}
          <a href={commonsSource(photo.file)} target="_blank" rel="noreferrer" className="underline underline-offset-2">Wikimedia Commons</a>
          {" "}· cropped for layout
        </p>
      </figcaption>
    </figure>
  );
}

function StateFairLivePanel() {
  const today = new Date();
  const fairStart = new Date("2026-09-25T00:00:00-05:00");
  const fairEnd = new Date("2026-10-19T00:00:00-05:00");
  const fairUnderway = today >= fairStart && today < fairEnd;
  const fairFinished = today >= fairEnd;
  const status = fairFinished ? "2026 Fair concluded" : fairUnderway ? "2026 Fair underway" : "2026 Fair opens September 25";

  return (
    <section className="border-b border-border py-10" data-state-fair-live-panel>
      <Container>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="overflow-hidden border border-border bg-background">
            <img
              src={commonsImage(featuredPhotos[0].file, 2200)}
              alt="Big Tex at the State Fair of Texas in Dallas"
              className="w-full object-cover"
              style={{ aspectRatio: "4 / 3" }}
              loading="eager"
              decoding="async"
            />
          </div>

          <div>
            <p className="eyebrow text-primary">{status}</p>
            <h2 className="mt-2 font-display text-3xl md:text-4xl">{fairFinished ? "2026 Fair archive" : "Plan the day before you enter the gates"}</h2>
            <p className="mt-4 leading-7 text-muted-foreground">September 25–October 18, 2026 · Fair Park, Dallas</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="border border-border bg-background p-5"><p className="text-xs leading-5 text-muted-foreground">Sunday–Thursday</p><p className="mt-2 font-display text-3xl">10 AM–9 PM</p></div>
              <div className="border border-border bg-background p-5"><p className="text-xs leading-5 text-muted-foreground">Friday–Saturday</p><p className="mt-2 font-display text-3xl">10 AM–10 PM</p></div>
              <div className="border border-border bg-background p-5"><p className="text-xs leading-5 text-muted-foreground">Last entry</p><p className="mt-2 font-display text-3xl">9 PM</p></div>
              <div className="border border-border bg-background p-5"><p className="text-xs leading-5 text-muted-foreground">Midway</p><p className="mt-2 font-display text-3xl">11 AM most days</p></div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="https://bigtex.com/schedule/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90">{fairFinished ? "Organizer schedule ↗" : "Today’s schedule ↗"}</a>
              <a href={fairFinished ? "https://bigtex.com/" : "https://bigtex.com/buy-tickets-new/"} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-muted">{fairFinished ? "Future ticket updates ↗" : "Tickets ↗"}</a>
              <a href="https://bigtex.com/plan-your-visit/getting-here/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-muted">DART & parking ↗</a>
              <a href="https://bigtex.com/plan-your-visit/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-muted">Visitor guide ↗</a>
            </div>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">{fairFinished ? "2026 Fair ended. The hours above are historical, not confirmed 2027 hours." : "Hours can change. Verify before visiting."}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}

export function StateFairPlanningStrip() {
  // RootShell may commit before this lazy route hydrates. Make DOM-owned
  // affiliate integrations wait until the State Fair slot itself is mounted.
  useEffect(() => {
    document.documentElement.dataset.tdStateFairHydrated = "1";
    window.dispatchEvent(new Event("texasdefined:state-fair-hydrated"));
    return () => {
      delete document.documentElement.dataset.tdStateFairHydrated;
    };
  }, []);
  const datesPassed = Date.now() >= Date.parse("2027-10-18T00:00:00-05:00");
  return (
    <>
      <StateFairLivePanel />
      <section className="border-b border-border py-10" data-state-fair-planning-strip>
        <Container>
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="eyebrow text-primary">Plan the visit</p>
              <h2 className="mt-2 font-display text-3xl md:text-4xl">Tickets, football and a place to stay</h2>
              <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">{datesPassed ? "The published 2027 dates have passed. Check the organizer for the next announcement." : "The official ticket portal lists September 24–October 17, 2027. Verify admission availability and check game dates separately."}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={datesPassed ? "https://bigtex.com/" : "https://tickets.bigtex.com/default.asp"} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90" data-state-fair-official-ticket-cta>{datesPassed ? "Future date updates ↗" : "Official 2027 ticket updates ↗"}</a>
                <Link to="/event/state-fair-classic" className="inline-flex min-h-11 items-center rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-muted">State Fair Classic guide</Link>
                <Link to="/event/red-river-rivalry" className="inline-flex min-h-11 items-center rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-muted">Red River Rivalry guide</Link>
              </div>
            </div>
            <div data-stay-nearby-slot data-state-fair-stay-slot aria-label="Places to stay for the State Fair of Texas" />
          </div>

          <div className="mt-8 border-y border-border py-7" data-state-fair-dallas-experiences>
            <p className="eyebrow text-primary">Add a Dallas day</p>
            <h3 className="mt-2 font-display text-2xl">Explore Dallas outside Fair Park</h3>
            <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">Fair admission, Cotton Bowl game tickets and independently booked Dallas tours are three different purchases. The 2026 Fair is over; use our Dallas guide for neighborhood ideas and check current operator listings if you want a museum, history or city tour on a separate day.</p>
            <div className="mt-4 flex flex-wrap items-center gap-5">
              <Link to="/county/dallas" className="font-semibold text-primary underline">Explore Dallas County →</Link>
              <a href={buildViatorAffiliateUrl(verifiedViatorMarketUrl("dallas"), "td-state-fair-dallas")} target="_blank" rel="sponsored nofollow noopener noreferrer" className="font-semibold text-primary underline" data-affiliate-partner="viator" data-affiliate-placement="state-fair-dallas-experiences" data-commercial-partner="viator" data-commercial-placement="state-fair-dallas-experiences">Browse Dallas tours on Viator ↗</a>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Affiliate disclosure: TexasDefined may earn a commission on qualifying Viator bookings; these experiences do not include State Fair admission.</p>
          </div>
          <div className="mt-10" data-state-fair-featured-gallery>
            <div className="flex items-end justify-between gap-6">
              <div><p className="eyebrow text-primary">State Fair photo carousel</p><h2 className="mt-2 font-display text-3xl md:text-4xl">Big Tex, the Midway and Fair Park</h2></div>
              <a href="https://bigtex.com/about-us/media-room/photo-gallery/" target="_blank" rel="noreferrer" className="hidden text-sm font-semibold text-primary underline underline-offset-4 md:inline">Official Fair photo archive ↗</a>
            </div>
            <div className="mt-6 flex gap-4 overflow-x-auto pb-4" aria-label="State Fair of Texas featured photos">
              {featuredPhotos.map((photo, index) => <div key={photo.file} style={{ flex: "0 0 min(82vw, 18rem)" }}><PhotoCard photo={photo} eager={index === 0} /></div>)}
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">The carousel preserves licensed 2019 archive images; the separate September 2026 photo below is CC0. The Fair also publishes official media galleries.</p>
            <div className="mt-10 max-w-4xl" data-state-fair-2026-licensed-photo>
              <p className="eyebrow text-primary">Photographed in September 2026</p>
              <h3 className="mt-2 font-display text-2xl">The 2026 Midway from above</h3>
              <figure className="mt-4 overflow-hidden border border-border bg-background">
                <img
                  src={commonsImage("The Midway of the State Fair of Texas 2026.png", 960)}
                  alt="2026 State Fair of Texas Midway, tents and Dallas skyline viewed from the Top o' Texas Tower"
                  className="w-full object-cover"
                  style={{ aspectRatio: "3 / 2" }}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption className="space-y-1 px-4 py-3 text-xs leading-5 text-muted-foreground">
                  September 28, 2026 · View from the Top o' Texas Tower. Photo: IcedCowboyCoffee ·{" "}
                  <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer" className="underline underline-offset-2">CC0 1.0</a>
                  {" "}·{" "}
                  <a href={commonsSource("The Midway of the State Fair of Texas 2026.png")} target="_blank" rel="noreferrer" className="underline underline-offset-2">Wikimedia Commons source</a>
                  {" "}· Display-cropped for layout.
                </figcaption>
              </figure>
            </div>
            <div className="mt-10 max-w-4xl" data-state-fair-2026-bigtex-gallery>
              <p className="eyebrow text-primary">Big Tex during the 2026 Fair</p>
              <h3 className="mt-2 font-display text-2xl">Big Tex's 2026 look, from two angles</h3>
              <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">
                Two independently published, openly licensed photographs document Big Tex during the completed 2026 season.
                Unlike the 2019 historical archive, both images were taken in October 2026.
              </p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {[
                  { file: "Big Tex (northwest view, 2026).jpg", alt: "Big Tex at the October 2026 State Fair of Texas, seen from the northwest", view: "Northwest view" },
                  { file: "Big Tex (northeast view, 2026).jpg", alt: "Big Tex at the October 2026 State Fair of Texas, seen from the northeast", view: "Northeast view" },
                ].map((photo) => (
                  <figure key={photo.file} className="overflow-hidden border border-border bg-background">
                    <img
                      src={commonsImage(photo.file, 720)}
                      alt={photo.alt}
                      className="w-full object-cover"
                      style={{ aspectRatio: "3 / 4" }}
                      loading="lazy"
                      decoding="async"
                    />
                    <figcaption className="space-y-1 px-4 py-3 text-xs leading-5 text-muted-foreground">
                      {photo.view}, October 2026 · Photo: Texan29CleburnePhotographer ·{" "}
                      <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer" className="underline underline-offset-2">CC0 1.0</a>
                      {" "}·{" "}
                      <a href={commonsSource(photo.file)} target="_blank" rel="noreferrer" className="underline underline-offset-2">Wikimedia Commons original</a>
                      {" "}· Display-cropped for layout.
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

export function StateFairHistoricalGallery() {
  return (
    <section className="border-t border-border py-12" data-state-fair-historical-gallery>
      <Container>
        <div className="max-w-5xl">
          <p className="eyebrow text-primary">Historical gallery</p>
          <h2 className="mt-2 font-display text-3xl md:text-4xl">More scenes from previous State Fairs</h2>
          <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">The full September 2019 archival set is kept here for historical context without overwhelming the main visitor guide. Current official photography is available from the State Fair media room.</p>
          <details className="mt-6 border border-border bg-muted/30 p-5">
            <summary className="cursor-pointer font-semibold">View the full 31-photo historical State Fair gallery</summary>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{historicalPhotos.map((photo) => <PhotoCard key={photo.file} photo={photo} />)}</div>
          </details>
          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <a href="https://bigtex.com/about-us/media-room/photo-gallery/" target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">Browse the official State Fair photo galleries ↗</a>
            <a href="https://bigtex.com/about-us/media-room/" target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">State Fair media room ↗</a>
          </div>
        </div>
      </Container>
    </section>
  );
}
