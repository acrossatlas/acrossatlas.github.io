// One palette for every map on the site, built from the page greys: no per-country themes.
// The dark set follows the site's dark theme; the basemap style itself stays the same.
const PALETTES = {
  light: { land: '#f7f7f7', green: '#efefef', urban: '#f3f3f3', water: '#dfe1e3', river: '#d3d6d9', building: '#e9e9e9', road: '#ffffff', text: '#7a7a7a', halo: '#f7f7f7' },
  dark: { land: '#1f1f1f', green: '#232323', urban: '#252525', water: '#141516', river: '#2b2e31', building: '#2a2a2a', road: '#333333', text: '#8f8f8f', halo: '#1f1f1f' },
};
const PALETTE = PALETTES.light;

function paintFor(palette) {
  return [
    ['background', 'background-color', palette.land],
    ...['landcover', 'landcover_wood', 'park', 'landuse_park', 'park_national_park', 'park_nature_reserve', 'landuse'].map(id => [id, 'fill-color', palette.green]),
    ['landuse_residential', 'fill-color', palette.urban],
    ['landcover_ice_shelf', 'fill-color', palette.urban],
    ['landcover_glacier', 'fill-color', palette.urban],
    ['aeroway-area', 'fill-color', palette.road],
    ['road_area_pier', 'fill-color', palette.land],
    ['water', 'fill-color', palette.water],
    ['waterway', 'line-color', palette.river],
    ['building', 'fill-color', palette.building],
    ['building-top', 'fill-color', palette.building],
    ['building-top', 'fill-outline-color', palette.urban],
  ];
}

const isDark = () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark';

export const mapTheme = {
  name: 'neutral', routeWidth: 4, routeOpacity: .95, road: '#ffffff', text: '#7a7a7a', halo: '#f7f7f7', route: '#0a7cff', optional: '#a8a8a8',
  paint: paintFor(PALETTE),
};

/** Flights and ferries: a row of round dots (zero-length dashes drawn with round caps), gap = 2 line widths. */
export const connectionDash = [0.01, 2];

/** Repaints a loaded vector basemap in the site palette for the current light / dark theme. */
export function applyMapPalette(map) {
  const style = map.getStyle?.();
  if (!style?.layers) return;
  const palette = isDark() ? PALETTES.dark : PALETTES.light;
  for (const [layer, property, color] of paintFor(palette)) if (map.getLayer(layer)) map.setPaintProperty(layer, property, color);
  for (const layer of style.layers) {
    if (layer.type === 'line' && (/^road_.*fill/.test(layer.id) || /^highway_(path|minor|.+_inner)$/.test(layer.id))) map.setPaintProperty(layer.id, 'line-color', palette.road);
    if (layer.type === 'line' && /^road_.*casing|^highway_.+_casing|boundary/.test(layer.id) && palette === PALETTES.dark) map.setPaintProperty(layer.id, 'line-color', '#3a3a3a');
    if (layer.type === 'symbol' && layer.layout?.['text-field']) {
      map.setPaintProperty(layer.id, 'text-color', palette.text);
      map.setPaintProperty(layer.id, 'text-halo-color', palette.halo);
    }
  }
}

/** Repaints the map whenever the site switches between light and dark. Returns the cleanup. */
export function followThemePalette(map) {
  if (typeof MutationObserver === 'undefined') return () => {};
  const observer = new MutationObserver(() => applyMapPalette(map));
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}
