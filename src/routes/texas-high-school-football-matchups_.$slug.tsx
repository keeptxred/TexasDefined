import { createFileRoute, notFound } from '@tanstack/react-router';
import { footballMatchupPath, footballMatchupIsPastUnconfirmed } from '@/data/high-school-football/football-matchup-metadata';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildMeta, canonicalLink, jsonLd } from '@/lib/seo';
const origin = 'https://texasdefined.com';

export const Route = createFileRoute('/texas-high-school-football-matchups/$slug')({
  loader: async ({ params }) => {
    const { getFootballMatchup } = await import('@/data/high-school-football/football-matchups');
    const game = getFootballMatchup(params.slug);
    if (!game) throw notFound();
    return game;
  },
  head: ({ loaderData: game }) => {
    if (!game) return { meta: [{ title: 'Matchup unavailable' }, { name: 'robots', content: 'noindex' }] };
    const canonicalPath = footballMatchupPath(game);
    const name = game.away.name + ' at ' + game.home.name;
    return {
      meta: buildMeta(texasDefinedBrand, {
        canonicalPath,
        title: name + ': ' + game.date + ' Football Game & Score Sources',
        description: name + ' — ' + game.date + '. ' + (game.status === 'final' ? 'Reported final: ' + game.away.name + ' ' + game.awayScore + ', ' + game.home.name + ' ' + game.homeScore + '.' : (footballMatchupIsPastUnconfirmed(game) ? 'Game date passed; no final verified.' : 'Kickoff: ' + game.kickoff + '.')) + ' Check game source and team profiles.',
      }),
      links: [canonicalLink(texasDefinedBrand, canonicalPath)],
      scripts: [jsonLd({
        '@context': 'https://schema.org', '@type': 'SportsEvent',
        name, url: origin + canonicalPath, startDate: game.date,
        ...(game.status === 'final'
          ? { eventStatus: 'https://schema.org/EventCompleted' }
          : footballMatchupIsPastUnconfirmed(game)
            ? {} // The outcome is unknown: do not fabricate completion or current scheduling.
            : { eventStatus: 'https://schema.org/EventScheduled' }),
        homeTeam: { '@type': 'SportsTeam', name: game.home.name },
        awayTeam: { '@type': 'SportsTeam', name: game.away.name },
      })],
    };
  },
});

