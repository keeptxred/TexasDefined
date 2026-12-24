import { createFileRoute, notFound, redirect } from '@tanstack/react-router';

import { texasDefinedBrand } from '@/brand/texasdefined';
import { CitationTrustPanel } from '@/components/authority/CitationTrustPanel';
import { Container } from '@/components/layout/Container';
import { CountyPropertyTaxTemplate } from '@/components/property/CountyPropertyTaxTemplate';
import { CountyTaxRateSection } from '@/components/property/CountyTaxRateSection';
import { countyPropertyTaxCalculatorTarget } from '@/data/property/county-calculator-targets';
import { isCountyPropertyIndexReady } from '@/data/property/county-property-schema';
import { absoluteUrl, buildMeta, canonicalLink, jsonLd } from '@/lib/seo';

export const Route = createFileRoute('/property-tax/county/$county')({
  loader: async ({ params }) => {
    const { getCompleteCountyPropertyRecords } = await import('@/data/property/county-property-complete.functions');
    const normalizedSlug = params.county.trim().toLowerCase();
    const county = (await getCompleteCountyPropertyRecords()).find((item) => item.slug === normalizedSlug) ?? null;
    if (!county) throw notFound();

    if (params.county !== county.slug) {
      throw redirect({
        to: '/property-tax/county/$county',
        params: { county: county.slug },
        replace: true,
      });
    }

    return { county };
  },
  head: ({ loaderData }) => {
    const county = loaderData?.county;
    if (!county) return {};

    const canonicalPath = `/property-tax/county/${county.slug}`;
    const pageUrl = absoluteUrl(texasDefinedBrand, canonicalPath);
    const siteUrl = absoluteUrl(texasDefinedBrand, '/');
    const title = `${county.name} Appraisal District & Property Tax`;
    const description = `${county.name} appraisal district and property-tax guide with official property search, exemptions, protests, payment resources, tax rates and verified local links.`;
    const indexReady = isCountyPropertyIndexReady(county);

    return {
      meta: buildMeta(texasDefinedBrand, {
        canonicalPath,
        title,
        description,
        robots: indexReady ? undefined : 'noindex, follow',
      }),
      links: [canonicalLink(texasDefinedBrand, canonicalPath)],
      scripts: [jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${pageUrl}#page`,
            url: pageUrl,
            name: title,
            description,
            isPartOf: { '@id': `${siteUrl}#website` },
            about: { '@id': `${pageUrl}#county` },
            mainEntity: { '@id': `${pageUrl}#article` },
            breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
          },
          {
            '@type': 'Article',
            '@id': `${pageUrl}#article`,
            headline: title,
            description,
            url: pageUrl,
            ...(county.lastVerifiedAt ? { dateModified: county.lastVerifiedAt } : {}),
            isPartOf: { '@id': `${pageUrl}#page` },
            mainEntityOfPage: { '@id': `${pageUrl}#page` },
            about: { '@id': `${pageUrl}#county` },
          },
          {
            '@type': 'AdministrativeArea',
            '@id': `${pageUrl}#county`,
            name: county.name,
            containedInPlace: { '@type': 'State', name: 'Texas' },
            ...(county.fips ? { identifier: { '@type': 'PropertyValue', propertyID: 'FIPS', value: county.fips } } : {}),
            sameAs: county.links.countyWebsiteUrl ?? county.officialDirectoryUrl,
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${pageUrl}#breadcrumb`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
              { '@type': 'ListItem', position: 2, name: 'Property', item: absoluteUrl(texasDefinedBrand, '/property') },
              { '@type': 'ListItem', position: 3, name: 'County property-tax guides', item: absoluteUrl(texasDefinedBrand, '/property-tax/counties') },
              { '@type': 'ListItem', position: 4, name: county.name, item: pageUrl },
            ],
          },
        ],
      })],
    };
  },
  component: CountyPropertyTaxPage,
});

