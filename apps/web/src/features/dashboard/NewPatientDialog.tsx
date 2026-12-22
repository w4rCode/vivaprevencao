import { properName } from '../../components/properName';
import { reportSymptoms } from './intake';
import { useState, type FormEvent } from 'react';
import { UserPlus } from 'lucide-react';
import Dialog from '../../components/Dialog';
import GenderField, { genderLabel, noGender, type Gender } from '../entry/GenderField';
import { REFERENCE_DATE, statusLabels, units } from '../../data/demo';
import type { CareStatus, Patient } from '../../types';
import type { Report } from '../reports/types';

const exams = [
  'Mamografia',
  'Rastreamento do colo do útero',
  'Avaliação de rastreamento colorretal',
  'Avaliação urológica',
  'Avaliação de pele',
  'Avaliação de sintomas',
];

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

const plus = (date: string, days: number) => {
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
};

export default function NewPatientDialog({
  count,
  from,
  initialPatient,
  onClose,
  onSave,
}: {
  count: number;
  from?: Report | null;
  initialPatient?: Patient | null;
  onClose: () => void;
  onSave: (patient: Patient) => void;
}) {
  const [name, setName] = useState(initialPatient?.name ?? from?.name ?? '');
  const [ageText, setAgeText] = useState(
    initialPatient ? String(initialPatient.age) : from ? String(from.age) : '',
  );
  const [gender, setGender] = useState<Gender>(
    initialPatient?.gender
      ? {
          kind:
            initialPatient.gender.toLowerCase() === 'feminino'
              ? 'feminino'
              : initialPatient.gender.toLowerCase() === 'masculino'
                ? 'masculino'
                : 'outro',
          other: initialPatient.gender,
        }
      : (from?.gender ?? noGender),
  );
  const [unitId, setUnitId] = useState(initialPatient?.unitId ?? units[0].id);
  const [exam, setExam] = useState(
    initialPatient?.exam ?? (from ? 'Avaliação de sintomas' : exams[0]),
  );
  const [status, setStatus] = useState<CareStatus>(initialPatient?.status ?? 'pendente');
  const [visit, setVisit] = useState(initialPatient?.nextVisit ?? '');
  const [symptoms, setSymptoms] = useState(
    initialPatient
      ? (initialPatient.symptoms ?? initialPatient.story?.symptoms ?? []).join('\n')
      : from
        ? reportSymptoms(from).join('\n')
        : '',
  );
  const [notes, setNotes] = useState(
    initialPatient?.story?.story ?? (from ? 'Chegou pelo relato enviado no site.' : ''),
  );
  const [tried, setTried] = useState(false);
  const age = Number(ageText);
  const valid = name.trim().length > 1 && Number.isInteger(age) && age >= 1 && age <= 120;

  const save = (event: FormEvent) => {
    event.preventDefault();
    setTried(true);
    if (!valid) return;
    const felt = symptoms
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    onSave({
      ...initialPatient,
      id: initialPatient?.id ?? `VP-${2001 + count}`,
      name: properName(name),
      initials: initials(name),
      age,
      symptoms: felt,
      gender: genderLabel(gender),
      unitId,
      exam,
      status,
      dueDate: visit || initialPatient?.dueDate || plus(REFERENCE_DATE, 30),
      updatedAt: REFERENCE_DATE,
      nextVisit: visit || undefined,
      timeline: [
        ...(initialPatient?.timeline ?? []),
        {
          date: REFERENCE_DATE,
          title: initialPatient ? 'Cadastro atualizado' : 'Cadastro na unidade',
          description: initialPatient
            ? 'Dados do cadastro editados pela equipe nesta sessão.'
            : 'Cadastro feito pela equipe nesta sessão.',
          kind: 'completed',
        },
        ...(visit
          ? [
              {
                date: visit,
                title: 'Retorno agendado',
                description: exam,
                kind: 'pending' as const,
              },
            ]
          : []),
      ],
      story: {
        ...initialPatient?.story,
        condition:
          initialPatient?.story?.condition ??
          (felt.length ? 'Sintomas em avaliação' : 'Acompanhamento de prevenção'),
        cancer: initialPatient?.story?.cancer ?? false,
        exam,
        symptoms: felt.length ? felt : ['Nenhum sintoma relatado'],
        story: notes.trim() || 'Cadastro feito pela equipe. Ainda sem histórico anterior.',
        discovery: felt.length ? 'sintoma' : 'rastreamento',
        now: statusLabels[status],
        sessions:
          initialPatient?.story?.sessions ??
          (visit ? [{ date: visit, exam, result: 'Retorno agendado', kind: 'pending' }] : []),
      },
    });
  };

  return (
    <Dialog title={initialPatient ? 'Editar paciente' : 'Novo paciente'} onClose={onClose} wide>
      <form className="profile-form new-patient" onSubmit={save} noValidate>
        <div className="new-patient-row">
          <label className="profile-field">
            Nome completo
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          </label>
          <label className="profile-field short">
            Idade
            <input
              inputMode="numeric"
              value={ageText}
              onChange={(e) => setAgeText(e.target.value.replace(/\D/g, '').slice(0, 3))}
            />
          </label>
        </div>
        {tried && !valid && (
          <p className="welcome-error" role="alert">
            Preencha o nome e uma idade entre 1 e 120 anos.
          </p>
        )}
        <GenderField className="profile-field" value={gender} onChange={setGender} />
        <div className="new-patient-row">
          <label className="profile-field">
            Unidade
            <select value={unitId} onChange={(e) => setUnitId(e.target.value)}>
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name}
                </option>
              ))}
            </select>
          </label>
          <label className="profile-field">
            Exame ou acompanhamento
            <select value={exam} onChange={(e) => setExam(e.target.value)}>
              {!exams.includes(exam) && <option>{exam}</option>}
              {exams.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="new-patient-row">
          <label className="profile-field">
            Situação
            <select value={status} onChange={(e) => setStatus(e.target.value as CareStatus)}>
              {(Object.keys(statusLabels) as CareStatus[]).map((key) => (
                <option key={key} value={key}>
                  {statusLabels[key]}
                </option>
              ))}
            </select>
          </label>
          <label className="profile-field">
            Próximo retorno
            <input
              type="date"
              value={visit}
              min={REFERENCE_DATE}
              onChange={(e) => setVisit(e.target.value)}
            />
          </label>
        </div>
        <label className="profile-field">
          O que a pessoa sente
          <textarea
            rows={4}
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Um sintoma por linha. Ex.: caroço na mama há 2 meses"
          />
        </label>
        <label className="profile-field">
          Observações da equipe
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Como chegou à unidade, histórico na família, próximos passos…"
          />
        </label>
        <div className="profile-actions">
          <button type="submit" className="button primary">
            <UserPlus size={18} /> {initialPatient ? 'Salvar alterações' : 'Cadastrar paciente'}
          </button>
          <button type="button" className="button secondary" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </form>
    </Dialog>
  );
}
