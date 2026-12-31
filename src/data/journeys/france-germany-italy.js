import { createJourneyDates } from '../../lib/journey-dates.js';
import { autumnJourney } from './autumn-2026.js';

const journey = {
  id: 'france-germany-italy',
  status: 'planned',
  title: 'France Germany Italy',
  countries: ['FR', 'DE', 'IT'],
  destinations: ['France', 'Germany', 'Italy'],
  startsOn: '2027-01-29',
  endsOn: '2027-02-14',
};

// Coordinates: OpenStreetMap via Photon, retrieved 2026-12-31.
const place = (query, coordinates) => ({ navigation: query, location: { query, coordinates } });
const stations = {
  '巴黎东站': [2.35949, 48.8771],
  '慕尼黑中央车站': [11.55694, 48.14073],
  '福森车站': [10.69673, 47.57073],
  '博尔扎诺车站': [11.3588, 46.49643],
  '佛罗伦萨新圣母车站': [11.24742, 43.77757],
  '比萨中央车站': [10.39839, 43.70786],
  '罗马特米尼车站': [12.50253, 41.90058],
  '庞贝古城': [14.48193, 40.74848],
  '罗马住宿': [12.49898, 41.91012],
  '菲乌米奇诺机场': [12.22648, 41.81539],
};
// Where each ride or flight sets off: shown, and copied, as its address.
const departures = {
  '巴黎东站': "Gare de l'Est, Place du 11 Novembre 1918, 75010 Paris, France",
  '慕尼黑中央车站': 'München Hauptbahnhof, Bayerstraße, 80335 München, Germany',
  '福森车站': 'Bahnhof Füssen, Bahnhofstraße 12, 87629 Füssen, Germany',
  '博尔扎诺车站': 'Stazione di Bolzano, Piazza della Stazione, 39100 Bolzano, Italy',
  '佛罗伦萨新圣母车站': 'Firenze Santa Maria Novella, Piazza della Stazione, 50123 Firenze, Italy',
  '比萨中央车站': 'Pisa Centrale, Piazza della Stazione, 56125 Pisa, Italy',
  '罗马特米尼车站': 'Roma Termini, Piazza dei Cinquecento, 00185 Roma, Italy',
  '庞贝古城': 'Scavi di Pompei, Porta Marina',
  '罗马住宿': 'Via Augusto Valenziani 16, Interno 3, 00187 Roma, Italy',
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
      { code: '海南航空 HU8202', from: 'HKG', to: 'CKG', depart: '20:50', arrive: '23:25' },
      { code: '海南航空 HU717', from: 'CKG', to: 'CDG', depart: '02:30', arrive: '07:10' },
    ],
    connection: '重庆中转 3 小时 5 分；T3 到达，T3 出发',
  },
  {
    id: 'paris-munich-train', kind: '铁路', startsOn: '2027-02-01', endsOn: '2027-02-01', title: '巴黎 → 慕尼黑',
    legs: [{ code: 'TGV INOUI 9577 · 一等座', from: '巴黎东站', to: '慕尼黑中央车站', depart: '15:55', arrive: '21:36' }],
  },
  {
    id: 'munich-bolzano-train', kind: '铁路', startsOn: '2027-02-04', endsOn: '2027-02-04', title: '慕尼黑 → 博尔扎诺',
    legs: [{ code: 'Railjet 81 · 一等座', from: '慕尼黑中央车站', to: '博尔扎诺车站', depart: '07:32', arrive: '11:27' }],
  },
  {
    id: 'bolzano-florence-train', kind: '铁路', startsOn: '2027-02-07', endsOn: '2027-02-07', title: '博尔扎诺 → 佛罗伦萨',
    legs: [{ code: 'Frecciarossa 8507 · 商务座', from: '博尔扎诺车站', to: '佛罗伦萨新圣母车站', depart: '07:12', arrive: '10:24' }],
  },
  {
    id: 'florence-rome-train', kind: '铁路', startsOn: '2027-02-09', endsOn: '2027-02-09', title: '佛罗伦萨 → 罗马',
    legs: [{ code: 'Italo 9923 · Smart', from: '佛罗伦萨新圣母车站', to: '罗马特米尼车站', depart: '11:43', arrive: '13:24' }],
  },
  {
    id: 'rome-doha-flight', kind: '航班', startsOn: '2027-02-13', endsOn: '2027-02-13', title: '罗马 → 多哈',
    legs: [{ code: '卡塔尔航空 QR116', from: 'FCO', to: 'DOH', depart: '08:55', arrive: '16:05' }],
  },
  {
    id: 'doha-hongkong-flight', kind: '航班', startsOn: '2027-02-14', endsOn: '2027-02-14', title: '多哈 → 香港',
    legs: [{ code: '卡塔尔航空 QR816', from: 'DOH', to: 'HKG', depart: '09:00', arrive: '21:40' }],
  },
];

