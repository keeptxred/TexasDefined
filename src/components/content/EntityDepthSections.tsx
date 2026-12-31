import { AlvinHistoricalPhotographs } from "@/components/editorial/AlvinHistoricalPhotographs";
import { getCityAuthorityProfile } from '@/data/city-authority-profiles';
import { getCityIndustryPaths } from '@/data/city-industry-paths';
import { canonicalEntityPath, type RankedRelatedEntity } from '@/data/knowledge-graph/relationships';
import type { TexasEntityRecord } from '@/data/knowledge-graph/types';

const governmentKinds = new Set(['agency', 'appraisal-district', 'tax-office', 'county-clerk', 'dps-office']);
const eventKinds = new Set(['fair', 'rodeo', 'festival', 'holiday-event', 'sporting-event']);
const outdoorKinds = new Set(['state-park', 'national-park', 'natural-area', 'attraction', 'destination', 'river', 'lake', 'spring', 'cavern']);
const historyKinds = new Set(['historic-site', 'mission', 'battlefield', 'museum']);
const sportsKinds = new Set(['sports-venue', 'stadium', 'arena', 'ballpark', 'racetrack']);
const fishingKinds = new Set(['fishing-species', 'fish-species', 'fishing-lake', 'fishing']);
const CITY_RELOCATION_LINKS = [
  { href: '/compare-texas-cities', label: 'Compare Texas cities', copy: 'Put this city beside other Texas places using the same relocation research framework instead of comparing reputation alone.' },
  { href: '/texas-cost-of-living-calculator', label: 'Cost-of-living planner', copy: 'Replace broad averages with your household spending, housing assumptions, transportation and recurring local costs.' },
  { href: '/texas-salary-comparison-by-city', label: 'Salary planning', copy: 'Work backward from the household budget and compare income needs across the Texas places still on your shortlist.' },
  { href: '/find-my-school-district', label: 'School-district lookup', copy: 'Research the district for an address; maps are approximate, and the school district must confirm campus attendance assignments.' },
  { href: '/find-my-utilities', label: 'Utility lookup', copy: 'Verify electric, water and sewer service for the address instead of assuming every property in the city uses the same provider.' },
  { href: '/find-my-property-tax', label: 'Property-tax research', copy: 'Identify the appraisal district, tax office and local taxing-unit stack for the property you are considering.' },
  { href: '/texas-home-insurance-calculator', label: 'Home-insurance planning', copy: 'Estimate the insurance side of the housing budget, then replace planning assumptions with property-specific quotes.' },
  { href: '/moving-to-texas#address-research-desk', label: 'Exact-address research', copy: 'Resolve geography first, then verify schools, utilities, tax responsibility, flood context and other address-dependent questions.' },
] as const;

const CITY_RESOURCE_LINKS = [
  { href: '/moving-to-texas', label: 'Moving to Texas', copy: 'Relocation context, statewide systems and the decisions that apply before you narrow down to one city.' },
  { href: '/texas-industries', label: 'Texas industries', copy: 'Move from the city to the statewide industry system, then follow individual sectors, regional hubs and official source notes.' },
  { href: '/moving-to-texas-checklist', label: 'Moving checklist', copy: 'A practical checklist for licenses, vehicles, utilities, schools, records and other move-related tasks.' },
  { href: '/property-tax-guides', label: 'Property-tax guides', copy: 'Understand Texas appraisal, exemptions, protests, taxing units and the difference between valuation and collection.' },
  { href: '/property-tax-calculators', label: 'Property-tax calculators', copy: 'Use the TexasDefined calculator hub when comparing the property-tax side of a move or home purchase.' },
  { href: '/find-my-school-district', label: 'Find my school district', copy: 'Check the school-district lookup instead of assuming a city name determines the district serving an address.' },
  { href: '/texas-toll-tags', label: 'Texas toll tags', copy: 'Compare statewide toll-tag systems and understand where regional toll networks overlap.' },
  { href: '/texas-dmv', label: 'Texas DMV guide', copy: 'Start with the statewide vehicle reference for registration, titles and related Texas motor-vehicle tasks.' },
  { href: '/explore/food-bbq', label: 'Texas food & barbecue', copy: 'Use the verified food-destination hub to connect city planning with Texas restaurant history, regional food traditions and road-trip stops.' },
  { href: '/explore/trip-planner', label: 'Texas trip planner', copy: 'Turn the city into a travel base and discover destinations through the broader TexasDefined planning system.' },
] as const;

