/**
 * Wowheads skript visar föremålets stats när man håller musen över en länk.
 * Det hämtas först när en karaktärssida öppnas, eftersom topplistan inte behöver det.
 */
let requested = false;

export function showTooltips(): void {
  if (requested) {
    // Skriptet finns redan: be det leta upp de nya länkarna.
    window.$WowheadPower?.refreshLinks();
    return;
  }
  requested = true;
  window.whTooltips = { colorLinks: false, iconizeLinks: false, renameLinks: false };
  const script = document.createElement('script');
  script.src = 'https://wow.zamimg.com/js/tooltips.js';
  script.async = true;
  document.head.append(script);
}
