import type { Region, Role } from './types.ts';

/** Blizzards officiella klassfärger, nycklade på Raider.IO:s klass-slug. */
export const CLASS_COLORS: Record<string, string> = {
  'death-knight': '#C41E3A',
  'demon-hunter': '#A330C9',
  druid: '#FF7C0A',
  evoker: '#33937F',
  hunter: '#AAD372',
  mage: '#3FC7EB',
  monk: '#00FF98',
  paladin: '#F48CBA',
  priest: '#FFFFFF',
  rogue: '#FFF468',
  shaman: '#0070DD',
  warlock: '#8788EE',
  warrior: '#C69B6D',
};

export function classColor(slug: string): string {
  return CLASS_COLORS[slug] ?? '#9aa3b8';
}

/** Ljusare varianter av de klassfärger som inte når kontrasten 4,5:1 som text på mörk botten. */
const CLASS_TEXT_COLORS: Record<string, string> = {
  'death-knight': '#F0576F',
  'demon-hunter': '#C56BE6',
  evoker: '#45B39B',
  shaman: '#4A9DF5',
};

/** Klassfärgen att använda för text. */
export function classTextColor(slug: string): string {
  return CLASS_TEXT_COLORS[slug] ?? classColor(slug);
}

export const REGIONS: { value: Region; label: string }[] = [
  { value: 'world', label: 'Hela världen' },
  { value: 'eu', label: 'Europa' },
  { value: 'us', label: 'Amerika' },
  { value: 'kr', label: 'Korea' },
  { value: 'tw', label: 'Taiwan' },
];

export const ROLE_ORDER: Role[] = ['tank', 'healer', 'dps'];

export const ROLE_LABELS: Record<Role, string> = {
  tank: 'Tank',
  healer: 'Healer',
  dps: 'DPS',
};

/** 1851441 ms -> "30:51" */
export function formatDuration(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('sv-SE', { day: 'numeric', month: 'short' });
}

/** "Death Knight" -> "death-knight", för att slå upp klassfärgen. */
export function classSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-');
}

/** Färger för föremålskvalitet, som i spelet. Blått och lila är ljusare här, så att texten går att läsa. */
export const QUALITY_COLORS: Record<number, string> = {
  0: '#9d9d9d', // poor
  1: '#ffffff', // common
  2: '#1eff00', // uncommon
  3: '#4a9df5', // rare
  4: '#c583f7', // epic
  5: '#ff8000', // legendary
  6: '#e6cc80', // artifact
  7: '#00ccff', // heirloom
};

export function qualityColor(quality: number): string {
  return QUALITY_COLORS[quality] ?? '#ffffff';
}

/** "the-venomous-abyss" -> "The Venomous Abyss" */
export function titleFromSlug(slug: string): string {
  return slug
    .split('-')
    .map((w, i) => (i > 0 && ['of', 'the', 'and'].includes(w) ? w : w[0].toUpperCase() + w.slice(1)))
    .join(' ');
}

export function formatNumber(n: number): string {
  return n.toLocaleString('sv-SE');
}

/** "Tarren Mill" -> "tarren-mill", "Kel'Thuzad" -> "kelthuzad", som Raider.IO skriver realms. */
export function realmSlug(realm: string): string {
  return realm
    .trim()
    .toLowerCase()
    .replace(/['’()]/g, '')
    .replace(/\s+/g, '-');
}

/**
 * Tolkar en sökning som "Rooiben-Sylvanas" eller "Andymeow-Tarren Mill".
 * Namnet kommer före det första bindestrecket, resten är realmen.
 */
export function parseCharacterQuery(input: string): { name: string; realm: string } | null {
  const i = input.indexOf('-');
  if (i < 0) return null;
  const name = input.slice(0, i).trim();
  const realm = realmSlug(input.slice(i + 1));
  if (!name || !realm || /\s/.test(name)) return null;
  return { name, realm };
}

/** Tid kvar som andel av tidsgränsen som krävs för +2 och +3. */
export const UPGRADE_THRESHOLDS = [
  { chests: 3, share: 0.6 },
  { chests: 2, share: 0.8 },
];
