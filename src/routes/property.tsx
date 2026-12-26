import { createFileRoute, Link } from '@tanstack/react-router';

import { texasDefinedBrand } from '@/brand/texasdefined';
import { Container } from '@/components/layout/Container';
import { absoluteUrl, buildMeta, canonicalLink, jsonLd } from '@/lib/seo';

const canonicalPath = '/property';
const description = 'Texas Defined’s homeowner and property hub for official local property-tax rates, parcel estimates, exemptions, appraisal protests, county guides, calculators, buying a home and ownership costs.';
const pageUrl = absoluteUrl(texasDefinedBrand, canonicalPath);

const startHere = [
  { to: '/buying-a-home-in-texas', label: 'Buying a home in Texas', body: 'Build the purchase from affordability and cash to close through mortgage, local taxes, insurance, closing and post-closing reserves.' },
  { to: '/property-tax-guides', label: 'Texas property tax guide', body: 'Use the statewide command center for appraisals, exemptions, protests, rates, bills, deadlines and county tools.' },
  { to: '/texas-property-tax-estimator', label: 'Estimate your property taxes', body: 'Choose county, school district, city and applicable special districts, then load finalized official rates.' },
  { to: '/browse/counties', label: 'Find your county', body: 'Open the county guide for local tax rates, appraisal, exemption, protest, payment and office resources.' },
] as const;

const roadmap = [
  { number: '01', title: 'Know the value', body: 'Understand market value, appraised value, taxable value and the role of your appraisal district.', to: '/learn/appraisal-districts' },
  { number: '02', title: 'Claim what applies', body: 'Review homestead, age-65, disability, disabled-veteran and special-valuation rules.', to: '/do/homestead-exemption' },
  { number: '03', title: 'Challenge errors on time', body: 'Check the notice, gather evidence and use the protest process before the deadline.', to: '/do/property-tax-protest' },
  { number: '04', title: 'Build the actual local rate stack', body: 'Identify the county, city, school district and special districts that serve the exact parcel.', to: '/texas-property-tax-estimator' },
  { number: '05', title: 'Plan the payment', body: 'Model the annual bill and monthly escrow, then verify the collector and due date.', to: '/learn/property-tax-payments' },
] as const;

const popularGuides = [
  { to: '/property-tax-guides', label: 'Texas Property Tax Guide', body: 'The statewide command center for exemptions, protests, local rates, bills, deadlines, counties and tax tools.' },
  { to: '/decide/property-taxes', label: 'Property Tax Decisions', body: 'A decision-oriented path through exemptions, protests, payments and the next action to take.' },
  { to: '/do/homestead-exemption', label: 'Homestead Exemption', body: 'Eligibility, filing, appraisal limits and related protections.' },
  { to: '/do/property-tax-protest', label: 'Property Tax Protest', body: 'Deadlines, evidence, appraisal review board hearings and next steps.' },
  { to: '/learn/agricultural-valuation', label: 'Agricultural Valuation', body: 'How qualifying agricultural land can be valued by productivity.' },
  { to: '/learn/wildlife-management-valuation', label: 'Wildlife Management Valuation', body: 'How qualifying land can continue special valuation under wildlife management.' },
  { to: '/learn/mud-taxes-explained', label: 'Municipal Utility District (MUD) Taxes', body: 'Understand utility-district taxes, debt and the impact on ownership cost.' },
] as const;

const calculators = [
  { to: '/texas-property-tax-estimator', label: 'Official-Rate Property Tax Estimator', body: 'Build a parcel tax scenario from finalized county, school-district, city and special-district rates.' },
  { to: '/texas-property-tax-bill-breakdown', label: 'Tax Bill Breakdown', body: 'See what share of a combined rate comes from each selected taxing unit.' },
  { to: '/texas-property-tax-county-comparison-calculator', label: 'Location Comparison', body: 'Compare two exact local taxing-unit scenarios instead of county averages.' },
  { to: '/texas-city-property-tax-rates', label: 'City Tax Rate Comparison', body: 'Search official municipal rates by city and county with no-new-revenue benchmarks, five-year history and source-linked CSV downloads.' },
  { to: '/texas-property-tax-rate-history', label: 'Rate History Explorer', body: 'Track counties, cities, school districts, municipal utility districts and other taxing units across retained annual files.' },
  { to: '/texas-mud-tax-impact-calculator', label: 'Utility / Special-District Impact', body: 'Measure the annual, monthly and long-term impact of a special-district rate.' },
  { to: '/texas-homeownership-cost-calculator', label: 'Homeownership Cost Calculator', body: 'Add official-rate property taxes, insurance, financing and recurring ownership costs.' },
  { to: '/texas-home-affordability-calculator', label: 'Home Affordability Calculator', body: 'Test home price, income and recurring costs before comparing a purchase scenario.' },
  { to: '/texas-title-insurance-calculator', label: "Estimate Texas title insurance", body: "Model the regulated basic premium from an entered policy amount and specified eligibility; confirm final charges with your title provider." },
  { to: '/texas-acreage-converter', label: "Convert land area and dimensions", body: "Convert acreage into square feet, hectares and other units; estimate dimensions only for an explicitly assumed shape." },
  { to: '/texas-seller-net-proceeds-calculator', label: "Estimate seller net proceeds", body: "Model a sale price, payoff, costs, credits and other entered seller assumptions." },
  { to: '/texas-home-renovation-roi-calculator', label: "Compare renovation scenarios", body: "Test renovation cost and estimated resale value changes without assuming a guaranteed return." },
  { to: '/texas-rental-property-calculator', label: "Analyze a rental property", body: "Compare entered rent, operating costs, financing and vacancy to estimate cash flow and investment metrics." },
  { to: '/texas-brrrr-calculator', label: "Plan a BRRRR property scenario", body: "Explore buy, rehab, rent, refinance and repeat assumptions, including cash required and refinance risks." },
  { to: '/texas-investor-property-screener', label: "Screen multiple property scenarios", body: "Compare your entered property scenarios in one place, not a listing database or investment recommendation." },
  { to: '/texas-investor-market-finder', label: "Compare Texas housing markets", body: "Compare official historical housing estimates for places and counties with margins of error, separately from your property assumptions." },
] as const;