export function EntityDepthSections({ entity, related }: { entity: TexasEntityRecord; related: RankedRelatedEntity[] }) {
  if (entity.kind === 'county') return null;

  const countyName = entity.countySlug ? `${title(entity.countySlug)} County` : null;
  const regionName = entity.region ? title(entity.region) : null;
  // Generic attraction/museum boilerplate is not evidence about the place.
  // Keep decision-specific jurisdiction and relocation help for cities and offices.
  const needsServiceDecisionGuidance = entity.kind === 'city' || governmentKinds.has(entity.kind);
  const cityProfile = entity.kind === 'city' ? getCityAuthorityProfile(entity.slug) : undefined;
  const editorial = cityProfile?.editorial;
  const contextItems = editorial?.intro ?? (needsServiceDecisionGuidance ? buildContextItems(entity, countyName, regionName) : []);
  const practicalItems = needsServiceDecisionGuidance ? practicalChecklist(entity) : [];
  const allQuestions = editorial?.faqs ?? (needsServiceDecisionGuidance ? quickAnswers(entity, countyName, regionName) : []);
  // The Van visitor answer section owns location and local-identity questions.
  // Keep distinct government-source and relocation questions here.
  const questions = entity.kind === 'city' && entity.slug === 'van'
    ? allQuestions.filter(({ question }) => !['Where is '+entity.name+'?', 'What is '+entity.name+' known for?'].includes(question))
    : allQuestions;
  const cityRelatedItems = entity.kind === 'city'
    ? related.filter((item) => isLocalCityRelationship(item) && !governmentKinds.has(item.entity.kind))
    : [];
  const relatedItems = (entity.kind === 'city' ? cityRelatedItems : related).slice(0, 6);
  const cityIndustryPaths = entity.kind === 'city' ? getCityIndustryPaths(entity.slug) : [];
  const cityDiscoveryItems = entity.kind === 'city'
    ? cityRelatedItems.filter((item) => isNearbyCityRelationship(item) &&
        item.entity.kind !== 'city'
        && item.entity.kind !== 'county'
        && item.entity.kind !== 'metro-area'
        && item.entity.kind !== 'region',
      ).slice(0, 6)
    : [];
  const cityRelocationHref = entity.kind === 'city' && cityProfile
    ? `/moving-to-texas?saveCity=${encodeURIComponent(entity.name)}#my-texas-move`
    : null;

  return <>
    {entity.slug === "vernon" && cityProfile?.hero ? <figure className="my-8 overflow-hidden border border-border bg-muted/20">
      <img src={cityProfile.hero.src} alt={cityProfile.hero.alt} width={2592} height={1944} className="aspect-[16/9] w-full object-cover" loading="eager" decoding="async" fetchPriority="high" />
      <figcaption className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs leading-5 text-muted-foreground">
        <span>{cityProfile.hero.alt} · Cropped to fit</span>
        <span><a href={cityProfile.hero.sourceUrl} className="underline">Billy Hathorn · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" className="underline">CC BY-SA 3.0</a></span>
      </figcaption>
    </figure> : null}
    {contextItems.length > 0 ? <section className="border-b border-border py-12" aria-labelledby="entity-context-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Use this guide</p>
          <h2 id="entity-context-heading" className="mt-2 font-display text-4xl">{editorial?.headline ?? `What to know about ${entity.name}`}</h2>
        </div>
        <div className="max-w-3xl space-y-4 text-base leading-7 text-muted-foreground">
          {contextItems.map((item) => <p key={item}>{item}</p>)}
        </div>
      </div>
    </section> : null}

    {entity.slug === "vernon" && questions.length ? <section className="border-b border-border py-12" aria-labelledby="entity-answers-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Quick answers</p>
          <h2 id="entity-answers-heading" className="mt-2 font-display text-4xl">Common questions about {entity.name}</h2>
        </div>
        <div className="max-w-3xl divide-y divide-border border-y border-border">
          {questions.map(({ question, answer }) => <div key={question} className="py-6"><h3 className="font-display text-2xl">{question}</h3><p className="mt-3 text-base leading-7 text-muted-foreground">{answer}</p>{editorial?.faqs.find(faq => faq.question === question)?.href && <a className="mt-2 inline-block text-sm text-primary underline underline-offset-4" href={editorial.faqs.find(faq => faq.question === question)?.href}>Verify this answer</a>}</div>)}
        </div>
      </div>
    </section> : null}

    {cityProfile ? <section className="border-b border-border py-12" aria-labelledby="city-systems-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Local systems</p>
          <h2 id="city-systems-heading" className="mt-2 font-display text-4xl">{entity.slug === 'vernon' ? 'Vernon in pictures and facts' : `${entity.name} systems at a glance`}</h2>
        </div>
        <div>
          {entity.slug === "van" && cityProfile.supportingPhoto ? <figure className="mb-8 overflow-hidden border border-border bg-muted/20">
            <img src={"/media/remote?url=" + encodeURIComponent(cityProfile.supportingPhoto.src)} alt={cityProfile.supportingPhoto.alt} width={cityProfile.supportingPhoto.width} height={cityProfile.supportingPhoto.height} className="h-auto w-full" loading="eager" decoding="async" />
            <figcaption className="px-4 py-3 text-xs leading-5 text-muted-foreground">{cityProfile.supportingPhoto.alt}. Photograph: <a href={cityProfile.supportingPhoto.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{cityProfile.supportingPhoto.credit}</a> · <a href={cityProfile.supportingPhoto.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{cityProfile.supportingPhoto.license}</a>.</figcaption>
          </figure> : null}
          {cityProfile.hero && entity.slug !== "vernon" ? <figure className="mb-8 overflow-hidden border border-border bg-muted/20">
            <img src={cityProfile.hero.src} alt={cityProfile.hero.alt} className="aspect-video w-full object-cover" loading="lazy" decoding="async" />
            {(cityProfile.hero.credit || cityProfile.hero.sourceUrl) ? <figcaption className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs leading-5 text-muted-foreground">
              <span>{cityProfile.hero.alt}</span>
              {cityProfile.hero.sourceUrl ? <a href={cityProfile.hero.sourceUrl} target="_blank" rel="noreferrer noopener" className="font-semibold text-primary underline underline-offset-4">{cityProfile.hero.credit ?? 'Image source'} ↗</a> : cityProfile.hero.credit}
            </figcaption> : null}
          </figure> : null}
          {entity.slug === "alvin" ? <AlvinHistoricalPhotographs includeDepot={false} /> : null}
          {entity.slug !== "van" && cityProfile.supportingPhoto ? <figure className="mb-8 max-w-xl overflow-hidden border border-border bg-muted/20">
            <img src={entity.slug === "alvin" ? "/media/remote?url=" + encodeURIComponent(cityProfile.supportingPhoto.src) : cityProfile.supportingPhoto.src} alt={cityProfile.supportingPhoto.alt} width={cityProfile.supportingPhoto.width} height={cityProfile.supportingPhoto.height} className="h-auto w-full" loading="lazy" decoding="async" />
            <figcaption className="px-4 py-3 text-xs leading-5 text-muted-foreground">{cityProfile.supportingPhoto.alt}. Photograph: <a href={cityProfile.supportingPhoto.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">{cityProfile.supportingPhoto.credit}</a> · <a href={cityProfile.supportingPhoto.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{cityProfile.supportingPhoto.license}</a>.</figcaption>
          </figure> : null}
          <div className="grid gap-px border-y border-border bg-border sm:grid-cols-2">
            <div className="bg-background py-5 pr-5 sm:pr-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">2020 Census population</p>
              <strong className="mt-2 block font-display text-4xl">{cityProfile.population2020.toLocaleString('en-US')}</strong>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">Official decennial Census count, kept as the stable baseline for long-term comparisons.</p>
            </div>
            <div className="bg-background py-5 sm:pl-6">
              {cityProfile.populationEstimate ? <>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{cityProfile.populationEstimate.year} Census estimate</p>
                <strong className="mt-2 block font-display text-4xl">{cityProfile.populationEstimate.value.toLocaleString('en-US')}</strong>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">Population estimate as of {cityProfile.populationEstimate.asOf}; estimates are distinct from the decennial Census count.</p>
              </> : <>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Current population</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">Use the Census source for the newest published estimate. This page does not invent a current number when a newer estimate has not been verified in the city profile.</p>
              </>}
              <a className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4" href={cityProfile.censusUrl} target="_blank" rel="noreferrer noopener">U.S. Census Bureau source ↗</a>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {cityProfile.systems.map((system) => <article key={system.title} className="border border-border p-5">
              <h3 className="font-display text-2xl leading-tight">{system.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{system.summary}</p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                {system.links.map((link) => link.href.startsWith('/')
                  ? <a key={link.href} className="text-sm font-semibold text-primary underline underline-offset-4" href={link.href}>{link.label} →</a>
                  : <a key={link.href} className="text-sm font-semibold text-primary underline underline-offset-4" href={link.href} target="_blank" rel="noreferrer noopener">{link.label} ↗</a>)}
              </div>
            </article>)}
          </div>
        </div>
      </div>
    </section> : null}

    {entity.kind === 'city' ? <section className="border-b border-border py-12" aria-labelledby="city-jurisdiction-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">County & jurisdiction</p>
          <h2 id="city-jurisdiction-heading" className="mt-2 font-display text-4xl">Know which local government applies</h2>
        </div>
        <div className="max-w-3xl">
          {cityProfile?.jurisdiction ? <>
            <p className="text-base leading-7 text-muted-foreground">{cityProfile.jurisdiction.note}</p>
            <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={`Counties containing parts of ${entity.name}`}>
              {cityProfile.jurisdiction.counties.map((county) => <span key={county} className="border border-border px-3 py-2 text-sm font-medium">{county}</span>)}
            </div>
            {cityProfile.jurisdiction.sourceUrl ? <a className="mt-5 inline-block text-sm font-semibold text-primary underline underline-offset-4" href={cityProfile.jurisdiction.sourceUrl} target="_blank" rel="noreferrer noopener">Official jurisdiction source ↗</a> : null}
          </> : <p className="text-base leading-7 text-muted-foreground">
            {countyName ? `${countyName} is the primary county context stored for this city page, but a city name or mailing address should not be treated as proof of county, school-district, appraisal-district or utility jurisdiction. Verify the exact address before using a local office, tax record, school boundary or service provider.` : `City, county, school-district, appraisal-district and utility boundaries are separate systems. Verify the exact address before relying on a local jurisdiction or service provider.`}
          </p>}
          {cityProfile ? <aside className="mt-7 border-t border-border pt-6" aria-labelledby="city-address-verification-title">
            <h3 id="city-address-verification-title" className="font-display text-2xl leading-tight">Verify the actual property address</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">A school district boundary is not the same as a campus attendance zone. The Texas Education Agency warns that its digital district maps are approximate and do not determine which school a child may attend; ask the serving district to confirm enrollment and campus assignment. Texas property-tax bills can include several separate local taxing units, so a published city tax rate is not the total rate for every address.</p>
            <ul className="mt-4 space-y-2 text-sm font-semibold">
              <li><a className="text-[#8c3e23] underline underline-offset-4" href="https://tea.texas.gov/families-and-students/school-district-locator/school-district-locator-faq" target="_blank" rel="noreferrer noopener">Texas Education Agency: district boundaries and attendance zones ↗</a></li>
              <li><a className="text-[#8c3e23] underline underline-offset-4" href="https://comptroller.texas.gov/taxes/property-tax/rates/" target="_blank" rel="noreferrer noopener">Texas Comptroller: local tax rates by taxing unit ↗</a></li>
            </ul>
          </aside> : null}
        </div>
      </div>
    </section> : null}

    {entity.kind === 'city' && entity.slug === 'van' ? <section className="border-b border-border py-10" aria-labelledby="van-questions">
      <p className="eyebrow text-primary">Plan your trip · researched December 7, 2026</p>
      <h2 id="van-questions" className="mt-2 font-display text-3xl">Van, Texas: common visitor questions</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <article><h3 className="font-display text-xl">Where is Van, Texas?</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">Van is in eastern Van Zandt County on Interstate 20, about 72 miles from Dallas and 26 miles from Tyler according to the city. It is a practical gateway toward the Piney Woods, not an official exclusive designation.</p><a className="text-sm text-primary underline" href="https://www.vantx.gov/">City location source</a></article>
        <article><h3 className="font-display text-xl">What is Van known for?</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">The October 1929 Jarman discovery transformed Van into an oil town. The historic warehouse museum interprets that development and the July 1930 rail spur.</p><a className="text-sm text-primary underline" href="/destination/van-area-oil-and-historical-museum">Oil museum visitor and history guide</a></article>
        <article><h3 className="font-display text-xl">What can I do on a half-day visit?</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">The City Secretary confirmed regular museum hours and its Redwood Street address on December 31, 2026; call before traveling to verify holiday exceptions and entrance details. Visit the Jarman marker from public space and continue to McMillan Park or Van City Park; allow separate driving time.</p><a className="text-sm text-primary underline" href="https://vantexas.org/2169/Parks-Recreation">City parks source</a></article>
        <article><h3 className="font-display text-xl">Can I combine Van with Canton or Tyler?</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">Yes. Canton is a separate westbound stop for First Monday and county history; Tyler is eastbound toward East Texas parks. Check each destination's opening schedule.</p><a className="text-sm text-primary underline" href="/county/van-zandt">Van Zandt County trip guide</a></article>
      </div>
    </section> : null}
    {cityProfile?.districts?.length ? <section className="border-b border-border py-12" aria-labelledby="city-districts-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Neighborhoods & districts</p>
          <h2 id="city-districts-heading" className="mt-2 font-display text-4xl">How to read {entity.name}</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {cityProfile.districts.map((district) => <article key={district.name} className="border border-border p-5"><h3 className="font-display text-2xl leading-tight">{district.name}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{district.summary}</p></article>)}
        </div>
      </div>
    </section> : null}

    {cityProfile?.featured?.length ? <section className="border-b border-border py-12" aria-labelledby="city-featured-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Start here</p>
          <h2 id="city-featured-heading" className="mt-2 font-display text-4xl">Best first stops and planning guides</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cityProfile.featured.map((feature) => <a key={`${feature.href}:${feature.title}`} href={feature.href} className="overflow-hidden border border-border hover:border-primary/60">
            {feature.image ? <img src={feature.image.src} alt={feature.image.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" decoding="async" /> : null}
            <span className="block p-5">
              {feature.eyebrow ? <span className="eyebrow text-primary">{feature.eyebrow}</span> : null}
              <strong className="mt-2 block font-display text-2xl leading-tight">{feature.title}</strong>
              <span className="mt-3 block text-sm leading-6 text-muted-foreground">{feature.summary}</span>
              <span className="mt-4 block text-sm font-semibold text-primary">Open guide →</span>
            </span>
          </a>)}
        </div>
      </div>
    </section> : null}

    {cityProfile?.tripPlanning ? <section className="border-b border-border py-12" aria-labelledby="city-trip-planning-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Plan your visit</p>
          <h2 id="city-trip-planning-heading" className="mt-2 font-display text-4xl">Build a better {entity.name} trip</h2>
        </div>
        <div className="space-y-10">
          <div>
            <h3 className="font-display text-2xl">First-time plan</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {cityProfile.tripPlanning.firstTime.map((item) => item.href
                ? <a key={item.title} href={item.href} className="border border-border p-5 hover:border-primary/60"><strong className="font-display text-xl leading-tight">{item.title}</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">{item.summary}</span><span className="mt-3 block text-sm font-semibold text-primary">Open guide →</span></a>
                : <article key={item.title} className="border border-border p-5"><strong className="font-display text-xl leading-tight">{item.title}</strong><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.summary}</p></article>)}
            </div>
          </div>
          <div>
            <h3 className="font-display text-2xl">Where to stay</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Choose an area around the places you will actually visit instead of choosing a hotel by city name alone. These are planning areas, not hotel rankings.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {cityProfile.tripPlanning.stayAreas.map((item) => <article key={item.title} className="border border-border p-5"><strong className="font-display text-xl leading-tight">{item.title}</strong><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.summary}</p></article>)}
            </div>
            {entity.slug === "van" && <div data-stay-nearby-slot role="group" aria-label="Optional hotel planning for Van" />}
          </div>
          <div>
            <h3 className="font-display text-2xl">Free things to do</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">These public spaces and self-guided ideas can keep a city day inexpensive. Parking, special events, rentals or adjacent attractions can still carry fees.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {cityProfile.tripPlanning.freeThings.map((item) => item.href
                ? <a key={item.title} href={item.href} className="border border-border p-5 hover:border-primary/60"><strong className="font-display text-xl leading-tight">{item.title}</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">{item.summary}</span><span className="mt-3 block text-sm font-semibold text-primary">Open guide →</span></a>
                : <article key={item.title} className="border border-border p-5"><strong className="font-display text-xl leading-tight">{item.title}</strong><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.summary}</p></article>)}
            </div>
          </div>
          <div>
            <h3 className="font-display text-2xl">Family-friendly plan</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Use these clusters to reduce cross-city driving and balance major attractions with parks, breaks and weather-aware stops. Verify age, height, admission and reservation rules with the attraction itself.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {cityProfile.tripPlanning.family.map((item) => item.href
                ? <a key={item.title} href={item.href} className="border border-border p-5 hover:border-primary/60"><strong className="font-display text-xl leading-tight">{item.title}</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">{item.summary}</span><span className="mt-3 block text-sm font-semibold text-primary">Open guide →</span></a>
                : <article key={item.title} className="border border-border p-5"><strong className="font-display text-xl leading-tight">{item.title}</strong><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.summary}</p></article>)}
            </div>
          </div>
          <div>
            <h3 className="font-display text-2xl">Getting around</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">These are visitor-planning patterns, not live schedules. Recheck transit service, construction, event traffic, parking and road conditions for the day you travel.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {cityProfile.tripPlanning.gettingAround.map((item) => <article key={item.title} className="border border-border p-5"><strong className="font-display text-xl leading-tight">{item.title}</strong><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.summary}</p>{item.href ? <a href={item.href} className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4">{item.title} — source and planning details</a> : null}</article>)}
            </div>
          </div>
          <div>
            <h3 className="font-display text-2xl">Shopping & entertainment</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">Choose one district that already fits the rest of the day. This avoids turning dining, shopping or nightlife into another long cross-city transfer.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {cityProfile.tripPlanning.shoppingEntertainment.map((item) => item.href
                ? <a key={item.title} href={item.href} className="border border-border p-5 hover:border-primary/60"><strong className="font-display text-xl leading-tight">{item.title}</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">{item.summary}</span><span className="mt-3 block text-sm font-semibold text-primary">Open guide →</span></a>
                : <article key={item.title} className="border border-border p-5"><strong className="font-display text-xl leading-tight">{item.title}</strong><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.summary}</p></article>)}
            </div>
          </div>
        </div>
      </div>
    </section> : null}

    {cityDiscoveryItems.length ? <section className="border-b border-border py-12" aria-labelledby="city-discovery-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Explore nearby</p>
          <h2 id="city-discovery-heading" className="mt-2 font-display text-4xl">Places connected to {entity.name}</h2>
        </div>
        <div>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">Use these place and attraction guides to turn the city page into an actual itinerary. The list favors verified nearby entities instead of unrelated statewide links.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cityDiscoveryItems.map(({ entity: candidate }) => <a key={candidate.id} href={canonicalEntityPath(candidate)} className="border border-border p-5 hover:border-primary/60"><span className="eyebrow text-primary">{title(candidate.kind)}</span><strong className="mt-2 block font-display text-xl leading-tight">{candidate.name}</strong><span className="mt-3 block text-sm font-semibold text-primary">Open guide →</span></a>)}
          </div>
        </div>
      </div>
    </section> : null}

    {cityIndustryPaths.length ? <section className="border-b border-border py-12" aria-labelledby="city-industries-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Jobs & industry</p>
          <h2 id="city-industries-heading" className="mt-2 font-display text-4xl">Industry pathways for {entity.name}</h2>
        </div>
        <div>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">These links connect {entity.name} to statewide sector guides where the regional relationship is clear. They are research paths, not employer rankings: use the sector page for the larger Texas system and local sources to verify a specific company, facility or opening.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {cityIndustryPaths.map((industry) => <a key={industry.href} href={industry.href} className="border border-border p-5 hover:border-primary/60"><strong className="font-display text-xl leading-tight">{industry.label}</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">{industry.context}</span><span className="mt-3 block text-sm font-semibold text-primary">Explore sector →</span></a>)}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold">
            <a href="/texas-industries" className="text-primary underline decoration-primary/40 underline-offset-4">View all Texas industries →</a>
            <a href="/article/texas-jobs-economy-industries" className="text-primary underline decoration-primary/40 underline-offset-4">Texas jobs & economy overview →</a>
            <a href="/made-in-texas" className="text-primary underline decoration-primary/40 underline-offset-4">Made in Texas directory →</a>
          </div>
        </div>
      </div>
    </section> : null}

    {practicalItems.length > 0 ? <section className="border-b border-border py-12" aria-labelledby="entity-practical-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Practical details</p>
          <h2 id="entity-practical-heading" className="mt-2 font-display text-4xl">What to verify before you go or act</h2>
        </div>
        <div>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">Some facts change much faster than a place's history or location. Use the checklist below to confirm what matters for your specific visit, transaction or request.</p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {practicalItems.map(({ title: itemTitle, copy }) => <li key={itemTitle} className="border border-border p-5"><strong className="font-display text-xl">{itemTitle}</strong><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></li>)}
          </ul>
        </div>
      </div>
    </section> : null}

    {cityRelocationHref ? <section className="border-b border-border py-12" aria-labelledby="city-relocation-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Relocation snapshot</p>
          <h2 id="city-relocation-heading" className="mt-2 font-display text-4xl">Plan a move to {entity.name}</h2>
        </div>
        <div>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">
            Start with {entity.name} as a candidate, then move from city-level context to the exact address before making a housing decision.
            {countyName ? ` Verify ${countyName} and every property-specific jurisdiction for the address.` : ''}
            {regionName ? ` Use the wider ${regionName} context when comparing work corridors, airports and nearby communities.` : ''}
          </p>
          <a href={cityRelocationHref} className="mt-5 inline-block text-sm font-semibold text-primary underline underline-offset-4" rel="nofollow">Add {entity.name} to My Texas Move →</a>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {CITY_RELOCATION_LINKS.map((resource) => <a key={resource.href} href={resource.href} className="border border-border p-5 hover:border-primary/60"><strong className="font-display text-xl leading-tight">{resource.label}</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">{resource.copy}</span><span className="mt-3 block text-sm font-semibold text-primary">Open tool →</span></a>)}
          </div>
        </div>
      </div>
    </section> : null}

    {entity.kind === 'city' ? <section className="border-b border-border py-12" aria-labelledby="city-resource-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Plan, move & live</p>
          <h2 id="city-resource-heading" className="mt-2 font-display text-4xl">Plan a move, home search or trip in {entity.name}</h2>
        </div>
        <div>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">Use these tools when your question shifts from “What is {entity.name} like?” to a concrete decision about moving, housing costs, schools, driving or a trip. Address-level tools matter because city names do not determine every local jurisdiction or service boundary.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {CITY_RESOURCE_LINKS.map((resource) => <a key={resource.href} href={resource.href} className="border border-border p-5 hover:border-primary/60"><strong className="font-display text-xl leading-tight">{resource.label}</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">{resource.copy}</span><span className="mt-3 block text-sm font-semibold text-primary">Open guide →</span></a>)}
          </div>
        </div>
      </div>
    </section> : null}

    {entity.slug !== "vernon" && questions.length ? <section className="border-b border-border py-12" aria-labelledby="entity-answers-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Quick answers</p>
          <h2 id="entity-answers-heading" className="mt-2 font-display text-4xl">Common questions about {entity.name}</h2>
        </div>
        <div className="max-w-3xl divide-y divide-border border-y border-border">
          {questions.map(({ question, answer }) => <div key={question} className="py-6"><h3 className="font-display text-2xl">{question}</h3><p className="mt-3 text-base leading-7 text-muted-foreground">{answer}</p>{editorial?.faqs.find(faq => faq.question === question)?.href && <a className="mt-2 inline-block text-sm text-primary underline underline-offset-4" href={editorial.faqs.find(faq => faq.question === question)?.href}>Verify this answer</a>}</div>)}
        </div>
      </div>
    </section> : null}

    {relatedItems.length ? <section className="border-b border-border py-12" aria-labelledby="entity-connections-heading">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <div>
          <p className="eyebrow text-primary">Build the picture</p>
          <h2 id="entity-connections-heading" className="mt-2 font-display text-4xl">Related guides and places</h2>
        </div>
        <div>
          <p className="max-w-3xl text-base leading-7 text-muted-foreground">Continue with the county, region, nearby places and subject guides that add useful context to {entity.name}. These are supporting references for the next question, not a generic list of links.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedItems.map(({ entity: candidate }) => <a key={candidate.id} href={canonicalEntityPath(candidate)} className="border border-border p-5 hover:border-primary/60"><span className="eyebrow text-primary">{title(candidate.kind)}</span><strong className="mt-2 block font-display text-xl leading-tight">{candidate.name}</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">Open the related guide →</span></a>)}
          </div>
        </div>
      </div>
    </section> : null}
  </>;
}

