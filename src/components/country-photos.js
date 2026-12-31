// A photo per country (src/assets/country-photos/<code>.jpg): it covers the country card and is the picture on its stamp.
export const countryPhotos = Object.fromEntries(Object.entries(import.meta.glob('../assets/country-photos/*.jpg', { eager: true, import: 'default' }))
  .map(([path, url]) => [path.match(/([A-Z]{2})\.jpg$/)[1], url]));