function CountyPropertyTaxPage() {
  const { county } = Route.useLoaderData();
  const calculatorTarget = countyPropertyTaxCalculatorTarget(county.slug);
  const sources = county.sourceUrls.map((url) => ({
    name: sourceName(url),
    url,
    note: 'Official or authoritative source used to verify this county property-tax record.',
  }));
  sources.push({
    name: 'Texas Comptroller Property Tax Assistance Division',
    url: 'https://comptroller.texas.gov/taxes/property-tax/rates/',
    note: 'Official statewide Tax Rates and Levies source for county, city, school-district and special-district adopted rates.',
  });
  const upstreamFreshness = [
    county.sourceUpdatedAt.appraisalDistrict ? `Appraisal-district record updated ${formatVerifiedDate(county.sourceUpdatedAt.appraisalDistrict)}` : null,
    county.sourceUpdatedAt.taxOffice ? `tax-office record updated ${formatVerifiedDate(county.sourceUpdatedAt.taxOffice)}` : null,
  ].filter((value): value is string => Boolean(value)).join('; ');
  const methodology = `TexasDefined combines verified county, appraisal-district and tax-office records with statewide taxing-unit rate files reported to the Texas Comptroller. ${upstreamFreshness ? `The Texas Comptroller county directory reports: ${upstreamFreshness}. ` : ''}A taxing unit being associated with the county does not mean every parcel pays that tax. Property-specific values, exemptions, taxing-unit membership and deadlines must still be confirmed against the official parcel record and local notices.`;

  return (
    <>
      <CountyPropertyTaxTemplate county={county} />
      <Container className="pb-12 sm:pb-16">
        <section className="border-b border-border py-5"><h2 className="font-display text-2xl">Compare municipal tax rates in {county.name}</h2><p className="mt-2 text-sm text-muted-foreground">Search the source-linked annual city records, no-new-revenue rates and city-only cost estimates without leaving Texas Defined.</p><a className="mt-3 inline-block text-primary underline" href={`/texas-city-property-tax-rates?county=${county.slug}`}>Open city rates filtered to {county.name} →</a></section>
        <section className="border-y border-border py-10" aria-labelledby="county-calculator-flow-heading">
          <p className="eyebrow text-primary">Turn the rate data into a parcel estimate</p>
          <h2 id="county-calculator-flow-heading" className="mt-2 font-display text-4xl">Calculate {county.name} property taxes</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">
            {calculatorTarget.kind === 'local'
              ? `Open the dedicated ${county.name} calculator, then choose the school district, municipality and only the special districts that actually serve the parcel.`
              : `Open the statewide official-rate estimator with ${county.name} preselected, then choose the school district, municipality and only the special districts that actually serve the parcel.`}
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <a href={calculatorTarget.href} rel={calculatorTarget.follow ? undefined : 'nofollow'} className="border border-primary p-5 hover:bg-surface">
              <span className="eyebrow text-primary">Primary calculator</span>
              <strong className="mt-2 block font-display text-2xl">Estimate {county.name} taxes →</strong>
              <span className="mt-2 block text-sm leading-6 text-muted-foreground">Use official local taxing-unit rates without substituting a countywide combined average.</span>
            </a>
            <a href="/texas-homestead-savings-calculator" className="border border-border p-5 hover:border-primary"><strong className="font-display text-xl">Homestead exemption calculator</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">Model entered exemptions against the local rates that apply.</span></a>
            <a href="/texas-property-tax-protest-savings-calculator" className="border border-border p-5 hover:border-primary"><strong className="font-display text-xl">Protest savings calculator</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">Compare a proposed appraisal with a lower supportable value.</span></a>
            <a href="/texas-property-tax-rate-history" className="border border-border p-5 hover:border-primary"><strong className="font-display text-xl">Tax-rate history</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">Look up finalized local taxing-unit rates across available years.</span></a>
          </div>
        </section>
        {county.slug === 'wharton' ? <section className="border-b border-border py-8" aria-labelledby="wharton-hospital-tax-connection">
          <p className="eyebrow text-primary">Wharton County · hospital district tax</p>
          <h2 id="wharton-hospital-tax-connection" className="mt-2 font-display text-3xl">West Wharton County Hospital District rate explained</h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">One of the special taxing units in Wharton County is West Wharton County Hospital District (Comptroller ID 241-201-11). The district describes its boundaries as west of the Colorado River; not every Wharton County parcel is necessarily within it. Our dedicated guide compares the official 2024 and 2025 rates, the district's public-hearing benchmarks and the tax impact on the average homestead, with direct local sources.</p>
          <a href="/property-tax/taxing-unit/west-wharton-county-hospital-district" className="mt-4 inline-block font-semibold text-primary underline underline-offset-2">West Wharton County Hospital District rate and history →</a>
        </section> : null}
        {county.slug === 'knox' ? <section className="border-b border-border py-8" aria-labelledby="knox-county-tax-connection">
          <h2 id="knox-county-tax-connection" className="font-display text-3xl">Knox County's own adopted tax rates</h2>
          <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">County general and special taxes are distinct from city, school and other district charges. Our county taxing-unit guide reconciles the local 2024 and 2025 adopted-rate sheets with the statewide history, explains a documented difference and shows how to verify an individual parcel.</p>
          <a href="/property-tax/taxing-unit/knox-county" className="mt-4 inline-block font-semibold text-primary underline underline-offset-2">Knox County property tax rate and history →</a>
        </section> : null}
        <CountyTaxRateSection countySlug={county.slug} countyName={county.name} />
        <CitationTrustPanel
          sources={sources}
          methodology={methodology}
          lastVerified={county.lastVerifiedAt ? formatVerifiedDate(county.lastVerifiedAt) : 'Local office verification pending; the rate data is sourced separately from the statewide Comptroller file.'}
          title="Sources, methodology and verification"
        />
      </Container>
    </>
  );
}

function sourceName(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return 'Official source'; }
}

function formatVerifiedDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
}
