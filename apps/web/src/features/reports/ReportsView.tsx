import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MapPin, Search, UserPlus } from 'lucide-react';
import { ExamList, UrgencyBadge } from '../dashboard/PatientIntake';
import { byUrgency, examsOf, symptomsOf, urgencyOf } from '../dashboard/intake';
import { units } from '../../data/demo';
import { fold } from '../../data/places';
import type { Patient } from '../../types';
import { lines, type Report } from './types';
import './reports.css';

interface Item {
  key: string;
  name: string;
  age: number;
  sex?: string;
  place?: string;
  symptoms: string[];
  questions: string[];
  patient?: Patient;
  report?: Report;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

export default function ReportsView({
  reports,
  patients,
  cohort,
  query,
  onSeen,
  onOpen,
  onRegister,
}: {
  reports: Report[];
  patients: Patient[];
  cohort: Patient[];
  query: string;
  onSeen: () => void;
  onOpen: (patient: Patient) => void;
  onRegister: (report: Report) => void;
}) {
  const [chosen, setChosen] = useState<string | null>(null);
  const detail = useRef<HTMLElement>(null);
  useEffect(onSeen, [onSeen]);

  const sent: Item[] = reports.map((report) => ({
    key: report.id,
    name: report.name,
    age: report.age,
    sex: report.sex,
    place: report.place,
    symptoms: lines(report.symptoms),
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
              <span className="reports-avatar" aria-hidden="true">
                {initials(item.name)}
              </span>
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
          <span className="reports-avatar large" aria-hidden="true">
            {initials(current.name)}
          </span>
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
        {current.symptoms.length ? (
          <ul className="reports-lines">
            {current.symptoms.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        ) : (
          <p>Nenhum sintoma informado.</p>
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
    </div>
  );
}
