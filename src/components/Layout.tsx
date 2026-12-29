import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Region } from '../lib/types.ts';
import { CharacterSearch } from './CharacterSearch.tsx';

export function Shell({ children, region = 'world' }: { children: ReactNode; region?: Region }) {
  return (
    <div className="shell">
      <header className="site-head">
        <Link to="/" className="brand">Mythic+ topplista</Link>
        <CharacterSearch defaultRegion={region} />
      </header>
      <main>{children}</main>
      <footer className="footer">
        Data från <a href="https://raider.io" target="_blank" rel="noreferrer">Raider.IO</a>, föremål
        via <a href="https://www.wowhead.com" target="_blank" rel="noreferrer">Wowhead</a>.
        Fanprojekt, inte anslutet till Blizzard Entertainment.
      </footer>
    </div>
  );
}

/** Tar lika mycket plats som innehållet som är på väg, så att sidan inte hoppar. */
export function Loading({ text }: { text: string }) {
  return (
    <div className="loading" role="status">{text}</div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="error-box" role="alert">
      {message}
    </div>
  );
}
