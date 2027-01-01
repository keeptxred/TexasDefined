import { useEffect, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';

import { Container } from '@/components/layout/Container';
import { readRelocationSavedAddresses } from '@/lib/relocation-workspace';

export type RelocationFinderKind = 'school' | 'utilities' | 'voter' | 'homestead' | 'property-tax' | 'emergency';

type Place = { name: string; slug: string; county?: string; region?: string };

const CONFIG = {
  school: ['Find the school district that serves an address', 'Start with local context, then verify the exact address with the Texas Education Agency.'],
  utilities: ['Find utilities for a Texas address', 'Find local context, then use official state maps and contact the utility serving the exact electric, water or sewer service address. Retail electric choice is a separate question.'],
  voter: ['Find your Texas voter-registration path', 'Find county context, then use the Texas Secretary of State tools for official registration status and requirements.'],
  homestead: ['Find where to file a Texas homestead exemption', 'Find the county where the home is located, then use the local appraisal district for official filing instructions.'],
  'property-tax': ['Find your Texas property-tax offices', 'Find county context for appraisal-district, property-search and tax-office research.'],
  emergency: ['Find Texas emergency and community services', 'Prepare for emergencies and find official local community resources. For immediate danger call 911; this tool does not dispatch responders.'],
} as const;

const OFFICIAL = {
  school: ['TEA district locator', 'https://tea2.tea.texas.gov/families-and-students/school-district-locator/school-district-locator'],
  utilities: ['PUCT water and sewer address lookup', 'https://www.puc.texas.gov/WaterSearch/SearchAddress/Find'],
  voter: ['Texas voter portal', 'https://teamrv-mvp.sos.texas.gov/MVP/mvp.do'],
  homestead: ['Texas property-tax exemptions', 'https://comptroller.texas.gov/taxes/property-tax/exemptions/'],
  'property-tax': ['Texas county property-tax directory', 'https://comptroller.texas.gov/taxes/property-tax/county-directory/'],
  emergency: ['2-1-1 Texas', 'https://www.211texas.org/'],
} as const;

function savedAddressLocality(address: string) {
  const parts = address.split(',').map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 4) return parts[parts.length - 3];
  if (parts.length >= 2) return parts[1];
  return '';
}

