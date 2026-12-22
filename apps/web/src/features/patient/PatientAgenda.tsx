import { useState } from 'react';
import { CalendarDays, Download, Pencil, Trash2 } from 'lucide-react';
import MonthCalendar from '../calendar/MonthCalendar';
import { downloadIcs, longDate, type CalendarEntry } from '../calendar/dates';

export interface PatientEntry extends CalendarEntry {
  id?: string;
  time?: string;
  place?: string;
  upcoming?: boolean;
}

export default function PatientAgenda({
  entries,
  initialDay = null,
  onEdit,
  onDelete,
}: {
  entries: PatientEntry[];
  initialDay?: string | null;
  onEdit?: (entry: PatientEntry) => void;
  onDelete?: (entry: PatientEntry) => void;
}) {
  const [day, setDay] = useState<string | null>(initialDay);
  const shown = entries
    .filter((entry) => (day ? entry.date === day : entry.upcoming))
    .sort((a, b) => a.date.localeCompare(b.date));
  return (
    <section className="panel portal-card portal-agenda">
      <h2>
        <CalendarDays size={22} />
        Minha agenda
      </h2>
      <div className="portal-agenda-grid">
        <MonthCalendar
          label="Calendário do meu cuidado"
          entries={entries}
          selected={day}
          start={initialDay ?? undefined}
          onSelect={(date) => setDay(date === day ? null : date)}
        />
        <div aria-live="polite">
          <div className="agenda-day-heading">
            <strong>{day ? longDate(day) : 'Próximas datas'}</strong>
            {day && (
              <button className="text-button" onClick={() => setDay(null)}>
                Ver próximas
              </button>
            )}
          </div>
          {shown.map((entry) => (
            <article className="portal-list-item" key={entry.id ?? `${entry.date}-${entry.title}`}>
              <div>
                <h3>{entry.title}</h3>
                <p>
                  {longDate(entry.date)}
                  {entry.time && `, ${entry.time}`}
                </p>
                {entry.detail && <p className="muted">{entry.detail}</p>}
                {entry.id && (
                  <div className="diary-actions">
                    {onEdit && (
                      <button
                        className="text-button"
                        onClick={() => onEdit(entry)}
                        aria-label={`Editar lembrete: ${entry.title}`}
                      >
                        <Pencil size={16} />
                        Editar lembrete
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="text-button"
                        onClick={() => onDelete(entry)}
                        aria-label={`Apagar lembrete: ${entry.title}`}
                      >
                        <Trash2 size={16} />
                        Apagar lembrete
                      </button>
                    )}
                  </div>
                )}
              </div>
              {entry.upcoming && (
                <button className="text-button" onClick={() => downloadIcs(entry)}>
                  <Download size={18} /> Pôr no meu calendário
                </button>
              )}
            </article>
          ))}
          {!shown.length && <p>Nada marcado neste dia.</p>}
        </div>
      </div>
    </section>
  );
}
