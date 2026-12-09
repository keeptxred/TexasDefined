import { createFileRoute } from "@tanstack/react-router";

import { texasDefinedBrand } from "@/brand/texasdefined";
import { Container } from "@/components/layout/Container";
import {
  FISHING_REGULATIONS_PATH,
  FISHING_REGULATIONS_VERIFIED_AT,
  FISHING_REGULATIONS_EDITORIAL_UPDATED_AT,
  FISHING_REGULATIONS_LICENSE_HARVEST_REVIEWED_AT,
  FISHING_REGULATORY_YEAR,
  TPWD_GENERAL_FISHING_RULES_URL,
  TPWD_AQUATIC_INVASIVE_RULES_URL,
  TPWD_FISHING_LICENSE_PACKAGES_URL,
  TPWD_FISHING_LICENSES_URL,
  TPWD_FISHING_METHODS_URL,
  TPWD_FISHING_REGULATIONS_URL,
  TPWD_FRESHWATER_EXCEPTIONS_URL,
  TPWD_FRESHWATER_LIMITS_URL,
} from "@/data/fishing/regulations-routing";
import { buildMeta, canonicalLink } from "@/lib/seo";

const siteUrl = `https://${texasDefinedBrand.identity.domain}`;
const description = "Use TexasDefined's fishing rules hub to verify Texas fishing licenses, current statewide limits, waterbody exceptions, legal methods and aquatic-invasive-species requirements at the official TPWD source.";

const officialChecks = [
  { title: "Fishing licenses & endorsements", text: "Confirm who needs a license, which freshwater or saltwater endorsement applies, and any current exception directly with TPWD. TexasDefined summarizes selected current-edition rules below; use TPWD for complete eligibility exceptions and live fees.", href: TPWD_FISHING_LICENSES_URL, link: "Open TPWD license requirements" },
  { title: "License packages", text: "Use TPWD's live package page for resident, non-resident, senior, one-day and all-water package details. Prices and purchase rules can change between license years.", href: TPWD_FISHING_LICENSE_PACKAGES_URL, link: "Open TPWD fishing packages" },
  { title: "Statewide freshwater limits", text: "Check the current statewide freshwater bag and length limits before keeping fish. The official page carries the active regulatory-year dates and species limits.", href: TPWD_FRESHWATER_LIMITS_URL, link: "Open statewide freshwater limits" },
  { title: "Waterbody-specific exceptions", text: "Many Texas lakes, rivers and community waters have special harvest or gear rules. Always check the TPWD exception list for the exact water you plan to fish.", href: TPWD_FRESHWATER_EXCEPTIONS_URL, link: "Check waterbody exceptions" },
  { title: "Legal fishing methods", text: "Rules differ by device, species and water type. Verify current restrictions before using anything beyond ordinary rod-and-reel fishing.", href: TPWD_FISHING_METHODS_URL, link: "Open legal methods & restrictions" },
  { title: "Aquatic invasive species", text: "Boat draining, transport and possession rules are part of a legal fishing trip. Verify the current TPWD requirements before moving boats, bait or aquatic life between waters.", href: TPWD_AQUATIC_INVASIVE_RULES_URL, link: "Open invasive-species rules" },
] as const;

