import { Link } from "@tanstack/react-router";

import { LakeFishEvidenceLinks } from "@/components/fishing/LakeFishEvidenceLinks";
import { FishingPhoto } from "@/components/fishing/FishingPhoto";
import { FishingMerchSpotlight } from "@/components/fishing/FishingMerchSpotlight";
import { FishingLakeAuthorityLinks } from "@/data/fishing/FishingLakeAuthorityLinks";
import { FishingLakeAuthoritySnapshot } from "@/components/fishing/FishingLakeAuthoritySnapshot";
import { Container } from "@/components/layout/Container";
import { getFishingFishImage, getFishingLakeImage } from "@/data/fishing/image-library";
import { LAKE_VISITOR_DESTINATIONS } from "@/data/fishing/destination-lake-crosslinks";
import { fishingFoundationAnchor } from "@/data/fishing/slugs";
import { fishingTechniqueCanonicalPath, isPublishedFishingTechniqueSlug } from "@/data/fishing/technique-routing";
import { isLiveLakeLevelSource } from "@/data/fishing/live-lake-level-source";
import { showcaseLakeCanonicalPath, type ShowcaseLakeSection } from "@/data/fishing/showcase-lake-routing";
import type { ShowcaseLakePrototype } from "@/data/fishing/showcase-lakes-prototype";
import type { FishingBusiness, FishingGuide, FishingPlacement, FishingReport } from "@/data/fishing/types";

type SectionMeta = { slug: ShowcaseLakeSection; label: string; title: string; description: string };
type PageData = ShowcaseLakePrototype & { sections: SectionMeta[] };


