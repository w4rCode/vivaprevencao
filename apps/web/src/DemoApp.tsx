import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, HeartHandshake, Ribbon, UserRound, Users, X } from 'lucide-react';
import App from './App';
import Brand from './components/Brand';
import SmokeBackground from './components/SmokeBackground';
import PatientPortal from './features/patient/PatientPortal';
import Welcome, { visitorGender, type Role, type Visitor } from './features/entry/Welcome';
import ProfileDialog from './features/entry/ProfileDialog';
import { demoProfiles, patients } from './data/demo';
import type { Report } from './features/reports/types';
import type { Patient } from './types';
import type { Closing } from './features/dashboard/closing';
import { emptyNotes, type ConsultationNotes } from './features/patient/ConsultationSummary';
import Avatar from './components/Avatar';
import { demoDiary } from './data/diaries';
import { ownPatient } from './features/patient/selectors';
import { wholeNetwork, type Staff } from './features/entry/StaffProfileDialog';
import './styles/patient.css';
import './styles/profile.css';
import { moveSaved, usePersisted } from './components/usePersisted';
import { notifyAction } from './components/ActionNotice';

/** Whoever enters without answering sees the demo patient, who already keeps a diary. */
const demoNotes: ConsultationNotes = {
  ...emptyNotes,
  diary: demoDiary,
};

function Pages({ notify }: { notify: (text: string) => void }) {
  const [visitor, setVisitor] = usePersisted<Visitor | null>('visitante', null);
  const [answered, setAnswered] = usePersisted('respondeu', false);
  const [profile, setProfile] = usePersisted<Role | null>('area', null);
  const [editing, setEditing] = useState(false);
  const [reports, setReports] = usePersisted<Report[]>('relatos', []);
  const [added, setAdded] = usePersisted<Patient[]>('cadastros', []);
  const [closed, setClosed] = usePersisted<Record<string, Closing>>('encerrados', {});
  const [notes, setNotes] = usePersisted<Record<string, ConsultationNotes>>('anotacoes', {});
  const personKey = (who: Visitor | null) => (who ? `site-${who.name}` : 'guest');
  const [guest, setGuest] = usePersisted<Visitor | null>('exemplo', null);
  const [staffEdits, setStaffEdits] = usePersisted<Record<string, Partial<Staff>>>('equipe', {});
  const isTeam = visitor?.role === 'team';
  const staff: Staff = {
    name: demoProfiles.team.name,
    job: isTeam ? 'Enfermagem' : 'Enfermeira',
    unit: wholeNetwork,
    ...staffEdits[personKey(visitor)],
    ...(isTeam ? { name: visitor!.name, photo: visitor!.photo } : {}),
  };
  const own = useMemo(() => (guest ? ownPatient(guest) : undefined), [guest]);
  const savePerson = (next: Visitor) => {
    const [from, to] = [personKey(visitor), personKey(visitor ? next : null)];
    // The first time someone replaces the example person with their own data, the diary restarts.
    const example = ({ name, age }: { name: string; age: number }) =>
      name === patients[0].name && age === patients[0].age;
    const ownData = !visitor && example(guest ?? patients[0]) && !example(next);
    const reportId = visitor ? from : demoProfiles.patient.patientId;
    const move = <T,>({ [from]: mine, ...rest }: Record<string, T>) =>
      mine === undefined ? rest : { ...rest, [to]: mine };
    moveSaved(from, to);
    setNotes((all) => {
      const mine = all[from] ?? demoNotes;
      return ownData ? { ...all, [from]: { ...mine, diary: [] } } : move(all);
    });
    setStaffEdits(move);
    setReports((list) =>
      list.map((r) =>
        r.id === reportId
          ? {
              ...r,
              id: visitor ? to : r.id,
              name: next.name,
              age: next.age,
              sex: visitorGender(next),
              gender: visitor ? next.gender : r.gender,
              place: `${next.place.city} (${next.place.uf})`,
              photo: next.photo,
              diary: ownData ? [] : r.diary,
            }
          : r,
      ),
    );
    if (visitor) setVisitor(next);
    else setGuest(next);
    notify('Seus dados foram atualizados.');
  };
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
            notifyAction(
              visitor ? 'Perfil de demonstração editado.' : 'Perfil de demonstração criado.',
            );
            if (!visitor) {
              const key = personKey(next);
              moveSaved(key);
              setNotes(({ [key]: _old, ...rest }) => rest);
            }
            setVisitor({
              ...next,
              photo: next.name === visitor?.name ? visitor.photo : undefined,
            });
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
        staff={staff}
        onStaff={(next) => {
          if (visitor && isTeam) savePerson({ ...visitor, name: next.name, photo: next.photo });
          setStaffEdits((all) => ({
            ...all,
            [personKey(visitor && isTeam ? { ...visitor, name: next.name } : visitor)]: next,
          }));
        }}
        ownPatient={own}
      />
    );
  if (profile === 'patient')
    return (
      <PatientPortal
        onExit={exit}
        visitor={visitor}
        guest={guest}
        onPerson={savePerson}
        reports={reports}
        notes={notes[personKey(visitor)] ?? (visitor ? emptyNotes : demoNotes)}
        onNotes={(next) => setNotes((all) => ({ ...all, [personKey(visitor)]: next }))}
        onReport={(report) => {
          notifyAction(
            reports.some((item) => item.id === report.id)
              ? 'Relato enviado editado e atualizado para a equipe nesta sessão.'
              : 'Relato criado e enviado para a equipe nesta sessão.',
          );
          setReports((list) => [
            {
              ...report,
              patientId: report.patientId ?? list.find((r) => r.id === report.id)?.patientId,
            },
            ...list.filter((r) => r.id !== report.id),
          ]);
        }}
        onDeleteReport={(id) => {
          setReports((list) => list.filter((item) => item.id !== id));
          notifyAction('Relato enviado excluído. As anotações do resumo foram mantidas.');
        }}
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
              Perfil de <strong>{guest?.name ?? demoProfiles.patient.name}</strong>
            </>
          )
        ) : visitor?.role === 'team' ? (
          <>
            Perfil de <strong>{visitor.name}</strong>, equipe de saúde
          </>
        ) : (
          <>
            Perfil de <strong>{staff.name}</strong>, {staff.job.toLowerCase()}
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
          {visitor ? (
            <Avatar name={visitor.name} photo={visitor.photo} className="profile-chip-avatar" />
          ) : (
            <span className="profile-chip-avatar" aria-hidden="true">
              <UserRound size={18} />
            </span>
          )}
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
            savePerson(next);
            setEditing(false);
          }}
          onDelete={() => {
            const mine = reports.filter((r) => r.id.startsWith('site-'));
            moveSaved(personKey(visitor));
            setNotes({});
            setStaffEdits({});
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
