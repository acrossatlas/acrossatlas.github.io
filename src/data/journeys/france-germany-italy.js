import { createJourneyDates } from '../../lib/journey-dates.js';
import { autumnJourney } from './autumn-2026.js';

const journey = {
  id: 'france-germany-italy',
  status: 'planned',
  title: 'France Germany Italy',
  companions: true,
  countries: ['FR', 'DE', 'IT'],
  destinations: ['France', 'Germany', 'Italy'],
  startsOn: '2027-01-29',
  endsOn: '2027-02-14',
};

// Coordinates: OpenStreetMap via Photon, retrieved 2026-12-31.
// Shuttle stops, Reichenstraße, BMW Museum and Uffizi: OpenStreetMap via Photon, 2027-01-01.
// Montmartre and the castle day use saved places. FlixBus stops come from the boarding passes.
// Local bus stops and schedule: Münchner Verkehrs- und Tarifverbund GmbH (MVV),
// GTFS 20261222, retrieved 2026-12-31, https://www.mvv-muenchen.de/service-hilfe/mvv-content-fuer-entwickler/
const place = (query, coordinates) => ({ navigation: query, location: { query, coordinates } });
const stations = {
  '巴黎东站': [2.35949, 48.8771],
  '慕尼黑中央车站': [11.55694, 48.14073],
  '慕尼黑中央汽车站（ZOB）': [11.55001, 48.14248],
  'Schwangau（新天鹅堡）': [10.740918, 47.556743],
  'P4 接驳车站': [10.7375723, 47.5548537],
  '玛丽安桥上站': [10.748179, 47.5544632],
  'Alpsee 湖畔（博物馆旁）': [10.7361484, 47.5535814],
  '新天鹅堡': [10.7498004, 47.557574],
  '玛丽安桥': [10.7494421, 47.554961],
  '新天鹅堡山脚公交站': [10.7401587, 47.5567191],
  '福森火车站': [10.6977133, 47.5702122],
  '福森老城 Reichenstraße': [10.6998783, 47.5686017],
  'Füssen Pulverturm': [10.704056, 47.568495],
  '博尔扎诺车站': [11.3588, 46.49643],
  '佛罗伦萨新圣母车站': [11.24742, 43.77757],
  '比萨中央车站': [10.39839, 43.70786],
  '罗马特米尼车站': [12.50253, 41.90058],
  '那不勒斯中央车站': [14.2731399, 40.8530238],
  'Napoli Piazza Garibaldi': [14.270471, 40.8524495],
  'Ercolano Scavi': [14.3554606, 40.8085216],
  'Vesuvio Express': [14.3549626, 40.8085346],
  '维苏威火山步道入口': [14.4268181, 40.8283042],
  '罗马住宿': [12.4964, 41.9028],
  '菲乌米奇诺机场': [12.22648, 41.81539],
};
// Where each ride or flight sets off: shown, and copied, as its address.
const departures = {
  '巴黎东站': "Gare de l'Est, Place du 11 Novembre 1918, 75010 Paris, France",
  '慕尼黑中央车站': 'München Hauptbahnhof, Bayerstraße, 80335 München, Germany',
  '慕尼黑中央汽车站（ZOB）': 'ZOB München, Arnulfstraße 21, 80335 München, Germany',
  'Schwangau（新天鹅堡）': 'Alpseestraße 1, 87645 Schwangau, Germany',
  'P4 接驳车站': 'Bus zur Marienbrücke, P4 Alpsee-Parkplatz, Alpseestraße, 87645 Schwangau',
  '新天鹅堡': 'Neuschwansteinstraße 20, 87645 Schwangau',
  'Alpsee 湖畔（博物馆旁）': 'Museum der bayerischen Könige, Alpseestraße 27, 87645 Schwangau',
  '玛丽安桥': 'Marienbrücke, 87645 Schwangau',
  '新天鹅堡山脚公交站': 'Hohenschwangau, Neuschwanstein Castles, 87645 Schwangau',
  '福森老城 Reichenstraße': 'Reichenstraße, 87629 Füssen',
  'Füssen Pulverturm': 'Füssen Pulverturm, Sebastianstraße / B16, 87629 Füssen, Germany',
  '博尔扎诺车站': 'Stazione di Bolzano, Piazza della Stazione, 39100 Bolzano, Italy',
  '佛罗伦萨新圣母车站': 'Firenze Santa Maria Novella, Piazza della Stazione, 50123 Firenze, Italy',
  '比萨中央车站': 'Pisa Centrale, Piazza della Stazione, 56125 Pisa, Italy',
  '罗马特米尼车站': 'Roma Termini, Piazza dei Cinquecento, 00185 Roma, Italy',
  '那不勒斯中央车站': 'Napoli Centrale, Piazza Garibaldi, Napoli',
  'Napoli Piazza Garibaldi': 'Napoli Piazza Garibaldi, Circumvesuviana, Napoli',
  'Ercolano Scavi': 'Stazione Ercolano Scavi, Piazzale Stazione, Ercolano (NA)',
  'Vesuvio Express': 'Vesuvio Express, Piazzale Stazione, 80056 Ercolano (NA)',
  '维苏威火山步道入口': 'Piazzale di Quota 1000, Ercolano (NA)',
  '罗马住宿': 'Roma, Italy',
  HKG: 'Hong Kong International Airport, Terminal 2',
  FCO: 'Aeroporto di Roma-Fiumicino, Terminal 3, 00054 Fiumicino, Italy',
  DOH: 'Hamad International Airport, Doha, Qatar',
};

