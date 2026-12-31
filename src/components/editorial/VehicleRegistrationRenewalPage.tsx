import { Link } from '@tanstack/react-router';
import { Container } from '@/components/layout/Container';

const description = 'Renew Texas vehicle registration online, by mail or in person. Check the January 2027 photo ID rule, emissions, timing and sticker delivery.';
const reviewedDate = 'December 17, 2026';
const photoIdSourceCheckedDate = 'December 31, 2026';

const faq = [
  {
    question: 'Will I need a photo ID to renew Texas vehicle registration in 2027?',
    answer: 'Beginning January 1, 2027, TxDMV requires eligible identification for most renewals by internet, mail or at a county office. Standard individual registration requires an accepted unexpired ID; nontitled vehicles and certain other registration categories follow different rules. Check the official ID instructions for your transaction.',
  },
  {
    question: 'How early can I renew Texas vehicle registration?',
    answer: 'TxDMV says online renewal is available beginning 90 days before the registration expiration date.',
  },
  {
    question: 'Can I renew an expired Texas registration online?',
    answer: 'TxDMV says online renewal may remain available for up to 12 months after expiration when no citation for expired registration has been issued. The official renewal system determines eligibility.',
  },
  {
    question: 'Does Texas still require a safety inspection before registration renewal?',
    answer: 'Most non-commercial vehicles no longer need an annual safety inspection before registration. Vehicles registered in designated emissions counties still need a passing emissions inspection unless an exemption applies, and commercial-vehicle inspection rules are different.',
  },
  {
    question: 'How long can an online registration sticker take to arrive?',
    answer: 'TxDMV advises allowing approximately three weeks for processing, printing and mailing. The TxDMV online renewal receipt can serve as proof of current registration for up to 31 days.',
  },
];