function flight(id, recordId, flightNumber, reference, extra) {
  const record = transportRecords.find(item => item.id === recordId);
  return {
    id, country: null, type: '交通', title: record.title, transportRecordId: recordId, infoType: 'flight',
    navigation: departures[record.legs[0].from], addressLabel: '出发地址',
    flightLegs: record.legs, flightConnections: record.connection ? [record.connection] : undefined,
    startsAt: record.legs[0].depart, endsAt: record.legs.at(-1).arrive,
    reservationStatus: '已预定', reservation: { flightNumber, reference }, ...extra,
  };
}

function train(id, recordId, reference, note) {
  const record = transportRecords.find(item => item.id === recordId), [leg] = record.legs;
  return ride(id, leg.from, leg.to, { mode: '铁路', depart: leg.depart, arrive: leg.arrive, code: leg.code,
    title: record.title, transportRecordId: recordId, reservationStatus: '已预定', reservation: { reference, note } });
}

const stayRecords = [
  {
    id: 'paris-stay', startsOn: '2027-01-30', endsOn: '2027-02-01', title: '巴黎住宿',
    navigation: '18 Rue Eugène Caron, 92400 Courbevoie, France', coordinates: [2.24207, 48.89607],
    checkIn: '01.30 15:00 后', checkOut: '02.01 11:00 前',
    reservation: '在 Airbnb 查看，预订号为 HMME5RSAYW', note: 'Airbnb｜整套公寓，2 间卧室',
  },
  {
    id: 'munich-stay', startsOn: '2027-02-01', endsOn: '2027-02-04', title: '慕尼黑住宿',
    navigation: "Bayer's Boardinghouse und Hotel, Schwanthalerstraße 45, 80336 München, Germany", coordinates: [11.55842, 48.13733],
    checkIn: '02.01 14:00 后', checkOut: '02.04 11:30 前',
    reservation: '在预订平台查看，预订号为 1128152303878623', note: "Bayer's Boardinghouse und Hotel｜酒店确认号 669389218｜已付款，01.02 23:59 前可免费取消",
  },
  {
    id: 'dolomites-stay', startsOn: '2027-02-04', endsOn: '2027-02-07', title: '多洛米蒂住宿',
    navigation: 'Via Cornale di Sotto 4/4, 39042 Bressanone, Italy', coordinates: [11.67741, 46.71112],
    checkIn: '02.04 15:00 后', checkOut: '02.07 10:00 前',
    reservation: '在 Airbnb 查看，预订号为 HMPT9YPHTB', note: 'Airbnb｜3 号公寓，带露台的阁楼',
  },
  {
    id: 'florence-stay', startsOn: '2027-02-07', endsOn: '2027-02-09', title: '佛罗伦萨住宿',
    navigation: 'La Casa di Liszt, Via della Scala 19/1, 50123 Firenze, Italy', coordinates: [11.24777, 43.77392],
    checkIn: '02.07 15:00 — 19:00', checkOut: '02.09 10:00 前',
    reservation: '在 Booking.com 查看，邮箱为 2********@qq.com，预订号为 6095.343.668',
    note: 'La Casa di Liszt｜到店前需银行转账付款，共 372.31 欧元｜提前告知到店时间｜01.30 23:59 前可免费取消',
  },
  {
    id: 'rome-stay', startsOn: '2027-02-09', endsOn: '2027-02-13', title: '罗马住宿',
    navigation: 'Via Augusto Valenziani 16, Interno 3, 00187 Roma, Italy', coordinates: [12.49898, 41.91012],
    checkIn: '02.09 15:00 后', checkOut: '02.13 10:00 前',
    reservation: '在 Airbnb 查看，预订号为 HMKWBXANWH', note: 'Airbnb｜Valenziani16',
  },
];

function stay(id, recordId, extra) {
  const record = stayRecords.find(item => item.id === recordId);
  return { id, type: '住宿', title: record.title, startsAt: '', ...place(record.navigation, record.coordinates),
    reservationStatus: '已预定', ...(recordId === 'munich-stay' && { paymentStatus: '已付款' }),
    reservation: { reference: record.reservation, note: `入住 ${record.checkIn}\n退房 ${record.checkOut}\n${record.note.split('｜').join('\n')}` }, ...extra };
}
const checkIn = (id, recordId, timeNote) => stay(id, recordId, { timeNote });
const backTo = (id, recordId) => stay(id, recordId, { timeNote: '晚上' });
const checkOut = (id, recordId, timeNote) => stay(id, recordId, { title: `${stayRecords.find(item => item.id === recordId).title}退房`, timeNote });

