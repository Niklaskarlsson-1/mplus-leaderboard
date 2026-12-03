import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { characterPath } from '../lib/api.ts';
import type { Region } from '../lib/types.ts';
import { parseCharacterQuery, REGIONS } from '../lib/wow.ts';

const SEARCH_REGIONS = REGIONS.filter((r) => r.value !== 'world');

/** Sökruta för att slå upp vilken karaktär som helst, t.ex. "Rooiben-Sylvanas". */
export function CharacterSearch({ defaultRegion }: { defaultRegion: Region }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<Region>(defaultRegion === 'world' ? 'eu' : defaultRegion);
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = parseCharacterQuery(query);
    if (!parsed) {
      setError('Skriv namn och realm med bindestreck, t.ex. Rooiben-Sylvanas.');
      return;
    }
    navigate(characterPath(region, parsed.realm, parsed.name));
  }

  return (
    <form className="char-search" role="search" aria-label="Sök karaktär" onSubmit={submit} noValidate>
      <div className="char-search-row">
        <select aria-label="Region för sökningen" value={region} onChange={(e) => setRegion(e.target.value as Region)}>
          {SEARCH_REGIONS.map((r) => (
            <option key={r.value} value={r.value}>{r.value.toUpperCase()}</option>
          ))}
        </select>
        <input
          type="search"
          aria-label="Karaktär"
          placeholder="Namn-Realm"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'char-search-error' : undefined}
          autoComplete="off"
          spellCheck={false}
        />
        <button type="submit">Sök</button>
      </div>
      {error && (
        <p id="char-search-error" className="char-search-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