function isLocalCityRelationship(item: RankedRelatedEntity) {
  return item.reasons.some((reason) =>
    reason === 'direct relationship'
    || reason === 'incoming relationship'
    || reason === 'same county'
    || reason === 'within 25 miles'
    || reason === 'within 75 miles',
  );
}

function isNearbyCityRelationship(item: RankedRelatedEntity) {
  return item.reasons.some((reason) =>
    reason === 'same county'
    || reason === 'within 25 miles',
  );
}

function buildContextItems(entity: TexasEntityRecord, countyName: string | null, regionName: string | null) {
  const placeContext = [countyName, regionName ? `${regionName} Texas` : null].filter(Boolean).join(' in ');

  if (governmentKinds.has(entity.kind)) {
    return [
      `${entity.name} is a practical public-service reference. Use it to understand what the office or agency handles, identify the official source, and reach the correct government website when you need to complete a transaction or verify a rule.`,
      entity.kind === 'appraisal-district'
        ? `Appraisal districts determine property values, maintain appraisal records, administer exemptions and operate the appraisal-review process. They do not generally serve the same role as the office that sends or collects a property-tax bill.`
        : entity.kind === 'tax-office'
          ? `County tax offices commonly handle property-tax collection and may also provide motor-vehicle or other assessor-collector services. The exact service mix varies by county, so use the official office link for the transaction you need.`
          : entity.kind === 'agency'
            ? `State-agency responsibilities can overlap with local governments, federal programs and other Texas agencies. Use this page to orient yourself, then rely on the linked official agency material for forms, eligibility, deadlines, fees and current rules.`
            : `Local-government responsibilities vary by office. TexasDefined keeps the official source visible so readers can distinguish an explanatory reference from the government system that actually controls records, filings or services.`,
      placeContext ? `${entity.name} is associated with ${placeContext}. That geographic context matters because local offices, taxing jurisdictions, service areas and nearby public resources can differ even within the same part of Texas.` : `When a service depends on residence, property location or county jurisdiction, verify that the office serves the exact address or account involved.`,
    ];
  }

  if (sportsKinds.has(entity.kind) || entity.kind === 'sports-venue') {
    return [
      `${entity.name} can be part of a larger sports trip. Check its official venue or team information to confirm the event, seating policies and entry details before buying tickets or traveling.`,
      placeContext ? `The venue is associated with ${placeContext}. For game-day planning, the surrounding city and county can matter as much as the building itself because parking, transit, lodging and event traffic extend beyond the venue footprint.` : `For game-day planning, check the surrounding area as well as the venue itself because parking, lodging and event traffic can extend beyond the property.`,
      `Schedules, ticket rules, parking procedures, bag policies and gate times can change by event. Treat those as live operational details and confirm them with the venue, team, school or event organizer before departure.`,
    ];
  }

  if (outdoorKinds.has(entity.kind)) {
    return [
      `${entity.name} deserves a little planning before the drive. Check official access, weather, water conditions, reservations and seasonal restrictions, which can all change the experience.`,
      placeContext ? `${entity.name} is associated with ${placeContext}. Use that location as a starting point for routing, nearby stops and weather checks rather than assuming the name alone identifies the correct entrance or access point.` : `Use the official location information when routing; parks, rivers, lakes and large natural areas may have multiple entrances, units or access points.`,
      `Texas conditions can change quickly. Heat, drought, flood flows, burn bans, storms, lake levels and trail closures may affect a trip even when the destination itself remains open.`,
    ];
  }

  if (historyKinds.has(entity.kind)) {
    return [
      `Explore the history of ${entity.name} in its local and regional context, then use the linked official source to confirm which features or exhibits visitors can actually access.`,
      placeContext ? `Its location in ${placeContext} provides useful context for nearby historic places, county history and trip planning.` : `Use the related guides on this page to connect the site with nearby historic places and regional context.`,
      `Hours, tours, exhibit access, admission and preservation work can change. Verify the official site before traveling, especially for small museums, seasonal sites and properties with limited public access.`,
    ];
  }

  if (eventKinds.has(entity.kind)) {
    return [
      `${entity.name} may return with different dates, venues or programs each year. Confirm current dates, admission, parking and entry rules directly with the event organizer.`,
      placeContext ? `The event is associated with ${placeContext}; use the location context to compare lodging, driving time and nearby stops.` : `Confirm the exact event location before traveling because recurring Texas events can use different grounds, entrances or parking plans over time.`,
      `Do not rely on an older article, social post or search snippet for this year's schedule. Confirm the current edition with the official organizer before making nonrefundable plans.`,
    ];
  }

  if (fishingKinds.has(entity.kind) || entity.kind.includes('fishing')) {
    return [
      `${entity.name} is part of TexasDefined's fishing reference system. A useful fishing page should connect species or water-body information with current regulations, access conditions and the larger lake or river context.`,
      placeContext ? `The reference is associated with ${placeContext}. Access points, guide services, ramps and local conditions can vary widely around a large reservoir or river system.` : `Access points and local conditions can vary widely around a large reservoir or river system, so verify where you plan to launch or fish.`,
      `Fishing regulations, harvest rules and license requirements can change. Confirm current Texas Parks and Wildlife Department rules before fishing rather than relying on a static summary.`,
    ];
  }

  if (entity.kind === 'city' && entity.slug === 'van') {
    return [
      'Plan Van as a three-stop heritage outing: the west-of-town oil museum, downtown Jarman historical marker and one separate city park. The museum and marker are not one walkable grounds; confirm the museum entrance and public hours before driving.',
      'If the museum is unavailable, use the public marker and choose McMillan Park for a daylight walk or kayaking, not swimming; Van City Park has the seasonal splash pad and a playground. City park notices can change by season and weather.',
      'For a move rather than a visit, verify the exact Van address, municipal boundary, Van ISD attendance and taxing units separately. The county guide connects Van with Canton, Grand Saline and Wills Point.',
    ];
  }

  if (entity.kind === 'city') {
    return [
      `${entity.name} is best understood through its own neighborhoods, major destinations, employment centers and regional setting rather than as a generic point inside a metro area. Use this guide to connect those parts of the city with practical trip and relocation decisions.`,
      countyName ? `${countyName} is the primary county context stored for ${entity.name}, but a city name is not proof that every address lies in that county. Municipal limits, county lines, school districts, appraisal districts and utility territories can cross or diverge, so verify the exact address before relying on a local jurisdiction.` : `City and county boundaries do not always align with mailing addresses, so verify the exact county, school district, appraisal district and utility territory when those systems matter.`,
      `Start with the city-specific places and local systems below, then use nearby destination, housing, school, tax and trip-planning links for the decision you are actually making.`,
    ];
  }

  return [
    `${entity.name} is part of the TexasDefined reference guide because it connects to a specific place, activity, institution or Texas story. This page combines the verified entity record with geographic and related-guide context so it does more than repeat a name and category.`,
    placeContext ? `The reference is associated with ${placeContext}, which helps connect it to nearby places and local resources.` : `Use the map and related references on this page to place it in a broader Texas context.`,
    entity.officialUrl ? `Where an official source exists, TexasDefined links to it directly so changing operational details can be checked at the source.` : `Operational details can change, so verify current hours, access, fees or rules with the responsible organization before acting on them.`,
  ];
}

