// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { makeMember, makeRanking } from '../test/fixtures.ts';
import { countSpecs, topPlayers } from './stats.ts';

const frostMage = () => makeMember({ role: 'dps', classSlug: 'mage', className: 'Mage', spec: 'Frost' });
const arcaneMage = () => makeMember({ role: 'dps', classSlug: 'mage', className: 'Mage', spec: 'Arcane' });
const holyPala = () =>
  makeMember({ role: 'healer', classSlug: 'paladin', className: 'Paladin', spec: 'Holy' });

describe('countSpecs', () => {
  it('räknar bara spelare med vald roll', () => {
    const rankings = [makeRanking({ roster: [frostMage(), holyPala()] })];

    const healers = countSpecs(rankings, 'healer');

    expect(healers).toHaveLength(1);
    expect(healers[0]).toMatchObject({ spec: 'Holy', className: 'Paladin', runs: 1 });
  });

  it('räknar två av samma spec i en grupp som en run', () => {
    const rankings = [makeRanking({ roster: [frostMage(), frostMage(), frostMage()] })];

    expect(countSpecs(rankings, 'dps')[0].runs).toBe(1);
  });

  it('räknar samma spec över flera runs', () => {
    const rankings = [
      makeRanking({ roster: [frostMage()] }),
      makeRanking({ roster: [frostMage()] }),
      makeRanking({ roster: [arcaneMage()] }),
    ];

    const stats = countSpecs(rankings, 'dps');

    expect(stats.map((s) => [s.spec, s.runs])).toEqual([
      ['Frost', 2],
      ['Arcane', 1],
    ]);
  });

  it('sorterar alfabetiskt när antalet är lika', () => {
    const rankings = [makeRanking({ roster: [frostMage(), arcaneMage()] })];

    expect(countSpecs(rankings, 'dps').map((s) => s.spec)).toEqual(['Arcane', 'Frost']);
  });

  it('skiljer på specs med samma namn i olika klasser', () => {
    const holyPriest = makeMember({ role: 'healer', classSlug: 'priest', className: 'Priest', spec: 'Holy' });
    const rankings = [makeRanking({ roster: [holyPala(), holyPriest] })];

    expect(countSpecs(rankings, 'healer')).toHaveLength(2);
  });

  it('ger en tom lista när det inte finns några runs', () => {
    expect(countSpecs([], 'tank')).toEqual([]);
  });
});

describe('topPlayers', () => {
  it('sorterar efter antal runs och sedan högsta nyckel', () => {
    const anna = makeMember({ name: 'Anna' });
    const bo = makeMember({ name: 'Bo' });
    const cia = makeMember({ name: 'Cia' });
    const rankings = [
      makeRanking({ level: 20, roster: [anna, bo] }),
      makeRanking({ level: 22, roster: [anna, cia] }),
      makeRanking({ level: 18, roster: [bo] }),
    ];

    const players = topPlayers(rankings);
    expect(players.map((p) => [p.name, p.runs, p.bestLevel])).toEqual([
      ['Anna', 2, 22],
      ['Bo', 2, 20],
      ['Cia', 1, 22],
    ]);
  });

  it('tar spec och roll från spelarens första run och begränsar listan', () => {
    const rankings = [makeRanking({ roster: [holyPala(), frostMage(), arcaneMage()] })];
    const players = topPlayers(rankings, 2);
    expect(players).toHaveLength(2);
    expect(players[0]).toMatchObject({ spec: 'Holy', role: 'healer', realm: 'sylvanas', region: 'eu' });
  });
});
