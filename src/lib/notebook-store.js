import { notebookAssets, validateNotebook } from './notebook.js';
import { recordChange, retainedDocuments, switchVersion } from './notebook-versions.js';
import legacyAutumnDetails from '../data/legacy-autumn-event-details.json' with { type: 'json' };

let connection;
function database() {
  if (!connection) connection = new Promise((resolve, reject) => {
    const request = indexedDB.open('across-notebooks', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('notebooks', { keyPath: 'id' });
      request.result.createObjectStore('photos');
    };
    request.onsuccess = () => {
      request.result.onversionchange = () => { request.result.close(); connection = undefined; };
      resolve(request.result);
    };
    request.onerror = () => { connection = undefined; reject(new Error('无法打开本机存储，请检查浏览器隐私和存储设置。')); };
  });
  return connection;
}

async function change(id, operation) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['notebooks', 'photos'], 'readwrite');
    const books = tx.objectStore('notebooks'), photos = tx.objectStore('photos');
    let result, failure;
    const get = books.get(id);
    get.onsuccess = () => {
      try { result = operation(get.result, books, photos); }
      catch (error) { failure = error; tx.abort(); }
    };
    tx.oncomplete = () => resolve(result);
    tx.onabort = tx.onerror = () => reject(failure ?? new Error('保存失败，可能是本机存储空间不足。请释放空间后重试。'));
  });
}

// Only update exact legacy defaults, without retaining old booking identifiers.
const OLD_BOOKING_REFERENCES = new Set([
  '50:ea38747', '49:1a94f1e3', '40:aa77797b', '36:19d776d9',
  '15:a451d111', '15:25fa5223', '21:fdef0841',
]);

const oldTransferDescriptions = {
  'sep24-hkg-tpe-ams': '台北中转 3h 25m，行李直挂。',
  'oct01-kef-svj': '在博多取行李并重新托运。',
  'oct06-osl-bkk-hkg': '曼谷转机仅 1h 45m，行李直挂。',
};

// Match old bundled text without publishing obsolete booking notes in the migration table.
function detailFingerprint(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return text.length + ':' + (hash >>> 0).toString(16);
}

// Refresh the three linked Paris cards and the stay summary in already-edited
// notebooks. Only replace fields that still match the original booking.
function refreshParisStay(document, seed, seedEvents) {
  const stay = document.stays.find(item => item.id === 'paris-stay');
  const fresh = seed.stays.find(item => item.id === 'paris-stay');
  if (!fresh || fresh.reservation === '—') return false;
  const matches = (value, hash) => typeof value === 'string' && detailFingerprint(value) === hash;
  const oldAddress = value => matches(value, '45:b6888486');
  const oldReference = value => matches(value, '27:cd160d2');
  let changed = false;
  if (stay && oldReference(stay.reservation)) {
    stay.reservation = fresh.reservation;
    if (oldAddress(stay.navigation)) {
      stay.navigation = fresh.navigation;
      stay.coordinates = [...fresh.coordinates];
    }
    if (matches(stay.note, '17:ce7a2320')) stay.note = fresh.note;
    if (stay.checkIn === '01.30 15:00 后') stay.checkIn = fresh.checkIn;
    if (stay.checkOut === '02.01 11:00 前') stay.checkOut = fresh.checkOut;
    changed = true;
  }
  for (const day of document.days) for (const event of day.events) {
    const bundled = seedEvents.get(event.id);
    if (bundled?.reservation?.reference !== fresh.reservation || !oldReference(event.reservation?.reference)) continue;
    event.reservation.reference = fresh.reservation;
    if (matches(event.reservation.note, '51:3c9c8d41')) event.reservation.note = bundled.reservation.note;
    if (oldAddress(event.navigation)) {
      event.navigation = bundled.navigation;
      event.location = structuredClone(bundled.location);
    }
    if (event.timeNote === '15:00 后' || event.timeNote === '11:00 前') event.timeNote = bundled.timeNote;
    changed = true;
  }
  return changed;
}

