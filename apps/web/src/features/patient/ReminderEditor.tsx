import { useState, type FormEvent } from 'react';
import Dialog from '../../components/Dialog';
import type { PatientEntry } from './PatientAgenda';
export default function ReminderEditor({
  entry,
  onSave,
  onClose,
}: {
  entry: PatientEntry;
  onSave: (entry: PatientEntry) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(entry.title);
  const [date, setDate] = useState(entry.date);
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (title.trim() && date) onSave({ ...entry, title: title.trim(), date });
  };
  return (
    <Dialog title="Editar lembrete" onClose={onClose}>
      <form className="profile-form" onSubmit={save}>
        <label className="profile-field">
          Lembrete
          <input required value={title} onChange={(event) => setTitle(event.target.value)} />
        </label>
        <label className="profile-field">
          Data
          <input
            required
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <button className="button primary" type="submit">
          Salvar alterações
        </button>
      </form>
    </Dialog>
  );
}
