import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { ArticleCard } from "@/components/editorial/ArticleCard";
import { DestinationCollectionGrid } from "@/components/editorial/DestinationCollectionGrid";
import { Section, SectionHeader } from "@/components/editorial/SectionHeader";
import { TexasNpsInventory } from "@/components/editorial/TexasNpsInventory";
import { Container } from "@/components/layout/Container";
import { articlesQuery, categoriesQuery, destinationsQuery, regionsQuery } from "@/data/queries";
import type { CategorySlug, ImageRef } from "@/data/types";
import { recoverOrHideImage } from "@/lib/image-fallback";

const LivingAuthorityPaths = lazy(() =>
  import("@/components/editorial/LivingAuthorityPaths").then((module) => ({ default: module.LivingAuthorityPaths })),
);

const ExploreTopicPaths = lazy(() =>
  import("@/components/editorial/ExploreTopicPaths").then((module) => ({ default: module.ExploreTopicPaths })),
);

const ExploreDiscovery = lazy(() =>
  import("@/components/editorial/ExploreDiscovery").then((module) => ({ default: module.ExploreDiscovery })),
);

const TexasLifeDiscovery = lazy(() =>
  import("@/components/editorial/TexasLifeDiscovery").then((module) => ({ default: module.TexasLifeDiscovery })),
);

const TEXAS_LIFE_DEPARTMENTS = new Set<CategorySlug>([
  "sports",
  "moving-to-texas",
  "real-estate",
  "home-garden",
  "texas-history",
]);

