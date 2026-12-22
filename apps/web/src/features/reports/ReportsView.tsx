import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MapPin, Search, UserPlus } from 'lucide-react';
import { ExamList, UrgencyBadge } from '../dashboard/PatientIntake';
import { byUrgency, examsOf, reportSymptoms, symptomsOf, urgencyOf } from '../dashboard/intake';
import { units } from '../../data/demo';
import { fold } from '../../data/places';
import type { Patient } from '../../types';
import { lines, type Report } from './types';
import Avatar from '../../components/Avatar';
import { diaryOf } from '../../data/diaries';
import SymptomHistory from '../patient/SymptomHistory';
import type { SymptomEntry } from '../patient/diaryRecords';
import './reports.css';
import EditReportDialog from './EditReportDialog';
import Dialog from '../../components/Dialog';

interface Item {
  key: string;
  name: string;
  age: number;
  sex?: string;
  place?: string;
  symptoms: string[];
  diary: SymptomEntry[];
  questions: string[];
  patient?: Patient;
  report?: Report;
}

const photoOf = (item: Item) => item.report?.photo ?? item.patient?.photo;

export default function ReportsView({
  reports,
  patients,
  cohort,
  query,
  onSeen,
  onOpen,
  onRegister,
  onUpdate,
  onDelete,
}: {
  reports: Report[];
  patients: Patient[];
  cohort: Patient[];
  query: string;
  onSeen: () => void;
  onOpen: (patient: Patient) => void;
  onRegister: (report: Report) => void;
  onUpdate: (report: Report) => void;
  onDelete: (report: Report) => void;
}) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [editing, setEditing] = useState<Report | null>(null);
  const [deleting, setDeleting] = useState<Report | null>(null);
  const detail = useRef<HTMLElement>(null);
  useEffect(onSeen, [onSeen]);

  const sent: Item[] = reports.map((report) => ({
    key: report.id,
    name: report.name,
    age: report.age,
    sex: report.sex,
    place: report.place,
    symptoms: reportSymptoms(report),
    diary: report.diary ?? [],
    questions: lines(report.questions),
    patient: patients.find((p) => p.id === report.patientId),
    report,
  }));
  const recorded: Item[] = cohort
    .filter((p) => symptomsOf(p).length > 0 && !reports.some((r) => r.patientId === p.id))
    .sort(byUrgency([]))
    .map((p) => ({
      key: p.id,
      name: p.name,
      age: p.age,
      sex: p.gender,
      symptoms: symptomsOf(p),
      diary: diaryOf(p.id),
      questions: [],
      patient: p,
    }));
  const term = fold(query.trim());
  const items = [...sent, ...recorded].filter(
    (item) =>
      !term ||
      [item.name, item.patient?.id ?? '', ...item.symptoms].some((t) => fold(t).includes(term)),
  );
  const current = items.find((item) => item.key === chosen) ?? items[0];

  if (!current)
    return (
      <div className="panel empty-state">
        <Search />
        <h3>Nenhum relato encontrado</h3>
        <p>Experimente outro nome, sintoma ou unidade.</p>
      </div>
    );

  return (
    <div className="reports-grid">
      <ul className="reports-list panel" aria-label="Relatos recebidos">
        {items.map((item) => (
          <li key={item.key}>
            <button
              aria-pressed={item === current}
              onClick={() => {
                setChosen(item.key);
                if (window.matchMedia('(max-width: 980px)').matches)
                  setTimeout(() => detail.current?.scrollIntoView({ block: 'start' }), 40);
              }}
            >
              <Avatar name={item.name} photo={photoOf(item)} className="reports-avatar" />
              <span>
                <strong>{item.name}</strong>
                <small>{item.symptoms[0] ?? item.questions[0]}</small>
              </span>
              {item.report && <em>Enviado pelo site</em>}
            </button>
          </li>
        ))}
      </ul>
      <section className="panel reports-detail" ref={detail} aria-live="polite">
        <header>
          <Avatar name={current.name} photo={photoOf(current)} className="reports-avatar large" />
          <div>
            <h2>{current.name}</h2>
            <p className="muted">
              {[
                current.patient?.id,
                `${current.age} anos`,
                current.sex && `Sexo: ${current.sex.toLowerCase()}`,
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
            {(current.place || current.patient) && (
              <p className="reports-place">
                <MapPin size={16} aria-hidden="true" />
                {[current.place, units.find((u) => u.id === current.patient?.unitId)?.name]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>
        </header>
        <h3>O que a pessoa relatou</h3>
        {current.report && (
          <div className="diary-actions">
            <button className="button secondary" onClick={() => setEditing(current.report!)}>
              Editar relato
            </button>
            <button className="button secondary" onClick={() => setDeleting(current.report!)}>
              Excluir relato
            </button>
          </div>
        )}
        {current.symptoms.length ? (
          <ul className="reports-lines">
            {current.symptoms.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        ) : (
          <p>Nenhum sintoma informado.</p>
        )}
        {current.diary.length > 0 && (
          <>
            <h3>Diário de sintomas</h3>
            <SymptomHistory key={current.key} entries={current.diary} />
          </>
        )}
        {current.questions.length > 0 && (
          <>
            <h3>Perguntas para a consulta</h3>
            <ul className="reports-lines">
              {current.questions.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </>
        )}
        {current.patient ? (
          <>
            <h3>Exames</h3>
            <ExamList items={examsOf(current.patient)} />
            <p className="record-urgency">
              Urgência <UrgencyBadge level={urgencyOf(current.patient, current.report)} />
            </p>
            <button className="button primary" onClick={() => onOpen(current.patient!)}>
              Abrir perfil completo <ArrowRight size={18} />
            </button>
          </>
        ) : (
          <>
            <p className="reports-new">
              Esta pessoa ainda não tem cadastro na unidade. O cadastro já abre preenchido com o que
              ela enviou.
            </p>
            <button className="button primary" onClick={() => onRegister(current.report!)}>
              <UserPlus size={18} /> Cadastrar como paciente
            </button>
          </>
        )}
        <p className="muted reports-note">
          Relato da pessoa, sem diagnóstico. A equipe avalia cada caso.
        </p>
      </section>
      {editing && (
        <EditReportDialog
          report={editing}
          onClose={() => setEditing(null)}
          onSave={(report) => {
            onUpdate(report);
            setEditing(null);
          }}
        />
      )}
      {deleting && (
        <Dialog title="Excluir relato?" onClose={() => setDeleting(null)}>
          <p>
            Excluir o relato de {deleting.name} desta sessão? O cadastro do paciente, se houver,
            será mantido.
          </p>
          <div className="diary-actions">
            <button
              className="button primary"
              onClick={() => {
                onDelete(deleting);
                setDeleting(null);
              }}
            >
              Confirmar exclusão do relato
            </button>
            <button className="button secondary" onClick={() => setDeleting(null)}>
              Cancelar
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
