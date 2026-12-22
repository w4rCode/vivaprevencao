import { useState } from 'react';
import { CalendarDays, ArrowRight } from 'lucide-react';
import { units } from '../../data/demo';
import type { Patient } from '../../types';
import MonthCalendar from '../calendar/MonthCalendar';
import { longDate } from '../calendar/dates';
import { formatDate } from './selectors';

export default function AgendaPanel({
  visits,
  onSelect,
  onViewAll,
  full = false,
}: {
  visits: Patient[];
  onSelect: (patient: Patient) => void;
  onViewAll?: () => void;
  full?: boolean;
}) {
  const [day, setDay] = useState<string | null>(null);
  const shown = day ? visits.filter((p) => p.nextVisit === day) : visits;
  return (
    <section
      className={`panel agenda-panel ${full ? 'full-agenda' : ''}`}
      aria-labelledby="agenda-heading"
    >
      <div className="panel-heading">
        <div>
          <h2 id="agenda-heading">Próximos retornos</h2>
          <p>Escolha um dia marcado para ver quem volta.</p>
        </div>
      </div>
      <MonthCalendar
        label="Calendário de retornos"
        entries={visits.map((p) => ({ date: p.nextVisit!, title: p.name }))}
        selected={day}
        onSelect={(date) => setDay(date === day ? null : date)}
      />
      <div className="agenda-day">
        <div className="agenda-day-heading" aria-live="polite">
          <strong>{day ? longDate(day) : 'Todos os retornos'}</strong>
          <span>{shown.length === 1 ? '1 retorno' : `${shown.length} retornos`}</span>
          {day && (
            <button className="text-button" onClick={() => setDay(null)}>
              Ver todos
            </button>
          )}
        </div>
        <div className="appointment-list">
          {shown.slice(0, full ? undefined : 4).map((p) => (
            <button className="appointment" key={p.id} onClick={() => onSelect(p)}>
              <span className="date-tile">
                <strong>{p.nextVisit!.slice(-2)}</strong>
                <small>{formatDate(p.nextVisit!).slice(-3)}</small>
              </span>
              <span className="appointment-content">
                <strong>{p.name}</strong>
                <span>
                  {p.visitTime}, {units.find((u) => u.id === p.unitId)!.short}
                </span>
              </span>
            </button>
          ))}
        </div>
        {shown.length === 0 && (
          <div className="empty-state">
            <CalendarDays />
            <p>{day ? 'Nenhum retorno neste dia.' : 'Nenhum retorno neste recorte.'}</p>
          </div>
        )}
        {!full && (
          <button className="agenda-link" onClick={() => onViewAll?.()}>
            Ver agenda completa <ArrowRight size={15} />
          </button>
        )}
      </div>
    </section>
  );
}