function CategoryBreadcrumb({ belongsToExplore, belongsToTexasLife, current, inverse = false }: { belongsToExplore: boolean; belongsToTexasLife: boolean; current: string; inverse?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-[0.72rem] font-medium uppercase tracking-[0.12em] ${inverse ? "text-ink-foreground/65" : "text-muted-foreground"}`}>
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link to="/" className={inverse ? "transition-colors hover:text-ink-foreground" : "transition-colors hover:text-foreground"}>Front page</Link></li>
        {belongsToExplore && <><li aria-hidden="true">/</li><li><Link to="/explore" className={inverse ? "transition-colors hover:text-ink-foreground" : "transition-colors hover:text-foreground"}>Explore</Link></li></>}
        {belongsToTexasLife && <><li aria-hidden="true">/</li><li><Link to="/texas-living" className={inverse ? "transition-colors hover:text-ink-foreground" : "transition-colors hover:text-foreground"}>Texas Life</Link></li></>}
        <li aria-hidden="true">/</li>
        <li aria-current="page" className={inverse ? "text-ink-foreground" : "text-foreground"}>{current}</li>
      </ol>
    </nav>
  );
}

export function CategoryPage({ category, eyebrow, title, intro, image, authorityHtml: originalAuthorityHtml, showDestinations = true, beforeStories, featuredTitle = "This month’s selection", maxFeaturedAgeDays, currentUntilBySlug }: {
  category: CategorySlug;
  eyebrow: string;
  title: string;
  intro: string;
  image?: ImageRef | undefined;
  authorityHtml?: string | null;
  showDestinations?: boolean;
  beforeStories?: ReactNode;
  featuredTitle?: string;
  maxFeaturedAgeDays?: number;
  currentUntilBySlug?: Readonly<Record<string, string>>;
}) {
  const { data: articles } = useSuspenseQuery(articlesQuery({ category }));
  const { data: destinations } = useSuspenseQuery(destinationsQuery({ category }));
  const { data: regions } = useSuspenseQuery(regionsQuery());
  const { data: categories } = useSuspenseQuery(categoriesQuery());

  const regionName = (id: string) => regions.find((region) => region.id === id)?.name;
  // A dated story is not a current sports update merely because it remains featured
  // in an archival collection. Other categories keep their existing editorial feed.
  const editorialNow = Date.now();
  const cutoff = maxFeaturedAgeDays === undefined ? null : editorialNow - maxFeaturedAgeDays * 86_400_000;
  const currentArticles = cutoff === null ? articles : articles.filter((article) => {
    const published = Date.parse(article.publishedAt);
    const deadline = currentUntilBySlug?.[article.slug];
    const current = deadline === undefined || (Number.isFinite(Date.parse(deadline)) && editorialNow < Date.parse(deadline));
    return Number.isFinite(published) && published >= cutoff && published <= editorialNow && current;
  });
  const archivedArticles = cutoff === null ? [] : articles.filter((article) => !currentArticles.includes(article));
  const lead = (currentUntilBySlug && currentArticles.find((article) => Object.hasOwn(currentUntilBySlug, article.slug))) || currentArticles[0];
  const others = lead ? currentArticles.filter((article) => article !== lead) : currentArticles;
  const belongsToTexasLife = TEXAS_LIFE_DEPARTMENTS.has(category);
  const belongsToExplore = !belongsToTexasLife;
  // The official 18-unit directory must always exist as SSR-rendered React
  // markup. Strip the earlier HTML-fragment inventory only for this category
  // so client-loaded legacy authority prose does not duplicate the list.
  const authorityHtml = category === "national-parks" && originalAuthorityHtml
    ? originalAuthorityHtml.replace(/<section\b[^>]*\bid="complete-texas-nps-inventory"[^>]*>[\s\S]*?<\/section>/, "")
    : originalAuthorityHtml;


  return (
    <>
      {image ? (
        <section className="relative isolate overflow-hidden bg-ink text-ink-foreground">
          <div aria-hidden className="absolute inset-0 bg-ink">
            
          </div>
          <img src={image.src} alt={image.alt} width={image.width} height={image.height} className="absolute inset-0 size-full object-cover opacity-52" onError={(event) => recoverOrHideImage(event.currentTarget)} />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/68 to-ink/28" />
          <Container className="relative flex min-h-[480px] flex-col justify-end py-14 sm:min-h-[540px] sm:py-20">
            <CategoryBreadcrumb belongsToExplore={belongsToExplore} belongsToTexasLife={belongsToTexasLife} current={eyebrow} inverse />
            <p className="eyebrow mt-10 text-ink-foreground/75">{eyebrow}</p>
            <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[0.98] sm:text-7xl">{title}</h1>
            <p className="mt-6 max-w-2xl text-[1.05rem] leading-8 text-ink-foreground/82">{intro}</p>
          </Container>
        </section>
      ) : (
        <section className="border-b border-border">
          <Container className="pb-12 pt-16 sm:pb-14 sm:pt-24">
            <CategoryBreadcrumb belongsToExplore={belongsToExplore} belongsToTexasLife={belongsToTexasLife} current={eyebrow} />
            <div className="mt-10 max-w-5xl border-t border-border pt-8">
              <p className="eyebrow text-primary">{eyebrow}</p>
              <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[0.98] sm:text-7xl">{title}</h1>
              <p className="mt-6 max-w-2xl text-[1.05rem] leading-8 text-muted-foreground">{intro}</p>
            </div>
          </Container>
        </section>
      )}

      {category === "national-parks" ? <TexasNpsInventory /> : null}

      {belongsToExplore && authorityHtml ? (
        <div dangerouslySetInnerHTML={{ __html: authorityHtml }} />
      ) : null}

      <Suspense fallback={null}>
        <LivingAuthorityPaths currentCategory={category} />
      </Suspense>

      {beforeStories}

      {lead && (
        <Section>
          <Container>
            <SectionHeader eyebrow="Featured story" title={featuredTitle} description="A closer look at one story from this section, selected by Texas Defined." />
            <div className="mt-10 max-w-5xl" data-current-sports-lead={currentUntilBySlug ? lead.slug : undefined}><ArticleCard article={lead} size="feature" /></div>
          </Container>
        </Section>
      )}

      {showDestinations && destinations.length > 0 && (
        <Section tone="surface">
          <Container>
            <SectionHeader eyebrow="The field guide" title={`${eyebrow}, mapped`} description={`${destinations.length.toLocaleString("en-US")} places in the Texas Defined guide, with the details you need to choose where to go next.`} />
            <DestinationCollectionGrid destinations={destinations} regionLabel={regionName} />
          </Container>
        </Section>
      )}

      {others.length > 0 && (
        <Section>
          <Container>
            <SectionHeader eyebrow="More from this section" title="Stories, notes and dispatches" />
            <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {others.map((article) => <li key={article.id}><ArticleCard article={article} /></li>)}
            </ul>
          </Container>
        </Section>
      )}

      {archivedArticles.length > 0 && (
        <Section>
          <Container>
            <SectionHeader eyebrow="Archive, not current results" title="Earlier reporting and explainers" description="Original publication dates are retained. These stories are historical background, not a live sports scoreboard or current event feed. For today's results and official schedules use the governing organizations linked above." />
            <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {archivedArticles.slice(0, 12).map((article) => <li key={article.id} data-archived-sports-story={currentUntilBySlug ? article.slug : undefined}><ArticleCard article={article} /></li>)}
            </ul>
          </Container>
        </Section>
      )}

      {belongsToExplore && (
        <Suspense fallback={null}>
          <ExploreTopicPaths category={category} />
        </Suspense>
      )}
      {belongsToExplore && (
        <Suspense fallback={null}>
          <ExploreDiscovery currentCategory={category} categories={categories} regions={regions} />
        </Suspense>
      )}
      {belongsToTexasLife && (
        <Suspense fallback={null}>
          <TexasLifeDiscovery currentCategory={category} />
        </Suspense>
      )}
    </>
  );
}
