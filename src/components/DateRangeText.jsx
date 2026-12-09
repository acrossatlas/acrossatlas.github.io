import { pairedDateRange } from '../lib/date-format';

/** "2026.09.24 – 2026.10.07": full dates, numbers like the day tabs; the dash is drawn short so the range reads as one unit. */
/** Swaps " – " in a time label for the narrow dash used by DateRangeText (CJK fonts draw it em-wide). */
export function DashText({ children }) {
  if (typeof children !== 'string' || !children.includes(' – ')) return children;
  return children.split(' – ').map((part, index) => index ? <span key={index}><span className="date-range__dash" aria-hidden="true">–</span><span className="sr-only"> 至 </span>{part}</span> : part);
}

export function DateRangeText({ startsOn, endsOn }) {
  const { start, end } = pairedDateRange(startsOn, endsOn);
  return <span className="date-range">{start}{end && <><span className="date-range__dash" aria-hidden="true">–</span><span className="sr-only"> 至 </span>{end}</>}</span>;
}
