import { useEffect, useState } from 'react';
import { readPhoto } from '../lib/notebook-store.js';

/* Booking PDFs carry names and scannable codes, so they never enter the repository or the public site.
   They come from two private places: files uploaded in the editor (this browser's storage) and, in local
   preview only, the git-ignored bookings/ folder, whose index.json maps an event id to [{ name, file }]. */
let localIndex;
function localFiles(eventId) {
  if (!import.meta.env.DEV) return Promise.resolve([]);
  localIndex ??= fetch('/bookings/index.json').then(response => response.json()).catch(() => ({}));
  return localIndex.then(index => (index[eventId] ?? []).map(({ name, file }) => ({ id: file, name, type: 'application/pdf', url: `/bookings/${file}` })));
}

async function uploadedFiles(bookId, attachments) {
  const files = await Promise.all(attachments.map(async ({ id, name, type }) => {
    const blob = await readPhoto(bookId, id).catch(() => null);
    return blob && { id, name, type, url: URL.createObjectURL(blob), revoke: true };
  }));
  return files.filter(Boolean);
}

export function useBookingFiles(event, bookId) {
  const [files, setFiles] = useState([]);
  const id = event?.id, attachments = event?.attachments;
  useEffect(() => {
    let live = true, made = [];
    const release = () => made.forEach(file => file.revoke && URL.revokeObjectURL(file.url));
    Promise.all([bookId && attachments?.length ? uploadedFiles(bookId, attachments) : [], localFiles(id)]).then(groups => {
      made = groups.flat();
      if (live) setFiles(made); else release();
    });
    return () => { live = false; release(); };
  }, [id, attachments, bookId]);
  return files;
}

/** The same local files in the editor's 凭证 field. They live in a folder, not in the notebook, so they have no remove button. */
export function LocalBookingFiles({ event }) {
  const files = useBookingFiles(event && { id: event.id });
  if (!files.length) return null;
  return <ul className="booking-attachments">{files.map(file => <li className="booking-attachment" key={file.id}><a href={file.url} target="_blank" rel="noopener noreferrer">{file.name}</a></li>)}</ul>;
}

/** The 凭证 row: one file shows its name, several switch the preview below. */
export function BookingFileNames({ files, selected, onSelect }) {
  return <span className="booking-file-names">
    {files.length === 1 ? <span>{files[0].name}</span>
      : files.map(file => <button type="button" key={file.id} aria-pressed={file.id === selected.id} onClick={() => onSelect(file.id)}>{file.name}</button>)}
    <a className="reservation-link" href={selected.url} target="_blank" rel="noopener noreferrer">打开 ↗</a>
  </span>;
}

export function BookingFilePreview({ file }) {
  return file.type === 'application/pdf'
    ? <div className="booking-file-preview"><iframe key={file.id} title={file.name} src={`${file.url}#toolbar=0&navpanes=0&view=FitH`} /></div>
    : <img className="booking-file-preview is-image" src={file.url} alt={file.name} />;
}
