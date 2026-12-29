// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { CLASS_COLORS, classColor, classSlug, classTextColor, formatDuration, parseCharacterQuery, qualityColor, realmSlug, titleFromSlug } from './wow.ts';

describe('formatDuration', () => {
  it('visar minuter och sekunder', () => {
    expect(formatDuration(1_851_441)).toBe('30:51');
  });

  it('fyller ut sekunder med en nolla', () => {
    expect(formatDuration(65_000)).toBe('1:05');
  });

  it('klarar noll', () => {
    expect(formatDuration(0)).toBe('0:00');
  });

  it('avrundar nedåt till hela sekunder', () => {
    expect(formatDuration(59_999)).toBe('0:59');
  });
});

describe('classSlug', () => {
  it('gör om klassnamn till slug', () => {
    expect(classSlug('Paladin')).toBe('paladin');
    expect(classSlug('Death Knight')).toBe('death-knight');
    expect(classSlug('Demon Hunter')).toBe('demon-hunter');
  });
});

const BACKGROUND = '#17181b'; // --bg i styles.css

/** Kontrast enligt WCAG 2.1. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('classTextColor', () => {
  it.each(Object.keys(CLASS_COLORS))('%s är läsbar på bakgrunden', (slug) => {
    expect(contrast(classTextColor(slug), BACKGROUND)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('classColor', () => {
  it('ger Blizzards klassfärg', () => {
    expect(classColor('paladin')).toBe('#F48CBA');
    expect(classColor(classSlug('Death Knight'))).toBe('#C41E3A');
  });

  it('har en neutral reservfärg för okända klasser', () => {
    expect(classColor('ny-klass')).toBe('#9aa3b8');
  });
});

describe('qualityColor', () => {
  it.each([0, 1, 2, 3, 4, 5, 6, 7])('kvalitet %i är läsbar på bakgrunden', (quality) => {
    expect(contrast(qualityColor(quality), BACKGROUND)).toBeGreaterThanOrEqual(4.5);
  });

  it('ger vitt för okänd kvalitet', () => {
    expect(qualityColor(99)).toBe('#ffffff');
  });
});

describe('titleFromSlug', () => {
  it('gör om en slug till en rubrik', () => {
    expect(titleFromSlug('the-venomous-abyss')).toBe('The Venomous Abyss');
  });

  it('behåller småord med liten bokstav inuti namnet', () => {
    expect(titleFromSlug('den-of-the-dragon')).toBe('Den of the Dragon');
  });
});

describe('karaktärssök', () => {
  it('skriver realms som Raider.IO gör', () => {
    expect(realmSlug('Tarren Mill')).toBe('tarren-mill');
    expect(realmSlug("Kel'Thuzad")).toBe('kelthuzad');
    expect(realmSlug('  Sylvanas ')).toBe('sylvanas');
  });

  it('delar upp "Namn-Realm" vid första bindestrecket', () => {
    expect(parseCharacterQuery('Rooiben-Sylvanas')).toEqual({ name: 'Rooiben', realm: 'sylvanas' });
    expect(parseCharacterQuery('Andymeow-Tarren Mill')).toEqual({ name: 'Andymeow', realm: 'tarren-mill' });
    expect(parseCharacterQuery('Kush-Azjol-Nerub')).toEqual({ name: 'Kush', realm: 'azjol-nerub' });
  });

  it('avvisar sökningar utan namn eller realm', () => {
    expect(parseCharacterQuery('Rooiben')).toBeNull();
    expect(parseCharacterQuery('-Sylvanas')).toBeNull();
    expect(parseCharacterQuery('Rooiben-')).toBeNull();
    expect(parseCharacterQuery('Två ord-Sylvanas')).toBeNull();
  });
});
