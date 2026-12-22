import { properName } from '../../components/properName';
import { useState, type FormEvent } from 'react';
import Dialog from '../../components/Dialog';
import type { Report } from './types';
export default function EditReportDialog({
  report,
  onSave,
  onClose,
}: {
  report: Report;
  onSave: (report: Report) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(report);
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (draft.name.trim() && draft.age >= 1 && draft.age <= 120)
      onSave({ ...draft, name: properName(draft.name), seen: false });
  };
  return (
    <Dialog title="Editar relato recebido" onClose={onClose} wide>
      <form className="profile-form" onSubmit={save}>
        <label className="profile-field">
          Nome
          <input
            required
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          />
        </label>
        <label className="profile-field">
          Idade
          <input
            required
            type="number"
            min={1}
            max={120}
            value={draft.age}
            onChange={(event) => setDraft({ ...draft, age: Number(event.target.value) })}
          />
        </label>
        <label className="profile-field">
          Cidade
          <input
            value={draft.place}
            onChange={(event) => setDraft({ ...draft, place: event.target.value })}
          />
        </label>
        <label className="profile-field">
          Sintomas e observações
          <textarea
            rows={7}
            value={draft.symptoms}
            onChange={(event) => setDraft({ ...draft, symptoms: event.target.value })}
          />
        </label>
        <label className="profile-field">
          Perguntas
          <textarea
            rows={3}
            value={draft.questions}
            onChange={(event) => setDraft({ ...draft, questions: event.target.value })}
          />
        </label>
        <button className="button primary" type="submit">
          Salvar alterações do relato
        </button>
      </form>
    </Dialog>
  );
}
