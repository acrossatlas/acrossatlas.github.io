import { mapTheme } from '../lib/map-palette.js';

// Every map uses one palette (src/lib/map-palette.js); any country key resolves to it.
export const countryThemes = new Proxy({}, { get: (_, key) => (typeof key === 'string' && key !== 'null' && key !== 'undefined' ? mapTheme : undefined) });
const views = {
  NL: { center: [4.895, 52.371], zoom: 12.2 },
  IS: { center: [-21.1, 64.2], zoom: 7 },
  lofoten: { center: [13.75, 68.15], zoom: 7.4 },
  tromso: { center: [18.95, 69.65], zoom: 8.3 },
  oslo: { center: [10.75, 59.92], zoom: 10 },
  world: { center: [0, 25], zoom: 1 },
};
export function overviewForDay(date, country) {
  if (country === 'NO') {
    if (date >= '2026-10-06') return views.oslo;
    if (date >= '2026-10-04') return views.tromso;
    return views.lofoten;
  }
  return views[country] || views.world;
}

export const basemapPaint = mapTheme.paint;
export const volcanicPaint = mapTheme.paint;
