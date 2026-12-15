import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

import { Container } from "@/components/layout/Container";
import { FishingMerchSpotlight } from "@/components/fishing/FishingMerchSpotlight";
import { FishAuthorityNote } from "@/components/fishing/FishAuthorityNote";
import { FishIdentificationSection } from "@/components/fishing/FishIdentificationSection";
import { FishingPhoto } from "@/components/fishing/FishingPhoto";
import { getFishingFishImage } from "@/data/fishing/image-library";
import type { loadLargemouthBassPageDataServer } from "@/data/fishing/largemouth-bass-page-data.server";

type PageData = Awaited<ReturnType<typeof loadLargemouthBassPageDataServer>>;

const seasonLabel: Record<string, string> = { spring: "Spring", summer: "Summer", fall: "Fall", winter: "Winter" };
const formatRegion = (value: string) => value.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

export function FishSpeciesGuide({ pageData }: { pageData: PageData }) {
  const { species, profile, rankedLakes, recommendedTechniques, relatedSpecies, verifiedGuides, sponsoredPlacements, regions } = pageData;
  const [lakeSearch, setLakeSearch] = useState("");
  const [qualityFilter, setQualityFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [finderHydrated, setFinderHydrated] = useState(false);
  useEffect(() => { setFinderHydrated(true); }, []);
  const regionOptions = [...new Set(rankedLakes.map((row) => row.lake.region))].sort();
  const searchTerm = lakeSearch.trim().toLocaleLowerCase();
  const filteredLakes = rankedLakes.filter((row) =>
    (!searchTerm || row.lake.name.toLocaleLowerCase().includes(searchTerm)) &&
    (qualityFilter === "all" || row.relation.quality === qualityFilter) &&
    (regionFilter === "all" || row.lake.region === regionFilter)
  );
  const hasLakeFilters = Boolean(lakeSearch || qualityFilter !== "all" || regionFilter !== "all");

  return (
    <>
      <Container className="pt-8 sm:pt-10">
        <nav aria-label="Breadcrumb" className="text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link to="/" className="hover:text-foreground">Front page</Link></li>
            <li aria-hidden>·</li>
            <li><Link to="/fishing" className="hover:text-foreground">Fishing</Link></li>
            <li aria-hidden>·</li>
            <li><Link to="/fishing/species" className="hover:text-foreground">Fish species</Link></li>
            <li aria-hidden>·</li>
            <li aria-current="page">{species.commonName}</li>
          </ol>
        </nav>
      </Container>

      <section className="mt-5 border-b border-border bg-ink text-ink-foreground">
        <Container className="py-16 sm:py-24">
          <p className="eyebrow text-ink-foreground/70">Texas species fishing guide</p>
          <h1 className="mt-4 max-w-5xl font-display text-5xl leading-[0.96] sm:text-7xl">Largemouth Bass Fishing in Texas</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-ink-foreground/82">{species.summary}</p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm"><a href="#bass-identification" className="border-b border-ink-foreground/50 pb-1 font-semibold">Identify your bass ↓</a><a href="/fishing/regulations" className="border-b border-ink-foreground/50 pb-1">Check harvest rules →</a></div>
          <dl className="mt-8 grid max-w-4xl gap-5 border-t border-ink-foreground/20 pt-6 text-sm sm:grid-cols-3">
            <div><dt className="eyebrow text-ink-foreground/55">Scientific name</dt><dd className="mt-2 text-ink-foreground">{species.scientificName}</dd></div>
            <div><dt className="eyebrow text-ink-foreground/55">Texas regions represented</dt><dd className="mt-2 text-ink-foreground">{regions.length ? regions.map(formatRegion).join(", ") : "Statewide"}</dd></div>
            <div><dt className="eyebrow text-ink-foreground/55">Core biology source review</dt><dd className="mt-2 text-ink-foreground">{profile.verifiedAt}</dd></div>
          </dl>
        </Container>
      </section>

      <Container className="py-14 sm:py-20">
        <section className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
          <div>
            <p className="eyebrow text-primary">Overview</p>
            <h2 className="mt-3 font-display text-4xl">Largemouth Bass in Texas</h2>
            <p className="mt-5 text-base leading-8 text-muted-foreground">{profile.overview}</p>
            <h3 className="mt-8 font-display text-2xl">Texas distribution</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{profile.texasDistribution}</p>
            <h3 className="mt-8 font-display text-2xl">Habitat</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{profile.habitat}</p>
          </div>
          <aside className="border-t border-border pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <p className="eyebrow text-primary">Official source</p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Core biology and statewide identity are anchored to the Texas Parks & Wildlife Department species fact sheet.</p>
            <a href={profile.sources[0].url} target="_blank" rel="noreferrer noopener" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">TPWD largemouth bass fact sheet →</a>
          </aside>
        </section>

        <FishIdentificationSection speciesName={species.commonName} identification={pageData.identification} comparisonGuides={pageData.comparisonGuides} />
        <FishAuthorityNote slug={species.slug} />

        <section className="mt-16 border-t border-border pt-10" aria-labelledby="seasonal-patterns">
          <p className="eyebrow text-primary">Seasonal behavior</p>
          <h2 id="seasonal-patterns" className="mt-3 font-display text-4xl">Largemouth Bass by Season</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {profile.seasonalBehavior.map((season) => (
              <article key={season.season} className="border border-border p-6">
                <p className="eyebrow text-primary">{seasonLabel[season.season] ?? season.season}</p>
                <h3 className="mt-2 font-display text-2xl">{season.heading}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{season.summary}</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div><p className="eyebrow text-muted-foreground">Look around</p><ul className="mt-2 space-y-1 text-xs leading-5 text-muted-foreground">{season.habitats.map((item) => <li key={item}>• {item}</li>)}</ul></div>
                  <div><p className="eyebrow text-muted-foreground">Try</p><ul className="mt-2 space-y-1 text-xs leading-5 text-muted-foreground">{season.approaches.map((item) => <li key={item}>• {item}</li>)}</ul></div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16 border-t border-border pt-10" aria-labelledby="techniques">
          <p className="eyebrow text-primary">Techniques</p>
          <h2 id="techniques" className="mt-3 font-display text-4xl">How to Fish for Largemouth Bass</h2>
          <div className="mt-8 grid border-t border-border sm:grid-cols-2 lg:grid-cols-4">
            {recommendedTechniques.map((technique) => <article key={technique.id} className="border-b border-border py-6 sm:px-5 sm:first:pl-0"><h3 className="font-display text-xl">{technique.name}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{technique.summary}</p></article>)}
          </div>
        </section>

        <section className="mt-16 grid gap-10 border-t border-border pt-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-primary">Tackle</p>
            <h2 className="mt-3 font-display text-3xl">Largemouth Bass Tackle Setup</h2>
            <figure className="mt-6 overflow-hidden border border-border bg-muted/20">
              <img src="/images/fishing/species/largemouth-bass-tackle-setup.svg" alt="Largemouth bass tackle setups for general-purpose fishing, heavy cover, and clear or pressured water" width={640} height={280} loading="lazy" decoding="async" className="w-full object-contain" />
              <figcaption className="border-t border-border px-4 py-3 text-xs leading-5 text-muted-foreground">Three tackle situations, not three mandatory prescriptions. Match power, line and presentation to the lake, cover and water clarity.</figcaption>
            </figure>
            <div className="mt-6 space-y-6">{profile.tackle.map((item) => <div key={item.heading}><h3 className="font-display text-xl">{item.heading}</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">{item.summary}</p></div>)}</div>
          </div>
          <div>
            <p className="eyebrow text-primary">Baits & lures</p>
            <h2 className="mt-3 font-display text-3xl">Baits and Lures for Texas Bass</h2>
            <figure className="mt-6 overflow-hidden border border-border bg-muted/20">
              <img src="/images/fishing/species/largemouth-bass-baits-lures.svg" alt="Soft plastic, crankbait, spinnerbait and topwater lure silhouettes for largemouth bass fishing" width={640} height={280} loading="lazy" decoding="async" className="w-full object-contain" />
              <figcaption className="border-t border-border px-4 py-3 text-xs leading-5 text-muted-foreground">Four broad presentation families represented in this guide. Choose among them by cover, depth, forage and fish activity.</figcaption>
            </figure>
            <div className="mt-6 space-y-6">{profile.baitsAndLures.map((item) => <div key={item.name}><h3 className="font-display text-xl">{item.name}</h3><p className="mt-2 text-sm leading-7 text-muted-foreground">{item.summary}</p></div>)}</div>
          </div>
        </section>

        <section className="mt-16 border-t border-border pt-10" aria-labelledby="bass-identification">
          <p className="eyebrow text-primary">Identification and handling</p>
          <h2 id="bass-identification" className="mt-3 font-display text-4xl">Identify Your Bass Before Checking a Limit</h2>
          <div className="mt-7 grid gap-6 md:grid-cols-3">
            {[
              { slug: "largemouth-bass", label: "Largemouth bass" },
              { slug: "spotted-bass", label: "Spotted bass" },
              { slug: "smallmouth-bass", label: "Smallmouth bass" },
            ].map((fish) => {
              const photo = getFishingFishImage(fish.slug);
              return <article key={fish.slug} className="border-t border-border py-4">
                <h3 className="mb-4 font-display text-xl">{fish.label}</h3>
                {photo ? <FishingPhoto image={photo} imageClassName="aspect-[4/3] w-full object-contain bg-muted/30 p-3" /> : <p className="text-sm text-muted-foreground">Identification photo not available</p>}
              </article>;
            })}
          </div>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">Compare the mouth, lateral markings and dorsal fins across these sourced reference photos. Individual variation and hybridization mean a photograph alone may not settle every identification; use official TPWD species descriptions where uncertain.</p>
          <div className="mt-7 grid gap-6 md:grid-cols-3">
            <article className="border-t border-border pt-4"><h3 className="font-display text-2xl">Check several features</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Largemouth bass commonly display a dark lateral band and a broad mouth. Compare mouth extension, body markings and dorsal fins together; color alone is not enough to distinguish every black-bass species.</p></article>
            <article className="border-t border-border pt-4"><h3 className="font-display text-2xl">Consider similar bass</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Spotted, smallmouth and Guadalupe bass occur in Texas. Habitat and appearance can overlap. If a retained fish is uncertain, consult official identification guidance before applying its limit.</p></article>
            <article className="border-t border-border pt-4"><h3 className="font-display text-2xl">Release responsibly</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Wet your hands, minimize air exposure and support the body of a large fish rather than holding it horizontally by the jaw alone. Check handling advisories for deep-caught fish.</p></article>
          </div>
          <a href={profile.sources[0].url} target="_blank" rel="noreferrer noopener" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Consult TPWD largemouth species guidance →</a>
        </section>

        <section className="mt-16 border-t border-border pt-10" aria-labelledby="best-lakes">
          <p className="eyebrow text-primary">Texas bass lakes</p>
          <h2 id="best-lakes" className="mt-3 font-display text-4xl">Texas Lakes for Largemouth Bass</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{profile.rankingMethod}</p>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">Lake Abilene is excluded while the TPWD park alert prohibits fishing due to low water. <a href="https://tpwd.texas.gov/state-parks/abilene/alert/" target="_blank" rel="noreferrer noopener" className="underline decoration-primary/50">Check the official Lake Abilene closure alert</a>. Confirm current access at every destination before traveling.</p>
          <div data-bass-lake-finder-ready={finderHydrated ? "true" : "false"} className="mt-8 grid gap-4 border-y border-border py-6 md:grid-cols-3">
            <label htmlFor="bass-lake-search" className="flex flex-col gap-2 text-sm font-semibold">
              Search by lake name
              <input id="bass-lake-search" type="search" value={lakeSearch} onChange={(event) => setLakeSearch(event.target.value)}
                placeholder="e.g. Lake Fork" autoComplete="off" className="w-full rounded-sm border border-border bg-background px-3 py-3 font-normal text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" />
            </label>
            <label htmlFor="bass-lake-quality" className="flex flex-col gap-2 text-sm font-semibold">
              TPWD-backed fishery quality
              <select id="bass-lake-quality" value={qualityFilter} onChange={(event) => setQualityFilter(event.target.value)}
                className="w-full rounded-sm border border-border bg-background px-3 py-3 font-normal text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <option value="all">All quality tiers</option>
                {(["excellent", "good", "fair", "poor", "unknown"] as const).filter((quality) => rankedLakes.some((row) => row.relation.quality === quality)).map((quality) => (
                  <option key={quality} value={quality}>{quality.charAt(0).toUpperCase() + quality.slice(1)}</option>
                ))}
              </select>
            </label>
            <label htmlFor="bass-lake-region" className="flex flex-col gap-2 text-sm font-semibold">
              Texas region
              <select id="bass-lake-region" value={regionFilter} onChange={(event) => setRegionFilter(event.target.value)}
                className="w-full rounded-sm border border-border bg-background px-3 py-3 font-normal text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                <option value="all">All regions</option>
                {regionOptions.map((region) => <option key={region} value={region}>{formatRegion(region)}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
            <p role="status" aria-live="polite">{filteredLakes.length} of {rankedLakes.length} source-backed lakes shown. Quality tiers describe documented fishery context, not current bite conditions.</p>
            {hasLakeFilters ? <button type="button" onClick={() => { setLakeSearch(""); setQualityFilter("all"); setRegionFilter("all"); }}
              className="border-b border-primary pb-1 font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Clear lake filters</button> : null}
          </div>
          {filteredLakes.length === 0 ? <p className="mt-7 border border-border p-6 text-sm text-muted-foreground">No lakes match the selected filters. Try another lake name, region or quality tier.</p> : null}
          <div className="mt-6 divide-y divide-border border-y border-border">
            {filteredLakes.map((row) => (
              <article key={row.relation.id} data-bass-lake={row.lake.slug} className="grid gap-4 py-6 sm:grid-cols-[105px_1fr_auto] sm:items-start">
                <p className="font-display text-lg capitalize text-primary">{row.relation.quality}</p>
                <div>
                  <h3 className="font-display text-2xl"><a href={row.href} className="hover:text-primary">{row.lake.name}</a></h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{row.lake.summary}</p>
                  {row.relation.seasonalPatterns.length > 0 && <ul className="mt-3 space-y-1 text-xs leading-5 text-muted-foreground">{row.relation.seasonalPatterns.map((pattern, index) => <li key={`${pattern.season}-${index}`}><strong className="text-foreground">{seasonLabel[pattern.season] ?? (pattern.season === "year-round" ? "Year-round" : pattern.season)}:</strong> {pattern.summary}</li>)}</ul>}
                </div>
                <div className="text-xs uppercase tracking-[0.12em] text-muted-foreground"><p>Species role</p><p className="mt-1">{row.relation.prominence}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-16 grid gap-10 border-t border-border pt-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-primary">Regulations</p>
            <h2 className="mt-3 font-display text-3xl">Check Current Fishing Regulations</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{profile.regulationNote}</p>
            <a href={profile.regulationSource.url} target="_blank" rel="noreferrer noopener" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Current TPWD freshwater limits →</a>
          </div>
          <div>
            <p className="eyebrow text-primary">Guide specialists</p>
            <h2 className="mt-3 font-display text-3xl">Texas Bass Fishing Guides</h2>
            {verifiedGuides.length > 0 ? <div className="mt-5 space-y-5">{verifiedGuides.map((guide) => <article key={guide.id}><h3 className="font-display text-xl">{guide.businessName}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{guide.bio ?? "Verified TexasDefined fishing guide listing."}</p>{guide.bookingUrl && <a href={guide.bookingUrl} target="_blank" rel="noreferrer noopener sponsored" className="mt-3 inline-block border-b border-primary pb-1 text-sm text-primary">Booking information →</a>}</article>)}</div> : <><p className="mt-4 text-sm leading-7 text-muted-foreground">No largemouth-bass guide has cleared the TexasDefined verified-listing gate yet. We do not fabricate or scrape guide profiles just to fill the page.</p><Link to="/partner-with-us" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Guide businesses: partner with TexasDefined →</Link></>}
          </div>
        </section>

        {sponsoredPlacements.length > 0 && <section className="mt-16 border-t border-border pt-10"><p className="eyebrow text-primary">Sponsored</p><h2 className="mt-3 font-display text-3xl">Largemouth bass partners</h2><div className="mt-6 grid gap-5 sm:grid-cols-2">{sponsoredPlacements.map(({ placement, advertiser }) => <article key={placement.id} className="border border-border p-5"><p className="text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">Sponsored placement</p><h3 className="mt-2 font-display text-xl">{advertiser?.name}</h3><a href={placement.destinationUrl} target="_blank" rel="noreferrer noopener sponsored" className="mt-4 inline-block border-b border-primary pb-1 text-sm text-primary">Visit sponsor →</a></article>)}</div></section>}

        <section className="mt-16 grid gap-10 border-t border-border pt-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-primary">Related species</p>
            <h2 className="mt-3 font-display text-3xl">Related Black Bass Species</h2>
            <div className="mt-5 space-y-4">{relatedSpecies.map((row) => <article key={row.id}><a href={`/fishing/species#species-${row.slug}`} className="font-display text-xl hover:text-primary">{row.commonName}</a><p className="mt-1 text-sm leading-6 text-muted-foreground">{row.summary}</p></article>)}</div>
          </div>
          <div>
            <p className="eyebrow text-primary">Related reading</p>
            <h2 className="mt-3 font-display text-3xl">Related Texas Fishing Guides</h2>
            <div className="mt-5 space-y-4">{profile.articleLinks.map((article) => <article key={article.href}><a href={article.href} className="font-display text-xl hover:text-primary">{article.title}</a><p className="mt-1 text-sm leading-6 text-muted-foreground">{article.summary}</p></article>)}</div>
          </div>
        </section>

        <section className="mt-16 border-t border-border pt-8">
          <p className="eyebrow text-primary">Sources</p>
          <h2 className="mt-3 font-display text-3xl">Sources and Verification</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">This independent guide distinguishes the earlier biology source review from later editorial and lake-record research. TexasDefined does not claim field-tested catch rates. Check each cited lake profile and the current rules; see our <a href="/editorial-policy" className="text-primary underline">editorial policy</a> and <a href="/corrections-policy" className="text-primary underline">corrections policy</a>.</p>
          <ul className="mt-5 space-y-3 text-sm">{profile.sources.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer noopener" className="border-b border-border pb-1 hover:border-primary hover:text-primary">{source.name}</a> <span className="text-muted-foreground">· checked {source.checkedAt}</span></li>)}</ul>
        </section>
        <FishingMerchSpotlight speciesName={species.commonName} compact />
        <Link to="/shop/fishing-shirts" className="mb-8 inline-block text-sm text-muted-foreground underline">Browse Texas fishing shirts</Link>
      </Container>
    </>
  );
}
