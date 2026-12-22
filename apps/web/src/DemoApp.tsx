import { useEffect, useState } from 'react';
import { ArrowRight, Check, HeartHandshake, Ribbon, UserRound, Users, X } from 'lucide-react';
import App from './App';
import Brand from './components/Brand';
import SmokeBackground from './components/SmokeBackground';
import PatientPortal from './features/patient/PatientPortal';
import Welcome, { type Role, type Visitor } from './features/entry/Welcome';
import ProfileDialog from './features/entry/ProfileDialog';
import { demoProfiles } from './data/demo';
import type { Report } from './features/reports/types';
import type { Patient } from './types';
import type { Closing } from './features/dashboard/closing';
import { emptyNotes, type ConsultationNotes } from './features/patient/ConsultationSummary';
import './styles/patient.css';

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

function Pages({ notify }: { notify: (text: string) => void }) {
  const [visitor, setVisitor] = useState<Visitor | null>(null);
  const [answered, setAnswered] = useState(false);
  const [profile, setProfile] = useState<Role | null>(null);
  const [editing, setEditing] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [added, setAdded] = useState<Patient[]>([]);
  const [closed, setClosed] = useState<Record<string, Closing>>({});
  const [notes, setNotes] = useState<Record<string, ConsultationNotes>>({});
  const personKey = (who: Visitor | null) => (who ? `site-${who.name}` : 'guest');
  const top = () => window.scrollTo(0, 0);
  const exit = () => {
    setProfile(null);
    top();
  };
  const enter = (next: Role) => {
    setProfile(next);
    top();
  };

  if (!answered)
    return (
      <>
        <SmokeBackground blur />
        <Welcome
          start={visitor}
          onDone={(next) => {
            setVisitor(next);
            setAnswered(true);
            enter(next.role);
          }}
          onGuest={() => {
            setVisitor(null);
            setAnswered(true);
            top();
          }}
        />
      </>
    );

  const first = visitor?.name.split(/\s+/)[0];
  if (profile === 'team')
    return (
      <App
        reports={reports}
        onReports={setReports}
        added={added}
        onAdded={setAdded}
        closed={closed}
        onClosed={setClosed}
        onExit={exit}
        staff={
          visitor?.role === 'team'
            ? { name: visitor.name, initials: initials(visitor.name) }
            : demoProfiles.team
        }
      />
    );
  if (profile === 'patient')
    return (
      <PatientPortal
        onExit={exit}
        visitor={visitor}
        reports={reports}
        notes={notes[personKey(visitor)] ?? emptyNotes}
        onNotes={(next) => setNotes((all) => ({ ...all, [personKey(visitor)]: next }))}
        onReport={(report) =>
          setReports((list) => [
            {
              ...report,
              patientId: report.patientId ?? list.find((r) => r.id === report.id)?.patientId,
            },
            ...list.filter((r) => r.id !== report.id),
          ])
        }
      />
    );

  const suggested: Role = visitor?.role ?? 'patient';
  const card = (role: Role) => (
    <section className={`panel entry-option ${suggested === role ? 'suggested' : ''}`}>
      {suggested === role && <span className="entry-badge">Sugerido para você</span>}
      {role === 'patient' ? (
        <HeartHandshake size={30} aria-hidden="true" />
      ) : (
        <Users size={30} aria-hidden="true" />
      )}
      <h2>{role === 'patient' ? 'Meu cuidado' : 'Cuidado em equipe'}</h2>
      <p>
        {role === 'patient'
          ? 'Veja os exames para a sua idade, seus retornos e onde buscar atendimento.'
          : 'Acompanhe pacientes e organize as próximas ações da unidade.'}
      </p>
      <p className="muted">
        {role === 'patient' ? (
          visitor ? (
            <>
              Para <strong>{first}</strong>, {visitor.age} anos, em {visitor.place.city}
            </>
          ) : (
            <>
              Perfil de <strong>{demoProfiles.patient.name}</strong>
            </>
          )
        ) : visitor?.role === 'team' ? (
          <>
            Perfil de <strong>{visitor.name}</strong>, equipe de saúde
          </>
        ) : (
          <>
            Perfil de <strong>{demoProfiles.team.name}</strong>, enfermeira
          </>
        )}
      </p>
      <button
        className={`button ${suggested === role ? 'primary' : 'secondary'}`}
        onClick={() => enter(role)}
      >
        {role === 'patient' ? 'Entrar no meu cuidado' : 'Entrar na equipe'} <ArrowRight size={18} />
      </button>
    </section>
  );

  return (
    <div className="demo-entry">
      <SmokeBackground blur />
      <header className="portal-header">
        <Brand />
        <button
          className="profile-chip"
          onClick={() => setEditing(true)}
          aria-label={visitor ? `Seus dados: ${visitor.name}` : 'Seus dados: visitante'}
        >
          <span className="profile-chip-avatar" aria-hidden="true">
            {visitor ? initials(visitor.name) : <UserRound size={18} />}
          </span>
          {visitor ? first : 'Visitante'}
        </button>
      </header>
      <main className="entry-main">
        <div className="entry-intro">
          <span className="entry-mark" aria-hidden="true">
            <Ribbon size={44} strokeWidth={1.4} />
          </span>
          <h1>
            {first ? `${first}, prevenir é um cuidado` : 'Prevenir é um cuidado'}
            <br />
            que fazemos juntos.
          </h1>
          <p>
            {visitor
              ? suggested === 'team'
                ? 'Pelas suas respostas, sugerimos entrar na área da equipe.'
                : 'Pelas suas respostas, sugerimos começar pelo seu cuidado.'
              : 'Você está como visitante. Sugerimos começar pelo Meu cuidado.'}{' '}
            O VivaPrevenção ajuda a descobrir o câncer cedo: quem cuida da saúde vê os exames e
            sinais de alerta, e a equipe da UBS acompanha quem está com exame atrasado.
          </p>
        </div>
        <div className="entry-options">
          {card('patient')}
          {card('team')}
        </div>
      </main>
      {editing && (
        <ProfileDialog
          visitor={visitor}
          onClose={() => setEditing(false)}
          onSave={(next) => {
            const [from, to] = [personKey(visitor), personKey(next)];
            if (visitor && from !== to) {
              setNotes(({ [from]: mine, ...rest }) => (mine ? { ...rest, [to]: mine } : rest));
              setReports((list) =>
                list.map((r) => (r.id === from ? { ...r, id: to, name: next.name } : r)),
              );
            }
            setVisitor(next);
            setEditing(false);
            notify('Seus dados foram atualizados.');
          }}
          onDelete={() => {
            const mine = reports.filter((r) => r.id.startsWith('site-'));
            setNotes({});
            setAdded((list) => list.filter((p) => !mine.some((r) => r.patientId === p.id)));
            setReports((list) => list.filter((r) => !r.id.startsWith('site-')));
            setVisitor(null);
            setEditing(false);
            setAnswered(false);
            notify('Seus dados foram excluídos.');
          }}
          onAnswer={() => {
            setEditing(false);
            setAnswered(false);
          }}
        />
      )}
    </div>
  );
}

export default function DemoApp() {
  const [notice, setNotice] = useState<{ text: string; key: number } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(id);
  }, [notice]);
  return (
    <>
      <Pages notify={(text) => setNotice({ text, key: Date.now() })} />
      {notice && (
        <div className="toast profile-toast" role="status" key={notice.key}>
          <Check size={18} aria-hidden="true" />
          {notice.text}
          <button onClick={() => setNotice(null)} aria-label="Fechar aviso">
            <X size={18} />
          </button>
        </div>
      )}
    </>
  );
}
