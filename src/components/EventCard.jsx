import { eventTimeLabel } from '../lib/notebook.js';
import { DashText } from './DateRangeText';

export function EventDescription({ text = '' }) {
  return <p className="event-description">{text?.trimEnd().replace(/(?:。+|(?<!\.)\.)$/, '')}</p>;
}

export default function EventCard({ event, onOpenReservation, title, children, actions, onEdit, onLocate, cardProps, dragHandle, dayId, selected = false }) {
  const activate = onEdit ?? onLocate;
  const time = eventTimeLabel(event, dayId);
  return (
    <li {...cardProps} className={`day-event-card${selected ? ' is-selected' : ''}${onEdit ? ' is-editable' : onLocate ? ' is-locatable' : ''}`} id={`event-${event.id}`} onClick={activate ? e => {
      if (e.target.closest('button,a,input,textarea,select,summary,label') || window.getSelection()?.toString()) return;
      activate();
    } : undefined}>
      <div className="day-event-card__meta">
        <span className="day-event-card__time"><DashText>{time}</DashText></span>
        <div className="day-event-card__signals">
          {event.reservationStatus === '未预定' && <span className="event-alert-tag">未预定</span>}
          {event.reservationStatus === '已预定' && onOpenReservation && <button className="reservation-info-trigger" onClick={() => onOpenReservation(event)} type="button">预定信息</button>}
          {event.paymentStatus === '未付款' && <span className="event-alert-tag">未付款</span>}
          <span className="day-event-card__type">{event.type}</span>
          {dragHandle}
        </div>
      </div>
      {title ?? <div className="day-event-card__title-row"><h3>{event.title}</h3></div>}
      {children ?? <EventDescription text={event.detail} />}
      {actions}
    </li>
  );
}
