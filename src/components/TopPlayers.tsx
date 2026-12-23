import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { characterPath } from '../lib/api.ts';
import { topPlayers } from '../lib/stats.ts';
import type { Ranking } from '../lib/types.ts';
import { classTextColor } from '../lib/wow.ts';
import { RoleIcon } from './RoleIcon.tsx';

/** Spelarna som finns med i flest av topplistans runs. */
export function TopPlayers({ rankings }: { rankings: Ranking[] }) {
  const players = useMemo(() => topPlayers(rankings), [rankings]);
  if (players.length === 0) return null;
  const max = players[0].runs;

  return (
    <section className="panel" aria-labelledby="top-players-title">
      <div className="panel-head">
        <div>
          <h2 id="top-players-title">Flest runs</h2>
          <p className="muted small">Spelare som syns oftast i topp {rankings.length}</p>
        </div>
      </div>
      <ol className="top-players">
        {players.map((p, i) => (
          <li key={p.id}>
            <span className="tp-rank">{i + 1}</span>
            <Link className="tp-player" to={characterPath(p.region, p.realm, p.name)}>
              <RoleIcon role={p.role} />
              <span className="tp-name" style={{ color: classTextColor(p.classSlug) }}>{p.name}</span>
              <span className="tp-meta muted">{p.spec} · {p.realmName}</span>
            </Link>
            <span className="tp-runs">
              <span className="tp-bar" style={{ width: `${(p.runs / max) * 100}%` }} aria-hidden />
              <span className="tp-count">{p.runs} {p.runs === 1 ? 'run' : 'runs'}</span>
              <span className="tp-best muted">bäst +{p.bestLevel}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
