import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeSeason } from '../test/fixtures.ts';
import { Filters } from './Filters.tsx';

function renderFilters(props: Partial<Parameters<typeof Filters>[0]> = {}) {
  const season = makeSeason();
  const handlers = { onSeason: vi.fn(), onRegion: vi.fn(), onDungeon: vi.fn() };
  render(
    <Filters seasons={[season]} season={season} region="world" dungeon="all" {...handlers} {...props} />
  );
  return handlers;
}

describe('Filters', () => {
  it('markerar vald region och dungeon', () => {
    renderFilters({ region: 'eu', dungeon: 'murder-row' });

    expect(screen.getByRole('radio', { name: 'EU' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Världen' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Murder Row' })).toBeChecked();
  });

  it('visar ett val per dungeon i säsongen plus "Alla"', () => {
    renderFilters();

    const dungeons = screen.getByRole('group', { name: 'Dungeon' });
    expect(within(dungeons).getAllByRole('radio')).toHaveLength(3);
  });

  it('anropar onRegion när man väljer en region', async () => {
    const { onRegion } = renderFilters();

    await userEvent.click(screen.getByRole('radio', { name: 'KR' }));

    expect(onRegion).toHaveBeenCalledWith('kr');
  });

  it('går att styra med piltangenterna', async () => {
    const { onRegion } = renderFilters();

    await userEvent.click(screen.getByRole('radio', { name: 'Världen' }));
    await userEvent.keyboard('{ArrowRight}');

    expect(onRegion).toHaveBeenCalledWith('eu');
  });

  it('anropar onDungeon med dungeonens slug', async () => {
    const { onDungeon } = renderFilters();

    await userEvent.click(screen.getByRole('radio', { name: 'Den of Nalorakk' }));

    expect(onDungeon).toHaveBeenCalledWith('den-of-nalorakk');
  });

  it('anropar onSeason när man byter säsong', async () => {
    const other = makeSeason({ slug: 'season-old', name: 'Gammal säsong' });
    const { onSeason } = renderFilters({ seasons: [makeSeason(), other] });

    await userEvent.selectOptions(screen.getByLabelText('Säsong'), 'season-old');

    expect(onSeason).toHaveBeenCalledWith('season-old');
  });
});
