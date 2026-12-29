import { useId, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Gear } from '../components/Gear.tsx';
import { ErrorBox, Loading, Shell } from '../components/Layout.tsx';
import { RoleIcon } from '../components/RoleIcon.tsx';
import { fetchCharacter, renderUrl } from '../lib/api.ts';
import type { BestRun, CharacterProfile, RaidProgress, Role } from '../lib/types.ts';
import { useAsync } from '../lib/useAsync.ts';
import { useTitle } from '../lib/useTitle.ts';
import {
  classSlug,
  classTextColor,
  formatDate,
  formatDuration,
  formatNumber,
  ROLE_LABELS,
  ROLE_ORDER,
  titleFromSlug,
} from '../lib/wow.ts';

export function CharacterPage() {
  const { region = '', realm = '', name = '' } = useParams();
  useTitle(name);
  const profile = useAsync(() => fetchCharacter(region, realm, name), [region, realm, name]);

  return (
    <Shell>
      <BackLink />
      {profile.status === 'loading' && <Loading text={`Hämtar ${name}…`} />}
      {profile.status === 'error' && <ErrorBox message={profile.error} />}
      {profile.status === 'success' && <Character c={profile.data} />}
    </Shell>
  );
}

function BackLink() {
  const navigate = useNavigate();
  // Gå tillbaka i historiken om möjligt, så att topplistans filter finns kvar.
  const hasHistory = window.history.state?.idx > 0;
  return (
    <Link
      to="/"
      className="back-link"
      onClick={(e) => {
        if (hasHistory) {
          e.preventDefault();
          navigate(-1);
        }
      }}
    >
      Tillbaka till topplistan
    </Link>
  );
}

const ROLE_FROM_API: Record<CharacterProfile['active_spec_role'], Role> = {
  TANK: 'tank',
  HEALING: 'healer',
  DPS: 'dps',
};

function Character({ c }: { c: CharacterProfile }) {
  const season = c.mythic_plus_scores_by_season[0];
  const render = renderUrl(c.thumbnail_url);

  return (
    <>
      <header className="char-head">
        <div>
          <h1 style={{ color: classTextColor(classSlug(c.class)) }}>{c.name}</h1>
          <p className="lead">
            <RoleIcon role={ROLE_FROM_API[c.active_spec_role]} /> {c.race} {c.active_spec_name} {c.class}
            <br />
            {c.guild && <>&lt;{c.guild.name}&gt; </>}{c.realm}, {c.region.toUpperCase()}
          </p>
          <dl className="facts">
            <Fact label="Mythic+ poäng" value={season ? season.scores.all.toFixed(1) : '–'} color={season?.segments.all.color} />
            <Fact label="Världsrank" value={rankText(c.mythic_plus_ranks.overall.world)} />
            <Fact label="Item level" value={String(c.gear.item_level_equipped)} />
            <Fact label="Achievements" value={formatNumber(c.achievement_points)} />
          </dl>
          <div className="char-actions">
            <a className="button" href={c.profile_url} target="_blank" rel="noreferrer">Öppna på Raider.IO</a>
            {c.talentLoadout?.loadout_text && <CopyTalents text={c.talentLoadout.loadout_text} />}
          </div>
        </div>
        {render && <CharacterRender src={render} />}
      </header>

      <div className="columns">
        <Gear items={c.gear.items} />
        <div>
          {season && <Scores c={c} />}
          <Raids raids={c.raid_progression} />
        </div>
      </div>

      <CharacterRuns title="Bästa runs per dungeon" runs={bestFirst(c.mythic_plus_best_runs)} />
      <CharacterRuns title="Senaste runs" runs={c.mythic_plus_recent_runs} />

      <p className="muted">
        Senast uppdaterad av Raider.IO {new Date(c.last_crawled_at).toLocaleString('sv-SE')}
      </p>
    </>
  );
}

