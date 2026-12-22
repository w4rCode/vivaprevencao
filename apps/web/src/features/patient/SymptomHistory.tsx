import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import { TriangleAlert } from 'lucide-react';
import { REFERENCE_DATE } from '../../data/demo';
import {
  addDays,
  ALERT_COUNT,
  alertDays,
  brDate,
  calendarWeeks,
  levelLabels,
  shadeOf,
  symptomCounts,
  type SymptomEntry,
} from './diaryRecords';
import '../../styles/diary.css';

const months = 'Jan Fev Mar Abr Mai Jun Jul Ago Set Out Nov Dez'.split(' ');
const weekdays = ['', 'Seg', '', 'Qua', '', 'Sex', ''];
const steps: Record<string, number> = {
  ArrowUp: -1,
  ArrowDown: 1,
  ArrowLeft: -7,
  ArrowRight: 7,
};

/** Today, never before the date of the fictional scenario. */
export const today = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  return local > REFERENCE_DATE ? local : REFERENCE_DATE;
};

export default function SymptomHistory({
  entries,
  onPick,
  actions,
  children,
}: {
  entries: SymptomEntry[];
  /** The person writing the diary picks a day to fill in. The team only reads. */
  onPick?: (day: string, empty: boolean) => void;
  actions?: (entry: SymptomEntry) => ReactNode;
  children?: ReactNode;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [tip, setTip] = useState<{ day: string; x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const end = today();
  const weeks = useMemo(() => calendarWeeks(end), [end]);
  const byDay = useMemo(() => {
    const map = new Map<string, SymptomEntry[]>();
    for (const entry of entries)
      if (entry.day) map.set(entry.day, [...(map.get(entry.day) ?? []), entry]);
    return map;
  }, [entries]);
  // Starts on the most recent days. Waits because a dialog opens after its content mounts.
  useEffect(() => {
    const id = setTimeout(() => {
      if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
    });
    return () => clearTimeout(id);
  }, []);
  useEffect(() => setSelected(null), [entries.length]);

  const describe = (day: string) => {
    const list = byDay.get(day);
    return list
      ? (list.length > 1 ? `${list.length} sintomas: ` : '') +
          list.map((e) => `${e.symptom} (${levelLabels[e.level ?? 1].toLowerCase()})`).join(', ')
      : 'Sem registro';
  };
  const sorted = [...entries].sort((a, b) =>
    (b.day ?? b.onset ?? '').localeCompare(a.day ?? a.onset ?? ''),
  );
  const shown = (entry: SymptomEntry, index: number) =>
    selected ? entry.day === selected : all || index < 4;
  const daysInYear = [...byDay.keys()].filter((day) => day >= weeks[0][0] && day <= end).length;
  const focusDay = selected ?? sorted.find((entry) => entry.day)?.day ?? end;

  const alerts = alertDays(entries);

  const choose = (day: string) => {
    const empty = !byDay.has(day);
    onPick?.(day, empty);
    setSelected(empty || selected === day ? null : day);
  };
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const day = (event.target as HTMLElement).dataset.day;
    if (!day || !(event.key in steps)) return;
    event.preventDefault();
    event.currentTarget
      .querySelector<HTMLElement>(`[data-day="${addDays(day, steps[event.key])}"]`)
      ?.focus();
  };
  const showTip = (event: SyntheticEvent) => {
    const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-day]');
    if (!cell || !box.current) return setTip(null);
    const area = box.current.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    const half = Math.min(120, area.width / 2);
    setTip({
      day: cell.dataset.day!,
      x: Math.max(half, Math.min(area.width - half, rect.left - area.left + rect.width / 2)),
      y: rect.top - area.top,
    });
  };

  return (
    <div className="symptom-history">
      <p className="heat-title">
        <strong>{daysInYear}</strong> {daysInYear === 1 ? 'dia com sintoma' : 'dias com sintomas'}{' '}
        nos últimos 12 meses
      </p>
      <div className="heat-box" ref={box}>
        <div className="heat-scroll" ref={scroller} onScroll={() => setTip(null)}>
          <div
            className="heat-grid"
            role="group"
            aria-label="Calendário de sintomas. Use as setas para mudar de dia."
            onKeyDown={move}
            onMouseOver={showTip}
            onMouseLeave={() => setTip(null)}
            onFocus={showTip}
            onBlur={() => setTip(null)}
          >
            {weekdays.map((name, row) => (
              <span key={row} className="heat-weekday" style={{ gridRow: row + 2 }}>
                {name}
              </span>
            ))}
            {weeks.map((week, column) => {
              const month = week[0].slice(5, 7);
              const label = column > 0 && column < 51 && month !== weeks[column - 1][0].slice(5, 7);
              return (
                label && (
                  <span key={week[0]} className="heat-month" style={{ gridColumn: column + 2 }}>
                    {months[Number(month) - 1]}
                  </span>
                )
              );
            })}
            {weeks.map((week, column) =>
              week.map((day, row) =>
                day > end ? null : (
                  <button
                    key={day}
                    type="button"
                    data-day={day}
                    className={`heat-day level-${shadeOf(byDay.get(day))}`}
                    style={{ gridColumn: column + 2, gridRow: row + 2 }}
                    tabIndex={day === focusDay ? 0 : -1}
                    aria-label={`${brDate(day)}: ${describe(day)}`}
                    aria-pressed={day === selected}
                    aria-disabled={!onPick && !byDay.has(day)}
                    onClick={() => (onPick || byDay.has(day)) && choose(day)}
                  />
                ),
              ),
            )}
          </div>
        </div>
        {tip && (
          <div className="heat-tip" aria-hidden="true" style={{ left: tip.x, top: tip.y }}>
            <strong>{brDate(tip.day)}</strong>
            {describe(tip.day)}
          </div>
        )}
      </div>
      <div className="heat-legend">
        <span>
          Menos
          {[0, 1, 2, 3, 4, 5, 6].map((shade) => (
            <i key={shade} className={`heat-day level-${shade}`} aria-hidden="true" />
          ))}
          Mais
        </span>
        <span>
          <i className="heat-day level-7" aria-hidden="true" />
          {ALERT_COUNT} ou mais no dia, ou sintoma grave
        </span>
      </div>
      {alerts.length > 0 && (
        <p className="heat-alert">
          <TriangleAlert size={18} aria-hidden="true" />
          <span>
            Dias que pedem atendimento:{' '}
            {alerts
              .slice(0, 3)
              .map(
                ({ day, count, serious }) =>
                  `${brDate(day)} (${serious.length ? serious.join(', ') : `${count} sintomas`})`,
              )
              .join(', ')}
          </span>
        </p>
      )}
      {children}
      {entries.length > 0 ? (
        <>
          <ul className="heat-counts" aria-label="Sintomas mais anotados">
            {symptomCounts(entries)
              .slice(0, 5)
              .map(([name, count]) => (
                <li key={name}>
                  {name} <b>{count}×</b>
                </li>
              ))}
          </ul>
          <p className="heat-list-title" role="status">
            {selected
              ? `Registros de ${brDate(selected)}`
              : `${entries.length} ${entries.length === 1 ? 'registro' : 'registros'} no diário`}
          </p>
          <ol className="heat-list">
            {sorted.map((entry, index) => (
              <li key={entry.id} className={shown(entry, index) ? '' : 'print-only'}>
                {entry.day ? (
                  <time dateTime={entry.day}>{brDate(entry.day)}</time>
                ) : (
                  <span className="heat-no-date">Sem data</span>
                )}
                <div>
                  <h4>
                    {entry.symptom}
                    {entry.level && (
                      <span className="heat-level">
                        <i className={`heat-day level-${entry.level}`} aria-hidden="true" />
                        {levelLabels[entry.level]}
                      </span>
                    )}
                  </h4>
                  {entry.changes && <p>{entry.changes}</p>}
                  {(entry.onset || entry.frequency) && (
                    <p className="muted">
                      {[
                        entry.onset && `Começou em ${brDate(entry.onset)}`,
                        entry.frequency && `Frequência: ${entry.frequency}`,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                  {actions?.(entry)}
                </div>
              </li>
            ))}
          </ol>
          {selected ? (
            <button
              type="button"
              className="text-button summary-no-print"
              onClick={() => setSelected(null)}
            >
              Ver todos os dias
            </button>
          ) : (
            entries.length > 4 && (
              <button
                type="button"
                className="text-button summary-no-print"
                aria-expanded={all}
                onClick={() => setAll(!all)}
              >
                {all ? 'Mostrar só os mais recentes' : `Ver os ${entries.length} registros`}
              </button>
            )
          )}
        </>
      ) : (
        <p className="muted">Nenhum sintoma anotado no diário.</p>
      )}
    </div>
  );
}
