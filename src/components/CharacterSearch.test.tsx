import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ROUTER_FUTURE } from '../lib/router.ts';
import type { Region } from '../lib/types.ts';
import { CharacterSearch } from './CharacterSearch.tsx';

function LocationProbe() {
  return <span data-testid="location">{useLocation().pathname}</span>;
}

function renderSearch(defaultRegion: Region = 'world') {
  render(
    <MemoryRouter future={ROUTER_FUTURE}>
      <Routes>
        <Route path="*" element={<CharacterSearch defaultRegion={defaultRegion} />} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>
  );
}

describe('CharacterSearch', () => {
  it('går till karaktärssidan med realm skriven som slug', async () => {
    renderSearch();
    await userEvent.type(screen.getByRole('searchbox', { name: 'Karaktär' }), 'Andymeow-Tarren Mill{Enter}');
    expect(screen.getByTestId('location')).toHaveTextContent('/character/eu/tarren-mill/Andymeow');
  });

  it('använder topplistans region och låter en annan väljas', async () => {
    renderSearch('us');
    const region = screen.getByRole('combobox', { name: 'Region för sökningen' });
    expect(region).toHaveValue('us');

    await userEvent.selectOptions(region, 'kr');
    await userEvent.type(screen.getByRole('searchbox'), 'Kush-Azshara');
    await userEvent.click(screen.getByRole('button', { name: 'Sök' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/character/kr/azshara/Kush');
  });

  it('förklarar formatet när realmen saknas', async () => {
    renderSearch();
    const input = screen.getByRole('searchbox');
    await userEvent.type(input, 'Rooiben{Enter}');

    expect(screen.getByRole('alert')).toHaveTextContent('t.ex. Rooiben-Sylvanas');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);

    await userEvent.type(input, '-');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
