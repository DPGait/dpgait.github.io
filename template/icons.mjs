const glyphs = {
  focus:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5M8 11h6M11 8v6"/>',
  chart:'<path d="M4 4v16h16M9 16v-3m5 3V9m5 7V5"/>',
  pose:'<circle cx="12" cy="5" r="2.4"/><path d="M3 8c5 3 13 3 18 0M12 10v4m-5 7 5-7 5 7"/>',
  steps:'<path d="M4 14c-2-3-2-8 1-9 3-1 5 4 4 8l-5 1ZM5 17l4-1 .4 1.8a2 2 0 0 1-4 1ZM20 10c2-3 2-8-1-9-3-1-5 4-4 8l5 1Zm-1 3-4-1-.4 1.8a2 2 0 0 0 4 1Z" transform="translate(0 1)"/>',
  speed:'<path d="M14 3 6 13h6l-1 8 10-12h-7l1-6ZM3 8h3M2 17h5"/>',
  project:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  external:'<path d="M6 18 18 6M7 6h11v11"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
  up:'<path d="M12 20V4M5 11l7-7 7 7"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  play:'<path fill="currentColor" d="m7 4 13 8-13 8z"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6m-11-14v6m-3-3h6"/>',
  previous:'<path d="m15 6-6 6 6 6"/>', next:'<path d="m9 6 6 6-6 6"/>'
};
export const icon = key => '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+glyphs[key]+'</svg>';

// The short version keeps individual leaves legible beside a wrapped title.
export function sprig(side) {
  return `<i class="sprig sprig-${side}" aria-hidden="true">
        <svg viewBox="0 0 210 64" preserveAspectRatio="none" focusable="false">
          <path d="M2 38Q88 61 183 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
          <path fill="currentColor" d="M31 44Q12 42 9 24Q25 25 31 44M74 46Q50 40 48 17Q67 22 74 46M121 42Q96 37 94 11Q115 19 121 42M160 32Q145 20 153 3Q167 13 160 32M176 27Q187 8 210 12Q199 29 176 27"/>
          <path fill="var(--leaf)" d="M39 45Q25 62 5 51Q16 40 39 45M87 46Q70 68 45 57Q61 43 87 46M130 40Q117 63 91 57Q102 40 130 40M166 31Q161 52 139 52Q142 36 166 31M179 26Q196 23 207 35Q188 40 179 26"/>
          <path fill="#ffb454" d="M82 3Q83 12 91 13Q83 14 82 23Q81 14 73 13Q81 12 82 3"/>
          <g fill="#f98c7f"><circle cx="36" cy="24" r="3.7"/><circle cx="134" cy="22" r="4.5"/></g>
          <circle cx="179" cy="46" r="2.8" fill="#ffb454"/>
        </svg>
        <svg viewBox="0 0 28 32" focusable="false">
          <path fill="currentColor" d="M3 23Q2 9 18 3Q20 16 3 23"/>
          <path fill="var(--leaf)" d="M2 26Q14 16 28 22Q20 32 2 26"/>
          <circle cx="23.5" cy="12.5" r="3" fill="#f98c7f"/>
        </svg>
      </i>`;
}
