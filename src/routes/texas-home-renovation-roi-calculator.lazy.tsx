import {createLazyFileRoute, Link} from '@tanstack/react-router';
import {CalculatorPage} from '@/components/calculators/CalculatorPage';
import {RenovationReturnCalculator} from '@/components/calculators/SellerPlanningCalculators';
import {RENOVATION_FAQS,RENOVATION_SOURCES,SELLER_PLANNING_REVIEW} from '@/data/seller-planning-calculators';
export const Route = createLazyFileRoute('/texas-home-renovation-roi-calculator')({component:RenovationPage});
function RenovationPage(){return <CalculatorPage eyebrow="Texas home improvement planning" title="Texas Home Renovation ROI Calculator" description="Compare renovation spending, resale price lift and incremental selling costs with three editable scenarios. See break-even and negative returns." quickAnswer={{title:"Compare financial impact, not a home appraisal",items:RENOVATION_FAQS.slice(0,4).map(item=>({...item}))}}>
  <RenovationReturnCalculator/>
  <section className="mt-12 space-y-5 border-t border-border pt-8 leading-7 text-muted-foreground"><h2 className="font-display text-3xl">Decide whether a project could pay back at resale</h2>
  <p>A renovation can improve utility and comfort without repaying the spending when the home sells. Enter the project budget, contingency, carrying costs while work is underway, and incremental selling costs that would differ from a no-project sale. Use low, middle and high assumptions for how much the final sale price might differ from a comparable as-is sale. A negative value represents a possible lower price, not an error.</p>
  <p>Gross cost recoupment = resale-price change divided by project, contingency and carrying cost. Net impact = the resale price change less all project costs and the extra sale-based or fixed selling fees. The return percentage divides that net impact by project cost. Zero project cost has no defined percentage return.</p>
  <p>For example, an $18,000 project plus $2,000 contingency and $600 holding costs has a $20,600 modeled project cost. If the home sells for $18,000 more and the incremental sale-based fee is 4%, the additional fee is $720 and the net financial impact is a $3,320 loss. At that fee assumption, price lift must be about $21,458.33 to break even. The result is not a prediction or a typical remodeling rate.</p>
  <p>Use itemized contractor bids and local comparable-sale evidence. Scope, condition, quality, permits and market timing matter. Keep safety work, necessary repairs and personal enjoyment separate from any projected financial return. For an actual sale, do not subtract an entire brokerage fee again from the incremental price change; enter only the change in costs caused by the project.</p>
  <p>Taxable gain is separate from resale ROI. Some eligible lasting improvements may increase adjusted basis, whereas maintenance and repair treatment differs. This tool cannot determine tax basis, tax liability, permits, appraised value or future price; review the applicable contract and IRS guidance with qualified professionals.</p></section>
  <section className="mt-12 border-t border-border pt-8"><h2 className="font-display text-3xl">Continue planning</h2>
  <ul className="mt-4 space-y-3 list-disc pl-6 text-primary">
    <li><Link to="/texas-closing-cost-calculator">Texas closing cost calculator — separate the buyer and seller costs before payoff</Link></li>
    <li><Link to="/texas-mortgage-calculator">Texas mortgage calculator — estimate payment on a future purchase</Link></li>
    <li><Link to="/article/$slug" params={{slug:'texas-closing-costs-guide'}}>Texas closing costs guide — understand settlement and contract charges</Link></li>
    <li><Link to="/property">Texas property guides</Link></li>
    <li><a href="/texas-seller-net-proceeds-calculator" className="underline">Estimate full seller cash after mortgage payoff</a></li>
  </ul></section>
  <section className="mt-12 border-t border-border pt-8"><h2 className="font-display text-3xl">Frequently asked questions</h2><div className="mt-6 divide-y divide-border">{RENOVATION_FAQS.map(f=><div key={f.question} className="py-5"><h3 className="font-display text-xl">{f.question}</h3><p className="mt-2 leading-7 text-muted-foreground">{f.answer}</p></div>)}</div></section>
  <section className="mt-12 border-t border-border pt-8"><h2 className="font-display text-3xl">Sources and assumptions</h2><p className="mt-3 text-sm text-muted-foreground">Sources checked {SELLER_PLANNING_REVIEW}. Update your entries whenever a contract, quote or current tax estimate changes.</p><ul className="mt-4 space-y-4">{RENOVATION_SOURCES.map(s=><li key={s.url}><a href={s.url} className="font-medium text-primary underline">{s.name}</a><p className="mt-1 text-sm text-muted-foreground">{s.note}</p></li>)}</ul></section>
</CalculatorPage>}
