import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { characterPath } from '../lib/api.ts';
import { topPlayers } from '../lib/stats.ts';
import type { Ranking } from '../lib/types.ts';
import { classTextColor } from '../lib/wow.ts';

/** Spelarna som finns med i flest av topplistans runs. */
export function TopPlayers({ rankings }: { rankings: Ranking[] }) {
  const players = useMemo(() => topPlayers(rankings), [rankings]);
  if (players.length === 0) return null;

  return (
    <section aria-labelledby="top-players-title">
      <h2 id="top-players-title">Flest runs</h2>
      <p className="muted">Spelare som syns oftast i topp {rankings.length}</p>
      <ol className="top-players">
        {players.map((p) => (
          <li key={p.id}>
            <span>
              <Link className="player" to={characterPath(p.region, p.realm, p.name)} style={{ color: classTextColor(p.classSlug) }}>
                {p.name}
              </Link>
              <span className="muted">{p.spec} {p.className}, {p.realmName}</span>
            </span>
            <span className="num">
              {p.runs} {p.runs === 1 ? 'run' : 'runs'}
              <span className="muted">bäst +{p.bestLevel}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
