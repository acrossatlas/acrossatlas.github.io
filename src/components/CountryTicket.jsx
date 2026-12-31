import { useId } from 'react';
import { getJourneyDayCount } from '../lib/journey-dates';
import { countryPhotos } from './country-photos';

// A country ticket drawn as a postage stamp: perforated paper, the country's photo edge to edge inside it,
// the days spent there as its face value. Units are the SVG's own (600 × 840).
const WIDTH = 600, HEIGHT = 840, PITCH = 24, HOLE = 8.5, EDGE = 28;
// Which side of a landscape photo to keep when it is cropped upright.
const photoFocus = { IS: 'xMaxYMid' };

// A hole sits on every corner, so the two rows meet there without leaving a crumb of paper.
const holesAlong = length => Array.from({ length: length / PITCH + 1 }, (_, index) => index * PITCH);
const perforation = [
  ...holesAlong(WIDTH).flatMap(x => [[x, 0], [x, HEIGHT]]),
  ...holesAlong(HEIGHT).slice(1, -1).flatMap(y => [[0, y], [WIDTH, y]]),
];

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function ticketDate(key) {
  if (!key) return null;
  const [year, month, day] = key.split('-').map(Number);
  return { day: `${MONTHS[month - 1]} ${day}`, year };
}

// Names fill the width of the picture; short ones stop growing before they crowd it.
const nameSize = name => Math.min(100, Math.floor(496 / (name.length * .69)));

export default function CountryTicket({ country, visit }) {
  const id = useId();
  const start = ticketDate(visit.startsOn);
  const end = ticketDate(visit.endsOn);
  const dayCount = visit.startsOn && visit.endsOn ? getJourneyDayCount(visit) : null;
  const dates = start && end ? `${start.day}${start.year !== end.year ? `, ${start.year}` : ''} — ${end.day}` : 'UNDATED';
  const name = country.name.toUpperCase();
  const value = String(dayCount ?? '—');
  const photo = countryPhotos[country.code];
  const picture = { x: EDGE, y: EDGE, width: WIDTH - EDGE * 2, height: HEIGHT - EDGE * 2 };

  return <svg className="country-ticket" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" focusable="false" data-country={country.code}>
    <defs>
      <mask id={`${id}-paper`} maskUnits="userSpaceOnUse" x="0" y="0" width={WIDTH} height={HEIGHT}>
        <rect width={WIDTH} height={HEIGHT} fill="#fff" />
        {perforation.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={HOLE} fill="#000" />)}
      </mask>
      <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0b0f14" stopOpacity=".72" />
        <stop offset=".34" stopColor="#0b0f14" stopOpacity="0" />
        <stop offset=".6" stopColor="#0b0f14" stopOpacity="0" />
        <stop offset=".86" stopColor="#0b0f14" stopOpacity=".78" />
        <stop offset="1" stopColor="#0b0f14" stopOpacity=".92" />
      </linearGradient>
    </defs>
    <rect className="country-ticket__paper" width={WIDTH} height={HEIGHT} mask={`url(#${id}-paper)`} />
    <rect {...picture} fill={country.color ?? '#2d2a4a'} />
    {photo && <image className="country-ticket__photo" {...picture} href={photo} preserveAspectRatio={`${photoFocus[country.code] ?? 'xMidYMid'} slice`} />}
    <rect {...picture} fill={`url(#${id}-shade)`} />

    <g fill="#fff">
      <text x="48" y="146" fontSize="132" fontWeight="700" letterSpacing="-4">{value}<tspan dx="8" dy="-62" fontSize="34" letterSpacing="0">{dayCount === 1 ? 'DAY' : 'DAYS'}</tspan></text>
      <text x="548" y="70" fontSize="24" fontWeight="500" textAnchor="end">{end?.year}</text>
      <text x="48" y="740" fontSize={nameSize(name)} fontWeight="700" letterSpacing="1">{name}</text>
      <text x="50" y="784" fontSize="18" fontWeight="500" letterSpacing="2.5">{dates}</text>
    </g>
  </svg>;
}
