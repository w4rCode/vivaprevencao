import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  Check,
  ClipboardList,
  FileCheck2,
  ChevronRight,
  HeartHandshake,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookPen,
  Pencil,
  ShieldCheck,
  Sprout,
  X,
} from 'lucide-react';
import Avatar from '../../components/Avatar';
import Brand from '../../components/Brand';
import ProfileDialog from '../entry/ProfileDialog';
import Dialog from '../../components/Dialog';
import { usePersisted } from '../../components/usePersisted';
import { useSideMenu } from '../../components/useSideMenu';
import PatientHistoryDialog from '../dashboard/PatientHistoryDialog';
import { statusLabels, units } from '../../data/demo';
import { getPortalRecord, ownPatient } from './selectors';
import ConsultationSummary, { type ConsultationNotes } from './ConsultationSummary';
import PatientAgenda, { type PatientEntry } from './PatientAgenda';
import AboutPlatform from '../../components/AboutPlatform';
import { defaultPlace } from '../../data/places';
import CancerTypes, { SignNotes } from './CancerTypes';
import type { Place } from './CityPicker';
import { visitorGender, type Visitor } from '../entry/Welcome';
import { noGender, sexFrom } from '../entry/GenderField';
import PreventionTests from './PreventionTests';
import { resetPageTint } from './AgeCells';
import { Source } from './PreventionParts';
import { preventionLink } from '../../data/prevention';
import ReminderDialog from './ReminderDialog';
import type { Report } from '../reports/types';
import { notifyAction } from '../../components/ActionNotice';
import ReminderEditor from './ReminderEditor';

const careItems = [
  { item: 'Meu cuidado', icon: LayoutDashboard },
  { item: 'Prevenção', icon: ShieldCheck },
  { item: 'Tipos de câncer', icon: BookOpen },
  { item: 'Exames e consultas', icon: CalendarDays },
] as const;
const supportItems = [
  { item: 'Resumo para a UBS', icon: NotebookPen },
  { item: 'Orientações', icon: Sprout },
] as const;
type Section = (typeof careItems)[number]['item'] | (typeof supportItems)[number]['item'] | 'Sobre';
type RecordPart = 'exames' | 'consultas' | 'pendencias' | 'avisos';
const date = (value: string) =>
  new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }).format(
    new Date(`${value}T12:00:00Z`),
  );

