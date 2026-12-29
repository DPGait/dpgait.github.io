const glyphs = {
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
