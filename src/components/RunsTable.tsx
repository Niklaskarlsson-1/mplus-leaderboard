import { useState } from 'react';
import { Link } from 'react-router-dom';
import { characterPath, PAGE_SIZE } from '../lib/api.ts';
import type { Ranking, RosterMember } from '../lib/types.ts';
import { classTextColor, formatDate, formatDuration, ROLE_ORDER, UPGRADE_THRESHOLDS } from '../lib/wow.ts';
import { RoleIcon } from './RoleIcon.tsx';

function sortRoster(roster: RosterMember[]): RosterMember[] {
  return [...roster].sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));
}

function Member({ m }: { m: RosterMember }) {
  const c = m.character;
  return (
    <Link
      className="member"
      to={characterPath(c.region.slug, c.realm.slug, c.name)}
      title={`${c.name} – ${c.spec.name} ${c.class.name} (${c.realm.name}-${c.region.short_name})`}
    >
      <RoleIcon role={m.role} />
      <span className="member-name" style={{ color: classTextColor(c.class.slug) }}>{c.name}</span>
    </Link>
  );
}

/**
 * Stapel som visar hur stor del av tidsgränsen gruppen använde.
 * Strecken markerar hur snabbt man måste vara för +3 och +2.
 */
export function TimerBar({ clearMs, timerMs }: { clearMs: number; timerMs: number }) {
  const used = clearMs / timerMs;
  const pct = Math.round(used * 100);
  return (
    <span
      className={`timer-bar${used > 1 ? ' over' : ''}`}
      role="img"
      aria-label={`${pct} % av tidsgränsen`}
      title={`${pct} % av tidsgränsen`}
    >
      <span className="timer-fill" style={{ width: `${Math.min(used, 1) * 100}%` }} />
      {UPGRADE_THRESHOLDS.map((t) => (
        <span key={t.chests} className="timer-mark" style={{ left: `${t.share * 100}%` }} />
      ))}
    </span>
  );
}

export function RunsTable({ rankings }: { rankings: Ranking[] }) {
  const [visible, setVisible] = useState(PAGE_SIZE);

  if (rankings.length === 0) {
    return <p className="empty">Inga runs hittades för det här filtret.</p>;
  }

  const rows = rankings.slice(0, visible);

  return (
    <section aria-label="Bästa runs">
      {/* I mobil visas varje rad som ett litet block, se .runs i styles.css. Rollerna behövs
          eftersom display: grid annars kan ta bort tabellens betydelse för skärmläsare. */}
      <table className="runs" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader">Plats</th>
            <th role="columnheader">Nyckel</th>
            <th role="columnheader">Dungeon</th>
            <th role="columnheader">Tid</th>
            <th role="columnheader">Grupp</th>
            <th role="columnheader" className="num">Poäng</th>
            <th role="columnheader" className="num">Datum</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(({ rank, score, run }) => {
            const timed = run.num_chests > 0;
            return (
              <tr key={run.keystone_run_id} role="row">
                <td role="cell" className="rank">{rank}</td>
                <td role="cell" className="key">
                  +{run.mythic_level}
                  {timed && (
                    <span className="chests" role="img" aria-label={`uppgraderad ${run.num_chests} steg`}>
                      {'★'.repeat(run.num_chests)}
                    </span>
                  )}
                </td>
                <td role="cell" className="dungeon">{run.dungeon.name}</td>
                <td role="cell" className="time">
                  <span>{formatDuration(run.clear_time_ms)}</span>
                  <span className={timed ? 'in-time' : 'over-time'}>
                    {formatDuration(Math.abs(run.time_remaining_ms))} {timed ? 'kvar' : 'över'}
                  </span>
                  <TimerBar clearMs={run.clear_time_ms} timerMs={run.keystone_time_ms} />
                </td>
                <td role="cell" className="roster">
                  <div>
                    {sortRoster(run.roster).map((m) => (
                      <Member key={m.character.id} m={m} />
                    ))}
                  </div>
                </td>
                <td role="cell" className="num score">{score.toFixed(1)}</td>
                <td role="cell" className="num date">{formatDate(run.completed_at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="more">
        {visible < rankings.length && (
          <button type="button" className="button" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Visa fler
          </button>
        )}
        <span className="muted">Visar {rows.length} av {rankings.length}</span>
      </p>
    </section>
  );
}