const localPlanning = [
  { to: '/property-tax-calculator/bexar-county', label: 'Bexar County property-tax calculator', body: 'Start with Bexar County, then select the actual school, city and special districts serving the parcel.' },
  { to: '/property-tax-calculator/fort-bend-county', label: 'Fort Bend County property-tax calculator', body: 'Build a Fort Bend County estimate that keeps school districts, cities and MUD or other special-district rates visible.' },
  { to: '/property-tax-calculator/montgomery-county', label: 'Montgomery County property-tax calculator', body: 'Estimate a Montgomery County parcel with its actual local taxing-unit stack rather than a countywide average.' },
  { to: '/property-tax-calculator/williamson-county', label: 'Williamson County property-tax calculator', body: 'Compare a Williamson County address using the county, school, city and applicable special-district rates.' },
  { to: '/property-tax-calculator/hidalgo-county', label: 'Hidalgo County property-tax calculator', body: 'Build a Hidalgo County property-tax scenario from the local jurisdictions that apply to the address.' },
  { to: '/texas-mortgage-calculator/houston', label: 'Houston mortgage calculator', body: 'Model principal and interest alongside the local ownership costs that can change across the Houston area.' },
  { to: '/texas-home-affordability-calculator/houston', label: 'Houston home-affordability calculator', body: 'Pressure-test a Houston-area purchase price using income, debt, down payment and address-specific recurring costs.' },
  { to: '/texas-home-insurance-calculator/houston', label: 'Houston home-insurance calculator', body: 'Build an early insurance budget, then replace planning assumptions with a quote for the exact property and coverage.' },
] as const;

const updates = [
  { date: 'August 2026', label: 'Official statewide tax-rate platform added', body: 'Texas Defined now imports finalized Texas Comptroller county, city, school-district and special-district rate files into county pages and calculators.' },
  { date: 'August 2026', label: 'Historical taxing-unit references added', body: 'Taxing units now have reusable rate-history references backed by retained annual statewide files.' },
  { date: 'August 2026', label: 'All 254 county guides connected to rate data', body: 'County guides now expose reported local taxing units while warning that exact parcel jurisdiction controls which taxes apply.' },
] as const;

const propertyUpdates = [
  { to: '/learn/property-tax-deadlines', label: 'Property-tax deadlines', body: 'The dates that can change a homeowner’s next move.' },
  { to: '/learn/over-65-property-tax-guide', label: 'Age-65 property-tax relief', body: 'Exemptions, tax ceilings, installments and deferral basics.' },
  { to: '/learn/disabled-veteran-property-tax-benefits', label: 'Disabled-veteran benefits', body: 'A focused guide to Texas property-tax relief for qualifying veterans and survivors.' },
  { to: '/learn/homebuyer-property-tax-checklist', label: 'Homebuyer property-tax checklist', body: 'What to verify before relying on the seller’s current tax bill.' },
] as const;

