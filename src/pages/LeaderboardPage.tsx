import { useSearchParams } from 'react-router-dom';
import { Filters } from '../components/Filters.tsx';
import { ErrorBox, Loading, Shell } from '../components/Layout.tsx';
import { RunsTable } from '../components/RunsTable.tsx';
import { SpecChart } from '../components/SpecChart.tsx';
import { TopPlayers } from '../components/TopPlayers.tsx';
import { fetchStaticData, fetchTopRuns } from '../lib/api.ts';
import { startedSeasons } from '../lib/season.ts';
import type { Ranking, Region, Season } from '../lib/types.ts';
import { useAsync } from '../lib/useAsync.ts';
import { useTitle } from '../lib/useTitle.ts';
import { REGIONS } from '../lib/wow.ts';

export function LeaderboardPage() {
  const staticData = useAsync(fetchStaticData, []);
  const [params] = useSearchParams();
  const regionParam = params.get('region');
  const region: Region = isRegion(regionParam) ? regionParam : 'world';

  if (staticData.status !== 'success') {
    return (
      <Shell region={region}>
        <h1>Topp 100 i alla dungeons</h1>
        {staticData.status === 'loading' ? (
          <Loading text="Hämtar säsonger…" />
        ) : (
          <ErrorBox message={`Kunde inte hämta data: ${staticData.error}`} />
        )}
      </Shell>
    );
  }

  const seasons = startedSeasons(staticData.data.seasons, region);
  if (seasons.length === 0) return <Shell><ErrorBox message="Ingen säsong har börjat än." /></Shell>;

  return <Leaderboard seasons={seasons} region={region} />;
}

function isRegion(value: string | null): value is Region {
  return REGIONS.some((r) => r.value === value);
}

function Leaderboard({ seasons, region }: { seasons: Season[]; region: Region }) {
  // Filtren ligger i URL:en (?season=…&region=…&dungeon=…), så de finns kvar
  // när man går tillbaka från en karaktär och kan delas som länk.
  const [params, setParams] = useSearchParams();
  const season = seasons.find((s) => s.slug === params.get('season')) ?? seasons[0];
  const dungeonParam = params.get('dungeon') ?? 'all';
  const dungeon = season.dungeons.some((d) => d.slug === dungeonParam) ? dungeonParam : 'all';

  const update = (changes: Record<string, string>) => {
    const next = { season: season.slug, region, dungeon, ...changes };
    setParams(next, { replace: true });
  };

  const runs = useAsync(
    () => fetchTopRuns({ season: season.slug, region, dungeon }),
    [season.slug, region, dungeon]
  );

  const title = `Topp 100 i ${season.dungeons.find((d) => d.slug === dungeon)?.name ?? 'alla dungeons'}`;
  useTitle(title);
  const regionLabel = region === 'world' ? 'hela världen' : REGIONS.find((r) => r.value === region)?.label;

  return (
    <Shell region={region}>
      <h1>{title}</h1>
      <p className="lead">
        {season.name}, {regionLabel}.
        {runs.status === 'success' && <Summary rankings={runs.data} showDungeon={dungeon === 'all'} />}
      </p>

      <Filters
        seasons={seasons}
        season={season}
        region={region}
        dungeon={dungeon}
        // dungeons skiljer sig mellan säsonger, så dungeon nollställs
        onSeason={(slug) => update({ season: slug, dungeon: 'all' })}
        onRegion={(r) => update({ region: r })}
        onDungeon={(d) => update({ dungeon: d })}
      />

      {runs.status === 'loading' && <Loading text="Hämtar topp 100…" />}
      {runs.status === 'error' && <ErrorBox message={`Kunde inte hämta data: ${runs.error}`} />}
      {runs.status === 'success' && (
        <>
          <RunsTable key={`${season.slug}-${region}-${dungeon}`} rankings={runs.data} />
          <div className="columns">
            <SpecChart rankings={runs.data} />
            <TopPlayers rankings={runs.data} />
          </div>
        </>
      )}
    </Shell>
  );
}

/** En mening om listan, t.ex. "Högsta nyckeln är +25. Vanligast är Murder Row, 57 av 100 runs." */
function Summary({ rankings, showDungeon }: { rankings: Ranking[]; showDungeon: boolean }) {
  if (rankings.length === 0) return null;
  const highestKey = Math.max(...rankings.map((r) => r.run.mythic_level));
  const timed = rankings.filter((r) => r.run.num_chests > 0).length;
  const [name, count] = mostCommonDungeon(rankings);

  return (
    <>
      {' '}Högsta nyckeln är <strong>+{highestKey}</strong>.{' '}
      {showDungeon ? (
        <>Vanligast är <strong>{name}</strong>, {count} av {rankings.length} runs.</>
      ) : (
        <><strong>{timed} av {rankings.length}</strong> klarades inom tidsgränsen.</>
      )}
    </>
  );
}

function mostCommonDungeon(rankings: Ranking[]): [name: string, count: number] {
  const counts = new Map<string, number>();
  for (const { run } of rankings) counts.set(run.dungeon.name, (counts.get(run.dungeon.name) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0];
}
