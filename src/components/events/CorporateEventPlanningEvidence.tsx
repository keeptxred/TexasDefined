import { Container } from "@/components/layout/Container";
import { BUSINESS_PLANNING_REVIEWED_ON, EVENT_PLANNING_SOURCES } from "@/data/corporate-business-authority";

export function CorporateEventPlanningEvidence() {
  return (
    <section className="border-y border-border bg-surface py-12" aria-labelledby="compare-event-quotes">
      <Container>
        <h2 id="compare-event-quotes" className="font-display text-4xl">How do you compare corporate event venues in Texas?</h2>
        <p className="mt-4 max-w-4xl leading-7 text-muted-foreground">Shortlist venues by event format, the number of guests who need seats at the same time, travel constraints and date. Then request written, layout-specific availability and comparable all-in quotes. A published maximum capacity or starting price is not a reservation, a room-specific guest limit or the final cost.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <article className="border border-border bg-background p-6">
            <h3 className="font-display text-2xl">Houston: George R. Brown Convention Center</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">This official floor-plan resource separates spaces by level. Choose the room or hall you need, identify breakout rooms and loading access, and ask the event team to confirm the layout for your audience, including accessible seating and service space.</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              <a href={EVENT_PLANNING_SOURCES[0].url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4">Floor plans ↗</a>
              <a href={EVENT_PLANNING_SOURCES[1].url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4">Official event inquiry ↗</a>
            </div>
          </article>
          <article className="border border-border bg-background p-6">
            <h3 className="font-display text-2xl">Dallas: Kay Bailey Hutchison Convention Center</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">The official facility floor-plans page identifies construction-phase changes, including halls D, E and F being decommissioned. Do not use an older sitewide capacity figure as the basis of a proposal. Ask which spaces will be operational during your exact dates, and confirm attendee access and event logistics in writing.</p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              <a href={EVENT_PLANNING_SOURCES[2].url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4">Current facility floor plans ↗</a>
              <a href={EVENT_PLANNING_SOURCES[3].url} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-4">Official event inquiry ↗</a>
            </div>
          </article>
        </div>

        <h3 className="mt-8 font-display text-2xl">Request the same details from each finalist</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <thead><tr className="border-b border-border"><th scope="col" className="p-3">Quote request line</th><th scope="col" className="p-3">What to ask for</th></tr></thead>
            <tbody>
              <tr className="border-b border-border"><th scope="row" className="p-3 font-semibold">Layout and accessibility</th><td className="p-3 text-muted-foreground">Seating format, simultaneous guest count, room diagram, access route and accommodations.</td></tr>
              <tr className="border-b border-border"><th scope="row" className="p-3 font-semibold">Date and room access</th><td className="p-3 text-muted-foreground">Written date confirmation, setup and teardown windows, exclusive or shared use.</td></tr>
              <tr className="border-b border-border"><th scope="row" className="p-3 font-semibold">All-in cost</th><td className="p-3 text-muted-foreground">Room and activity, food and beverage minimum, AV, rentals, staffing, service fees, taxes and transport.</td></tr>
              <tr className="border-b border-border"><th scope="row" className="p-3 font-semibold">Contract risk</th><td className="p-3 text-muted-foreground">Deposit, quote expiration, cancellation, weather contingency, final headcount deadline and insurance requirements.</td></tr>
            </tbody>
          </table>
        </div>
        <div className="mt-6 border-l-2 border-primary bg-background p-5">
          <h3 className="font-semibold">Illustrative budget comparison (not venue prices)</h3>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">For 45 people with a $100 per-person ceiling, the full event budget is $4,500. If hypothetical Quote A totals $3,600 but excludes $1,000 of transport and other required costs, its planning total is $4,600. If hypothetical Quote B includes all required items for $4,350, it leaves $150 of headroom. Both examples are invented solely to demonstrate comparable arithmetic, not to estimate what these venues charge.</p>
        </div>
        <p className="mt-5 text-xs leading-6 text-muted-foreground">Convention facility source review: <time dateTime={BUSINESS_PLANNING_REVIEWED_ON}>December 17, 2026</time>. Follow the official sources for current rooms and availability. TexasDefined does not hold bookings or imply a partner relationship with either facility.</p>
        <p className="mt-4 text-sm"><a href="/article/corporate-relocation-to-texas" className="font-semibold text-primary underline underline-offset-4">Planning an office move as well?</a> Use the employer and site-selection guide to account for the actual operating location and workforce.</p>
      </Container>
    </section>
  );
}