/** Helkroppsbilden finns inte för alla karaktärer, så den döljs om den inte laddar. */
function CharacterRender({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  // Lazy: i mobil är bilden dold med CSS, och då hämtas den inte alls.
  return <div className="char-render"><img src={src} alt="" loading="lazy" onError={() => setFailed(true)} /></div>;
}

function Fact({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd style={color ? { color } : undefined}>{value}</dd>
    </div>
  );
}

function rankText(rank: number): string {
  return rank > 0 ? `#${formatNumber(rank)}` : '–';
}

function CopyTalents({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      title="Klistra in i spelets talent-fönster under Import"
    >
      {copied ? 'Kopierat' : 'Kopiera talanger'}
    </button>
  );
}

function Scores({ c }: { c: CharacterProfile }) {
  const { segments } = c.mythic_plus_scores_by_season[0];
  const played = ROLE_ORDER.filter((r) => segments[r].score > 0);
  const ranks = [
    { label: 'Alla klasser', rank: c.mythic_plus_ranks.overall },
    { label: c.class, rank: c.mythic_plus_ranks.class },
  ].filter(({ rank }) => rank?.world > 0);

  return (
    <section aria-labelledby="scores-title">
      <h2 id="scores-title">Mythic+ poäng</h2>
      <ul className="role-scores">
        {played.map((r) => (
          <li key={r}>
            <span><RoleIcon role={r} /> {ROLE_LABELS[r]}</span>
            <strong className="role-score" style={{ color: segments[r].color }}>{segments[r].score.toFixed(1)}</strong>
          </li>
        ))}
      </ul>
      {ranks.length > 0 && (
        <table className="plain">
          <thead>
            <tr>
              <th>Plats bland</th>
              <th className="num">Världen</th>
              <th className="num">Region</th>
              <th className="num">Realm</th>
            </tr>
          </thead>
          <tbody>
            {ranks.map(({ label, rank }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td className="num">{rankText(rank.world)}</td>
                <td className="num">{rankText(rank.region)}</td>
                <td className="num">{rankText(rank.realm)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function Raids({ raids }: { raids: Record<string, RaidProgress> }) {
  // "tier-…" är sammanslagningar som Raider.IO gör; visa bara riktiga raids.
  const entries = Object.entries(raids).filter(([slug, r]) => !slug.startsWith('tier-') && r.summary);
  if (entries.length === 0) return null;

  return (
    <section aria-labelledby="raids-title">
      <h2 id="raids-title">Raid</h2>
      <ul className="raids">
        {entries.map(([slug, r]) => (
          <li key={slug}>
            <span>{titleFromSlug(slug)}</span>
            <strong>{r.summary}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

function bestFirst(runs: BestRun[]): BestRun[] {
  return [...runs].sort((a, b) => b.mythic_level - a.mythic_level || b.score - a.score);
}

function CharacterRuns({ title, runs }: { title: string; runs: BestRun[] }) {
  const id = useId();
  if (runs.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <table className="plain char-runs">
        <thead>
          <tr>
            <th>Nyckel</th>
            <th>Dungeon</th>
            <th>Tid</th>
            <th className="wide">Tidsgräns</th>
            <th className="wide">Spec</th>
            <th className="num">Poäng</th>
            <th className="num wide">Datum</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r) => {
            const timed = r.num_keystone_upgrades > 0;
            return (
              <tr key={r.keystone_run_id}>
                <td className="key">
                  +{r.mythic_level}
                  {timed && (
                    <span className="chests" role="img" aria-label={`uppgraderad ${r.num_keystone_upgrades} steg`}>
                      {'★'.repeat(r.num_keystone_upgrades)}
                    </span>
                  )}
                </td>
                <td><a href={r.url} target="_blank" rel="noreferrer">{r.dungeon}</a></td>
                <td className={timed ? 'in-time' : 'over-time'}>
                  {formatDuration(r.clear_time_ms)}
                  {!timed && <span className="sr-only"> över tidsgränsen</span>}
                </td>
                <td className="wide muted">{formatDuration(r.par_time_ms)}</td>
                <td className="wide muted">{r.spec?.name ?? '–'}</td>
                <td className="num score">{r.score.toFixed(1)}</td>
                <td className="num wide muted">{formatDate(r.completed_at)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
