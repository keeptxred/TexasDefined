import { Link } from "@tanstack/react-router";
import { townAuthorityCityLinks, townAuthorityCountyLinks } from "@/data/town-authority-links";
import { stagedDfwRelocationLinks } from "@/data/staged-dfw-relocation-links";

export function CountyTownAuthorityLinks({ kind, slug, name }: { kind: "city" | "county"; slug: string; name: string }) {
  const links = kind === "county" ? townAuthorityCountyLinks(slug) : townAuthorityCityLinks(slug);
  const relocationResearch = stagedDfwRelocationLinks(kind, slug);
  if (links.length === 0 && relocationResearch.length === 0) return null;
  return <>{links.length > 0 ? <section aria-label={"Research-backed town guides for " + name} className="border-b border-border py-9">
    <p className="eyebrow text-primary">Town and local attraction guides</p>
    <h2 className="mt-2 font-display text-3xl">Explore {name} in more depth</h2>
    <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
      Explore these independent town guides for history, primary-source links, area attractions,
      trip timing, access considerations and nearby places. Town boundaries and regional side trips
      are distinguished from the county itself.
    </p>
    <ul className="mt-6 grid gap-5 sm:grid-cols-2">
      {links.map((item) => <li key={item.href} className="border-t border-border pt-4">
        <Link to={item.href} className="font-display text-xl text-primary underline decoration-primary/40 underline-offset-4">
          {item.label}
        </Link>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
      </li>)}
    </ul>
  </section> : null}
  {relocationResearch.length ? <section aria-label={"Address-level relocation research for " + name} className="border-b border-border py-9">
    <p className="eyebrow text-primary">Local relocation research</p>
    <h2 className="mt-2 font-display text-3xl">City and address decisions in {name}</h2>
    <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">These source-review city guides help compare local boundaries, household costs and travel. Verify an individual address with the responsible public agencies.</p>
    <ul className="mt-5 grid gap-4 sm:grid-cols-2">
      {relocationResearch.map(item => <li key={item.slug} className="border-t border-border pt-4">
        <Link to="/$kind/$slug" params={{kind:"city",slug:item.slug}} className="font-display text-xl text-primary underline decoration-primary/40 underline-offset-4">{item.name} address-level relocation guide</Link>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
      </li>)}
    </ul>
  </section> : null}</>;
}
