import { ArrowUpRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import CountryMapCover from './CountryMapCover';
import TravelSummary from './TravelSummary';
import TripSummary from './TripSummary';
import dottedWorldUrl from '../assets/travel-world-dots.svg';
import countryDotsUrl from '../assets/travel-country-dots.svg';
import { archiveCountries, archiveDateRange, countryOnlyVisits, countryVisits, journeys, tripLogRecords, tripUrl } from '../data/archive';
import { getJourneyDayCount } from '../lib/journey-dates';
import { readableDateRange } from '../lib/date-format';
import { DashText } from './DateRangeText';

// A photo per country (src/assets/country-photos/<code>.jpg) covers its card; without one the card shows the map.
const countryPhotos = Object.fromEntries(Object.entries(import.meta.glob('../assets/country-photos/*.jpg', { eager: true, import: 'default' }))
  .map(([path, url]) => [path.match(/([A-Z]{2})\.jpg$/)[1], url]));

function TripWorldCover({ countryCodes }) {
  return <div className="trip-card__map" aria-hidden="true">
    {/* The whole world, as on the Continents visited card, with the trip's countries in colour. */}
    <svg viewBox="0 0 800 444" preserveAspectRatio="xMidYMid meet" focusable="false">
      <use href={`${dottedWorldUrl}#world-dots`} className="trip-card__land" />
      {countryCodes.map(code => <use key={code} href={`${countryDotsUrl}#dots-country-${code}`} className="trip-card__visited" />)}
    </svg>
  </div>;
}

function CountryCard({ country, records }) {
  const visits = countryVisits(country.code, records, countryOnlyVisits);
  const visit = visits[0];
  const hasDates = Boolean(visit.startsOn && visit.endsOn);
  const dayCount = hasDates ? getJourneyDayCount(visit) : null;
  const label = dayCount === null ? country.name : `${country.name} · ${archiveDateRange(visit.startsOn, visit.endsOn)} · ${dayCount} ${dayCount === 1 ? 'day' : 'days'}`;
  return <Link className="archive-card country-card" to={`/countries/${country.slug}`} aria-label={label}>
    <div className="country-card__cover">
      {countryPhotos[country.code] ? <img className="country-card__photo" src={countryPhotos[country.code]} alt="" loading="lazy" decoding="async" /> : <CountryMapCover country={country} fill />}
    </div>
    <p className="country-card__caption">
      <strong>{country.name}</strong>
      {hasDates && <span><DashText>{readableDateRange(visit.startsOn, visit.endsOn)}</DashText></span>}
    </p>
  </Link>;
}

export function TripArchiveCard({ journey, visit }) {
  const countryCodes = [...new Set(journey.countries)];
  const dayCount = getJourneyDayCount(journey);
  // Country-only trips have no itinerary page, so their card opens the country page.
  const to = journey.countryOnly ? `/countries/${journey.countrySlug}` : tripUrl(journey, visit?.startsOn);
  const navigate = useNavigate();
  const zine = journey.countryOnly ? null : `/trips/${journey.id}/journal`;
  // The card is one link; the zine capsule inside it navigates on its own without following the card.
  const openZine = event => { event.preventDefault(); event.stopPropagation(); navigate(zine); };
  const countryLabel = `${countryCodes.length} ${countryCodes.length === 1 ? 'Country' : 'Countries'}`;
  return <Link className="archive-card trip-card" to={to}>
    <div className="trip-card__cover">
      <TripWorldCover countryCodes={countryCodes} />
      {zine && <span className="trip-card__zine" role="link" tabIndex={0} aria-label={`打开 ${journey.title} 的 Travel zine`} onClick={openZine} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') openZine(event); }}>Travel zine<ArrowUpRight aria-hidden="true" /></span>}
      {/* Folder tab cut into the bottom-left of the cover: a flat lip, then an S-curve down to the cover's bottom edge. */}
      <span className="trip-card__notch" aria-hidden="true"><svg viewBox="0 0 66 42" focusable="false"><path d="M-2 0H0Q18 0 28 14L38 28Q48 42 66 42V46H-2Z" /></svg></span>
    </div>
    <div className="trip-card__tab">
      <h3>{journey.title}</h3>
      <p><DashText>{readableDateRange(journey.startsOn, journey.endsOn)}</DashText></p>
    </div>
    <div className="trip-card__foot">
      <span className="trip-card__days"><strong>{dayCount}</strong>{dayCount === 1 ? 'day' : 'days'}</span>
      <span className="trip-card__count">{countryLabel}</span>
    </div>
  </Link>;
}

export function ArchivePanel({ type, records = journeys }) {
  const countries = archiveCountries.filter(country => countryVisits(country.code, records, countryOnlyVisits).length);
  const trips = [...records, ...tripLogRecords.filter(record => record.countryOnly)].sort((a, b) => b.startsOn.localeCompare(a.startsOn));
  return <div role="tabpanel" id={`${type}-panel`} aria-labelledby={`${type}-tab`} className="archive-panel" tabIndex={0}>
    <section className="archive-group" aria-label={type === 'map' ? 'Travel summary' : 'Trip summary'}>
      {type === 'map' ? <TravelSummary records={records} /> : <TripSummary records={trips} />}
    </section>
    <section className="archive-group" aria-labelledby={`${type}-records-title`}>
      <h2 className="archive-group__title" id={`${type}-records-title`}>{type === 'map' ? 'Countries' : 'Trips'}</h2>
      {type === 'map' ? <div className="country-card-grid">{countries.map(country => <CountryCard country={country} records={records} key={country.code} />)}</div>
        : <div className="trip-card-list">{trips.map(journey => <TripArchiveCard journey={journey} key={journey.id} />)}</div>}
    </section>
  </div>;
}
