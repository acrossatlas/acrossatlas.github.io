import { lazy, Suspense, useRef, useState } from 'react';
import SortableItinerary from './SortableItinerary';
import { Plus } from 'lucide-react';

const DayRouteMap = lazy(() => import('./DayRouteMap'));

export default function DayItinerary({ day, events, originalEvents, country, searchQuery = '', onOpenReservation, onOpenStop, busy, onEdit, onReorder, bookId, genericMap }) {
  const [selection, setSelection] = useState(null);
  const container = useRef(null);
  function locateEvent(id) {
    setSelection({ id, fromList: true });
    if (window.matchMedia('(max-width: 820px)').matches) {
      container.current.querySelector('.day-map')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }
  function selectEvent(id) {
    setSelection(id ? { id } : null);
    if (id) requestAnimationFrame(() => document.getElementById(`event-${id}`)?.scrollIntoView({ behavior: 'instant', block: 'nearest' }));
  }
  const query = searchQuery.trim().toLocaleLowerCase();
  const visibleEvents = query ? events.filter(event => (
    [event.title, event.detail, event.type, event.navigation].some(value => value?.toLocaleLowerCase().includes(query))
  )) : events;
  return <div className="day-detail day-detail--linked" ref={container}>
    <Suspense fallback={<div className="day-map daily-map__loading">正在加载地图…</div>}>
      <DayRouteMap day={day} events={events} originalEvents={originalEvents} country={country} onOpenStop={onOpenStop} genericMap={genericMap} onEdit={onEdit} onSelectEvent={selectEvent} focusRequest={selection?.fromList ? selection : null} />
    </Suspense>
    <section aria-label={`${day.label} 行程事件`} className="day-events">
      <SortableItinerary dayId={day.key} bookId={bookId} events={visibleEvents} selected={selection?.id} onLocate={onEdit ? undefined : locateEvent} busy={busy} onEdit={onEdit} onReorder={query ? undefined : onReorder} onOpenReservation={onOpenReservation} />
      {query && !visibleEvents.length && <p className="journey-search-empty" role="status">当天没有匹配的行程。</p>}
      {!query && !events.length && <p className="journey-search-empty">当天尚未安排行程。</p>}
      {onEdit && <div className="itinerary-add"><button className="btn btn--secondary btn--lg" type="button" onClick={() => onEdit(null)} disabled={busy}><Plus size={15} />添加行程</button></div>}
    </section>
  </div>;
}
