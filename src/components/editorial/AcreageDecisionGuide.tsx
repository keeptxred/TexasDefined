const options = [
  { name: "Mini skid steer / compact utility loader", best: "Tight work areas, moving brush and gravel, compatible post-hole attachments.", limit: "Do not assume it can handle large trees, heavy material or steep ground." },
  { name: "Compact tractor", best: "Recurring mowing, longer driveways and compatible rear-mounted tools.", limit: "Measure turning space and account for ballast, implements and loader limits." },
  { name: "Larger skid steer / compact track loader", best: "Greater material volumes or specialized attachments when operator and site are suitable.", limit: "Confirm terrain, access, transport, rated capacity and training." },
  { name: "Qualified contractor", best: "One-time restoration, unsafe slopes, extensive clearing or unfamiliar work.", limit: "Get a written scope, insurance details and disposal costs; no machine purchase required." },
] as const;

export function AcreageDecisionGuide() {
  return <section aria-labelledby="acreage-decision-title" style={{ marginBlock: "2.25rem" }} className="rounded-xl border border-border bg-surface p-4 sm:p-6">
    <h2 id="acreage-decision-title" className="font-display text-2xl font-semibold leading-tight">Which machine fits your Texas acreage?</h2>
    <p className="mt-3 text-base leading-7 text-foreground">Choose a mini loader for confined recurring work, a tractor for open-ground maintenance, or hire a qualified contractor when the work is hazardous, specialized or infrequent. Match the job—not just the acreage—to the machine.</p>
    <table style={{ marginBlock: "1.25rem" }} className="w-full table-fixed border-collapse text-left text-sm leading-6">
      <caption className="sr-only">Equipment options by common acreage jobs and important limitations</caption>
      <thead><tr className="border-b border-border"><th scope="col" style={{ width: "34%" }} className="py-2 pr-2 align-top">Equipment choice</th><th scope="col" className="py-2 align-top">Best fit and limitations</th></tr></thead>
      <tbody>{options.map(option => <tr key={option.name} className="border-b border-border"><th scope="row" className="break-words py-3 pr-2 align-top font-semibold">{option.name}</th><td className="break-words py-3 align-top">{option.best}<span className="mt-1 block text-muted-foreground">{option.limit}</span></td></tr>)}</tbody>
    </table>
    <p className="text-sm leading-6 text-muted-foreground">Planning comparison, not model-specific operating advice. Follow approved machine and attachment manuals, and use trained operators.</p>
    <nav className="mt-5 border-t border-border pt-4" aria-label="Jump to acreage planning topics">
      <ul className="grid gap-2 text-sm leading-6 sm:grid-cols-2">
        {[
          ["the-three-machine-classes-compared", "Machine specifications"],
          ["texas-soils-change-the-answer", "Texas soils and terrain"],
          ["before-any-digging-utilities-and-safe-access", "811 and utility safety"],
          ["rent-buy-or-hire-compare-the-full-cost", "Rent versus buy costs"],
          ["a-first-year-property-checklist", "First-year checklist"],
          ["frequently-asked-questions", "Common questions"],
        ].map(([heading, label]) => <li key={heading}><a className="font-semibold text-primary underline underline-offset-4" href={`#${heading}`}>{label}</a></li>)}
      </ul>
    </nav>
  </section>;
}
