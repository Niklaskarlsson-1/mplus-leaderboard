import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { makeRanking, makeSeason, makeStaticData, mockFetch } from '../test/fixtures.ts';
import { LeaderboardPage } from './LeaderboardPage.tsx';

/** Visar aktuell URL så att testerna kan kontrollera att filtren hamnar där. */
function LocationProbe() {
  const location = useLocation();
  return <span data-testid="location">{location.pathname + location.search}</span>;
}

function renderPage(url = '/') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/" element={<LeaderboardPage />} />
      </Routes>
      <LocationProbe />
    </MemoryRouter>
  );
}

function mockApi(runsStatus = 200, staticData = makeStaticData()) {
  const fetch = vi.fn(
    mockFetch({
      'static-data': () => ({ body: staticData }),
      'mythic-plus/runs': () =>
        runsStatus === 200
          ? { body: { rankings: [makeRanking({ level: 25, score: 561.3, dungeon: 'Den of Nalorakk' })] } }
          : { status: runsStatus },
    })
  );
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

const runUrls = (fetch: ReturnType<typeof mockApi>) =>
  fetch.mock.calls.map(([u]) => new URL(String(u))).filter((u) => u.pathname.endsWith('/runs'));

describe('LeaderboardPage', () => {
  it('visar laddning och sedan topplistan', async () => {
    mockApi();
    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent('Hämtar säsonger');
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.getByText(/Testsäsong, hela världen/)).toBeInTheDocument();
    expect(screen.getAllByText('+25').length).toBeGreaterThan(0);
  });

  it('sammanfattar listan i en mening', async () => {
    mockApi();
    renderPage();

    // Mocken ger samma svar för alla fem sidor, alltså fem runs.
    await screen.findByRole('table');
    expect(screen.getByText(/Testsäsong, hela världen/)).toHaveTextContent(
      'Högsta nyckeln är +25. Vanligast är Den of Nalorakk, 5 av 5 runs.'
    );
  });

  it('visar bara riktiga säsonger i säsongsväljaren', async () => {
    mockApi();
    renderPage();

    const select = await screen.findByLabelText('Säsong');
    expect(select.querySelectorAll('option')).toHaveLength(1);
  });

  it('väljer den pågående säsongen när nästa redan finns i listan', async () => {
    const upcoming = makeSeason({ slug: 'season-next', name: 'Nästa säsong', starts: { us: '2999-01-01T00:00:00Z' } });
    const fetch = mockApi(200, { seasons: [upcoming, ...makeStaticData().seasons] });
    renderPage('/?season=season-next');

    expect(await screen.findByText(/Testsäsong, hela världen/)).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Nästa säsong' })).not.toBeInTheDocument();
    expect(runUrls(fetch)[0].searchParams.get('season')).toBe('season-test');
  });

  it('säger till när ingen säsong har börjat', async () => {
    mockApi(200, { seasons: [makeSeason({ starts: {} })] });
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('Ingen säsong har börjat än');
  });

  it('läser filtren från URL:en', async () => {
    const fetch = mockApi();
    renderPage('/?region=eu&dungeon=murder-row');

    expect(await screen.findByText(/Testsäsong, Europa/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Topp 100 i Murder Row' })).toBeInTheDocument();
    expect(document.title).toBe('Topp 100 i Murder Row | Mythic+ topplista');
    const url = runUrls(fetch)[0];
    expect(url.searchParams.get('region')).toBe('eu');
    expect(url.searchParams.get('dungeon')).toBe('murder-row');
  });

  it('ignorerar ogiltiga värden i URL:en', async () => {
    const fetch = mockApi();
    renderPage('/?region=mars&dungeon=finns-inte');

    await screen.findByRole('table');
    const url = runUrls(fetch)[0];
    expect(url.searchParams.get('region')).toBe('world');
    expect(url.searchParams.get('dungeon')).toBe('all');
  });

  it('sparar valt filter i URL:en och hämtar ny data', async () => {
    const fetch = mockApi();
    renderPage();
    await screen.findByRole('table');

    await userEvent.click(screen.getByRole('radio', { name: 'EU' }));

    expect(screen.getByTestId('location')).toHaveTextContent('region=eu');
    expect(await screen.findByText(/Testsäsong, Europa/)).toBeInTheDocument();
    expect(runUrls(fetch).some((u) => u.searchParams.get('region') === 'eu')).toBe(true);
  });

  it('visar sökrutan och spelarna med flest runs', async () => {
    mockApi();
    renderPage();

    const panel = (await screen.findByRole('heading', { name: 'Flest runs' })).closest('section')!;
    // Varje sida i mocken har nya spelare med en run var; listan visar högst åtta.
    expect(panel.querySelectorAll('li')).toHaveLength(8);
    expect(panel).toHaveTextContent('1 run');
    expect(panel).not.toHaveTextContent('1 runs');
    expect(screen.getByRole('search', { name: 'Sök karaktär' })).toBeInTheDocument();
  });

  it('visar ett felmeddelande när Raider.IO inte svarar', async () => {
    mockApi(500);
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Kunde inte hämta data: Raider.IO svarade 500'
    );
  });
});