function refreshBundledEventFields(document, seed) {
  const seedEvents = new Map(seed.days.flatMap(day => day.events.map(event => [event.id, event])));
  let changed = seed.id === 'france-germany-italy' && refreshParisStay(document, seed, seedEvents);
  for (const day of document.days) for (const event of day.events) {
    const bundled = seedEvents.get(event.id);
    if (!bundled) continue;
    if (seed.id === '2026-netherlands-iceland-norway' && typeof event.detail === 'string' && Object.hasOwn(legacyAutumnDetails, event.id) && legacyAutumnDetails[event.id].includes(detailFingerprint(event.detail))) {
      event.detail = bundled.detail ?? '';
      changed = true;
    }
    // Older saved flight cards kept transfer information only in the description.
    if (bundled.flightConnections?.length && event.flightLegs?.length === bundled.flightLegs?.length &&
        event.flightLegs.every((leg, i) => ['from', 'to', 'depart', 'arrive'].every(key => leg[key] === bundled.flightLegs[i][key]))) {
      if (!event.flightConnections?.length) {
        event.flightConnections = [...bundled.flightConnections];
        changed = true;
      }
      if (oldTransferDescriptions[event.id] === event.detail && event.detail) {
        event.detail = '';
        changed = true;
      }
    }
    const fresh = bundled.reservation;
    if (fresh && OLD_BOOKING_REFERENCES.has(detailFingerprint(event.reservation?.reference ?? ''))) { event.reservation = structuredClone(fresh); changed = true; }
  }
  return changed;
}

export function openNotebook(seed) {
  return change(seed.id, (stored, books) => {
    if (stored?.deletedAt) throw new Error('这趟行程已删除。');
    // A copy nobody has edited yet follows the bundled itinerary, so fixes to the seed reach it.
    if (stored && stored.localRevision === 0 && !stored.updatedAt && !stored.history?.length) {
      const refreshed = { ...stored, document: validateNotebook(structuredClone(seed)) };
      books.put(refreshed);
      return refreshed;
    }
    if (stored) {
      validateNotebook(stored.document);
      if (refreshBundledEventFields(stored.document, seed)) books.put(stored);
      return stored;
    }
    const record = { id: seed.id, document: validateNotebook(structuredClone(seed)), localRevision: 0, history: [], updatedAt: null };
    books.put(record);
    return record;
  });
}

function requireRevision(stored, expected) {
  if (stored?.deletedAt) throw new Error('这趟行程已在另一页面删除。');
  if (!stored || stored.localRevision !== expected) throw new Error('另一页面已修改这本旅行本。请关闭编辑框并刷新，再重新修改；本次输入尚未保存。');
}

function retainedPhotoIds(record) {
  return new Set(retainedDocuments(record).flatMap(book => notebookAssets(book).map(asset => asset.id)));
}

function collectPhotos(record, store) {
  const retained = retainedPhotoIds(record);
  const prefix = `${record.id}/`;
  const cursor = store.openCursor(IDBKeyRange.bound(prefix, `${prefix}\uffff`));
  cursor.onsuccess = () => {
    const entry = cursor.result;
    if (!entry) return;
    if (!retained.has(String(entry.key).slice(prefix.length))) entry.delete();
    entry.continue();
  };
}

export function writeNotebook(id, expected, document, label, files = [], options = {}) {
  validateNotebook(document);
  if (document.id !== id) throw new Error('旅行本编号不一致。');
  return change(id, (stored, books, photos) => {
    requireRevision(stored, expected);
    const next = { ...recordChange(stored, document, { label, source: options.source, groupId: options.groupId ?? null }), localRevision: stored.localRevision + 1, updatedAt: new Date().toISOString() };
    files.forEach(({ id: photoId, blob }) => photos.put(blob, `${id}/${photoId}`));
    books.put(next);
    collectPhotos(next, photos);
    return next;
  });
}

/** Switch the visible document to another saved version (see notebook-versions.js). */
export function switchNotebookVersion(id, expected, versionId) {
  return change(id, (stored, books) => {
    requireRevision(stored, expected);
    const next = { ...switchVersion(stored, versionId), localRevision: stored.localRevision + 1, updatedAt: new Date().toISOString() };
    validateNotebook(next.document);
    books.put(next);
    return next;
  });
}

export function deleteNotebook(id, expected) {
  return change(id, (stored, books, photos) => {
    requireRevision(stored, expected);
    const deletedAt = new Date().toISOString();
    // Keep a tombstone so public seed data and stale tabs cannot recreate it.
    const deleted = { id, document: null, deletedAt, updatedAt: deletedAt, localRevision: stored.localRevision + 1, history: [] };
    books.put(deleted);
    const prefix = `${id}/`;
    const cursor = photos.openCursor(IDBKeyRange.bound(prefix, `${prefix}\uffff`));
    cursor.onsuccess = () => { const entry = cursor.result; if (entry) { entry.delete(); entry.continue(); } };
    return deleted;
  });
}

export async function readPhoto(bookId, id) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = db.transaction('photos').objectStore('photos').get(`${bookId}/${id}`);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('照片无法读取，请刷新重试。'));
  });
}

export async function listNotebooks() {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = db.transaction('notebooks').objectStore('notebooks').getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('旅行本列表无法读取，请刷新重试。'));
  });
}