function practicalChecklist(entity: TexasEntityRecord) {
  if (governmentKinds.has(entity.kind)) return [
    { title: 'Correct jurisdiction', copy: 'Confirm that the office or agency serves your county, property, account, license or program before starting a filing or payment.' },
    { title: 'Current forms and deadlines', copy: 'Use the official government website for forms, fees, filing windows, eligibility rules and deadline changes.' },
    { title: 'Online versus in-person service', copy: 'Check whether the transaction can be completed online and whether an appointment, identification or supporting document is required.' },
    { title: 'Official contact details', copy: 'Use the linked government source for the latest address, phone number, office hours and service notices.' },
  ];

  if (sportsKinds.has(entity.kind) || entity.kind === 'sports-venue') return [
    { title: 'Event schedule', copy: 'Confirm the date, start time and event status with the team, school, league or organizer.' },
    { title: 'Tickets and entry', copy: 'Check accepted ticket formats, gate opening times, re-entry rules and any age-specific admission policy.' },
    { title: 'Parking and transportation', copy: 'Review the official parking map, rideshare zones, transit options and event-day road closures.' },
    { title: 'Bag and accessibility rules', copy: 'Venue security and accessibility procedures can vary by event, so check the current policy before leaving home.' },
  ];

  if (outdoorKinds.has(entity.kind)) return [
    { title: 'Access and reservations', copy: 'Check entrance points, reservation requirements, day-use capacity and any seasonal or unit-specific closures.' },
    { title: 'Weather and hazards', copy: 'Review heat, storms, flood risk, fire restrictions and other conditions that can change quickly in Texas.' },
    { title: 'Water and trail conditions', copy: 'For swimming, paddling, hiking or boating, confirm current levels, closures and local safety notices.' },
    { title: 'Rules and fees', copy: 'Verify pets, camping, fishing, launch, permit, entrance and other activity-specific rules with the managing agency.' },
  ];

  if (historyKinds.has(entity.kind)) return [
    { title: 'Open hours', copy: 'Small museums and historic sites may have seasonal schedules, limited days or closures for preservation work.' },
    { title: 'Tours and admission', copy: 'Check whether tours require reservations and whether separate tickets apply to special exhibits or buildings.' },
    { title: 'Accessibility', copy: 'Historic structures can have physical constraints, so review current accessibility information before visiting.' },
    { title: 'Photography and site rules', copy: 'Confirm rules for tripods, commercial photography, events, pets and restricted preservation areas.' },
  ];

  if (entity.kind === 'city') return [
    { title: 'County and property systems', copy: 'Confirm the county for the exact address before using appraisal, property-tax, court, election or records systems; city names and county boundaries do not always line up.' },
    { title: 'Utilities and service areas', copy: 'Verify the electric, water, trash and other providers for the address itself. A city can contain multiple service territories or systems with different rules.' },
    { title: 'Transportation and tolls', copy: 'Check the local transit network, airport access, commute routes, toll roads and construction that matter for the part of the city you are considering.' },
    { title: 'Schools and local services', copy: 'Verify the school district, emergency-service jurisdiction and other address-based services instead of assuming they follow the municipal boundary.' },
  ];

  return [
    { title: 'Official source', copy: 'Use the official link on this page when current hours, fees, rules, schedules or transaction details matter.' },
    { title: 'Exact location', copy: 'Confirm the entrance, unit, office or access point rather than relying only on a general map pin or mailing address.' },
    { title: 'Timing', copy: 'Seasonality, event calendars, weather and government deadlines can all change whether a visit or task makes sense.' },
    { title: 'Nearby context', copy: 'Use the related TexasDefined pages to understand the county, region and other places connected to this reference.' },
  ];
}

