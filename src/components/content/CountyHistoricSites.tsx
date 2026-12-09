import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';

import { getCountyHistoricSites } from '@/data/county-historic-sites.functions';
import { normalizeHistoricSiteCounty, type CountyHistoricSite } from '@/data/county-historic-site-payload';
export type { CountyHistoricSite } from '@/data/county-historic-site-payload';

function countyHistoricSitesQuery(countyName: string) {
  const county = normalizeHistoricSiteCounty(countyName);
  return queryOptions({
    queryKey: ['county-historic-sites', 'texasdefined', county],
    queryFn: () => getCountyHistoricSites({ data: { countyName: county } }),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
}

export function CountyHistoricSites({ countyName, destinations }: { countyName: string; destinations?: CountyHistoricSite[] }) {
  if (destinations !== undefined) return <CountyHistoricSitesList countyName={countyName} destinations={destinations} />;
  return <QueriedCountyHistoricSites countyName={countyName} />;
}

function QueriedCountyHistoricSites({ countyName }: { countyName: string }) {
  const { data: destinations } = useSuspenseQuery(countyHistoricSitesQuery(countyName));
  return <CountyHistoricSitesList countyName={countyName} destinations={destinations} />;
}

function CountyHistoricSitesList({ countyName, destinations }: { countyName: string; destinations: CountyHistoricSite[] }) {
  const county = countyName.replace(/\s+County$/i, '').trim().toLowerCase();
  // Some state-administered heritage properties have canonical destination
  // records in the state-parks catalog and therefore are not returned by the
  // historic-sites category query. Keep their county back-links visible.
  const canonicalCountySites: Record<string, {slug:string; name:string; nearestTown:string; summary:string}[]> = {
    "el-paso": [
      { slug: "old-socorro-mission", name: "Old Socorro Mission", nearestTown: "Socorro", summary: "Original closed archaeological site and Piro Pueblo history; NOT the operating Socorro Mission church." },
      { slug: "chamizal-national-memorial", name: "Chamizal National Memorial", nearestTown: "El Paso", summary: "NPS interpretation of the international Rio Grande boundary settlement." },
      { slug: "magoffin-home", name: "Magoffin Home State Historic Site", nearestTown: "El Paso", summary: "Historic house closed for restoration; check current visitor-center arrangements." },
    ],
    "goliad": [{
      slug: "goliad-state-park",
      name: "Goliad State Park & Mission Espíritu Santo",
      nearestTown: "Goliad",
      summary: "Spanish mission interpretation and the San Antonio River landscape; visit Presidio La Bahía separately.",
    }],
    "harris": [{
      slug: "san-jacinto-battleground",
      name: "San Jacinto Battleground",
      nearestTown: "La Porte",
      summary: "The 1836 battle landscape, monument and museum in the Houston Ship Channel corridor.",
    }],
    "washington": [{
      slug: "washington-on-the-brazos",
      name: "Washington-on-the-Brazos",
      nearestTown: "Washington",
      summary: "Independence convention landscape, Star of the Republic Museum and Barrington Farm.",
    }],
  };
  const sites = [
    ...destinations.filter((destination) => destination.county?.replace(/\s+County$/i, '').trim().toLowerCase() === county),
    ...(canonicalCountySites[county] ?? []),
  ].filter((item, index, all) => all.findIndex((candidate) => candidate.slug === item.slug) === index)
    .sort((left, right) => left.name.localeCompare(right.name));
  if (!sites.length) return null;

  return <section className="border-t border-border pt-5" data-county-historic-sites="">
    <p className="eyebrow text-primary">Historic places in this county</p>
    <h3 className="mt-2 font-display text-2xl">History you can visit in {countyName}</h3>
    <p className="mt-2 text-sm leading-6 text-muted-foreground">Texas Defined currently connects {sites.length} {sites.length === 1 ? 'historic destination' : 'historic destinations'} to this county guide.</p>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">{sites.map((site) => <a key={site.slug} href={`/destination/${site.slug}`} className="group border-t border-border pt-4"><span className="eyebrow text-primary">{site.nearestTown}</span><strong className="mt-1 block font-display text-xl leading-tight group-hover:text-primary">{site.name}</strong><span className="mt-2 block text-sm leading-6 text-muted-foreground">{site.summary}</span></a>)}</div>
    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold"><a href="/explore/historic-sites" className="underline decoration-primary/40 underline-offset-4 hover:text-primary">All Texas historic sites</a><a href="/texas-history" className="underline decoration-primary/40 underline-offset-4 hover:text-primary">Texas History hub</a></div>
  </section>;
}