export const Route = createFileRoute('/property')({
  head: () => ({
    meta: buildMeta(texasDefinedBrand, { canonicalPath, title: 'Texas Property & Homeowner Guide', description }),
    links: [canonicalLink(texasDefinedBrand, canonicalPath)],
    scripts: [jsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'CollectionPage', '@id': `${pageUrl}#page`, url: pageUrl, name: 'Texas Property & Homeowner Guide', description, isPartOf: { '@id': `${absoluteUrl(texasDefinedBrand, '/')}#website` }, publisher: { '@id': `${absoluteUrl(texasDefinedBrand, '/')}#organization` }, mainEntity: { '@id': `${pageUrl}#guides` } },
        { '@type': 'ItemList', '@id': `${pageUrl}#guides`, name: 'Texas property guides', numberOfItems: popularGuides.length, itemListElement: popularGuides.map((guide, index) => ({ '@type': 'ListItem', position: index + 1, item: { '@type': 'WebPage', '@id': absoluteUrl(texasDefinedBrand, guide.to), url: absoluteUrl(texasDefinedBrand, guide.to), name: guide.label, description: guide.body } })) },
        { '@type': 'BreadcrumbList', '@id': `${pageUrl}#breadcrumb`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl(texasDefinedBrand, '/') }, { '@type': 'ListItem', position: 2, name: 'Property', item: pageUrl }] },
      ],
    })],
  }),
  component: PropertyHub,
});

