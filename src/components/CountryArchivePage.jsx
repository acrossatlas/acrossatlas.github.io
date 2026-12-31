import { useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { archiveCountries, countryItineraryDays, countryOnlyVisits, countryVisits, journeys, tripLogRecords } from '../data/archive';
import { createJourneyDates } from '../lib/journey-dates.js';
import { EditModeButton, useItineraryEditing } from './ItineraryEditing';
import CountryMapCover from './CountryMapCover';
import { ReservationModal } from './JourneyEvents';
import DayTabs from './DayTabs';
import DayItinerary from './DayItinerary';
import SiteBar from './SiteBar';
import { DateRangeText } from './DateRangeText';
import { useNotebook } from '../lib/use-notebook.js';
import { useNotebookCatalog } from '../lib/use-notebook-catalog.js';

// A country-only visit has dates and a cover, but starts without any events.
function archiveDays(country, records) {
  const days = countryItineraryDays(country.code, records);
  const visit = tripLogRecords.find(record => record.countrySlug === country.slug);
  if (days.length || !visit) return days;
  const journey = { ...visit, destinations: [country.name], dates: createJourneyDates(visit), dayEvents: {} };
  return journey.dates.map(day => ({ id: journey.id + ':' + day.key, day, journey, events: [] }));
}

function CountryItinerary({ country, days, dates, activeIndex, selectDay, onOpenReservation }) {
  const entry = days[activeIndex];
  const [editing, setEditing] = useState(false);
  const notebook = useNotebook(entry.journey);
  const book = notebook.record?.document ?? notebook.seed;
  const itinerary = useItineraryEditing(notebook, country.code, dayId => {
    const next = days.findIndex(item => item.journey.id === book.id && item.day.key === dayId);
    if (next >= 0 && next !== activeIndex) selectDay(next);
  });
  const busy = !notebook.record || notebook.busy;
  const events = book.days.find(day => day.date === entry.day.key)?.events ?? [];
  const coverOnly = entry.journey.countryOnly && !editing && !book.days.some(day => day.events.length);
  return <section className="country-archive-itinerary" aria-label={country.label + '每日行程'}>
    <div className="notebook-day-nav">
      {!coverOnly && <DayTabs days={dates} activeIndex={activeIndex} onSelect={selectDay} idPrefix="country-day" label={country.label + '行程日期'} />}
      <EditModeButton editing={editing} disabled={busy} onChange={setEditing} />
    </div>
    {notebook.error && <p className="notebook-editor__error" role="alert">{notebook.error}</p>}
    {coverOnly ? <div className="country-archive-memory"><CountryMapCover country={country} /></div> : days.map((item, index) =>
      <section className="day-panel" role="tabpanel" id={'country-day-' + (index + 1) + '-panel'} aria-labelledby={'country-day-' + (index + 1) + '-tab'} hidden={index !== activeIndex} key={item.id}>
        {index === activeIndex && <DayItinerary day={entry.day} bookId={book.id} busy={busy}
          events={events.filter(event => event.country === undefined || event.country === country.code)} originalEvents={entry.events}
          country={country.code} onOpenReservation={onOpenReservation}
          onEdit={editing ? event => itinerary.openEditor(entry.day.key, event) : undefined}
          onReorder={editing ? (...args) => itinerary.reorder(entry.day.key, ...args) : undefined} />}
      </section>)}
    {itinerary.dialog}
  </section>;
}

function CountryArchiveContent({ country }) {
  const catalog = useNotebookCatalog();
  const records = useMemo(() => journeys.filter(journey => !catalog.deletedIds.includes(journey.id)), [catalog.deletedIds.join(',')]);
  const [openReservation, setOpenReservation] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const visits = useMemo(() => countryVisits(country.code, records, countryOnlyVisits), [country.code, records]);
  const days = useMemo(() => archiveDays(country, records), [country, records]);
  const dates = useMemo(() => days.map(entry => ({ ...entry.day, id: entry.id })), [days]);
  const datedVisits = visits.filter(visit => visit.startsOn && visit.endsOn);
  const first = datedVisits.at(-1), last = datedVisits[0];
  const activeIndex = Math.max(0, days.findIndex(entry => entry.day.key === searchParams.get('date')
    && (!searchParams.get('trip') || entry.journey.id === searchParams.get('trip'))));

  const selectDay = index => {
    const entry = days[index];
    const next = new URLSearchParams(searchParams);
    next.set('date', entry.day.key);
    next.set('trip', entry.journey.id);
    setSearchParams(next, { preventScrollReset: true });
    setOpenReservation(null);
  };

  return <div className="page country-archive-page">
    <main className="ongoing-shell">
      <header className="notebook-header">
        <SiteBar />
        <div className="country-archive-heading">
          <h1>{country.name}</h1>
          {first && <dl className="page-facts">
            <div><dt>Dates</dt><dd><DateRangeText startsOn={first.startsOn} endsOn={last.endsOn} /></dd></div>
            {days.length > 0 && <div><dt>Duration</dt><dd>{days.length} {days.length === 1 ? 'day' : 'days'}</dd></div>}
          </dl>}
        </div>
      </header>
      {days.length > 0 && <CountryItinerary key={days[activeIndex].journey.id} country={country} days={days} dates={dates}
        activeIndex={activeIndex} selectDay={selectDay} onOpenReservation={setOpenReservation} />}
    </main>
    {openReservation && <ReservationModal event={openReservation} bookId={days[activeIndex]?.journey.id} onClose={() => setOpenReservation(null)} />}
  </div>;
}

export default function CountryArchivePage() {
  const { countrySlug } = useParams();
  const country = archiveCountries.find(item => item.slug === countrySlug);
  if (!country) return <div className="page"><main className="ongoing-shell"><SiteBar /><h1>尚未收录这个国家</h1></main></div>;
  return <CountryArchiveContent key={country.code} country={country} />;
}
