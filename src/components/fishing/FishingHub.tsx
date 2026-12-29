import { getRouteApi, Link, Outlet } from "@tanstack/react-router";

import { TexasExplainedContextLinks } from "@/components/editorial/TexasExplainedContextLinks";
import { FishingPhoto } from "@/components/fishing/FishingPhoto";
import { FishingMerchSpotlight } from "@/components/fishing/FishingMerchSpotlight";
import { Container } from "@/components/layout/Container";
import { getFishingFishImage, getFishingLakeImage } from "@/data/fishing/image-library";
import { fishingFoundationAnchor, isCompleteFishingLakeSlug } from "@/data/fishing/slugs";
import { RIVER_AUTHORITY_RELATIONS } from "@/data/river-authority-relations";
import type { FishSpecies, FishingLake, LakeSpeciesProfile } from "@/data/fishing/types";

const hubRoute = getRouteApi("/fishing");

// Offline diagnostic branch only; preserve actual component and imports unchanged.
function traceFishingHubOffline(event:string) {
  if(typeof window!=="undefined"&&window.location.hostname==="127.0.0.1"){
    const w=window as any;
    const trace=w.__tdFishingOfflineModuleTrace??=[];
    if(trace.length<100)trace.push({event,ms:Math.round(performance.now())});
    w.__tdFishingOfflineModuleTrace=trace;
  }
}
traceFishingHubOffline("hub-module-evaluated");
export function FishingHubRoutePage() {
  if(typeof traceFishingHubOffline==="function")traceFishingHubOffline("hub-route-render");
  const data = hubRoute.useLoaderData();
  if ("nested" in data) return <Outlet />;
  const { lakes, species, lakeSpecies, resourceAvailability } = data;
  return <FishingHub lakes={lakes} species={species} lakeSpecies={lakeSpecies} resourceAvailability={resourceAvailability} />;
}

interface FishingHubProps {
  lakes: FishingLake[];
  species: FishSpecies[];
  lakeSpecies: LakeSpeciesProfile[];
  resourceAvailability: { reports: boolean; reportsCurrent: boolean; guides: boolean; access: boolean };
}

