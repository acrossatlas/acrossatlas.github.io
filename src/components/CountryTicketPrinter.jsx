import { useEffect, useId, useRef, useState } from 'react';
import { RotateCw, X } from 'lucide-react';
import CountryTicket from './CountryTicket';
import { countryOnlyVisits, countryVisits, journeys } from '../data/archive';

const TICKET_MS = 820;

export default function CountryTicketPrinter({ countries, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const rollRef = useRef(null);
  const [printVersion, setPrintVersion] = useState(0);
  const [printed, setPrinted] = useState(0);
  const tickets = countries.map(country => ({ country, visit: countryVisits(country.code, journeys, countryOnlyVisits)[0] })).filter(ticket => ticket.visit);
  const total = tickets.length;
  const printing = printed < total;

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const roll = rollRef.current;
    if (!roll || !total) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPrinted(total);
      return undefined;
    }
    // Feed one ticket at a time: each stretch ends on a tear line, then the roll pauses briefly.
    const items = [...roll.children];
    const height = roll.offsetHeight;
    let fed = 0;
    const keyframes = [{ transform: `translateY(${-height}px)`, offset: 0 }];
    const step = 1 / total;
    items.forEach((item, index) => {
      fed += item.offsetHeight + (index === 0 ? item.offsetTop : 0);
      const end = (index + 1) * step;
      keyframes.push({ transform: `translateY(${Math.min(0, fed - height)}px)`, offset: index === total - 1 ? 1 : end - step * .22, easing: 'linear' });
      if (index < total - 1) keyframes.push({ transform: `translateY(${Math.min(0, fed - height)}px)`, offset: end });
    });
    keyframes[keyframes.length - 1].transform = 'translateY(0)';
    keyframes.slice(0, -1).forEach(frame => { if (!frame.easing) frame.easing = 'cubic-bezier(.4, 0, .2, 1)'; });
    const animation = roll.animate(keyframes, { duration: TICKET_MS * total, fill: 'backwards' });
    const timers = items.map((_, index) => window.setTimeout(() => setPrinted(index + 1), TICKET_MS * (index + 1 - (index === total - 1 ? 0 : .22))));
    return () => {
      animation.cancel();
      timers.forEach(window.clearTimeout);
    };
  }, [printVersion, total]);

  const print = () => {
    setPrinted(0);
    setPrintVersion(version => version + 1);
  };

  return <dialog
    ref={dialogRef}
    className="ticket-printer-dialog"
    aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}
  >
    <div className="ticket-printer-dialog__content">
      <header className="ticket-printer-dialog__header">
        <div>
          <h2 id={titleId}>Travel tickets</h2>
          <p>{tickets.length} {tickets.length === 1 ? 'ticket' : 'tickets'} on one roll</p>
        </div>
        <button className="ticket-printer-dialog__close" type="button" aria-label="Close travel tickets" onClick={onClose}><X size={17} aria-hidden="true" /></button>
      </header>
      <div className="ticket-printer" data-printing={printing}>
        <div className="ticket-printer__machine" aria-hidden="true">
          <span className="ticket-printer__sheet" key={printVersion} />
          <div className="ticket-printer__body">
            {printing
              ? <span className="ticket-printer__status">Printing <b key={printed}>{Math.min(printed + 1, total)}</b><em>/ {total}</em></span>
              : <span className="ticket-printer__status is-done">Printed</span>}
            <span className="ticket-printer__light" />
            <span className="ticket-printer__slot" />
          </div>
        </div>
        <div className="ticket-printer__output">
          <ol className="ticket-printer__roll" ref={rollRef} key={printVersion}>
            {tickets.map(({ country, visit }) => <li key={country.code} aria-label={`${country.name} ticket`}>
              <CountryTicket country={country} visit={visit} />
            </li>)}
          </ol>
        </div>
      </div>
      <footer className="ticket-printer__footer">
        <button className="ticket-printer__reprint" type="button" onClick={print} disabled={printing}><RotateCw size={14} aria-hidden="true" />Print again</button>
      </footer>
      <p className="sr-only" role="status">{printing ? `Printing ${total} travel tickets` : `${total} travel tickets printed`}</p>
    </div>
  </dialog>;
}