const sight = (id, title, query, coordinates, extra) => ({ id, type: '行程', title, startsAt: '', ...place(query, coordinates), ...extra });

/** A ride between two named stations; the map places both ends without a lookup. */
const ride = (id, from, to, { mode = '', depart = '', arrive = '', code = '', ...extra } = {}) => ({
  id, type: '交通', title: `${from} → ${to}`, navigation: departures[from], addressLabel: '出发地址', startsAt: depart, endsAt: arrive,
  transport: { mode, segments: [{
    id: `${id}-leg-0`, mode, from, to, depart, arrive, code,
    fromLocation: { query: from, coordinates: stations[from] }, toLocation: { query: to, coordinates: stations[to] },
  }] },
  ...extra,
});

const transportRecords = [
  {
    id: 'outbound-flight', kind: '航班', startsOn: '2027-01-29', endsOn: '2027-01-30', title: '香港 → 巴黎',
    legs: [
      { code: '航班', from: 'HKG', to: 'CKG', depart: '', arrive: '' },
      { code: '航班', from: 'CKG', to: 'CDG', depart: '', arrive: '' },
    ],
  },
  {
    id: 'paris-munich-train', kind: '铁路', startsOn: '2027-02-01', endsOn: '2027-02-01', title: '巴黎 → 慕尼黑',
    legs: [{ code: 'TGV INOUI 9577', from: '巴黎东站', to: '慕尼黑中央车站', depart: '15:55', arrive: '21:36' }],
  },
  {
    id: 'munich-schwangau-bus', kind: '长途巴士', startsOn: '2027-02-02', endsOn: '2027-02-02', title: '慕尼黑 → 新天鹅堡',
    legs: [{ code: 'FlixBus 163', from: '慕尼黑中央汽车站（ZOB）', to: 'Schwangau（新天鹅堡）', depart: '08:30', arrive: '10:20' }],
  },
  {
    id: 'fussen-munich-bus', kind: '长途巴士', startsOn: '2027-02-02', endsOn: '2027-02-02', title: '福森 → 慕尼黑',
    legs: [{ code: 'FlixBus 163', from: 'Füssen Pulverturm', to: '慕尼黑中央汽车站（ZOB）', depart: '18:00', arrive: '20:00' }],
  },
  {
    id: 'munich-bolzano-train', kind: '铁路', startsOn: '2027-02-04', endsOn: '2027-02-04', title: '慕尼黑 → 博尔扎诺',
    legs: [{ code: 'Railjet 81', from: '慕尼黑中央车站', to: '博尔扎诺车站', depart: '07:32', arrive: '11:27' }],
  },
  {
    id: 'bolzano-florence-train', kind: '铁路', startsOn: '2027-02-07', endsOn: '2027-02-07', title: '博尔扎诺 → 佛罗伦萨',
    legs: [{ code: 'Frecciarossa 8507', from: '博尔扎诺车站', to: '佛罗伦萨新圣母车站', depart: '07:12', arrive: '10:24' }],
  },
  {
    id: 'florence-rome-train', kind: '铁路', startsOn: '2027-02-09', endsOn: '2027-02-09', title: '佛罗伦萨 → 罗马',
    legs: [{ code: 'Italo 9923', from: '佛罗伦萨新圣母车站', to: '罗马特米尼车站', depart: '11:43', arrive: '13:24' }],
  },
  {
    id: 'rome-doha-flight', kind: '航班', startsOn: '2027-02-13', endsOn: '2027-02-13', title: '罗马 → 多哈',
    legs: [{ code: '航班', from: 'FCO', to: 'DOH', depart: '', arrive: '' }],
  },
  {
    id: 'doha-hongkong-flight', kind: '航班', startsOn: '2027-02-14', endsOn: '2027-02-14', title: '多哈 → 香港',
    legs: [{ code: '航班', from: 'DOH', to: 'HKG', depart: '', arrive: '' }],
  },
];

function flight(id, recordId, timeNote) {
  const record = transportRecords.find(item => item.id === recordId);
  return {
    id, country: null, type: '交通', title: record.title, transportRecordId: recordId, infoType: 'flight',
    navigation: departures[record.legs[0].from], addressLabel: '出发地址',
    flightLegs: record.legs, flightConnections: record.connection ? [record.connection] : undefined,
    startsAt: record.legs[0].depart, endsAt: record.legs.at(-1).arrive,
    timeNote,
  };
}

