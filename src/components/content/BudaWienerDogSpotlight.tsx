/**
 * Source-checked December 17, 2026: original unveiling, the two Buda EDC
 * confirmations of the name, and the City of Buda's park information.
 * Permanent visitor information on /county/hays, not a separate news page.
 */
export function BudaWienerDogSpotlight() {
  return (
    <section className="border-b border-border py-10" aria-labelledby="buda-wiener-dog-spotlight">
      <div className="grid gap-7 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Visit Buda · Public art</p>
          <h2 id="buda-wiener-dog-spotlight" className="mt-2 font-display text-3xl">
            Beaūty, Buda’s giant wiener dog sculpture
          </h2>
        </div>
        <div className="max-w-3xl space-y-5 text-base leading-7">
          <p>
            The steel dachshund at Buda Amphitheater &amp; City Park is a permanent public-art
            landmark, not a temporary installation for the annual races. Unveiled October 10,
            2026 for the Buda Economic Development Corporation's 25th anniversary, it measures
            19 feet from nose to tail, stands 10 feet high and is about five feet wide.
            Austin-area public-art studio Art Seen Alliance built it from more than 400 individual
            parts of Cor-Ten weathering steel. Its surface develops a weathered rust-colored finish.
          </p>
          <p>
            The sculpture celebrates a local tradition begun in 1997 by the Buda Lions Club:
            the Wiener Dog Races. Buda's nickname, the Wiener Dog Capital of Texas, comes from
            those races. For a race-day visit, check the Lions Club’s current event information separately
            for confirmed dates, admission and access. The sculpture is a year-round stop.
          </p>
          <h3 className="font-display text-2xl">How to see it</h3>
          <p>
            Start at City Park, 204 San Antonio Road, near the intersection of Garison Road and
            San Antonio Street in downtown Buda. The city's published park hours are daily,
            6 a.m. to 10 p.m. This is a stop you can combine with the downtown area, but check
            the city's current park notices for any event setup or access restrictions. A
            sculpture photograph does not require buying a ticket to the annual dog races.
            Do not assume that a parking space or event access is guaranteed on festival days.
          </p>
          <h3 className="font-display text-2xl">What is the sculpture's name?</h3>
          <p>
            Buda EDC calls the sculpture Beaūty, with a bar over the u. Look for the
            full-size steel sculpture at City Park; the EDC’s downtown guide also lists places
            to eat and shop if you want to make a longer stop.
          </p>
          <p className="text-sm text-muted-foreground">Name and visitor sources reviewed December 17, 2026.</p>
          <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold" aria-label="Buda sculpture and park primary sources">
            <a className="text-primary underline underline-offset-4" href="https://www.budaedc.com/news/the-buda-edc-celebrates-25th-anniversary-with-larger-than-life-sculpture/" target="_blank" rel="noopener noreferrer">Buda EDC announcement</a>
            <a className="text-primary underline underline-offset-4" href="https://www.budatx.gov/285/City-Park" target="_blank" rel="noopener noreferrer">City Park hours and address</a>
            <a className="text-primary underline underline-offset-4" href="https://www.budaedc.com/wiener-dog-statue/" target="_blank" rel="noopener noreferrer">Official Beaūty sculpture guide</a>
            <a className="text-primary underline underline-offset-4" href="https://www.budaedc.com/dine-and-shop-on-main-street/" target="_blank" rel="noopener noreferrer">Buda EDC downtown guide</a>
            <a className="text-primary underline underline-offset-4" href="/explore">Explore more Texas destinations</a>
          </nav>
        </div>
      </div>
    </section>
  );
}