const faq = [
  { question: "Does TexasDefined replace the Texas Outdoor Annual?", answer: "No. TexasDefined explains what to verify and links to the official TPWD rules. The Outdoor Annual remains the source to use for current license requirements, harvest limits, special waterbody rules and legal methods." },
  { question: "Do all Texas lakes use the same fishing limits?", answer: "No. Statewide rules can have waterbody-specific exceptions, so anglers should check the exact lake or river in TPWD's current exception list before keeping fish." },
  { question: "Who needs a Texas fishing license?", answer: "Texas residents and nonresidents fishing public waters generally need the appropriate license and endorsement. Both residents and nonresidents under 17 are exempt from the license requirement. Other exemptions depend on circumstances; check the current TPWD license package page before fishing." },
  { question: "What is the usual statewide largemouth bass limit?", answer: "For the 2026–27 edition, the statewide daily bag is five black bass combined (largemouth, smallmouth, Alabama, Guadalupe and spotted); largemouth has a 14-inch minimum. Certain waters have different rules, so verify the exact waterbody before retaining a fish." },
  { question: "What is the usual statewide crappie limit?", answer: "The 2026–27 statewide rule is 25 combined white and black crappie, including hybrids and subspecies, with a 10-inch minimum. Exceptions can apply on particular waters." },
  { question: "Can I move live minnows from one lake to another?", answer: "Commercial live bait exposed to public-waterbody water is restricted to that waterbody. Commercial bait that has not touched lake water can be carried in non-lake water with a dated receipt identifying the source. Personally caught bait has separate water transport and possession rules; check TPWD before travel." },
  { question: "Why are license prices not quoted here?", answer: "Packages and fees can change. Use the official TPWD package page for current prices, eligibility and purchase options." },
] as const;

export const Route = createFileRoute("/fishing/regulations")({
  head: () => {
    const jsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "WebPage", url: `${siteUrl}${FISHING_REGULATIONS_PATH}`, name: "Texas Fishing Regulations & License Guide", description, dateModified: FISHING_REGULATIONS_EDITORIAL_UPDATED_AT },
        { "@type": "FAQPage", mainEntity: faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) },
        { "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Front page", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Fishing", item: `${siteUrl}/fishing` },
          { "@type": "ListItem", position: 3, name: "Regulations", item: `${siteUrl}${FISHING_REGULATIONS_PATH}` },
        ] },
      ],
    };
    return { meta: buildMeta(texasDefinedBrand, { title: "Texas Fishing Regulations & Licenses — What to Verify Before You Fish", description, canonicalPath: FISHING_REGULATIONS_PATH }), links: [canonicalLink(texasDefinedBrand, FISHING_REGULATIONS_PATH)], scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }] };
  },
  component: FishingRegulationsPage,
});

