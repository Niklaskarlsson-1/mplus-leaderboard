import type { Region, Season } from './types.ts';

/**
 * När säsongen börjar i regionen, i millisekunder. Raider.IO listar säsonger
 * långt innan de börjar, och startdatumet kan saknas.
 */
function startTime(season: Season, region: Region): number {
  const { starts } = season;
  // Världslistan får innehåll så fort den första regionen har öppnat.
  const dates = region === 'world' ? Object.values(starts) : [starts[region]];
  const times = dates.filter((d) => d != null).map((d) => Date.parse(d));
  return times.length > 0 ? Math.min(...times) : Infinity;
}

/** Riktiga säsonger som har börjat i regionen, med den senaste först. */
export function startedSeasons(seasons: Season[], region: Region, now = Date.now()): Season[] {
  return seasons
    // Specialvarianter som "Break the Meta" räknas inte.
    .filter((s) => s.is_main_season && startTime(s, region) <= now)
    .sort((a, b) => startTime(b, region) - startTime(a, region));
}