function scheduledRide(id, recordId) {
  const record = transportRecords.find(item => item.id === recordId), [leg] = record.legs;
  const mode = record.kind === '长途巴士' ? '公交' : record.kind;
  return ride(id, leg.from, leg.to, { mode, depart: leg.depart, arrive: leg.arrive, code: leg.code,
    title: record.title, transportRecordId: recordId });
}

// Public accommodation pins are city centres. Exact addresses and confirmations
// are supplied by the local notebook only.
const stayRecords = [
  { id: 'paris-stay', startsOn: '2027-01-30', endsOn: '2027-02-01', title: '巴黎住宿', navigation: 'Paris, France', coordinates: [2.3522, 48.8566] },
  { id: 'munich-stay', startsOn: '2027-02-01', endsOn: '2027-02-04', title: '慕尼黑住宿', navigation: 'München, Germany', coordinates: [11.5755, 48.1372] },
  { id: 'dolomites-stay', startsOn: '2027-02-04', endsOn: '2027-02-07', title: '多洛米蒂住宿', navigation: 'Bressanone, Italy', coordinates: [11.657, 46.716] },
  { id: 'florence-stay', startsOn: '2027-02-07', endsOn: '2027-02-09', title: '佛罗伦萨住宿', navigation: 'Firenze, Italy', coordinates: [11.2558, 43.7696] },
  { id: 'rome-stay', startsOn: '2027-02-09', endsOn: '2027-02-13', title: '罗马住宿', navigation: departures['罗马住宿'], coordinates: stations['罗马住宿'] },
].map(stay => ({ ...stay, checkIn: '—', checkOut: '—', reservation: '—', note: '地图仅标示所在城市' }));

function stay(id, recordId, extra) {
  const record = stayRecords.find(item => item.id === recordId);
  return { id, type: '住宿', title: record.title, startsAt: '', ...place(record.navigation, record.coordinates), ...extra };
}
const checkIn = (id, recordId, timeNote) => stay(id, recordId, { timeNote });
const backTo = (id, recordId) => stay(id, recordId, { timeNote: '晚上' });
const checkOut = (id, recordId, timeNote) => stay(id, recordId, { title: `${stayRecords.find(item => item.id === recordId).title}退房`, timeNote });

const afternoon = { timeNote: '下午' };
const parisHotel = stayRecords.find(record => record.id === 'paris-stay');
const florenceBags = 'KiPoint, Firenze Santa Maria Novella, Binario 16, Firenze';
const romeBags = 'KiPoint, Roma Termini, lato Via Giolitti, Roma';

