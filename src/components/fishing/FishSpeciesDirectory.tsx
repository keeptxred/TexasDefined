
import { FishingPhoto } from "@/components/fishing/FishingPhoto";
import { Container } from "@/components/layout/Container";
import { getFishingFishImage } from "@/data/fishing/image-library";
import { fishingFoundationAnchor } from "@/data/fishing/slugs";
import type { loadFishSpeciesDirectoryDataServer } from "@/data/fishing/species-directory-data.server";

type DirectoryData = Awaited<ReturnType<typeof loadFishSpeciesDirectoryDataServer>>;

export function FishSpeciesDirectory({ pageData }: { pageData: DirectoryData }) {
  return (
    <>
      <Container className="py-14 sm:py-20">
        <section className="grid gap-8 border-b border-border pb-12 lg:grid-cols-[15rem_1fr]" aria-labelledby="species-directory-policy">
          <div><p className="eyebrow text-primary">Identify your catch</p><h2 id="species-directory-policy" className="mt-2 font-display text-3xl">Which Texas fish did you catch?</h2></div>
          <div className="grid gap-x-8 md:grid-cols-2">
            <Answer question="How do I identify an unfamiliar fish?" answer="Start with body shape, mouth, fins and markings. Compare several features before deciding on a species; color alone is not reliable." />
            <Answer question="Which fish can I compare in detail?" answer={`Explore ${pageData.completeSpeciesGuides} illustrated guides among ${pageData.totalSpecies} freshwater fish and fishing-group entries. Start with black bass, crappie, catfish or sunfish, then compare their individual species.`} />
            <Answer question="Where can I catch these fish?" answer="The guides distinguish current official fishing opportunities, historical catches, fisheries surveys and stocking schedules. A historical record alone is not a present-day lake recommendation." />
            <Answer question="Can I keep the fish I catch?" answer="Identify the species, then check current TPWD bag and length limits, waterbody exceptions and fish-consumption advisories. These guides do not replace those rules." />
          </div>
        </section>

        <p className="mt-7 max-w-4xl border-l-2 border-primary pl-5 text-sm leading-7 text-muted-foreground">Scope note: This is a curated freshwater fishing directory, not a complete biological inventory or a complete list of Texas-regulated game fish. For example, Alabama bass has its own directory entry because it is distinct from spotted bass; see the Alan Henry fisheries survey for the introduced population. <a href="https://tpwd.texas.gov/regulations/outdoor-annual/fishing/general-rules-regulations/general-fishing-regulations" target="_blank" rel="noreferrer noopener" className="border-b border-primary text-primary">Consult TPWD's complete current game-fish list</a>.</p>

        <section className="mt-8 border-t border-border py-6" aria-labelledby="field-identification"><h2 id="field-identification" className="font-display text-2xl">Field identification: compare before keeping a fish</h2><div className="mt-4 grid gap-5 md:grid-cols-2 text-sm leading-7"><div><h3 className="font-semibold">Black bass</h3><p>Compare jaw position, side markings and dorsal fin patterns rather than color alone. Start with the <a href="/fishing/species/largemouth-bass" className="text-primary underline">largemouth guide and black bass comparisons</a>; use TPWD's <a href="https://tpwd.texas.gov/regulations/outdoor-annual/fishing/freshwater-fishing/bass-identification" target="_blank" rel="noopener noreferrer" className="text-primary underline">identification reference</a> when uncertain.</p></div><div><h3 className="font-semibold">Panfish and other lookalikes</h3><p>Use the individual illustrations, fin shape and body markings; open the relevant species guide below. Do not use a historic catch or stocking record as proof that a fish is present today. Verify the <a href="/fishing/regulations" className="text-primary underline">current fishing rules</a> for any fish you intend to keep.</p></div></div><p className="mt-4 text-xs leading-6 text-muted-foreground">Compiled from the linked TPWD species accounts and TexasDefined lake records. Editorial identification notes are not firsthand field tests; send source corrections through our <a href="/corrections-policy" className="text-primary underline">corrections policy</a>.</p></section>
        <section className="mt-8 border-y border-border py-6" aria-labelledby="species-quick-links">
          <h2 id="species-quick-links" className="font-display text-2xl">Find your fish by name</h2>
          <p className="mt-2 text-sm text-muted-foreground">Choose any of the {pageData.completeSpeciesGuides} illustrated guides for identification, habitat, fishing advice and sources. No scrolling through lake lists required.</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
            {pageData.groups.flatMap(group => group.species).filter(row => row.completeGuide).sort((a,b) => a.commonName.localeCompare(b.commonName)).map(row => <li key={row.id}><a data-species-quick-link={row.slug} href={fishingFoundationAnchor("species", row.slug)} className="text-sm font-semibold underline decoration-border underline-offset-4 hover:text-primary">{row.commonName}</a></li>)}
          </ul>
        </section>
        <nav className="mt-8 flex flex-wrap gap-3" aria-label="Jump to fish group">{pageData.groups.map(group => <a key={group.id} className="border border-border px-3 py-2 text-sm font-semibold hover:text-primary" href={`#family-${group.id}`}>{group.name}</a>)}</nav>
        <div className="mt-12 space-y-14">
          {pageData.groups.map((group) => (
            <section key={group.id} aria-labelledby={`family-${group.id}`} className="border-t border-border pt-8">
              <div className="max-w-3xl">
                <h2 id={`family-${group.id}`} className="font-display text-3xl">{group.name}</h2>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{group.description}</p>
              </div>
              <div className="mt-7 grid border-t border-border sm:grid-cols-2 lg:grid-cols-3">
                {group.species.map((row) => {
                  const image = getFishingFishImage(row.slug);
                  return <article id={`species-${row.slug}`} key={row.id} className="scroll-mt-28 border-b border-border py-6 sm:px-5 sm:first:pl-0">
                    {image ? <FishingPhoto image={image} showCredit={false} className="mb-5" imageClassName="aspect-[4/3] w-full object-contain bg-muted/30 p-3" /> : null}
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="eyebrow text-primary">{row.taxonKind === "group" ? "Fishing group" : "Fish species"}</p>
                      <span className="border border-primary px-2 py-0.5 text-[0.62rem] uppercase tracking-[0.12em] text-primary">{row.completeGuide ? "Standalone guide" : "Directory record"}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl"><a href={fishingFoundationAnchor("species", row.slug)} className="hover:text-primary">{row.commonName}</a></h3>
                    {row.scientificName && <p className="mt-1 text-xs italic text-muted-foreground">{row.scientificName}</p>}
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">{row.summary}</p>

                    {row.completeLakes.length > 0 ? <details className="mt-5 border-t border-border pt-3">
                      <summary className="cursor-pointer text-sm font-semibold">Browse {row.completeLakes.length} documented lake {row.completeLakes.length === 1 ? "guide" : "guides"}</summary>
                      <ul className="mt-3 space-y-2">
                        {row.completeLakes.map((lake) => <li key={lake.slug} className="text-sm"><a href={lake.href} className="font-semibold underline decoration-primary/40 underline-offset-4 hover:text-primary">{lake.name}</a><span className="ml-2 text-xs text-muted-foreground">{titleCase(lake.quality)} · {titleCase(lake.prominence)}</span></li>)}
                      </ul>
                    </details> : null}

                    <div className="mt-5 flex flex-wrap gap-4">
                      {row.completeGuide ? <a href={fishingFoundationAnchor("species", row.slug)} className="eyebrow border-b border-primary pb-1 text-primary">Open species guide →</a> : <a href={`#species-${row.slug}`} className="eyebrow border-b border-primary pb-1 text-primary">Directory entry</a>}
                      {row.sources[0] && <a href={row.sources[0].url} target="_blank" rel="noreferrer noopener" className="eyebrow border-b border-border pb-1 text-muted-foreground hover:text-foreground">Official source →</a>}
                    </div>
                  </article>;
                })}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-16 border-t border-border pt-8">
          <p className="eyebrow text-primary">Plan your fishing trip</p>
          <h2 className="mt-3 font-display text-3xl">Check fishing conditions before you go</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">Explore <a className="underline text-primary" href="/fishing/lakes">Texas lake guides</a>, <a className="underline text-primary" href="/fishing/seasons">seasonal fishing patterns</a> and <a className="underline text-primary" href="/fishing/regulations">current fishing rules</a>. Source-backed historical examples are not the same as current fishing conditions.</p>
          <p className="mt-6 text-xs leading-6 text-muted-foreground">Latest species-record source review {formatDate(pageData.verifiedAt)}; older records may have earlier review dates. Regulations, stockings and waterbody conditions can change; always confirm current TPWD information before fishing.</p>
        </section>
      </Container>
    </>
  );
}

function Answer({ question, answer }: { question: string; answer: string }) { return <article className="border-t border-border py-5"><h3 className="font-display text-2xl leading-tight">{question}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{answer}</p></article>; }
function titleCase(value: string) { return value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase()); }
function formatDate(value: string) { const date = new Date(value); return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(date); }
