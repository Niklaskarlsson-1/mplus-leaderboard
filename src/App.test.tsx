import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import App from './App.tsx';

afterEach(() => {
  window.location.hash = '';
});

it('visar en felsida med länk till topplistan när adressen är fel', () => {
  window.location.hash = '#/finns-inte';
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {}); // finns inte i jsdom
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: 'Sidan finns inte' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'topplistan' })).toHaveAttribute('href', '#/');
  expect(document.title).toBe('Sidan finns inte | Mythic+ topplista');
});
