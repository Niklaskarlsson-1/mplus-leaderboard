import { useEffect } from 'react';
import { iconUrl } from '../lib/api.ts';
import type { GearItem, GearSlot } from '../lib/types.ts';
import { qualityColor } from '../lib/wow.ts';
import { showTooltips } from '../lib/wowhead.ts';

// Samma ordning som i spelets karaktärsfönster.
const SLOTS: GearSlot[] = [
  'head', 'neck', 'shoulder', 'back', 'chest', 'wrist', 'hands', 'waist',
  'legs', 'feet', 'finger1', 'finger2', 'trinket1', 'trinket2', 'mainhand', 'offhand',
];

const SLOT_LABELS: Record<GearSlot, string> = {
  head: 'Huvud',
  neck: 'Hals',
  shoulder: 'Axlar',
  back: 'Mantel',
  chest: 'Bröst',
  wrist: 'Handleder',
  hands: 'Händer',
  waist: 'Midja',
  legs: 'Ben',
  feet: 'Fötter',
  finger1: 'Ring',
  finger2: 'Ring',
  trinket1: 'Trinket',
  trinket2: 'Trinket',
  mainhand: 'Huvudhand',
  offhand: 'Andra hand',
};

/**
 * Wowhead läser data-wowhead och visar exakt rätt version av föremålet
 * (item level, bonusar, gems och enchant) i sin tooltip.
 */
function wowheadData(item: GearItem): string {
  const parts = [`item=${item.item_id}`, `ilvl=${item.item_level}`];
  if (item.bonuses.length) parts.push(`bonus=${item.bonuses.join(':')}`);
  if (item.gems.length) parts.push(`gems=${item.gems.join(':')}`);
  if (item.enchants.length) parts.push(`ench=${item.enchants.join(':')}`);
  return parts.join('&');
}

function GearRow({ slot, item }: { slot: GearSlot; item: GearItem }) {
  const extras = [
    ...item.enchants_detail.map((e) => e.name.replace(/^Enchant \w+ - /, '')),
    ...item.gems_detail.map((g) => g.name),
  ];

  return (
    <li>
      <a
        href={`https://www.wowhead.com/item=${item.item_id}`}
        data-wowhead={wowheadData(item)}
        target="_blank"
        rel="noreferrer"
      >
        <img src={iconUrl(item.icon)} alt="" width={40} height={40} loading="lazy" />
        <span className="gear-info">
          <span className="gear-name" style={{ color: qualityColor(item.item_quality) }}>{item.name}</span>
          <span className="muted">{SLOT_LABELS[slot]}</span>
          {extras.length > 0 && <span className="gear-extra">{extras.join(', ')}</span>}
        </span>
        <span className="num">{item.item_level}</span>
      </a>
    </li>
  );
}

export function Gear({ items }: { items: Partial<Record<GearSlot, GearItem>> }) {
  useEffect(showTooltips, [items]);

  return (
    <section aria-labelledby="gear-title">
      <h2 id="gear-title">Utrustning</h2>
      <p className="muted hover-hint">Håll musen över ett föremål för att se dess stats.</p>
      <ul className="gear">
        {SLOTS.map((slot) => {
          const item = items[slot];
          return item && <GearRow key={slot} slot={slot} item={item} />;
        })}
      </ul>
    </section>
  );
}
