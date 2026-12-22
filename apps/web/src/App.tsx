import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  HeartPulse,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  MessageSquareText,
  Search,
  SlidersHorizontal,
  UserPlus,
  X,
} from 'lucide-react';
import Brand from './components/Brand';
import AboutPlatform from './components/AboutPlatform';
import Dialog from './components/Dialog';
import { useSideMenu } from './components/useSideMenu';
import { PatientAvatar } from './components/CareWidgets';
import AgendaPanel from './features/dashboard/AgendaPanel';
import PatientHistoryDialog from './features/dashboard/PatientHistoryDialog';
import EvolutionChart from './features/dashboard/EvolutionChart';
import CellDisc from './features/dashboard/CellDisc';
import UnitNetwork from './features/dashboard/UnitNetwork';
import NewPatientDialog from './features/dashboard/NewPatientDialog';
import { closingLabels, type Closing } from './features/dashboard/closing';
import { ExamList, SymptomList, UrgencyBadge } from './features/dashboard/PatientIntake';
import {
  byUrgency,
  mixedByUrgency,
  PAGE_SIZE,
  examsOf,
  reportOf,
  symptomsOf,
  urgencyLabels,
  urgencyOf,
} from './features/dashboard/intake';
import StaffProfileDialog, { type Staff } from './features/entry/StaffProfileDialog';
import Avatar from './components/Avatar';
import ReportsView from './features/reports/ReportsView';
import type { Report } from './features/reports/types';
import {
  csvCell,
  getMetrics,
  searchPatients,
  selectExamEvents,
  selectPatients,
} from './features/dashboard/selectors';
import { examEvents, patients, REFERENCE_DATE, statusLabels, units } from './data/demo';
import type { Patient, View } from './types';

const navItems = [
  { view: 'overview', label: 'Visão geral', icon: LayoutDashboard },
  { view: 'followups', label: 'Acompanhamentos', icon: ClipboardList },
  { view: 'reports', label: 'Relatos dos pacientes', icon: MessageSquareText },
  { view: 'agenda', label: 'Agenda de retornos', icon: CalendarDays },
  { view: 'indicators', label: 'Indicadores por unidade', icon: ChartNoAxesCombined },
] as const;
const titles: Record<View, string> = {
  overview: 'Visão geral',
  followups: 'Acompanhamentos',
  reports: 'Relatos dos pacientes',
  agenda: 'Agenda de retornos',
  indicators: 'Indicadores por unidade',
};
type Modal = 'profile' | 'notifications' | 'about' | 'filters' | 'new' | null;

