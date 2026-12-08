import { ArrowUpRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import CountryMapCover from './CountryMapCover';
import TravelSummary from './TravelSummary';
import TripSummary from './TripSummary';
import dottedWorldUrl from '../assets/travel-world-dots.svg';
import countryDotsUrl from '../assets/travel-country-dots.svg';
import countryDotBounds from '../data/country-dot-bounds.json';
import { archiveCountries, archiveDateRange, countryOnlyVisits, countryVisits, journeys, tripLogRecords, tripUrl } from '../data/archive';
import { getJourneyDayCount, getJourneySections } from '../lib/journey-dates';
import { readableDateRange } from '../lib/date-format';

const countryByCode = new Map(archiveCountries.map(country => [country.code, country]));
const countryByName = new Map(archiveCountries.flatMap(country => [country.name, country.label, country.code].map(name => [name.toLowerCase(), country])));

// Crops the dotted world map to the visited countries, padded so neighbors give context.
function tripViewBox(countryCodes) {
  const boxes = countryCodes.map(code => countryDotBounds[code]).filter(Boolean);
  if (!boxes.length) return '0 12 800 364';
  const [x0, y0, x1, y1] = [Math.min(...boxes.map(b => b[0])), Math.min(...boxes.map(b => b[1])), Math.max(...boxes.map(b => b[2])), Math.max(...boxes.map(b => b[3]))];
  // The map panel is wide, so frame a wide window; slice-cropping then trims only the margins.
  const height = Math.min(Math.max(y1 - y0 + 60, 100), 444);
  const width = Math.min(Math.max(x1 - x0 + 120, 220, height * 2.2), 800);
  const left = Math.min(Math.max((x0 + x1) / 2 - width / 2, 0), 800 - width);
  const top = Math.min(Math.max((y0 + y1) / 2 - height / 2, 0), 444 - height);
  return [left, top, width, height].map(value => Math.round(value * 10) / 10).join(' ');
}

function TripWorldCover({ countryCodes }) {
  return <div className="trip-card__map" aria-hidden="true">
    <svg viewBox={tripViewBox(countryCodes)} preserveAspectRatio="xMidYMid slice" focusable="false">
      <use href={`${dottedWorldUrl}#world-dots`} className="trip-card__land" />
      {countryCodes.map(code => <use key={code} href={`${countryDotsUrl}#dots-country-${code}`} className="trip-card__visited" style={{ '--dot': countryByCode.get(code)?.color }} />)}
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
      <CountryMapCover country={country} fill />
    </div>
    <p className="country-card__caption">
      <strong>{country.name}</strong>
      {hasDates && <span>{readableDateRange(visit.startsOn, visit.endsOn)}</span>}
    </p>
  </Link>;
}

export function TripArchiveCard({ journey, visit }) {
  const countryCodes = [...new Set(journey.countries)];
  const dayCount = getJourneyDayCount(journey);
  const sections = getJourneySections(journey);
  const stops = sections.length ? sections : journey.visits?.length ? journey.visits : countryCodes.map(country => ({ country }));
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
    </div>
    {/* The title sits on a folder tab cut into the bottom of the cover. */}
    <div className="trip-card__tab">
      <div className="trip-card__tab-body">
        <h3>{journey.title}</h3>
        <p>{readableDateRange(journey.startsOn, journey.endsOn)}</p>
      </div>
      <svg className="trip-card__tab-curve" viewBox="0 0 72 42" aria-hidden="true" focusable="false"><path d="M0 0H8C30 0 34 40 64 40H72V42H0Z" /></svg>
    </div>
    <ol className="trip-card__route" aria-label="行程分段">
      {stops.map((stop, index) => {
        const country = countryByCode.get(stop.country) ?? countryByName.get(stop.name?.toLowerCase());
        const days = stop.startsOn && stop.endsOn ? getJourneyDayCount(stop) : null;
        return <li key={`${stop.startsOn ?? stop.country}-${index}`}>
          <span>{country?.name ?? stop.name ?? stop.country}</span>
          {days !== null && <small>{days}d</small>}
        </li>;
      })}
    </ol>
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
