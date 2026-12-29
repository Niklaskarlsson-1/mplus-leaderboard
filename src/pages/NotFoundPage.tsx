import { Link } from 'react-router-dom';
import { Shell } from '../components/Layout.tsx';
import { useTitle } from '../lib/useTitle.ts';

export function NotFoundPage() {
  useTitle('Sidan finns inte');
  return (
    <Shell>
      <h1>Sidan finns inte</h1>
      <p className="lead">Adressen är fel. Sök efter en karaktär ovan eller gå till <Link to="/">topplistan</Link>.</p>
    </Shell>
  );
}