export function ShowcaseLakeGuide({
  section,
  reports,
  guides,
  businesses,
  placements,
  pageData,
}: {
  section?: ShowcaseLakeSection;
  reports: FishingReport[];
  guides: FishingGuide[];
  businesses: FishingBusiness[];
  placements: FishingPlacement[];
  pageData: PageData;
}) {
  const active = section ? pageData.sections.find((item) => item.slug === section) : undefined;
  const title = active?.title ?? `${pageData.overview.name} Fishing Guide`;
  const description = active?.description ?? pageData.overview.summary;
  const verifiedGuides = guides.filter((guide) => guide.verifiedListing);

  return <>
    <Container className="pt-8 sm:pt-10">
      <nav aria-label="Breadcrumb" className="text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground"><ol className="flex flex-wrap items-center gap-2">
        <li><Link to="/" className="hover:text-foreground">Front page</Link></li><li aria-hidden>·</li>
        <li><Link to="/fishing" className="hover:text-foreground">Fishing</Link></li><li aria-hidden>·</li>
        {section ? <><li><a href={showcaseLakeCanonicalPath(pageData.slug)} className="hover:text-foreground">{pageData.overview.name}</a></li><li aria-hidden>·</li><li aria-current="page">{active?.label}</li></> : <li aria-current="page">{pageData.overview.name}</li>}
      </ol></nav>
    </Container>

    <header className="mt-5 border-y border-border bg-ink text-ink-foreground"><Container className="py-14 sm:py-20">
      <p className="eyebrow text-ink-foreground/65">Texas Defined Fishing · {pageData.overview.region}</p>
      <h1 className="mt-4 max-w-5xl font-display text-5xl leading-[0.96] sm:text-7xl">{title}</h1>
      <p className="mt-6 max-w-3xl text-lg leading-8 text-ink-foreground/80">{description}</p>
      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-[0.12em] text-ink-foreground/60"><span>{pageData.overview.surfaceAcres.toLocaleString("en-US")} acres</span><span>{pageData.overview.maxDepthFeet} ft max depth</span><span>Verified {formatDate(pageData.verifiedAt)}</span></div>
      {!section && <a href="/shop/fishing-shirts" className="mt-5 inline-block border-b border-ink-foreground/50 pb-1 text-sm font-semibold text-ink-foreground/85 hover:text-ink-foreground">Browse Texas fishing shirts →</a>}
    </Container></header>

    <div className="border-b border-border bg-background"><Container><nav aria-label={`${pageData.overview.name} guide sections`} className="flex gap-5 overflow-x-auto py-4 text-xs font-semibold uppercase tracking-[0.12em]">
      <a href={showcaseLakeCanonicalPath(pageData.slug)} className={!section ? "text-primary" : "text-muted-foreground hover:text-foreground"}>Overview</a>
      {pageData.sections.map((item) => <a key={item.slug} href={showcaseLakeCanonicalPath(pageData.slug, item.slug)} className={section === item.slug ? "whitespace-nowrap text-primary" : "whitespace-nowrap text-muted-foreground hover:text-foreground"}>{item.label}</a>)}
    </nav></Container></div>

    <Container className="py-12 sm:py-16">
      {!section && <OfficialTripPlanningChecklist pageData={pageData} />}
      {!section && <Overview pageData={pageData} businesses={businesses} placements={placements} />}
      {!section && <FishingLakeAuthoritySnapshot
        name={pageData.overview.name}
        slug={pageData.slug}
        reviewedAt={pageData.sectionResearch?.reviewedAt}
        campground={pageData.camping[0] && { label: pageData.camping[0].name, summary: pageData.camping[0].summary, href: pageData.camping[0].href }}
        regulation={pageData.regulations[0] && { label: pageData.regulations[0].label, summary: pageData.regulations[0].text, href: pageData.regulations[0].sourceUrl ?? pageData.sources.tpwdRegulations.url }}
        attraction={pageData.nearby.find((row) => row.external) && (() => { const row = pageData.nearby.find((item) => item.external)!; return { label: row.label, summary: row.description, href: row.href }; })()}
      />}
      {section === "fish" && <Fish pageData={pageData} />}
      {(!section || section === "fish") && <LakeFishEvidenceLinks lakeSlug={pageData.slug} />}
      {pageData.slug === "lake-austin" && (!section || section === "nearby") && <aside aria-label="Lake Austin geological viewpoint" className="border-t border-border py-6"><h2 className="font-display text-2xl">See Lake Austin from above</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">Mount Bonnell offers a limestone-ridge overlook and geological interpretation rather than water access. Use the lake access guide for fishing and launching, and plan the steep overlook as a separate outing.</p><a href="/destination/mount-bonnell" className="mt-3 inline-block font-semibold text-primary underline underline-offset-4">Mount Bonnell hiking and visitor guide</a></aside>}
      {section === "access" && <Access pageData={pageData} />}
      {section === "boating" && <Boating pageData={pageData} />}
      {section === "regulations" && <Regulations pageData={pageData} />}
      {section === "camping" && <Camping pageData={pageData} />}
      {section === "nearby" && <Nearby pageData={pageData} />}
      {section === "reports" && <Reports reports={reports} pageData={pageData} />}
      {section === "guides" && <Guides guides={verifiedGuides} placements={placements} pageData={pageData} />}
      <FishingLakeAuthorityLinks
        slug={pageData.slug}
        name={pageData.overview.name}
        section={section}
        counties={[...pageData.overview.counties]}
        cities={[...pageData.overview.nearestCommunities]}
        fish={pageData.fish.map((row) => ({ id: row.id, name: row.name }))}
        relatedLakes={pageData.nearby.filter((place) => place.href.startsWith("/fishing/lakes/")).map((place) => ({ href: place.href, label: place.label }))}
      />
      <SourceFooter pageData={pageData} />
    </Container>
  </>;
}

function OfficialTripPlanningChecklist({ pageData }: { pageData: PageData }) {
  const hasNamedAccess = pageData.access.some((site) => !site.name.toLowerCase().includes("public access inventory") && !site.name.toLowerCase().includes("access overview"));
  const hasNamedCamping = pageData.camping.some((site) => !/camping and lodging planning|trip-planning options/i.test(site.type + " " + site.name));
  const checks = [
    { label: "Fishing, habitat & advisories", source: pageData.sources.tpwdLake },
    { label: "Boat ramps, access & closures", source: pageData.sources.parkAlerts ?? pageData.sources.tpwdAccess },
    { label: "Current water level / conditions", source: pageData.sources.liveLevel },
    { label: "Current freshwater fishing rules", source: pageData.sources.tpwdRegulations },
  ];
  return <section className="mb-12 border-y border-border py-8" aria-labelledby="lake-pretrip-heading">
    <p className="eyebrow text-primary">Before you go · official-source checklist</p>
    <h2 id="lake-pretrip-heading" className="mt-2 font-display text-3xl">Plan a trip to {pageData.overview.name}</h2>
    <p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground">
      These are official information sources, not guarantees that a ramp, beach, campground or fishery is open today. Compare the lake level with the operator's current access updates; confirm fees, any swimming permission, camping reservations, weather and water-quality notices before driving.
    </p>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">{checks.map(({ label, source }) => <a key={label} href={source.url} target="_blank" rel="noreferrer noopener" className="block border-t border-border pt-3 text-sm font-semibold leading-6 underline decoration-primary/40 underline-offset-4 hover:text-primary">{label} →</a>)}</div>
    <p className="mt-5 text-xs leading-6 text-muted-foreground">
      {hasNamedAccess ? "This guide names specific access facilities, but does not verify their same-day operating status." : "Individual ramp names and current access fees have not yet been independently inventoried here; use the official access inventory."}
      {" "}
      {pageData.campingProhibited ? "TPWD reports no lakeshore camping here. Plan an overnight stay off-site." : hasNamedCamping ? "Named overnight recreation options are listed; verify individual sites and reservations." : "No individual campground has yet cleared the guide's named-facility review. Camping availability is not confirmed."}
      {" "}The general location map is not a boat-navigation chart or a verified ramp entrance map.
    </p>
  </section>;
}

function Overview({ pageData, businesses, placements }: { pageData: PageData; businesses: FishingBusiness[]; placements: FishingPlacement[] }) {
  const o = pageData.overview;
  const lakeImage = getFishingLakeImage(pageData.slug);
  const additionalLakeMap = getFishingLakeImage(`${pageData.slug}-topography`);
  // A historic, exact-lake photograph supplements a legitimate bathymetric map;
  // never relabel cartography as photography or invent an image's native width.
  const actualLakePhoto = getFishingLakeImage(`${pageData.slug}-photo`);
  const lakeImageIsMap = !!lakeImage && /\bmap\b|bathymetr|topograph/i.test(lakeImage.alt);
  return <div className="space-y-16">
    <section className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
      <div>
        <p className="eyebrow text-primary">At a glance</p><h2 className="mt-3 font-display text-4xl sm:text-5xl">About {o.name}</h2>
        <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">{pageData.identityAngle}</p>
        <dl className="mt-8 grid gap-5 border-t border-border pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <Fact label="Surface area" value={`${o.surfaceAcres.toLocaleString("en-US")} acres`} /><Fact label="Maximum depth" value={`${o.maxDepthFeet} ft`} /><Fact label="Impounded" value={String(o.impoundedYear)} /><Fact label="Counties" value={o.counties.join(", ")} /><Fact label="Nearby communities" value={o.nearestCommunities.join(", ")} /><Fact label="Waterway" value={o.waterway} /><Fact label="Conservation pool" value={o.conservationPool} /><Fact label="Normal fluctuation" value={o.normalFluctuation} /><Fact label="Water clarity" value={o.normalClarity} /><Fact label="Controlling authority" value={o.controllingAuthority} />
        </dl>
      </div>
      <aside className="border-t-2 border-foreground pt-5"><p className="eyebrow text-primary">Map & water</p>{actualLakePhoto ? <div className="mt-4"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Historic lake photograph · check current conditions separately</p><FishingPhoto image={actualLakePhoto} imageClassName="aspect-[4/3] w-full object-cover" /></div> : null}{lakeImage ? <FishingPhoto image={lakeImage} className="mt-4" imageClassName={lakeImageIsMap ? "w-full h-auto object-contain bg-muted/30" : "aspect-[4/3] w-full object-cover"} /> : null}{additionalLakeMap ? <div className="mt-5"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Supplemental topographic map · historical planning reference</p><FishingPhoto image={additionalLakeMap} imageClassName="w-full h-auto object-contain bg-muted/30" /></div> : null}<div className={lakeImage ? "mt-6 aspect-[4/3] overflow-hidden border border-border bg-muted" : "mt-4 aspect-[4/3] overflow-hidden border border-border bg-muted"}><iframe title={`Map of ${o.name}`} src={`https://www.google.com/maps?q=${encodeURIComponent(o.mapQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full" /></div><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.mapQuery)}`} target="_blank" rel="noreferrer noopener" className="eyebrow mt-4 inline-block border-b border-primary pb-1 text-primary">Open map →</a><a href={pageData.sources.liveLevel.url} target="_blank" rel="noreferrer noopener" className="eyebrow ml-5 mt-4 inline-block border-b border-primary pb-1 text-primary">{isLiveLakeLevelSource(pageData.sources.liveLevel.url) ? "Live lake level →" : "Official current conditions →"}</a>{pageData.liveDataNote ? <p className="mt-5 text-xs leading-6 text-muted-foreground">{pageData.liveDataNote}</p> : null}<FishingMerchSpotlight lakeName={o.name} speciesNames={pageData.fish.map((fish) => fish.name)} compact /></aside>
    </section>

    {(LAKE_VISITOR_DESTINATIONS[pageData.slug] ?? []).length > 0 ? <section aria-label="Public parks and national recreation areas on this lake"><p className="eyebrow text-primary">Public lands and park units</p><h2 className="mt-3 font-display text-3xl">Explore the parks at {o.name}</h2><p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">These separate visitor guides cover state park or national recreation facilities associated with the same lake. The lake fishing guide covers the wider reservoir; parks operate their own accessibility, entrance, camping and reservation rules.</p><div className="mt-7 grid gap-5 sm:grid-cols-2">{(LAKE_VISITOR_DESTINATIONS[pageData.slug] ?? []).map((site) => <a href={`/destination/${site.slug}`} key={site.slug} className="border-t border-border pt-5 text-sm font-semibold hover:text-primary">{site.label} →</a>)}</div></section> : null}

    {pageData.slug === "falcon-international-reservoir" ? <section aria-labelledby="falcon-reservoir-museum" className="border-t border-border pt-8">
      <p className="eyebrow text-primary">History beyond the water</p>
      <h2 id="falcon-reservoir-museum" className="mt-3 font-display text-3xl">How Falcon Reservoir reshaped Old Zapata</h2>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">The Zapata County Museum of History explains the relocation of Old Zapata when Falcon Dam and its reservoir transformed communities along the Rio Grande. Pair a lake visit with the museum in Zapata, and check its weekday hours and admission before traveling.</p>
      <a href="/destination/zapata-county-museum-history" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Explore the Zapata County Museum of History guide →</a>
    </section> : null}

    {pageData.historyNotes?.length ? <section aria-labelledby="lake-history-heading"><p className="eyebrow text-primary">Water and people</p><h2 id="lake-history-heading" className="mt-3 font-display text-4xl">How {o.name} Came to Be</h2><div className="mt-7 space-y-5">{pageData.historyNotes.map((paragraph) => <p key={paragraph} className="max-w-4xl text-base leading-8 text-muted-foreground">{paragraph}</p>)}</div>{pageData.sources.reservoirHistory ? <a href={pageData.sources.reservoirHistory.url} target="_blank" rel="noreferrer noopener" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Texas Water Development Board reservoir history →</a> : null}</section> : null}

    {pageData.visitorFAQs?.length ? <section aria-labelledby="lake-visitor-faq-heading"><p className="eyebrow text-primary">Frequently asked questions</p><h2 id="lake-visitor-faq-heading" className="mt-3 font-display text-3xl">Before visiting {o.name}</h2><div className="mt-5 divide-y divide-border border-t border-border">{pageData.visitorFAQs.map((item) => <details key={item.question} className="py-5"><summary className="cursor-pointer font-display text-xl">{item.question}</summary><p className="mt-3 text-sm leading-7 text-muted-foreground">{item.answer}</p></details>)}</div></section> : null}

    <section><p className="eyebrow text-primary">Cover & structure</p><h2 className="mt-3 font-display text-4xl">Fish Habitat and Structure</h2><div className="mt-7 grid gap-5 sm:grid-cols-2">{pageData.habitat.map((item) => <p key={item} className="border-t border-border pt-5 text-sm leading-7 text-muted-foreground">{item}</p>)}</div></section>

    <section><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-primary">Fish this lake</p><h2 className="mt-3 font-display text-4xl">Fish Species at {o.name}</h2></div><a href={showcaseLakeCanonicalPath(pageData.slug, "fish")} className="eyebrow border-b border-primary pb-1 text-primary">Full fish guide →</a></div><div className="mt-7 grid border-t border-border sm:grid-cols-2 lg:grid-cols-3">{pageData.fish.slice(0, 6).map((fish) => { const image = getFishingFishImage(fish.id); return <article key={fish.id} className="border-b border-border py-6 sm:px-5 sm:first:pl-0">{image ? <FishingPhoto image={image} showCredit={false} className="mb-4" imageClassName="aspect-[4/3] w-full object-contain bg-muted/30 p-3" /> : null}<p className="eyebrow text-primary">{fish.quality}</p><h3 className="mt-2 font-display text-2xl"><a href={fishingFoundationAnchor("species", fish.id)} className="hover:text-primary">{fish.name}</a></h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{fish.summary}</p></article>; })}</div></section>

    <section aria-labelledby="quick-answers" className="border-t border-border pt-8"><p className="eyebrow text-primary">Quick answers</p><h2 id="quick-answers" className="mt-3 font-display text-3xl">Plan Your Visit</h2><div className="mt-6 grid gap-6 md:grid-cols-3"><QuickAnswer question={`What is ${o.name} best known for?`} answer={pageData.identityAngle} /><QuickAnswer question={`How large is ${o.name}?`} answer={`${o.name} covers ${o.surfaceAcres.toLocaleString("en-US")} acres and reaches a published maximum depth of ${o.maxDepthFeet} feet.`} /><QuickAnswer question={`Where should I check ${o.name} fishing rules?`} answer="Use the current Texas Parks & Wildlife Department rules before harvesting fish; this guide avoids freezing changeable bag limits into evergreen copy." /></div></section>

    <section className="border-t border-border pt-8"><p className="eyebrow text-primary">Local fishing services</p><h2 className="mt-3 font-display text-3xl">Fishing Services Near {o.name}</h2><p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">TexasDefined can connect verified local businesses to the water they actually serve without letting advertising alter editorial fishing guidance.</p><div className="mt-6 flex flex-wrap gap-2">{pageData.businessCategories.map((category) => <span key={category} className="border border-border px-3 py-2 text-xs">{category}</span>)}</div>{businesses.length > 0 ? <div className="mt-8 grid gap-5 sm:grid-cols-2">{businesses.map((business) => <article key={business.id} className="border-t border-border pt-5"><p className="eyebrow text-primary">Local fishing service</p><h3 className="mt-2 font-display text-xl">{business.name}</h3><p className="mt-2 text-sm text-muted-foreground">{business.description}</p>{business.website && <a href={business.website} target="_blank" rel="noreferrer noopener" className="mt-3 inline-block border-b border-primary text-sm text-primary">Website →</a>}</article>)}</div> : <p className="mt-6 text-sm leading-7 text-muted-foreground">Local business inventory is ready, but no verified fishing-business listing is published for this lake yet. We do not invent businesses to make the directory look full.</p>}<Sponsored placements={placements} /></section>

    <section className="border-t border-border pt-8"><p className="eyebrow text-primary">Compare nearby waters</p><h2 className="mt-3 font-display text-3xl">Explore More Texas Fishing Lakes</h2><div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">{pageData.nearby.filter((item) => !item.external && item.href.startsWith("/fishing/lakes/")).map((item) => <a key={item.href} href={item.href} className="border-b border-primary pb-1 text-sm font-semibold text-primary">{item.label} →</a>)}<Link to="/fishing/lakes" className="border-b border-primary pb-1 text-sm font-semibold text-primary">All complete lake guides →</Link></div></section>
  </div>;
}

function Fish({ pageData }: { pageData: PageData }) { return <section><p className="eyebrow text-primary">Species, seasons & techniques</p><h2 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">Fish Species, Seasons and Techniques</h2><p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">These are durable patterns drawn from official fisheries guidance, not a claim about today's bite.</p><div className="mt-10 space-y-9">{pageData.fish.map((fish) => { const image = getFishingFishImage(fish.id); return <article key={fish.id} id={fish.id} className="scroll-mt-28 border-t border-border pt-7"><div className="grid gap-5 lg:grid-cols-[0.35fr_0.65fr]"><div>{image ? <FishingPhoto image={image} showCredit={false} className="mb-5" imageClassName="aspect-[4/3] w-full object-contain bg-muted/30 p-3" /> : null}<p className="eyebrow text-primary">{fish.prominence} · {fish.quality}</p><h3 className="mt-2 font-display text-3xl"><a href={fishingFoundationAnchor("species", fish.id)} className="hover:text-primary">{fish.name}</a></h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{fish.summary}</p><div className="mt-4 flex flex-wrap gap-2">{fish.techniques.map((technique) => <TechniquePill key={technique} label={technique} />)}</div></div><div className="grid gap-4 sm:grid-cols-2">{fish.seasons.map((pattern) => <div key={pattern.label} className="border-t border-border pt-4"><p className="eyebrow text-muted-foreground">{pattern.label}</p>{pattern.text !== fish.summary && <p className="mt-2 text-sm leading-6">{pattern.text}</p>}</div>)}</div></div></article>; })}</div><div className="mt-12 border-t border-border pt-9"><h2 className="font-display text-3xl">Habitats that shape fishing on {pageData.overview.name}</h2><p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">These lake-specific habitats come from the source-reviewed reservoir profile. Match techniques and fish species to real cover, water clarity and seasonal conditions rather than using a generic lake checklist.</p><ul className="mt-6 grid gap-4 sm:grid-cols-2">{pageData.habitat.map((note) => <li key={note} className="border-t border-border pt-4 text-sm leading-7 text-muted-foreground">{note}</li>)}</ul><a href={pageData.sources.tpwdLake.url} target="_blank" rel="noreferrer noopener" className="mt-6 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Official lake fishery and habitat source →</a></div></section>; }

function Access({ pageData }: { pageData: PageData }) { return <section><p className="eyebrow text-primary">Fishing access</p><h2 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">Boat Ramps and Fishing Access</h2><p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">Named facilities, when shown, are drawn from source-reviewed records. If only a general access inventory appears below, individual ramps have not yet been independently cataloged. Fees, closures and water-level usability can change; verify the operating source before travel.</p>{pageData.accessReviewedAt ? <p className="mt-4 text-xs text-muted-foreground">TPWD access inventory last reviewed by TexasDefined: {formatDate(pageData.accessReviewedAt)}. This is not live operator verification.</p> : null}<div className="mt-9 grid gap-x-8 border-t border-border md:grid-cols-2">{pageData.access.map((item) => <article key={item.name} className="border-b border-border py-7"><p className="eyebrow text-primary">{item.operator}</p><h3 className="mt-2 font-display text-2xl">{item.name}</h3><dl className="mt-4 space-y-2 text-sm leading-6"><div><dt className="inline text-muted-foreground">Launch: </dt><dd className="inline">{item.launch}</dd></div><div><dt className="inline text-muted-foreground">Fee: </dt><dd className="inline">{item.fee}</dd></div><div><dt className="inline text-muted-foreground">Availability: </dt><dd className="inline">{item.availability}</dd></div></dl><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.name}, ${pageData.overview.name}, Texas`)}`} target="_blank" rel="noreferrer noopener" className="mt-4 inline-block border-b border-primary pb-1 text-sm text-primary">Look up facility location (verify entrance) →</a></article>)}</div><a href={pageData.sources.tpwdAccess.url} target="_blank" rel="noreferrer noopener" className="eyebrow mt-7 inline-block border-b border-primary pb-1 text-primary">Verify all access with TPWD →</a></section>; }

function Boating({ pageData }: { pageData: PageData }) {
  const o = pageData.overview;
  const lakeImage = getFishingLakeImage(pageData.slug);
  const primaryRamp = pageData.access[0];
  const statusSource = pageData.sources.parkAlerts ?? pageData.sources.tpwdAccess;
  const statusLabel = pageData.sources.parkAlerts ? "Check current park & ramp alerts →" : "Verify current ramp status →";

  return <div className="space-y-14">
    <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
      <div>
        <p className="eyebrow text-primary">Before you launch</p>
        <h2 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">Boating {o.name}</h2>
        <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">Water level, ramp depth and navigation hazards can change the practical boating experience on a reservoir long before a facility is formally closed. Use the live lake-level source and the operating agency's current access notices immediately before towing.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">{pageData.boatingNotes.map((item) => <p key={item} className="border-t border-border pt-5 text-sm leading-7 text-muted-foreground">{item}</p>)}</div>
      </div>
      <aside className="border-t-2 border-foreground pt-5">
        <p className="eyebrow text-primary">Map & current conditions</p>
        {lakeImage ? <FishingPhoto image={lakeImage} className="mt-4" imageClassName="aspect-[4/3] w-full object-cover" /> : null}
        <div className={lakeImage ? "mt-5 aspect-[4/3] overflow-hidden border border-border bg-muted" : "mt-4 aspect-[4/3] overflow-hidden border border-border bg-muted"}><iframe title={`Boating map of ${o.name}`} src={`https://www.google.com/maps?q=${encodeURIComponent(o.mapQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full" /></div>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3"><a href={pageData.sources.liveLevel.url} target="_blank" rel="noreferrer noopener" className="eyebrow border-b border-primary pb-1 text-primary">{isLiveLakeLevelSource(pageData.sources.liveLevel.url) ? "Live lake level →" : "Official current conditions →"}</a><a href={statusSource.url} target="_blank" rel="noreferrer noopener" className="eyebrow border-b border-primary pb-1 text-primary">{statusLabel}</a></div>
        {pageData.liveDataNote ? <p className="mt-5 text-xs leading-6 text-muted-foreground">{pageData.liveDataNote}</p> : null}
      </aside>
    </section>

    <section aria-labelledby="boating-launch-access" className="border-t border-border pt-9">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-primary">Launch access</p><h2 id="boating-launch-access" className="mt-3 font-display text-3xl sm:text-4xl">Boat Ramps and Launch Planning</h2></div><a href={showcaseLakeCanonicalPath(pageData.slug, "access")} className="eyebrow border-b border-primary pb-1 text-primary">Full access guide →</a></div>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">An official listing is not a guarantee that the water reaches the end of a ramp today. Confirm both facility status and lake level before departure.</p>
      <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{pageData.access.map((item) => <article key={item.name} className="border-t-2 border-foreground pt-5"><p className="eyebrow text-primary">{item.kind.replace("-", " ")}</p><h3 className="mt-2 font-display text-2xl">{item.name}</h3><dl className="mt-4 space-y-2 text-sm leading-6"><div><dt className="inline text-muted-foreground">Launch: </dt><dd className="inline">{item.launch}</dd></div><div><dt className="inline text-muted-foreground">Fee: </dt><dd className="inline">{item.fee}</dd></div><div><dt className="inline text-muted-foreground">Status: </dt><dd className="inline">{item.availability}</dd></div></dl></article>)}</div>
    </section>

    <section className="border-t border-border pt-9">
      <p className="eyebrow text-primary">Lake-specific operating context</p>
      <h2 className="mt-3 font-display text-3xl sm:text-4xl">Conditions and Launch Decisions at {o.name}</h2>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">These durable lake facts are drawn from the linked official reservoir record, not an assertion of today's launch conditions. Use them to interpret the live lake level and access notices for this particular waterbody.</p>
      <dl className="mt-7 grid gap-5 border-t border-border sm:grid-cols-2 lg:grid-cols-3">
        <Fact label="Normal water clarity" value={o.normalClarity} />
        <Fact label="Published normal fluctuation" value={o.normalFluctuation} />
        <Fact label="Maximum reported depth" value={`${o.maxDepthFeet} feet`} />
        <Fact label="Lake area" value={`${o.surfaceAcres.toLocaleString("en-US")} acres`} />
        <Fact label="Waterway" value={o.waterway} />
        <Fact label="Managing authority" value={o.controllingAuthority} />
      </dl>
      <div className="mt-7">
        <QuickAnswer question="Where should I start a launch-status check?" answer={primaryRamp ? `Review ${primaryRamp.name}, then compare the full official access inventory, current lake elevation and operator notices before towing.` : "Use the operator's official access inventory and today's lake elevation before towing."} />
      </div>
      <p className="mt-5 text-xs leading-6 text-muted-foreground">The general Texas boating-safety checklist lives in the statewide guides; this page focuses on what the lake-specific sources actually establish.</p>
    </section>

    <section className="border-t border-border pt-9">
      <p className="eyebrow text-primary">Build the rest of the trip</p><h2 className="mt-3 font-display text-3xl sm:text-4xl">Camping, Fishing and Nearby Places</h2>
      <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3"><a href={showcaseLakeCanonicalPath(pageData.slug)} className="border-b border-primary pb-1 text-sm font-semibold text-primary">{o.name} overview →</a><a href={showcaseLakeCanonicalPath(pageData.slug, "fish")} className="border-b border-primary pb-1 text-sm font-semibold text-primary">Fish species →</a><a href={showcaseLakeCanonicalPath(pageData.slug, "camping")} className="border-b border-primary pb-1 text-sm font-semibold text-primary">Camping →</a><a href={showcaseLakeCanonicalPath(pageData.slug, "nearby")} className="border-b border-primary pb-1 text-sm font-semibold text-primary">Nearby places →</a><a href={showcaseLakeCanonicalPath(pageData.slug, "regulations")} className="border-b border-primary pb-1 text-sm font-semibold text-primary">Fishing regulations →</a></div>
    </section>
  </div>;
}

function Regulations({ pageData }: { pageData: PageData }) {
  const officialRules = pageData.sources.tpwdRegulations.url;
  const targetedSpecies = pageData.fish.filter((fish) => fish.prominence === "Primary target").slice(0, 6);
  return <div className="space-y-12">
    <section>
      <p className="eyebrow text-primary">Rules planning</p>
      <h2 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">Fishing Rules for {pageData.overview.name}</h2>
      <p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">Source review: {formatDate(pageData.sectionResearch?.reviewedAt ?? pageData.verifiedAt)}. This page identifies the fisheries and locally documented concerns worth checking; it is not a current legal bag-limit table. For an enforceable answer, open TPWD's current published rules and the waterbody exceptions before keeping a fish.</p>
      <div className="mt-9 border-t border-border">{pageData.regulations.map((row) => <div key={row.label} className="grid gap-2 border-b border-border py-5 sm:grid-cols-[0.3fr_0.7fr]"><h3 className="font-display text-xl">{row.label}</h3><div><p className="text-sm leading-6 text-muted-foreground">{row.text}</p>{row.sourceUrl && <a href={row.sourceUrl} target="_blank" rel="noreferrer noopener" className="mt-2 inline-block border-b border-primary pb-1 text-xs font-semibold text-primary">Read the official regulation source →</a>}</div></div>)}</div>
      <div className="mt-7 flex flex-wrap gap-5 text-sm font-semibold"><a href={officialRules} target="_blank" rel="noreferrer noopener" className="border-b border-primary pb-1 text-primary">TPWD current freshwater regulations →</a><a href={pageData.sources.tpwdLake.url} target="_blank" rel="noreferrer noopener" className="border-b border-primary pb-1 text-primary">TPWD lake-specific fishing information →</a></div>
    </section>
    <section className="border-t border-border pt-8">
      <h2 className="font-display text-3xl">Species to check before harvest</h2>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">The fish below are documented in this lake's sourced profile. They are not a list of legal keepers: seasonal closures, waterbody exceptions, species identification and harvest limits are separate questions.</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2">{targetedSpecies.map((fish) => <article key={fish.id} className="border-t border-border pt-5"><h3 className="font-display text-xl">{fish.name}</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">{fish.summary}</p><p className="mt-3 text-xs leading-6 text-muted-foreground">Verify this species' current bag, size and applicable waterbody exceptions at TPWD.</p></article>)}</div>
      {pageData.sources.fishConsumption && <p className="mt-7 text-sm leading-7"><a href={pageData.sources.fishConsumption.url} target="_blank" rel="noreferrer noopener" className="border-b border-primary pb-1 text-primary">See the official fish-consumption notice for this waterbody →</a></p>}
      {pageData.sources.cityBoatRules && <p className="mt-5 text-sm leading-7"><a href={pageData.sources.cityBoatRules.url} target="_blank" rel="noreferrer noopener" className="border-b border-primary pb-1 text-primary">See applicable local watercraft restrictions →</a></p>}
    </section>
  </div>;
}

function Camping({ pageData }: { pageData: PageData }) {
  const namedAccess = pageData.access.filter((site) => !/public access inventory|access overview/i.test(site.name)).slice(0, 4);
  if (pageData.campingProhibited) return <div className="space-y-10"><section><p className="eyebrow text-primary">Know before you stay</p><h2 className="mt-3 font-display text-4xl">No overnight camping at {pageData.overview.name}</h2><p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">The sourced lake record reports camping is not allowed at this waterbody. Boat ramps, fishing piers, picnic tables and day-use parks are not campsites. Choose lodging outside the restricted area and confirm current access rules before setting out.</p><a href={pageData.sources.tpwdAccess.url} className="mt-6 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary" target="_blank" rel="noreferrer noopener">Official access and overnight-use information →</a></section><section className="border-t border-border pt-7"><h3 className="font-display text-2xl">Where to start a separate lodging search</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">The lake profile identifies these nearby communities: {pageData.overview.nearestCommunities.join(", ")}. Their inclusion does not verify a particular campsite or hotel.</p>
    {pageData.sectionResearch && <div className="mt-7 grid gap-5 sm:grid-cols-2">{pageData.camping.map((site) => <article key={site.name} className="border-t border-border pt-4"><h4 className="font-semibold">{site.name}</h4><p className="mt-3 text-sm leading-7 text-muted-foreground">{site.summary}</p><a href={site.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block border-b border-primary text-sm text-primary">Source and any off-lake overnight options →</a></article>)}</div>}
    </section></div>;
  return <div className="space-y-12"><section><p className="eyebrow text-primary">Stay near the water</p><h2 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">Camping Near {pageData.overview.name}</h2>{pageData.sectionResearch && <p className="mt-3 text-xs text-muted-foreground">Campground sources reviewed {formatDate(pageData.sectionResearch.reviewedAt)}; same-day availability is not verified.</p>}<p className="mt-5 max-w-3xl text-sm leading-7 text-muted-foreground">The entries below distinguish a source-named overnight facility from a general recreation-area starting point. A ramp, marina or day-use park is not proof that camping is permitted. Confirm the operator's actual overnight rules and bookings before travel.</p><div className="mt-9 grid gap-6 lg:grid-cols-2">{pageData.camping.map((item) => <article key={item.name} className="border-t-2 border-foreground pt-5"><p className="eyebrow text-primary">{item.type}</p><h3 className="mt-2 font-display text-2xl">{item.name}</h3><p className="mt-4 text-sm leading-7 text-muted-foreground">{item.summary}</p><a href={item.href} target="_blank" rel="noreferrer noopener" className="eyebrow mt-5 inline-block border-b border-primary pb-1 text-primary">Check source and overnight availability →</a></article>)}</div></section>
    <section className="border-t border-border pt-8"><h2 className="font-display text-3xl">Plan your fishing access separately</h2><p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{pageData.overview.name} is managed by {pageData.overview.controllingAuthority}; the nearest communities in the lake record are {pageData.overview.nearestCommunities.join(", ")}. Use named boat-access details to choose a launch, but book only after the campsite operator confirms overnight use.</p><div className="mt-7 grid gap-4 sm:grid-cols-2">{namedAccess.map((site) => <article key={site.name} className="border-t border-border pt-4"><h3 className="font-semibold">{site.name}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{site.operator} · {site.launch}</p><p className="mt-2 text-sm leading-6 text-muted-foreground">{site.availability}</p></article>)}</div><a className="mt-6 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary" href={pageData.sources.tpwdAccess.url} target="_blank" rel="noreferrer noopener">TPWD lake-access and recreation inventory →</a></section>
  </div>;
}

function Nearby({ pageData }: { pageData: PageData }) {
  const realPlaces = pageData.nearby.filter((place) => place.external || place.href.startsWith("/destination/"));
  const regionalLinks = pageData.nearby.filter((place) => !place.external && !place.href.startsWith("/destination/"));
  return <div className="space-y-12"><section><p className="eyebrow text-primary">Build a bigger trip</p><h2 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">Things to Do Near {pageData.overview.name}</h2>{pageData.sectionResearch && <p className="mt-3 text-xs text-muted-foreground">Named attractions reviewed {formatDate(pageData.sectionResearch.reviewedAt)}; check operator status before visiting.</p>}<p className="mt-5 max-w-3xl text-sm leading-7 text-muted-foreground">{pageData.overview.name} sits in the {pageData.overview.region} region; nearby communities in the verified lake record include {pageData.overview.nearestCommunities.join(", ")}. The named destinations below have separate guides or operator sources. Related counties and reservoirs are browsing options, not promises of a particular travel time.</p>
      {realPlaces.length > 0 ? <div className="mt-9 grid gap-x-8 border-t border-border md:grid-cols-2">{realPlaces.map((item) => <article key={item.label} className="border-b border-border py-7"><h3 className="font-display text-2xl">{item.label}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{item.description}</p>{item.external ? <a href={item.href} target="_blank" rel="noreferrer noopener" className="eyebrow mt-5 inline-block border-b border-primary pb-1 text-primary">Official source →</a> : <a href={item.href} className="eyebrow mt-5 inline-block border-b border-primary pb-1 text-primary">TexasDefined destination guide →</a>}</article>)}</div> : <p className="mt-6 border-l-2 border-primary pl-5 text-sm leading-7 text-muted-foreground">No independently researched attraction is attached to this lake profile yet. The links below provide geographic orientation, not an invented list of nearby attractions.</p>}
    </section>
    <section className="border-t border-border pt-8"><h2 className="font-display text-3xl">Nearby counties and other lakes</h2><div className="mt-6 grid gap-x-8 border-t border-border md:grid-cols-2">{regionalLinks.map((item) => <article key={item.label} className="border-b border-border py-6"><h3 className="font-display text-xl">{item.label}</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">{item.description}</p><a href={item.href} className="mt-4 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Browse this location →</a></article>)}</div></section>
  </div>;
}

function Reports({ reports, pageData }: { reports: FishingReport[]; pageData: PageData }) { return <section><p className="eyebrow text-primary">Fishing reports</p><h2 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">Latest Available Fishing Report</h2><p className="mt-5 max-w-3xl text-base leading-8 text-muted-foreground">Fishing conditions can change quickly. Each report keeps its original publication date and source so you can see how recent the information is.</p>{reports.length > 0 ? <div className="mt-9 space-y-6">{reports.map((report) => <article key={report.id} className="border-t border-border pt-6"><p className="eyebrow text-primary">Published {formatDate(report.publishedAt)}</p><h3 className="mt-2 font-display text-2xl">{report.title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{report.summary}</p></article>)}</div> : <div className="mt-9 border-l-2 border-primary pl-5"><h3 className="font-display text-2xl">No recent report is available.</h3><p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">Check TPWD for the latest official lake information while a newer dated fishing report is unavailable.</p></div>}<a href={pageData.sources.tpwdLake.url} target="_blank" rel="noreferrer noopener" className="eyebrow mt-7 inline-block border-b border-primary pb-1 text-primary">Open official TPWD lake page →</a></section>; }

function Guides({ guides, placements, pageData }: { guides: FishingGuide[]; placements: FishingPlacement[]; pageData: PageData }) { return <section><p className="eyebrow text-primary">Local expertise</p><h2 className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">Fishing Guides for This Lake</h2>{guides.length > 0 ? <div className="mt-9 grid gap-6 md:grid-cols-2">{guides.map((guide) => <article key={guide.id} className="border-t-2 border-foreground pt-5"><p className="eyebrow text-primary">Fishing guide listing</p><h3 className="mt-2 font-display text-2xl">{guide.businessName}</h3>{guide.bio && <p className="mt-3 text-sm leading-7 text-muted-foreground">{guide.bio}</p>}{guide.website && <a href={guide.website} target="_blank" rel="noreferrer noopener" className="mt-5 inline-block border-b border-primary text-sm text-primary">Guide website →</a>}</article>)}</div> : <div className="mt-9 border-l-2 border-primary pl-5"><h3 className="font-display text-2xl">No {pageData.overview.name} guide has cleared the verified-listing gate yet.</h3><p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">We will not fill the directory with scraped names or implied endorsements. Guides can submit a profile for verification and future report/article contributor access.</p><Link to="/partner-with-us" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Partner with TexasDefined →</Link></div>}<Sponsored placements={placements} /><div className="mt-9 border-t border-border pt-6"><p className="eyebrow text-primary">Sponsorship policy</p><p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">Paid placement never changes the verified-listing requirement or editorial fishing advice. Sponsored positions are labeled and kept separate from organic guide listings.</p></div></section>; }

function Sponsored({ placements }: { placements: FishingPlacement[] }) { if (!placements.length) return null; return <div className="mt-9 border-t border-border pt-6"><p className="eyebrow text-primary">Sponsored</p><div className="mt-5 grid gap-5 sm:grid-cols-2">{placements.map((placement) => <article key={placement.id} className="border border-border p-5"><p className="text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">Sponsored placement</p><p className="mt-3 text-sm leading-6">A paid lake-area partner. Sponsorship does not affect species ratings, lake advice or guide verification.</p><a href={placement.destinationUrl} target="_blank" rel="noreferrer noopener sponsored" className="mt-4 inline-block border-b border-primary pb-1 text-sm text-primary">Visit sponsored partner →</a></article>)}</div></div>; }

function SourceFooter({ pageData }: { pageData: PageData }) {
  const baseSources = Object.values(pageData.sources);
  const dossierSources = (pageData.sectionResearch?.sourceUrls ?? [])
    .filter((url) => /^https:\/\//.test(url))
    .map((url) => {
      const host = url.replace(/^https:\/\//, "").split("/")[0];
      return { label: `Individually researched lake/park source — ${host}`, url };
    });
  const sources = [...new Map([...baseSources, ...dossierSources].map((source) => [source.url, source])).values()];
  return <section className="mt-16 border-t border-border pt-8" aria-label="Official references and research transparency">
    <p className="eyebrow text-primary">Source transparency</p>
    <h2 className="mt-2 font-display text-2xl">Sources behind this lake guide</h2>
    <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">Core lake facts were reviewed {formatDate(pageData.verifiedAt)}. {pageData.sectionResearch ? `Campground, regulations and named-place research was reviewed ${formatDate(pageData.sectionResearch.reviewedAt)}.` : "Some camping, regulation or attraction records may still need independent sourcing."} Park availability, closure notices, fish limits and fishing conditions can change; these references are not a real-time operator confirmation.</p>
    <ul className="mt-6 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">{sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer noopener" className="border-b border-border pb-1 hover:border-primary hover:text-primary">{source.label} →</a></li>)}</ul>
  </section>;
}
function Fact({ label, value }: { label: string; value: string }) { return <div><dt className="eyebrow text-muted-foreground">{label}</dt><dd className="mt-1 text-sm">{value}</dd></div>; }
function QuickAnswer({ question, answer }: { question: string; answer: string }) { return <div className="border-t border-border pt-5"><h3 className="font-display text-xl">{question}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{answer}</p></div>; }
function formatDate(value: string) { const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value); return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }); }


const TECHNIQUE_SLUG_BY_LABEL: Record<string, string> = {
  "soft plastics": "soft-plastics",
  crankbaits: "crankbaits",
  spinnerbaits: "spinnerbaits",
  topwater: "topwater",
  trolling: "trolling",
  "vertical jigging": "vertical-jigging",
  "jigs and minnows": "jigs-and-minnows",
  "live bait": "live-bait",
  "cut bait": "cut-bait",
};

function TechniquePill({ label }: { label: string }) {
  const slug = TECHNIQUE_SLUG_BY_LABEL[label.trim().toLowerCase()];
  if (!slug || !isPublishedFishingTechniqueSlug(slug)) return <span className="border border-border px-2.5 py-1 text-xs text-muted-foreground">{label}</span>;
  return <a href={fishingTechniqueCanonicalPath(slug)} className="border border-border px-2.5 py-1 text-xs text-muted-foreground hover:border-primary hover:text-primary">{label}</a>;
}
