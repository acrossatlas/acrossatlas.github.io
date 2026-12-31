import { useState } from 'react';
import { Check, Pencil } from 'lucide-react';
import { deleteEvent, reorderEvent, saveEvent } from '../lib/notebook.js';
import ItineraryEditor from './ItineraryEditor';

export function EditModeButton({ editing, onChange, disabled }) {
  const Icon = editing ? Check : Pencil;
  return <button type="button" className={'btn btn--sm ' + (editing ? 'btn--primary' : 'btn--secondary')}
    disabled={disabled} onClick={() => onChange(!editing)}>
    <Icon aria-hidden="true" />{editing ? '完成' : '编辑'}
  </button>;
}

// Both detail pages write to the same notebook, with the same revision and attachment checks.
export function useItineraryEditing(notebook, defaultCountry, onSaved) {
  const book = notebook.record?.document ?? notebook.seed;
  const [editor, setEditor] = useState(null);
  function openEditor(dayId, event) {
    const country = defaultCountry ?? book.days.find(day => day.id === dayId)?.events.find(event => event.country)?.country;
    setEditor({ dayId, event, country, id: event?.id ?? crypto.randomUUID(), groupId: crypto.randomUUID(), revision: notebook.current.current.localRevision });
  }
  function requireUnchanged(revision) {
    if (notebook.current.current.localRevision !== revision) throw new Error('内容已在另一页面发生变化。本次修改尚未保存，请保留输入并重新核对。');
  }
  async function saveItinerary(dayId, fields, revision, files) {
    requireUnchanged(revision);
    const record = await notebook.commit(book => saveEvent(book, dayId, fields, editor.id, !editor.event), editor.event ? `修改 ${fields.title}` : `添加 ${fields.title}`, files, { groupId: editor.groupId });
    onSaved?.(dayId);
    return record.localRevision;
  }
  async function removeItinerary(revision) {
    requireUnchanged(revision);
    if (!notebook.current.current.document.days.some(day => day.events.some(event => event.id === editor.id))) return;
    await notebook.commit(book => deleteEvent(book, editor.id), '删除行程');
  }
  function reorder(dayId, id, target, position) {
    return notebook.commit(book => reorderEvent(book, dayId, id, target, position), '拖动调整行程顺序');
  }
  return { openEditor, reorder, requireUnchanged, dialog: editor && <ItineraryEditor key={editor.id} selection={editor} book={book} onClose={() => setEditor(null)} onSave={saveItinerary} onDelete={removeItinerary} /> };
}