function quickAnswers(entity: TexasEntityRecord, countyName: string | null, regionName: string | null) {
  const locationAnswer = entity.kind === 'city'
    ? countyName
      ? `${entity.name} is in ${regionName ? `the ${regionName} region of Texas` : 'Texas'}, with ${countyName} used here as the primary county context. Some Texas cities cross county lines, so use the exact address when county jurisdiction matters.`
      : regionName
        ? `${entity.name} is in the ${regionName} region of Texas. Verify the exact county and local jurisdiction for an address when that matters.`
        : `${entity.name} is in Texas. Verify the exact county and local jurisdiction for an address when property, schools, elections or services are involved.`
    : countyName
      ? `${entity.name} is associated with ${countyName}${regionName ? ` in the ${regionName} region` : ''}. Use the map link and official source for the exact entrance, office or service location when that matters.`
      : regionName
        ? `${entity.name} is associated with the ${regionName} region of Texas. Use the map link and official source for exact location details.`
        : `Use the map link or official source on this page for the exact location or service area.`;

  const answers = [
    { question: `Where is ${entity.name}?`, answer: locationAnswer },
  ];

  if (entity.officialUrl) answers.push({
    question: `Where should I verify current information for ${entity.name}?`,
    answer: `Use the official website linked on this page for current schedules, fees, forms, rules, hours or operational notices. TexasDefined is an independent guide and does not replace the responsible agency, venue, park, office or organizer.`,
  });

  if (entity.kind === 'city') {
    if (entity.description) answers.push({
      question: `What is ${entity.name} known for?`,
      answer: entity.description,
    });
    answers.push({
      question: `Where should I start if I am considering a move to ${entity.name}?`,
      answer: `Start with the moving, housing and address-level tools linked above, then verify the exact county, school district, utility service area, property-tax jurisdictions and commute pattern for the address you are considering. The city name alone does not determine every local system that applies.`,
    });
  }

  if (governmentKinds.has(entity.kind)) answers.push({
    question: `Is TexasDefined the official website for ${entity.name}?`,
    answer: `No. TexasDefined is an independent Texas reference. The official government source is linked on this page when it has been verified.`,
  });

  if (sportsKinds.has(entity.kind) || outdoorKinds.has(entity.kind) || historyKinds.has(entity.kind) || eventKinds.has(entity.kind)) answers.push({
    question: `Should I check details again before visiting ${entity.name}?`,
    answer: `Yes. Hours, reservations, event schedules, parking, weather closures, admission and access rules can change after a guide is published. Confirm the time-sensitive details with the official source before traveling.`,
  });

  return answers;
}

function title(value: string) {
  return value.replaceAll('-', ' ').replace(/\b\w/g, (character) => character.toUpperCase());
}