import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { DayEventCard } from './JourneyEvents';

const DayRouteMap = lazy(() => import('./DayRouteMap'));
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const overviewDayId = key => `overview-day-${key}`;

/**
 * Elevator nav for the overview: the active day follows the scroll, and a tab click scrolls to its
 * day. The page scroll starts once the tab strip has settled (a second smooth scroll would cancel
 * it), and the scroll spy is ignored until the page arrives.
 */
export function useOverviewNav(days, initial = 0) {
  const [index, setIndex] = useState(initial);
  const jumping = useRef(0);
  const jumpTo = next => {
    setIndex(next);
    const jump = ++jumping.current;
    setTimeout(() => document.getElementById(overviewDayId(days[next].key))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    const release = () => { if (jumping.current === jump) jumping.current = 0; };
    window.addEventListener('scrollend', release, { once: true });
    setTimeout(release, 1200);
  };
  const follow = next => { if (!jumping.current) setIndex(next); };
  const show = next => { setIndex(next); requestAnimationFrame(() => document.getElementById(overviewDayId(days[next].key))?.scrollIntoView({ block: 'start' })); };
  return { index, jumpTo, follow, show };
}

function matches(event, query) {
  return [event.title, event.detail, event.type, event.navigation].some(value => value?.toLocaleLowerCase().includes(query));
}

/**
 * The whole trip as one table: date on the left, that day's events in rows, and the map of the
 * day in view pinned on the right. The day tabs above act as the elevator nav (see App).
 */
export default function ItineraryOverview({ days, dayEvents, originalEvents, activeIndex, onActiveChange, searchQuery = '', busy, bookId, genericMap, onEdit, onOpenReservation, onOpenStop, renderMap, renderEvent }) {
  const [selected, setSelected] = useState(null);
  const table = useRef(null);
  const query = searchQuery.trim().toLocaleLowerCase();
  const reportActive = useRef(onActiveChange);
  reportActive.current = onActiveChange;

  // Scroll spy: the day crossing the upper third of the screen is the active one.
  useEffect(() => {
    const sections = [...table.current.querySelectorAll('[data-day-index]')];
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) reportActive.current(Number(visible.target.dataset.dayIndex));
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, [days, query]);

  function selectEvent(id) {
    setSelected(id);
    if (id) document.getElementById(`event-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const activeDay = days[activeIndex] ?? days[0];
  return <div className="itinerary-overview">
    <div className="itinerary-overview__table" ref={table}>
      {days.map((day, index) => {
        const events = dayEvents[day.key] ?? [];
        const shown = query ? events.filter(event => matches(event, query)) : events;
        if (query && !shown.length) return null;
        const iso = day.isoDate ?? day.key, weekday = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()] : '';
        return <section key={day.key} id={overviewDayId(day.key)} data-day-index={index} className={`overview-day${index === activeIndex ? ' is-active' : ''}`} aria-label={`${day.label} 行程`}>
          <header className="overview-day__date">
            <strong>{day.label}</strong>
            {weekday && <span>{weekday}</span>}
          </header>
          {shown.length ? <ol className="overview-day__events">
            {shown.map(event => renderEvent ? renderEvent(day, event, selected === event.id) : <DayEventCard key={event.id} event={event} dayId={day.key} bookId={bookId} selected={selected === event.id} onOpenReservation={onOpenReservation}
              onEdit={onEdit ? () => { if (!busy) onEdit(day.key, event); } : undefined} />)}
          </ol> : <p className="overview-day__empty">当天尚未安排行程</p>}
        </section>;
      })}
      {query && !days.some(day => (dayEvents[day.key] ?? []).some(event => matches(event, query))) && <p className="journey-search-empty" role="status">没有匹配的行程。</p>}
    </div>
    <aside className="itinerary-overview__map" aria-label={`${activeDay.label} 地图`}>
      <Suspense fallback={<div className="day-map daily-map__loading">正在加载地图…</div>}>
        {renderMap ? renderMap(activeDay, selected, selectEvent) : <DayRouteMap day={activeDay} events={dayEvents[activeDay.key] ?? []} originalEvents={originalEvents(activeDay.key)} onOpenStop={onOpenStop} genericMap={genericMap(activeDay.key)} onSelectEvent={selectEvent} />}
      </Suspense>
    </aside>
  </div>;
}
