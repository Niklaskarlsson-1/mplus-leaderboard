import { useMemo, useState } from 'react';
import { countSpecs } from '../lib/stats.ts';
import type { Ranking, Role } from '../lib/types.ts';
import { classColor, ROLE_LABELS, ROLE_ORDER } from '../lib/wow.ts';
import { Choice } from './Choice.tsx';

const MAX_ROWS = 10;
const ROLE_OPTIONS = ROLE_ORDER.map((r) => ({ value: r, label: ROLE_LABELS[r] }));

/** Hur stor andel av topplistans runs som har med varje spec. Staplarna har klassens färg. */
export function SpecChart({ rankings }: { rankings: Ranking[] }) {
  const [role, setRole] = useState<Role>('dps');
  const stats = useMemo(() => countSpecs(rankings, role), [rankings, role]);
  const total = rankings.length;
  const rest = stats.length - MAX_ROWS;

  if (total === 0) return null;

  return (
    <section aria-labelledby="specs-title">
      <h2 id="specs-title">Populäraste specs</h2>
      <p className="muted">Andel av topp {total} runs där specen finns med</p>
      <Choice legend="Roll" options={ROLE_OPTIONS} value={role} onChange={setRole} />
      <ol className="spec-bars">
        {stats.slice(0, MAX_ROWS).map((s) => {
          const pct = Math.round((s.runs / total) * 100);
          return (
            <li key={s.key}>
              <span>{s.spec} <span className="muted">{s.className}</span></span>
              <span className="spec-track" aria-hidden>
                <span style={{ width: `${pct}%`, background: classColor(s.classSlug) }} />
              </span>
              <span className="num">{pct} %</span>
            </li>
          );
        })}
      </ol>
      {rest > 0 && <p className="muted">+ {rest} specs till med färre runs</p>}
    </section>
  );
}
