// Wowheads tooltip-skript (laddas i src/lib/wowhead.ts) läser och lägger till globala objekt.
interface Window {
  whTooltips?: { colorLinks: boolean; iconizeLinks: boolean; renameLinks: boolean };
  $WowheadPower?: { refreshLinks: () => void };
}
