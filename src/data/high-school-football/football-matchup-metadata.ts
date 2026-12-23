import type { FootballMatchup } from './football-matchups';

// Treat a still-unsourced scheduled result as unconfirmed after its listed
// game date has clearly passed. Wait 48 hours from UTC start of the game day:
// this avoids incorrectly calling a Texas Friday-evening kickoff past merely
// because UTC already rolled to Saturday. Never infer completion or a final.
export function footballMatchupIsPastUnconfirmed(
  game: Pick<FootballMatchup, 'date' | 'status'>,
  nowMillis: number = Date.now(),
): boolean {
  if (game.status === 'final') return false;
  const startOfDateUtc = Date.parse(game.date + 'T00:00:00Z');
  return Number.isFinite(startOfDateUtc) &&
    nowMillis >= startOfDateUtc + 48 * 60 * 60 * 1000;
}

export function footballMatchupPath(game: FootballMatchup) {
  return '/texas-high-school-football-matchups/' + game.slug;
}

