import { Link } from '@tanstack/react-router';
import { Container } from '@/components/layout/Container';
import { Section, SectionHeader } from '@/components/editorial/SectionHeader';
import { HOME_GARDEN_HERO, HOME_GARDEN_REVIEW_DATE, HOME_GARDEN_SOURCES, meanAppliedInches, SAMPLE_SPRINKLER_MEASUREMENTS } from '@/data/home-garden-hub-authority';

const paths = [
  { slug: 'best-native-plants-texas-yard', title: 'Choose plants for your Texas yard', detail: 'Match native and well-adapted plants to local rain, sun, soil and usable space.' },
  { slug: 'texas-foundation-care-clay-soil-drought', title: 'Care for a home on clay soil', detail: 'Understand the difference between landscaping upkeep and foundation symptoms that require a professional.' },
  { slug: 'texas-roofs-hail-wind-heat', title: 'Plan roof upkeep', detail: 'Keep a roof and drainage record and know what to ask a qualified contractor.' },
  { slug: 'prepare-texas-house-freeze', title: 'Prepare for a freeze', detail: 'Organize the home-specific winter checklist before temperatures fall.' },
  { slug: 'texas-hurricane-preparation-homeowners-renters', title: 'Prepare for tropical weather', detail: 'Use the household and evacuation planning guide before a storm approaches.' },
  { slug: 'texas-backup-power-generator-guide', title: 'Plan backup power safely', detail: 'Compare essential loads and system types; use qualified installation and safety guidance.' },
  { slug: 'texas-pool-owner-guide', title: 'Maintain a Texas pool', detail: 'Check circulation, water loss, equipment and seasonal preparation together.' },
  { slug: 'texas-household-pests-guide', title: 'Identify household pests', detail: 'Start with identification before selecting a prevention or treatment approach.' },
] as const;