export default function App({
  onExit,
  staff,
  onStaff,
  ownPatient,
  reports,
  onReports,
  added,
  onAdded,
  closed,
  onClosed,
}: {
  closed: Record<string, Closing>;
  onClosed: Dispatch<SetStateAction<Record<string, Closing>>>;
  reports: Report[];
  onReports: Dispatch<SetStateAction<Report[]>>;
  added: Patient[];
  onAdded: Dispatch<SetStateAction<Patient[]>>;
  onExit: () => void;
  staff: Staff;
  onStaff: (staff: Staff) => void;
  ownPatient?: Partial<Patient>;
}) {
  const [view, setView] = useState<View>('overview');
  const [unitId, setUnitId] = useState('all');
  const [days, setDays] = useState(180);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('attention');
  const [page, setPage] = useState(1);
  const { open: menuOpen, setOpen: setMenuOpen, hidden: menuHidden } = useSideMenu();
  const [modal, setModal] = useState<Modal>(null);
  const [selected, setSelected] = useState<Patient | null>(null);
  const [tinted, setTinted] = useState(false);
  const [registering, setRegistering] = useState<Report | null>(null);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const unseen = reports.filter((report) => !report.seen).length;
  const markSeen = useCallback(
    () => onReports((list) => list.map((report) => ({ ...report, seen: true }))),
    [onReports],
  );
  const listed = useMemo(
    () => [
      ...added,
      ...patients.filter((patient) => !added.some((item) => item.id === patient.id)),
    ],
    [added],
  );
  const registered = useMemo(
    () =>
      listed.map((p) => {
        const own = p.id === ownPatient?.id && !added.includes(p) ? { ...p, ...ownPatient } : p;
        const photo =
          own.photo ??
          reports.find((r) => r.patientId === p.id)?.photo ??
          (p.id === ownPatient?.id ? ownPatient.photo : undefined);
        return photo ? { ...own, photo } : own;
      }),
    [listed, added, ownPatient, reports],
  );
  const everyone = useMemo(() => registered.filter((p) => !closed[p.id]), [registered, closed]);
  const ended = registered.filter((p) => closed[p.id] && (unitId === 'all' || p.unitId === unitId));
  const [read, setRead] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const editing = target.matches('input, textarea, select, [contenteditable="true"]');
      if (event.key === '/' && !editing && !modal && !selected) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modal, selected]);
  const cohort = useMemo(
    () => selectPatients(everyone, { unitId, days }),
    [everyone, unitId, days],
  );
  const network = useMemo(
    () => selectPatients(everyone, { unitId: 'all', days }),
    [everyone, days],
  );
  const metrics = getMetrics(cohort);
  const events = useMemo(
    () => selectExamEvents(examEvents, { unitId, days }, cohort),
    [cohort, unitId, days],
  );
  const attention = cohort.filter((p) => p.status !== 'em-dia');
  const filtered = searchPatients(tab === 'closed' ? ended : cohort, query)
    .filter(
      (p) =>
        tab === 'closed' ||
        tab === 'all' ||
        (tab === 'attention'
          ? p.status !== 'em-dia'
          : tab === 'exams'
            ? p.status === 'atrasado' || p.status === 'pendente'
            : p.status === tab),
    )
    .sort(byUrgency(reports));
  const tableTitle =
    tab === 'all'
      ? 'Pacientes acompanhados'
      : tab === 'closed'
        ? 'Acompanhamentos encerrados'
        : tab === 'em-dia'
          ? 'Acompanhamento em dia'
          : tab === 'exams'
            ? 'Exames pendentes'
            : 'Quem precisa de atenção';
  // Without a search the list stays short; the search reaches everyone.
  const shown = query.trim() || tab === 'closed' ? filtered : mixedByUrgency(filtered, reports);
  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  const rows = shown.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const visits = searchPatients(cohort, query)
    .filter((p) => p.nextVisit)
    .sort((a, b) => `${a.nextVisit}${a.visitTime}`.localeCompare(`${b.nextVisit}${b.visitTime}`));
  const notify = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 4500);
  };
  const navigate = (next: View) => {
    setView(next);
    setMenuOpen(false);
    setPage(1);
    setQuery('');
    setTab(next === 'followups' ? 'all' : 'attention');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const setCareTab = (next: string) => {
    setTab(next);
    setPage(1);
  };
  const jumpTo = (next: string) => {
    setCareTab(next);
    if (view !== 'overview' && view !== 'followups') setView('followups');
    setTimeout(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
  };
  function exportCsv() {
    const data = view === 'agenda' ? visits : view === 'followups' ? filtered : cohort;
    const header = [
      'Identificador',
      'Nome',
      'Unidade',
      'Acompanhamento',
      'Sintomas relatados',
      'Urgência',
      'Situação',
      'Atualização',
    ];
    const lines = [
      header,
      ...data.map((p) => [
        p.id,
        p.name,
        units.find((u) => u.id === p.unitId)!.name,
        p.exam,
        symptomsOf(p, reportOf(reports, p)).join(', '),
        urgencyLabels[urgencyOf(p, reportOf(reports, p))],
        closed[p.id]
          ? `${closingLabels[closed[p.id].kind]}: ${closed[p.id].reason}`
          : statusLabels[p.status],
        p.updatedAt,
      ]),
    ];
    const blob = new Blob(['\uFEFF', lines.map((row) => row.map(csvCell).join(';')).join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `vivaprevencao-demo-${REFERENCE_DATE}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    notify(`${data.length} registros exportados.`);
  }
  const patientTable = (
    <section className="panel patients-panel" ref={listRef} aria-labelledby="patients-heading">
      <div className="panel-heading">
        <div>
          <h2 id="patients-heading">
            {tableTitle} <span className="count-label">{filtered.length}</span>
          </h2>
          <p>O que cada pessoa preencheu. Abra um nome para ver o perfil completo.</p>
          {tab !== 'closed' && (
            <p className="urgency-rule">
              <strong>Alta:</strong> relatou sintoma e tem pendência. <strong>Média:</strong> só um
              dos dois. <strong>Baixa:</strong> nenhum. Organiza a fila, não é avaliação médica.
            </p>
          )}
        </div>
        <button
          className="icon-button"
          onClick={() => setModal('filters')}
          aria-label="Abrir filtros de acompanhamento"
        >
          <SlidersHorizontal size={18} />
        </button>
      </div>
      <div className="table-toolbar">
        <div className="tabs" role="group" aria-label="Situação do acompanhamento">
          {[
            ['attention', 'Prioridades', attention.length],
            ['atrasado', 'Atrasados', metrics.overdue],
            ['encaminhamento', 'Encaminhamentos', metrics.referrals],
            ['all', 'Todos', cohort.length],
            ['closed', 'Encerrados', ended.length],
          ].map(([id, label, count]) => (
            <button key={id} aria-pressed={tab === id} onClick={() => setCareTab(String(id))}>
              {label}
              <span>{count}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Paciente</th>
              <th>Sintomas relatados</th>
              <th>Exames</th>
              <th>{tab === 'closed' ? 'Situação' : 'Urgência'}</th>
              <th>
                <span className="sr-only">Abrir histórico</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <button className="patient-link" onClick={() => setSelected(p)}>
                    <PatientAvatar patient={p} />
                    <span>
                      <strong>{p.name}</strong>
                      <small>
                        {p.age} anos <span>·</span> {p.id}
                      </small>
                      <small>{units.find((u) => u.id === p.unitId)!.short}</small>
                    </span>
                  </button>
                </td>
                <td data-label="Sintomas relatados">
                  <SymptomList items={symptomsOf(p, reportOf(reports, p))} />
                </td>
                <td data-label="Exames">
                  <ExamList items={examsOf(p)} />
                </td>
                <td data-label={closed[p.id] ? 'Situação' : 'Urgência'}>
                  {!closed[p.id] && <UrgencyBadge level={urgencyOf(p, reportOf(reports, p))} />}
                  {closed[p.id] ? (
                    <>
                      <strong>{closingLabels[closed[p.id].kind]}</strong>
                      <small>{closed[p.id].reason}</small>
                    </>
                  ) : (
                    <small>{statusLabels[p.status]}</small>
                  )}
                </td>
                <td>
                  <button
                    className="icon-button"
                    aria-label={`Ver histórico de ${p.name}`}
                    onClick={() => setSelected(p)}
                  >
                    <ArrowUpRight size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {filtered.length === 0 && (
        <div className="empty-state">
          <Search />
          <h3>Nenhum acompanhamento encontrado</h3>
          <p>Experimente outro nome ou ajuste os filtros.</p>
          <button
            className="text-button"
            onClick={() => {
              setQuery('');
              setCareTab('all');
            }}
          >
            Limpar busca e situação
          </button>
        </div>
      )}
      <div className="pagination">
        <span>
          {shown.length
            ? `${(currentPage - 1) * PAGE_SIZE + 1}–${Math.min(currentPage * PAGE_SIZE, shown.length)}`
            : '0'}{' '}
          de {shown.length} pacientes
          {shown.length < filtered.length && '. Use a busca para encontrar os outros.'}
        </span>
        <div>
          <button
            className="icon-button"
            disabled={currentPage === 1}
            aria-label="Página anterior"
            onClick={() => setPage(currentPage - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          <span>
            {currentPage} <span className="muted">/ {pages}</span>
          </span>
          <button
            className="icon-button"
            disabled={currentPage === pages}
            aria-label="Próxima página"
            onClick={() => setPage(currentPage + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
  const agenda = (full = false) => (
    <AgendaPanel
      visits={visits}
      onSelect={setSelected}
      onViewAll={() => navigate('agenda')}
      full={full}
    />
  );
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Ir para o conteúdo
      </a>
      {menuOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Fechar menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside
        id="main-navigation"
        inert={menuHidden}
        aria-hidden={menuHidden}
        className={`sidebar ${menuOpen ? 'open' : ''}`}
      >
        <Brand />
        <p className="workspace">
          Rede municipal de saúde
          <small>Belo Horizonte · MG</small>
        </p>
        <nav aria-label="Navegação principal">
          {navItems.slice(0, 4).map(({ view: next, label, icon: Icon }) => (
            <button
              key={next}
              className={`nav-item ${view === next ? 'active' : ''}`}
              aria-current={view === next ? 'page' : undefined}
              onClick={() => navigate(next)}
            >
              <Icon size={19} />
              <span>{label}</span>
              {next === 'followups' && <b>{attention.length}</b>}
              {next === 'reports' && unseen > 0 && <b aria-label={`${unseen} novos`}>{unseen}</b>}
            </button>
          ))}
        </nav>
        <nav aria-label="Gestão">
          {navItems.slice(4).map(({ view: next, label, icon: Icon }) => (
            <button
              key={next}
              className={`nav-item ${view === next ? 'active' : ''}`}
              aria-current={view === next ? 'page' : undefined}
              onClick={() => navigate(next)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
          <button className="nav-item" onClick={() => setModal('notifications')}>
            <Bell size={19} />
            <span>Central de avisos</span>
            {(unseen > 0 || (!read && attention.length > 0)) && <i className="nav-dot" />}
          </button>
        </nav>
        <div className="sidebar-bottom">
          <button className="help-button" onClick={() => setModal('about')}>
            <HelpCircle size={18} />
            Sobre a plataforma
          </button>
          <button
            className="user-profile"
            onClick={() => {
              setMenuOpen(false);
              setModal('profile');
            }}
          >
            <Avatar name={staff.name} photo={staff.photo} className="user-avatar" />
            <div>
              <strong>{staff.name}</strong>
              <small>
                {staff.job} · {staff.unit}
              </small>
            </div>
            <Pencil size={16} aria-hidden="true" />
            <span className="sr-only">Editar meu perfil</span>
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-menu"
              aria-label="Abrir menu"
              aria-controls="main-navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={21} />
            </button>
            <span>Área profissional</span>
            <ChevronRight size={13} />
            <strong>{titles[view]}</strong>
          </div>
          <div className="topbar-actions">
            <label className="global-search">
              <Search size={16} />
              <input
                ref={searchRef}
                aria-label="Buscar paciente ou acompanhamento"
                placeholder="Buscar paciente ou acompanhamento"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                  if (view === 'overview' || view === 'indicators') {
                    setView('followups');
                    setTab('all');
                  }
                }}
              />
              <kbd>/</kbd>
            </label>
            <span className="topbar-divider" />
            <button
              className="icon-button notification-button"
              aria-label="Abrir central de avisos"
              onClick={() => setModal('notifications')}
            >
              <Bell size={19} />
              {(unseen > 0 || (!read && attention.length > 0)) && <i />}
            </button>
            <button className="button secondary" onClick={onExit} aria-label="Sair" title="Sair">
              <LogOut size={18} /> Sair
            </button>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          <div className="filter-row">
            <div className="filter-controls">
              <label className="select-control">
                <Building2 size={15} />
                <span className="sr-only">Unidade de saúde</span>
                <select
                  aria-label="Unidade de saúde"
                  value={unitId}
                  onChange={(e) => {
                    setUnitId(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">Todas as unidades</option>
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                <ChevronDown size={13} />
              </label>
              <label className="select-control">
                <CalendarDays size={15} />
                <span className="sr-only">Período de atualização</span>
                <select
                  aria-label="Período de atualização"
                  value={days}
                  onChange={(e) => {
                    setDays(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  <option value={180}>Últimos 6 meses</option>
                  <option value={90}>Últimos 90 dias</option>
                  <option value={30}>Últimos 30 dias</option>
                  <option value={7}>Últimos 7 dias</option>
                </select>
                <ChevronDown size={13} />
              </label>
            </div>
            <span className="updated-label">Atualizado em 21 de dezembro de 2026</span>
          </div>
          {view !== 'overview' && (
            <div className="page-heading">
              <div>
                <h1>{titles[view]}</h1>
                <p>
                  {view === 'followups'
                    ? 'Organize as próximas ações e mantenha cada pessoa no cuidado.'
                    : view === 'reports'
                      ? 'O que cada pessoa contou para a UBS, com acesso ao perfil dela.'
                      : view === 'agenda'
                        ? 'Retornos previstos pela equipe de saúde.'
                        : 'Veja onde o cuidado está em dia e onde precisa de atenção.'}
                </p>
              </div>
              <div className="hero-actions">
                {view === 'followups' && (
                  <button className="button secondary" onClick={() => setModal('new')}>
                    <UserPlus size={18} />
                    Novo paciente
                  </button>
                )}
                {view !== 'reports' && (
                  <button className="button secondary" onClick={exportCsv}>
                    <ArrowDownToLine size={18} />
                    Exportar dados
                  </button>
                )}
              </div>
            </div>
          )}
          {view === 'overview' && (
            <>
              <section className="hero">
                <div className="hero-copy">
                  <h1>
                    {attention.length === 0
                      ? 'Ninguém com pendência neste recorte'
                      : attention.length === 1
                        ? '1 pessoa espera um próximo passo'
                        : `${attention.length} pessoas esperam um próximo passo`}
                  </h1>
                  <div className="hero-actions">
                    <button className="button primary" onClick={() => jumpTo('attention')}>
                      Ver prioridades <ArrowRight size={18} />
                    </button>
                    <button className="button secondary" onClick={() => setModal('new')}>
                      <UserPlus size={18} />
                      Novo paciente
                    </button>
                    <button className="button secondary" onClick={exportCsv}>
                      <ArrowDownToLine size={18} />
                      Exportar dados
                    </button>
                  </div>
                  <div className="situation" role="group" aria-label="Situação dos pacientes">
                    {(['em-dia', 'encaminhamento', 'pendente', 'atrasado'] as const).map(
                      (status) => (
                        <button key={status} onClick={() => jumpTo(status)}>
                          <i className={`swatch ${status}`} />
                          <span>{statusLabels[status]}</span>
                          <strong>{cohort.filter((p) => p.status === status).length}</strong>
                        </button>
                      ),
                    )}
                    <p>
                      {cohort.length} pessoas acompanhadas,{' '}
                      {metrics.rate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% em dia
                    </p>
                  </div>
                </div>
                <CellDisc
                  patients={cohort}
                  onSelect={(patient) => {
                    setTinted(true);
                    setSelected(patient);
                  }}
                />
              </section>
              <UnitNetwork
                patients={network}
                unitId={unitId}
                onSelect={(next) => {
                  setUnitId(next);
                  setPage(1);
                }}
              />
            </>
          )}
          {(view === 'overview' || view === 'followups') && (
            <div className="care-grid single">
              {patientTable}
              {view === 'overview' && agenda()}
            </div>
          )}
          {view === 'overview' && (
            <section className="panel evolution-panel" aria-labelledby="evolution-heading">
              <div className="panel-heading">
                <div>
                  <h2 id="evolution-heading">Exames no período</h2>
                  <p>Exames realizados e quantos já tiveram o acompanhamento concluído.</p>
                </div>
              </div>
              <EvolutionChart events={events} days={days} />
            </section>
          )}
          {view === 'reports' && (
            <ReportsView
              reports={reports}
              patients={registered}
              cohort={cohort}
              query={query}
              onSeen={markSeen}
              onUpdate={(report) => {
                onReports((list) => list.map((item) => (item.id === report.id ? report : item)));
                notify(`Relato de ${report.name} editado.`);
              }}
              onDelete={(report) => {
                onReports((list) => list.filter((item) => item.id !== report.id));
                notify(`Relato de ${report.name} excluído.`);
              }}
              onOpen={setSelected}
              onRegister={(report) => {
                setRegistering(report);
                setModal('new');
              }}
            />
          )}
          {view === 'agenda' && agenda(true)}
          {view === 'indicators' && (
            <>
              <section className="panel unit-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Continuidade do cuidado por unidade</h2>
                    <p>Pacientes com atualização no período selecionado.</p>
                  </div>
                  <Building2 size={20} />
                </div>
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Unidade de saúde</th>
                        <th>Pacientes</th>
                        <th>Exames pendentes</th>
                        <th>Encaminhamentos</th>
                        <th>Acompanhamento em dia</th>
                      </tr>
                    </thead>
                    <tbody>
                      {units
                        .filter((u) => unitId === 'all' || unitId === u.id)
                        .map((u) => {
                          const m = getMetrics(cohort.filter((p) => p.unitId === u.id));
                          return (
                            <tr key={u.id}>
                              <td>
                                <strong>{u.name}</strong>
                              </td>
                              <td>{m.total}</td>
                              <td>{m.examsPending}</td>
                              <td>{m.referrals}</td>
                              <td>
                                <div className="unit-progress">
                                  <span>
                                    <i style={{ width: `${m.rate}%` }} />
                                  </span>
                                  <b>
                                    {m.rate.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%
                                  </b>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </section>
              <section className="panel definitions">
                <h2>Como ler os indicadores</h2>
                <p>
                  <strong>Exames pendentes:</strong> pacientes aguardando exame ou com
                  acompanhamento atrasado. <strong>Em dia:</strong> pacientes sem pendência
                  registrada, divididos pelo total do recorte.
                </p>
                <p>
                  O período filtra pacientes pela última atualização. O gráfico contabiliza eventos
                  de exame desses pacientes ocorridos dentro do período.
                </p>
              </section>
            </>
          )}
          <footer className="footer">
            <p>
              <strong>
                O VivaPrevenção não substitui a avaliação de um profissional de saúde.
              </strong>
            </p>
            <button onClick={() => setModal('about')}>Sobre a plataforma</button>
          </footer>
        </main>
      </div>
      {modal === 'new' && (
        <NewPatientDialog
          count={added.length}
          initialPatient={editingPatient}
          from={registering}
          onClose={() => {
            setModal(null);
            setRegistering(null);
            setEditingPatient(null);
          }}
          onSave={(patient) => {
            onAdded((list) => [patient, ...list.filter((item) => item.id !== patient.id)]);
            if (registering)
              onReports((list) =>
                list.map((r) => (r.id === registering.id ? { ...r, patientId: patient.id } : r)),
              );
            setModal(null);
            setRegistering(null);
            notify(
              editingPatient
                ? `Cadastro de ${patient.name} editado.`
                : `Cadastro de ${patient.name} criado. Já aparece nos acompanhamentos.`,
            );
            setEditingPatient(null);
            setTinted(false);
            setSelected(patient);
          }}
        />
      )}
      {selected && (
        <PatientHistoryDialog
          patient={selected}
          report={reportOf(reports, selected)}
          closing={closed[selected.id]}
          feedback={toast}
          onEdit={() => {
            setEditingPatient(selected);
            setSelected(null);
            setModal('new');
          }}
          onClosing={(closing) => {
            onClosed((current) => {
              const next = { ...current };
              if (closing) next[selected.id] = closing;
              else delete next[selected.id];
              return next;
            });
            notify(
              !closing
                ? `Encerramento de ${selected.name} apagado. Paciente reaberto no acompanhamento.`
                : closed[selected.id]
                  ? `Encerramento de ${selected.name} editado: ${closing.reason}.`
                  : closing.kind === 'concluido'
                    ? `Acompanhamento de ${selected.name} concluído.`
                    : `${selected.name} excluído do acompanhamento e mantido em Encerrados.`,
            );
            setSelected(null);
            setTinted(false);
          }}
          tinted={tinted}
          onClose={() => {
            setSelected(null);
            setTinted(false);
          }}
        />
      )}
      {modal === 'notifications' && (
        <Dialog title="Central de avisos" onClose={() => setModal(null)}>
          <div className="notifications-top">
            <span>{read ? 'Avisos lidos nesta sessão' : 'Avisos do recorte selecionado'}</span>
            <button
              className="text-button"
              onClick={() => {
                setRead(true);
                notify('Avisos marcados como lidos nesta sessão.');
              }}
            >
              <CheckCheck size={15} />
              Marcar como lidos
            </button>
          </div>
          {[
            ...(reports.length
              ? [
                  {
                    title: `${reports.length} ${reports.length === 1 ? 'relato enviado' : 'relatos enviados'} pelo site`,
                    description: 'Veja o que a pessoa contou antes da consulta.',
                    status: 'reports',
                    icon: MessageSquareText,
                  },
                ]
              : []),
            {
              title: `${metrics.overdue} acompanhamentos atrasados`,
              description: 'Revise as próximas ações com a equipe da unidade.',
              status: 'atrasado',
              icon: Clock3,
            },
            {
              title: `${metrics.referrals} encaminhamentos pendentes`,
              description: 'Há solicitações aguardando continuidade do acompanhamento.',
              status: 'encaminhamento',
              icon: HeartPulse,
            },
            {
              title: `${visits.length} retornos previstos`,
              description: 'Consulte a agenda de retornos.',
              status: 'agenda',
              icon: CalendarDays,
            },
          ].map((n) => (
            <button
              className={`notification-item ${read ? 'read' : ''}`}
              key={n.status}
              onClick={() => {
                setModal(null);
                if (n.status === 'agenda' || n.status === 'reports') navigate(n.status);
                else {
                  navigate('followups');
                  setCareTab(n.status);
                }
              }}
            >
              <span className="metric-icon green">
                <n.icon size={19} />
              </span>
              <span>
                <strong>{n.title}</strong>
                <small>{n.description}</small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
          <p className="dialog-note">
            Avisos internos ilustrativos. O envio de mensagens a pacientes ainda não está
            implementado.
          </p>
        </Dialog>
      )}
      {modal === 'filters' && (
        <Dialog title="Filtrar acompanhamentos" onClose={() => setModal(null)}>
          <label className="form-label">
            Situação
            <select value={tab} onChange={(e) => setCareTab(e.target.value)}>
              <option value="attention">Todas as prioridades</option>
              <option value="exams">Todos os exames pendentes</option>
              <option value="atrasado">Acompanhamento atrasado</option>
              <option value="pendente">Aguardando exame</option>
              <option value="encaminhamento">Encaminhamento pendente</option>
              <option value="em-dia">Em dia</option>
              <option value="all">Todos os pacientes</option>
              <option value="closed">Acompanhamentos encerrados</option>
            </select>
          </label>
          <label className="form-label">
            Nome, identificador ou acompanhamento
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Ex.: Maria ou VP-1001"
            />
          </label>
          <button className="button primary" onClick={() => setModal(null)}>
            Ver {shown.length} resultados <ArrowRight size={16} />
          </button>
        </Dialog>
      )}
      {modal === 'profile' && (
        <StaffProfileDialog
          staff={staff}
          onClose={() => setModal(null)}
          onSave={(next) => {
            onStaff(next);
            setModal(null);
            notify('Seu perfil foi atualizado.');
          }}
        />
      )}
      {modal === 'about' && (
        <Dialog title="Sobre a plataforma" onClose={() => setModal(null)} wide>
          <AboutPlatform audience="team" />
        </Dialog>
      )}
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={18} />
          {toast}
          <button aria-label="Fechar aviso" onClick={() => setToast('')}>
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