export function RelocationServiceFinder({ kind }: { kind: RelocationFinderKind }) {
  const [q, setQ] = useState('');
  const [places, setPlaces] = useState<{ cities: Place[]; counties: Place[] } | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<string[]>([]);
  const [copiedAddress, setCopiedAddress] = useState('');
  const [copyError, setCopyError] = useState('');
  const needle = q.trim().toLowerCase();

  useEffect(() => {
    setSavedAddresses(readRelocationSavedAddresses());
  }, []);

  useEffect(() => {
    if (!needle || places) return;
    void import('@/data/texas-places').then((module) => {
      setPlaces({ cities: module.TEXAS_CITIES, counties: module.TEXAS_COUNTIES });
    });
  }, [needle, places]);

  const matches = useMemo(() => {
    if (!needle || !places) return [];
    const cities = places.cities
      .filter((city) => `${city.name} ${city.county ?? ''} ${city.region ?? ''}`.toLowerCase().includes(needle))
      .slice(0, 8)
      .map((city) => ({
        name: city.name,
        detail: `${city.county} County · ${city.region}`,
        county: city.county ?? '',
      }));
    const counties = places.counties
      .filter((county) => county.name.toLowerCase().includes(needle))
      .slice(0, 8)
      .map((county) => ({
        name: county.name,
        detail: 'Texas county',
        county: county.name.replace(/ County$/i, ''),
      }));
    return [...cities, ...counties].slice(0, 10);
  }, [needle, places]);

  const copySavedAddress = async (address: string) => {
    setCopyError('');
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(address);
    } catch {
      setCopiedAddress('');
      setCopyError(address);
    }
  };

  const [title, intro] = CONFIG[kind];
  const [label, url] = OFFICIAL[kind];

  return <Container className="pb-16 pt-12 sm:pb-24 sm:pt-16">
    <article className="mx-auto max-w-6xl">
      <nav aria-label="Breadcrumb" className="border-b border-border pb-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">
        <Link to="/">Front page</Link><span className="mx-2">/</span><Link to="/moving-to-texas">Moving to Texas</Link><span className="mx-2">/</span><span>{title}</span>
      </nav>

      <header className="border-b border-border py-10">
        <p className="eyebrow text-primary">Texas relocation tool</p>
        <h1 className="mt-3 max-w-4xl font-display text-5xl leading-none sm:text-7xl">{title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">{intro}</p>
      </header>

      {kind === 'emergency' ? <section className="border-b border-border py-8" aria-labelledby="emergency-first">
        <p className="rounded-md border-2 border-foreground p-4 text-base font-semibold">If there is immediate danger, a fire, a medical emergency or an immediate threat to safety, call <a href="tel:911" className="underline">911</a> now. Do not use the search below for emergency dispatch.</p>
        <h2 id="emergency-first" className="mt-6 font-display text-3xl">Choose the right service before you search</h2>
        <p className="mt-2 text-sm text-muted-foreground">Focused source guidance checked January 1, 2027. This is a preparation and referral guide, not live emergency routing, medical advice or a dispatch locator.</p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border p-4"><dt className="text-lg font-semibold">911 — immediate emergency</dt><dd className="mt-2 text-sm leading-7">Call <a href="tel:911" className="underline">911</a> for immediate danger, serious medical emergencies or fires. Tell the dispatcher the actual incident address, unit or location, callback number and what has happened; follow their instructions. <a href="https://www.911.gov/calling-911/" target="_blank" rel="noreferrer noopener" className="underline">911.gov calling guidance</a>.</dd></div>
          <div className="rounded-lg border p-4"><dt className="text-lg font-semibold">988 — emotional or mental-health crisis</dt><dd className="mt-2 text-sm leading-7">Call <a href="tel:988" className="underline">988</a> or text <a href="sms:988" className="underline">988</a> for free crisis support, including mental health, substance-use distress or thoughts of suicide. If there is immediate danger or a medical emergency, call 911 instead. <a href="https://www.hhs.texas.gov/services/mental-health-substance-use/mental-health-crisis-services/988-suicide-crisis-lifeline" target="_blank" rel="noreferrer noopener" className="underline">Texas HHSC crisis guidance</a>.</dd></div>
          <div className="rounded-lg border p-4"><dt className="text-lg font-semibold">Poison Help — suspected poisoning</dt><dd className="mt-2 text-sm leading-7">Call <a href="tel:18002221222" className="underline">1-800-222-1222</a> promptly for expert advice; do not wait for symptoms. If someone is not breathing or is in immediate danger, call 911 immediately. <a href="https://poisonhelp.hrsa.gov/what-you-can-do" target="_blank" rel="noreferrer noopener" className="underline">Federal Poison Help guidance</a>.</dd></div>
          <div className="rounded-lg border p-4"><dt className="text-lg font-semibold">2-1-1 — non-emergency local resources</dt><dd className="mt-2 text-sm leading-7">For food, shelter, housing assistance and local services, call <a href="tel:211" className="underline">2-1-1</a> or use the official directory below. It is not a substitute for 911. During a disaster, <a href="https://www.hhs.texas.gov/services/safety/2-1-1-disaster-assistance" target="_blank" rel="noreferrer noopener" className="underline">Texas HHSC disaster assistance</a> explains referral options.</dd></div>
        </dl>
        <h3 className="mt-8 font-display text-2xl">Prepare for the exact property before an emergency</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm leading-7">
          <li>Use the street address, apartment or gate details and actual county, not the mailing city or ZIP alone. <Link to="/find-my-county" className="underline">Verify county context</Link> separately; it does not establish emergency-service coverage.</li>
          <li>Use the <a href="https://www.csec.texas.gov/s/9-1-1-program?language=en_US&amp;tabset-44a12=1" target="_blank" rel="noreferrer noopener" className="underline">Texas Commission on State Emergency Communications 9-1-1 program map</a> to identify the responsible regional or local authority. Contact that authority through its published non-emergency contact to confirm your address and local arrangements. Do not call 911 just to test service.</li>
          <li>Ask the city or county emergency-management office how to receive local alerts, and use <a href="https://www.tdem.texas.gov/preparedness/preparedness-resources" target="_blank" rel="noreferrer noopener" className="underline">TDEM preparedness resources</a> for evacuation and disaster planning. For an ordinary outage, obtain the delivery utility’s published outage line through the <Link to="/find-my-utilities" className="underline">utility finder</Link>; if there is immediate danger call 911.</li>
        </ol>
        <p className="mt-4 text-sm leading-7">Example: two homes with the same mailing city may be in different local jurisdictions. Confirm the actual authority and keep its official non-emergency number, the property location details and the household’s alert plan available offline. Our local search below does not identify a responding agency, estimate response time, send requests to responders or transmit saved addresses.</p>
      </section> : null}

      {savedAddresses.length > 0 ? <section className="grid gap-8 border-b border-border bg-surface py-10 lg:grid-cols-[15rem_1fr]" aria-labelledby="saved-relocation-addresses">
        <div>
          <p className="eyebrow text-primary">My Texas Move</p>
          <h2 id="saved-relocation-addresses" className="mt-2 font-display text-3xl">Use a saved address</h2>
        </div>
        <div>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground">These addresses were saved explicitly in My Texas Move and remain in this browser. Use the city for TexasDefined local context, or copy the exact address before opening the official source. TexasDefined does not place the address in the link or URL.</p>
          <div className="mt-5 divide-y divide-border border-y border-border">
            {savedAddresses.map((address) => {
              const locality = savedAddressLocality(address);
              return <div key={address} className="py-4">
                <p className="text-sm font-semibold">{address}</p>
                <div className="mt-2 flex flex-wrap gap-4 text-xs font-semibold">
                  {locality ? <button type="button" onClick={() => setQ(locality)} className="text-primary underline underline-offset-4">Use {locality} for local context →</button> : null}
                  <button type="button" onClick={() => void copySavedAddress(address)} className="underline underline-offset-4">{copiedAddress === address ? 'Address copied' : 'Copy address'}</button>
                </div>
                {copyError === address ? <p className="mt-2 text-xs text-muted-foreground">Clipboard access was unavailable. Select the saved address above and copy it manually.</p> : null}
              </div>;
            })}
          </div>
        </div>
      </section> : null}

      <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div><p className="eyebrow text-primary">Start local</p><h2 className="mt-2 font-display text-3xl">Search TexasDefined</h2></div>
        <div>
          <label htmlFor={`finder-${kind}`} className="text-sm font-semibold">Texas city or county</label>
          <input id={`finder-${kind}`} value={q} onChange={(event) => setQ(event.target.value)} placeholder="Try Katy, Austin, Bexar or Collin" className="mt-2 min-h-11 w-full border border-border bg-background px-4 text-base" />
          {needle && !places ? <p className="mt-5 text-sm text-muted-foreground">Loading Texas place directory…</p> : null}
          {needle && places && matches.length === 0 ? <p className="mt-5 text-sm text-muted-foreground">No local match. Try a county name or nearby major city, then use the official source below.</p> : null}
          {matches.length > 0 ? <div className="mt-6 divide-y divide-border border-y border-border">
            {matches.map((match, index) => <div key={`${match.name}-${index}`} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div><strong className="font-display text-xl">{match.name}</strong><span className="ml-2 text-sm text-muted-foreground">{match.detail}</span></div>
              {kind === 'school' ? <a href={`/texas-high-school-football-teams?q=${encodeURIComponent(match.name)}`} className="text-sm font-semibold text-primary underline underline-offset-4">See football programs →</a> : null}
            </div>)}
          </div> : null}
        </div>
      </section>

      {kind === 'utilities' ? <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]" aria-labelledby="utility-paths">
        <div><p className="eyebrow text-primary">Reviewed December 17, 2026</p><h2 id="utility-paths" className="mt-2 font-display text-3xl">Choose the utility you need</h2></div>
        <div className="space-y-5 text-sm leading-7 text-muted-foreground">
          <p>Find the electric delivery utility first. It operates the local wires; where retail choice exists, a separate retail electricity provider sells the plan. Water and sewer may be served by different providers. A city or ZIP match alone cannot identify any of these providers.</p>
          <div className="overflow-x-auto border border-border">
            <table className="w-full text-left text-sm" style={{ minWidth: "34rem" }}>
              <caption className="px-4 py-3 text-left text-xs font-semibold">Official Texas service-area resources</caption>
              <thead className="border-y border-border bg-muted/40"><tr><th scope="col" className="px-4 py-3">Need</th><th scope="col" className="px-4 py-3">Start with</th><th scope="col" className="px-4 py-3">Confirm</th></tr></thead>
              <tbody className="divide-y divide-border">
                <tr><th scope="row" className="px-4 py-3">Water or sewer provider</th><td className="px-4 py-3"><a className="font-semibold underline underline-offset-4" href="https://www.puc.texas.gov/WaterSearch/SearchAddress/Find" target="_blank" rel="noreferrer noopener">PUCT water and sewer lookup</a></td><td className="px-4 py-3">Contact provider for address-specific connections, deposit and availability.</td></tr>
                <tr><th scope="row" className="px-4 py-3">Electric delivery territory</th><td className="px-4 py-3"><a className="font-semibold underline underline-offset-4" href="https://gis.puc.texas.gov/" target="_blank" rel="noreferrer noopener">PUCT service-area maps</a></td><td className="px-4 py-3">Electric viewer is a general guide; verify with utility and official commission maps where needed.</td></tr>
                <tr><th scope="row" className="px-4 py-3">Retail electricity plan choice</th><td className="px-4 py-3"><a className="font-semibold underline underline-offset-4" href="https://powertochoose.org/" target="_blank" rel="noreferrer noopener">Power to Choose</a></td><td className="px-4 py-3">Confirm address eligibility, contract length and plan terms before enrollment.</td></tr>
                <tr><th scope="row" className="px-4 py-3">Municipal or cooperative electric service</th><td className="px-4 py-3"><a className="font-semibold underline underline-offset-4" href="https://opuc.texas.gov/consumer-advice-on-electric-bills-rate-plans/" target="_blank" rel="noreferrer noopener">Texas OPUC consumer guidance</a></td><td className="px-4 py-3">Contact the serving utility directly about rates and participation in retail choice.</td></tr>
              </tbody>
            </table>
          </div>
          <h3 className="font-display text-2xl text-foreground">Before signing a lease or closing on a home</h3>
          <ol className="list-decimal pl-6 space-y-2">
            <li>Use the exact service address, including unit number, in the official lookup; use TexasDefined only for the city or county context.</li>
            <li>Verify the electric delivery utility and whether the address is eligible for retail electricity choice.</li>
            <li>Verify the water and sewer providers separately, and ask the provider whether the property is already connected.</li>
            <li>Ask about start date, deposits, connection charges, required documents and whether an existing balance or meter issue must be resolved.</li>
          </ol>
          <p>Example: two homes with the same city mailing address might fall on different sides of a certified water service-area boundary or have different electric service arrangements. A pending service-area application is not an approved connection. The map helps identify who to call; only the providers can confirm service at the address.</p>
          <h3 className="font-display text-2xl text-foreground">Can TexasDefined identify my exact utility provider?</h3>
          <p>No. Our local search does not geocode or resolve a street address to a utility company. Use the official sources and confirm service directly. TexasDefined does not submit your saved address to those sites.</p>
        </div>
      </section> : null}

      <section className="grid gap-8 border-b border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div><p className="eyebrow text-primary">Source of record</p><h2 className="mt-2 font-display text-3xl">{kind === 'emergency' ? 'Find non-emergency community services' : 'Verify the exact address'}</h2></div>
        <div>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground">{kind === 'utilities' ? 'The utility lookup below is for water and sewer only. For electricity, use the separate sources above and confirm service with the relevant provider.' : kind === 'emergency' ? 'The 2-1-1 directory below is for non-emergency community services, not emergency dispatch. Use the 9-1-1 authority and local officials above for advance address and jurisdiction verification.' : 'Texas cities, counties, ZIP codes, school districts, appraisal districts and utility territories are different geographies. TexasDefined organizes the research; the responsible agency remains the source of record.'}</p>
          <a href={url} target="_blank" rel="noreferrer noopener" className="mt-5 inline-flex items-center border border-foreground px-4 py-2 text-sm font-semibold">{label} ↗</a>
        </div>
      </section>

      <p className="pt-8 text-sm"><Link to="/moving-to-texas/tools" className="font-semibold text-primary underline underline-offset-4">Open the complete Texas relocation toolkit →</Link></p>
    </article>
  </Container>;
}
