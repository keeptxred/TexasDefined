import { getB039HeldFootballStatus, isB039PathwayRemovedSlug } from '@/data/high-school-football/b039-held-football-status';
import { getB050ProgramStatus } from '@/data/high-school-football/batch050-program-status';
import { getB052ProgramStatus } from '@/data/high-school-football/batch052-program-status';
import { MESQUITE_PTAA_FOOTBALL_SLUG, MESQUITE_PTAA_FOOTBALL_STATUS } from '@/data/high-school-football/mesquite-ptaa-football-status';
import { createFileRoute, notFound } from '@tanstack/react-router';

import { texasDefinedBrand } from '@/brand/texasdefined';
import { getFootballProgramProfilePage } from '@/data/high-school-football/football-program-profile.functions';
import { getActiveSportsSponsorPlacement } from '@/data/sports-sponsorship.functions';
import { buildMeta, canonicalLink, jsonLd } from '@/lib/seo';
import { applyGoogleOnlyNoindex } from '@/lib/google-only-indexing';
import { isFootballTeamGoogleIndexReady } from '@/data/high-school-football/google-index-eligibility';

const siteUrl = `https://${texasDefinedBrand.identity.domain}`;

export const Route = createFileRoute('/texas-high-school-football-teams/$slug')({
  loader: async ({ params }) => {
    const profile = await getFootballProgramProfilePage(params.slug);
    if (!profile) throw notFound();
    // Existing governed loader fails closed and returns null while the launch hold is active.
    // Do not promote school partnerships or cancelled programs into paid game-night inventory.
    const sponsorPlacement = profile.slug === MESQUITE_PTAA_FOOTBALL_SLUG || getB039HeldFootballStatus(profile.slug) || getB050ProgramStatus(profile.slug) || getB052ProgramStatus(profile.slug) || profile.editorial?.notice
      ? null
      : await getActiveSportsSponsorPlacement({ data: { surfacePath: `/texas-high-school-football-teams/${profile.slug}` } });
    return { ...profile, sponsorPlacement };
  },
  head: ({ loaderData, params }) => {
    // SSR may evaluate this before the loader has resolved; never issue a sticky noindex while loading.
    if (!loaderData) return { meta: applyGoogleOnlyNoindex([{ title: 'Football school profile' }], isFootballTeamGoogleIndexReady(params.slug)) };
    const { displayName, slug, program, identity, privateAlignment, governingBodyHint, associationClassification, faq, editorial } = loaderData;
    const canonicalPath = `/texas-high-school-football-teams/${slug}`;
    const status = getB039HeldFootballStatus(slug) ?? getB050ProgramStatus(slug) ?? getB052ProgramStatus(slug);
    if (status) {
      const { title, description } = status;
      const statusMeta = applyGoogleOnlyNoindex(buildMeta(texasDefinedBrand, { canonicalPath, title, description }), isFootballTeamGoogleIndexReady(slug));
      return {
        meta: isB039PathwayRemovedSlug(slug) ? [...statusMeta.filter(tag => tag.name !== 'robots'), { name: 'robots', content: 'noindex, follow' }] : statusMeta,
        links: [canonicalLink(texasDefinedBrand, canonicalPath)],
        scripts: [jsonLd({ '@context': 'https://schema.org', '@type': 'WebPage', url: `${siteUrl}${canonicalPath}`, name: title, description })],
      };
    }
    if (slug === MESQUITE_PTAA_FOOTBALL_SLUG) {
      const { title, description } = MESQUITE_PTAA_FOOTBALL_STATUS;
      return {
        meta: [...applyGoogleOnlyNoindex(buildMeta(texasDefinedBrand, { canonicalPath, title, description }), false).filter(tag => tag.name !== 'robots'), { name: 'robots', content: 'noindex, follow' }],
        links: [canonicalLink(texasDefinedBrand, canonicalPath)],
        scripts: [jsonLd({ '@context': 'https://schema.org', '@type': 'WebPage', url: `${siteUrl}${canonicalPath}`, name: title, description })],
      };
    }
    const classification = program
      ? `${program.classification}${program.division ? ` Division ${program.division === 1 ? 'I' : 'II'}` : ''}, District ${program.district}`
      : privateAlignment
        ? `${privateAlignment.association} ${privateAlignment.divisionLabel}${privateAlignment.districtLabel ? `, ${privateAlignment.districtLabel}` : ''}`
        : governingBodyHint
          ? `${governingBodyHint}${associationClassification ? ` ${associationClassification}` : ''}`
          : 'Texas high school football';
    const seoName = program?.schoolName || displayName;
    const teamName = identity?.mascot ? `${seoName} ${identity.mascot}` : seoName;
    const enrollment = program?.uilEnrollment ? `, UIL enrollment ${program.uilEnrollment.toLocaleString('en-US')}` : '';
    const defaultTitle = program
      ? `${teamName} Football: 2026 District & Team Guide`
      : privateAlignment
        ? `${teamName} Football: ${privateAlignment.association} Team Guide`
        : governingBodyHint
          ? `${teamName} Football: ${governingBodyHint} Team Guide`
          : `${teamName} Football: Texas Team Guide`;
    const description = editorial?.seo?.description ?? (program
      ? `${teamName} football: ${classification}${enrollment}. See 2026 district opponents, verified school and venue links where available, UIL history, scores and schedule sources.`
      : `${teamName} football: ${classification}. See verified association, school, venue and current-season sources where available; non-UIL programs are not forced into UIL classifications.`);
    const url = `${siteUrl}${canonicalPath}`;
    const sportsTeamName = identity?.mascot ? `${seoName} ${identity.mascot}` : `${seoName} Football`;
    const sportsTeamDescription = editorial?.programStatus === 'historical'
      ? `${sportsTeamName} is a historical football program formerly listed in ${classification}; current participation is not asserted.`
      : program || privateAlignment || governingBodyHint
        ? `${sportsTeamName} competes in ${classification}.`
        : `${sportsTeamName} is a non-UIL football program; association placement is published only when verified.`;

    return {
      meta: applyGoogleOnlyNoindex(buildMeta(texasDefinedBrand, {
        canonicalPath,
        title: slug === 'southwest-legacy' ? 'Southwest Legacy Titans Football: UIL & Schedule' : editorial?.seo?.title ?? defaultTitle,
        description,
      }), isFootballTeamGoogleIndexReady(slug)),
      links: [canonicalLink(texasDefinedBrand, canonicalPath)],
      scripts: [jsonLd({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${url}#page`,
            url,
            name: `${teamName} Football Profile`,
            description,
            // Only significant editorial revisions receive a truthful WebPage dateModified.
            dateModified: slug === 'aubrey' ? '2026-11-22' : undefined,
            isPartOf: { '@id': `${siteUrl}/#website` },
            about: {
              '@type': 'HighSchool',
              name: displayName,
              address: program?.city ? {
                '@type': 'PostalAddress',
                addressLocality: program.city,
                addressRegion: 'TX',
                addressCountry: 'US',
              } : undefined,
            },
          },
          {
            '@type': 'SportsTeam',
            '@id': `${url}#football-team`,
            name: sportsTeamName,
            sport: 'American football',
            memberOf: {
              '@type': 'HighSchool',
              name: displayName,
            },
            location: program?.city ? {
              '@type': 'Place',
              name: [program.city, program.countyName].filter(Boolean).join(', '),
              address: {
                '@type': 'PostalAddress',
                addressLocality: program.city,
                addressRegion: 'TX',
                addressCountry: 'US',
              },
            } : undefined,
            description: sportsTeamDescription,
          },
          ...(faq.length ? [{
            '@type': 'FAQPage',
            '@id': `${url}#faq`,
            mainEntity: faq.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          }] : []),
          {
            '@type': 'BreadcrumbList',
            '@id': `${url}#breadcrumbs`,
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Texas Sports', item: `${siteUrl}/sports` },
              { '@type': 'ListItem', position: 3, name: 'High School Football Teams', item: `${siteUrl}/texas-high-school-football-teams` },
              { '@type': 'ListItem', position: 4, name: displayName, item: url },
            ],
          },
        ],
      })],
    };
  },
});
