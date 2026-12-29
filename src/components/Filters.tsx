import type { Region, Season } from '../lib/types.ts';
import { REGIONS } from '../lib/wow.ts';
import { Choice } from './Choice.tsx';

interface Props {
  seasons: Season[];
  season: Season;
  region: Region;
  dungeon: string;
  onSeason: (slug: string) => void;
  onRegion: (region: Region) => void;
  onDungeon: (slug: string) => void;
}

const REGION_OPTIONS = REGIONS.map((r) => ({
  value: r.value,
  label: r.value === 'world' ? 'Världen' : r.value.toUpperCase(),
}));

export function Filters({ seasons, season, region, dungeon, onSeason, onRegion, onDungeon }: Props) {
  const dungeons = [
    { value: 'all', label: 'Alla' },
    ...season.dungeons.map((d) => ({ value: d.slug, label: d.name })),
  ];

  return (
    <section className="filters" aria-label="Filter">
      <label className="season">
        <span>Säsong</span>
        <select value={season.slug} onChange={(e) => onSeason(e.target.value)}>
          {seasons.map((s) => (
            <option key={s.slug} value={s.slug}>{s.name}</option>
          ))}
        </select>
      </label>
      <Choice legend="Region" options={REGION_OPTIONS} value={region} onChange={onRegion} />
      <Choice legend="Dungeon" options={dungeons} value={dungeon} onChange={onDungeon} />
    </section>
  );
}
