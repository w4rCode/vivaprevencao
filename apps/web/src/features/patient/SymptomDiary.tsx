import { useState, type FormEvent } from 'react';
import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  ALERT_COUNT,
  alertDays,
  brDate,
  newAlert,
  type AlertDay,
  type Level,
  type SymptomEntry,
} from './diaryRecords';
import SymptomHistory, { today } from './SymptomHistory';
import { Choice } from './PreventionParts';
import { usePersisted } from '../../components/usePersisted';
import SymptomAlert from './SymptomAlert';
import type { Place } from './CityPicker';
import { notifyAction } from '../../components/ActionNotice';

const suggestions = [
  'Vômito',
  'Enjoo',
  'Dor',
  'Febre',
  'Cansaço',
  'Sangramento',
  'Falta de apetite',
];
const blank = () => ({
  symptom: '',
  /** Suggestions marked together, saved as one record each. */
  picked: [] as string[],
  day: today(),
  level: '1' as '1' | '2' | '3',
  onset: '',
  frequency: '',
  changes: '',
});

export default function SymptomDiary({
  entries,
  onChange,
  owner = 'guest',
  place = null,
  onPlace = () => {},
}: {
  entries: SymptomEntry[];
  onChange: (entries: SymptomEntry[]) => void;
  /** Whose draft this is. */
  owner?: string;
  place?: Place | null;
  onPlace?: (place: Place | null) => void;
}) {
  // What is being written stays saved while the person visits other pages.
  const [form, setForm] = usePersisted(`anotando:${owner}`, {
    draft: blank(),
    editing: null as string | null,
  });
  const { draft } = form;
  const editing = entries.some((item) => item.id === form.editing) ? form.editing : null;
  const setDraft = (next: ReturnType<typeof blank>) => setForm({ draft: next, editing });
  const reset = () => setForm({ draft: blank(), editing: null });
  const [alert, setAlert] = useState<AlertDay | null>(null);
  const latestAlert = alertDays(entries)[0];
  const focusForm = () => document.getElementById('diary-symptom')?.focus();
  const written = draft.symptom.trim();
  const names = editing
    ? [written].filter(Boolean)
    : [
        ...draft.picked,
        ...(written && !draft.picked.some((name) => name.toLowerCase() === written.toLowerCase())
          ? [written]
          : []),
      ];
  const toggle = (symptom: string) =>
    setDraft(
      editing
        ? { ...draft, symptom }
        : {
            ...draft,
            picked: draft.picked.includes(symptom)
              ? draft.picked.filter((name) => name !== symptom)
              : [...draft.picked, symptom],
          },
    );
  const ready = names.length > 0 && draft.day !== '' && draft.day <= today();
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    const { picked: _picked, ...details } = draft;
    const added = names.map((symptom, index): SymptomEntry => ({
      ...details,
      symptom,
      changes: draft.changes.trim(),
      frequency: draft.frequency.trim(),
      level: Number(draft.level) as Level,
      id: editing ?? `diario-${Date.now()}-${index}-${Math.random().toString(36).slice(2)}`,
    }));
    const next = [...entries.filter((item) => item.id !== editing), ...added].sort((a, b) =>
      (a.day ?? '').localeCompare(b.day ?? ''),
    );
    onChange(next);
    setAlert(newAlert(entries, next, draft.day));
    notifyAction(
      editing
        ? 'Registro do diário editado. O resumo foi atualizado.'
        : added.length > 1
          ? `${added.length} sintomas anotados no diário em ${brDate(draft.day)}.`
          : `${added[0].symptom} anotado no diário em ${brDate(draft.day)}.`,
    );
    if (editing) reset();
    else setForm({ draft: { ...blank(), day: draft.day }, editing: null });
  };
  return (
    <section className="symptom-diary" aria-labelledby="diary-title">
      <h3 id="diary-title">Diário de sintomas</h3>
      <p className="summary-no-print">
        Cada quadradinho é um dia e escurece a cada sintoma anotado. Com {ALERT_COUNT} ou mais no
        mesmo dia, ou com um sintoma grave como sangramento, ele fica preto e mostramos onde buscar
        atendimento.
      </p>
      <SymptomHistory
        entries={entries}
        onPick={(day, empty) => {
          if (editing) return;
          setDraft({ ...draft, day });
          if (empty) focusForm();
        }}
        actions={(entry) => (
          <div className="diary-actions summary-no-print">
            <button
              className="text-button"
              type="button"
              onClick={() => {
                setForm({
                  editing: entry.id,
                  draft: {
                    symptom: entry.symptom,
                    picked: [],
                    day: entry.day ?? today(),
                    level: String(entry.level ?? 1) as '1' | '2' | '3',
                    onset: entry.onset,
                    frequency: entry.frequency,
                    changes: entry.changes,
                  },
                });
                focusForm();
              }}
              aria-label={`Editar registro: ${entry.symptom}`}
            >
              <Pencil size={16} />
              Editar
            </button>
            <button
              className="text-button"
              type="button"
              onClick={() => {
                onChange(entries.filter((item) => item.id !== entry.id));
                notifyAction('Registro do diário apagado. O resumo foi atualizado.');
                if (editing === entry.id) reset();
              }}
              aria-label={`Remover registro: ${entry.symptom}`}
            >
              <Trash2 size={16} />
              Remover
            </button>
          </div>
        )}
      >
        {latestAlert && (
          <button
            type="button"
            className="button secondary summary-no-print"
            onClick={() => setAlert(latestAlert)}
          >
            <MapPin size={18} /> Ver onde ser atendido
          </button>
        )}
        <form className="diary-form summary-no-print" onSubmit={save}>
          <label htmlFor="diary-symptom">O que você sentiu?</label>
          <input
            id="diary-symptom"
            maxLength={80}
            value={draft.symptom}
            onChange={(event) => setDraft({ ...draft, symptom: event.target.value })}
            placeholder={
              editing
                ? 'Escreva ou escolha abaixo'
                : 'Escreva um sintoma ou marque abaixo, um ou vários'
            }
          />
          <div className="diary-suggestions" role="group" aria-label="Sugestões de sintomas">
            {suggestions.map((symptom) => (
              <button
                key={symptom}
                type="button"
                aria-pressed={editing ? draft.symptom === symptom : draft.picked.includes(symptom)}
                onClick={() => toggle(symptom)}
              >
                {symptom}
              </button>
            ))}
          </div>
          <div className="diary-form-grid">
            <label htmlFor="diary-day">
              Em que dia?
              <input
                id="diary-day"
                type="date"
                required
                max={today()}
                value={draft.day}
                onChange={(event) => setDraft({ ...draft, day: event.target.value })}
              />
            </label>
            <fieldset className="diary-level">
              <legend>Quanto incomodou?</legend>
              <Choice
                name="diary-level"
                value={draft.level}
                options={[
                  ['1', 'Leve'],
                  ['2', 'Médio'],
                  ['3', 'Forte'],
                ]}
                onChange={(level) => setDraft({ ...draft, level })}
              />
            </fieldset>
          </div>
          <label htmlFor="diary-changes">Conte como foi</label>
          <textarea
            id="diary-changes"
            rows={2}
            value={draft.changes}
            onChange={(event) => setDraft({ ...draft, changes: event.target.value })}
            placeholder="Ex.: 2 vezes, depois do almoço. Melhorou à noite."
          />
          <details key={editing ?? 'novo'} open={Boolean(draft.onset || draft.frequency)}>
            <summary>Já vinha acontecendo antes?</summary>
            <div className="diary-form-grid">
              <label htmlFor="diary-onset">
                Quando começou?
                <input
                  id="diary-onset"
                  type="date"
                  max={today()}
                  value={draft.onset}
                  onChange={(event) => setDraft({ ...draft, onset: event.target.value })}
                />
              </label>
              <label htmlFor="diary-frequency">
                Com que frequência aparece?
                <input
                  id="diary-frequency"
                  value={draft.frequency}
                  onChange={(event) => setDraft({ ...draft, frequency: event.target.value })}
                  placeholder="Ex.: às vezes, todo dia, à noite"
                />
              </label>
            </div>
          </details>
          <div className="diary-actions">
            <button className="button primary" type="submit" disabled={!ready}>
              <Plus size={18} />
              {editing
                ? 'Salvar alterações'
                : names.length > 1
                  ? `Adicionar ${names.length} sintomas ao diário`
                  : 'Adicionar ao diário'}
            </button>
            {editing && (
              <button className="button secondary" type="button" onClick={reset}>
                Cancelar edição
              </button>
            )}
          </div>
        </form>
      </SymptomHistory>
      {alert && (
        <SymptomAlert {...alert} place={place} onPlace={onPlace} onClose={() => setAlert(null)} />
      )}
    </section>
  );
}
