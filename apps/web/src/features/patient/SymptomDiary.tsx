import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { SymptomEntry } from './symptomDiary';

const blank = { symptom: '', onset: '', frequency: '', changes: '' };
export default function SymptomDiary({ entries, onChange }: { entries: SymptomEntry[]; onChange: (entries: SymptomEntry[]) => void }) {
  const [draft, setDraft] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const reset = () => { setDraft(blank); setEditing(null); };
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!draft.symptom.trim()) return;
    const entry = { ...draft, symptom: draft.symptom.trim(), id: editing ?? crypto.randomUUID() };
    onChange(editing ? entries.map(item => item.id === editing ? entry : item) : [...entries, entry]);
    reset();
  };
  return <section className="symptom-diary" aria-labelledby="diary-title">
    <h3 id="diary-title">Diário de sintomas</h3>
    <div className="summary-no-print"><p>Registre cada sintoma e o que percebeu ao longo do tempo. Os registros entram automaticamente neste resumo e na impressão.</p>
      <form className="diary-form" onSubmit={save}>
        <label htmlFor="diary-symptom">Qual sintoma você quer registrar? <span>(obrigatório)</span></label>
        <input id="diary-symptom" required value={draft.symptom} onChange={event => setDraft({ ...draft, symptom: event.target.value })} placeholder="Descreva com suas palavras" />
        <div className="diary-form-grid"><label htmlFor="diary-onset">Quando começou?<input id="diary-onset" type="date" value={draft.onset} onChange={event => setDraft({ ...draft, onset: event.target.value })}/><small>Se não souber a data, deixe em branco.</small></label>
        <label htmlFor="diary-frequency">Com que frequência aparece?<input id="diary-frequency" value={draft.frequency} onChange={event => setDraft({ ...draft, frequency: event.target.value })} placeholder="Ex.: às vezes, diariamente, à noite" /></label></div>
        <label htmlFor="diary-changes">O que mudou desde que começou?</label>
        <textarea id="diary-changes" rows={3} value={draft.changes} onChange={event => setDraft({ ...draft, changes: event.target.value })} placeholder="Conte se mudou, melhorou, piorou ou se percebeu algo diferente" />
        <div className="diary-actions"><button className="button primary" type="submit" disabled={!draft.symptom.trim()}><Plus size={18}/>{editing ? 'Salvar alterações' : 'Adicionar ao diário'}</button>{editing && <button className="button secondary" type="button" onClick={reset}>Cancelar edição</button>}</div>
        <p className="muted">Use dados fictícios. O diário fica nesta sessão, sem diagnóstico ou interpretação automática.</p>
      </form>
    </div>
    <p role="status" className="summary-no-print">{entries.length} {entries.length === 1 ? 'registro no diário' : 'registros no diário'}</p>
    {entries.length ? <ol className="diary-list">{entries.map(entry => <li key={entry.id}><h4>{entry.symptom}</h4><dl><div><dt>Quando começou</dt><dd>{entry.onset ? entry.onset.split('-').reverse().join('/') : 'Não informado'}</dd></div><div><dt>Frequência</dt><dd>{entry.frequency || 'Não informada'}</dd></div><div><dt>Mudanças percebidas</dt><dd>{entry.changes || 'Não informadas'}</dd></div></dl><div className="diary-actions summary-no-print"><button className="text-button" type="button" onClick={() => { setEditing(entry.id); setDraft({ symptom: entry.symptom, onset: entry.onset, frequency: entry.frequency, changes: entry.changes }); document.getElementById('diary-symptom')?.focus(); }} aria-label={`Editar registro: ${entry.symptom}`}><Pencil size={16}/>Editar</button><button className="text-button" type="button" onClick={() => { onChange(entries.filter(item => item.id !== entry.id)); if (editing === entry.id) reset(); }} aria-label={`Remover registro: ${entry.symptom}`}><Trash2 size={16}/>Remover</button></div></li>)}</ol> : <p>Nenhum sintoma registrado no diário.</p>}
  </section>;
}
