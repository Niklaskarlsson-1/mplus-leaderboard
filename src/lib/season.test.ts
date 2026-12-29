// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { makeSeason } from '../test/fixtures.ts';
import { startedSeasons } from './season.ts';

// Samma ordning och datum som Raider.IO svarade med i december 2026.
const s3 = makeSeason({
  slug: 's3',
  starts: { us: '2027-02-23T15:00:00Z', eu: '2027-02-24T04:00:00Z', kr: '2027-02-24T23:00:00Z', tw: '2027-02-24T23:00:00Z' },
});
const s2 = makeSeason({
  slug: 's2',
  starts: { us: '2026-08-18T15:00:00Z', eu: '2026-08-19T04:00:00Z', kr: '2026-08-19T23:00:00Z', tw: '2026-08-19T23:00:00Z' },
});
const s1 = makeSeason({
  slug: 's1',
  starts: { us: '2026-03-24T15:00:00Z', eu: '2026-03-25T04:00:00Z', kr: '2026-03-25T23:00:00Z', tw: '2026-03-25T23:00:00Z' },
});

const slugs = (...args: Parameters<typeof startedSeasons>) => startedSeasons(...args).map((s) => s.slug);
const at = (iso: string) => Date.parse(iso);

describe('startedSeasons', () => {
  it('hoppar över säsonger som inte har börjat', () => {
    expect(slugs([s3, s2, s1], 'world', at('2026-12-25T12:00:00Z'))).toEqual(['s2', 's1']);
  });

  it('följer regionens eget startdatum', () => {
    const usHasStarted = at('2027-02-23T20:00:00Z');
    expect(slugs([s3, s2], 'us', usHasStarted)[0]).toBe('s3');
    expect(slugs([s3, s2], 'world', usHasStarted)[0]).toBe('s3');
    expect(slugs([s3, s2], 'eu', usHasStarted)[0]).toBe('s2');
  });

  it('sorterar senaste säsongen först oavsett ordningen i svaret', () => {
    expect(slugs([s1, s3, s2], 'eu', at('2027-03-01T00:00:00Z'))).toEqual(['s3', 's2', 's1']);
  });

  it('räknar inte specialsäsonger eller säsonger utan startdatum', () => {
    const special = makeSeason({ slug: 'special', is_main_season: false });
    const unknown = makeSeason({ slug: 'unknown', starts: { us: null, eu: null, kr: null, tw: null } });
    expect(slugs([unknown, special, s2], 'world', at('2026-12-25T12:00:00Z'))).toEqual(['s2']);
  });
});
