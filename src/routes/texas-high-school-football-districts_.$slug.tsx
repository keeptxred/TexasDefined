import { createFileRoute, notFound } from '@tanstack/react-router';

import { texasDefinedBrand } from '@/brand/texasdefined';
import { getFootballDistrictPage } from '@/data/high-school-football/football-districts.functions';
import { district9DisplayName } from '@/data/high-school-football/district9-display-names';
import { getActiveSportsSponsorPlacement } from '@/data/sports-sponsorship.functions';
import { buildMeta, canonicalLink, jsonLd } from '@/lib/seo';
import { applyGoogleOnlyNoindex } from '@/lib/google-only-indexing';
import { isFootballDistrictGoogleIndexReady } from '@/data/high-school-football/google-index-eligibility';

const siteUrl = `https://${texasDefinedBrand.identity.domain}`;

export const Route = createFileRoute('/texas-high-school-football-districts/$slug')({
  loader: async ({ params }) => {
    const district = await getFootballDistrictPage(params.slug);
    if (!district) throw notFound();
    return {
      ...district,
      sponsorPlacement: await getActiveSportsSponsorPlacement({ data: { surfacePath: district.profilePath } }),
    };
  },
  head: ({ loaderData, params }) => {
    // SSR may evaluate this before the loader has resolved; never issue a sticky noindex while loading.
    if (!loaderData) return { meta: applyGoogleOnlyNoindex([{ title: 'Football district profile' }], isFootballDistrictGoogleIndexReady(params.slug)) };
    const divisionRoman = loaderData.division ? (loaderData.division === 1 ? 'I' : 'II') : null;
    const label = divisionRoman
      ? `District ${loaderData.district}-${loaderData.classification} Division ${divisionRoman}`
      : `District ${loaderData.district}-${loaderData.classification}`;
    const katyPilot = loaderData.slug === '6a-district-22';
    const district5Pilot = loaderData.slug === '6a-district-5';
    const district6Pilot = loaderData.slug === '6a-district-6';
    const district9Pilot = loaderData.slug === '6a-district-9';
    const district21Pilot = loaderData.slug === '6a-district-21';
    const district16Pilot = loaderData.slug === '6a-district-16';
    const district11Pilot = loaderData.slug === '4a-division-i-district-11';
    const canonicalPath = loaderData.profilePath;
    const url = `${siteUrl}${canonicalPath}`;
    const description = loaderData.slug === '1a-division-ii-district-16'
      ? 'District 16-1A Division II football: four schools in UIL’s June 15 revised alignment, three linked profiles, and clear limits on unverified game records.'
      : district9Pilot
      ? 'District 9-6A football: eight UIL teams in Garland and Wylie, 2026–28 alignment, varsity calendars, official tickets, stadium guides and playoff rules. Automatic standings deferred.'
      : katyPilot
      ? 'Katy ISD District 22-6A football: 2026 varsity matchups, source-checked reported final scores, upcoming fixtures, nine UIL teams and playoff rules. Scores are not live standings.'
      : district6Pilot
        ? 'District 6-6A 2026 football: all eight UIL schools, dated varsity fixtures, official tickets and stadium policies, Region I playoff rules and verified sources. No live standings or W-L automation.'
      : district5Pilot
        ? 'District 5-6A 2026 football scores, 16 verified district finals through Oct. 16, remaining schedule, source-derived records, all eight UIL schools and 6A playoff rules.'
        : district21Pilot
          ? 'District 21-6A football 2026: Ridge Point, Hightower, Travis and five other schools. Reported district standings, all 16 results, next 12 fixtures, tickets and 6A playoff rules.'
        : district16Pilot
          ? 'District 16-6A 2026 football: CFISD teams, October 18 reported standings, verified Week 8 scores, next district games, tickets, stadium information and playoff rules.'
          : district11Pilot
          ? 'District 11-4A Division I 2026 football: seven UIL schools, 15 source-checked finals through Oct. 23, 21 league matchups and 4A Division I playoff rules.'
          : `${label}: ${loaderData.programCount} teams in the 2026–28 UIL alignment, with sourced district game coverage where available, school pages, playoff context and official UIL links.`;

    return {
      meta: applyGoogleOnlyNoindex(buildMeta(texasDefinedBrand, {
        canonicalPath,
        title: district9Pilot ? 'District 9-6A Football: UIL Teams, Tickets & Stadiums (2026–28)' : katyPilot ? 'Katy ISD District 22-6A Football: 2026 Scores & Schedule' : district6Pilot ? 'District 6-6A Football: 2026 Teams, Schedule & Tickets' : district5Pilot ? 'District 5-6A Football: 2026 Scores, Records & Schedule' : district21Pilot ? 'District 21-6A Football: 2026 Scores, Standings & Schedule' : district16Pilot ? 'District 16-6A Football: 2026 Standings, Scores & Schedule' : district11Pilot ? 'District 11-4A Division I Football: 2026 Scores & Schedule' : `${label} Football | Teams & UIL Guide`,
        description,
      }), isFootballDistrictGoogleIndexReady(loaderData.slug)),
      links: [canonicalLink(texasDefinedBrand, canonicalPath)],
      scripts: [jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            '@id': `${url}#page`,
            url,
            name: katyPilot ? `Katy ISD ${label} Football` : `${label} Football`,
            description,
            numberOfItems: loaderData.programCount,
            isPartOf: { '@id': `${siteUrl}/#website` },
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: loaderData.programs.map((program, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: district9Pilot ? district9DisplayName(program.schoolName) : program.schoolName,
                url: `${siteUrl}${program.profilePath}`,
              })),
            },
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumbs`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Texas Sports', item: `${siteUrl}/sports` },
              { '@type': 'ListItem', position: 3, name: 'High School Football Districts', item: `${siteUrl}/texas-high-school-football-districts` },
              { '@type': 'ListItem', position: 4, name: `${label} Football`, item: url },
            ],
          },
        ],
      })],
    };
  },
});