const events = {
  FR: {
    '2027-01-29': [flight('jan29-hkg-ckg-cdg', 'outbound-flight', '晚上')],
    '2027-01-30': [
      sight('jan30-luggage', '寄存行李', parisHotel.navigation, parisHotel.coordinates, { startsAt: '10:30' }),
      sight('jan30-notre-dame', 'Notre-Dame（巴黎圣母院）', 'Cathédrale Notre-Dame de Paris', [2.35005, 48.85294], {
        startsAt: '11:15', reservationStatus: '未预定', bookingUrl: 'https://www.notredamedeparis.fr/visiter/reserver-gratuitement/',
        detail: '免费参观。提前 2–3 天查预约规则，当天提前几小时放号，没约到也可排队。',
      }),
      sight('jan30-shakespeare', 'Shakespeare and Company（莎士比亚书店、拉丁区）', 'Shakespeare and Company, Paris', [2.34711, 48.85257], { startsAt: '12:30', detail: '逛完书店，在拉丁区吃午饭。' }),
      sight('jan30-luxembourg', 'Jardin du Luxembourg（卢森堡花园）', 'Jardin du Luxembourg, Paris', [2.33641, 48.84672], { startsAt: '14:30', endsAt: '15:15' }),
      sight('jan30-lamarck', 'Lamarck – Caulaincourt（拉马克地铁站）', 'Lamarck - Caulaincourt, 75018 Paris', [2.338511, 48.8896], { startsAt: '16:15', detail: '从这里开始步行上蒙马特高地。' }),
      sight('jan30-abreuvoir', "Rue de l'Abreuvoir（饮马槽街）", "Rue de l'Abreuvoir, 75018 Paris", [2.338944, 48.8882424], { startsAt: '16:25', detail: '沿这条「最美街道」走到粉红小屋。' }),
      sight('jan30-maison-rose', 'La Maison Rose（粉红小屋）', "2 Rue de l'Abreuvoir, 75018 Paris", [2.3396449, 48.8879815], { startsAt: '16:35' }),
      sight('jan30-mont-cenis', 'Rue du Mont-Cenis（蒙塞尼街阶梯）', '14 Rue du Mont-Cenis, 75018 Paris', [2.3417472, 48.8875033], { startsAt: '16:45' }),
      sight('jan30-tertre', 'Place du Tertre（小丘广场）', 'Place du Tertre, 75018 Paris', [2.3408278, 48.8865728], { startsAt: '16:55' }),
      sight('jan30-montmartre', 'Sacré-Cœur（蒙马特高地、圣心堂）', 'Basilique du Sacré-Cœur de Montmartre, 35 Rue du Chevalier de la Barre, 75018 Paris', [2.3431043, 48.8867046], { startsAt: '17:15', endsAt: '17:50', detail: '在圣心堂前广场看日落，约 17:45。' }),
      sight('jan30-foyatier', 'Foyatier Stairs Entrance（福亚蒂耶长阶梯）', '1 Place Suzanne Valadon, 75018 Paris', [2.3423968, 48.8847209], { startsAt: '18:00', detail: '沿长阶梯下山，收藏点在阶梯下端。' }),
      sight('jan30-halle-saint-pierre', 'Halle Saint-Pierre（圣皮埃尔文化中心）', '2 Rue Ronsard, 75018 Paris', [2.3445132, 48.8847467], { startsAt: '18:05', detail: '顺路看外观，再回酒店。' }),
      stay('jan30-paris-stay', 'paris-stay', { startsAt: '19:00' }),
    ],
    '2027-01-31': [
      sight('jan31-louvre', 'Musée du Louvre（卢浮宫）', 'Musée du Louvre, Paris', [2.33803, 48.86115], {
        startsAt: '09:00', endsAt: '12:00', detail: '08:30 到入口排队，记得带身份证件。',
      }),
      sight('jan31-palais-royal', 'Palais Royal（皇家宫殿花园、布伦圆柱）', 'Jardin du Palais Royal, Paris', [2.33776, 48.86491], { startsAt: '13:00', endsAt: '13:30' }),
      sight('jan31-tuileries', 'Jardin des Tuileries（杜乐丽花园、协和广场）', 'Jardin des Tuileries, Paris', [2.32696, 48.86357], { startsAt: '13:45', endsAt: '14:45' }),
      sight('jan31-arc', 'Arc de Triomphe（凯旋门、香榭丽舍大街）', 'Arc de Triomphe, Paris', [2.29504, 48.87378], { startsAt: '15:15', endsAt: '16:15', detail: '从协和广场乘地铁到凯旋门，再沿香榭丽舍大街走一段。' }),
      sight('jan31-eiffel', 'Tour Eiffel（夏乐宫广场、埃菲尔铁塔）', 'Place du Trocadéro, Paris', [2.28714, 48.86284], { startsAt: '16:45', endsAt: '18:00', detail: '在夏乐宫广场看日落，再过桥去铁塔。' }),
      sight('jan31-seine', '塞纳河游船', 'Seine, Paris', [2.29363, 48.86045], { startsAt: '18:30', detail: '18:30 暂定，船班和登船码头待确认。' }),
      backTo('jan31-paris-stay', 'paris-stay'),
    ],
    '2027-02-01': [
      { ...checkOut('feb01-paris-checkout', 'paris-stay', ''), startsAt: '09:00' },
      sight('feb01-orangerie', "Musée de l'Orangerie（橘园美术馆）", "Musée de l'Orangerie, Paris", [2.32266, 48.86377], { startsAt: '10:00', endsAt: '11:30', detail: '门票待预约。14:30 回酒店取行李，15:00 到巴黎东站。' }),
      { ...scheduledRide('feb01-paris-munich', 'paris-munich-train'), country: null },
      { ...checkIn('feb01-munich-stay', 'munich-stay', '21:36 到站后'), country: 'DE' },
    ],
  },
  DE: {
    '2027-02-02': [
      {
        ...scheduledRide('feb02-munich-schwangau', 'munich-schwangau-bus'),
        detail: '08:15 到 ZOB 候车。10:20 在 Schwangau 下车（Alpseestraße 1）。',
      },
      ride('feb02-walk-to-p4', 'Schwangau（新天鹅堡）', 'P4 接驳车站', {
        title: '步行去 P4 接驳车站', mode: '步行', depart: '10:20', arrive: '10:30',
        detail: '沿 Alpseestraße 找「Bus zur Marienbrücke」。如遇冰雪停运，直接步行上山约 40 分钟。',
      }),
      ride('feb02-shuttle', 'P4 接驳车站', '玛丽安桥上站', {
        title: '接驳车上山（含候车）', mode: '公交', depart: '10:30', arrive: '11:05',
        detail: '无固定班次，车程约 15 分钟。上行 €3.50/人，车上付现金。10:50 还没上车就步行直达城堡。',
      }),
      sight('feb02-marienbruecke', 'Marienbrücke（玛丽安桥）', departures['玛丽安桥'], stations['玛丽安桥'], {
        startsAt: '11:05', endsAt: '11:20', detail: '下车走约 5 分钟到桥上拍城堡。若封桥或排队太长，直接去城堡。',
      }),
      sight('feb02-neuschwanstein', 'Schloss Neuschwanstein（新天鹅堡）', departures['新天鹅堡'], stations['新天鹅堡'], {
        startsAt: '12:00', endsAt: '12:30',
        detail: '提前 15 分钟到庭院，按票面场次核对入口屏幕。',
      }),
      sight('feb02-castle-cafe', '城堡咖啡厅（简餐）', 'Café & Bistro im Schloss Neuschwanstein, Neuschwansteinstraße 20, Schwangau', stations['新天鹅堡'], {
        startsAt: '12:30', endsAt: '13:05', type: '用餐', detail: '导览结束后在城堡内吃简餐。若排队久，可带点吃的下山。',
      }),
      ride('feb02-walk-down', '新天鹅堡', 'Alpsee 湖畔（博物馆旁）', {
        title: '步行下山去阿尔卑斯湖', mode: '步行', depart: '13:05', arrive: '13:50',
        detail: '沿主路下山，经过售票中心后沿 Alpseestraße 走到巴伐利亚国王博物馆旁的湖岸。',
      }),
      sight('feb02-alpsee', 'Alpsee（阿尔卑斯湖）', departures['Alpsee 湖畔（博物馆旁）'], stations['Alpsee 湖畔（博物馆旁）'], {
        startsAt: '13:50', endsAt: '14:15', detail: '在博物馆旁沿湖散步、拍照，14:15 往回走。想多留一会儿可改坐 15:31 的车。',
      }),
      ride('feb02-lake-to-bus', 'Alpsee 湖畔（博物馆旁）', '新天鹅堡山脚公交站', {
        title: '从湖边走回山脚公交站', mode: '步行', depart: '14:15', arrive: '14:30',
        detail: '走过 P4，认准 Füssen 方向，别坐 15:13 的反向车。可用 MVV App 买票，备点零钱。',
      }),
      ride('feb02-hohenschwangau-fussen', '新天鹅堡山脚公交站', '福森火车站', {
        title: '山脚 → Füssen Bahnhof（福森火车站）', mode: '公交', depart: '14:40', arrive: '14:50', code: '1178 路（原 78 路）',
        detail: '同站备选 14:46 的 931 路，14:55 到。再晚可坐 15:31 的 1173 路（原 73 路），15:45 到。',
      }),
      sight('feb02-fussen-old-town', 'Füssen（福森老城）', 'Hohes Schloss, Magnuspl. 10, 87629 Füssen', [10.6982601, 47.56697], {
        startsAt: '14:50', endsAt: '16:15', detail: '从火车站步行去看高城堡外观，经圣芒修道院到莱希河边。若 15:45 才到，直接逛老城主街。',
      }),
      sight('feb02-fussen-dinner', 'Reichenstraße（老城晚餐）', departures['福森老城 Reichenstraße'], stations['福森老城 Reichenstraße'], {
        type: '用餐', startsAt: '16:15', endsAt: '17:15', detail: '在主街找家已开餐的店。若晚餐还没开始供应，就买些简餐带走。',
      }),
      {
        ...scheduledRide('feb02-fussen-munich', 'fussen-munich-bus'),
        showTransportSummary: false,
      },
      backTo('feb02-munich-stay', 'munich-stay'),
    ],
    '2027-02-03': [
      sight('feb03-bmw-museum', 'BMW Museum（宝马博物馆）', 'BMW Museum, Am Olympiapark 2, 80809 München', [11.5590692, 48.1769026], {
        startsAt: '10:00', endsAt: '12:00', detail: '10:00 开馆。参观后从 Olympiazentrum 坐 U3 直达 Marienplatz。',
      }),
      sight('feb03-marienplatz', 'Marienplatz（玛利亚广场、圣母教堂）', 'Marienplatz, München', [11.57593, 48.13703]),
      sight('feb03-viktualienmarkt', 'Viktualienmarkt（谷物市场）', 'Viktualienmarkt, München', [11.57618, 48.13552]),
      sight('feb03-english-garden', 'Englischer Garten（英国花园）', 'Englischer Garten, München', [11.5918, 48.15614]),
      backTo('feb03-munich-stay', 'munich-stay'),
    ],
  },
  IT: {
    '2027-02-04': [
      { ...scheduledRide('feb04-munich-bolzano', 'munich-bolzano-train'), country: null },
      sight('feb04-sixt-pickup', 'SIXT 取车', 'Via Dr. Julius Perathoner 3, 39100 Bolzano, Italy', [11.35525, 46.49677], {
        startsAt: '12:00', addressLabel: '取车地址', detail: '市中心有 ZTL 限行区，不要开进去。',
      }),
      sight('feb04-val-di-funes', 'Val di Funes（富内斯山谷）', 'Santa Maddalena, Val di Funes, Italy', [11.71932, 46.64472], afternoon),
      checkIn('feb04-dolomites-stay', 'dolomites-stay', '15:00 后'),
    ],
    '2027-02-05': [
      sight('feb05-ortisei', 'Ortisei（奥蒂塞伊小镇）', 'Ortisei, Italy', [11.67392, 46.57704]),
      sight('feb05-seceda', 'Seceda（刀锋山）', 'Seceda, Italy', [11.72435, 46.59794]),
      sight('feb05-alpe-di-siusi', 'Alpe di Siusi（休斯高原）', 'Alpe di Siusi, Italy', [11.62246, 46.54148]),
      backTo('feb05-dolomites-stay', 'dolomites-stay'),
    ],
    '2027-02-06': [
      sight('feb06-plosebob', 'Plosebob（高山过山车）', 'Plosebob, Kreuztal, 39042 Bressanone, Italy', [11.70874, 46.68314]),
      sight('feb06-plose', 'Plose 徒步', 'Rifugio Plose, 39042 Bressanone, Italy', [11.73217, 46.69499]),
      backTo('feb06-dolomites-stay', 'dolomites-stay'),
    ],
    '2027-02-07': [
      sight('feb07-sixt-return', 'SIXT 还车', 'Via Josef Mayr-Nusser 24, 39100 Bolzano, Italy', [11.35748, 46.49366], {
        startsAt: '06:30', addressLabel: '还车地址', detail: '还车点和取车点不同，还完要赶 07:12 的火车。',
      }),
      scheduledRide('feb07-bolzano-florence', 'bolzano-florence-train'),
      sight('feb07-luggage', '寄存行李（佛罗伦萨新圣母车站）', florenceBags, stations['佛罗伦萨新圣母车站'], {
        startsAt: '10:25', endsAt: '10:50', detail: '下车跟着蓝色 Luggage Storage 标识去 16 号站台旁的 KiPoint，留好取件凭证。',
      }),
      sight('feb07-accademia', "Galleria dell'Accademia（学院美术馆）", "Galleria dell'Accademia, Via Ricasoli 58/60, Firenze", [11.25876, 43.77692], {
        startsAt: '11:10', endsAt: '12:50', detail: '首周日免费，现场排队。优先看《大卫》，出馆后在去教堂的路上吃简餐。',
      }),
      sight('feb07-duomo', 'Duomo di Firenze（圣母百花大教堂）', 'Cattedrale di Santa Maria del Fiore, Firenze', [11.25657, 43.7731], {
        startsAt: '13:20', endsAt: '13:40', detail: '周日主殿不对游客开放。在广场看外观和穹顶，再步行去乌菲兹。',
      }),
      sight('feb07-uffizi', 'Galleria degli Uffizi（乌菲兹美术馆）', 'Galleria degli Uffizi, Piazzale degli Uffizi 6, Firenze', [11.2558009, 43.7683129], {
        startsAt: '13:55', endsAt: '16:45', detail: '首周日免费，现场排队，时间含等候。优先看波提切利的《春》和《维纳斯的诞生》。',
      }),
      sight('feb07-collect-bags', '取行李（佛罗伦萨新圣母车站）', florenceBags, stations['佛罗伦萨新圣母车站'], {
        startsAt: '17:10', endsAt: '17:30', detail: '从乌菲兹走回车站，凭寄存单取件，再步行去住宿。',
      }),
      stay('feb07-florence-stay', 'florence-stay', {
        startsAt: '17:45', detail: '入住时段 15:00–19:00，需提前告知住宿方预计抵达时间。',
      }),
    ],
    '2027-02-08': [
      ride('feb08-florence-pisa', '佛罗伦萨新圣母车站', '比萨中央车站', { mode: '铁路', timeNote: '早上', reservationStatus: '未预定' }),
      sight('feb08-pisa', 'Torre di Pisa（比萨斜塔、奇迹广场）', 'Torre di Pisa, Pisa', [10.39663, 43.72302], { timeNote: '上午' }),
      ride('feb08-pisa-florence', '比萨中央车站', '佛罗伦萨新圣母车站', {
        mode: '铁路', timeNote: '中午', detail: '尽量选 14:00 前回到佛罗伦萨的车，下午步行逛老城。',
      }),
      sight('feb08-signoria', 'Piazza della Signoria（领主广场）', 'Piazza della Signoria, Firenze', [11.25586, 43.76957], { startsAt: '14:30', endsAt: '15:00' }),
      sight('feb08-ponte-vecchio', 'Ponte Vecchio（老桥）', 'Ponte Vecchio, Firenze', [11.25316, 43.76803], { startsAt: '15:10', endsAt: '15:40' }),
      sight('feb08-michelangelo', 'Piazzale Michelangelo（米开朗基罗广场）', 'Piazzale Michelangelo, Firenze', [11.26512, 43.76312], {
        startsAt: '16:15', endsAt: '17:45', detail: '过老桥后沿阿诺河南岸往东走，上米开朗基罗广场看日落。',
      }),
      backTo('feb08-florence-stay', 'florence-stay'),
    ],
    '2027-02-09': [
      checkOut('feb09-florence-checkout', 'florence-stay', '10:00 前'),
      scheduledRide('feb09-florence-rome', 'florence-rome-train'),
      sight('feb09-luggage', '寄存行李（罗马特米尼车站）', romeBags, stations['罗马特米尼车站'], {
        startsAt: '13:25', endsAt: '13:50', detail: '住宿 15:00 才能入住。先按蓝色 Luggage Storage 标识去 Via Giolitti 一侧寄存。',
      }),
      sight('feb09-pantheon', 'Pantheon（万神殿）', 'Pantheon, Roma', [12.47683, 41.89862], { startsAt: '14:30', endsAt: '15:15', reservationStatus: '未预定' }),
      sight('feb09-trevi', 'Fontana di Trevi（特雷维喷泉）', 'Fontana di Trevi, Roma', [12.48328, 41.90098], { startsAt: '15:30', endsAt: '16:00' }),
      sight('feb09-spanish-steps', 'Piazza di Spagna（西班牙台阶）', 'Piazza di Spagna, Roma', [12.48212, 41.90575], { startsAt: '16:15', endsAt: '16:45' }),
      sight('feb09-collect-bags', '取行李（罗马特米尼车站）', romeBags, stations['罗马特米尼车站'], {
        startsAt: '17:15', endsAt: '17:35', detail: '从西班牙台阶回特米尼站，凭寄存单取行李后去住宿。',
      }),
      stay('feb09-rome-stay', 'rome-stay', { startsAt: '18:00' }),
    ],
    '2027-02-10': [
      sight('feb10-vatican-museums', 'Musei Vaticani（梵蒂冈博物馆、西斯廷礼拜堂）', 'Musei Vaticani, Città del Vaticano', [12.45274, 41.90624], {
        startsAt: '08:30',
      }),
      sight('feb10-st-peter', 'Basilica di San Pietro（圣彼得大教堂）', 'Basilica di San Pietro, Città del Vaticano', [12.45371, 41.90216]),
      backTo('feb10-rome-stay', 'rome-stay'),
    ],
    // Sample connections. Check the travel date with RFI, EAV and Vesuvio Express before booking.
    '2027-02-11': [
      ride('feb11-rome-naples', '罗马特米尼车站', '那不勒斯中央车站', {
        showTransportSummary: false, mode: '铁路', depart: '08:05', arrive: '09:18', code: 'Frecciarossa 9503', reservationStatus: '未预定',
        detail: '暂按 Frecciarossa 9503。到 Napoli Centrale 后下楼换乘，预留 45 分钟。',
      }),
      ride('feb11-naples-ercolano', 'Napoli Piazza Garibaldi', 'Ercolano Scavi', {
        showTransportSummary: false, mode: '铁路', depart: '10:03', arrive: '10:18', code: 'Circumvesuviana L1',
        detail: '乘往 Sorrento 方向的 L1。若换乘顺利，也可坐 09:33 那班。',
      }),
      sight('feb11-express-checkin', '补水休息，办理接驳车报到', departures['Vesuvio Express'], stations['Vesuvio Express'], {
        startsAt: '10:20', endsAt: '10:45', detail: '出站左转约 50 米，10:45 前到 Vesuvio Express 报到。',
      }),
      ride('feb11-vesuvius-up', 'Vesuvio Express', '维苏威火山步道入口', {
        showTransportSummary: false, mode: '公交', depart: '11:00', arrive: '11:30', reservationStatus: '未预定',
        detail: '选往返接驳车含火山口门票的套票，上车时确认返程时间。',
      }),
      sight('feb11-vesuvius', 'Vesuvio（维苏威火山口徒步）', 'Il Gran Cono, Vesuvio, Ercolano', [14.422528, 40.8229685], {
        startsAt: '11:30', endsAt: '13:15', detail: '5 号步道上行约 30–50 分钟，12:40 折返。出发前查天气及开放情况。',
      }),
      ride('feb11-vesuvius-down', '维苏威火山步道入口', 'Vesuvio Express', {
        title: '接驳车下山回 Ercolano Scavi', showTransportSummary: false, mode: '公交', depart: '13:30', arrive: '14:00',
        detail: '13:15 回到下车处等车，发车时间以司机通知为准。',
      }),
      ride('feb11-ercolano-naples', 'Ercolano Scavi', 'Napoli Piazza Garibaldi', {
        showTransportSummary: false, mode: '铁路', depart: '14:26', arrive: '14:43', code: 'Circumvesuviana L1',
        detail: '乘往 Napoli Porta Nolana 方向的 L1。备选 14:56 发车，15:13 到。',
      }),
      sight('feb11-naples-pizza', '那不勒斯披萨', 'Piazza Garibaldi, Napoli', [14.2688071, 40.8519662], {
        type: '用餐', startsAt: '14:50', endsAt: '15:55', detail: '在车站附近吃披萨。若到得晚就打包，留半小时进站。',
      }),
      ride('feb11-naples-rome', '那不勒斯中央车站', '罗马特米尼车站', {
        showTransportSummary: false, mode: '铁路', depart: '16:25', arrive: '17:41', code: 'Italo 8922', reservationStatus: '未预定',
        detail: '暂按 Italo 8922。想多留点时间吃饭，订票时也可选 17:10 那班。',
      }),
      backTo('feb11-rome-stay', 'rome-stay'),
    ],
    '2027-02-12': [
      sight('feb12-colosseum', 'Colosseo（罗马斗兽场）', 'Colosseo, Roma', [12.49238, 41.89026], {
        startsAt: '08:30', endsAt: '09:45', reservationStatus: '未预定',
        detail: '暂按首场安排。1 月 13 日起留意官网放票，优先约 08:30。',
      }),
      sight('feb12-forum', 'Foro Romano（古罗马广场）', 'Foro Romano, Roma', [12.48419, 41.89181], {
        startsAt: '10:00', endsAt: '11:45', detail: '逛完在附近吃简餐，12:30 前出发去博尔盖塞美术馆，预留一小时路程。',
      }),
      sight('feb12-borghese', 'Galleria Borghese（博尔盖塞美术馆）', 'Galleria Borghese, Piazzale Scipione Borghese 5, Roma', [12.49211, 41.91411], {
        startsAt: '14:00', endsAt: '16:00',
        detail: '提前半小时到馆，预留存包、安检时间。',
      }),
      backTo('feb12-rome-stay', 'rome-stay'),
    ],
    '2027-02-13': [
      ride('feb13-airport-taxi', '罗马住宿', '菲乌米奇诺机场', { mode: '出租车', timeNote: '清晨', title: '打车去菲乌米奇诺机场', detail: '航班从 T3 出发。' }),
      flight('feb13-fco-doh', 'rome-doha-flight', '上午'),
    ],
    '2027-02-14': [flight('feb14-doh-hkg', 'doha-hongkong-flight', '上午')],
  },
};