export function VehicleRegistrationRenewalPage() {
  return (
    <Container className="pb-16 pt-12 sm:pb-24 sm:pt-16">
      <article className="mx-auto max-w-6xl">
        <nav aria-label="Breadcrumb" className="border-b border-border pb-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">
          <Link to="/">Front page</Link><span aria-hidden="true" className="mx-2">/</span>
          <Link to="/texas-dmv">Texas DMV</Link><span aria-hidden="true" className="mx-2">/</span>
          <Link to="/texas-vehicle-registration">Vehicle registration</Link><span aria-hidden="true" className="mx-2">/</span>
          <span aria-current="page" className="text-foreground">Renewal</span>
        </nav>

        <header className="grid gap-8 border-b border-border py-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-end">
          <div>
            <p className="eyebrow text-primary">Texas driving</p>
            <h1 className="mt-3 max-w-5xl font-display text-5xl leading-[0.98] sm:text-7xl">Texas vehicle registration renewal</h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground sm:text-xl">{description}</p>
          </div>
          <div className="border-l border-border pl-6 text-sm leading-6 text-muted-foreground">
            <p className="font-semibold text-foreground">Reviewed {reviewedDate}</p>
            <p className="mt-2">Photo ID rule checked {photoIdSourceCheckedDate}. Registration windows, emissions requirements and county procedures can change. The official links below are the final authority.</p>
          </div>
        </header>

        <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">Start here</p><h2 className="mt-2 font-display text-3xl">The fastest renewal path</h2></div>
          <div className="space-y-4 text-base leading-7 text-muted-foreground">
            <p>For an eligible personal vehicle, online renewal is usually the simplest option. TxDMV currently allows online renewal beginning 90 days before expiration and, when no expired-registration citation has been issued, for as long as 12 months after expiration.</p>
            <p>Before paying, confirm that the vehicle record and mailing address are correct, maintain required liability coverage, and complete emissions testing when the registration county and vehicle require it. Holds, citations, emissions failures or record problems can force a county-office transaction instead.</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground" href="https://txt.texas.gov/dmv/vehicle-registration-renewal" target="_blank" rel="noreferrer noopener">Renew with Texas by Texas ↗</a>
              <a className="rounded-md border border-border px-4 py-2 font-semibold text-foreground" href="https://www.txdmv.gov/motorists/register-your-vehicle" target="_blank" rel="noreferrer noopener">TxDMV renewal guidance ↗</a>
            </div>
          </div>
        </section>

        <section aria-labelledby="renewal-photo-id" className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">2027 rule change</p><h2 id="renewal-photo-id" className="mt-2 font-display text-3xl">Photo identification from January 1, 2027</h2></div>
          <div className="space-y-4 text-base leading-7 text-muted-foreground">
            <p>TxDMV’s published rule starts January 1, 2027 for most renewals, whether you submit online, by mail or in person. It applies to the renewal transaction date, not only the expiration month. Check whether you have an accepted document before paying or making a trip.</p>
            <ul className="list-disc space-y-3 pl-5">
              <li>For a standard individual registration, a valid, unexpired Texas driver’s license or ID is one accepted option. The agency also lists qualifying other-state licenses, U.S. passports, certain foreign passports with supporting documents, and Texas handgun licenses. The exact issuing state and document status can matter; review the six official options.</li>
              <li>If more than one owner is named, either can renew with qualifying ID. Someone acting through a power of attorney must supply the required documents for both the authorizing person and representative.</li>
              <li>Vehicles without titles are outside this identification requirement. Business, fee-exempt, commercial and agricultural vehicles may follow different rules, and the basic-ID list for certain categories can allow expired ID up to 12 months. Do not apply that allowance to standard individual renewals.</li>
            </ul>
            <p>Prepare the identification alongside insurance and any required emissions record. For online or mail transactions, follow the actual TxDMV or county instructions; TexasDefined does not accept identification, photos or documents. This source was checked December 31, 2026; a legislative request to revise the rule is not itself a change to the published requirement.</p>
            <p><a className="font-semibold underline decoration-primary/50 underline-offset-4" href="https://www.txdmv.gov/tax-assessor-collectors/photo-id-requirements" target="_blank" rel="noreferrer noopener">Official TxDMV photo identification requirements ↗</a></p>
          </div>
        </section>

        <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">Three methods</p><h2 className="mt-2 font-display text-3xl">Online, mail or county office</h2></div>
          <div className="grid gap-5 md:grid-cols-3">
            <div className="border border-border p-5"><h3 className="font-display text-2xl">Online</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Use TxT or the TxDMV online renewal service when the record is eligible. Save the confirmation and verify the mailing address before submitting.</p></div>
            <div className="border border-border p-5"><h3 className="font-display text-2xl">By mail</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Follow the renewal notice and county instructions. Include the required renewal information, insurance and inspection documentation when applicable, and the amount shown for the transaction.</p></div>
            <div className="border border-border p-5"><h3 className="font-display text-2xl">In person</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">County tax assessor-collector offices provide registration renewals, and some counties use substations or approved subcontractors. Payment methods and local procedures vary.</p></div>
          </div>
        </section>

        <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">Inspection rules</p><h2 className="mt-2 font-display text-3xl">Safety inspection changed; emissions did not disappear</h2></div>
          <div className="space-y-4 text-base leading-7 text-muted-foreground">
            <p>Texas ended the annual safety-inspection requirement for most non-commercial vehicles on January 1, 2025. That does not mean every vehicle can renew without an inspection step. Non-commercial vehicles registered in designated emissions counties still need a passing emissions inspection before renewal unless an exemption applies, and commercial vehicles remain subject to separate inspection requirements.</p>
            <p>Bexar County began emissions inspections on November 1, 2026, for qualifying gasoline-powered vehicles aged 2 through 24 model years. TxDMV currently lists 18 emissions counties: Bexar, Brazoria, Collin, Dallas, Denton, El Paso, Ellis, Fort Bend, Galveston, Harris, Johnson, Kaufman, Montgomery, Parker, Rockwall, Tarrant, Travis and Williamson. Check current county and vehicle exemptions before renewing, especially if you have moved.</p>
            <p><a className="font-semibold underline decoration-primary/50 underline-offset-4" href="https://www.dps.texas.gov/section/vehicle-inspection/faq/bexar-county-emission-inspections" target="_blank" rel="noreferrer noopener">DPS Bexar County emissions FAQ ↗</a></p>
          </div>
        </section>

        <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">Expired registration</p><h2 className="mt-2 font-display text-3xl">Online eligibility is not the same as avoiding a citation</h2></div>
          <div className="space-y-4 text-base leading-7 text-muted-foreground">
            <p>The twelve-month online renewal window does not authorize driving on an expired registration. An expired registration can lead to a citation. If a citation has already been issued, the normal online renewal path may no longer be available. Follow the official renewal system and any court or county instructions tied to the citation.</p>
            <p>Renewing late does not automatically erase a prior violation. Keep the renewal receipt and any documentation required to resolve the citation separately.</p>
          </div>
        </section>

        <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">Sticker delivery</p><h2 className="mt-2 font-display text-3xl">Keep the receipt while the sticker is in transit</h2></div>
          <div className="space-y-4 text-base leading-7 text-muted-foreground">
            <p>TxDMV advises allowing approximately three weeks for processing, printing and mailing after an online renewal; a two-business-day hold precedes sticker printing. Keep the official receipt, which can be used as proof of current registration for up to 31 days. Renewing late does not change your registration expiration month.</p>
            <p>If the sticker does not arrive after an online renewal, have the license plate and last four VIN characters ready and use the official <a className="font-semibold underline decoration-primary/50 underline-offset-4" href="https://www.txdmv.gov/motorists/track" target="_blank" rel="noreferrer noopener">Where&apos;s My Sticker? tracker ↗</a> or contact the county tax office responsible for the registration. For renewal by mail or in person, start with the county.</p>
          </div>
        </section>

        <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">County offices</p><h2 className="mt-2 font-display text-3xl">When an office visit is the better route</h2></div>
          <div className="space-y-4 text-base leading-7 text-muted-foreground">
            <p>A county office is often the right next step when the online system rejects the transaction, the vehicle record needs correction, there is a hold or citation, inspection status is not matching, or the owner needs a service that is not available online.</p>
            <p><Link className="font-semibold underline decoration-primary/50 underline-offset-4" to="/find-my-dmv">Find the relevant Texas vehicle-service office</Link> before traveling, and verify hours, appointment rules and accepted payment methods directly with the county.</p>
          </div>
        </section>

        <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">Renewal troubleshooting</p><h2 className="mt-2 font-display text-3xl">What to do when online renewal is blocked</h2></div>
          <div>
            <div className="overflow-x-auto border border-border"><table className="w-full text-left text-sm" style={{ minWidth: "34rem" }}>
              <caption className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Common registration renewal blockers and the next step</caption>
              <thead className="border-y border-border bg-muted/40"><tr><th scope="col" className="px-4 py-3">Blocker</th><th scope="col" className="px-4 py-3">Action</th></tr></thead>
              <tbody className="divide-y divide-border">
                <tr><th scope="row" className="px-4 py-3">No renewal notice</th><td className="px-4 py-3">Bring prior receipt, plate number or VIN and identification accepted for your registration type to the county office; from January 1, 2027 most renewal methods require qualifying ID.</td></tr>
                <tr><th scope="row" className="px-4 py-3">Passing emissions record not found</th><td className="px-4 py-3">Take the vehicle inspection report to the county office; a subcontractor may not accept it.</td></tr>
                <tr><th scope="row" className="px-4 py-3">Expired-registration citation or record hold</th><td className="px-4 py-3">Follow county and citation instructions; do not count the online renewal window as lawful driving time.</td></tr>
                <tr><th scope="row" className="px-4 py-3">Paid online but sticker missing</th><td className="px-4 py-3">Use TxDMV tracking with plate and last four VIN characters; keep your receipt.</td></tr>
              </tbody>
            </table></div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">If you need proof rather than a new sticker, see the <Link className="font-semibold underline underline-offset-4" to="/replace-texas-registration-receipt">duplicate registration receipt guide</Link>. TexasDefined does not collect plate or VIN data for these transactions.</p>
          </div>
        </section>

        <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">Frequently asked</p><h2 className="mt-2 font-display text-3xl">Renewal questions</h2></div>
          <div className="divide-y divide-border border-y border-border">{faq.map((item) => <details key={item.question} className="py-5"><summary className="cursor-pointer font-semibold text-foreground">{item.question}</summary><p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">{item.answer}</p></details>)}</div>
        </section>

        <section className="grid gap-8 py-10 lg:grid-cols-[15rem_1fr]">
          <div><p className="eyebrow text-primary">Official sources</p><h2 className="mt-2 font-display text-3xl">Verify before you submit</h2></div>
          <div className="space-y-3 text-sm leading-6">
            <a className="block font-semibold underline decoration-primary/50 underline-offset-4" href="https://www.txdmv.gov/motorists/register-your-vehicle" target="_blank" rel="noreferrer noopener">TxDMV: Register Your Vehicle ↗</a>
            <a className="block font-semibold underline decoration-primary/50 underline-offset-4" href="https://www.txdmv.gov/tax-assessor-collectors/county-tax-offices" target="_blank" rel="noreferrer noopener">TxDMV: County tax offices ↗</a>
            <a className="block font-semibold underline decoration-primary/50 underline-offset-4" href="https://www.txdmv.gov/motorists/track" target="_blank" rel="noreferrer noopener">TxDMV: Where&apos;s My Sticker? ↗</a>
            <p className="pt-2 text-muted-foreground">TexasDefined summarizes the process for planning. TxDMV, Texas.gov and the responsible county tax assessor-collector control the current transaction requirements.</p>
          </div>
        </section>
      </article>
    </Container>
  );
}
