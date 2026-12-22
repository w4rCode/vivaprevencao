import { useState, type FormEvent } from 'react';
import { CheckCircle2, RotateCcw, Trash2 } from 'lucide-react';
import { closingLabels, closingReasons, OTHER_REASON, type Closing } from './closing';

export default function ClosePatient({
  name,
  closing,
  onChange,
}: {
  name: string;
  closing?: Closing;
  onChange: (closing: Closing | null) => void;
}) {
  const [kind, setKind] = useState<Closing['kind'] | null>(null);
  const [reason, setReason] = useState('');
  const [other, setOther] = useState('');
  const [tried, setTried] = useState(false);
  const choose = (next: Closing['kind']) => {
    setKind(next);
    setReason('');
    setOther('');
    setTried(false);
  };
  const text = reason === OTHER_REASON ? other.trim() : reason;

  if (closing && !kind)
    return (
      <div className="close-patient">
        <p>
          <strong>{closingLabels[closing.kind]}.</strong> Motivo: {closing.reason}.
        </p>
        <button className="button secondary" onClick={() => onChange(null)}>
          <RotateCcw size={18} /> Apagar encerramento e reabrir acompanhamento
        </button>
        <button
          className="text-button"
          onClick={() => {
            setKind(closing.kind);
            const known = (closingReasons[closing.kind] as readonly string[]).includes(
              closing.reason,
            );
            setReason(known ? closing.reason : OTHER_REASON);
            setOther(known ? '' : closing.reason);
          }}
        >
          Editar encerramento
        </button>
      </div>
    );
  if (!kind)
    return (
      <div className="close-patient row">
        <button className="button secondary" onClick={() => choose('concluido')}>
          <CheckCircle2 size={18} /> Marcar como concluído
        </button>
        <button className="button secondary" onClick={() => choose('excluido')}>
          <Trash2 size={18} /> Excluir paciente
        </button>
      </div>
    );
  const save = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (text) onChange({ kind, reason: text });
  };
  return (
    <form className="close-patient" onSubmit={save} noValidate>
      <h4>
        {kind === 'concluido'
          ? `Concluir o acompanhamento de ${name}?`
          : `Excluir ${name} do acompanhamento?`}
      </h4>
      <label className="profile-field">
        Motivo
        <select value={reason} onChange={(e) => setReason(e.target.value)} autoFocus>
          <option value="">Escolha o motivo</option>
          {closingReasons[kind].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      {reason === OTHER_REASON && (
        <label className="profile-field">
          Qual motivo?
          <input value={other} onChange={(e) => setOther(e.target.value)} maxLength={120} />
        </label>
      )}
      {tried && !text && (
        <p className="close-error" role="alert">
          Informe o motivo para continuar.
        </p>
      )}
      <p className="muted">
        A pessoa sai das prioridades, da agenda e dos indicadores. Ela fica em Encerrados, e você
        pode trazê-la de volta.
      </p>
      <div className="row">
        <button className="button primary" type="submit">
          {closing
            ? 'Salvar alterações do encerramento'
            : kind === 'concluido'
              ? 'Concluir acompanhamento'
              : 'Excluir paciente'}
        </button>
        <button className="button secondary" type="button" onClick={() => setKind(null)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