export function FishingHub({ lakes, species, lakeSpecies, resourceAvailability }: FishingHubProps) {
  traceFishingHubOffline("hub-component-render");
  const speciesById = new Map(species.map((row) => [row.id, row]));
  const featuredSpecies = [...species]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.commonName.localeCompare(b.commonName))
    .slice(0, 8);
  const featuredLakes = lakes.slice(0, 6);

  return <>
    <Container className="pt-8 sm:pt-10"><nav aria-label="Breadcrumb" className="text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground"><ol className="flex flex-wrap items-center gap-2"><li><Link to="/" className="hover:text-foreground">Front page</Link></li><li aria-hidden>·</li><li aria-current="page">Fishing</li></ol></nav></Container>

    <section className="mt-5 border-b border-border bg-ink text-ink-foreground">
      <Container className="py-16 sm:py-24">
        <p className="eyebrow text-ink-foreground/70">Texas Defined Fishing</p>
        <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[0.96] sm:text-7xl">Fishing in Texas</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-ink-foreground/82">Find lakes by where you want to go and what you want to catch, then move into lake guides, fish-species pages, seasonal patterns, source-backed lake access and official regulations.</p>
        <div className="mt-8 flex flex-wrap gap-5 text-sm">
          <Link to="/fishing/plan" className="border-b border-ink-foreground pb-1 font-semibold text-ink-foreground">Open the full lake finder →</Link>
          <Link to="/texas-fishing-license" className="border-b border-ink-foreground/50 pb-1 text-ink-foreground/75">Texas fishing license →</Link>
          <Link to="/fishing/regulations" className="border-b border-ink-foreground/50 pb-1 text-ink-foreground/75">Fishing regulations →</Link>
          <a href="/fishing/access" data-fishing-access-hub-entry="primary" className="border-b border-ink-foreground/50 pb-1 text-ink-foreground/75">Find fishing access →</a>
        </div>
      </Container>
    </section>

    <Container className="py-12 sm:py-16">
      <section aria-labelledby="lake-finder-heading" className="border-b border-border pb-14">
        <div className="max-w-3xl">
          <p className="eyebrow text-primary">Texas fishing lake finder</p>
          <h2 id="lake-finder-heading" className="mt-3 font-display text-4xl sm:text-5xl">Where would you like to go fishing?</h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">Tell us where you want to be and what you want to catch. Enter a lake, city, ZIP code, county or region, and choose more than one fish when you want to.</p>
        </div>

        <form method="get" action="/fishing/plan" className="mt-8 border-y border-border py-8">
          <label className="block max-w-3xl">
            <span className="eyebrow text-muted-foreground">Lake, city, ZIP code, county or region</span>
            <input name="q" maxLength={80} placeholder="Lake Conroe, Houston, 77494, Travis County…" className="mt-3 w-full border border-border bg-background px-4 py-3 text-base" />
          </label>

          <fieldset className="mt-7">
            <legend className="eyebrow text-muted-foreground">What would you like to fish for? <span className="normal-case tracking-normal text-muted-foreground">(multi-select)</span></legend>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {species.map((fish) => <label key={fish.id} className="flex cursor-pointer items-center gap-3 border border-border px-3 py-2.5 text-sm hover:border-primary/60"><input type="checkbox" name="species" value={fish.slug} /><span>{fish.commonName}</span></label>)}
            </div>
          </fieldset>

          <div className="mt-7 flex flex-wrap items-center gap-5">
            <button type="submit" className="bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Find lakes</button>
            <label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" name="match" value="all" /><span>Require every selected fish</span></label>
          </div>
        </form>
      </section>

      <section aria-labelledby="browse-species" className="py-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl"><p className="eyebrow text-primary">Fish of Texas</p><h2 id="browse-species" className="mt-3 font-display text-4xl sm:text-5xl">Browse Texas Fish Species</h2><p className="mt-4 text-base leading-7 text-muted-foreground">Every published fish record has its own Texas guide and connects back to lakes supported by verified lake-to-species data.</p></div>
          <Link to="/fishing/species" className="eyebrow border-b border-primary pb-1 text-primary">Browse every Texas fish guide →</Link>
        </div>
        <div className="mt-8 grid border-t border-border sm:grid-cols-2 lg:grid-cols-4">
          {featuredSpecies.map((fish) => { const image = getFishingFishImage(fish.slug); return <article key={fish.id} className="border-b border-border py-6 sm:px-5 sm:first:pl-0">{image ? <FishingPhoto image={image} showCredit={false} className="mb-4" imageClassName="aspect-[4/3] w-full object-contain bg-muted/30 p-3" /> : null}<p className="eyebrow text-primary">{fish.taxonKind === "group" ? "Fishing group" : "Fish species"}</p><h3 className="mt-2 font-display text-2xl"><a href={fishingFoundationAnchor("species", fish.slug)} className="hover:text-primary">{fish.commonName}</a></h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{fish.summary}</p><a href={`/fishing/plan?species=${fish.slug}`} className="mt-4 inline-block border-b border-primary pb-1 text-xs font-semibold text-primary" rel="nofollow">Find lakes for {fish.commonName} →</a></article>; })}
        </div>
      </section>

      <section aria-labelledby="featured-lakes" className="border-t border-border py-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl"><p className="eyebrow text-primary">Explore fishing lakes</p><h2 id="featured-lakes" className="mt-3 font-display text-4xl sm:text-5xl">Featured Texas Fishing Lakes</h2><p className="mt-4 text-base leading-7 text-muted-foreground">Open a lake for its fish relationships and planning details, or use the finder when you already know the place or species you want.</p></div>
          <Link to="/fishing/lakes" className="eyebrow border-b border-primary pb-1 text-primary">Browse fishing lakes →</Link>
        </div>
        <p className="mt-5 max-w-4xl text-sm leading-7 text-muted-foreground">Fishery labels such as Excellent, Good and Fair are qualitative, lake-and-species-specific summaries of the cited fishery information—not measured catch probabilities, live bite reports or guarantees. Read our <a href="#fishing-research-method" className="border-b border-primary text-primary">research methodology</a>, individual lake citations and <a href="https://tpwd.texas.gov/fishboat/fish/recreational/lakes/" target="_blank" rel="noopener noreferrer" className="border-b border-primary text-primary">TPWD lake assessments</a> before traveling.</p>
        <div className="mt-8 grid gap-x-8 border-t border-border lg:grid-cols-2">
          {featuredLakes.map((lake) => {
            const targets = lakeSpecies
              .filter((relation) => relation.lakeId === lake.id)
              .map((relation) => ({ relation, fish: speciesById.get(relation.speciesId) }))
              .filter((row) => Boolean(row.fish))
              .slice(0, 4);
            const image = getFishingLakeImage(lake.slug);
            return <article key={lake.id} className="border-b border-border py-7">
              {image ? <FishingPhoto image={image} className="mb-6" imageClassName="aspect-[16/9] w-full object-cover" /> : null}
              <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="eyebrow text-primary">{formatRegion(lake.region)}</p><h3 className="mt-2 font-display text-3xl"><a href={fishingFoundationAnchor("lake", lake.slug)} className="hover:text-primary">{lake.name}</a></h3></div><span className="text-xs text-muted-foreground">{isCompleteFishingLakeSlug(lake.slug) ? "Full fishing guide" : "Lake profile"}</span></div>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">{lake.summary}</p>
              {targets.length ? <div className="mt-5 flex flex-wrap gap-2">{targets.map(({ relation, fish }) => <span key={relation.id} className="border border-border px-3 py-1.5 text-xs">{fish?.commonName} · {titleCase(relation.quality)}</span>)}</div> : null}
              <a href={fishingFoundationAnchor("lake", lake.slug)} className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Open lake page →</a>
            </article>;
          })}
        </div>
      </section>

      <FishingMerchSpotlight speciesNames={featuredSpecies.map((fish) => fish.commonName)} />

      <section className="border-t border-border py-14" aria-labelledby="river-fishing-guide-heading">
        <p className="eyebrow text-primary">River fishing</p>
        <h2 id="river-fishing-guide-heading" className="mt-3 font-display text-4xl">Fishing Texas Rivers</h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground">River fisheries differ from reservoir fishing. Choose the actual reach before deciding which access rules, gear, harvest restrictions or health advisories apply. A watershed connection does not guarantee a public fishing bank.</p>
        <details className="mt-7 border-y border-border py-5" open>
          <summary className="cursor-pointer font-semibold text-primary">Explore every published Texas river fishing and visitor guide</summary>
          <nav className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3" aria-label="River fishing and visitor guides">
            {RIVER_AUTHORITY_RELATIONS.map((river) => <Link key={river.slug} to={`/article/${river.slug}`} className="group border-t border-border py-3">
              <strong className="block font-display text-lg group-hover:text-primary">{river.name}</strong>
              <span className="mt-1 block text-sm leading-6 text-muted-foreground">Reach-specific fishing, legal access, camping context and source references</span>
            </Link>)}
          </nav>
        </details>
      </section>

      <section className="border-t border-border py-14" aria-labelledby="fishing-resources">
        <p className="eyebrow text-primary">Fishing resources</p>
        <h2 id="fishing-resources" className="mt-3 font-display text-4xl">More Texas Fishing Resources</h2>
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <Resource href="/fishing/compare" title="Compare fishing lakes" copy="Put up to three lake guides side by side." />
          <Resource href="/fishing/seasons" title="Fishing seasons" copy="Understand durable seasonal patterns without confusing them with today's bite." />
          <Resource href="/fishing/techniques" title="Fishing techniques" copy="Browse source-backed methods connected to Texas lakes and species." />
          <Resource href="/fishing/structure" title="Structure & cover" copy="Learn how points, ledges, channels, brush, timber and docks create fishing targets." />
          <Resource href="/fishing/vegetation" title="Aquatic vegetation" copy="Read grass lines, hydrilla, reeds, flooded plants and vegetation edges." />
          {resourceAvailability.reports ? <Resource href="/fishing/reports" title={resourceAvailability.reportsCurrent ? "Fishing reports" : "Historical fishing reports"} copy={resourceAvailability.reportsCurrent ? "Read dated fishing reports and check their freshness before planning." : "Explore attributable archived observations; TPWD weekly reports are currently on hold, and these reports are not live conditions."} /> : null}
          <Resource href="/fishing/access" title="Fishing access" copy={fishingAccessHubCopy(resourceAvailability.access)} />
          {!resourceAvailability.access && <Resource href="/fishing/lakes/lake-conroe/access" title="Lake Conroe access" copy="Explore the source-backed access guide for Lake Conroe." />}
          {resourceAvailability.guides ? <Resource href="/fishing/guides" title="Fishing guides" copy="Browse verified local guide profiles connected to the waters they serve." /> : null}
          <Resource href="/shop/fishing-shirts" title="Texas fishing shirts" copy="See Texas Defined bass, lake, tackle and coastal angler graphic tees. Product pages show current options and checkout." />
          <Resource href="/hunting" title="Texas hunting" copy="Explore Texas hunting seasons, species, public-land planning and licensing." />
        </div>
      </section>

      <section className="border-t border-border py-14" aria-labelledby="fishing-research-method">
        <p className="eyebrow text-primary">Sources and methodology</p>
        <h2 id="fishing-research-method" className="mt-3 font-display text-4xl">How we research Texas fishing</h2>
        <p className="mt-5 max-w-4xl text-base leading-8 text-muted-foreground">TexasDefined combines named lake and fish-species records with published sources, especially the Texas Parks and Wildlife Department (TPWD), reservoir authorities and the official regulations. This is desk research, not a claim that our editors personally fished every lake or verified today's conditions at each launch.</p>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <article className="border-t border-border pt-5">
            <h3 className="font-display text-2xl">What fishery labels mean</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Excellent, Good, Fair and Poor are source-informed editorial descriptions for a particular fishery, not a statistical rating or a measured chance of catching fish. They summarize durable opportunity; the lake's cited species records give the underlying context. A label never represents a same-day fishing forecast or a paid recommendation.</p>
          </article>
          <article className="border-t border-border pt-5">
            <h3 className="font-display text-2xl">Check the right source</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Start with the individual lake guide for its source references and reviewed dates. For harvesting rules, consult the current <a href="https://tpwd.texas.gov/regulations/outdoor-annual/fishing/" target="_blank" rel="noopener noreferrer" className="border-b border-primary text-primary">TPWD Outdoor Annual</a>. For species and lake assessments, compare the <a href="https://tpwd.texas.gov/fishboat/fish/recreational/lakes/" target="_blank" rel="noopener noreferrer" className="border-b border-primary text-primary">TPWD lake registry</a>.</p>
          </article>
          <article className="border-t border-border pt-5">
            <h3 className="font-display text-2xl">What's not live</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Old source-check dates do not establish today's water level, park access, operating hours, launch conditions, fees or fishing reports. Confirm conditions with the site operator before you travel, and check official harvest rules before you keep a fish. Missing or unverified facts are not substitutes for an operator's current notice.</p>
          </article>
        </div>
        <p className="mt-7 max-w-4xl text-sm leading-7 text-muted-foreground">Have a source, facility or species correction? <Link to="/corrections-policy" className="border-b border-primary font-semibold text-primary">Read our corrections policy and send an update</Link>. We distinguish published source evidence from firsthand field reporting and do not invent fishing experiences or customer reviews.</p>
      </section>

      <TexasExplainedContextLinks surface="fishing" />
    </Container>
  </>;
}

// The public directory owns its coverage and indexability policy. A hub-only
// availability result must never hide navigation to that canonical visitor route.
function fishingAccessHubCopy(hasVerifiedAccess: boolean) {
  return hasVerifiedAccess
    ? "Explore documented ramps and marinas with official source links."
    : "Find lake access information and official source links when available. Confirm conditions with the site operator.";
}

function Resource({ href, title, copy }: { href: string; title: string; copy: string }) {
  return <article className="border-t border-border pt-5"><h3 className="font-display text-2xl"><a href={href} className="hover:text-primary">{title}</a></h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{copy}</p><a href={href} className="mt-4 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Explore →</a></article>;
}

function formatRegion(value: string) {
  if (value === "prairies-lakes") return "Prairies & Lakes";
  return titleCase(value);
}

function titleCase(value: string) { return value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase()); }
