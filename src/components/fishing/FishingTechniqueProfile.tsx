import { Container } from "@/components/layout/Container";
import { fishingTechniqueAuthorityContent, type FishingTechniqueAuthorityContent } from "@/data/fishing/technique-authority-content";
import { fishingTechniqueGuideContent } from "@/data/fishing/technique-guide-content";
import { fishingTechniqueFieldGuide } from "@/data/fishing/technique-field-guide";
import { fishingTechniqueSourceNotes } from "@/data/fishing/technique-source-notes";
import { techniqueReservoirComparisons, TECHNIQUE_RESEARCH_REVIEWED_AT } from "@/data/fishing/technique-primary-source-comparisons";
import { isGenericLakeTechniqueSummary } from "@/data/fishing/technique-content-quality";
import { fishingTechniqueImages } from "@/data/fishing/technique-images";
import { fishingTechniqueTackleVisuals } from "@/data/fishing/technique-tackle-visuals";
import { FISHING_STRUCTURE_PATH, FISHING_VEGETATION_PATH } from "@/data/fishing/habitat-guides";
import { relatedFishingTechniques } from "@/data/fishing/related-techniques";
import { fishingFoundationAnchor } from "@/data/fishing/slugs";
import type { FishingTechniqueProfileData } from "@/data/fishing/technique-data.server";
import { FISHING_TECHNIQUES_DIRECTORY_PATH } from "@/data/fishing/technique-routing";

