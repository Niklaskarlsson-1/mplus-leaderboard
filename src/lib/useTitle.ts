import { useEffect } from 'react';

/** Sätter titeln i webbläsarfliken. */
export function useTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} | Mythic+ topplista`;
  }, [title]);
}