const sixt = '在 SIXT 查看，邮箱为 w*********@gmail.com，预订号为 9945135356';
const morning = { timeNote: '上午' }, afternoon = { timeNote: '下午' };

const events = {
  FR: {
    '2027-01-29': [flight('jan29-hkg-ckg-cdg', 'outbound-flight', 'HU8202 / HU717', '在海南航空查看，预订号为 VDY0J4', { displayEndsAt: '07:10 +1' })],
    '2027-01-30': [
      sight('jan30-luggage', '寄存行李', 'Notre-Dame, Paris', [2.3488, 48.8534], { startsAt: '10:30', detail: '寄存点待定，地图暂标在巴黎圣母院旁。' }),
      sight('jan30-notre-dame', 'Notre-Dame（巴黎圣母院）', 'Cathédrale Notre-Dame de Paris', [2.35005, 48.85294]),
      sight('jan30-shakespeare', 'Shakespeare and Company（莎士比亚书店、拉丁区）', 'Shakespeare and Company, Paris', [2.34711, 48.85257]),
      sight('jan30-luxembourg', 'Jardin du Luxembourg（卢森堡花园）', 'Jardin du Luxembourg, Paris', [2.33641, 48.84672]),
      sight('jan30-montmartre', 'Sacré-Cœur（蒙马特高地、圣心堂）', 'Basilique du Sacré-Cœur, Paris', [2.34302, 48.88681]),
      checkIn('jan30-paris-stay', 'paris-stay', '15:00 后'),
    ],
    '2027-01-31': [
      sight('jan31-louvre', 'Musée du Louvre（卢浮宫）', 'Musée du Louvre, Paris', [2.33803, 48.86115], {
        startsAt: '09:00', reservationStatus: '已预定',
        reservation: { reference: '在卢浮宫官网查看，预订号为 C263390011334', note: '01.31 09:00 入场，3 张成人票\n从金字塔、Carrousel 或狮子门（Porte des Lions）入口进\n实名票，带身份证件\n只能入场一次，不可改期' },
      }),
      sight('jan31-palais-royal', 'Palais Royal（皇家宫殿花园、布伦圆柱）', 'Jardin du Palais Royal, Paris', [2.33776, 48.86491]),
      sight('jan31-tuileries', 'Jardin des Tuileries（杜乐丽花园、协和广场）', 'Jardin des Tuileries, Paris', [2.32696, 48.86357]),
      sight('jan31-arc', 'Arc de Triomphe（凯旋门、香榭丽舍大街）', 'Arc de Triomphe, Paris', [2.29504, 48.87378]),
      sight('jan31-eiffel', 'Tour Eiffel（夏乐宫广场、埃菲尔铁塔）', 'Place du Trocadéro, Paris', [2.28714, 48.86284]),
      sight('jan31-seine', '塞纳河游船', 'Seine, Paris', [2.29363, 48.86045], { detail: '码头待定，地图暂标在埃菲尔铁塔旁。' }),
      backTo('jan31-paris-stay', 'paris-stay'),
    ],
    '2027-02-01': [
      checkOut('feb01-paris-checkout', 'paris-stay', '11:00 前'),
      sight('feb01-orangerie', "Musée de l'Orangerie（橘园美术馆）", "Musée de l'Orangerie, Paris", [2.32266, 48.86377], morning),
      { ...train('feb01-paris-munich', 'paris-munich-train', '在 SNCF 查看，预订号为 NZKP76', '12 号车厢 201、202、203 座\n开车前 2 分钟停止上车'), country: null },
      { ...checkIn('feb01-munich-stay', 'munich-stay', '21:36 到站后'), country: 'DE' },
    ],
  },
  DE: {
    '2027-02-02': [
      ride('feb02-munich-fussen', '慕尼黑中央车站', '福森车站'),
      sight('feb02-neuschwanstein', 'Schloss Neuschwanstein（新天鹅堡）', 'Schloss Neuschwanstein, Schwangau', [10.7497, 47.55755]),
      sight('feb02-alpsee', 'Alpsee（阿尔卑斯湖）', 'Alpsee, Schwangau', [10.72132, 47.54896]),
      ride('feb02-fussen-munich', '福森车站', '慕尼黑中央车站'),
      backTo('feb02-munich-stay', 'munich-stay'),
    ],
    '2027-02-03': [
      sight('feb03-marienplatz', 'Marienplatz（玛利亚广场、圣母教堂）', 'Marienplatz, München', [11.57593, 48.13703]),
      sight('feb03-viktualienmarkt', 'Viktualienmarkt（谷物市场）', 'Viktualienmarkt, München', [11.57618, 48.13552]),
      sight('feb03-english-garden', 'Englischer Garten（英国花园）', 'Englischer Garten, München', [11.5918, 48.15614]),
      backTo('feb03-munich-stay', 'munich-stay'),
    ],
  },
  IT: {
    '2027-02-04': [
      { ...train('feb04-munich-bolzano', 'munich-bolzano-train', '在 ÖBB 查看，预订号为 0896 1245 8021 0151', '21 号车厢 122、123、124 座，静音区\n限乘本车次，需带护照\n车票打印成 A4 纸'), country: null },
      sight('feb04-sixt-pickup', 'SIXT 取车', 'Via Dr. Julius Perathoner 3, 39100 Bolzano, Italy', [11.35525, 46.49677], {
        startsAt: '12:00', addressLabel: '取车地址', detail: '市中心有 ZTL 限行区，不要开进去。', reservationStatus: '已预定',
        reservation: { reference: sixt, note: '02.04 12:00 取车，02.07 06:30 还车\n紧凑型自动挡，全险，含雪链\n共 439.83 欧元，取车时另冻结 300 欧元押金\n带驾照原件、国际驾照、护照和本人信用卡\n预订最多保留 1 小时' },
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
        startsAt: '06:30', addressLabel: '还车地址', detail: '还车点和取车点不同，还完要赶 07:12 的火车。', reservationStatus: '已预定',
        reservation: { reference: sixt, note: '02.07 06:30 还车' },
      }),
      train('feb07-bolzano-florence', 'bolzano-florence-train', '在 Trenitalia 查看，预订号为 EHML3N', '1 号车厢 12A、13A、13B 座\n不可改签或退票\n开车前 1 分钟关门'),
      sight('feb07-duomo', 'Duomo di Firenze（圣母百花大教堂）', 'Cattedrale di Santa Maria del Fiore, Firenze', [11.25657, 43.7731], afternoon),
      sight('feb07-signoria', 'Piazza della Signoria（领主广场）', 'Piazza della Signoria, Firenze', [11.25586, 43.76957], afternoon),
      sight('feb07-ponte-vecchio', 'Ponte Vecchio（老桥）', 'Ponte Vecchio, Firenze', [11.25316, 43.76803], afternoon),
      sight('feb07-michelangelo', 'Piazzale Michelangelo（米开朗基罗广场）', 'Piazzale Michelangelo, Firenze', [11.26512, 43.76312], afternoon),
      checkIn('feb07-florence-stay', 'florence-stay', '15:00 – 19:00'),
    ],
    '2027-02-08': [
      ride('feb08-florence-pisa', '佛罗伦萨新圣母车站', '比萨中央车站', { mode: '铁路' }),
      sight('feb08-pisa', 'Torre di Pisa（比萨斜塔、奇迹广场）', 'Torre di Pisa, Pisa', [10.39663, 43.72302]),
      ride('feb08-pisa-florence', '比萨中央车站', '佛罗伦萨新圣母车站', { mode: '铁路' }),
      sight('feb08-accademia', "Galleria dell'Accademia（学院美术馆）", "Galleria dell'Accademia, Firenze", [11.25876, 43.77692]),
      backTo('feb08-florence-stay', 'florence-stay'),
    ],
    '2027-02-09': [
      checkOut('feb09-florence-checkout', 'florence-stay', '10:00 前'),
      train('feb09-florence-rome', 'florence-rome-train', '在 Italo 查看，预订号为 BHL1SQ', '9 号车厢 1、2、3 座\n行李不超过 75 × 53 × 30 厘米\n开车前 2 分钟停止上车'),
      sight('feb09-pantheon', 'Pantheon（万神殿）', 'Pantheon, Roma', [12.47683, 41.89862], afternoon),
      sight('feb09-trevi', 'Fontana di Trevi（特雷维喷泉）', 'Fontana di Trevi, Roma', [12.48328, 41.90098], afternoon),
      sight('feb09-spanish-steps', 'Piazza di Spagna（西班牙台阶）', 'Piazza di Spagna, Roma', [12.48212, 41.90575], afternoon),
      checkIn('feb09-rome-stay', 'rome-stay', '15:00 后'),
    ],
    '2027-02-10': [
      sight('feb10-vatican-museums', 'Musei Vaticani（梵蒂冈博物馆、西斯廷礼拜堂）', 'Musei Vaticani, Città del Vaticano', [12.45274, 41.90624], {
        startsAt: '08:30', reservationStatus: '已预定',
        reservation: { reference: '在梵蒂冈博物馆官网查看，预订号为 2L4AYUUIA7IJCENKJ', note: '02.10 08:30 入场，3 张成人票\n从 Viale Vaticano 正门右侧的预约通道进，走 1 号通道\n实名票，带身份证件\n只限当天该时段，不可退票' },
      }),
      sight('feb10-st-peter', 'Basilica di San Pietro（圣彼得大教堂）', 'Basilica di San Pietro, Città del Vaticano', [12.45371, 41.90216]),
      backTo('feb10-rome-stay', 'rome-stay'),
    ],
    '2027-02-11': [
      sight('feb11-colosseum', 'Colosseo（罗马斗兽场）', 'Colosseo, Roma', [12.49238, 41.89026]),
      sight('feb11-forum', 'Foro Romano（古罗马广场）', 'Foro Romano, Roma', [12.48419, 41.89181]),
      sight('feb11-borghese', 'Galleria Borghese（博尔盖塞美术馆）', 'Galleria Borghese, Roma', [12.49211, 41.91411]),
      backTo('feb11-rome-stay', 'rome-stay'),
    ],
    '2027-02-12': [
      ride('feb12-rome-pompeii', '罗马特米尼车站', '庞贝古城'),
      sight('feb12-pompeii', 'Pompei（庞贝古城）', 'Scavi di Pompei, Porta Marina', [14.48193, 40.74848]),
      ride('feb12-pompeii-rome', '庞贝古城', '罗马特米尼车站'),
      backTo('feb12-rome-stay', 'rome-stay'),
    ],
    '2027-02-13': [
      ride('feb13-airport-taxi', '罗马住宿', '菲乌米奇诺机场', { mode: '出租车', timeNote: '清晨', title: '打车去菲乌米奇诺机场', detail: '航班从 T3 出发。' }),
      flight('feb13-fco-doh', 'rome-doha-flight', 'QR116', '在卡塔尔航空查看，预订号为 9O6MMU', { detail: '在多哈中转过夜，约 17 小时。' }),
    ],
    '2027-02-14': [flight('feb14-doh-hkg', 'doha-hongkong-flight', 'QR816', '在卡塔尔航空查看，预订号为 9O6MMU')],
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
  // Same lists as the Netherlands, Iceland and Norway trip.
  documentChecklist: autumnJourney.documentChecklist,
  packingChecklistGroups: autumnJourney.packingChecklistGroups,
  visits: [
    { country: 'FR', startsOn: '2027-01-30', endsOn: '2027-02-01', regions: [
      region('paris', 'Paris', '巴黎', [2.3522, 48.8566], ['2027-01-30', '2027-01-31', '2027-02-01'], '塞纳河两岸、博物馆与蒙马特'),
    ] },
    { country: 'DE', startsOn: '2027-02-01', endsOn: '2027-02-04', regions: [
      region('munich', 'Munich', '慕尼黑', [11.5755, 48.1372], ['2027-02-01', '2027-02-02', '2027-02-03'], '老城与英国花园'),
      region('fussen', 'Füssen', '福森', [10.7497, 47.5576], ['2027-02-02'], '新天鹅堡与阿尔卑斯湖'),
    ] },
    { country: 'IT', startsOn: '2027-02-04', endsOn: '2027-02-13', regions: [
      region('dolomites', 'Dolomites', '多洛米蒂', [11.72, 46.6], ['2027-02-04', '2027-02-05', '2027-02-06'], '富内斯山谷、Seceda 与 Plose'),
      region('florence', 'Florence', '佛罗伦萨', [11.2558, 43.7696], ['2027-02-07', '2027-02-08', '2027-02-09'], '老城与学院美术馆'),
      region('pisa', 'Pisa', '比萨', [10.3966, 43.723], ['2027-02-08'], '比萨斜塔'),
      region('rome', 'Rome', '罗马', [12.4964, 41.9028], ['2027-02-09', '2027-02-10', '2027-02-11', '2027-02-12', '2027-02-13'], '古罗马遗迹与梵蒂冈'),
      region('pompeii', 'Pompeii', '庞贝', [14.4819, 40.7485], ['2027-02-12'], '庞贝古城'),
    ] },
  ],
};