function FishingRegulationsPage() {
  return <>
    <Container className="pt-8 sm:pt-10"><nav aria-label="Breadcrumb" className="text-[0.72rem] uppercase tracking-[0.14em] text-muted-foreground"><a href="/">Front page</a> · <a href="/fishing">Fishing</a> · Regulations</nav></Container>
    <header className="mt-5 border-y border-border bg-ink text-ink-foreground"><Container className="py-14 sm:py-20"><p className="eyebrow text-ink-foreground/65">Texas Defined Fishing</p><h1 className="mt-4 max-w-5xl font-display text-5xl leading-[0.96] sm:text-7xl">Texas Fishing Regulations</h1><p className="mt-6 max-w-3xl text-lg leading-8 text-ink-foreground/80">Use this page as a pre-trip checklist, then verify the live legal detail at Texas Parks & Wildlife before you fish or keep a catch.</p><div className="mt-8 flex flex-wrap gap-5 text-sm"><a href={TPWD_FISHING_REGULATIONS_URL} target="_blank" rel="noopener noreferrer" className="border-b border-ink-foreground pb-1 font-semibold">Open the official TPWD Fishing Regulations →</a><a href="/fishing/plan" className="border-b border-ink-foreground/50 pb-1">Plan a fishing trip →</a></div></Container></header>

    <Container className="py-12 sm:py-16">
      <section className="grid gap-8 border-b border-border pb-12 lg:grid-cols-[15rem_1fr]" aria-labelledby="rule-policy"><div><p className="eyebrow text-primary">Editorial policy</p><h2 id="rule-policy" className="mt-2 font-display text-3xl">Always Verify Current Rules with TPWD</h2></div><div className="max-w-3xl"><p className="text-base leading-8 text-muted-foreground">TexasDefined lake and species guides can explain durable fishing context, but they do not replace the current Outdoor Annual. License eligibility, fees, endorsements, bag limits, length limits, special-water rules, legal devices, emergency changes and transport requirements should be checked at TPWD before a trip.</p><p className="mt-4 text-xs leading-6 text-muted-foreground">The TPWD rules and links were reviewed for the {FISHING_REGULATORY_YEAR} edition on {FISHING_REGULATIONS_VERIFIED_AT}. A verification date confirms the link and source relationship; it does not freeze the rule text as of that date.</p></div></section>

      <section className="py-12" aria-labelledby="official-checks"><p className="eyebrow text-primary">Before you fish</p><h2 id="official-checks" className="mt-2 font-display text-4xl">What to Check Before You Fish</h2><div className="mt-7 grid gap-x-8 md:grid-cols-2">{officialChecks.map((item) => <article key={item.title} className="border-t border-border py-7"><h3 className="font-display text-2xl">{item.title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{item.text}</p><a href={item.href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">{item.link} →</a></article>)}</div></section>

      <section className="border-b border-border py-12" aria-labelledby="rules-explained">
        <p className="eyebrow text-primary">Understanding the rules</p>
        <h2 id="rules-explained" className="mt-3 font-display text-4xl">Decide Which Rule Applies Before You Go</h2>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">The source edition reviewed is valid {FISHING_REGULATORY_YEAR}. The following explanations help identify which rule to check; they do not replace legal text. The TPWD Outdoor Annual controls when details change.</p>
        <div className="mt-7 grid gap-6 md:grid-cols-3">
          <article className="border-t border-border pt-5"><h3 className="font-display text-2xl">License and endorsement</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Taking or attempting to take fish and other aquatic life in Texas public waters generally requires a fishing license and the appropriate freshwater or saltwater endorsement. Residents and nonresidents younger than 17 are exempt from the license requirement. A Texas resident born before January 1, 1931 is also exempt; other specific exemptions may apply. Verify eligibility and any free-fishing location rules with TPWD.</p><a href={TPWD_FISHING_LICENSES_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block underline">Check license requirements →</a></article>
          <article className="border-t border-border pt-5"><h3 className="font-display text-2xl">Bag limits and special waters</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">A daily bag limit sets how many fish can be retained; a length rule sets which sizes may be retained. A lake-specific rule can override the statewide rule, and community fishing lakes have additional considerations. Check both sources before keeping a catch.</p><a href={TPWD_FRESHWATER_EXCEPTIONS_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block underline">Check waterbody exceptions →</a></article>
          <article className="border-t border-border pt-5"><h3 className="font-display text-2xl">Legal tackle and protected fish</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Texas game fish generally must be taken by pole and line unless otherwise provided. Equipment legal for nongame fish is not necessarily legal for bass, crappie or catfish. Confirm device restrictions and protected species before selecting a method.</p><a href={TPWD_FISHING_METHODS_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block underline">Check legal fishing methods →</a></article>
        </div>
      </section>
      <section className="border-b border-border py-12" aria-labelledby="bait-transport">
        <p className="eyebrow text-primary">Bait and invasive-species decisions</p>
        <h2 id="bait-transport" className="mt-3 font-display text-4xl">Bait Sourcing, Transport and Clean-Water Rules</h2>
        <div className="mt-7 grid gap-8 lg:grid-cols-2">
          <div><h3 className="font-display text-2xl">Before using live bait or cut bait</h3><ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-muted-foreground"><li>Game fish and any part of a game fish cannot be used as bait in Texas. Confirm the bait species and any county-specific restrictions.</li><li>Commercial live bait exposed to public-waterbody water may only be used there. Commercial live bait that has not contacted lake water may be transported in non-public-waterbody water with a dated receipt identifying its source. Personally caught live bait may not be transported from its source in source-water aboard a vessel; some waters prohibit leaving with live baitfish altogether. Check TPWD's exact rules and exceptions.</li><li>Texas requires whole or cut shrimp used as bait to be native to the Gulf of Mexico. Imported grocery-store shrimp should not be assumed lawful.</li></ul><a href={TPWD_GENERAL_FISHING_RULES_URL} target="_blank" rel="noreferrer noopener" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Read TPWD general fishing and bait regulations →</a></div>
          <div><h3 className="font-display text-2xl">Before leaving a ramp</h3><ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-muted-foreground"><li>Follow TPWD boat-draining and equipment requirements. Evaluate live wells, bait containers and water transport separately.</li><li>Never transport prohibited invasive aquatic species. Specific waters can have additional notices.</li><li>Check official park and ramp closures even if an older lake fishery page lists target species. A documented fishery is not proof fishing is allowed today.</li></ul><a href={TPWD_AQUATIC_INVASIVE_RULES_URL} target="_blank" rel="noreferrer noopener" className="mt-5 inline-block border-b border-primary pb-1 text-sm font-semibold text-primary">Read invasive-species transport rules →</a></div>
        </div>
      </section>

      <section className="border-t border-border py-12" aria-labelledby="statewide-limits"><p className="eyebrow text-primary">2026–27 rule examples</p><h2 id="statewide-limits" className="mt-2 font-display text-4xl">Common statewide freshwater limits</h2><p className="mt-4 max-w-4xl text-sm leading-7">These selected examples were checked against the current official harvest and license pages on {FISHING_REGULATIONS_LICENSE_HARVEST_REVIEWED_AT}. They are not a complete regulation table and do not override special-water rules. Check the current edition and exact water before keeping fish.</p><div className="mt-6 grid gap-6 md:grid-cols-2"><article className="border-t border-border pt-5"><h3 className="font-display text-2xl">Black bass: combined bag</h3><p className="mt-3 text-sm leading-7">The statewide combined daily bag is five largemouth, smallmouth, Alabama, Guadalupe and spotted bass in any combination. Largemouth and smallmouth have a 14-inch minimum; the other three have no statewide minimum. Identify the fish and check exceptions first.</p><a href="/fishing/species/largemouth-bass" className="mt-4 inline-block text-primary underline">Compare black bass identification</a></article><article className="border-t border-border pt-5"><h3 className="font-display text-2xl">Crappie: combined bag</h3><p className="mt-3 text-sm leading-7">The statewide daily limit is 25 white and black crappie combined, including their hybrids and subspecies, with a minimum length of 10 inches. Verify any waterbody exception before keeping your catch.</p><a href="/fishing/techniques/jigs-and-minnows" className="mt-4 inline-block text-primary underline">Crappie fishing techniques</a></article></div><div className="mt-6 flex flex-wrap gap-4 text-sm"><a href={TPWD_FRESHWATER_LIMITS_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">Official current harvest rules</a><a href={TPWD_FRESHWATER_EXCEPTIONS_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">Official waterbody exceptions</a></div></section>
      <section className="border-y border-border py-12" aria-labelledby="lake-check"><div className="grid gap-8 lg:grid-cols-[15rem_1fr]"><div><p className="eyebrow text-primary">Lake-specific rules</p><h2 id="lake-check" className="mt-2 font-display text-3xl">Check Lake-Specific Rules</h2></div><div className="max-w-3xl"><p className="text-sm leading-7 text-muted-foreground">A statewide species limit is only the starting point. TPWD maintains a separate list of freshwater waters with special harvest or gear restrictions. That is why TexasDefined lake guides direct anglers back to current official regulation sources instead of presenting an old limit as permanent.</p><div className="mt-5 flex flex-wrap gap-5 text-sm"><a href={TPWD_FRESHWATER_EXCEPTIONS_URL} target="_blank" rel="noopener noreferrer" className="border-b border-primary pb-1 font-semibold text-primary">Check special-water rules →</a><a href="/fishing/lakes" className="border-b border-primary pb-1 font-semibold text-primary">Browse complete lake guides →</a></div></div></div></section>

      <section className="py-12" aria-labelledby="faq"><p className="eyebrow text-primary">Quick answers</p><h2 id="faq" className="mt-2 font-display text-4xl">Texas fishing regulation FAQ</h2><div className="mt-7 grid gap-6 lg:grid-cols-3">{faq.map((item) => <article key={item.question} className="border-t border-border pt-5"><h3 className="font-display text-xl">{item.question}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{item.answer}</p></article>)}</div></section>
    </Container>
  </>;
}