export default function PatientPortal({
  onExit,
  visitor = null,
  guest = null,
  onPerson,
  reports,
  onReport,
  onDeleteReport,
  notes,
  onNotes,
}: {
  notes: ConsultationNotes;
  onNotes: (notes: ConsultationNotes) => void;
  onExit: () => void;
  reports: Report[];
  onReport: (report: Report) => void;
  onDeleteReport?: (id: string) => void;
  visitor?: Visitor | null;
  /** Edits made to the demo profile when nobody answered the questions. */
  guest?: Visitor | null;
  onPerson?: (person: Visitor) => void;
}) {
  const owner = visitor ? `site-${visitor.name}` : 'guest';
  const [section, setSection] = useState<Section>('Meu cuidado');
  const [history, setHistory] = useState(false);
  const [jumpToAge, setJumpToAge] = useState(false);
  const menu = useSideMenu();
  const [contact, setContact] = useState(false);
  const [editing, setEditing] = useState(false);
  const [spot, setSpot] = useState<{ part: RecordPart; key: number } | null>(null);
  useEffect(() => {
    if (spot)
      document
        .getElementById(`parte-${spot.part}`)
        ?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, [spot]);
  const [read, setRead] = usePersisted(`avisos:${owner}`, false);
  const [planning, setPlanning] = useState<string | null>(null);
  const [newReminder, setNewReminder] = useState<string | null>(null);
  const [reminders, setReminders] = usePersisted<PatientEntry[]>(`lembretes:${owner}`, []);
  const [editingReminder, setEditingReminder] = useState<PatientEntry | null>(null);
  const reminderActions = {
    onEdit: (entry: PatientEntry) => setEditingReminder(entry),
    onDelete: (entry: PatientEntry) => {
      setReminders((list) => list.filter((item) => item.id !== entry.id));
      notifyAction(`Lembrete “${entry.title}” apagado.`);
    },
  };
  // Signs marked in "Tipos de câncer" and not saved yet: line -> marked or not.
  const [draft, setDraft] = usePersisted<Record<string, boolean>>(`sinais:${owner}`, {});
  const [place, setPlace] = useState<Place | null>((visitor ?? guest)?.place ?? defaultPlace);
  const [noted, setNoted] = useState<{ key: number } | null>(null);
  useEffect(() => resetPageTint, []);
  useEffect(() => {
    if (!noted) return;
    const id = setTimeout(() => setNoted(null), 6000);
    return () => clearTimeout(id);
  }, [noted]);
  const savedLines = notes.symptoms.split('\n').map((item) => item.trim());
  const unsaved = Object.entries(draft).filter(([line, on]) => savedLines.includes(line) !== on);
  const saveSigns = () => {
    const kept = notes.symptoms.split('\n').filter((item) => draft[item.trim()] !== false);
    const fresh = unsaved.filter(([, on]) => on).map(([line]) => line);
    const symptoms = [...kept.filter((item, i) => item.trim() || i < kept.length - 1), ...fresh]
      .join('\n')
      .trim();
    onNotes({ ...notes, symptoms });
    notifyAction(
      `Sintomas do resumo atualizados: ${fresh.length} adicionado(s), ${unsaved.filter(([, on]) => !on).length} removido(s).`,
    );
    setDraft({});
    setNoted({ key: Date.now() });
  };
  const record = getPortalRecord(visitor);
  if (!record)
    return (
      <main>
        <h1>Perfil indisponível</h1>
        <button className="button secondary" onClick={onExit}>
          Voltar à entrada
        </button>
      </main>
    );
  const { exams, isExample } = record;
  const patient = guest && isExample ? { ...record.patient, ...ownPatient(guest) } : record.patient;
  const person: Visitor = visitor ??
    guest ?? {
      name: patient.name,
      age: patient.age,
      place: defaultPlace,
      role: 'patient',
      gender: { kind: 'feminino', other: '' },
    };
  const unit = units.find((item) => item.id === patient.unitId) ?? {
    name: 'Unidade de saúde a confirmar',
  };
  const firstName = patient.name.split(/\s+/)[0];
  const pending = isExample && patient.status !== 'em-dia';
  const go = (next: Section, jump = false) => {
    setNewReminder(null);
    setJumpToAge(jump);
    setSection(next);
  };
  const navigate = (next: Section) => {
    go(next);
    menu.setOpen(false);
    window.scrollTo(0, 0);
  };
  const goRecord = (part: RecordPart) => {
    go('Exames e consultas');
    setSpot({ part, key: Date.now() });
  };
  const reportId = visitor ? `site-${visitor.name}` : patient.id;
  const sentReport = reports.find((item) => item.id === reportId);
  const entries: PatientEntry[] = [
    ...exams.map((exam) => ({
      date: exam.date,
      title: patient.exam,
      detail: 'Exame registrado pela equipe.',
    })),
    ...(patient.nextVisit
      ? [
          {
            date: patient.nextVisit,
            time: patient.visitTime,
            title: 'Retorno de acompanhamento',
            detail: unit.name,
            place: unit.name,
            upcoming: true,
          },
        ]
      : []),
    ...(pending
      ? [
          {
            date: patient.dueDate,
            title: 'Conferir meu próximo passo',
            detail: 'Data prevista pela equipe.',
            upcoming: true,
          },
        ]
      : []),
    ...reminders,
  ];
  const appointments = (
    <section className="panel portal-card">
      <h2>
        <CalendarDays size={22} />
        Sua próxima consulta
      </h2>
      {patient.nextVisit ? (
        <>
          <p className="portal-date">
            {date(patient.nextVisit)} · {patient.visitTime}
          </p>
          <p>Retorno de acompanhamento</p>
          <p className="muted">{unit.name}</p>
          <p>Confira com a unidade os documentos e exames que precisa levar.</p>
        </>
      ) : (
        <p>Nenhuma consulta agendada.</p>
      )}
      <button className="text-button" onClick={() => setContact(true)}>
        Informações da minha unidade <ArrowRight size={18} />
      </button>
    </section>
  );
  const nextStep = (
    <section className="panel portal-card next-step">
      <div className="portal-section-title">
        <h2>
          <ClipboardList size={22} />
          Seu próximo passo
        </h2>
        <span className="portal-tag">
          {pending ? '1 ação esperando você' : 'Nenhuma ação pendente'}
        </span>
      </div>
      <h3>
        {!isExample
          ? 'Conte para a UBS o que você sente'
          : pending
            ? 'Converse com sua equipe de saúde'
            : 'Seu acompanhamento está em dia'}
      </h3>
      <p>
        {!isExample
          ? 'Seu perfil começa vazio, sem exames ou consultas de outra pessoa. O primeiro passo é preparar o resumo para levar à unidade.'
          : patient.status === 'encaminhamento'
            ? 'A equipe registrou que você precisa de uma avaliação médica. O encaminhamento está pendente. Procure sua unidade para saber sobre o andamento.'
            : pending
              ? 'Existe uma etapa do seu acompanhamento aguardando atualização. Converse com sua unidade sobre como continuar.'
              : 'Não há pendências registradas.'}
      </p>
      {pending && (
        <p>
          Data prevista pela equipe: <strong>{date(patient.dueDate)}</strong>.
        </p>
      )}
      <div className="exam-actions">
        <button className="button primary" onClick={() => go('Resumo para a UBS')}>
          <NotebookPen size={18} />
          {sentReport ? 'Ver meu relato enviado' : 'Preparar meu resumo'}
        </button>
        {isExample && (
          <button className="text-button" onClick={() => setHistory(true)}>
            Ver histórico do meu cuidado <ArrowRight size={18} />
          </button>
        )}
      </div>
      <p className="muted">Este registro não é um diagnóstico.</p>
    </section>
  );
  return (
    <div className="patient-portal app-shell">
      <a className="skip-link" href="#patient-main">
        Ir para o conteúdo
      </a>
      {menu.open && (
        <button
          className="sidebar-overlay"
          aria-label="Fechar menu"
          onClick={() => menu.setOpen(false)}
        />
      )}
      <aside
        id="patient-navigation"
        inert={menu.hidden}
        aria-hidden={menu.hidden}
        className={`sidebar ${menu.open ? 'open' : ''}`}
      >
        <Brand />
        <p className="workspace">
          Meu cuidado
          <small>{unit.name}</small>
        </p>
        {[
          { label: 'Área do paciente', items: careItems },
          { label: 'Preparar a consulta', items: supportItems },
        ].map((group) => (
          <nav key={group.label} aria-label={group.label}>
            {group.items.map(({ item, icon: Icon }) => (
              <button
                key={item}
                className={`nav-item ${section === item ? 'active' : ''}`}
                aria-current={section === item ? 'page' : undefined}
                onClick={() => navigate(item)}
              >
                <Icon size={19} />
                <span>{item}</span>
                {item === 'Exames e consultas' && isExample && !read && (
                  <b aria-label="2 avisos não lidos">2</b>
                )}
              </button>
            ))}
          </nav>
        ))}
        <div className="sidebar-bottom">
          <button
            className={`help-button nav-item ${section === 'Sobre' ? 'active' : ''}`}
            aria-current={section === 'Sobre' ? 'page' : undefined}
            onClick={() => navigate('Sobre')}
          >
            <HelpCircle size={18} />
            Sobre a plataforma
          </button>
          <button
            className="user-profile"
            onClick={() => {
              menu.setOpen(false);
              setEditing(true);
            }}
          >
            <Avatar name={person.name} photo={person.photo} className="user-avatar" />
            <div>
              <strong>{person.name}</strong>
              <small>{person.age} anos · paciente</small>
            </div>
            <Pencil size={16} aria-hidden="true" />
            <span className="sr-only">Editar meus dados</span>
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-menu"
              aria-label="Abrir menu"
              aria-controls="patient-navigation"
              aria-expanded={menu.open}
              onClick={() => menu.setOpen(true)}
            >
              <Menu size={21} />
            </button>
            <span>Área do paciente</span>
            <ChevronRight size={13} />
            <strong>{section}</strong>
          </div>
          <button className="button secondary" onClick={onExit}>
            <LogOut size={18} />
            Sair
          </button>
        </header>
        <main id="patient-main" className="portal-main" tabIndex={-1}>
          <div className="portal-greeting">
            <Avatar name={person.name} photo={person.photo} className="user-avatar" />
            <div>
              <h1>Olá, {firstName}.</h1>
              <p>{unit.name}</p>
              <p className="muted">
                {isExample
                  ? `Perfil fictício de ${patient.name}. Os registros abaixo são exemplos.`
                  : 'Perfil local, sem prontuário vinculado. Suas anotações ficam salvas até você fechar esta aba.'}
              </p>
              <button className="text-button edit-person" onClick={() => setEditing(true)}>
                <Pencil size={16} /> Editar foto e dados
              </button>
            </div>
          </div>
          <div className="portal-content" aria-live="polite">
            {section === 'Resumo para a UBS' && unsaved.length > 0 && (
              <div className="panel unsaved-signs" role="status">
                <p>Você marcou sintomas em Tipos de câncer e ainda não salvou.</p>
                <button className="button primary" onClick={saveSigns}>
                  Salvar sintomas
                </button>
              </div>
            )}
            {section === 'Resumo para a UBS' && (
              <ConsultationSummary
                patient={patient}
                exams={exams}
                unit={unit.name}
                entries={entries}
                isExample={isExample}
                notes={notes}
                owner={owner}
                place={place}
                onPlace={setPlace}
                onNotes={onNotes}
                person={{
                  name: visitor?.name ?? patient.name,
                  age: visitor?.age ?? patient.age,
                  sex: visitorGender(person),
                  place: place ? `${place.city} (${place.uf})` : '',
                }}
                sent={sentReport}
                onDelete={sentReport && onDeleteReport ? () => onDeleteReport(reportId) : undefined}
                onSend={() =>
                  onReport({
                    id: reportId,
                    patientId: visitor ? undefined : patient.id,
                    name: visitor?.name ?? patient.name,
                    age: visitor?.age ?? patient.age,
                    sex: visitorGender(person),
                    gender: visitor ? (visitor.gender ?? noGender) : undefined,
                    place: place ? `${place.city} (${place.uf})` : '',
                    photo: person.photo,
                    symptoms: notes.symptoms.trim(),
                    diary: notes.diary,
                    questions: notes.questions,
                    seen: false,
                  })
                }
              />
            )}
            {section === 'Meu cuidado' && (
              <>
                <button className="prevention-band" onClick={() => go('Prevenção', true)}>
                  <span>
                    <strong>Quais exames de prevenção são para você?</strong>
                    <span>
                      Veja os exames e vacinas do SUS para quem tem {visitor?.age ?? patient.age}{' '}
                      anos.
                    </span>
                  </span>
                  <span className="band-disc">
                    <ArrowRight size={28} aria-hidden="true" />
                  </span>
                </button>
                <div className="portal-summary">
                  {[
                    {
                      title: 'Exames registrados',
                      count: exams.length,
                      target: 'exames' as const,
                      icon: FileCheck2,
                    },
                    {
                      title: 'Consulta agendada',
                      count: patient.nextVisit ? 1 : 0,
                      target: 'consultas' as const,
                      icon: CalendarDays,
                    },
                  ].map(({ title, count, target, icon: Icon }) => (
                    <button className="panel" key={title} onClick={() => goRecord(target)}>
                      <Icon size={24} />
                      <strong>{count}</strong>
                      <span>{title}</span>
                      <ArrowRight size={18} />
                    </button>
                  ))}
                </div>
                <div className="portal-grid">
                  {nextStep}
                  {appointments}
                </div>
                <PatientAgenda entries={entries} {...reminderActions} />
              </>
            )}
            {section === 'Prevenção' && (
              <PreventionTests
                key={`${person.age}-${person.gender?.kind}`}
                age={visitor?.age ?? patient.age}
                sex={sexFrom(person.gender)}
                place={place}
                onPlace={setPlace}
                unit={unit.name}
                onPlan={setPlanning}
                jumpToAge={jumpToAge}
              />
            )}
            {section === 'Tipos de câncer' && (
              <SignNotes.Provider
                value={{
                  has: (line) => draft[line] ?? savedLines.includes(line),
                  toggle: (line, on) => setDraft((current) => ({ ...current, [line]: on })),
                  unsaved: unsaved.length,
                  save: saveSigns,
                  openSummary: () => {
                    go('Resumo para a UBS');
                    window.scrollTo(0, 0);
                  },
                }}
              >
                <CancerTypes
                  name={visitor ? firstName : ''}
                  place={place}
                  onPlace={setPlace}
                  unit={unit.name}
                  onPlan={setPlanning}
                />
              </SignNotes.Provider>
            )}
            {section === 'Sobre' && <AboutPlatform audience="patient" />}
            {section === 'Exames e consultas' && (
              <div className="record-page">
                <section className="panel portal-card" id="parte-exames">
                  <h2>
                    <FileCheck2 size={22} />
                    Meus exames registrados
                  </h2>
                  <p>
                    Estes são os registros do seu acompanhamento. Consulte a equipe para saber sobre
                    resultados.
                  </p>
                  {exams.length ? (
                    exams.map((exam) => (
                      <article className="portal-list-item" key={`${exam.patientId}-${exam.date}`}>
                        <div>
                          <h3>{patient.exam}</h3>
                          <p>{date(exam.date)}</p>
                          <p className="muted">O resultado é entregue pela sua unidade.</p>
                        </div>
                        <span className="portal-tag">
                          <Check size={16} />
                          Registrado
                        </span>
                      </article>
                    ))
                  ) : (
                    <p>Nenhum exame registrado.</p>
                  )}
                  {isExample && (
                    <button className="text-button" onClick={() => setHistory(true)}>
                      Consultar meu histórico <ArrowRight size={18} />
                    </button>
                  )}
                </section>
                <div id="parte-consultas">
                  <PatientAgenda
                    {...reminderActions}
                    key={newReminder ?? 'agenda'}
                    entries={entries}
                    initialDay={newReminder}
                  />
                </div>
                <div id="parte-pendencias">{nextStep}</div>
                <section className="panel portal-card" id="parte-avisos">
                  <div className="portal-section-title">
                    <h2>
                      <Bell size={22} />
                      Meus avisos
                    </h2>
                    {isExample && (
                      <button className="text-button" onClick={() => setRead(true)}>
                        {read ? 'Todos lidos' : 'Marcar como lidos'}
                      </button>
                    )}
                  </div>
                  <p role="status">
                    {!isExample
                      ? 'Nenhum aviso de acompanhamento registrado neste perfil.'
                      : read
                        ? 'Você leu os avisos desta sessão.'
                        : 'Você tem 2 avisos para consultar.'}
                  </p>
                  {isExample && (
                    <>
                      <button
                        className="portal-list-item portal-notice"
                        onClick={() => goRecord('consultas')}
                      >
                        <CalendarDays size={24} />
                        <span>
                          <strong>Confira seu retorno</strong>
                          <span>Veja a data e o local da sua próxima consulta.</span>
                        </span>
                        <ArrowRight size={18} />
                      </button>
                      <button
                        className="portal-list-item portal-notice"
                        onClick={() => goRecord('pendencias')}
                      >
                        <HeartHandshake size={24} />
                        <span>
                          <strong>Seu acompanhamento continua</strong>
                          <span>Confira o próximo passo registrado pela equipe.</span>
                        </span>
                        <ArrowRight size={18} />
                      </button>
                    </>
                  )}
                </section>
              </div>
            )}
            {section === 'Orientações' && (
              <section className="panel portal-card">
                <h2>
                  <HeartHandshake size={22} />
                  Para acompanhar seu cuidado
                </h2>
                <ul className="portal-guidance">
                  <li>
                    <strong>Guarde seus registros.</strong> Leve exames anteriores e dúvidas para
                    conversar com a equipe.
                  </li>
                  <li>
                    <strong>Confira os próximos passos.</strong> As datas de acompanhamento são
                    definidas com os profissionais que cuidam de você.
                  </li>
                  <li>
                    <strong>Mantenha seu contato atualizado na unidade.</strong> Isso ajuda a equipe
                    a avisar sobre retornos.
                  </li>
                  <li>
                    <strong>Precisa mudar uma consulta?</strong> Procure sua unidade para saber como
                    reagendar.
                  </li>
                </ul>
                <h2 className="guidance-second">
                  <Sprout size={22} />
                  Hábitos que protegem
                </h2>
                <p className="muted">
                  O exame encontra o câncer cedo. Os hábitos ajudam a evitar que ele apareça.
                </p>
                <ul className="portal-guidance habit-list">
                  <li>
                    <strong>Não fumar.</strong> Para o INCA, é a regra mais importante,
                    principalmente para pulmão, boca, garganta e esôfago.
                  </li>
                  <li>
                    <strong>Evitar bebida alcoólica.</strong> Qualquer quantidade aumenta o risco.
                  </li>
                  <li>
                    <strong>Comer comida de verdade.</strong> Frutas, legumes, verduras e cereais
                    integrais, e pouco presunto, salsicha, linguiça e bacon.
                  </li>
                  <li>
                    <strong>Mexer o corpo</strong> e manter o peso adequado.
                  </li>
                  <li>
                    <strong>Fugir do sol forte</strong> das 10h às 16h e usar protetor, chapéu e
                    roupa.
                  </li>
                </ul>
                <div className="exam-actions">
                  <button className="button primary" onClick={() => go('Tipos de câncer')}>
                    <BookOpen size={18} /> Conhecer os tipos de câncer
                  </button>
                  <Source href={preventionLink}>12 dicas do INCA para prevenir o câncer</Source>
                </div>
                <p className="muted">
                  As orientações aqui ajudam a organizar o cuidado. A equipe de saúde avalia as
                  recomendações adequadas para cada pessoa.
                </p>
              </section>
            )}
          </div>
          <footer className="footer">
            <span>
              <Building2 size={18} /> Atendimento: <strong>{unit.name}</strong>
            </span>
            <button onClick={() => setContact(true)}>Preciso de ajuda</button>
          </footer>
        </main>
      </div>
      {history && (
        <PatientHistoryDialog
          patient={patient}
          diary={notes.diary ?? []}
          onClose={() => setHistory(false)}
        />
      )}
      {planning && (
        <ReminderDialog
          title={planning}
          entries={entries}
          onClose={() => setPlanning(null)}
          onSave={(date) => {
            setReminders([
              ...reminders.filter((item) => item.title !== planning || item.date !== date),
              {
                id: `lembrete-${Date.now()}`,
                date,
                title: planning,
                detail: 'Lembrete para procurar a unidade.',
                upcoming: true,
              },
            ]);
            setPlanning(null);
            goRecord('consultas');
            setNewReminder(date);
            notifyAction(
              `Lembrete “${planning}” criado para ${date.split('-').reverse().join('/')}.`,
            );
          }}
        />
      )}
      {editingReminder && (
        <ReminderEditor
          entry={editingReminder}
          onClose={() => setEditingReminder(null)}
          onSave={(entry) => {
            setReminders((list) => list.map((item) => (item.id === entry.id ? entry : item)));
            setEditingReminder(null);
            notifyAction(`Lembrete “${entry.title}” editado.`);
          }}
        />
      )}
      {editing && (
        <ProfileDialog
          visitor={person}
          onClose={() => setEditing(false)}
          onSave={(next) => {
            onPerson?.(next);
            setPlace(next.place);
            setEditing(false);
          }}
        />
      )}
      {contact && (
        <Dialog title="Sua unidade de saúde" onClose={() => setContact(false)}>
          <h3>{unit.name}</h3>
          <p className="dialog-note">
            Para saber sobre exames, encaminhamentos ou reagendamento, fale com a equipe da sua
            unidade.
          </p>
          <p className="dialog-note">
            {isExample
              ? `Situação fictícia registrada: ${statusLabels[patient.status]}.`
              : 'Nenhum prontuário ou vínculo com unidade está cadastrado neste perfil local.'}
          </p>
        </Dialog>
      )}
      {noted && (
        <div className="toast note-toast" role="status" key={noted.key}>
          <NotebookPen size={18} aria-hidden="true" />
          <span>
            <strong>Sintomas salvos</strong> no seu Resumo para a UBS.
          </span>
          <button
            className="note-toast-link"
            onClick={() => {
              setNoted(null);
              go('Resumo para a UBS');
              window.scrollTo(0, 0);
            }}
          >
            Ver resumo
          </button>
          <button onClick={() => setNoted(null)} aria-label="Fechar aviso">
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