// Events belong to the country of their day unless they say otherwise; null marks an international leg.
const dayEvents = Object.fromEntries(Object.entries(events).flatMap(([country, days]) => (
  Object.entries(days).map(([date, list]) => [date, list.map(event => ({ country, ...event }))])
)));

const region = (id, name, label, coordinates, dates, description) => ({ id, name, label, coordinates, firstDate: dates[0], dates, description });

export const franceGermanyItalyJourney = {
  ...journey,
  dates: createJourneyDates(journey),
  sectionLabels: { '2027-01-30': '法国', '2027-02-02': '德国', '2027-02-04': '意大利' },
  sectionDividers: ['2027-02-13'],
  dayEvents,
  transportRecords,
  stayRecords,
  documentChecklist: autumnJourney.documentChecklist,
  packingChecklistGroups: autumnJourney.packingChecklistGroups.map(group => group.id !== 'carry-on' ? group : {
    ...group,
    items: [
      ...group.items.filter(item => !['carry-on-disposable-camera', 'carry-on-oppo-x9-ultra'].includes(item.id)),
      { id: 'carry-on-fuji-x100v', label: 'Fuji X100V' },
    ],
  }),
  visits: [
    { country: 'FR', startsOn: '2027-01-30', endsOn: '2027-02-01', regions: [
      region('paris', 'Paris', '巴黎', [2.3522, 48.8566], ['2027-01-30', '2027-01-31', '2027-02-01'], '塞纳河两岸、博物馆与蒙马特'),
    ] },
    { country: 'DE', startsOn: '2027-02-01', endsOn: '2027-02-04', regions: [
      region('munich', 'Munich', '慕尼黑', [11.5755, 48.1372], ['2027-02-01', '2027-02-02', '2027-02-03'], '宝马博物馆、老城与英国花园'),
      region('fussen', 'Schwangau & Füssen', '施万高与福森', [10.7497, 47.5576], ['2027-02-02'], '玛丽安桥、新天鹅堡、阿尔卑斯湖与福森老城'),
    ] },
    { country: 'IT', startsOn: '2027-02-04', endsOn: '2027-02-13', regions: [
      region('dolomites', 'Dolomites', '多洛米蒂', [11.72, 46.6], ['2027-02-04', '2027-02-05', '2027-02-06'], '富内斯山谷、Seceda 与 Plose'),
      region('florence', 'Florence', '佛罗伦萨', [11.2558, 43.7696], ['2027-02-07', '2027-02-08', '2027-02-09'], '老城、乌菲兹美术馆与学院美术馆'),
      region('pisa', 'Pisa', '比萨', [10.3966, 43.723], ['2027-02-08'], '比萨斜塔'),
      region('rome', 'Rome', '罗马', [12.4964, 41.9028], ['2027-02-09', '2027-02-10', '2027-02-11', '2027-02-12', '2027-02-13'], '古罗马遗迹、博尔盖塞美术馆与梵蒂冈'),
      region('vesuvius', 'Naples & Vesuvius', '那不勒斯与维苏威火山', [14.4261967, 40.8213963], ['2027-02-11'], '维苏威火山口徒步与那不勒斯披萨'),
    ] },
  ],
};
