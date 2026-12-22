import { Check, Clock3, ShieldCheck } from 'lucide-react';
import Dialog from '../../components/Dialog';
import { PatientAvatar, StatusBadge } from '../../components/CareWidgets';
import { units } from '../../data/demo';
import { formatDate } from './selectors';
import type { Patient } from '../../types';
import { ExamList, SymptomList, UrgencyBadge } from './PatientIntake';
import { examsOf, reportSymptoms, symptomsOf, urgencyOf } from './intake';
import ClosePatient from './ClosePatient';
import type { Closing } from './closing';
import { lines, type Report } from '../reports/types';
import { careContext } from './careContext';
import { diaryOf } from '../../data/diaries';
import SymptomHistory from '../patient/SymptomHistory';
import type { SymptomEntry } from '../patient/diaryRecords';

export default function PatientHistoryDialog({
  patient,
  onClose,
  tinted = false,
  report,
  closing,
  onClosing,
  onEdit,
  feedback,
  diary = report?.diary ?? diaryOf(patient.id),
}: {
  patient: Patient;
  report?: Report;
  closing?: Closing;
  onClosing?: (closing: Closing | null) => void;
  onEdit?: () => void;
  feedback?: string;
  diary?: SymptomEntry[];
  onClose: () => void;
  tinted?: boolean;
}) {
  const context = careContext(patient, report);
  return (
    <Dialog
      title="Histórico de acompanhamento"
      onClose={() => onClose()}
      wide
      className={`history-dialog ${tinted ? `tinted tint-${patient.status}` : ''}`}
    >
      {feedback && (
        <p className="dialog-action-feedback" role="status">
          {feedback}
        </p>
      )}
      <div className="patient-summary">
        <PatientAvatar patient={patient} />
        <div>
          <h3>{patient.name}</h3>
          <p>
            {patient.id} · {patient.age} anos{patient.gender ? ` · ${patient.gender}` : ''} ·{' '}
            {units.find((u) => u.id === patient.unitId)!.name}
          </p>
        </div>
      </div>
      <div className="record-meta">
        <span>{patient.exam}</span>
        <StatusBadge status={patient.status} />
        {onClosing && !closing && (
          <span className="record-urgency">
            Urgência <UrgencyBadge level={urgencyOf(patient, report)} />
          </span>
        )}
      </div>
      <section className="story">
        <h4>{context.label}</h4>
        <p>{context.text}</p>
        <small className="muted">
          Contexto fictício para demonstrar a continuidade do cuidado.
        </small>
      </section>
      {!patient.story && (
        <section className="story">
          <div className="story-facts">
            {!report && (
              <div>
                <h5>Sintomas relatados</h5>
                {symptomsOf(patient).length ? (
                  <SymptomList items={symptomsOf(patient)} />
                ) : (
                  <p className="muted">{context.label}</p>
                )}
              </div>
            )}
            <div>
              <h5>Exames</h5>
              <ExamList items={examsOf(patient)} />
            </div>
          </div>
        </section>
      )}
      {report && (
        <section className="story">
          <div className="story-head">
            <h4>Relato enviado para a UBS</h4>
            <p>Escrito pela própria pessoa no site.</p>
          </div>
          <div className="story-facts">
            <div>
              <h5>O que relatou</h5>
              <ul>
                {(reportSymptoms(report).length
                  ? reportSymptoms(report)
                  : ['Nenhum sintoma informado']
                ).map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
            {lines(report.questions).length > 0 && (
              <div>
                <h5>Perguntas para a consulta</h5>
                <ul>
                  {lines(report.questions).map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
      {patient.story && (
        <section className="story">
          <div className={`story-head ${patient.story.cancer ? 'cancer' : ''}`}>
            <h4>{patient.story.condition}</h4>
            <p>{patient.story.now}</p>
          </div>
          <p>{patient.story.story}</p>
          <div className="story-facts">
            <div>
              <h5>Sintomas relatados</h5>
              <ul>
                {patient.story.symptoms.map((symptom) => (
                  <li key={symptom}>{symptom}</li>
                ))}
              </ul>
            </div>
            <div>
              <h5>Como foi descoberto</h5>
              <p>
                {patient.story.discovery === 'rastreamento'
                  ? 'No exame de rotina, antes de qualquer sintoma.'
                  : 'Depois que apareceram sintomas.'}
              </p>
            </div>
          </div>
          {patient.story.sessions.length > 0 && <h5>Sessões de exames e tratamento</h5>}
          <ol className="story-sessions">
            {patient.story.sessions.map((session) => (
              <li key={session.date + session.exam} className={session.kind}>
                <time dateTime={session.date}>{session.date.split('-').reverse().join('/')}</time>
                <div>
                  <strong>{session.exam}</strong>
                  <span>{session.result}</span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      <section className="story">
        <h4>Diário de sintomas</h4>
        {diary.length ? (
          <SymptomHistory entries={diary} />
        ) : (
          <p className="muted">Nenhum sintoma anotado no diário.</p>
        )}
      </section>
      <h5 className="timeline-title">Registros da unidade</h5>
      <div className="timeline">
        {patient.timeline.map((event, i) => (
          <article key={i} className={event.kind}>
            <span className="timeline-dot">
              {event.kind === 'completed' ? <Check size={13} /> : <Clock3 size={13} />}
            </span>
            <time dateTime={event.date}>
              {formatDate(event.date)} {event.date.slice(0, 4)}
            </time>
            <div>
              <h4>{event.title}</h4>
              <p>{event.description}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="dialog-note">
        <ShieldCheck size={15} />
        Histórico somente para consulta. Nenhuma informação constitui diagnóstico.
      </p>
      {onEdit && (
        <button className="button secondary" onClick={onEdit}>
          Editar paciente
        </button>
      )}
      {onClosing && <ClosePatient name={patient.name} closing={closing} onChange={onClosing} />}
      <button className="button primary close-record" onClick={() => onClose()}>
        Fechar histórico
      </button>
    </Dialog>
  );
}