function PropertyHub() {
  return <>
    <Container className="pb-12 pt-16 sm:pb-16 sm:pt-24"><p className="eyebrow text-primary">Home & property</p><h1 className="mt-3 max-w-5xl font-display text-5xl leading-[0.98] tracking-tight sm:text-7xl">Own a home in Texas with fewer surprises</h1><p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">From buying and financing a home to official-rate local tax estimates, exemptions, appraisal notices, county offices and long-term ownership costs, this is the starting point for the practical side of Texas property.</p><div className="mt-8 flex flex-wrap gap-3"><Link to="/buying-a-home-in-texas" className="rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Plan a Texas home purchase</Link><Link to="/texas-property-tax-estimator" className="rounded-sm border border-border px-5 py-3 text-sm font-semibold">Estimate local property taxes</Link><Link to="/learn/property-taxes" className="rounded-sm border border-border px-5 py-3 text-sm font-semibold">Understand the tax system</Link></div></Container>

    <section className="border-y border-border bg-muted/35"><Container className="py-12 sm:py-16"><p className="eyebrow text-primary">Start here</p><h2 className="mt-2 font-display text-3xl sm:text-4xl">Four ways into the property section</h2><div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">{startHere.map(item=><Link key={item.to} to={item.to} className="rounded-md border border-border bg-background p-6 transition-colors hover:border-primary/50"><h3 className="font-display text-2xl">{item.label}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{item.body}</p><span className="mt-5 inline-block text-sm font-semibold text-primary">Open →</span></Link>)}</div></Container></section>

    <Container className="py-14 sm:py-20"><p className="eyebrow text-primary">The ownership roadmap</p><h2 className="mt-2 font-display text-3xl sm:text-4xl">Follow the property-tax year in order</h2><ol className="mt-8 grid gap-5 md:grid-cols-2">{roadmap.map(item=><li key={item.number} className="rounded-md border border-border p-6"><span className="eyebrow text-primary">{item.number}</span><h3 className="mt-2 font-display text-2xl">{item.title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{item.body}</p><Link to={item.to} className="mt-4 inline-block text-sm font-semibold text-primary underline">Continue</Link></li>)}</ol></Container>

    <section className="border-y border-border bg-muted/35"><Container className="py-14 sm:py-20"><p className="eyebrow text-primary">Calculators & data tools</p><h2 className="mt-2 font-display text-3xl sm:text-4xl">Put official local rates next to the guide</h2><div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{calculators.map(item=><Link key={item.to} to={item.to} className="rounded-md border border-border bg-background p-5"><h3 className="font-display text-xl">{item.label}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{item.body}</p><span className="mt-4 inline-block text-sm font-semibold text-primary">Open →</span></Link>)}</div><Link to="/property-tax-calculators" className="mt-7 inline-block text-sm font-semibold text-primary underline decoration-primary/40 underline-offset-4">See the full property-tax calculator toolkit →</Link></Container></section>

    <Container className="py-14 sm:py-20"><p className="eyebrow text-primary">Local planning</p><h2 className="mt-2 font-display text-3xl sm:text-4xl">Start with the county or metro you are comparing</h2><p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">Local housing costs change with the address. These starting points connect statewide guidance to parcel-level property-tax selection and Houston-area financing, affordability and insurance planning.</p><div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">{localPlanning.map(item=><Link key={item.to} to={item.to} className="rounded-md border border-border p-5 transition-colors hover:border-primary/50"><h3 className="font-display text-xl">{item.label}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{item.body}</p><span className="mt-4 inline-block text-sm font-semibold text-primary">Open local tool →</span></Link>)}</div></Container>

    <Container className="py-14 sm:py-20">
      <section aria-labelledby="property-location-checks" className="border-y border-border py-10">
        <p className="eyebrow text-primary">Location due diligence</p>
        <h2 id="property-location-checks" className="mt-2 font-display text-3xl sm:text-4xl">Check schools, transport and future road work before choosing an address</h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">The statewide municipality data helps compare areas; a historical mean commute cannot predict your trip. For any candidate address, use these official statewide research tools and confirm the exact location, schedule and service directly. Texas Defined does not submit your address or rank schools or neighborhoods.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <article className="rounded-md border border-border p-5"><h3 className="font-display text-xl">School district and assigned campus</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Start with our <Link to="/find-my-school-district" className="underline">address research guide</Link>. TEA district boundaries are approximate and do not identify school attendance zones. Confirm eligibility and the assigned campus with the district; read official campus information separately.</p><div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold"><a className="underline" href="https://tea.texas.gov/families-and-students/school-district-locator/geographic-data">TEA map limitations →</a><a className="underline" href="https://tea.texas.gov/families-and-students/finding-school-your-child/finding-school">TEA school resources →</a></div></article>
          <article className="rounded-md border border-border p-5"><h3 className="font-display text-xl">Planned road and highway projects</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Search the state project tracker by county or highway. Project status and schedules may change with funding and priorities; planned work is not a promise that travel time will improve.</p><a className="mt-4 inline-block text-sm font-semibold underline" href="https://www.txdot.gov/projects/project-tracker.html">TxDOT Project Tracker →</a></article>
          <article className="rounded-md border border-border p-5"><h3 className="font-display text-xl">Conditions for the trips you actually make</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Check current road conditions, closures and construction before a trial commute, and repeat the trip at your usual travel time. A current incident snapshot is not a typical journey time.</p><a className="mt-4 inline-block text-sm font-semibold underline" href="https://drivetexas.org/">DriveTexas current road map →</a></article>
          <article className="rounded-md border border-border p-5"><h3 className="font-display text-xl">Public transportation availability</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">Use the TxDOT regional provider directory, then verify routes, stops, hours, fares, reservations and accessibility with the operator. A listed county or district does not guarantee service at the property.</p><a className="mt-4 inline-block text-sm font-semibold underline" href="https://www.txdot.gov/discover/texas-transit-agencies.html">TxDOT transit agencies →</a></article>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">Return to the <Link to="/browse/cities" className="underline">statewide city explorer</Link> for historical Census housing and commute context, keeping the official address checks separate.</p>
      </section>
    </Container>

    <Container className="py-14 sm:py-20"><div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-center"><div><p className="eyebrow text-primary">County search</p><h2 className="mt-2 font-display text-3xl sm:text-4xl">Property taxes are local. Start with the county.</h2><p className="mt-4 text-base leading-7 text-muted-foreground">Texas Defined connects all 254 counties to local property-tax research. County pages now include finalized reported county, school, city and special-district rates alongside appraisal, exemption, protest and payment resources.</p><div className="mt-6 flex flex-wrap gap-3"><Link to="/browse/counties" className="rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Find your county</Link><Link to="/property-tax/counties" className="rounded-sm border border-border px-5 py-3 text-sm font-semibold">Browse county tax guides</Link></div></div><div className="rounded-md border border-border p-6"><p className="eyebrow text-primary">What to have ready</p><ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground"><li>Property address or appraisal account number</li><li>Latest appraisal notice</li><li>Current exemptions and taxable values</li><li>Exact city, school district and special-district membership</li><li>Most recent tax bill or escrow analysis</li></ul></div></div></Container>

    <section className="border-y border-border bg-muted/35"><Container className="py-14 sm:py-20"><p className="eyebrow text-primary">Most-used guides</p><h2 className="mt-2 font-display text-3xl sm:text-4xl">The core property library</h2><div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{popularGuides.map(guide=><Link key={guide.to} to={guide.to} className="rounded-md border border-border bg-background p-5"><h3 className="font-display text-xl">{guide.label}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{guide.body}</p><span className="mt-4 inline-block text-sm font-semibold text-primary">Read the guide →</span></Link>)}</div></Container></section>

    <Container className="py-14 sm:py-20"><div className="grid gap-10 lg:grid-cols-2"><section><p className="eyebrow text-primary">Latest updates</p><h2 className="mt-2 font-display text-3xl">What changed in this section</h2><div className="mt-6 space-y-4">{updates.map(item=><article key={item.label} className="border-t border-border pt-4"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{item.date}</p><h3 className="mt-1 font-display text-xl">{item.label}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p></article>)}</div></section><section><p className="eyebrow text-primary">Property updates</p><h2 className="mt-2 font-display text-3xl">Current guides worth checking</h2><div className="mt-6 grid gap-4 sm:grid-cols-2">{propertyUpdates.map(item=><Link key={item.to} to={item.to} className="rounded-md border border-border p-5"><h3 className="font-display text-xl">{item.label}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.body}</p></Link>)}</div></section></div></Container>
  </>;
}