export function TexasHomeGardenPlanner() {
  const avg = meanAppliedInches(SAMPLE_SPRINKLER_MEASUREMENTS);
  return (
    <>
      <Container><p className="py-3 text-xs leading-5 text-muted-foreground">Hero: Lady Bird Johnson Wildflower Center, Austin, April 2013 (illustrative garden visit, not current bloom conditions). <a className="underline" href={HOME_GARDEN_HERO.sourceUrl}>Photo: Dcrjsr via Wikimedia Commons</a> · <a className="underline" href={HOME_GARDEN_HERO.licenseUrl}>CC BY 3.0</a> · resized, WebP conversion and display crop.</p></Container>
      <Section>
        <Container>
          <SectionHeader eyebrow="Home and yard planning" title="What should you do first at a Texas home?" description="Start with the condition of the property, then the local climate and the season. This is a planning guide, not a statewide watering schedule or an inspection." />
          <div className="mt-8 grid gap-7 lg:grid-cols-3">
            <div className="rounded-lg border border-border p-5">
              <h3 className="font-display text-2xl">Start with the yard</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">Map afternoon sun, existing trees, low spots, slopes and places where water runs off. Keep a useful play or gathering area if you need it, then plan separately for dry beds, shade and pollinator habitat. Select plants for the specific site rather than purchasing a statewide list.</p>
              <p className="mt-3 text-sm leading-7"><a className="underline" href={HOME_GARDEN_SOURCES[0].url}>Regional landscape guidance from AgriLife</a></p>
            </div>
            <div className="rounded-lg border border-border p-5">
              <h3 className="font-display text-2xl">Start with the building</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">Locate the water shutoff, document the condition of visible drainage from ground level, and keep contact information for a plumber, roofer and insurer. Separate routine maintenance from repairs that need a professional. Before a freeze, use the state's pipe-protection guidance and your local water provider's directions.</p>
              <p className="mt-3 text-sm leading-7"><a className="underline" href={HOME_GARDEN_SOURCES[3].url}>Texas Department of Insurance winter guidance</a></p>
            </div>
            <div className="rounded-lg border border-border p-5">
              <h3 className="font-display text-2xl">Start with the household plan</h3>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">Know whether your address is in an evacuation or flood-prone area, choose a destination you can reach before hazards develop and include medications, pets and essential equipment in your plan. Building projects do not replace listening to official alerts and leaving when directed.</p>
              <p className="mt-3 text-sm leading-7"><a className="underline" href={HOME_GARDEN_SOURCES[5].url}>National Weather Service flood preparation</a></p>
            </div>
          </div>
        </Container>
      </Section>
      <Section tone="surface">
        <Container>
          <SectionHeader title="A seasonal maintenance decision calendar" description="Treat these as prompts, not fixed statewide deadlines. Local conditions and official warnings take precedence." />
          <dl className="mt-7 grid gap-5 sm:grid-cols-2">
            {[
              ['Winter / early spring', 'Make time for a soil test before buying fertilizer. Record problem spots, inspect hoses and irrigation zones, and check exposed pipes ahead of local freeze forecasts.'],
              ['Spring', 'Plan planting around local nursery and Extension advice. Check runoff and drainage in real rain; establish an irrigation baseline before hotter weather.'],
              ['Summer', 'Review local watering restrictions before running sprinklers. Recheck soil moisture and actual irrigation delivery instead of increasing the timer just because it is hot.'],
              ['Fall', 'Review the storm plan, water shutoff and service records. Walk the property from ground level for damaged branches, drainage problems and obvious leaks; use qualified help for hazardous work.'],
            ].map(([season, copy]) => <div key={season} className="border-l-2 border-primary pl-4"><dt className="font-semibold">{season}</dt><dd className="mt-2 text-sm leading-7 text-muted-foreground">{copy}</dd></div>)}
          </dl>
          <p className="mt-6 text-sm leading-7">For soil decisions, use <a className="underline" href={HOME_GARDEN_SOURCES[1].url}>AgriLife soil-testing guidance</a>. For coastal storm planning, see the <a className="underline" href={HOME_GARDEN_SOURCES[4].url}>NWS Southeast Texas hurricane guide</a>; inland households should also follow local flood and severe-weather information.</p>
          <div className="mt-8 rounded-lg border border-border bg-background p-5 sm:p-6">
            <h3 className="font-display text-2xl">Worked example: measure what your sprinkler applies</h3>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">The Texas Water Development Board describes using shallow containers to measure irrigation delivery and checking how far moisture reaches into the ground. Suppose five containers collect {SAMPLE_SPRINKLER_MEASUREMENTS.map(v => v.toFixed(2)).join(', ')} inches during a hypothetical 30-minute test. The mean is {avg?.toFixed(2)} inch. That describes the test, not the water your yard needs. The spread between readings is a clue to check sprinkler coverage. Check penetration, rain, soil and your utility's current restrictions before changing a schedule. If water runs off, stop and evaluate how well the soil absorbs it.</p>
            <p className="mt-3 text-sm"><a className="underline" href={HOME_GARDEN_SOURCES[2].url}>Read the TWDB landscape watering guide</a> for the measurement method.</p>
          </div>
        </Container>
      </Section>
      <Section>
        <Container>
          <SectionHeader title="Choose the guide that fits your project" description="These existing independent guides explain specific tasks; use the household hub to decide where to begin." />
          <nav className="mt-7" aria-label="Texas home and garden project guides">
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {paths.map(path => <li key={path.slug} className="border-b border-border pb-4"><Link to="/article/$slug" params={{slug:path.slug}} className="font-semibold underline">{path.title}</Link><p className="mt-1 text-sm leading-6 text-muted-foreground">{path.detail}</p></li>)}
            </ul>
          </nav>
          <h3 className="mt-9 font-display text-xl">Research and review</h3>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">Primary references for this hub reviewed <time dateTime={HOME_GARDEN_REVIEW_DATE}>December 17, 2026</time>. This does not reset the review dates of linked articles or establish current local restrictions, insurance coverage, or a property condition. The irrigation values are an illustrative calculation, not field measurements.</p>
          <ul className="mt-3 space-y-2 text-sm leading-6">
            {HOME_GARDEN_SOURCES.map(source => <li key={source.id}><a className="underline" href={source.url}>{source.name}</a><span className="block text-muted-foreground">{source.claim}</span></li>)}
          </ul>
        </Container>
      </Section>
    </>
  );
}
