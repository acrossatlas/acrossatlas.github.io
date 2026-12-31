// Durations read the same everywhere: "3h 25m", "1h", "45m".

const AIRPORT_ZONES = {
  AMS: 'Europe/Amsterdam', KEF: 'Atlantic/Reykjavik', OSL: 'Europe/Oslo', BOO: 'Europe/Oslo', SVJ: 'Europe/Oslo', TOS: 'Europe/Oslo',
  BGO: 'Europe/Oslo', TRD: 'Europe/Oslo', CPH: 'Europe/Copenhagen', ARN: 'Europe/Stockholm', HEL: 'Europe/Helsinki',
  LHR: 'Europe/London', LGW: 'Europe/London', CDG: 'Europe/Paris', FRA: 'Europe/Berlin', MUC: 'Europe/Berlin',
  ZRH: 'Europe/Zurich', VIE: 'Europe/Vienna', FCO: 'Europe/Rome', MAD: 'Europe/Madrid', BCN: 'Europe/Madrid',
  IST: 'Europe/Istanbul', DXB: 'Asia/Dubai', DOH: 'Asia/Qatar',
  HKG: 'Asia/Hong_Kong', TPE: 'Asia/Taipei', BKK: 'Asia/Bangkok', DMK: 'Asia/Bangkok', HKT: 'Asia/Bangkok', CNX: 'Asia/Bangkok',
  SIN: 'Asia/Singapore', KUL: 'Asia/Kuala_Lumpur', MNL: 'Asia/Manila', SGN: 'Asia/Ho_Chi_Minh', HAN: 'Asia/Ho_Chi_Minh',
  NRT: 'Asia/Tokyo', HND: 'Asia/Tokyo', KIX: 'Asia/Tokyo', ICN: 'Asia/Seoul', GMP: 'Asia/Seoul',
  PEK: 'Asia/Shanghai', PKX: 'Asia/Shanghai', PVG: 'Asia/Shanghai', SHA: 'Asia/Shanghai', CAN: 'Asia/Shanghai', SZX: 'Asia/Shanghai',
  CTU: 'Asia/Shanghai', CKG: 'Asia/Shanghai', MFM: 'Asia/Macau', JFK: 'America/New_York', EWR: 'America/New_York', LAX: 'America/Los_Angeles',
  SFO: 'America/Los_Angeles', SYD: 'Australia/Sydney', MEL: 'Australia/Melbourne',
};

export function formatDuration(minutes) {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return [h && `${h}h`, m && `${m}m`].filter(Boolean).join(' ') || '0m';
}

/** "3 小时 25 分" → "3h 25m" in free text. */
export function englishDurations(text) {
  if (typeof text !== 'string') return text;
  return text
    .replace(/(\d+)\s*小时\s*(\d+)\s*分钟?/g, '$1h $2m')
    .replace(/(\d+(?:\.\d+)?)\s*(?:个)?小时/g, '$1h')
    .replace(/(\d+)\s*分钟/g, '$1m');
}

function zoneOffset(zone, date) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
    .formatToParts(date).map(part => [part.type, part.value]));
  return (Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) - date.getTime()) / 60000;
}

const toMinutes = time => { const [h, m] = time.split(':').map(Number); return h * 60 + m; };

/** Flight time of one leg, allowing for the two airports' time zones. Null when a zone is unknown. */
export function legDuration(leg, onDate) {
  const from = AIRPORT_ZONES[leg.from], to = AIRPORT_ZONES[leg.to];
  if (!from || !to || !/^\d{1,2}:\d{2}$/.test(leg.depart ?? '') || !/^\d{1,2}:\d{2}$/.test(leg.arrive ?? '')) return null;
  const date = onDate && !Number.isNaN(Date.parse(onDate)) ? new Date(`${onDate}T12:00:00Z`) : new Date();
  let minutes = toMinutes(leg.arrive) - toMinutes(leg.depart) - (zoneOffset(to, date) - zoneOffset(from, date));
  while (minutes <= 0) minutes += 1440;
  return minutes > 0 && minutes < 1440 ? formatDuration(minutes) : null;
}