export function FishingTechniqueProfile({ data }: { data: FishingTechniqueProfileData }) {
  const { technique } = data;
  const guide = fishingTechniqueGuideContent[technique.slug];
  const fieldGuide = fishingTechniqueFieldGuide[technique.slug];
  const sourceNote = fishingTechniqueSourceNotes[technique.slug as keyof typeof fishingTechniqueSourceNotes];
  const reservoirContrast = techniqueReservoirComparisons[technique.slug];
  const authority = fishingTechniqueAuthorityContent[technique.slug as keyof typeof fishingTechniqueAuthorityContent];
  const images = fishingTechniqueImages[technique.slug];
  const tackleVisual = fishingTechniqueTackleVisuals[technique.slug];
  const relatedTechniques = technique.slug in relatedFishingTechniques ? relatedFishingTechniques[technique.slug as keyof typeof relatedFishingTechniques] : [];
  const selectionGuide = guide?.selectionGuide ?? authority?.selectionGuide ?? [];
  const selectionTitle = guide?.selectionTitle ?? authority?.selectionTitle ?? `${technique.name} by Depth and Cover`;
  const selectionIntro = guide?.selectionIntro ?? authority?.selectionIntro ?? "Choose the version that best matches the depth, cover and presentation job before fine-tuning secondary details.";

  return <>
    <Container className="pt-8 sm:pt-10">
      <nav aria-label="Breadcrumb" className="text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground">
        <a href="/">Front page</a> · <a href="/fishing">Fishing</a> · <a href={FISHING_TECHNIQUES_DIRECTORY_PATH}>Fishing techniques</a> · {technique.name}
      </nav>
    </Container>

    <header className="mt-5 border-y border-border bg-ink text-ink-foreground">
      <Container className="py-14 sm:py-20">
        <p className="eyebrow text-ink-foreground/65">{titleCase(technique.category)} technique</p>
        <h1 className="mt-4 max-w-5xl font-display text-5xl leading-[0.96] sm:text-7xl">{technique.slug === "trolling" ? "How to Troll for Fish in Texas" : technique.name === "Crankbaits" ? "How to Fish Crankbaits in Texas" : `How to Fish ${technique.name} in Texas`}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-ink-foreground/80">{guide?.plainEnglish ?? technique.summary}</p>
        <div className="mt-8 flex flex-wrap gap-5 text-sm">
          <a href="#how-to-fish-it" className="border-b border-ink-foreground pb-1 font-semibold">How to fish it ↓</a>
          <a href="#seasonal-guide" className="border-b border-ink-foreground/50 pb-1">Season guide ↓</a>
          <a href="#lake-applications" className="border-b border-ink-foreground/50 pb-1">Texas lake applications ↓</a>
          <a href="#questions" className="border-b border-ink-foreground/50 pb-1">Questions ↓</a>
          <a href="/fishing/reports" className="border-b border-ink-foreground/50 pb-1">Dated reports →</a>
        </div>
      </Container>
    </header>

    {images?.hero ? <Container className="pt-8 sm:pt-10">
      <figure className="overflow-hidden border border-border bg-muted/20">
        <img
          src={images.hero.src}
          alt={images.hero.alt}
          width={images.hero.width}
          height={images.hero.height}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="aspect-[16/9] w-full object-cover"
        />
        <figcaption className="border-t border-border px-5 py-3 text-xs leading-5 text-muted-foreground">{images.hero.caption}{images.hero.sourceUrl ? <> · <a href={images.hero.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Photo source</a></> : null}{images.hero.licenseUrl ? <> · <a href={images.hero.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">License terms</a></> : null}</figcaption>
      </figure>
    </Container> : null}

    <Container className="py-12 sm:py-16">
      <section className="grid gap-6 border-y border-border py-8 sm:grid-cols-3" aria-label="Technique coverage">
        <div><p className="eyebrow text-muted-foreground">Lake guides</p><p className="mt-2 font-display text-4xl">{data.lakeCount}</p></div>
        <div><p className="eyebrow text-muted-foreground">Lake-linked species</p><p className="mt-2 font-display text-4xl">{data.species.length}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Species documented in this method’s linked lake records</p></div>
        <div><p className="eyebrow text-muted-foreground">Seasonal scope</p><p className="mt-2 font-display text-4xl">{data.seasons.includes("year-round") ? "All year" : data.seasons.length}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{data.seasons.includes("year-round") ? "This method has a year-round lake record, not a daily catch forecast" : "Seasons named in linked lake records"}</p></div>
      </section>

      {sourceNote ? <section className="border-b border-border py-12" aria-labelledby="official-water-example">
        <p className="eyebrow text-primary">A Texas example from the source record</p>
        <h2 id="official-water-example" className="mt-3 font-display text-4xl sm:text-5xl">What {sourceNote.lake} Tells Us</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="font-display text-xl">What Texas Parks & Wildlife documents</h3>
            <p className="mt-3 text-sm leading-7">{sourceNote.officialFinding}</p>
            <a href={sourceNote.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Read the TPWD reservoir guide ↗</a>
          </div>
          <div>
            <h3 className="font-display text-xl">How to use that information</h3>
            <p className="mt-3 text-sm leading-7">{sourceNote.interpretation}</p>
            <p className="mt-4 text-xs leading-6 text-muted-foreground">{sourceNote.limitation}</p>
          </div>
        </div>
      </section> : null}

      {reservoirContrast ? <section className="border-b border-border py-12" aria-labelledby="lake-contrast-heading">
        <p className="eyebrow text-primary">Compare two actual Texas waters</p>
        <h2 id="lake-contrast-heading" className="mt-3 max-w-4xl font-display text-4xl sm:text-5xl">{reservoirContrast.headline}</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{reservoirContrast.intro}</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {[reservoirContrast.first, reservoirContrast.second].map((water) => <article key={water.lake} className="border-t border-border py-5">
            <h3 className="font-display text-2xl">{water.lake}</h3>
            <p className="mt-4 text-sm leading-7"><strong>Documented by TPWD:</strong> {water.fact}</p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground"><strong>Planning decision:</strong> {water.implication}</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <a href={water.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Read TPWD lake tactics ↗</a>
              <a href={water.lakePath} className="font-semibold text-primary underline underline-offset-4">Lake guide →</a>
            </div>
          </article>)}
        </div>
        <div className="mt-6 max-w-4xl border-l-2 border-primary pl-5">
          <h3 className="font-display text-xl">What changes your first cast?</h3>
          <p className="mt-2 text-sm leading-7">{reservoirContrast.choice}</p>
          <p className="mt-3 text-xs leading-6 text-muted-foreground">{reservoirContrast.limit}</p>
        </div>
        <p className="mt-6 max-w-4xl text-xs leading-6 text-muted-foreground">Texas Defined editorial analysis based on linked Texas Parks & Wildlife reservoir guides. These are comparisons of published fishery descriptions, not firsthand trip reports or evidence of today's catch. TPWD pages reviewed {reservoirContrast.reviewedAt ?? TECHNIQUE_RESEARCH_REVIEWED_AT}; the date is not a current fishing report.</p>
      </section> : null}

      {guide ? <>
        <section className="py-12" aria-labelledby="when-to-use">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="eyebrow text-primary">When to use</p>
              <h2 id="when-to-use" className="mt-3 font-display text-4xl sm:text-5xl">When to Use {technique.name}</h2>
            </div>
            <div className="grid gap-px border border-border bg-border sm:grid-cols-2">
              {guide.whenToUse.map((item) => <div key={item} className="bg-background p-6"><p className="text-sm leading-7">{item}</p></div>)}
            </div>
          </div>
        </section>

        {authority?.regulationNotes ? <section className="border-b border-border py-12" aria-labelledby="technique-rules">
          <p className="eyebrow text-primary">Texas rules</p>
          <h2 id="technique-rules" className="mt-3 font-display text-4xl sm:text-5xl">{authority.regulationNotes.title}</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{authority.regulationNotes.intro}</p>
          <ul className="mt-7 grid gap-4 md:grid-cols-2">
            {authority.regulationNotes.bullets.map((item) => <li key={item} className="border-t border-border pt-4 text-sm leading-7">{item}</li>)}
          </ul>
          <a href={authority.regulationNotes.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-7 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">{authority.regulationNotes.sourceLabel} ↗</a>
        </section> : null}

        {selectionGuide.length ? <section className="border-y border-border py-12" aria-labelledby="selection-guide">
          <p className="eyebrow text-primary">Choose the setup</p>
          <h2 id="selection-guide" className="mt-3 font-display text-4xl sm:text-5xl">{selectionTitle}</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{selectionIntro}</p>
          {images?.depthGuide ? <figure className="mt-8 overflow-hidden border border-border bg-muted/20">
            <img
              src={images.depthGuide.src}
              alt={images.depthGuide.alt}
              width={images.depthGuide.width}
              height={images.depthGuide.height}
              loading="lazy"
              decoding="async"
              className="aspect-[16/9] w-full object-cover"
            />
            <figcaption className="border-t border-border px-5 py-3 text-xs leading-5 text-muted-foreground">{images.depthGuide.caption}</figcaption>
          </figure> : null}
          <div className="mt-8 overflow-hidden border border-border">
            <div className="hidden grid-cols-3 bg-muted/40 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:grid">
              <span>{technique.slug === "soft-plastics" ? "Rig" : "Style"}</span><span>{technique.slug === "soft-plastics" ? "Depth / role" : "Depth"}</span><span>Best use</span>
            </div>
            {selectionGuide.map((item) => <div key={item.label} className="grid gap-2 border-t border-border px-5 py-5 first:border-t-0 sm:grid-cols-3 sm:gap-0">
              <strong className="font-display text-xl">{item.label}</strong>
              <span className="text-sm text-muted-foreground">{item.depth}</span>
              <span className="text-sm leading-6">{item.bestFor}</span>
            </div>)}
          </div>
          {technique.slug === "crankbaits" ? <div className="mt-8 grid gap-3 sm:grid-cols-4" aria-label="Crankbait depth ladder">
            {["Surface / very shallow", "Shallow", "Mid-depth", "Deep"].map((depth, index) => <div key={depth} className="border border-border p-5">
              <p className="eyebrow text-muted-foreground">Zone {index + 1}</p>
              <p className="mt-2 font-display text-2xl">{depth}</p>
              <div className="mt-4 h-1 bg-border" style={{ width: `${35 + index * 20}%` }} />
            </div>)}
          </div> : null}
        </section> : null}

        {technique.slug === "soft-plastics" ? <SoftPlasticsRiggingVisual /> : null}
        {authority?.diagram ? <TechniqueDiagram diagram={authority.diagram} /> : null}

        {fieldGuide ? <section className="border-y border-border py-12" aria-labelledby="field-decisions">
          <p className="eyebrow text-primary">On the water</p>
          <h2 id="field-decisions" className="mt-3 font-display text-4xl sm:text-5xl">{fieldGuide.title}</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{fieldGuide.intro} Start with the situation that matches your water, then make one adjustment at a time.</p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {fieldGuide.decisions.map((row) => <article key={row.situation} className="border-t border-border py-5">
              <h3 className="font-display text-2xl">{row.situation}</h3>
              <p className="mt-3 text-sm leading-7"><strong>Start:</strong> {row.start}</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground"><strong>Adjust:</strong> {row.adjust}</p>
              <p className="mt-2 text-xs leading-6 text-muted-foreground"><strong>Watch for:</strong> {row.caution}</p>
            </article>)}
          </div>
        </section> : null}

        <section id="how-to-fish-it" className="py-12" aria-labelledby="how-to-fish-heading">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <p className="eyebrow text-primary">Where to fish</p>
              <h2 className="mt-3 font-display text-4xl">{technique.slug === "trolling" ? "Where to Troll for Fish" : `Where to Fish ${technique.name}`}</h2>
              <ol className="mt-7 space-y-4" style={{ listStyleType: "decimal", paddingLeft: "1.75rem" }}>
                {guide.whereToFish.map((item) => <li key={item} className="border-t border-border pt-4 text-sm leading-7">{item}</li>)}
              </ol>
            </div>
            <div>
              <p className="eyebrow text-primary">How to fish</p>
              <h2 id="how-to-fish-heading" className="mt-3 font-display text-4xl">{technique.slug === "trolling" ? "How to Troll for Fish" : `How to Fish ${technique.name}`}</h2>
              <ol className="mt-7 space-y-4" style={{ listStyleType: "decimal", paddingLeft: "1.75rem" }}>
                {guide.howToFish.map((item) => <li key={item} className="border-t border-border pt-4 text-sm leading-7">{item}</li>)}
              </ol>
            </div>
          </div>
        </section>

        {authority?.speciesGuide?.length ? <section className="border-t border-border py-12" aria-labelledby="species-differences">
          <p className="eyebrow text-primary">Target differences</p>
          <h2 id="species-differences" className="mt-3 font-display text-4xl sm:text-5xl">{authority.speciesTitle ?? `${technique.name} by Target Species`}</h2>
          {authority.speciesIntro ? <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{authority.speciesIntro}</p> : null}
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">This section describes how anglers may apply the method to different fish. The source-backed <strong>lake connections</strong> counted above are limited to {data.species.map((fish) => fish.commonName).join(", ")} in the published database. A species discussed below is not automatically verified for every lake on this page.</p>
          <div className="mt-8 grid gap-px border border-border bg-border md:grid-cols-2">
            {authority.speciesGuide.map((row) => <article key={row.label} className="bg-background p-6">
              <h3 className="font-display text-2xl">{row.label}</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{row.guidance}</p>
            </article>)}
          </div>
        </section> : null}

        <section className="grid gap-8 border-y border-border py-10 lg:grid-cols-[20rem_1fr]">
          <div>
            <p className="eyebrow text-primary">Rod, reel, line and rigging</p>
            <h2 className="mt-2 font-display text-3xl">Basic Tackle and Rigging Setup</h2>
            {tackleVisual ? <figure className="mt-6 overflow-hidden border border-border bg-muted/20">
              <img
                src={tackleVisual.src}
                alt={tackleVisual.alt}
                width={tackleVisual.width}
                height={tackleVisual.height}
                loading="lazy"
                decoding="async"
                className="w-full object-contain"
              />
              <figcaption className="border-t border-border px-4 py-3 text-xs leading-5 text-muted-foreground">{tackleVisual.caption}</figcaption>
            </figure> : null}
          </div>
          <div className="grid gap-px border border-border bg-border md:grid-cols-2">
            {guide.setup.map((item) => <div key={item} className="bg-background p-5 text-sm leading-7">{item}</div>)}
          </div>
        </section>

        <section id="seasonal-guide" className="py-12" aria-labelledby="seasonal-guide-heading">
          <p className="eyebrow text-primary">Seasonal guide</p>
          <h2 id="seasonal-guide-heading" className="mt-3 font-display text-4xl sm:text-5xl">Season-by-Season Guide</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">Water temperature, wind, lake level and fish position change how a method works. Use the seasonal starting points below alongside current reports and local access conditions.</p>
          <div className="mt-8 grid gap-px border border-border bg-border md:grid-cols-2">
            {guide.seasonalGuide.map((row) => <article key={row.season} className="bg-background p-6">
              <p className="eyebrow text-primary">{row.season}</p>
              <p className="mt-3 text-sm leading-7">{row.guidance}</p>
            </article>)}
          </div>
        </section>

        <section className="border-y border-border py-10" aria-labelledby="mistakes-heading">
          <p className="eyebrow text-primary">Common mistakes</p>
          <h2 id="mistakes-heading" className="mt-2 font-display text-3xl">Common Mistakes to Avoid</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {guide.commonMistakes.map((item) => <li key={item} className="border-t border-border pt-4 text-sm leading-7">{item}</li>)}
          </ul>
        </section>
      </> : null}

      <section className="py-12" aria-labelledby="lake-applications">
        <div className="max-w-3xl">
          <p className="eyebrow text-primary">Verified lake coverage</p>
          <h2 id="lake-applications" className="mt-3 font-display text-4xl sm:text-5xl">Texas Lakes Covered in This Guide</h2>
          <p className="mt-4 text-sm leading-7 text-muted-foreground">Start with these {data.featuredProfiles.length} Texas lake examples. Each links to water-specific target species and seasonal information. All {data.lakeCount} covered lakes are listed below; check local access, fishing rules and recent reports before traveling.</p>
          <p className="mt-3 text-sm leading-7"><a href="/fishing/lakes" className="border-b border-primary font-semibold text-primary">Browse all Texas fishing lake guides →</a> to compare additional waters.</p>
        </div>
        <div className="mt-8 grid gap-x-8 lg:grid-cols-2">
          {data.featuredProfiles.map((row) => <article key={row.profile.id} className="border-t border-border py-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div><p className="eyebrow text-primary">Lake guide</p><h3 className="mt-2 font-display text-3xl"><a href={fishingFoundationAnchor("lake", row.lake.slug)} className="hover:text-primary">{row.lake.name}</a></h3></div>
              <span className="border border-border px-3 py-1.5 text-xs">{row.profile.seasons.map(titleCase).join(" · ")}</span>
            </div>
            {!isGenericLakeTechniqueSummary(row.profile.summary) && <p className="mt-4 text-sm leading-7 text-muted-foreground">{row.profile.summary}</p>}
            <div className="mt-5">
              <p className="eyebrow text-muted-foreground">Target species</p>
              <ul className="mt-3 flex flex-wrap gap-2">{row.species.map((fish) => <li key={fish.id}><a href={fishingFoundationAnchor("species", fish.slug)} className="inline-block border border-border px-3 py-1.5 text-xs hover:border-primary hover:text-primary">{fish.commonName}</a></li>)}</ul>
            </div>
            <a href={fishingFoundationAnchor("lake", row.lake.slug)} className="mt-6 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Open {row.lake.name} fishing guide →</a>
          </article>)}
        </div>
        <details className="mt-8 border-y border-border py-6">
          <summary className="cursor-pointer font-semibold text-primary">Browse all {data.lakeCount} lakes for {technique.name.toLowerCase()} (alphabetical)</summary>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">Choose a lake to see its species, seasonal information and access notes. The presence of a method here is not a prediction of current fishing conditions.</p>
          <ul className="mt-6 grid gap-x-8 md:grid-cols-2">
            {data.allProfiles.map((row) => <li key={row.profile.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-border py-3 text-sm">
              <a href={fishingFoundationAnchor("lake", row.lake.slug)} className="font-semibold underline decoration-primary/40 underline-offset-4">{row.lake.name}</a>
              <span className="text-xs text-muted-foreground">{row.profile.seasons.map(titleCase).join(" · ")}</span>
            </li>)}
          </ul>
        </details>
      </section>

      <section className="grid gap-8 border-y border-border py-10 lg:grid-cols-[15rem_1fr]">
        <div><p className="eyebrow text-primary">Current conditions</p><h2 className="mt-2 font-display text-3xl">Check Current Conditions Before You Fish</h2></div>
        <div className="max-w-3xl space-y-4 text-sm leading-7 text-muted-foreground">
          <p>{technique.slug === "trolling" ? "Before you troll" : `Before fishing with ${technique.name.toLowerCase()}`}, check your setup and the conditions on the water.</p>
          {guide?.tripChecks?.length ? <ul className="space-y-3 border-l-2 border-primary pl-5">
            {guide.tripChecks.map((check) => <li key={check}>{check}</li>)}
          </ul> : null}
          <p>Review <a href="/fishing/reports" className="border-b border-primary text-primary">dated fishing reports and archives</a>, <a href="/fishing/regulations" className="border-b border-primary text-primary">bait and fishing regulations</a>, weather, access and water conditions before a trip.</p>
        </div>
      </section>

      <section className="border-b border-border py-12" aria-labelledby="related-techniques">
        <p className="eyebrow text-primary">Keep exploring</p>
        <h2 id="related-techniques" className="mt-3 font-display text-4xl sm:text-5xl">Related Fishing Techniques</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">Compare presentations that solve a nearby problem instead of treating one technique as the answer for every depth, cover type or fish position.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {relatedTechniques.map((item) => <article key={item.slug} className="border-t border-border pt-5">
            <h3 className="font-display text-2xl"><a href={`/fishing/techniques/${item.slug}`} className="hover:text-primary">{item.label}</a></h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.reason}</p>
            <a href={`/fishing/techniques/${item.slug}`} className="mt-4 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Open technique guide →</a>
          </article>)}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article className="border-t border-border pt-5">
            <p className="eyebrow text-muted-foreground">Read the lake</p>
            <h3 className="mt-2 font-display text-2xl"><a href={FISHING_STRUCTURE_PATH} className="hover:text-primary">Structure and Cover</a></h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Learn how points, humps, creek channels, ledges, roadbeds, brush, timber and docks fit together as fishing targets.</p>
            <a href={FISHING_STRUCTURE_PATH} className="mt-4 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Read the structure guide →</a>
          </article>
          <article className="border-t border-border pt-5">
            <p className="eyebrow text-muted-foreground">Read the habitat</p>
            <h3 className="mt-2 font-display text-2xl"><a href={FISHING_VEGETATION_PATH} className="hover:text-primary">Aquatic Vegetation</a></h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">Understand submerged grass, emergent plants, floating cover, flooded terrestrial vegetation and the edges fish use.</p>
            <a href={FISHING_VEGETATION_PATH} className="mt-4 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Read the vegetation guide →</a>
          </article>
        </div>
      </section>

      {authority?.faq?.length ? <section id="questions" className="py-12" aria-labelledby="questions-heading">
        <p className="eyebrow text-primary">Practical questions</p>
        <h2 id="questions-heading" className="mt-2 font-display text-4xl sm:text-5xl">{technique.name} Questions, Answered</h2>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {authority.faq.map((item) => <article key={item.question} className="py-6">
            <h3 className="font-display text-2xl">{item.question}</h3>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">{item.answer}</p>
          </article>)}
        </div>
      </section> : null}

      <section className="py-12" aria-labelledby="technique-sources">
        <p className="eyebrow text-primary">Sources</p>
        <h2 id="technique-sources" className="mt-2 font-display text-4xl">Sources and Verification</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">Compiled by the Texas Defined editorial team from cited TPWD reservoir descriptions and the linked fishing lake records. The original comparisons distinguish published findings from editorial interpretation and practical planning advice. They are not independent field tests, proof of an active bite, or a substitute for current regulations and notices. Each lake guide retains its own source trail. Read our <a href="/editorial-policy" className="text-primary underline underline-offset-4">editorial policy</a>, <a href="/sourcing-methodology" className="text-primary underline underline-offset-4">source methodology</a> or <a href="/corrections-policy" className="text-primary underline underline-offset-4">request a correction</a>.</p>
        <div className="mt-7 grid gap-5 md:grid-cols-2">{data.featuredSources.map((source) => <article key={source.url} className="border-t border-border pt-5">
          <h3 className="font-display text-xl">{source.name}</h3>
          <p className="mt-2 text-xs text-muted-foreground">Checked {source.checkedAt}</p>
          <a href={source.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Open official/source page ↗</a>
        </article>)}</div>
      </section>

      <section className="border-t border-border py-10">
        <div className="flex flex-wrap gap-5 text-sm">
          <a href={FISHING_TECHNIQUES_DIRECTORY_PATH} className="border-b border-primary pb-1 font-semibold text-primary">← Browse all fishing techniques</a>
          <a href="/fishing/reports" className="border-b border-primary pb-1 font-semibold text-primary">Browse dated fishing reports →</a>
          <a href="/fishing/seasons" className="border-b border-primary pb-1 font-semibold text-primary">Fishing by season →</a>
        </div>
      </section>
    </Container>
  </>;
}

function TechniqueDiagram({ diagram }: { diagram: NonNullable<FishingTechniqueAuthorityContent["diagram"]> }) {
  return <section className="border-b border-border py-12" aria-labelledby="technique-diagram">
    <p className="eyebrow text-primary">{diagram.eyebrow ?? "Presentation at a glance"}</p>
    <h2 id="technique-diagram" className="mt-3 font-display text-4xl sm:text-5xl">{diagram.title}</h2>
    <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">{diagram.intro}</p>
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      {diagram.rigs.map((rig) => <figure key={rig.name} className="overflow-hidden border border-border bg-background">
        <div className="p-5">
          <figcaption className="font-display text-2xl">{rig.name}</figcaption>
        </div>
        <div className="border-y border-border bg-muted/20">
          <img
            src={rig.image}
            alt={rig.imageAlt}
            width={640}
            height={220}
            loading="lazy"
            decoding="async"
            className="aspect-[32/11] w-full object-contain"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 p-5" aria-label={`${rig.name} simplified layout`}>
          {rig.pieces.map((piece, index) => <div key={`${rig.name}-${piece}`} className="contents">
            <span className="border border-border px-3 py-2 text-xs font-semibold">{piece}</span>
            {index < rig.pieces.length - 1 ? <span aria-hidden="true" className="text-muted-foreground">→</span> : null}
          </div>)}
        </div>
        <p className="border-t border-border px-5 py-4 text-xs leading-6 text-muted-foreground">{rig.note}</p>
      </figure>)}
    </div>
  </section>;
}

function SoftPlasticsRiggingVisual() {
  const rigs = [
    {
      name: "Texas rig",
      image: "/images/fishing/rigs/texas-rig.svg",
      imageAlt: "Texas rig with line, bullet weight, offset hook and soft plastic worm",
      pieces: ["line", "bullet weight", "offset hook", "soft plastic"],
    },
    {
      name: "Carolina rig",
      image: "/images/fishing/rigs/carolina-rig.svg",
      imageAlt: "Carolina rig with sliding weight, swivel, leader, hook and soft plastic bait",
      pieces: ["line", "sliding weight", "swivel", "leader", "hook + bait"],
    },
    {
      name: "Drop shot",
      image: "/images/fishing/rigs/drop-shot.svg",
      imageAlt: "Drop shot rig with hook and bait suspended above a weight",
      pieces: ["main line", "hook + bait", "leader below hook", "weight"],
    },
    {
      name: "Wacky rig",
      image: "/images/fishing/rigs/wacky-rig.svg",
      imageAlt: "Wacky rig with a center hook through a stick bait",
      pieces: ["line", "center hook", "stick bait"],
    },
  ];

  return <section className="border-b border-border py-12" aria-labelledby="soft-plastics-rigging-visual">
    <p className="eyebrow text-primary">Rigging at a glance</p>
    <h2 id="soft-plastics-rigging-visual" className="mt-3 font-display text-4xl sm:text-5xl">Recognize the Basic Layout Before You Tie It</h2>
    <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">These are simplified orientation diagrams, not scale drawings. Hook style, leader length, sinker shape and exact placement should still match the cover, bait and water you are fishing.</p>
    <div className="mt-8 grid gap-5 md:grid-cols-2">
      {rigs.map((rig) => <figure key={rig.name} className="overflow-hidden border border-border bg-background">
        <div className="p-5">
          <figcaption className="font-display text-2xl">{rig.name}</figcaption>
        </div>
        <div className="border-y border-border bg-muted/20">
          <img
            src={rig.image}
            alt={rig.imageAlt}
            width={640}
            height={220}
            loading="lazy"
            decoding="async"
            className="aspect-[32/11] w-full object-contain"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 p-5" aria-label={`${rig.name} simplified rig layout`}>
          {rig.pieces.map((piece, index) => <div key={piece} className="contents">
            <span className="border border-border px-3 py-2 text-xs font-semibold">{piece}</span>
            {index < rig.pieces.length - 1 ? <span aria-hidden="true" className="text-muted-foreground">→</span> : null}
          </div>)}
        </div>
      </figure>)}
    </div>
  </section>;
}

function titleCase(value: string) {
  return value.replaceAll("-", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}
